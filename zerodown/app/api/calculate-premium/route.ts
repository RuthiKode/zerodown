import { NextResponse } from "next/server";
import { calculatePremium } from "@/lib/premium";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      zone: string;
      platform: string;
      avgDailyEarnings: number;
    };

    const { zone, platform, avgDailyEarnings } = body;
    if (!zone || !platform) {
      return NextResponse.json({ error: "Missing zone/platform" }, { status: 400 });
    }

    const result = calculatePremium(zone, platform, Number(avgDailyEarnings));
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

