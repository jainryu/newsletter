import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { answerQuestion } from "@/lib/claude";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const { question, editionId } = await req.json();

  if (!question?.trim()) {
    return NextResponse.json({ error: "Question required" }, { status: 400 });
  }

  let articles;
  if (editionId) {
    const edition = await prisma.newsletterEdition.findUnique({
      where: { id: editionId },
      include: { articles: true },
    });
    if (!edition || edition.userId !== userId) {
      return NextResponse.json({ error: "Edition not found" }, { status: 404 });
    }
    articles = edition.articles;
  } else {
    // Use most recent edition
    const edition = await prisma.newsletterEdition.findFirst({
      where: { userId },
      include: { articles: true },
      orderBy: { createdAt: "desc" },
    });
    articles = edition?.articles ?? [];
  }

  const answer = await answerQuestion(
    question,
    articles.map((a) => ({
      title: a.title,
      source: a.source,
      interest: a.interest,
      summary: a.summary,
    }))
  );

  return NextResponse.json({ answer });
}
