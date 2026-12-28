# ZECBridge

**A self-custodial ZEC-to-BNB USDT route using Noir Wallet and NEAR Intents 1Click.**

ZECBridge connects a Zcash wallet to a BNB Smart Chain destination. It requests a live 1Click quote, asks Noir Wallet to approve the ZEC deposit, and tracks settlement until USDT reaches the destination wallet.

## Current flow

1. Connect Noir Wallet and read the user's Zcash addresses and balance.
2. Connect an EVM wallet on BNB Smart Chain mainnet.
3. Request a live ZEC → BNB USDT quote from the 1Click API.
4. Review the quote-specific Zcash deposit address.
5. Approve a ZEC send from Noir Wallet using the transparent funding source.
6. Notify 1Click of the transaction hash and poll the swap status.
7. Display the final settlement status and destination transaction hash when returned.

The app also retains a separate native shielded ZEC send flow.

## Important privacy limitation

NEAR Intents currently documents Zcash support as **transparent addresses only**. The cross-chain route therefore requires a Zcash transparent t-address and sends with `fundingSource: "transparent"`. This can expose and link the source UTXOs. The bridge is a practical cross-chain ZEC integration, not a shielded ZEC bridge. The app states this before users approve a deposit.

The native shielded send remains a separate flow.

## Assets

- Origin: ZEC, `nep141:zec.omft.near`
- Destination: BNB Smart Chain USDT, `nep141:bnb-0x55d398326f99059ff775485246999027b3197955.omdep.near`

The quote endpoint checks the live 1Click token registry before creating a route.

## Important 1Click constraints

- 1Click has no testnet. Quotes and settlement use supported mainnet assets.
- The current 1Click swap-limits documentation lists a **$1,000 minimum for chain-to-chain routes when either side is on BNB Chain**. This can change, and a route may impose a higher token-specific minimum. Treat the live quote response as authoritative. Do not send funds to test the route unless the quote is accepted and the user knowingly accepts the mainnet risk.
- Unauthenticated quotes may incur an additional 0.25% provider fee. A partner JWT uses the authenticated fee schedule. A partner API key is optional unless separately required for your account or endpoint access.

## Run locally

Node.js 22+.

```bash
npm install
npm run dev
```

Install the official Noir Wallet browser extension and set it to Zcash Mainnet. Use an EVM wallet with BNB Smart Chain Mainnet configured.

## Optional server configuration

- `ONECLICK_BASE_URL` (defaults to `https://1click.chaindefuser.com`)
- `ONECLICK_API_KEY` (optional API key, if issued)
- `ONECLICK_JWT` (optional partner JWT for the authenticated fee schedule)

Keep credentials server-side and never expose them as a `NEXT_PUBLIC_*` variable. The quote, deposit-notification and status routes forward configured API-key and bearer-JWT credentials.

## Safety

- Quote creation does not move funds.
- ZEC only moves after explicit Noir Wallet approval.
- The 1Click deposit address is quote-specific and time-limited.
- Never retry a deposit merely because the UI times out. Check 1Click status first.
- Verify the quote's minimum, expected output, refund address and destination address before approving.
- This is unaudited hackathon software.

## References

- [Noir Wallet SDK](https://docs.zknoir.com/noir-sdk-integration/)
- [Noir Wallet provider API](https://docs.zknoir.com/developers/provider-api/)
- [NEAR Intents 1Click quickstart](https://docs.agentsonintents.com/integration/distribution-channels/1click-api/quickstart/making-a-request)
- [Supported chains](https://docs.agentsonintents.com/resources/chain-support)
- [Supported assets](https://docs.agentsonintents.com/resources/asset-support)
- [1Click swap limits](https://docs.agentsonintents.com/resources/swap-limits)
