import type { Metadata } from "next";
import Link from "next/link";
import MenuCatalog from "./MenuCatalog";
import { menuItems } from "./menu-data";

export const metadata: Metadata = {
  title: "Меню — ЕмПолезно",
  description: "Блюда, завтраки и десерты из меню ресторана. Состав и КБЖУ указаны там, где они есть в исходном меню."
};

export default function MenuPage() {
  return (
    <main className="menu-page">
      <header className="menu-page-header">
        <div className="container menu-page-header-inner">
          <Link className="brand" href="/" aria-label="ЕмПолезно — на главную">
            <span className="menu-brand-mark" aria-hidden="true">✳</span>
            <span className="brand-word">Ем<span>Полезно</span></span>
          </Link>
          <nav aria-label="Навигация по сайту">
            <Link href="/">Главная</Link>
            <Link href="/account/login">Личный кабинет</Link>
          </nav>
          <Link className="menu-page-cta" href="/start">Подобрать рацион <span>↗</span></Link>
        </div>
      </header>

      <section className="container menu-page-intro">
        <div className="eyebrow"><span /> ВЫБИРАЙ ТО, ЧТО ТЕБЕ НРАВИТСЯ</div>
        <div className="menu-page-title-row">
          <div>
            <h1>Меню <em>ЕмПолезно.</em></h1>
            <p>Знакомые блюда, понятный состав и пищевая ценность там, где она указана рестораном.</p>
          </div>
          <div className="menu-page-count">
            <strong>{menuItems.length.toString().padStart(2, "0")}</strong>
            <span>позиций в меню</span>
          </div>
        </div>
        <div className="menu-page-note">
          <span>✳</span>
          <p>Цены и описания перенесены из предоставленного меню. Наличие блюд и актуальные цены уточняйте у ресторана. Аллергены и риск перекрёстного контакта должны быть отдельно подтверждены кухней.</p>
        </div>
      </section>

      <div className="container">
        <MenuCatalog />
      </div>

      <footer className="menu-page-footer">
        <div className="container menu-page-footer-inner">
          <Link className="brand" href="/">
            <span className="menu-brand-mark" aria-hidden="true">✳</span>
            <span className="brand-word">Ем<span>Полезно</span></span>
          </Link>
          <span>Правильное питание. Персонально для тебя.</span>
          <Link href="/">На главную ↑</Link>
        </div>
      </footer>
    </main>
  );
}
