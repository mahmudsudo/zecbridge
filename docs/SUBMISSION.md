# BNB Privacy Hackathon — Shielded Labs × NoirWallet Submission Pack

## Project
**ZECBridge — ZEC to BNB USDT with wallet-approved settlement**

One-line: Use Noir Wallet to request a live ZEC-to-BNB USDT route, approve the ZEC deposit, and track NEAR Intents settlement.

- Track: Shielded Labs × NoirWallet — Bringing ZEC to BNB Chain
- Repository: https://github.com/mahmudsudo/zecbridge
- Demo: https://zecbridge.onrender.com
- Wallet: Noir Wallet Zcash Wallet Adapter
- Settlement: NEAR Intents 1Click

## What it does
ZECBridge connects a Noir Wallet Zcash account to a BNB Smart Chain destination. It requests a live 1Click quote, displays the quote-specific Zcash deposit address, asks Noir Wallet to approve the ZEC transfer, notifies 1Click of the transaction hash, and tracks settlement to BNB USDT.

The app also keeps a separate native shielded ZEC send flow.

Privacy boundary: the 1Click Zcash route supports transparent t-addresses only. The cross-chain bridge uses transparent funding and can expose or link source UTXOs. It is not a shielded ZEC bridge. This limitation is disclosed in the UI.

## Current integration constraints
- 1Click has no testnet.
- Current 1Click documentation lists a $1,000 minimum for chain-to-chain routes when either side is BNB Chain. The minimum is subject to change and route-specific minimums may be higher.
- Unauthenticated quotes may incur an additional 0.25% provider fee. A partner JWT enables the authenticated fee schedule; a partner API key is not universally required.
- Do not record a successful settlement until a real transaction has completed.

## Demo sequence
1. Connect Noir Wallet on Zcash mainnet.
2. Connect an EVM wallet on BNB Smart Chain mainnet.
3. Request a live ZEC-to-BNB USDT quote and inspect the provider's accepted minimum, expected output and quote-specific deposit address.
4. Explain the transparent-address limitation before approving anything.
5. Only perform a mainnet deposit if the user knowingly accepts the amount, fees and privacy implications.
6. Show the Zcash transaction hash and 1Click settlement status, then the BNB destination transaction hash if settlement completes.

## X post draft
ZEC should have a practical route into BNB Chain.

I built ZECBridge with Noir Wallet and NEAR Intents 1Click: live ZEC → BNB USDT quotes, wallet-approved deposits and settlement tracking.

The current 1Click Zcash route is transparent-address only. The app makes that limitation clear before a user sends funds.

Demo: https://zecbridge.onrender.com
Code: https://github.com/mahmudsudo/zecbridge

@BNBCHAIN #BNBPrivacyHackathon

## 3-minute video outline
0:00–0:25 — Problem: ZEC holders need practical ways to use ZEC across ecosystems without giving up control of their wallet.

0:25–0:55 — Product: introduce ZECBridge: Noir Wallet on the Zcash side, BNB Smart Chain on the destination side, and NEAR Intents for routing.

0:55–1:35 — Quote demo: connect both wallets, request a live ZEC-to-BNB USDT quote, and inspect the quote-specific deposit address and expected output.

1:35–2:00 — Privacy honesty: show the transparent funding warning. Explain that current 1Click Zcash support accepts transparent t-addresses only, so this flow is not a shielded bridge.

2:00–2:35 — End-to-end settlement: only if completed, show Noir Wallet approval, Zcash transaction hash, 1Click status and BNB destination transaction.

2:35–3:00 — Close: explain the practical ZEC utility for BNB users and show repository and demo.

## Submission checklist
- [x] Public source repository
- [x] Live web demo
- [x] Noir Wallet Zcash integration
- [x] Live quote, deposit and settlement code
- [ ] Verify live quote behavior and provider minimums
- [ ] Complete a verifiable end-to-end ZEC → BNB USDT transfer only if acceptable mainnet conditions are met
- [ ] Record Zcash and destination-chain transaction hashes
- [ ] Publish X post and upload video pitch
- [ ] Paste all links and transaction evidence into HackQuest
