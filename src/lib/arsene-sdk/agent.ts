// High-level agent abstraction. This is what framework integrations
// (ElizaOS, LangGraph, Vercel AI SDK) wrap their agents in.

import type { PaymentRequest, PaymentResult, PolicyParams } from './types';
import {
  issueMasque,
  createPolicy,
  settlePayment,
  revokeMasque,
  pausePolicy,
  getMasque,
  getPolicy,
  randomPubkey,
} from './mock';

export interface AgentConfig {
  principal: string;
  name?: string;
  scopeHash?: `0x${string}`;
  lifespanSeconds?: number;
  policy: PolicyParams;
}

export class ArseneAgent {
  readonly pubkey: string;
  readonly name: string;
  readonly principal: string;
  private _compromised = false;

  constructor(config: AgentConfig) {
    this.pubkey = randomPubkey();
    this.name = config.name ?? 'unnamed-agent';
    this.principal = config.principal;

    issueMasque({
      principal: config.principal,
      agent: this.pubkey,
      scopeHash: config.scopeHash,
      lifespanSeconds: config.lifespanSeconds,
    });

    createPolicy({
      principal: config.principal,
      agent: this.pubkey,
      params: config.policy,
    });
  }

  /** Make a payment through the full Arsene stack (Serrure → Ombre). */
  async pay(to: string, amountLamports: bigint, note?: string): Promise<PaymentResult> {
    const req: PaymentRequest = {
      agent: this.pubkey,
      merchant: to,
      amountLamports,
      note,
    };
    return settlePayment(req);
  }

  /** Simulate the agent being prompt-injected / hijacked.
   *  The attacker can *try* to make payments, but Serrure will refuse
   *  anything outside policy. If the principal revokes the Masque,
   *  literally nothing will go through. */
  compromise() {
    this._compromised = true;
  }
  isCompromised() { return this._compromised; }

  /** Principal-side emergency actions */
  revoke(reason = 1) { revokeMasque(this.pubkey, reason); }
  pause() { pausePolicy(this.pubkey); }

  /** Read current on-chain state */
  get masque() { return getMasque(this.pubkey); }
  get policy() { return getPolicy(this.pubkey); }
}
