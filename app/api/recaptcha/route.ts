// app/api/recaptcha/route.ts --------------------------------------
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { token, action } = await req.json();
    if (!token) return NextResponse.json({ ok: false, error: "missing token" }, { status: 400 });

    const secret = process.env.RECAPTCHA_SECRET_KEY!;
    const verifyRes = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
      // no cache; this is a one-off verification
    });

    const result = await verifyRes.json();
    // result: { success, score, action, challenge_ts, hostname, ... }

    const ok =
      result?.success === true &&
      (result?.score ?? 0) >= 0.5 &&          // tweak threshold if needed
      (!result?.action || !action || result.action === action);

    return NextResponse.json({ ok, score: result?.score ?? 0 });
  } catch (e) {
    return NextResponse.json({ ok: false, error: "verification error" }, { status: 500 });
  }
}
