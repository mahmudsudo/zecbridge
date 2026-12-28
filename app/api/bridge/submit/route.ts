import { NextRequest, NextResponse } from "next/server";

const BASE = process.env.ONECLICK_BASE_URL ?? "https://1click.chaindefuser.com";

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
  const depositAddress = body.depositAddress;
  const txHash = body.txHash;
  const memo = body.memo;
  if (typeof depositAddress !== "string" || !depositAddress || depositAddress.length > 256 ||
      typeof txHash !== "string" || !/^(0x)?[a-fA-F0-9]{64}$/.test(txHash) ||
      (memo !== undefined && memo !== null && (typeof memo !== "string" || memo.length > 256))) {
    return NextResponse.json({ error: "A deposit address and valid Zcash transaction ID are required." }, { status: 400 });
  }
  try {
    const response = await fetch(`${BASE}/v0/deposit/submit`, {
      method: "POST", headers: headers(),
      body: JSON.stringify({ depositAddress, txHash, ...(memo ? { memo } : {}) }),
      cache: "no-store", signal: AbortSignal.timeout(10_000),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) return NextResponse.json({ error: "1Click did not accept the deposit notification.", details: payload }, { status: 502 });
    return NextResponse.json({ submitted: true, result: payload });
  } catch {
    return NextResponse.json({ error: "Could not notify 1Click about the Zcash transaction." }, { status: 502 });
  }
}
