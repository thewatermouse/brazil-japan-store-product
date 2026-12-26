"use client";

import { useLanguage } from "@/components/LanguageProvider";
import type { Language } from "@/data/products";
import { freeShippingThresholdYen, shippingEstimateTiers } from "@/data/store";

const copy = {
  pt: {
    eyebrow: "Frete e entrega",
    title: "Como funciona o envio para o Japão.",
    lead: `O frete é calculado pelo peso do pedido e reflete o custo real do envio internacional. Pedidos com JPY ${freeShippingThresholdYen.toLocaleString()} ou mais em produtos têm frete grátis.`,
    cards: [
      { title: "Enviado do Brasil", text: "Todos os pedidos saem do Brasil pelos Correios (Exporta Fácil), com código de rastreio enviado por email." },
      { title: "Prazo", text: "Cerca de 18 a 22 dias úteis após a postagem, variando com o desembaraço aduaneiro no Japão." },
      { title: "Frete grátis", text: `Pedidos com JPY ${freeShippingThresholdYen.toLocaleString()} ou mais em produtos (já com o desconto de kit) não pagam frete. Kits e compras em quantidade ajudam a chegar lá.` }
    ],
    tableTitle: "Frete por peso do pedido",
    weight: "Peso total do pedido",
    price: "Frete",
    upTo: "até",
    freeRow: `Pedido com JPY ${freeShippingThresholdYen.toLocaleString()} ou mais em produtos`,
    freeValue: "Grátis",
    note: "Valores em ienes, calculados a partir da tabela dos Correios. Podem ser reajustados conforme câmbio e tarifa."
  },
  ja: {
    eyebrow: "配送について",
    title: "日本向け配送の考え方。",
    lead: `送料は注文の重量に応じた実費です。商品代金が JPY ${freeShippingThresholdYen.toLocaleString()} 以上のご注文は送料無料です。`,
    cards: [
      { title: "ブラジルから発送", text: "すべてのご注文はブラジルから郵便（Correios Exporta Fácil）で発送し、追跡番号をメールでお知らせします。" },
      { title: "お届けまで", text: "発送後およそ18〜22営業日です。日本での通関状況により前後します。" },
      { title: "送料無料", text: `商品代金（セット割引後）が JPY ${freeShippingThresholdYen.toLocaleString()} 以上のご注文は送料無料です。セットやまとめ買いがおすすめです。` }
    ],
    tableTitle: "重量別の送料",
    weight: "注文総重量",
    price: "送料",
    upTo: "〜",
    freeRow: `商品代金 JPY ${freeShippingThresholdYen.toLocaleString()} 以上`,
    freeValue: "無料",
    note: "金額は郵便料金表をもとにした日本円換算で、為替や料金改定により変更される場合があります。"
  }
} as const;

export function ShippingContent({ language: forcedLanguage }: { language?: Language }) {
  const { language: contextLanguage } = useLanguage();
  const language = forcedLanguage ?? contextLanguage;
  const t = copy[language];

  return (
    <section className="section">
      <div className="container prose-shell">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <p className="lead">{t.lead}</p>
        <div className="stack-grid">
          {t.cards.map((card, index) => (
            <article key={card.title} className="step-card">
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h2>{card.title}</h2>
              <p>{card.text}</p>
            </article>
          ))}
        </div>

        <section className="product-section-card shipping-table-card">
          <p className="eyebrow">{t.tableTitle}</p>
          <div className="shipping-table">
            <div className="shipping-table-row shipping-table-head">
              <strong>{t.weight}</strong>
              <strong>{t.price}</strong>
            </div>
            {shippingEstimateTiers.map((tier) => (
              <div key={tier.maxWeightGrams} className="shipping-table-row">
                <span>{t.upTo} {tier.maxWeightGrams}g</span>
                <span>JPY {tier.estimatedYen.toLocaleString()}</span>
              </div>
            ))}
            <div className="shipping-table-row">
              <strong>{t.freeRow}</strong>
              <strong>{t.freeValue}</strong>
            </div>
          </div>
          <p>{t.note}</p>
        </section>
      </div>
    </section>
  );
}
