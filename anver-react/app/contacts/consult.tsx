"use client";

// Блок «Консультируем по размерам, ткани и наличию».
// Воспроизведён по оригиналу Tilda-сайта (rec1507679391 в site/contacts.html,
// site/feedback.html, site/success.html). Все тексты дословно из оригинала.
import { PhoneIcon, TelegramIcon, WhatsAppIcon, ViberIcon } from "./icons";
import { useLang } from "@/context/LanguageContext";

export default function ConsultBlock() {
  const { t } = useLang();
  return (
    <section className="section" style={{ paddingTop: "var(--space-9)", paddingBottom: "var(--space-9)" }}>
      <div className="container">
        <div
          style={{
            background: "var(--color-bg-soft)",
            border: "1px solid var(--color-border)",
            borderRadius: 8,
            padding: "40px 60px 30px",
          }}
        >
          <style>{`
            .consult-phone:hover { background-color: var(--color-primary) !important; }
            @keyframes consult-dot { 0%,100% { opacity: 1; } 50% { opacity: 0; } }
            .consult-dot { animation: consult-dot 1.4s ease-in-out infinite; }
          `}</style>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: 24,
              flexWrap: "wrap",
            }}
          >
            <div style={{ maxWidth: 560 }}>
              <h2
                className="consult-title"
                style={{
                  fontSize: "var(--step-h3)",
                  fontWeight: 500,
                  color: "var(--color-text)",
                  fontFamily: "var(--font-display)",
                  lineHeight: 1.2,
                  marginBottom: 8,
                }}
              >
                {t("home.consultTitle")}
              </h2>
              <p
                className="consult-sub"
                style={{ fontSize: "var(--step-body)", fontWeight: 400, color: "var(--color-text-soft)", lineHeight: 1.65 }}
              >
                {t("home.consultDescr")}
              </p>
            </div>
            <div
              style={{
                background: "var(--color-bg)",
                borderRadius: 4,
                padding: "4px 8px",
                whiteSpace: "nowrap",
              }}
            >
              <span style={{ fontSize: "var(--step-small)", fontWeight: 400, color: "var(--color-text-soft)", lineHeight: 1.55 }}>
                {t("home.consultNote")}
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 24,
              flexWrap: "wrap",
              marginTop: 30,
            }}
          >
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
              <a
                href="tel:+37379476327"
                className="consult-phone"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 12,
                  background: "var(--color-accent)",
                  border: "1px solid var(--color-primary)",
                  borderRadius: 8,
                  padding: "8px 20px",
                  color: "var(--color-bg)",
                  textDecoration: "none",
                  transition: "background-color 0.2s ease",
                  minHeight: 44,
                }}
              >
                <PhoneIcon size={24} color="var(--color-bg)" />
                <span style={{ fontSize: "var(--step-small)", fontWeight: 600, whiteSpace: "nowrap" }}>+373 794 76 327</span>
              </a>
              <a
                href="https://wa.me/qr/Y7IWXEYL46C3N1"
                target="_blank"
                rel="nofollow"
                aria-label="WhatsApp"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "var(--color-bg)",
                  border: "1px solid var(--color-border)",
                  borderRadius: 8,
                  padding: "8px 24px",
                  minHeight: 44,
                  minWidth: 44,
                }}
              >
                <WhatsAppIcon size={24} />
              </a>
              <a
                href="https://t.me/+37379476327"
                target="_blank"
                rel="nofollow"
                aria-label="Telegram"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "var(--color-bg)",
                  border: "1px solid var(--color-border)",
                  borderRadius: 8,
                  padding: "8px 24px",
                  minHeight: 44,
                  minWidth: 44,
                }}
              >
                <TelegramIcon size={24} />
              </a>
              <div
                aria-label="Viber"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "var(--color-bg)",
                  border: "1px solid var(--color-border)",
                  borderRadius: 8,
                  padding: "8px 24px",
                  minHeight: 44,
                  minWidth: 44,
                }}
              >
                <ViberIcon size={24} />
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    justifyContent: "flex-end",
                  }}
                >
                  <span style={{ fontSize: "var(--step-body)", fontWeight: 500, color: "var(--color-text)", lineHeight: 1.3 }}>
                    Вера
                  </span>
                  <span
                    className="consult-dot"
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: "var(--color-online)",
                      display: "inline-block",
                      flexShrink: 0,
                    }}
                  />
                </div>
                <div style={{ fontSize: "var(--step-small)", fontWeight: 400, color: "var(--color-text-soft)", lineHeight: 1.3 }}>
                  {t("home.managerRole")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
