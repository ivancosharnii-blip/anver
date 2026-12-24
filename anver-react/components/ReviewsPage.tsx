"use client";

import { reviews } from "@/lib/reviews";
import { useLang } from "@/context/LanguageContext";
import Consult from "./rd/Consult";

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
    <div className="rd rd-page rd-reviews">
      <main className="wrap">
        <section className="rv-head">
          <h1>{t("reviews.title")}</h1>
          <p>{t("reviews.subtitle")}</p>
        </section>

        {jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /> : null}

        {hasReviews ? (
          <div className="reviews">
            {reviews.map((rv) => {
              const name = lang === "ro" ? rv.nameRo ?? rv.name : rv.name;
              return (
                <figure className="rev" key={rv.id}>
                  <img src={rv.image} alt={lang === "ro" ? rv.altRo : rv.altRu} loading="lazy" />
                  <figcaption>
                    <q>{lang === "ro" ? rv.textRo : rv.textRu}</q>
                    {name ? <b>{name}</b> : null}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        ) : (
          <p className="rv-empty">{t("reviews.empty")}</p>
        )}

        <Consult />
      </main>
    </div>
  );
}
