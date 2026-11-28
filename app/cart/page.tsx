import type { Metadata } from "next";
import PublicHeader, { SiteBrand } from "../components/PublicHeader";
import CartCheckout from "./CartCheckout";

export const metadata: Metadata = {
  title: "Корзина и оформление — ЕмПолезно",
  description: "Проверь выбранные блюда, укажи способ получения и подготовь заказ для ресторана в WhatsApp."
};

export default function CartPage() {
  return (
    <main className="menu-page checkout-page">
      <PublicHeader current="cart" />
      <section className="container checkout-intro">
        <div className="eyebrow"><span /> ТВОЙ ЗАКАЗ</div>
        <h1>Корзина <em>ЕмПолезно</em></h1>
        <p>Проверь блюда, выбери способ получения и согласуй заказ с рестораном.</p>
      </section>
      <CartCheckout />
      <footer className="menu-page-footer"><div className="container menu-page-footer-inner"><SiteBrand/><span>Правильное питание. Персонально для тебя.</span></div></footer>
    </main>
  );
}
