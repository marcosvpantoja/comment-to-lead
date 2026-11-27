import { NextRequest, NextResponse } from "next/server";
import { drainQueue } from "@/lib/queue";

export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");
  if (secret !== process.env.CRON_SECRET) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  await drainQueue();
  return NextResponse.json({ ok: true });
}
