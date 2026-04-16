// Shared types for the Arsene SDK.
// These mirror the on-chain program accounts so the mock and the real
// on-chain client expose an identical interface.

export type Hex32 = string; // "0x…" 32-byte hex

export interface MasqueCredential {
  principal: string;        // principal pubkey (base58)
  agent: string;            // agent pubkey (base58)
  scopeHash: Hex32;
  issuedAt: number;         // unix seconds
  expiresAt: number;
  revokedAt: number;        // 0 if active
  revocationReason?: number;
  actionCount: number;
  reputation: number;
  lastActionAt: number;
  lastActionHash: Hex32 | null;
}

export interface PolicyParams {
  maxPerTxLamports: bigint;
  maxPerDayLamports: bigint;
  maxTotalLamports: bigint;        // 0n = unlimited
  maxPerWindow: number;
  windowSeconds: number;
  merchantsRoot: Hex32;            // "0x000…0" = allow any
}

export interface SerrurePolicy {
  principal: string;
  agent: string;
  params: PolicyParams;
  spentDay: bigint;
  spentTotal: bigint;
  paused: boolean;
  recentTimestamps: number[];      // sliding window
}

export type RejectionReason =
  | 'revoked'
  | 'expired'
  | 'paused'
  | 'exceeds_per_tx'
  | 'rate_limited'
  | 'daily_cap'
  | 'total_cap'
  | 'merchant_not_allowed';

export interface PaymentRequest {
  agent: string;
  merchant: string;
  amountLamports: bigint;
  x402DescriptorHash?: Hex32;
  note?: string;                   // only visible to principal
}

export type PaymentResult =
  | {
      status: 'settled';
      txId: string;
      publicCommitment: Hex32;     // what the public chain actually sees
      timestamp: number;
    }
  | {
      status: 'rejected';
      reason: RejectionReason;
      message: string;
      timestamp: number;
    };

export interface AgentIdentity {
  pubkey: string;
  name?: string;
}

export interface Principal {
  pubkey: string;
  name?: string;
}
