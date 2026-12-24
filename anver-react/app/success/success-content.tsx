"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useRd } from "@/lib/rd-i18n";
import Consult from "@/components/rd/Consult";
import { IconCheck } from "@/components/rd/icons";

// Страница после заказа (редизайн 2026-12): что дальше при доставке почтой и оплате переводом.

function OrderId() {
  const s = useRd().success;
  const id = useSearchParams().get("id");
  if (!id) return null;
  return (
    <p className="ok-id">
      {s.orderId}: <b>{id.slice(0, 8)}</b>
    </p>
  );
}

export default function SuccessContent() {
  const s = useRd().success;
  return (
    <div className="rd rd-page rd-success">
      <main className="wrap">
        <section className="ok">
          <span className="ok-mark">
            <IconCheck />
          </span>
          <h1>{s.title}</h1>
          <Suspense fallback={null}>
            <OrderId />
          </Suspense>
          <p>{s.text}</p>
          <p>{s.next}</p>
          <p className="ok-fix">{s.fix}</p>
          <Link className="btn btn-primary" href="/">
            {s.home}
          </Link>
        </section>
        <Consult />
      </main>
    </div>
  );
}
