"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Accordion from "./accordion";
import type { AccordionItem } from "./accordion";
import ConsultBlock from "../contacts/consult";
import { useLang } from "@/context/LanguageContext";

// Содержимое перенесено дословно из site/success.html:
// «Спасибо, ваш заказ принят!» (rec1506615501), «Уход за тканями»
// (rec1506769491 + rec1506769501), «Консультируем…» (rec1507679391).
// Кнопки «На главную» в оригинале нет — убрана.

// Строка «Номер заказа: …» из URL-параметра id (/success?id=…).
// useSearchParams обёрнут в Suspense: страница остаётся статической (○),
// динамическая часть рендерится на клиенте после гидратации.
function OrderIdLine() {
  const { t } = useLang();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  if (!id) return null;
  return (
    <p
      style={{
        fontSize: "var(--step-body)",
        fontWeight: 600,
        color: "var(--color-primary)",
        fontFamily: "var(--font)",
        margin: "0 0 24px",
      }}
    >
      {t("success.orderId")}: {id}
    </p>
  );
}

export default function SuccessContent() {
  const { t } = useLang();

  const careItems: AccordionItem[] = [
    {
      title: t("success.care.ranforceTitle"),
      content: (
        <ul
          style={{ paddingLeft: 20, margin: 0 }}
          dangerouslySetInnerHTML={{ __html: t("success.care.ranforceList") }}
        />
      ),
    },
    {
      title: t("success.care.sateenTitle"),
      content: (
        <ul
          style={{ paddingLeft: 20, margin: 0 }}
          dangerouslySetInnerHTML={{ __html: t("success.care.sateenList") }}
        />
      ),
    },
  ];

  return (
    <div>
      {/* «Спасибо, ваш заказ принят!» (rec1506615501) */}
      <section style={{ paddingTop: 120, paddingBottom: 0 }}>
        <div className="container">
          <div style={{ maxWidth: 840 }}>
            <h1 className="h-section" style={{ marginBottom: 20 }}>
              {t("success.title")}
            </h1>
            <p
              style={{
                fontSize: "var(--step-body)",
                fontWeight: 400,
                color: "var(--color-text-soft)",
                fontFamily: "var(--font)",
                lineHeight: 1.65,
                marginBottom: 24,
              }}
            >
              {t("success.subtitle")}
            </p>

            <Suspense fallback={null}>
              <OrderIdLine />
            </Suspense>

            <div style={{ marginBottom: 32, fontSize: "var(--step-body)", lineHeight: 1.65 }}>
              <p style={{ margin: 0 }}>
                <span style={{ fontWeight: 500 }}>{t("success.nextTitle")}</span>
              </p>
              <ol style={{ paddingLeft: 20, margin: "0 0 0 0" }}>
                <li>{t("success.nextStep1")}</li>
                <li>{t("success.nextStep2")}</li>
              </ol>
            </div>

            <div style={{ fontSize: "var(--step-body)", lineHeight: 1.65 }}>
              <p style={{ margin: 0 }}>
                <span style={{ fontWeight: 500 }}>{t("success.fixTitle")}</span>
              </p>
              <p style={{ margin: 0 }}>{t("success.fixText")}</p>
              <p style={{ margin: 0, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                {t("success.phoneLabel")}{" "}
                <a
                  href="tel:+37379476327"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    minHeight: 44,
                    padding: "10px 0",
                    borderBottom: "1px solid rgb(36, 36, 36)",
                    boxShadow: "none",
                    textDecoration: "none",
                  }}
                >
                  +373 794 76 327
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Уход за тканями (rec1506769491 + rec1506769501) */}
      <section style={{ paddingTop: 60, paddingBottom: 0 }}>
        <div className="container">
          <h2
            style={{
              fontSize: "var(--step-h3)",
              fontWeight: 500,
              color: "var(--color-text)",
              fontFamily: "var(--font-display)",
              lineHeight: 1.2,
              marginBottom: 0,
            }}
          >
            {t("success.careTitle")}
          </h2>
        </div>
      </section>

      <section style={{ paddingTop: 30, paddingBottom: 90 }}>
        <div className="container">
          <Accordion items={careItems} />
        </div>
      </section>

      {/* Консультируем по размерам, ткани и наличию (rec1507679391) */}
      <ConsultBlock />
    </div>
  );
}
