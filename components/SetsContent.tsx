"use client";

import Link from "next/link";

import { useLanguage } from "@/components/LanguageProvider";
import type { Language } from "@/data/products";
import { getKitPricing, kits } from "@/data/kits";
import { getShippingYen } from "@/data/store";
import { localizedPath } from "@/lib/site";

const copy = {
  pt: {
    eyebrow: "Kits sugeridos",
    title: "Combinações prontas para presente, rotina e descoberta.",
    lead: "Combinações prontas, com desconto sobre a compra avulsa. O kit Brasil Completo ainda inclui frete grátis para o Japão.",
    cta: "Pedir este kit",
    was: "de",
    save: "Economize",
    includes: "Inclui",
    freeShipping: "Frete grátis"
  },
  ja: {
    eyebrow: "おすすめセット",
    title: "ギフト用、日常用、はじめて用の組み合わせ。",
    lead: "選びやすい組み合わせセットです。単品購入よりお得な価格でご用意しています。「ブラジルまるごとセット」は日本まで送料無料です。",
    cta: "このセットを注文",
    was: "通常",
    save: "お得",
    includes: "内容",
    freeShipping: "送料無料"
  }
} as const;

function formatYen(value: number, language: Language) {
  return `JPY ${value.toLocaleString(language === "pt" ? "pt-BR" : "ja-JP")}`;
}

export function SetsContent({ language: forcedLanguage }: { language?: Language }) {
  const { language: contextLanguage } = useLanguage();
  const language = forcedLanguage ?? contextLanguage;
  const t = copy[language];

  return (
    <section className="section">
      <div className="container">
        <div className="section-heading narrow">
          <div>
            <p className="eyebrow">{t.eyebrow}</p>
            <h1>{t.title}</h1>
          </div>
          <p>{t.lead}</p>
        </div>

        <div className="journal-grid">
          {kits.map((kit, index) => {
            const { items, fullYen, priceYen, savingsYen } = getKitPricing(kit);
            const kitParam = items.map((product) => product.slug).join(",");
            const kitWeight = items.reduce((sum, product) => sum + product.shippingWeightGrams, 0);
            const shipsFree = getShippingYen(kitWeight, priceYen) === 0;

            return (
              <article key={kit.id} className="journal-card kit-card">
                <p className="eyebrow">Set 0{index + 1}</p>
                <h3>{kit.name[language]}</h3>
                <p>{kit.tagline[language]}</p>

                <p className="kit-includes-label eyebrow">{t.includes}</p>
                <ul className="bullet-list">
                  {items.map((product) => (
                    <li key={product.slug}>{product.name[language]}</li>
                  ))}
                </ul>

                <div className="kit-price-row">
                  <span className="kit-price-now">{formatYen(priceYen, language)}</span>
                  {savingsYen > 0 ? (
                    <span className="kit-price-was">
                      {t.was} {formatYen(fullYen, language)}
                    </span>
                  ) : null}
                </div>
                {savingsYen > 0 ? (
                  <span className="pill kit-save-pill">
                    {t.save} {formatYen(savingsYen, language)}
                  </span>
                ) : null}
                {shipsFree ? <span className="pill kit-save-pill">{t.freeShipping}</span> : null}

                <Link
                  href={`${localizedPath("/checkout", language)}?kit=${kitParam}`}
                  className="button-secondary button-inline kit-cta"
                >
                  {t.cta}
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
