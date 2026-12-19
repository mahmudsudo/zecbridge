"use client";

import { useEffect, useState } from "react";
import { getNoirWallet } from "@noir-wallet/sdk";

type Connection = { shielded?: string; transparent?: string; accounts?: unknown[] };
type Balance = { available?: string; shielded?: string; accounts?: unknown[] };

declare global {
  interface Window { ethereum?: { request(args: { method: string; params?: unknown[] }): Promise<unknown> } }
}

export default function Home() {
  const [connection, setConnection] = useState<Connection | null>(null);
  const [balance, setBalance] = useState<Balance | null>(null);
  const [bnbAddress, setBnbAddress] = useState("");
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const wallet = getNoirWallet();
        const existing = await wallet?.zcash.getAccounts();
        if (active && existing) {
          setConnection(existing as Connection);
          const current = await wallet?.zcash.getBalance();
          if (active && current) setBalance(current as Balance);
        }
      } catch { /* Silent reconnect is optional; user can connect manually. */ }
    })();
    return () => { active = false; };
  }, []);

  async function connectZec() {
    setBusy(true); setMessage("");
    try {
      const wallet = getNoirWallet();
      if (!wallet) throw new Error("Noir Wallet is not detected. Install the official Noir Wallet extension.");
      const result = await wallet.zcash.connect();
      setConnection(result as Connection);
      setBalance(await wallet.zcash.getBalance() as Balance);
      setMessage("Noir Wallet connected. Confirm the wallet is in the network mode you intend to use.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Wallet connection failed."); }
    finally { setBusy(false); }
  }

  async function refreshBalance() {
    try {
      const wallet = getNoirWallet();
      if (!wallet) throw new Error("Noir Wallet is not installed.");
      setBalance(await wallet.zcash.getBalance() as Balance);
      setMessage("ZEC balance refreshed.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not refresh balance."); }
  }

  async function connectBnb() {
    setMessage("");
    try {
      if (!window.ethereum) throw new Error("No EVM wallet detected.");
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" }) as string[];
      const chain = await window.ethereum.request({ method: "eth_chainId" }) as string;
      if (chain !== "0x61") throw new Error("Switch your EVM wallet to BNB Smart Chain Testnet (chain ID 97) and reconnect.");
      setBnbAddress(accounts[0] ?? "");
      setMessage("BNB Smart Chain Testnet wallet connected.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "BNB wallet connection failed."); }
  }

  async function sendZec() {
    setBusy(true); setMessage("");
    try {
      if (!connection) throw new Error("Connect Noir Wallet first.");
      if (amount.length > 24) throw new Error("Amount is too long.");
      if (!/^\d+(\.\d{1,8})?$/.test(amount) || BigInt(amount.replace(".", "")) <= 0n) throw new Error("Enter a positive ZEC amount with up to 8 decimal places.");
      if (!to.trim()) throw new Error("Enter a shielded Zcash recipient address.");
      const wallet = getNoirWallet();
      if (!wallet) throw new Error("Noir Wallet is unavailable.");
      const txid = await wallet.zcash.sendTransaction({ to: to.trim(), amount, fundingSource: "shielded" });
      setMessage("Wallet approved and broadcast the ZEC transaction. Transaction ID: " + txid);
      setBalance(await wallet.zcash.getBalance() as Balance);
    } catch (error) { setMessage(error instanceof Error ? error.message : "ZEC send was not completed."); }
    finally { setBusy(false); }
  }

  return <main>
    <header><div className="eyebrow">Shielded Labs × NoirWallet · BNB Chain Privacy Hackathon</div><h1>ZEC, with a destination.</h1><p>Connect a Zcash wallet, inspect shielded funds, and prepare a BNB Smart Chain destination. The current build demonstrates genuine Noir Wallet access and user-approved ZEC sends; cross-chain settlement is a separate integration gate.</p><span className="pill">No custody · Wallet approval required</span></header>
    <section className="panel">
      <h2>1. Connect your wallets</h2>
      <button onClick={connectZec} disabled={busy}>Connect Noir Wallet</button>
      <button className="secondary" onClick={connectBnb}>Connect BNB Testnet wallet</button>
      <div className="grid" style={{marginTop:16}}>
        <div><label>Zcash shielded address</label><div className="result">{connection?.shielded ?? "Not connected"}</div></div>
        <div><label>Zcash transparent address</label><div className="result">{connection?.transparent ?? "Not connected"}</div></div>
        <div><label>BNB Smart Chain Testnet address</label><div className="result">{bnbAddress || "Not connected"}</div></div>
        <div><label>Available ZEC</label><div className="stat">{balance?.available ?? "—"}</div><p className="note">Balance is supplied by Noir Wallet, not inferred from a public address.</p><button className="secondary" onClick={refreshBalance} disabled={!connection}>Refresh balance</button></div>
      </div>
    </section>
    <section className="panel">
      <h2>2. Send shielded ZEC</h2>
      <div className="grid">
        <div><label>Shielded Zcash recipient</label><input value={to} onChange={e=>setTo(e.target.value)} placeholder="u1… or supported shielded address" /></div>
        <div><label>Amount (ZEC)</label><input value={amount} onChange={e=>setAmount(e.target.value)} inputMode="decimal" placeholder="0.01" /></div>
      </div>
      <button onClick={sendZec} disabled={busy || !connection}>Review and send in Noir Wallet</button>
      <p className="note">The app requests a shielded funding source. Noir Wallet constructs the Zcash transaction, calculates fees, requests approval, and broadcasts it. Verify the recipient and amount in the wallet before approving.</p>
    </section>
    {message && <section className="panel"><h2>Activity</h2><div className="result">{message}</div></section>}
    <section className="panel">
      <h2>3. Cross-chain settlement status</h2>
      <div className="result">BNB destination: {bnbAddress || "Not connected"}\nZEC → BNB bridge/settlement: NOT IMPLEMENTED\nAtomicity / trustless guarantee: NOT CLAIMED</div>
      <p className="note">A ZEC send is not proof of a BNB-side transfer. The next milestone is a verified deposit/attestation and BNB-side settlement mechanism with explicit custody, relayer, and finality assumptions.</p>
    </section>
  </main>;
}
