"use client";

import Link from "next/link";
import { useState } from "react";

type Section = "overview" | "diary" | "progress" | "orders" | "profile";

const tabs: { id: Section; label: string; icon: string }[] = [
  { id: "overview", label: "Обзор", icon: "⌂" },
  { id: "diary", label: "Мой рацион", icon: "◒" },
  { id: "progress", label: "Мой прогресс", icon: "↗" },
  { id: "orders", label: "Мои заказы", icon: "▣" },
  { id: "profile", label: "Мой профиль", icon: "○" }
];

const startMeals = [
  { id: 1, time: "08:30", type: "Завтрак", name: "Овсяная каша с ягодами", note: "Овсянка · голубика · миндаль", kcal: 360, eaten: true },
  { id: 2, time: "13:00", type: "Обед", name: "Курица с киноа", note: "Куриное филе · киноа · овощи", kcal: 540, eaten: false },
  { id: 3, time: "16:30", type: "Перекус", name: "Йогурт с фруктами", note: "Йогурт · яблоко · семена чиа", kcal: 210, eaten: false },
  { id: 4, time: "19:00", type: "Ужин", name: "Лосось с овощами", note: "Лосось · брокколи · лимон", kcal: 490, eaten: false }
];

const initialWeightHistory = [
  { label: "04 ноя", value: 82.4 }, { label: "08 ноя", value: 81.9 },
  { label: "12 ноя", value: 81.1 }, { label: "16 ноя", value: 80.8 },
  { label: "20 ноя", value: 80.1 }, { label: "24 ноя", value: 79.6 }
];

const orders = [
  { id: "1042", date: "26 ноября · 14:30", restaurant: "Green Kitchen · Махачкала", status: "Доставлен", total: "1 240 ₽", dishes: "Курица с киноа, зелёный салат" },
  { id: "1038", date: "23 ноября · 19:10", restaurant: "Green Kitchen · Махачкала", status: "Доставлен", total: "890 ₽", dishes: "Боул с лососем, морс без сахара" },
  { id: "1029", date: "20 ноября · 12:45", restaurant: "Green Kitchen · Махачкала", status: "Доставлен", total: "760 ₽", dishes: "Индейка с булгуром" }
];

function Arrow() {
  return <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

function Macro({ label, value, target, tone }: { label: string; value: number; target: number; tone: string }) {
  return <div className="cab-macro"><div><span>{label}</span><b>{value} г <small>/ {target} г</small></b></div><i><span style={{ width: Math.min(100, value / target * 100) + "%", background: tone }}/></i></div>;
}

export default function AccountDashboard() {
  const [section, setSection] = useState<Section>("overview");
  const [meals, setMeals] = useState(startMeals);
  const [weightHistory, setWeightHistory] = useState(initialWeightHistory);
  const [orderFilter, setOrderFilter] = useState<"all" | "delivered" | "active">("all");
  const [weightDraft, setWeightDraft] = useState("");
  const [weightNotice, setWeightNotice] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [name, setName] = useState("Амина");
  const [email, setEmail] = useState("amina@example.com");
  const [phone, setPhone] = useState("+7 (928) 000-00-00");
  const [profileNotice, setProfileNotice] = useState("");
  const [allergies, setAllergies] = useState(["Арахис", "Креветки"]);
  const [allergyDraft, setAllergyDraft] = useState("");

  const latestWeight = weightHistory[weightHistory.length - 1].value;
  const weight = latestWeight.toLocaleString("ru-RU", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const chartMin = Math.min(...weightHistory.map(row => row.value));
  const chartMax = Math.max(...weightHistory.map(row => row.value));
  const points = weightHistory.map((row, i) => ({x: 10 + i * 420 / Math.max(1, weightHistory.length - 1), y: 20 + (chartMax - row.value) * 108 / Math.max(1, chartMax - chartMin)}));
  const chartPath = points.map((point, i) => (i === 0 ? "M" : "L") + point.x + " " + point.y).join(" ");
  const visibleOrders = orders.filter(order => orderFilter === "all" || (orderFilter === "delivered" ? order.status === "Доставлен" : order.status !== "Доставлен"));
  const eaten = meals.filter((m) => m.eaten);
  const calories = eaten.reduce((n, m) => n + m.kcal, 0);

  function toggleMeal(id: number) {
    setMeals((items) => items.map((item) => item.id === id ? { ...item, eaten: !item.eaten } : item));
  }

  function addWeight(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = Number(weightDraft.replace(",", "."));
    if (!Number.isFinite(value) || value < 35 || value > 300) {
      setWeightNotice("Укажи корректный вес от 35 до 300 кг.");
      return;
    }
    setWeightHistory(rows => [...rows, {label: "Новая №" + (rows.length - initialWeightHistory.length + 1), value: Math.round(value * 10) / 10}]);
    setWeightDraft("");
    setWeightNotice("Запись добавлена только в демо-состояние страницы.");
  }

  function addAllergy() {
    const value = allergyDraft.trim();
    if (value && !allergies.some((a) => a.toLowerCase() === value.toLowerCase())) {
      setAllergies((items) => [...items, value]);
      setAllergyDraft("");
      setProfileNotice("Изменения доступны только в демонстрации.");
    }
  }

  function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileNotice("Изменения отображаются только в этой демонстрации и не сохранены на сервере.");
  }

  function mealList() {
    return <div className="cab-meals">
      {meals.map((meal) => <div className="cab-meal" key={meal.id}>
        <span className="cab-meal-time">{meal.time}</span>
        <span className="cab-meal-symbol">{meal.type === "Завтрак" ? "☀" : meal.type === "Обед" ? "◒" : meal.type === "Перекус" ? "✳" : "☾"}</span>
        <div className="cab-meal-copy"><small>{meal.type}</small><strong>{meal.name}</strong><span>{meal.note}</span></div>
        <div className="cab-meal-kcal"><strong>{meal.kcal}</strong><small>ккал</small></div>
        <button type="button" className={meal.eaten ? "cab-meal-action is-done" : "cab-meal-action"} onClick={() => toggleMeal(meal.id)} aria-pressed={meal.eaten}>{meal.eaten ? "✓ Учтено" : "Отметить"}</button>
      </div>)}
    </div>;
  }

  return <main className="cab-app">
    <aside className="cab-sidebar">
      <Link href="/" className="cab-brand"><span className="cab-brand-mark">✳</span><span>Ем<span>Полезно</span></span></Link>
      <p className="cab-sidebar-label">ЛИЧНОЕ ПРОСТРАНСТВО</p>
      <nav className="cab-nav" aria-label="Разделы личного кабинета">
        {tabs.map((tab) => <button key={tab.id} type="button" onClick={() => setSection(tab.id)} className={section === tab.id ? "is-active" : ""} aria-current={section === tab.id ? "page" : undefined}><span>{tab.icon}</span>{tab.label}{section === tab.id && <i/>}</button>)}
      </nav>
      <div className="cab-sidebar-bottom"><strong>ЕмПолезно</strong><small>Правильное питание.<br/>Персонально для тебя.</small><Link href="/">← На главную</Link></div>
    </aside>

    <section className="cab-main">
      <header className="cab-topbar">
        <Link href="/" className="cab-mobile-brand"><span className="cab-brand-mark">✳</span><b>Ем<span>Полезно</span></b></Link>
        <div className="cab-crumb">Личный кабинет <span>/</span> {tabs.find((tab) => tab.id === section)?.label}</div>
        <div className="cab-top-right"><span className="cab-demo-label"><i/> Демо-профиль</span><span className="cab-avatar">А</span><b>{name}</b></div>
      </header>

      <div className="cab-mobile-tabs">
        {tabs.map((tab) => <button key={tab.id} type="button" onClick={() => setSection(tab.id)} className={section === tab.id ? "is-active" : ""}><span>{tab.icon}</span>{tab.label}</button>)}
      </div>

      <div className="cab-content">
        <div className="cab-notice"><b>i</b><span><strong>Демонстрационный кабинет.</strong> Имя, показатели, записи и заказы вымышлены. Используй только вымышленные данные. Изменения исчезнут после обновления страницы.</span></div>

        {section === "overview" && <>
          <div className="cab-welcome"><div><span className="cab-eyebrow">ТВОЙ ЛИЧНЫЙ БАЛАНС</span><h1>Добрый день, {name}<em>.</em></h1><p>Маленькие последовательные шаги складываются в большие изменения.</p></div><Link className="cab-primary" href="/start">Обновить план <Arrow/></Link></div>
          <div className="cab-grid">
            <section className="cab-card">
              <div className="cab-card-title"><div><span className="cab-eyebrow">ПИТАНИЕ СЕГОДНЯ</span><h2>Твой ориентир</h2></div><span className="cab-card-glyph">✳</span></div>
              <div className="cab-calorie-wrap"><div className="cab-ring" style={{ "--fill": Math.min(100, calories / 1850 * 100) + "%" } as React.CSSProperties}><div><strong>{calories.toLocaleString("ru-RU")}</strong><small>из 1 850 ккал</small></div></div><div className="cab-calorie-remain"><strong>{Math.max(0, 1850 - calories).toLocaleString("ru-RU")}</strong><span>ккал до ориентира</span><small>Информационный ориентир, не медицинское назначение.</small></div></div>
              <div className="cab-separator"/>
              <div className="cab-macros"><Macro label="Белки" value={eaten.reduce((n,m)=>n+(m.eaten ? (m.id===1?13:m.id===2?43:m.id===3?14:36):0),0)} target={120} tone="#C5E6A2"/><Macro label="Жиры" value={eaten.reduce((n,m)=>n+(m.eaten ? (m.id===1?12:m.id===2?16:m.id===3?7:24):0),0)} target={65} tone="#D9B982"/><Macro label="Углеводы" value={eaten.reduce((n,m)=>n+(m.eaten ? (m.id===1?48:m.id===2?54:m.id===3?25:30):0),0)} target={205} tone="#92B6C5"/></div>
            </section>
            <section className="cab-card">
              <div className="cab-card-title"><div><span className="cab-eyebrow">ДИНАМИКА</span><h2>Твой прогресс</h2></div><button className="cab-icon-button" type="button" onClick={() => setSection("progress")} aria-label="Открыть прогресс"><Arrow/></button></div>
              <div className="cab-weight-summary"><strong>{weight} <small>кг</small></strong><span>{(latestWeight - initialWeightHistory[0].value).toLocaleString("ru-RU", { maximumFractionDigits: 1, signDisplay: "exceptZero" })} кг <small>от первой записи · демо</small></span></div>
              <svg className="cab-chart" viewBox="0 0 440 150" role="img" aria-label="Демонстрационный график истории измерений веса">
                <defs><linearGradient id="cabArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#C5E6A2" stopOpacity=".22"/><stop offset="100%" stopColor="#C5E6A2" stopOpacity="0"/></linearGradient></defs>
                {[25,65,105].map((y)=><line key={y} x1="8" x2="432" y1={y} y2={y} stroke="rgba(235,242,226,.1)" strokeDasharray="3 5"/>)}
                <path d={chartPath + " L430 146 L10 146Z"} fill="url(#cabArea)"/>
                <path d={chartPath} fill="none" stroke="#C5E6A2" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx={points[points.length - 1].x} cy={points[points.length - 1].y} r="4.5" fill="#C5E6A2" stroke="#1b2419" strokeWidth="3"/>
              </svg>
              <div className="cab-chart-labels"><span>{weightHistory[0].label}</span><span>{weightHistory[weightHistory.length - 1].label}</span></div>
              <button type="button" className="cab-link-button" onClick={() => setSection("progress")}>Вся история измерений <Arrow/></button>
            </section>
          </div>
          <section className="cab-card cab-wide-card"><div className="cab-card-title"><div><span className="cab-eyebrow">ПЛАН НА СЕГОДНЯ</span><h2>Твой рацион</h2></div><button type="button" className="cab-link-button" onClick={() => setSection("diary")}>Весь дневник <Arrow/></button></div>{mealList()}</section>
          <section className="cab-card cab-wide-card"><div className="cab-card-title"><div><span className="cab-eyebrow">ПОСЛЕДНЯЯ АКТИВНОСТЬ</span><h2>Недавние заказы</h2></div><button type="button" className="cab-link-button" onClick={() => setSection("orders")}>Все заказы <Arrow/></button></div><div className="cab-order-preview"><span>№</span><div><strong>Заказ №1042</strong><small>26 ноября · Green Kitchen</small></div><b className="cab-status">Доставлен</b><strong>1 240 ₽</strong></div></section>
        </>}

        {section === "diary" && <>
          <div className="cab-section-heading"><span className="cab-eyebrow">ТВОЙ ДНЕВНИК</span><h1>Мой рацион</h1><p>Отмечай то, что действительно съел. Заказанное блюдо не добавляется в дневник автоматически.</p></div>
          <section className="cab-card cab-diary-summary"><div><span className="cab-eyebrow">УЧТЕНО СЕГОДНЯ</span><strong>{calories.toLocaleString("ru-RU")} <small>ккал</small></strong><span>из демонстрационного ориентира 1 850 ккал</span></div><div className="cab-big-progress"><i style={{width:Math.min(100,calories/1850*100)+"%"}}/></div><div className="cab-diary-macros"><span>Б {eaten.reduce((n,m)=>n+(m.id===1?13:m.id===2?43:m.id===3?14:36),0)} г</span><span>Ж {eaten.reduce((n,m)=>n+(m.id===1?12:m.id===2?16:m.id===3?7:24),0)} г</span><span>У {eaten.reduce((n,m)=>n+(m.id===1?48:m.id===2?54:m.id===3?25:30),0)} г</span></div></section>
          <section className="cab-card cab-wide-card"><div className="cab-card-title"><div><span className="cab-eyebrow">СУББОТА · ДЕМО-ДАННЫЕ</span><h2>Приёмы пищи</h2></div><span className="cab-muted-count">{eaten.length} / {meals.length} отмечено</span></div>{mealList()}</section>
        </>}

        {section === "progress" && <>
          <div className="cab-section-heading"><span className="cab-eyebrow">ПОСЛЕДОВАТЕЛЬНОСТЬ ВАЖНЕЕ СКОРОСТИ</span><h1>Твой прогресс</h1><p>История измерений помогает замечать тенденции. Краткосрочные колебания веса — обычная часть жизни.</p></div>
          <div className="cab-stat-grid"><div className="cab-card"><span>ТЕКУЩИЙ ВЕС</span><strong>{weight} <small>кг</small></strong><small>последняя запись</small></div><div className="cab-card"><span>ПЕРВАЯ ЗАПИСЬ</span><strong>82,4 <small>кг</small></strong><small>04 ноября · демо</small></div><div className="cab-card"><span>ИЗМЕРЕНИЙ</span><strong>{weightHistory.length}</strong><small>в демонстрационной истории</small></div></div>
          <section className="cab-card cab-wide-card"><div className="cab-card-title"><div><span className="cab-eyebrow">ИСТОРИЯ ИЗМЕРЕНИЙ</span><h2>Изменение веса</h2></div></div><div className="cab-history">{weightHistory.map((row,i)=><div className="cab-history-row" key={row.label+i}><span>{row.label}</span><i><b style={{width:Math.max(5, row.value / Math.max(1, chartMax) * 100)+"%"}}/></i><strong>{row.value.toLocaleString("ru-RU", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} кг</strong></div>)}</div><form className="cab-add-weight" onSubmit={addWeight}><label><span>Добавить новую запись веса</span><input value={weightDraft} onChange={(e)=>setWeightDraft(e.target.value)} inputMode="decimal" placeholder="Например, 79,2 (демо)"/></label><button className="cab-primary" type="submit">Добавить запись <Arrow/></button></form>{weightNotice && <p className="cab-inline-message">{weightNotice}</p>}</section>
          <p className="cab-disclaimer">Данные вымышлены. График отражает только записи веса и не является медицинской оценкой здоровья.</p>
        </>}

        {section === "orders" && <>
          <div className="cab-section-heading"><span className="cab-eyebrow">ТВОИ ПОКУПКИ</span><h1>Мои заказы</h1><p>В едином кабинете можно будет видеть заказы из разных ресторанов, не смешивая доступ к данным между ними.</p></div>
          <div className="cab-filter-row" role="group" aria-label="Фильтр заказов">{([{id:"all",label:"Все заказы"}, {id:"delivered",label:"Доставленные"}, {id:"active",label:"В пути"}] as const).map(filter => <button key={filter.id} type="button" className={orderFilter === filter.id ? "is-active" : ""} aria-pressed={orderFilter === filter.id} onClick={() => setOrderFilter(filter.id)}>{filter.label}</button>)}</div>
          {visibleOrders.length === 0 && <p className="cab-disclaimer" role="status">В этой категории нет демонстрационных заказов.</p>}
          <div className="cab-order-list">{visibleOrders.map((order)=><article className="cab-card cab-order-card" key={order.id}><div className="cab-order-head"><div><span className="cab-eyebrow">ЗАКАЗ №{order.id}</span><h2>{order.restaurant}</h2><p>{order.date}</p></div><b className="cab-status">{order.status}</b></div><div className="cab-order-middle"><span>▣</span><div><strong>{order.dishes}</strong><small>Исторический состав заказа · демо</small></div><b>{order.total}</b></div><div className="cab-order-bottom"><button className="cab-link-button" type="button" onClick={()=>setExpanded(expanded===order.id?null:order.id)}>{expanded===order.id?"Скрыть":"Детали и статусы"} <Arrow/></button><small>Повтор заказа появится после подключения корзины.</small></div>{expanded===order.id && <div className="cab-timeline">{["Заказ принят","Готовится на кухне","Передан курьеру","Доставлен"].map((item)=><div key={item}><i>✓</i><span>{item}</span><small>Выполнено</small></div>)}</div>}</article>)}</div>
        </>}

        {section === "profile" && <>
          <div className="cab-section-heading"><span className="cab-eyebrow">ТВОИ ДАННЫЕ</span><h1>Мой профиль</h1><p>В реальном кабинете изменения будут подтверждаться и сохраняться на защищённом сервере.</p></div>
          <form className="cab-card cab-profile-form" onSubmit={saveProfile}>
            <div className="cab-card-title"><div><span className="cab-eyebrow">ОСНОВНАЯ ИНФОРМАЦИЯ</span><h2>Личные данные</h2></div><span className="cab-demo-label"><i/> Демо</span></div>
            <div className="cab-profile-fields"><label><span>Имя</span><input autoComplete="off" maxLength={60} value={name} onChange={(e)=>setName(e.target.value)}/></label><label><span>Электронная почта</span><input type="email" autoComplete="off" value={email} onChange={(e)=>setEmail(e.target.value)}/></label><label><span>Номер телефона</span><input autoComplete="off" value={phone} onChange={(e)=>setPhone(e.target.value)}/></label><label><span>Рост</span><input value="174 см" readOnly/></label></div>
            <div className="cab-separator"/>
            <div><span className="cab-eyebrow">ПИЩЕВАЯ БЕЗОПАСНОСТЬ</span><h2 className="cab-profile-subtitle">Аллергии и ограничения</h2><p className="cab-profile-help">В настоящем сервисе эти сведения будут храниться с отдельным согласием. Ресторан получит только необходимый доступ к конкретному заказу.</p></div>
            <div className="cab-allergies">{allergies.map((a)=><span key={a}>{a}<button type="button" onClick={()=>setAllergies((items)=>items.filter((x)=>x!==a))} aria-label={"Удалить "+a}>×</button></span>)}</div>
            <div className="cab-add-allergy"><input value={allergyDraft} onChange={(e)=>setAllergyDraft(e.target.value)} placeholder="Добавить аллерген (демо)"/><button type="button" onClick={addAllergy}>Добавить</button></div>
            <button type="submit" className="cab-primary">Применить в демо <Arrow/></button>
            {profileNotice && <p className="cab-inline-message">{profileNotice}</p>}
          </form>
          <section className="cab-card cab-privacy"><div><span className="cab-eyebrow">КОНТРОЛЬ ДАННЫХ</span><h2>Приватность и доступ</h2><p>Здесь появятся согласия на обработку данных, список ресторанов с разрешённым доступом, экспорт и удаление аккаунта.</p></div><span>⌑</span></section>
        </>}

        <footer className="cab-footer"><span>© 2026 ЕмПолезно</span><span>Демо-версия · Не вводи реальные данные</span><Link href="/account/login">Вход и регистрация</Link></footer>
      </div>
    </section>
  </main>;
}
