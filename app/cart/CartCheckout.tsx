"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { BasketIcon } from "../components/CartLink";
import { changeQuantity, clearCart, removeLine, useCart } from "../order/cart-store";
import { describeChoices, getDish, lineKey, MAX_QUANTITY, money, orderMessage, restaurantPhone, summarizeCart, whatsappLink, type Fulfilment } from "../order/order-model";

export default function CartCheckout() {
  const lines = useCart();
  const summary = summarizeCart(lines);
  const [fulfilment, setFulfilment] = useState<Fulfilment>("delivery");
  const [confirmClear, setConfirmClear] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState({ message: "", status: "" });
  const draftRef = useRef<HTMLTextAreaElement>(null);
  const message = orderMessage(lines, fulfilment);
  const url = whatsappLink(restaurantPhone, message);
  const copyStatus = copyFeedback.message === message ? copyFeedback.status : "";

  async function copyDraft() {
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
    <div className="container checkout-layout">
      <div className="checkout-main">
        <section className="checkout-panel" aria-label="Блюда в корзине">
          <div className="checkout-panel-heading"><h2>Выбранные блюда</h2><button className="checkout-text-button" type="button" onClick={() => setConfirmClear(true)}>Очистить</button></div>
          {confirmClear && <div className="checkout-clear-confirm" role="group" aria-label="Подтверждение очистки"><p>Удалить все блюда из корзины?</p><button type="button" onClick={() => { clearCart(); setConfirmClear(false); }}>Да, очистить</button><button type="button" onClick={() => setConfirmClear(false)}>Отмена</button></div>}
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
            <label className={fulfilment === "delivery" ? "checkout-option is-selected" : "checkout-option"}><input type="radio" name="fulfilment" value="delivery" checked={fulfilment === "delivery"} onChange={() => { setFulfilment("delivery"); }}/><span><strong>Доставка</strong><small>Адрес и время согласуем в чате</small></span></label>
            <label className={fulfilment === "pickup" ? "checkout-option is-selected" : "checkout-option"}><input type="radio" name="fulfilment" value="pickup" checked={fulfilment === "pickup"} onChange={() => { setFulfilment("pickup"); }}/><span><strong>Самовывоз</strong><small>Ресторан подтвердит адрес и время</small></span></label>
          </fieldset>
          <div className="checkout-delivery-note">
            <strong>{fulfilment === "delivery" ? "Доставка курьером" : "Забрать заказ самостоятельно"}</strong>
            <p>{fulfilment === "delivery" ? "Ресторан уточнит зону, стоимость и срок доставки. Имя, телефон, адрес и комментарии для курьера сообщи непосредственно в WhatsApp. Сайт их не сохраняет." : "Ресторан уточнит, где и когда можно забрать заказ. Пожалуйста, дождись подтверждения в WhatsApp."}</p>
          </div>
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
        {url ? (
          <a className="checkout-primary checkout-whatsapp" href={url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Оформить в WhatsApp <span aria-hidden="true">↗</span></a>
        ) : (
          <><button className="checkout-primary checkout-whatsapp" type="button" disabled>Оформить в WhatsApp <span aria-hidden="true">↗</span></button><p className="checkout-config-note" role="status">WhatsApp ресторана пока не подключён. Можно подготовить и скопировать заказ, но отправка ещё недоступна.</p></>
        )}
        <p className="checkout-note">В WhatsApp откроется готовый текст. Нажми «Отправить» в чате, дождись подтверждения и согласуй оплату. Корзина не очищается автоматически.</p>
        <details className="checkout-message" open>
          <summary>Текст заказа для WhatsApp</summary>
          <textarea ref={draftRef} readOnly value={message} aria-label="Текст заказа для WhatsApp" rows={Math.min(16, 8 + lines.length)} />
          <button type="button" className="checkout-secondary" onClick={copyDraft}>Скопировать заказ</button>
          {copyStatus && <p className="checkout-note" role="status">{copyStatus}</p>}
        </details>
      </aside>
    </div>
  );
}
