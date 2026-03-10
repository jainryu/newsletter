import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export interface NewsArticle {
  title: string;
  url: string;
  source: string;
  summary: string;
  publishedAt: string;
}

export async function fetchNewsForInterest(
  interest: string
): Promise<NewsArticle[]> {
  const today = new Date().toISOString().split("T")[0];

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1500,
    messages: [
      {
        role: "user",
        content: `You are a news curator. Today is ${today}. Generate 5 recent, realistic news articles about "${interest}".

Return ONLY a valid JSON array with no other text, using this exact structure:
[
  {
    "title": "Article headline",
    "source": "News outlet name (e.g. Reuters, BBC, The Guardian)",
    "url": "https://www.example-outlet.com/article-slug",
    "summary": "2-3 sentence summary of the article covering key facts.",
    "publishedAt": "2025-03-09T10:00:00Z"
  }
]

Make the articles feel current and grounded in real trends, and vary the sources.`,
      },
    ],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "[]";

  try {
    // Strip markdown code fences if present
    const cleaned = text.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim();
    return JSON.parse(cleaned) as NewsArticle[];
  } catch {
    console.error(`[claude] Failed to parse articles for "${interest}":`, text);
    return [];
  }
}

export async function generateNewsletterIntro(
  summariesByTopic: Record<string, string[]>
): Promise<string> {
  const topicsJson = JSON.stringify(summariesByTopic, null, 2);

  const message = await anthropic.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 300,
    messages: [
      {
        role: "user",
        content: `You are a friendly newsletter writer. Given these article summaries grouped by topic, write a short engaging intro (3-4 sentences) for today's newsletter. Topics and summaries: ${topicsJson}`,
      },
    ],
  });

  const block = message.content[0];
  return block.type === "text" ? block.text : "";
}

export async function answerQuestion(
  question: string,
  articles: Array<{
    title: string;
    source: string;
    interest: string;
    summary: string;
  }>
): Promise<string> {
  const articlesJson = JSON.stringify(articles, null, 2);

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 500,
    messages: [
      {
        role: "user",
        content: `You are a news assistant. The user is reading their newsletter which contains these articles: ${articlesJson}. Answer the user's question concisely, citing specific articles where relevant. Question: ${question}`,
      },
    ],
  });

  const block = message.content[0];
  return block.type === "text" ? block.text : "";
}
