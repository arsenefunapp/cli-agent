// @arsene/core — public SDK surface.
// In the real build this is published to npm; here it lives inside the app
// so the demo can import it directly.

export * from './types';
export { ArseneAgent } from './agent';
export {
  store as protocolStore,
  issueMasque,
  revokeMasque,
  createPolicy,
  pausePolicy,
  settlePayment,
  getMasque,
  getPolicy,
  randomPubkey,
  randomHex32,
} from './mock';
export type { ProtocolEvent } from './mock';
