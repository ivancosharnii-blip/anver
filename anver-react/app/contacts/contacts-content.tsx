"use client";

import { useEffect, useState } from "react";
import { CONTACTS } from "@/lib/site";
import { useRd } from "@/lib/rd-i18n";
import Consult from "@/components/rd/Consult";
import { IconBox, IconCard, IconClock } from "@/components/rd/icons";

// «Покупателям» (редизайн 2026-12, design/info.html): доставка почтой, возврат, уход, контакты.

const IDS = ["delivery", "returns", "care", "contacts"] as const;

function List({ items }: { items: string[] }) {
  return (
    <ul>
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}

export default function ContactsContent() {
  const r = useRd();
  const i = r.info;
  const fab = r.product.fabric;
  const [active, setActive] = useState<string>(IDS[0]);

  // Подсветка раздела в боковом меню: последний раздел, чей верх выше трети экрана.
  useEffect(() => {
    const onScroll = () => {
      let cur: string = IDS[0];
      for (const id of IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) cur = id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = IDS[IDS.length - 1];
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", onScroll);
    };
  }, []);

  const factIcons = [<IconBox key="b" />, <IconClock key="c" />, <IconCard key="k" />];

  return (
    <div className="rd rd-page rd-info">
      <main className="wrap">
        <div className="info">
          <nav className="side" aria-label={i.title}>
            {IDS.map((id, n) => (
              <a key={id} href={`#${id}`} aria-current={active === id}>
                {i.nav[n]}
              </a>
            ))}
          </nav>

          <div>
            <h1>{i.title}</h1>
            <p className="info-lead">{i.lead}</p>

            <section className="blk" id="delivery">
              <h2>{i.nav[0]}</h2>
              <p>{i.deliveryLead}</p>
              <div className="facts">
                {i.facts.map((f, n) => (
                  <div className="fact" key={f.b}>
                    {factIcons[n]}
                    <b>{f.b}</b>
                    <p>{f.p}</p>
                  </div>
                ))}
              </div>
              <div className="cols">
                <div className="col">
                  <h3>{i.cancelTitle}</h3>
                  <List items={i.cancel} />
                </div>
                <div className="col">
                  <h3>{i.fixTitle}</h3>
                  <List items={i.fix} />
                </div>
              </div>
            </section>

            <section className="blk" id="returns">
              <h2>{i.nav[1]}</h2>
              <p>{i.returnsLead}</p>
              <div className="cols">
                <div className="col">
                  <h3>{i.changedTitle}</h3>
                  <List items={i.changed} />
                </div>
                <div className="col">
                  <h3>{i.defectTitle}</h3>
                  <List items={i.defect} />
                </div>
              </div>
              <p>{i.custom}</p>
              <p className="note">{i.charity}</p>
            </section>

            <section className="blk" id="care">
              <h2>{i.nav[2]}</h2>
              <p>{i.careLead}</p>
              <div className="care">
                <div className="col">
                  <h3>{fab["Ранфорс"]}</h3>
                  <List items={i.careRanforce} />
                </div>
                <div className="col">
                  <h3>{fab["Сатин"]}</h3>
                  <List items={i.careSateen} />
                </div>
                <div className="col">
                  <h3>{fab["Сатин с принтом"]}</h3>
                  <List items={i.carePrint} />
                </div>
              </div>
              <p>{i.stains}</p>
            </section>

            <section className="blk" id="contacts">
              <h2>{i.nav[3]}</h2>
              <div className="contacts">
                <div className="fact">
                  <b>{i.phone}</b>
                  <p>
                    <a href={CONTACTS.phoneLink}>{CONTACTS.phoneDisplay}</a>
                    <br />
                    {i.phoneSub}
                  </p>
                </div>
                <div className="fact">
                  <b>{i.email}</b>
                  <p>
                    <a href={CONTACTS.emailLink}>{CONTACTS.email}</a>
                  </p>
                </div>
                <div className="fact">
                  <b>{i.workshop}</b>
                  <p>{CONTACTS.address}</p>
                </div>
              </div>
              <Consult />
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
