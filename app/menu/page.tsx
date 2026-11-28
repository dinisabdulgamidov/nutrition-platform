import type { Metadata } from "next";
import Link from "next/link";
import PublicHeader, { SiteBrand } from "../components/PublicHeader";
import MenuCatalog from "./MenuCatalog";
import { menuItems } from "./menu-data";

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
            <p>Все блюда из предоставленного меню ДиетOff. Выбирай категорию, ищи блюда и сравнивай цены.</p>
          </div>
          <div className="menu-page-count">
            <strong>{menuItems.length.toString().padStart(2, "0")}</strong>
            <span>позиций в меню</span>
          </div>
        </div>
        <div className="menu-page-note">
          <span>✳</span>
          <p>Ознакомительный каталог: онлайн-заказ пока недоступен. Цены, состав и КБЖУ перенесены из меню, но ещё не подтверждены рестораном. Безопасность при аллергии необходимо уточнять у кухни.</p>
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
