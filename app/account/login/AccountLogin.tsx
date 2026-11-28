"use client";

import Link from "next/link";
import { useState } from "react";

type Channel = "phone" | "email";
type Mode = "login" | "register";

export default function AccountLogin() {
  const [channel, setChannel] = useState<Channel>("phone");
  const [mode, setMode] = useState<Mode>("register");
  return <main className="auth-page">
    <header className="auth-topbar"><Link className="cab-brand" href="/"><span className="cab-brand-mark">✳</span><span>Ем<span>Полезно</span></span></Link><Link href="/" className="auth-back">← На главную</Link></header>
    <div className="auth-layout">
      <section className="auth-intro"><span className="cab-eyebrow">ТВОЁ ПРОСТРАНСТВО</span><h1>Питание,<br/><em>которое помнит</em><br/>о тебе.</h1><p>Твой рацион, любимые блюда, история заказов и динамика прогресса — в одном личном кабинете.</p><div className="auth-benefits"><span>✳</span><div><b>Один аккаунт для разных ресторанов</b><small>Персональный профиль остаётся с тобой.</small></div></div><div className="auth-benefits"><span>↗</span><div><b>История питания и заказов</b><small>Отмечай приёмы пищи и возвращайся к прошлым заказам.</small></div></div></section>
      <section className="auth-card">
        <span className="cab-demo-label"><i/> Предпросмотр авторизации</span><h2>{mode==="register"?"Создать аккаунт":"С возвращением"}</h2><p>Выбери способ входа для предварительного просмотра. Реальная регистрация пока недоступна.</p>
        <div className="auth-switch"><button type="button" className={mode==="register"?"is-active":""} onClick={()=>setMode("register")}>Регистрация</button><button type="button" className={mode==="login"?"is-active":""} onClick={()=>setMode("login")}>Вход</button></div>
        <div className="auth-switch auth-switch--channels"><button type="button" className={channel==="phone"?"is-active":""} onClick={()=>setChannel("phone")}>По телефону</button><button type="button" className={channel==="email"?"is-active":""} onClick={()=>setChannel("email")}>По email</button></div>
        {channel==="phone" ? <label className="auth-field"><span>Номер телефона</span><input type="tel" inputMode="tel" autoComplete="off" placeholder="+7 (___) ___-__-__" value="+7 (000) 000-00-00" readOnly disabled/><small>Пример номера. Отправка SMS не подключена.</small></label> : <label className="auth-field"><span>Электронная почта</span><input type="email" inputMode="email" autoComplete="off" placeholder="name@example.com" value="demo@example.com" readOnly disabled/><small>Пример адреса. Отправка email не подключена.</small></label>}
        <button type="button" className="auth-submit" disabled>Отправка кода будет доступна после настройки сервисов <span>↗</span></button>
        <div className="auth-provider-note"><b>i</b><p><strong>Отправка кода пока не подключена.</strong> Для реального входа нужны российский SMS-провайдер, почтовый сервис и серверная авторизация. Здесь пока только демонстрация интерфейса.</p></div>
        <div className="auth-demo-link"><span>Посмотреть личный кабинет</span><Link href="/account">Открыть демо <b>↗</b></Link></div>
        <small className="auth-legal">Не вводи реальные данные: поля показывают только примеры. Перед запуском будут настроены понятные согласия и политика обработки данных.</small>
      </section>
    </div>
    <footer className="auth-footer"><span>ЕмПолезно</span><span>Правильное питание. Персонально для тебя.</span><span>Прототип · Не использовать для реальных аккаунтов</span></footer>
  </main>;
}
