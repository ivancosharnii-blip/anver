"use client";

import { reviews } from "@/lib/reviews";
import { useLang } from "@/context/LanguageContext";
import { ReviewsGallery } from "./ReviewsStrip";

export default function ReviewsPageClient() {
  const { t, lang } = useLang();

  const hasReviews = reviews.length > 0;

  const jsonLd = hasReviews
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: "Anver",
        brand: { "@type": "Brand", name: "Anver" },
        review: reviews
          .map((r) => ({
            "@type": "Review",
            // Omit author when name is empty — avoid empty Person
            ...(r.name ? { author: { "@type": "Person", name: r.name } } : {}),
            reviewBody: lang === "ro" ? r.textRo : r.textRu,
            ...(r.city ? { locationCreated: r.city } : {}),
            ...(r.date ? { datePublished: r.date } : {}),
          })),
      }
    : null;

  return (
    <div>
      <style>{`
        .rv-empty {
          text-align: center; padding: 48px 16px; color: var(--color-muted);
          font-size: var(--step-body);
        }
      `}</style>

      <h1
        style={{
          fontSize: "var(--step-h2)",
          fontWeight: 700,
          color: "var(--color-text)",
          textAlign: "center",
          marginBottom: 12,
          fontFamily: "var(--font-display)",
        }}
      >
        {t("reviews.title")}
      </h1>
      <p
        style={{
          fontSize: "var(--step-body)",
          color: "var(--color-text-soft)",
          textAlign: "center",
          marginBottom: 40,
          fontFamily: "var(--font)",
        }}
      >
        {t("reviews.subtitle")}
      </p>

      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}

      {hasReviews ? (
        <div style={{ marginBottom: 60 }}>
          <ReviewsGallery />
        </div>
      ) : (
        <div className="rv-empty">{t("reviews.empty")}</div>
      )}
    </div>
  );
}
