"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { PayPalCheckout } from "@/components/PayPalCheckout";
import { useLanguage } from "@/components/LanguageProvider";
import { trackEvent, type PurchaseItem } from "@/lib/analytics";
import { getCartKitDiscount } from "@/data/kits";
import { getProductBySlug, products, visibleProducts, type Language } from "@/data/products";
import { freeShippingThresholdYen, getShippingYen, storeContact } from "@/data/store";
import { assetPath } from "@/lib/asset-path";
import type { CartLine, CheckoutCustomer } from "@/lib/cart";
import { emptyCheckoutCustomer } from "@/lib/cart";
import { localizedPath } from "@/lib/site";

export function CheckoutContent({ language: forcedLanguage }: { language?: Language }) {
  const { language: contextLanguage } = useLanguage();
  const language = forcedLanguage ?? contextLanguage;
  const defaultSlug = visibleProducts[0]?.slug ?? products[0].slug;

  const [cart, setCart] = useState<CartLine[]>([{ slug: defaultSlug, quantity: 1 }]);
  const [customer, setCustomer] = useState<CheckoutCustomer>(emptyCheckoutCustomer);

  useEffect(() => {
    const savedCart = window.localStorage.getItem("checkout-cart");
    const savedCustomer = window.localStorage.getItem("checkout-customer");
    const params = new URLSearchParams(window.location.search);
    const nextSlug = params.get("product");
    const kitParam = params.get("kit");

    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart) as CartLine[];
        if (Array.isArray(parsedCart) && parsedCart.length) {
          setCart(parsedCart);
        }
      } catch {}
    }

    if (savedCustomer) {
      try {
        const parsedCustomer = JSON.parse(savedCustomer) as Partial<CheckoutCustomer>;
        setCustomer({ ...emptyCheckoutCustomer, ...parsedCustomer });
      } catch {}
    }

    if (kitParam) {
      const kitLines = kitParam
        .split(",")
        .map((slug) => slug.trim())
        .filter((slug) => {
          const product = getProductBySlug(slug);
          return Boolean(product) && !product!.image.startsWith("/placeholders/");
        })
        .map((slug) => ({ slug, quantity: 1 }));

      if (kitLines.length) {
        setCart(kitLines);
      }
    } else if (nextSlug && getProductBySlug(nextSlug)) {
      setCart([{ slug: nextSlug, quantity: 1 }]);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem("checkout-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    window.localStorage.setItem("checkout-customer", JSON.stringify(customer));
  }, [customer]);

  const validLines = cart
    .map((line) => {
      const product = getProductBySlug(line.slug);
      return product
        ? {
            ...line,
            product,
            lineTotal: product.priceYen * line.quantity,
            lineWeight: product.shippingWeightGrams * line.quantity
          }
        : null;
    })
    .filter(
      (
        line
      ): line is {
        slug: string;
        quantity: number;
        product: NonNullable<ReturnType<typeof getProductBySlug>>;
        lineTotal: number;
        lineWeight: number;
      } => Boolean(line)
    );

  const copy = {
    pt: {
      eyebrow: "Iniciar pedido",
      title: "Monte seu pedido com mais de um produto.",
      lead: "Agora o pedido aceita vários itens, quantidade por produto e dados completos para contato e entrega.",
      product: "Produto",
      quantity: "Quantidade",
      addProduct: "Adicionar produto",
      remove: "Remover",
      customer: "Nome",
      customerEmail: "Email",
      customerPhone: "Telefone",
      address1: "Endereço",
      address2: "Complemento",
      postalCode: "CEP",
      city: "Cidade no Japão",
      notes: "Observações",
      subtotal: "Subtotal",
      discount: "Desconto do kit",
      shippingEstimate: "Frete",
      free: "Grátis",
      total: "Total",
      email: "Enviar por email",
      whatsapp: "Enviar por WhatsApp",
      paypal: "Pagar com PayPal",
      paypalLead: "Checkout online com PayPal. O total é recalculado no servidor antes da captura.",
      browse: "Voltar ao catálogo",
      placeholderName: "Seu nome",
      placeholderEmail: "voce@email.com",
      placeholderPhone: "+81...",
      placeholderAddress1: "Rua, número, bairro",
      placeholderAddress2: "Apartamento, prédio, referência",
      placeholderPostalCode: "000-0000",
      placeholderCity: "Tokyo, Osaka, Kyoto...",
      placeholderNotes: "Dúvidas, horário de entrega, pedido maior...",
      shippingNote: `O frete é calculado pelo peso do pedido. Enviamos do Brasil pelos Correios, com rastreio, em cerca de 18 a 22 dias úteis. Frete grátis a partir de JPY ${freeShippingThresholdYen.toLocaleString()} em produtos.`
    },
    ja: {
      eyebrow: "注文を始める",
      title: "複数商品をまとめて注文できます。",
      lead: "商品ごとの数量、連絡先、配送先をまとめて送れる簡易カートです。",
      product: "商品",
      quantity: "数量",
      addProduct: "商品を追加",
      remove: "削除",
      customer: "お名前",
      customerEmail: "メール",
      customerPhone: "電話番号",
      address1: "住所",
      address2: "建物名・部屋番号",
      postalCode: "郵便番号",
      city: "お届け先の都市",
      notes: "ご要望",
      subtotal: "商品小計",
      discount: "セット割引",
      shippingEstimate: "送料",
      free: "無料",
      total: "合計",
      email: "メールで送る",
      whatsapp: "WhatsAppで送る",
      paypal: "PayPalで支払う",
      paypalLead: "PayPalオンライン決済です。合計金額は確定前にサーバー側で再計算されます。",
      browse: "商品一覧へ戻る",
      placeholderName: "お名前",
      placeholderEmail: "name@example.com",
      placeholderPhone: "+81...",
      placeholderAddress1: "町名・番地",
      placeholderAddress2: "建物名・部屋番号",
      placeholderPostalCode: "000-0000",
      placeholderCity: "Tokyo, Osaka, Kyoto...",
      placeholderNotes: "配送希望、まとめ買い、質問など",
      shippingNote: `送料は注文の重量で決まります。ブラジルから追跡番号付きの国際郵便で発送し、お届けまで約18〜22営業日です。商品代金が JPY ${freeShippingThresholdYen.toLocaleString()} 以上で送料無料です。`
    }
  } as const;

  const t = copy[language];
  const subtotal = validLines.reduce((sum, line) => sum + line.lineTotal, 0);
  const totalWeightGrams = validLines.reduce((sum, line) => sum + line.lineWeight, 0);
  const { discountYen } = getCartKitDiscount(cart);
  const discount = Math.min(Math.max(0, discountYen), subtotal);
  const merchandise = subtotal - discount;
  const shippingEstimate = getShippingYen(totalWeightGrams, merchandise);
  const shippingLabel = shippingEstimate > 0 ? `JPY ${shippingEstimate.toLocaleString()}` : t.free;
  const freeShippingRemaining = Math.max(0, freeShippingThresholdYen - merchandise);
  const freeShippingHint =
    merchandise > 0 && freeShippingRemaining > 0
      ? language === "pt"
        ? `Faltam JPY ${freeShippingRemaining.toLocaleString()} em produtos para o frete ser grátis.`
        : `あと JPY ${freeShippingRemaining.toLocaleString()} のご注文で送料無料になります。`
      : "";
  const total = merchandise + shippingEstimate;

  const purchaseItems: PurchaseItem[] = validLines.map((line) => ({
    item_id: line.slug,
    item_name: line.product.name[language],
    quantity: line.quantity,
    price: line.product.priceYen
  }));

  const message = useMemo(() => {
    const orderLines = validLines.map(
      (line, index) =>
        `${index + 1}. ${line.product.name[language]} x ${line.quantity} = JPY ${line.lineTotal.toLocaleString()}`
    );

    return [
      language === "pt" ? "Novo pedido da loja" : "新しい注文希望",
      "",
      ...orderLines,
      "",
      `${t.subtotal}: JPY ${subtotal.toLocaleString()}`,
      ...(discount > 0 ? [`${t.discount}: -JPY ${discount.toLocaleString()}`] : []),
      `${t.shippingEstimate}: ${shippingLabel}`,
      `${t.total}: JPY ${total.toLocaleString()}`,
      `${t.customer}: ${customer.name || "-"}`,
      `${t.customerEmail}: ${customer.email || "-"}`,
      `${t.customerPhone}: ${customer.phone || "-"}`,
      `${t.address1}: ${customer.addressLine1 || "-"}`,
      `${t.address2}: ${customer.addressLine2 || "-"}`,
      `${t.postalCode}: ${customer.postalCode || "-"}`,
      `${t.city}: ${customer.city || "-"}`,
      `${t.notes}: ${customer.notes || "-"}`
    ].join("\n");
  }, [customer, discount, language, shippingLabel, subtotal, t.address1, t.address2, t.city, t.customer, t.customerEmail, t.customerPhone, t.discount, t.notes, t.postalCode, t.shippingEstimate, t.subtotal, t.total, total, validLines]);

  const emailHref = `mailto:${storeContact.email}?subject=${encodeURIComponent(language === "pt" ? "Novo pedido da loja" : "新しい注文希望")}&body=${encodeURIComponent(message)}`;
  const whatsappHref = storeContact.whatsappNumber
    ? `https://wa.me/${storeContact.whatsappNumber}?text=${encodeURIComponent(message)}`
    : "";

  return (
    <section className="section">
      <div className="container checkout-grid">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h1>{t.title}</h1>
          <p className="lead">{t.lead}</p>

          <div className="checkout-form-shell">
            {cart.map((line, index) => {
              const currentProduct = getProductBySlug(line.slug) ?? visibleProducts[0] ?? products[0];

              return (
                <div key={`${line.slug}-${index}`} className="cart-line">
                  <label className="field-block">
                    <span>{t.product}</span>
                    <select
                      className="field-input"
                      value={line.slug}
                      onChange={(event) => {
                        const next = [...cart];
                        next[index] = { ...next[index], slug: event.target.value };
                        setCart(next);
                        if (index === 0) {
                          window.history.replaceState(
                            {},
                            "",
                            `${localizedPath("/checkout", language)}?product=${event.target.value}`
                          );
                        }
                      }}
                    >
                      {visibleProducts.map((item) => (
                        <option key={item.slug} value={item.slug}>
                          {item.name[language]}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field-block">
                    <span>{t.quantity}</span>
                    <input
                      className="field-input"
                      type="number"
                      min={1}
                      value={line.quantity}
                      onChange={(event) => {
                        const next = [...cart];
                        next[index] = { ...next[index], quantity: Math.max(1, Number(event.target.value) || 1) };
                        setCart(next);
                      }}
                    />
                  </label>

                  <div className="cart-line-meta">
                    <span>{currentProduct.name[language]}</span>
                    {cart.length > 1 ? (
                      <button
                        type="button"
                        className="cart-line-remove"
                        onClick={() => setCart(cart.filter((_, lineIndex) => lineIndex !== index))}
                      >
                        {t.remove}
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              className="button-secondary button-inline"
              onClick={() => setCart([...cart, { slug: defaultSlug, quantity: 1 }])}
            >
              {t.addProduct}
            </button>

            <label className="field-block">
              <span>{t.customer}</span>
              <input
                className="field-input"
                value={customer.name}
                onChange={(event) => setCustomer((current) => ({ ...current, name: event.target.value }))}
                placeholder={t.placeholderName}
              />
            </label>
            <label className="field-block">
              <span>{t.customerEmail}</span>
              <input
                className="field-input"
                value={customer.email}
                onChange={(event) => setCustomer((current) => ({ ...current, email: event.target.value }))}
                placeholder={t.placeholderEmail}
              />
            </label>
            <label className="field-block">
              <span>{t.customerPhone}</span>
              <input
                className="field-input"
                value={customer.phone}
                onChange={(event) => setCustomer((current) => ({ ...current, phone: event.target.value }))}
                placeholder={t.placeholderPhone}
              />
            </label>
            <label className="field-block">
              <span>{t.address1}</span>
              <input
                className="field-input"
                value={customer.addressLine1}
                onChange={(event) =>
                  setCustomer((current) => ({ ...current, addressLine1: event.target.value }))
                }
                placeholder={t.placeholderAddress1}
              />
            </label>
            <label className="field-block">
              <span>{t.address2}</span>
              <input
                className="field-input"
                value={customer.addressLine2}
                onChange={(event) =>
                  setCustomer((current) => ({ ...current, addressLine2: event.target.value }))
                }
                placeholder={t.placeholderAddress2}
              />
            </label>
            <label className="field-block">
              <span>{t.postalCode}</span>
              <input
                className="field-input"
                value={customer.postalCode}
                onChange={(event) =>
                  setCustomer((current) => ({ ...current, postalCode: event.target.value }))
                }
                placeholder={t.placeholderPostalCode}
              />
            </label>
            <label className="field-block">
              <span>{t.city}</span>
              <input
                className="field-input"
                value={customer.city}
                onChange={(event) => setCustomer((current) => ({ ...current, city: event.target.value }))}
                placeholder={t.placeholderCity}
              />
            </label>
            <label className="field-block">
              <span>{t.notes}</span>
              <textarea
                className="field-input field-textarea"
                value={customer.notes}
                onChange={(event) => setCustomer((current) => ({ ...current, notes: event.target.value }))}
                placeholder={t.placeholderNotes}
              />
            </label>
          </div>
        </div>

        <aside className="checkout-summary">
          <div className="checkout-product-card">
            <span className="pill">{language === "pt" ? "Resumo do pedido" : "注文内容"}</span>
            <h2>{language === "pt" ? "Seu carrinho" : "カート内容"}</h2>
            <div className="checkout-line-list">
              {validLines.map((line, index) => (
                <div key={`${line.slug}-${index}`} className="checkout-line-item">
                  <img
                    src={assetPath(line.product.image)}
                    alt={line.product.name[language]}
                    className="checkout-line-image"
                  />
                  <div>
                    <strong>{line.product.name[language]}</strong>
                    <p>
                      {line.quantity} x JPY {line.product.priceYen.toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <dl className="detail-list">
              <div>
                <dt>{t.subtotal}</dt>
                <dd>JPY {subtotal.toLocaleString()}</dd>
              </div>
              {discount > 0 ? (
                <div className="detail-discount">
                  <dt>{t.discount}</dt>
                  <dd>-JPY {discount.toLocaleString()}</dd>
                </div>
              ) : null}
              <div>
                <dt>{t.shippingEstimate}</dt>
                <dd>{shippingLabel}</dd>
              </div>
              <div>
                <dt>{t.total}</dt>
                <dd>JPY {total.toLocaleString()}</dd>
              </div>
            </dl>
          </div>

          <p className="checkout-note">{t.shippingNote}</p>
          {freeShippingHint ? <p className="checkout-note">{freeShippingHint}</p> : null}

          <div className="checkout-product-card paypal-card">
            <span className="pill">{t.paypal}</span>
            <h2>{t.paypal}</h2>
            <p className="checkout-note">{t.paypalLead}</p>
            <PayPalCheckout
              cart={cart}
              customer={customer}
              language={language}
              amountTotal={total}
              shippingTotal={shippingEstimate}
              items={purchaseItems}
            />
          </div>

          <div className="hero-actions checkout-actions">
            <a
              href={emailHref}
              className="button-primary"
              onClick={() =>
                trackEvent("generate_lead", {
                  method: "email",
                  value: total,
                  currency: "JPY",
                  items: purchaseItems
                })
              }
            >
              {t.email}
            </a>
            {storeContact.whatsappNumber ? (
              <a href={whatsappHref} className="button-secondary" target="_blank" rel="noreferrer">
                {t.whatsapp}
              </a>
            ) : null}
            <Link href={localizedPath("/products", language)} className="text-link">
              {t.browse}
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
