import type { Metadata } from "next";
import { getSeoText } from "@/lib/i18n";
import ReviewsPageClient from "@/components/ReviewsPage";

export async function generateMetadata(): Promise<Metadata> {
  return { title: getSeoText("seo.reviews") };
}

export default function ReviewsPage() {
  return <ReviewsPageClient />;
}
