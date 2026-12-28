import { NextRequest, NextResponse } from "next/server";

const BASE = process.env.ONECLICK_BASE_URL ?? "https://1click.chaindefuser.com";

function headers() {
  const result: Record<string, string> = {};
  if (process.env.ONECLICK_API_KEY) result["X-API-Key"] = process.env.ONECLICK_API_KEY;
  if (process.env.ONECLICK_JWT) result.Authorization = `Bearer ${process.env.ONECLICK_JWT}`;
  return result;
}

export async function GET(request: NextRequest) {
  const depositAddress = request.nextUrl.searchParams.get("depositAddress");
  if (!depositAddress || depositAddress.length > 256) {
    return NextResponse.json({ error: "A valid depositAddress is required." }, { status: 400 });
  }
  try {
    const url = new URL(`${BASE}/v0/status`);
    url.searchParams.set("depositAddress", depositAddress);
    const response = await fetch(url, {
      headers: headers(), cache: "no-store", signal: AbortSignal.timeout(10_000),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) return NextResponse.json({ error: "Could not retrieve swap status." }, { status: 502 });
    return NextResponse.json(payload);
  } catch {
    return NextResponse.json({ error: "1Click status service is temporarily unreachable." }, { status: 502 });
  }
}
