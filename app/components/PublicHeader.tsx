import Link from "next/link";
import CartLink from "./CartLink";

export function SiteBrand() {
  return (
    <Link className="brand" href="/" aria-label="ЕмПолезно — на главную">
      <svg viewBox="0 0 42 42" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="40" height="40" rx="14" fill="#C5E6A2" />
        <path d="M29.5 11.5c-10.8.2-17.2 4.7-17.2 12.1 0 4 2.5 6.6 6.1 6.6 7.5 0 11.2-8.2 11.1-18.7Z" stroke="#1B251A" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M13.5 30.5c3.4-5.3 7.4-9.2 12.7-12.5" stroke="#1B251A" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span className="brand-word">Ем<span>Полезно</span></span>
    </Link>
  );
}

export default function PublicHeader({ current }: { current: "home" | "menu" | "cart" }) {
  return (
    <header className="site-header public-header">
      <div className="container public-header-inner">
        <SiteBrand />
        <Link className="public-header-cta" href="/start">Подобрать рацион <span aria-hidden="true">↗</span></Link>
        <nav className="public-nav" aria-label="Главная навигация">
          <Link href="/" aria-current={current === "home" ? "page" : undefined}>Главная</Link>
          <Link href="/menu" aria-current={current === "menu" ? "page" : undefined}>Меню</Link>
          <CartLink current={current === "cart"}/>
          <Link href="/#how-it-works">Как это работает</Link>
          <Link href="/account/login">Кабинет <small>демо</small></Link>
        </nav>
      </div>
    </header>
  );
}
