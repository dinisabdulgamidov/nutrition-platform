import type { Metadata } from "next";
import Link from "next/link";
import PublicHeader, { SiteBrand } from "../components/PublicHeader";
import MenuCatalog from "./MenuCatalog";
import { menuItems } from "./menu-data";
import { hasRestaurantPhone } from "../order/order-model";

export const metadata: Metadata = {
  title: "Меню — ЕмПолезно",
  description: "Блюда, завтраки и десерты из меню ресторана. Состав и КБЖУ указаны там, где они есть в исходном меню."
};

export default function MenuPage() {
  return (
    <main className="menu-page">
      <PublicHeader current="menu" />

      <section className="container menu-page-intro">
        <div className="eyebrow"><span /> ВЫБИРАЙ ТО, ЧТО ТЕБЕ НРАВИТСЯ</div>
        <div className="menu-page-title-row">
          <div>
            <h1>Меню <em>ЕмПолезно</em></h1>
            <p>Блюда из меню ДиетOff: состав, цены и КБЖУ.</p>
          </div>
          <div className="menu-page-count">
            <strong>{menuItems.length.toString().padStart(2, "0")}</strong>
            <span>позиций в меню</span>
          </div>
        </div>
        <div className="menu-page-note">
          <span>✳</span>
          <p>{hasRestaurantPhone ? "Собери заказ, укажи контакты и отправь его в WhatsApp. " : "Собери заказ в корзине. WhatsApp пока не подключён. "}Цены, состав, КБЖУ и наличие уточняй у ресторана.</p>
        </div>
      </section>

      <div className="container">
        <MenuCatalog />
      </div>

      <footer className="menu-page-footer">
        <div className="container menu-page-footer-inner">
          <SiteBrand />
          <span>Правильное питание. Персонально для тебя.</span>
          <Link href="/">На главную ↑</Link>
        </div>
      </footer>
    </main>
  );
}
