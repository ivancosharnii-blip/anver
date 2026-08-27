import type { Metadata } from "next";
import { getSeoText } from "@/lib/i18n";
import ReviewsPageClient from "@/components/ReviewsPage";
import ConsultBlock from "../contacts/consult";

export async function generateMetadata(): Promise<Metadata> {
  return { title: getSeoText("seo.reviews") };
}

export default function ReviewsPage() {
  return (
    <div>
      <section style={{ background: "var(--color-bg-soft)", paddingTop: 138, paddingBottom: 90 }}>
        <div className="container">
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            <ReviewsPageClient />
          </div>
        </div>
      </section>

      {/* Консультируем по размерам, ткани и наличию */}
      <ConsultBlock />
    </div>
  );
}