"use client";

import { reviews } from "@/lib/reviews";
import { useLang } from "@/context/LanguageContext";

export default function ReviewsPageClient() {
  const { t, lang } = useLang();

  const hasReviews = reviews.length > 0;

  const jsonLd = hasReviews
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: "Anver",
        brand: { "@type": "Brand", name: "Anver" },
        review: reviews.map((r) => ({
          "@type": "Review",
          author: { "@type": "Person", name: r.name },
          reviewBody: lang === "ro" ? r.textRo : r.textRu,
          ...(r.city ? { locationCreated: r.city } : {}),
          ...(r.date ? { datePublished: r.date } : {}),
        })),
      }
    : null;

  return (
    <div>
      <style>{`
        .rv-list { display: grid; gap: 20px; margin-bottom: 60px; }
        .rv-card {
          background: var(--color-bg); border-radius: 12px; padding: 24px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
        }
        .rv-card-header {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 10px; gap: 12px; flex-wrap: wrap;
        }
        .rv-name { font-weight: 700; font-size: var(--step-body); color: var(--color-text); }
        .rv-city { font-size: var(--step-small); color: var(--color-muted); }
        .rv-date { font-size: var(--step-small); color: var(--color-muted); }
        .rv-text {
          font-size: var(--step-body); line-height: 1.6; color: var(--color-text);
          white-space: pre-wrap;
        }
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
        <div className="rv-list">
          {reviews.map((r) => {
            const text = lang === "ro" ? r.textRo : r.textRu;
            return (
              <div className="rv-card" key={r.id}>
                <div className="rv-card-header">
                  <div>
                    <span className="rv-name">{r.name}</span>
                    {r.city ? <span className="rv-city">, {r.city}</span> : null}
                  </div>
                  {r.date ? (
                    <span className="rv-date">
                      {new Date(r.date).toLocaleDateString(lang === "ro" ? "ro-RO" : "ru-RU", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  ) : null}
                </div>
                <div className="rv-text">{text}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rv-empty">{t("reviews.empty")}</div>
      )}
    </div>
  );
}
