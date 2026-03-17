import type { Metadata } from "next";
import { getDueReviews, getReviewStats } from "@/services/db/queries/reviews";
import { ReviewSessionClient } from "./review-client";

export const metadata: Metadata = {
  title: "Spaced Review — NEXUS",
  description: "Strengthen your roots",
};

export default function ReviewPage() {
  const items = getDueReviews(20);
  const stats = getReviewStats();

  return <ReviewSessionClient items={items} stats={stats} />;
}
