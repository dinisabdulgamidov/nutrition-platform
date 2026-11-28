"use client";

import Link from "next/link";
import { useCart } from "../order/cart-store";
import { money, summarizeCart } from "../order/order-model";

export function BasketIcon() {
  return <svg viewBox="0 0 24 24" fill="none" width="21" height="21" aria-hidden="true"><path d="M3 9h18l-2.1 11H5.1L3 9Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="m8 9 4-6 4 6M9 12.5l.5 4M15 12.5l-.5 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>;
}

export default function CartLink({ current = false }: { current?: boolean }) {
  const summary = summarizeCart(useCart());
  return <Link className="public-cart-link" href="/cart" aria-current={current ? "page" : undefined} aria-label={"Корзина, товаров: " + summary.quantity}><BasketIcon/><span>Корзина</span><b>{summary.quantity}</b></Link>;
}

export function CartBar() {
  const summary = summarizeCart(useCart());
  if (!summary.quantity) return null;
  return (
    <div className="cart-bar">
      <Link href="/cart" className="cart-bar-inner" aria-label="Перейти в корзину">
        <span className="cart-bar-icon"><BasketIcon/><b>{summary.quantity}</b></span>
        <span className="cart-bar-copy"><strong>Перейти в корзину</strong><small>Проверить заказ и выбрать доставку</small></span>
        <strong className="cart-bar-total">{money(summary.subtotal)} <span aria-hidden="true">→</span></strong>
      </Link>
    </div>
  );
}
