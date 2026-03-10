import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const schedule = await prisma.schedule.findUnique({ where: { userId } });

  if (!schedule) {
    // Return defaults
    return NextResponse.json({
      cadence: "daily",
      hour: 8,
      dayOfWeek: null,
      enabled: true,
    });
  }

  return NextResponse.json(schedule);
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const data = await req.json();

  const schedule = await prisma.schedule.upsert({
    where: { userId },
    create: {
      userId,
      cadence: data.cadence ?? "daily",
      hour: data.hour ?? 8,
      dayOfWeek: data.dayOfWeek ?? null,
      enabled: data.enabled ?? true,
    },
    update: {
      cadence: data.cadence,
      hour: data.hour,
      dayOfWeek: data.dayOfWeek,
      enabled: data.enabled,
    },
  });

  return NextResponse.json(schedule);
}
