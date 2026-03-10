import cron from "node-cron";
import { prisma } from "./prisma";
import { fetchNewsForInterest, generateNewsletterIntro } from "./claude";

async function generateForUser(userId: string) {
  const interests = await prisma.interest.findMany({ where: { userId } });
  if (interests.length === 0) return;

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

  if (articlesToStore.length === 0) return;

  const intro = await generateNewsletterIntro(summariesByTopic);
  await prisma.newsletterEdition.create({
    data: {
      userId,
      summary: intro,
      articles: { create: articlesToStore },
    },
  });

  console.log(`[scheduler] Generated newsletter for user ${userId}`);
}

export function startScheduler() {
  cron.schedule("0 * * * *", async () => {
    const currentHour = new Date().getHours();
    const currentDay = new Date().getDay();

    const schedules = await prisma.schedule.findMany({
      where: { enabled: true },
    });

    for (const schedule of schedules) {
      if (schedule.hour !== currentHour) continue;
      if (schedule.cadence === "weekly" && schedule.dayOfWeek !== currentDay) continue;

      await generateForUser(schedule.userId).catch((err) =>
        console.error(`[scheduler] Error for user ${schedule.userId}:`, err)
      );
    }
  });

  console.log("[scheduler] Started — runs every hour");
}
