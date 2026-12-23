import { NextResponse } from "next/server";
import { query } from "@/db";

export async function GET() {
  try {
    const res = await query<{ now: string }>("SELECT NOW()::text AS now");
    return NextResponse.json({ ok: true, timestamp: res.rows[0]?.now });
  } catch (error) {
    console.error("Healthcheck failed:", error);
    return NextResponse.json({ ok: false, error: "Database unavailable" }, { status: 500 });
  }
}
