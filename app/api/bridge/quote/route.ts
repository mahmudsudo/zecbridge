import { NextRequest, NextResponse } from "next/server";

const BASE = process.env.ONECLICK_BASE_URL ?? "https://1click.chaindefuser.com";
const ZEC_ASSET = "nep141:zec.omft.near";
const BNB_USDT_ASSET = "nep141:bnb-0x55d398326f99059ff775485246999027b3197955.omdep.near";

type Token = { assetId?: string; symbol?: string; blockchain?: string; decimals?: number };

function headers() {
  const result: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.ONECLICK_API_KEY) result["X-API-Key"] = process.env.ONECLICK_API_KEY;
  if (process.env.ONECLICK_JWT) result.Authorization = `Bearer ${process.env.ONECLICK_JWT}`;
  return result;
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 }); }

  const amount = body.amount;
  const recipient = body.recipient;
  const refundTo = body.refundTo;
  if (typeof amount !== "string" || !/^\d+(\.\d{1,8})?$/.test(amount) || Number(amount) <= 0) {
    return NextResponse.json({ error: "Enter a positive ZEC amount with up to 8 decimal places." }, { status: 400 });
  }
  if (typeof recipient !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(recipient)) {
    return NextResponse.json({ error: "A valid BNB Smart Chain destination address is required." }, { status: 400 });
  }
  if (typeof refundTo !== "string" || !/^t[13][a-km-zA-HJ-NP-Z1-9]{25,35}$/.test(refundTo)) {
    return NextResponse.json({ error: "Connect a Zcash mainnet wallet with a transparent refund address." }, { status: 400 });
  }

  if (!process.env.ONECLICK_API_KEY) {
    return NextResponse.json({ error: "Configure ONECLICK_API_KEY on the server before creating a bridge quote. 1Click requires partner authentication." }, { status: 503 });
  }

  try {
    const tokenResponse = await fetch(`${BASE}/v0/tokens`, {
      headers: headers(), cache: "no-store", signal: AbortSignal.timeout(10_000),
    });
    if (!tokenResponse.ok) throw new Error("Could not verify live 1Click asset support.");
    const tokens = await tokenResponse.json() as Token[];
    const zec = tokens.find(token => token.assetId === ZEC_ASSET);
    const usdt = tokens.find(token => token.assetId === BNB_USDT_ASSET);
    if (!zec || !usdt) {
      return NextResponse.json({ error: "The required ZEC or BNB USDT route is not currently listed by 1Click." }, { status: 503 });
    }

    const [whole, fraction = ""] = amount.split(".");
    const amountAtomic = (BigInt(whole) * 100_000_000n + BigInt(fraction.padEnd(8, "0"))).toString();
    const quoteRequest = {
      dry: false,
      swapType: "EXACT_INPUT",
      depositType: "ORIGIN_CHAIN",
      originAsset: ZEC_ASSET,
      destinationAsset: BNB_USDT_ASSET,
      amount: amountAtomic,
      recipient,
      recipientType: "DESTINATION_CHAIN",
      refundTo,
      refundType: "ORIGIN_CHAIN",
      slippageTolerance: 100,
      deadline: new Date(Date.now() + 8 * 60 * 1000).toISOString(),
    };

    const response = await fetch(`${BASE}/v0/quote`, {
      method: "POST", headers: headers(), body: JSON.stringify(quoteRequest),
      cache: "no-store", signal: AbortSignal.timeout(20_000),
    });
    const payload = await response.json().catch(() => null) as any;
    if (!response.ok) {
      const message = payload && typeof payload.message === "string" ? payload.message : "1Click could not create this route.";
      return NextResponse.json({ error: message }, { status: 502 });
    }
    const quote = payload?.quote ?? payload;
    if (typeof quote?.depositAddress !== "string" || !quote.depositAddress) {
      return NextResponse.json({ error: "1Click returned no Zcash deposit address. No transfer has been made." }, { status: 502 });
    }
    return NextResponse.json({
      quoteId: payload?.correlationId ?? null,
      depositAddress: quote.depositAddress,
      depositMemo: quote.depositMemo ?? null,
      amountIn: amount,
      amountOut: quote.amountOutFormatted ?? quote.amountOut ?? null,
      minAmountOut: quote.minAmountOutFormatted ?? quote.minAmountOut ?? null,
      expiresAt: quote.expirationTime ?? quote.expiry ?? quote.deadline ?? null,
      originAsset: ZEC_ASSET,
      destinationAsset: BNB_USDT_ASSET,
      privacy: "Zcash origin-chain deposits are transparent-address only on this 1Click route. The deposit and source UTXO may be publicly linkable.",
      quote: payload,
    });
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "1Click quote service is unavailable.",
    }, { status: 502 });
  }
}
