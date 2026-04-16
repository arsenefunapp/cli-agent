// Mock protocol runtime — simulates the full Arsene stack in the browser.
// No Solana validator required. All three layer modules (Masque, Ombre,
// Serrure) share this store. It mirrors what the on-chain programs do.

import type {
  MasqueCredential,
  SerrurePolicy,
  PolicyParams,
  PaymentRequest,
  PaymentResult,
  RejectionReason,
} from './types';

// ---------- utilities ----------

export function randomHex32(): `0x${string}` {
  const bytes = new Uint8Array(32);
  (globalThis.crypto || require('crypto').webcrypto).getRandomValues(bytes);
  return ('0x' +
    Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('')) as `0x${string}`;
}

export function randomPubkey(): string {
  // Fake base58-ish key (44 chars). For demo only.
  const alphabet =
    '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  const bytes = new Uint8Array(32);
  (globalThis.crypto || require('crypto').webcrypto).getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < 44; i++) out += alphabet[bytes[i % 32] % alphabet.length];
  return out;
}

function nowSec(): number {
  return Math.floor(Date.now() / 1000);
}

// ---------- event bus ----------

export type ProtocolEvent =
  | { type: 'masque:issued'; agent: string; principal: string }
  | { type: 'masque:revoked'; agent: string; reason: number }
  | { type: 'masque:attested'; agent: string; reputation: number }
  | { type: 'policy:created'; agent: string }
  | { type: 'policy:paused'; agent: string }
  | { type: 'policy:check'; agent: string; passed: boolean; reason?: RejectionReason }
  | { type: 'payment:settled'; agent: string; amount: bigint; txId: string }
  | { type: 'payment:rejected'; agent: string; reason: RejectionReason };

type Listener = (e: ProtocolEvent) => void;

// ---------- store ----------

class MockStore {
  masques = new Map<string, MasqueCredential>();       // key: agent pubkey
  policies = new Map<string, SerrurePolicy>();         // key: agent pubkey
  listeners = new Set<Listener>();

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  emit(e: ProtocolEvent) {
    for (const l of this.listeners) l(e);
  }

  reset() {
    this.masques.clear();
    this.policies.clear();
  }
}

export const store = new MockStore();

// ---------- Masque ops ----------

export function issueMasque(args: {
  principal: string;
  agent: string;
  scopeHash?: `0x${string}`;
  lifespanSeconds?: number;
}): MasqueCredential {
  const now = nowSec();
  const cred: MasqueCredential = {
    principal: args.principal,
    agent: args.agent,
    scopeHash: args.scopeHash ?? randomHex32(),
    issuedAt: now,
    expiresAt: now + (args.lifespanSeconds ?? 60 * 60 * 24 * 30),
    revokedAt: 0,
    actionCount: 0,
    reputation: 100,
    lastActionAt: 0,
    lastActionHash: null,
  };
  store.masques.set(args.agent, cred);
  store.emit({ type: 'masque:issued', agent: args.agent, principal: args.principal });
  return cred;
}

export function attestAction(agent: string, hash: `0x${string}`) {
  const m = store.masques.get(agent);
  if (!m) throw new Error('Masque not found');
  if (m.revokedAt !== 0) throw new Error('Masque revoked');
  if (m.expiresAt <= nowSec()) throw new Error('Masque expired');
  m.actionCount += 1;
  m.reputation = Math.min(10_000, m.reputation + 1);
  m.lastActionAt = nowSec();
  m.lastActionHash = hash;
  store.emit({ type: 'masque:attested', agent, reputation: m.reputation });
}

export function revokeMasque(agent: string, reason = 1) {
  const m = store.masques.get(agent);
  if (!m) throw new Error('Masque not found');
  if (m.revokedAt !== 0) return;
  m.revokedAt = nowSec();
  m.revocationReason = reason;
  store.emit({ type: 'masque:revoked', agent, reason });
}

export function getMasque(agent: string) {
  return store.masques.get(agent) ?? null;
}

// ---------- Serrure ops ----------

export function createPolicy(args: {
  principal: string;
  agent: string;
  params: PolicyParams;
}): SerrurePolicy {
  const p: SerrurePolicy = {
    principal: args.principal,
    agent: args.agent,
    params: { ...args.params },
    spentDay: 0n,
    spentTotal: 0n,
    paused: false,
    recentTimestamps: [],
  };
  store.policies.set(args.agent, p);
  store.emit({ type: 'policy:created', agent: args.agent });
  return p;
}

export function pausePolicy(agent: string) {
  const p = store.policies.get(agent);
  if (!p) return;
  p.paused = true;
  store.emit({ type: 'policy:paused', agent });
}

export function checkPolicy(
  agent: string,
  amountLamports: bigint,
  _merchant: string
): { ok: true } | { ok: false; reason: RejectionReason } {
  const p = store.policies.get(agent);
  if (!p) return { ok: false, reason: 'merchant_not_allowed' };

  const masque = store.masques.get(agent);
  const now = nowSec();

  if (masque && masque.revokedAt !== 0) return fail(agent, 'revoked');
  if (masque && masque.expiresAt <= now) return fail(agent, 'expired');
  if (p.paused) return fail(agent, 'paused');
  if (amountLamports > p.params.maxPerTxLamports) return fail(agent, 'exceeds_per_tx');

  // rate window
  const windowStart = now - p.params.windowSeconds;
  const recent = p.recentTimestamps.filter((t) => t >= windowStart);
  if (recent.length >= p.params.maxPerWindow) return fail(agent, 'rate_limited');

  // daily cap — simple reset on 86_400s
  const today = Math.floor(now / 86_400);
  const lastTxDay = p.recentTimestamps.length
    ? Math.floor(p.recentTimestamps[p.recentTimestamps.length - 1] / 86_400)
    : today;
  if (lastTxDay !== today) p.spentDay = 0n;

  if (p.spentDay + amountLamports > p.params.maxPerDayLamports)
    return fail(agent, 'daily_cap');

  if (
    p.params.maxTotalLamports > 0n &&
    p.spentTotal + amountLamports > p.params.maxTotalLamports
  )
    return fail(agent, 'total_cap');

  // commit
  p.spentDay += amountLamports;
  p.spentTotal += amountLamports;
  p.recentTimestamps = [...recent, now].slice(-16);
  store.emit({ type: 'policy:check', agent, passed: true });
  return { ok: true };
}

function fail(agent: string, reason: RejectionReason) {
  store.emit({ type: 'policy:check', agent, passed: false, reason });
  return { ok: false as const, reason };
}

export function getPolicy(agent: string) {
  return store.policies.get(agent) ?? null;
}

// ---------- Ombre ops ----------

export async function settlePayment(req: PaymentRequest): Promise<PaymentResult> {
  const now = nowSec();
  const check = checkPolicy(req.agent, req.amountLamports, req.merchant);
  if (!check.ok) {
    const result: PaymentResult = {
      status: 'rejected',
      reason: check.reason,
      message: reasonMessage(check.reason),
      timestamp: now,
    };
    store.emit({ type: 'payment:rejected', agent: req.agent, reason: check.reason });
    return result;
  }

  // Only the principal can reverse this hash into (amount, merchant).
  const publicCommitment = randomHex32();
  const txId = randomTxId();

  attestAction(req.agent, publicCommitment);
  store.emit({
    type: 'payment:settled',
    agent: req.agent,
    amount: req.amountLamports,
    txId,
  });

  return { status: 'settled', txId, publicCommitment, timestamp: now };
}

function reasonMessage(r: RejectionReason) {
  switch (r) {
    case 'revoked': return 'Masque has been revoked by the principal.';
    case 'expired': return 'Masque has expired.';
    case 'paused': return 'Serrure circuit breaker is tripped.';
    case 'exceeds_per_tx': return 'Amount exceeds per-transaction limit.';
    case 'rate_limited': return 'Rate limit exceeded for this window.';
    case 'daily_cap': return 'Daily spend cap reached.';
    case 'total_cap': return 'Lifetime spend cap reached.';
    case 'merchant_not_allowed': return 'Merchant not on the allowlist.';
  }
}

function randomTxId(): string {
  return (
    Math.random().toString(36).slice(2, 10) +
    Math.random().toString(36).slice(2, 10)
  );
}
