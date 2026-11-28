import Link from "next/link";
import { menuItems } from "./menu/menu-data";

const featuredDishes = menuItems.filter((dish) =>
  ["dagestani-breakfast", "salmon-bowl", "chicken-udon"].includes(dish.id)
);

function ArrowUpRight() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5 15 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LeafMark() {
  return (
    <svg viewBox="0 0 42 42" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="40" height="40" rx="14" fill="#C5E6A2" />
      <path d="M29.5 11.5c-10.8.2-17.2 4.7-17.2 12.1 0 4 2.5 6.6 6.1 6.6 7.5 0 11.2-8.2 11.1-18.7Z" stroke="#1B251A" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M13.5 30.5c3.4-5.3 7.4-9.2 12.7-12.5" stroke="#1B251A" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function CheckMark() {
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="m3.5 9.2 3.4 3.4 7.6-7.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Home() {
  return (
    <main>
      <div className="announcement">
        <span className="announcement-dot" />
        Персональное питание начинается с простого
        <a href="#how-it-works">Узнать как <ArrowUpRight /></a>
      </div>

      <header className="site-header">
        <div className="container nav-wrap">
          <a className="brand" href="#" aria-label="ЕмПолезно — на главную">
            <LeafMark />
            <span className="brand-word">Ем<span>Полезно</span></span>
          </a>

          <nav className="main-nav" aria-label="Главная навигация">
            <a href="#how-it-works">Как это работает</a>
            <Link href="/menu">Меню</Link>
            <a href="#philosophy">Наш подход</a>
            <Link className="nav-account" href="/account/login">Личный кабинет</Link>
          </nav>

          <Link className="header-cta" href="/start">
            Подобрать рацион <ArrowUpRight />
          </Link>
          <Link className="mobile-cta" href="/account/login" aria-label="Личный кабинет"><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="6.5" r="3" stroke="currentColor" strokeWidth="1.5"/><path d="M3.5 17a6.5 6.5 0 0 1 13 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg></Link>
        </div>
      </header>

      <section className="hero container">
        <div className="hero-copy">
          <div className="eyebrow"><span /> ЕДА В РИТМЕ ТВОЕЙ ЖИЗНИ</div>
          <h1>Питание, которое <em>работает</em> на тебя.</h1>
          <p className="hero-description">
            Не нужно выбирать между вкусом и целью. Мы поможем найти твой
            баланс и подобрать блюда, которые подходят именно тебе.
          </p>

          <div className="hero-actions">
            <Link className="button button-primary" href="/start">
              Подобрать питание <ArrowUpRight />
            </Link>
            <Link className="button button-quiet" href="/menu">
              Смотреть меню <span className="button-arrow"><ArrowRight /></span>
            </Link>
          </div>

          <div className="hero-benefits">
            <div className="benefit-icon"><CheckMark /></div>
            <span>Персональный подход</span>
            <span className="benefit-separator" />
            <div className="benefit-icon"><CheckMark /></div>
            <span>Честный состав</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-image" role="img" aria-label="Свежий боул с овощами и полезными ингредиентами">
            <div className="image-shade" />
            <div className="hero-image-top">
              <span className="image-kicker">FOOD THAT FEELS GOOD</span>
              <span className="image-index">01 / 03</span>
            </div>
            <div className="hero-image-bottom">
              <span>СОБРАНО С ЗАБОТОЙ</span>
              <strong>Твой вкус.<br />Твой баланс.</strong>
            </div>
          </div>
          <div className="floating-note floating-note--top">
            <span className="note-spark">✳</span>
            <span><strong>Под твои цели</strong><small>Не наоборот</small></span>
          </div>
          <div className="floating-note floating-note--bottom">
            <span className="note-orbit">✦</span>
            <span><strong>Вкус — в центре</strong><small>Каждого решения</small></span>
          </div>
          <div className="visual-caption">
            <span>01 — ПЕРСОНАЛЬНО</span>
            <span>Еда, которая заботится</span>
          </div>
        </div>
      </section>

      <section className="trust-line">
        <div className="container trust-inner">
          <span>БОЛЬШЕ, ЧЕМ ПРОСТО ДОСТАВКА</span>
          <i />
          <span>ПОНЯТНЫЙ СОСТАВ</span>
          <i />
          <span>БАЛАНС КБЖУ</span>
          <i />
          <span>МЕНЮ ПОД ТВОИ ЦЕЛИ</span>
        </div>
      </section>

      <section className="section container" id="how-it-works">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span /> ТВОЙ ПУТЬ К БАЛАНСУ</div>
            <h2>Хорошее питание.<br /><em>Без сложных правил.</em></h2>
          </div>
          <p>
            Пара минут о себе — и у тебя будет ориентир, с чего начать.
            Мы превратим сложные цифры в понятный выбор.
          </p>
        </div>

        <div className="steps-grid">
          <article className="step-card">
            <div className="step-top"><span>01</span><span className="step-symbol">↗</span></div>
            <div className="step-line" />
            <h3>Расскажи о себе</h3>
            <p>Цель, привычки, активность, предпочтения и продукты, которые тебе не подходят.</p>
            <span className="step-foot">ТВОЙ ПРОФИЛЬ</span>
          </article>
          <article className="step-card step-card--featured">
            <div className="step-top"><span>02</span><span className="step-symbol">✳</span></div>
            <div className="step-line" />
            <h3>Найди свой баланс</h3>
            <p>Получишь ориентиры по калориям и КБЖУ, а также рекомендации с учётом твоих данных.</p>
            <span className="step-foot">ТВОЙ БАЛАНС</span>
          </article>
          <article className="step-card">
            <div className="step-top"><span>03</span><span className="step-symbol">↗</span></div>
            <div className="step-line" />
            <h3>Выбирай с удовольствием</h3>
            <p>Смотри подходящие блюда, собирай рацион и заказывай доставку или самовывоз.</p>
            <span className="step-foot">ТВОЁ МЕНЮ</span>
          </article>
        </div>
      </section>

      <section className="menu-section" id="menu">
        <div className="container">
          <div className="section-heading menu-heading">
            <div>
              <div className="eyebrow"><span /> ВКУСНО — ЭТО ОБЯЗАТЕЛЬНО</div>
              <h2>Еда, к которой<br /><em>хочется возвращаться.</em></h2>
            </div>
            <div className="menu-heading-side">
              <p>В меню — блюда с понятным составом. А персональная подборка поможет увидеть то, что подходит именно тебе.</p>
              <Link className="text-link" href="/menu">Открыть всё меню <ArrowUpRight /></Link>
              <Link className="text-link" href="/start">Подобрать под мои цели <ArrowUpRight /></Link>
            </div>
          </div>

          <div className="menu-preview-grid">
            {featuredDishes.map((dish, index) => (
              <article className="menu-preview-card" key={dish.id}>
                <div className="menu-preview-topline">
                  <span>{dish.category}</span>
                  <span>0{index + 1}</span>
                </div>
                <h3>{dish.name}</h3>
                <p>{dish.description}</p>
                {dish.nutritionVariants?.length ? (
                  <span className="menu-preview-macros">КБЖУ зависит от выбранного варианта</span>
                ) : dish.nutrition ? (
                  <span className="menu-preview-macros">
                    {dish.nutrition.kcal} ккал · Б {dish.nutrition.protein} · Ж {dish.nutrition.fat} · У {dish.nutrition.carbs}
                  </span>
                ) : null}
                <div className="menu-preview-bottom">
                  <strong>{dish.price.toLocaleString("ru-RU")} ₽</strong>
                  <Link href="/menu">Подробнее ↗</Link>
                </div>
              </article>
            ))}
          </div>
          <p className="menu-disclaimer">Позиции перенесены из меню, предоставленного рестораном. КБЖУ показано только там, где оно указано в исходных материалах; актуальность цен и наличие уточняйте у ресторана.</p>
                  </div>
                  <span className="dish-plus">+</span>
                </div>
              </article>
            ))}
          </div>
          <p className="menu-disclaimer">Демонстрационные блюда для макета. Фактический ассортимент, состав и КБЖУ будут заполняться рестораном и проверяться перед публикацией.</p>
        </div>
      </section>

      <section className="personal-section container" id="philosophy">
        <div className="personal-visual">
          <div className="personal-image" role="img" aria-label="Ингредиенты для сбалансированного рациона" />
          <div className="personal-stamp">
            <span>✳</span>
            <small>ЕДА<br />СО СМЫСЛОМ</small>
          </div>
        </div>
        <div className="personal-copy">
          <div className="eyebrow"><span /> НЕ ШАБЛОН, А ТВОЙ ПОДХОД</div>
          <h2>У каждого своя<br /><em>формула баланса.</em></h2>
          <p>
            Кому-то важно больше энергии в течение дня. Кто-то хочет изменить
            вес или поддерживать привычный ритм. Мы учитываем твои особенности,
            чтобы предложить не случайный набор блюд, а понятный план.
          </p>
          <ul className="check-list">
            <li><CheckMark /> Цели и уровень активности</li>
            <li><CheckMark /> Аллергии, непереносимости и предпочтения</li>
            <li><CheckMark /> Калории и макронутриенты в блюдах</li>
            <li><CheckMark /> Возможность менять блюда в плане</li>
          </ul>
          <Link className="button button-primary" href="/start">Начать с себя <ArrowUpRight /></Link>
          <small className="personal-footnote">Расчёты носят информационный характер и не заменяют консультацию специалиста.</small>
        </div>
      </section>

      <section className="closing-section" id="start">
        <div className="closing-glow" />
        <div className="container closing-inner">
          <div className="eyebrow"><span /> ТВОЙ СЛЕДУЮЩИЙ ШАГ</div>
          <h2>Начни с себя.<br /><em>Остальное мы упростим.</em></h2>
          <p>Расскажи о своих целях — и сделай первый шаг к питанию, которое подходит твоей жизни.</p>
          <a className="button button-dark" href="#how-it-works">
            Хочу подобрать питание <ArrowUpRight />
          </a>
          <span className="closing-note">ЕМПОЛЕЗНО · ПРАВИЛЬНОЕ ПИТАНИЕ. ПЕРСОНАЛЬНО ДЛЯ ТЕБЯ.</span>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-top">
          <a className="brand" href="#" aria-label="ЕмПолезно — на главную">
            <LeafMark />
            <span className="brand-word">Ем<span>Полезно</span></span>
          </a>
          <span className="footer-slogan">Правильное питание. Персонально для тебя.</span>
          <a className="footer-up" href="#">Наверх ↑</a>
        </div>
        <div className="container footer-bottom">
          <span>© 2026 ЕмПолезно. Концепция платформы.</span>
          <span>Сделано с заботой о твоём балансе.</span>
        </div>
      </footer>
    </main>
  );
}
