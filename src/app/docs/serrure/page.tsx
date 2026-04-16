import CodeBlock from '@/components/docs/CodeBlock';
import Callout from '@/components/docs/Callout';

export const metadata = { title: 'Arsene Docs — Serrure' };

export default function SerrureDoc() {
  return (
    <>
      <div className="font-mono text-xs uppercase tracking-[0.25em] text-smoke mb-3">Protocol</div>
      <h1 className="font-serif text-4xl md:text-5xl text-cream mb-2">
        Serrure <span className="font-serif italic text-xl md:text-2xl text-violet-brand align-middle ml-2">the lock</span>
      </h1>
      <p className="text-smoke font-mono text-xs uppercase tracking-widest mb-6">Policy & guardrails</p>

      <p>
        Serrure is the program that says no. Every Ombre settlement CPIs into <code>serrure::check</code> before moving funds. If the check fails, the parent transaction fails — no lamports leave the vault, no state is mutated anywhere. This is the guarantee that lets CFOs and auditors put agents on treasury.
      </p>

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">What gets enforced</h2>
      <CodeBlock lang="rust" filename="programs/serrure/src/lib.rs" code={`pub struct PolicyParams {
    pub max_per_tx_lamports: u64,     // hard cap per single transaction
    pub max_per_day_lamports: u64,    // rolling 24h cap
    pub max_total_lamports: u64,      // lifetime cap (0 = unlimited)
    pub max_per_window: u32,          // rate limit: N tx / window
    pub window_seconds: i64,          // window length
    pub merchants_root: [u8; 32],     // merkle root of allowed merchants
}`} />

      <p>
        Every field above is enforced independently. Failing any one fails the check. The window is a 16-slot sliding array stored on the account; merkle allowlists let you whitelist 10,000 merchants without on-chain rent bloat.
      </p>

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">Rejection reasons</h2>
      <p>Rejections are typed so your UI can show meaningful messages:</p>
      <CodeBlock lang="rust" code={`#[error_code]
pub enum SerrureError {
    NotPrincipal,
    WrongAgent,
    CircuitBreakerTripped,
    ExceedsPerTxLimit,
    RateLimited,
    DailyCapExceeded,
    TotalCapExceeded,
    MerchantNotAllowed,
}`} />

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">Circuit breaker</h2>
      <p>
        The <code>paused</code> flag is a principal-only kill switch. Set it, and every future <code>check</code> fails with <code>CircuitBreakerTripped</code> until the principal calls <code>unpause</code>. This is the reversible middle step between "everything's fine" and "burn the Masque."
      </p>
      <CodeBlock lang="ts" code={`// Anomaly detector raises:
await serrure.methods.pause().accounts({ serrure, principal }).rpc();

// After investigation, if it was a false alarm:
await serrure.methods.unpause().accounts({ serrure, principal }).rpc();

// If it was real, escalate to Masque revocation:
await masque.methods.revoke(2).accounts({ masque, principal }).rpc();`} />

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">Merchant allowlists</h2>
      <p>
        You supply a merkle root; the agent supplies a merkle proof at settlement time. On-chain verification is 3-4 hash ops. To update the list, the principal calls <code>update</code> with a new policy (same PDA, new params).
      </p>

      <Callout type="info">
        Leaf format: the domain-separator byte <code>0x00</code> concatenated with the merchant pubkey. Internal nodes use <code>0x01</code>. See <code>verify_merkle</code> in the program for the exact hashing.
      </Callout>

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">Typical policy shapes</h2>

      <h3 className="font-serif italic text-xl text-cream mt-5 mb-2">Consumer agent</h3>
      <CodeBlock lang="ts" code={`{
  maxPerTxLamports:    5_000_000n,     // ~0.005 SOL (~$1)
  maxPerDayLamports:  50_000_000n,     // ~$10 / day
  maxTotalLamports:            0n,     // no lifetime cap
  maxPerWindow:   5,
  windowSeconds: 30,
  merchantsRoot: <allowlist root>,
}`} />

      <h3 className="font-serif italic text-xl text-cream mt-5 mb-2">Enterprise procurement agent</h3>
      <CodeBlock lang="ts" code={`{
  maxPerTxLamports:  500_000_000n,     // 0.5 SOL (~$100)
  maxPerDayLamports: 5_000_000_000n,   // ~$1000 / day
  maxTotalLamports:  50_000_000_000n,  // ~$10K lifetime, then reissue
  maxPerWindow:   20,
  windowSeconds:  60,
  merchantsRoot: <allowlist of approved vendors>,
}`} />

      <h3 className="font-serif italic text-xl text-cream mt-5 mb-2">Research / unbounded</h3>
      <CodeBlock lang="ts" code={`{
  maxPerTxLamports: 100_000_000n,
  maxPerDayLamports: 1_000_000_000n,
  maxTotalLamports: 0n,
  maxPerWindow: 100,
  windowSeconds: 10,
  merchantsRoot: '0x' + '00'.repeat(32), // allow any merchant
}`} />

      <Callout type="tip">
        You can attach multiple Serrures to one Masque. A common pattern: one tight Serrure for general spending, one loose Serrure scoped to a specific high-trust merchant category.
      </Callout>
    </>
  );
}
