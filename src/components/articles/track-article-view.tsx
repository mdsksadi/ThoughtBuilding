"use client";

import { useEffect } from "react";
import { recordArticleView } from "@/server/actions/views";

export function TrackArticleView({ articleId }: { articleId: string }) {
  useEffect(() => {
    void recordArticleView(articleId);
  }, [articleId]);
  return null;
}
