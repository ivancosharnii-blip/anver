"use client";

import { useLang } from "@/context/LanguageContext";
import { BED_SIZES } from "@/lib/bed-sizes";

type SizeTablePopupProps = {
  onClose: () => void;
};

// Реальные размеры постельного белья Anver — берутся из единого источника lib/bed-sizes.ts

/** Заголовки столбцов таблицы: RU/RO */
const HEADERS_RU = ["Размер", "Пододеяльник", "Простыня", "Наволочки"] as const;
const HEADERS_RO = ["Dimensiune", "Cearșaf de plapumă", "Cearșaf", "2 fețe de pernă"] as const;

export default function SizeTable({ onClose }: SizeTablePopupProps) {
  const { t, lang } = useLang();
  const headers = lang === "ro" ? HEADERS_RO : HEADERS_RU;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1200,
        background: "rgba(0,0,0,0.35)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "var(--color-bg)",
          borderRadius: 16,
          padding: 28,
          maxWidth: 520,
          width: "100%",
          boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ fontSize: 18, fontWeight: 600, color: "var(--color-text)" }}>
            {t("modal.sizeTable")}
          </h3>
          <button
            onClick={onClose}
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "var(--color-bg-soft)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
              lineHeight: 1,
              border: "none",
              cursor: "pointer",
            }}
            aria-label={t("modal.close")}
          >
            ×
          </button>
        </div>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: 14,
          }}
        >
          <thead>
            <tr style={{ background: "var(--color-bg-soft)" }}>
              <th style={{ padding: "10px 12px", textAlign: "left", fontWeight: 600, borderBottom: "1px solid var(--color-border)" }}>
                {headers[0]}
              </th>
              <th style={{ padding: "10px 12px", textAlign: "center", fontWeight: 600, borderBottom: "1px solid var(--color-border)" }}>
                {headers[1]}
              </th>
              <th style={{ padding: "10px 12px", textAlign: "center", fontWeight: 600, borderBottom: "1px solid var(--color-border)" }}>
                {headers[2]}
              </th>
              <th style={{ padding: "10px 12px", textAlign: "center", fontWeight: 600, borderBottom: "1px solid var(--color-border)" }}>
                {headers[3]}
              </th>
            </tr>
          </thead>
          <tbody>
            {BED_SIZES.map((row) => {
              const label = lang === "ro" ? row.labelRo : row.labelRu;
              return (
                <tr
                  key={row.labelRu}
                  style={{
                    borderBottom: "1px solid #eee",
                  }}
                >
                  <td style={{ padding: "10px 12px", fontWeight: 500, color: "var(--color-text)" }}>
                    {label}
                  </td>
                  <td style={{ padding: "10px 12px", textAlign: "center", color: "var(--color-text)" }}>
                    {row.duvet}
                  </td>
                  <td style={{ padding: "10px 12px", textAlign: "center", color: "var(--color-text)" }}>
                    {row.sheet}
                  </td>
                  <td style={{ padding: "10px 12px", textAlign: "center", color: "var(--color-text)" }}>
                    {row.pillowcases}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <p style={{ marginTop: 16, fontSize: 12, color: "var(--color-muted)", lineHeight: 1.5 }}>
          {lang === "ro"
            ? "Dimensiunile sunt în centimetri (cm). Vă rugăm să măsurați salteaua și plapuma înainte de a alege."
            : "Размеры указаны в сантиметрах (см). Пожалуйста, измерьте матрас и одеяло перед выбором."}
        </p>
      </div>
    </div>
  );
}
