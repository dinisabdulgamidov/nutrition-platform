"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { BasketIcon } from "../components/CartLink";
import { changeQuantity, clearCart, removeLine, useCart } from "../order/cart-store";
import { describeChoices, emptyRecipient, getDish, hasRestaurantPhone, lineKey, MAX_QUANTITY, money, orderMessage, recipientErrors, restaurantPhone, summarizeCart, whatsappLink, type Fulfilment, type Recipient } from "../order/order-model";

export default function CartCheckout() {
  const lines = useCart();
  const summary = summarizeCart(lines);
  const [fulfilment, setFulfilment] = useState<Fulfilment>("delivery");
  const [confirmClear, setConfirmClear] = useState(false);
  const [recipient, setRecipient] = useState<Recipient>(emptyRecipient);
  const [attempted, setAttempted] = useState(false);
  const errors = recipientErrors(recipient, fulfilment);
  const [copyFeedback, setCopyFeedback] = useState({ message: "", status: "" });
  const draftRef = useRef<HTMLTextAreaElement>(null);
  const message = orderMessage(lines, fulfilment, recipient);
  const copyStatus = copyFeedback.message === message ? copyFeedback.status : "";

  function updateRecipient(field: keyof Recipient, value: string) {
    setRecipient(previous => ({ ...previous, [field]: value }));
  }

  function validate() {
    setAttempted(true);
    const first = (["name", "phone", "address"] as const).find(field => errors[field]);
    if (first) {
      document.getElementById("recipient-" + first)?.focus();
      return false;
    }
    return !!message;
  }

  function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;
    const url = whatsappLink(restaurantPhone, message);
    if (!url) return;
    // Create the external URL only on explicit submit. No prefetch or storage.
    // Use same-tab navigation for a direct mobile WhatsApp hand-off.
    const link = document.createElement("a");
    link.href = url;
    link.rel = "noreferrer";
    link.referrerPolicy = "no-referrer";
    link.click();
  }

  async function copyDraft() {
    if (!validate()) return;
    try {
      await navigator.clipboard.writeText(message);
      setCopyFeedback({ message, status: "Текст заказа скопирован. Его можно вставить в чат ресторана." });
    } catch {
      const field = draftRef.current;
      if (field) {
        field.focus();
        field.select();
        field.setSelectionRange(0, field.value.length);
      }
      setCopyFeedback({ message, status: "Текст заказа выделен. Скопируй его через меню браузера." });
    }
  }

  if (!lines.length) return (
    <section className="container checkout-empty">
      <div className="checkout-empty-icon"><BasketIcon/></div>
      <h2>Корзина пока пуста</h2>
      <p>Добавь любимые блюда из меню ресторана. Здесь появятся выбранные позиции и стоимость заказа.</p>
      <Link className="checkout-primary" href="/menu">Перейти к меню <span aria-hidden="true">→</span></Link>
    </section>
  );

  const nutrients = [
    { label: "Ккал", unit: "", ...summary.nutrition.kcal },
    { label: "Белки", unit: " г", ...summary.nutrition.protein },
    { label: "Жиры", unit: " г", ...summary.nutrition.fat },
    { label: "Углеводы", unit: " г", ...summary.nutrition.carbs }
  ];
  const incomplete = nutrients.some(nutrient => nutrient.known < summary.quantity);

  return (
    <form className="container checkout-layout" onSubmit={submitOrder} noValidate autoComplete="off">
      <div className="checkout-main">
        <section className="checkout-panel" aria-label="Блюда в корзине">
          <div className="checkout-panel-heading"><h2>Выбранные блюда</h2><button className="checkout-text-button" type="button" onClick={() => setConfirmClear(true)}>Очистить</button></div>
          {confirmClear && <div className="checkout-clear-confirm" role="group" aria-label="Подтверждение очистки"><p>Удалить все блюда из корзины?</p><button type="button" onClick={() => { clearCart(); setConfirmClear(false); setRecipient(emptyRecipient); setAttempted(false); }}>Да, очистить</button><button type="button" onClick={() => setConfirmClear(false)}>Отмена</button></div>}
          <div className="checkout-lines">
            {lines.map(line => {
              const dish = getDish(line.dishId)!;
              const key = lineKey(line);
              const options = describeChoices(dish, line.choices);
              const label = dish.name + (options ? " (" + options + ")" : "");
              return (
                <article className="checkout-line" key={key} data-dish-id={dish.id}>
                  <div className="checkout-line-info"><h3>{dish.name}</h3>{options && <p>{options}</p>}<small>{money(dish.price)} за позицию</small></div>
                  <div className="checkout-line-actions">
                    <div className="quantity-control">
                      <button type="button" onClick={() => changeQuantity(key, -1)} aria-label={"Уменьшить количество: " + label}>−</button>
                      <span aria-label="Количество">{line.quantity}</span>
                      <button type="button" disabled={line.quantity >= MAX_QUANTITY} onClick={() => changeQuantity(key, 1)} aria-label={"Увеличить количество: " + label}>+</button>
                    </div>
                    <strong>{money(dish.price * line.quantity)}</strong>
                    <button className="checkout-text-button" type="button" onClick={() => removeLine(key)} aria-label={"Удалить: " + label}>Удалить</button>
                  </div>
                </article>
              );
            })}
          </div>
          <Link className="checkout-back" href="/menu">← Добавить ещё блюда</Link>
        </section>

        <section className="checkout-panel" aria-labelledby="cart-nutrition">
          <h2 id="cart-nutrition">КБЖУ выбранных блюд</h2>
          <div className="checkout-nutrition-grid">
            {nutrients.map(nutrient => <div key={nutrient.label}><span>{nutrient.label}</span><strong>{nutrient.known ? nutrient.value.toLocaleString("ru-RU") + nutrient.unit : "—"}</strong>{nutrient.known < summary.quantity && <small>{nutrient.known} из {summary.quantity} порций с данными</small>}</div>)}
          </div>
          <p className="checkout-note">{incomplete ? "Показана только сумма известных значений, не полный итог. " : ""}Расчёт по данным исходного меню (единица расчёта не подтверждена). КБЖУ и состав, в том числе для вариантов, уточняй у ресторана.</p>
        </section>

        <section className="checkout-panel" aria-labelledby="fulfilment-heading">
          <h2 id="fulfilment-heading">Способ получения</h2>
          <fieldset className="checkout-fulfilment">
            <legend className="checkout-sr-only">Способ получения</legend>
            <label className={fulfilment === "delivery" ? "checkout-option is-selected" : "checkout-option"}><input type="radio" name="fulfilment" value="delivery" checked={fulfilment === "delivery"} onChange={() => { setFulfilment("delivery"); }}/><span><strong>Доставка</strong><small>Укажи адрес ниже</small></span></label>
            <label className={fulfilment === "pickup" ? "checkout-option is-selected" : "checkout-option"}><input type="radio" name="fulfilment" value="pickup" checked={fulfilment === "pickup"} onChange={() => { setFulfilment("pickup"); }}/><span><strong>Самовывоз</strong><small>Ресторан подтвердит адрес и время</small></span></label>
          </fieldset>
          <div className="checkout-delivery-note">
            <strong>{fulfilment === "delivery" ? "Доставка курьером" : "Забрать заказ самостоятельно"}</strong>
            <p>{fulfilment === "delivery" ? "Ресторан уточнит зону, стоимость и срок доставки после получения заказа." : "Ресторан уточнит, где и когда можно забрать заказ. Пожалуйста, дождись подтверждения в WhatsApp."}</p>
          </div>
        </section>

        <section className="checkout-panel checkout-recipient" aria-labelledby="recipient-heading">
          <h2 id="recipient-heading">Данные получателя</h2>
          <p className="checkout-note checkout-recipient-intro">Заполни контакты для подтверждения заказа. Все показанные поля обязательны.</p>
          <div className="checkout-recipient-grid">
            <label className="checkout-field" htmlFor="recipient-name">
              <span>Имя получателя <span aria-hidden="true">*</span></span>
              <input id="recipient-name" type="text" required maxLength={80} placeholder="Как к тебе обращаться?" value={recipient.name} onChange={event => updateRecipient("name", event.target.value)} aria-invalid={attempted && !!errors.name} aria-describedby={attempted && errors.name ? "recipient-name-error" : undefined}/>
              {attempted && errors.name && <small id="recipient-name-error" className="checkout-field-error" role="alert">{errors.name}</small>}
            </label>
            <label className="checkout-field" htmlFor="recipient-phone">
              <span>Номер телефона <span aria-hidden="true">*</span></span>
              <input id="recipient-phone" type="tel" inputMode="tel" required maxLength={32} placeholder="+7 (___) ___-__-__" value={recipient.phone} onChange={event => updateRecipient("phone", event.target.value)} aria-invalid={attempted && !!errors.phone} aria-describedby={attempted && errors.phone ? "recipient-phone-error" : undefined}/>
              {attempted && errors.phone && <small id="recipient-phone-error" className="checkout-field-error" role="alert">{errors.phone}</small>}
            </label>
            {fulfilment === "delivery" && <label className="checkout-field checkout-field-address" htmlFor="recipient-address">
              <span>Адрес доставки <span aria-hidden="true">*</span></span>
              <textarea id="recipient-address" required maxLength={250} rows={3} placeholder="Город, улица, дом, квартира / подъезд" value={recipient.address} onChange={event => updateRecipient("address", event.target.value)} aria-invalid={attempted && !!errors.address} aria-describedby={attempted && errors.address ? "recipient-address-error" : undefined}/>
              {attempted && errors.address && <small id="recipient-address-error" className="checkout-field-error" role="alert">{errors.address}</small>}
            </label>}
          </div>
          <p className="checkout-note checkout-privacy-note">Контакты не сохраняются сайтом. При переходе в WhatsApp они передаются в ссылке вместе с заказом; ссылка может остаться в истории браузера. Используй вымышленные контакты для проверки демонстрационной версии.</p>
        </section>
      </div>

      <aside className="checkout-summary checkout-panel" aria-label="Итого и оформление">
        <span className="eyebrow"><span/> ОФОРМЛЕНИЕ</span>
        <h2>Твой заказ</h2>
        <dl className="checkout-totals">
          <div><dt>Блюда · {summary.quantity} шт.</dt><dd data-testid="cart-subtotal">{money(summary.subtotal)}</dd></div>
          <div><dt>{fulfilment === "delivery" ? "Доставка" : "Самовывоз"}</dt><dd>{fulfilment === "delivery" ? "Уточнит ресторан" : "Без доставки"}</dd></div>
        </dl>
        <div className="checkout-total"><span>{fulfilment === "delivery" ? "Сумма без доставки" : "Сумма блюд"}</span><strong>{money(summary.subtotal)}</strong></div>
        <p className="checkout-note">Итоговую стоимость, наличие и оплату подтверждает ресторан. На сайте деньги не списываются.</p>
        <button className="checkout-primary checkout-whatsapp" type="submit" disabled={!hasRestaurantPhone}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 11.6a8 8 0 0 1-8 8c-1.4 0-2.7-.3-3.8-.9L4 20l1.2-4A8 8 0 1 1 20 11.6Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="m9 8 1.5 2-1 1c.7 1.5 1.8 2.5 3.2 3.2l1-1 2 1.5c-.2 1.1-.9 1.5-2 1.3-3.2-.6-5.8-3.3-6.3-6.2C7.2 8.7 8 8 9 8Z" fill="currentColor"/></svg>Оформить в WhatsApp <span aria-hidden="true">↗</span></button>
        {!hasRestaurantPhone && <p className="checkout-config-note" role="status">WhatsApp ресторана пока не подключён. Можно подготовить и скопировать заказ, но отправка ещё недоступна.</p>}
        {attempted && Object.keys(errors).length > 0 && <p className="checkout-field-error" role="status">Проверь обязательные данные получателя.</p>}
        <p className="checkout-note">В WhatsApp откроется готовый текст. Нажми «Отправить» в чате, дождись подтверждения и согласуй оплату. Корзина не очищается автоматически.</p>
        <details className="checkout-message" open>
          <summary>Текст заказа для WhatsApp</summary>
          <textarea ref={draftRef} readOnly value={message} placeholder="Заполни данные получателя, чтобы появился готовый текст заказа." aria-label="Текст заказа для WhatsApp" rows={Math.min(16, 8 + lines.length)} />
          <button type="button" className="checkout-secondary" onClick={copyDraft}>Скопировать заказ</button>
          {copyStatus && <p className="checkout-note" role="status">{copyStatus}</p>}
        </details>
      </aside>
    </form>
  );
}
