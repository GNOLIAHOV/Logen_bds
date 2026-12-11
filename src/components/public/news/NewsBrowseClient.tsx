"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import {
  NewsLedgerClient,
  type NewsLedgerItem,
} from "@/components/public/news/NewsLedgerClient";
import { NewsTopicBento } from "@/components/public/news/NewsTopicBento";
import { normalizeArticleCategory } from "@/lib/news-helpers";

interface NewsBrowseClientProps {
  articles: NewsLedgerItem[];
}

/**
 * Interactive category bento and chronological article ledger reading URL query on the client.
 */
export function NewsBrowseClient({ articles }: NewsBrowseClientProps) {
  const searchParams = useSearchParams();
  const activeCat = normalizeArticleCategory(searchParams.get("chuyen_muc") || "");

  const countsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const art of articles) {
      counts[art.category] = (counts[art.category] || 0) + 1;
    }
    return counts;
  }, [articles]);

  const ledgerItems = useMemo(() => {
    if (!activeCat) {
      return articles.length > 1 ? articles.slice(1) : articles;
    }
    return articles.filter((a) => a.category === activeCat);
  }, [articles, activeCat]);

  return (
    <div className="space-y-14 sm:space-y-16">
      <NewsTopicBento
        activeCategory={activeCat}
        countsByCategory={countsByCategory}
      />
      <NewsLedgerClient articles={ledgerItems} activeCategory={activeCat} />
    </div>
  );
}
