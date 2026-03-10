import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { fetchNewsForInterest, generateNewsletterIntro } from "@/lib/claude";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;

  const interests = await prisma.interest.findMany({ where: { userId } });
  if (interests.length === 0) {
    return NextResponse.json({ error: "Add at least one interest first" }, { status: 400 });
  }

  const summariesByTopic: Record<string, string[]> = {};
  const articlesToStore: Array<{
    title: string;
    url: string;
    source: string;
    interest: string;
    summary: string;
    publishedAt: string;
  }> = [];

  for (const interest of interests) {
    const articles = await fetchNewsForInterest(interest.label);

    if (articles.length > 0) {
      summariesByTopic[interest.label] = articles.map((a) => a.summary);
      for (const article of articles) {
        articlesToStore.push({ ...article, interest: interest.label });
      }
    }
  }

  if (articlesToStore.length === 0) {
    return NextResponse.json({ error: "No articles generated" }, { status: 500 });
  }

  const intro = await generateNewsletterIntro(summariesByTopic);

  const edition = await prisma.newsletterEdition.create({
    data: {
      userId,
      summary: intro,
      articles: { create: articlesToStore },
    },
    include: { articles: true },
  });

  return NextResponse.json(edition, { status: 201 });
}
