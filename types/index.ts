export interface User {
  id: string;
  email: string;
  name?: string | null;
}

export interface Interest {
  id: string;
  label: string;
  userId: string;
  createdAt: Date;
}

export interface Schedule {
  id: string;
  userId: string;
  cadence: "daily" | "weekly";
  hour: number;
  dayOfWeek?: number | null;
  enabled: boolean;
}

export interface Article {
  id: string;
  editionId: string;
  title: string;
  url: string;
  source: string;
  interest: string;
  summary: string;
  publishedAt: string;
}

export interface NewsletterEdition {
  id: string;
  userId: string;
  summary: string;
  createdAt: Date;
  articles: Article[];
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
