declare module "newsapi" {
  interface Source {
    name: string;
  }

  interface Article {
    source: Source;
    title: string;
    description: string | null;
    content: string | null;
    url: string;
    publishedAt: string;
  }

  interface EverythingResponse {
    status: string;
    articles: Article[];
    totalResults: number;
  }

  interface EverythingOptions {
    q?: string;
    language?: string;
    sortBy?: string;
    pageSize?: number;
    page?: number;
  }

  class NewsAPI {
    constructor(apiKey: string);
    v2: {
      everything(options: EverythingOptions): Promise<EverythingResponse>;
    };
  }

  export = NewsAPI;
}
