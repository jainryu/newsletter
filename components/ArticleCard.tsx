import { Article } from "@/types";

export default function ArticleCard({ article }: { article: Article }) {
  return (
    <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-100">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <span className="inline-block text-xs bg-green-100 text-green-700 rounded-full px-2 py-0.5 mb-1">
            {article.interest}
          </span>
          <h4 className="text-sm font-medium text-gray-800 leading-snug mb-1">
            {article.title}
          </h4>
          <p className="text-xs text-gray-500 leading-relaxed">{article.summary}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs text-gray-400">{article.source}</span>
            <span className="text-gray-300">·</span>
            <span className="text-xs text-gray-400">
              {new Date(article.publishedAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-purple-500 hover:text-purple-700 whitespace-nowrap shrink-0"
        >
          Read ↗
        </a>
      </div>
    </div>
  );
}
