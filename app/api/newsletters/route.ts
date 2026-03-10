import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const editions = await prisma.newsletterEdition.findMany({
    where: { userId },
    include: { articles: true },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return NextResponse.json(editions);
}
