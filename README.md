# ZECBridge

A Noir Wallet integration prototype for shielded ZEC workflows with a BNB Smart Chain Testnet destination context.

## Implemented

- Uses the official `@noir-wallet/sdk` package to detect and connect Noir Wallet.
- Silently restores an existing authorized connection on startup.
- Reads wallet-provided ZEC balances.
- Requests a user-approved ZEC send with `fundingSource: "shielded"`.
- Connects an EVM wallet and checks for BNB Smart Chain Testnet (chain ID 97).
- Keeps the Zcash and EVM wallet identities separate.

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000. Install Noir Wallet and switch it to the desired Mainnet/Testnet mode in its own Developer Settings. The SDK does not switch Noir's Zcash network mode.

## Important limitations

This is not yet a bridge. A successful ZEC transaction does not automatically cause a BNB-side transfer. No deposit watcher, proof/attestation verifier, liquidity provider, bridge contract, or BNB settlement is implemented. No trustless, atomic, or cross-chain privacy guarantee is claimed.

Before a live ZEC send, verify the destination and amount in Noir Wallet. Shielded funding is requested to avoid intentionally selecting transparent UTXOs, but wallet/network behavior and recipient support must be checked in the wallet itself.

## References

- [Noir Wallet SDK integration](https://docs.zknoir.com/noir-sdk-integration/)
- [Noir Wallet provider API](https://docs.zknoir.com/developers/provider-api/)

## Safety

Experimental and unaudited. Never use this prototype for production funds.
