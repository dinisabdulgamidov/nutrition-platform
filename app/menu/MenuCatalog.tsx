"use client";

import { useMemo, useState } from "react";
import { menuCategories, menuItems, type MenuDish, type NutritionFacts } from "./menu-data";

function normalize(value: string) {
  return value.toLocaleLowerCase("ru-RU").replaceAll("ё", "е").trim();
}

function countLabel(count: number) {
  const last = count % 10, lastTwo = count % 100;
  return count + " " + (lastTwo >= 11 && lastTwo <= 14 ? "позиций" : last === 1 ? "позиция" : last >= 2 && last <= 4 ? "позиции" : "позиций");
}

function needsReview(nutrition: NutritionFacts) {
  const { kcal, protein, fat, carbs } = nutrition;
  if (kcal === undefined || protein === undefined || fat === undefined || carbs === undefined) return true;
  // A rough consistency check, not a recalculation of the source values.
  const roughCalories = protein * 4 + fat * 9 + carbs * 4;
  return Math.abs(roughCalories - kcal) > Math.max(50, kcal * 0.15);
}

function MacroLine({ nutrition }: { nutrition: NutritionFacts }) {
  const values = [
    { label: "Ккал", value: nutrition.kcal, unit: "" },
    { label: "Белки", value: nutrition.protein, unit: " г" },
    { label: "Жиры", value: nutrition.fat, unit: " г" },
    { label: "Углеводы", value: nutrition.carbs, unit: " г" }
  ];
  return (
    <>
      <dl className="menu-macro-line" aria-label="КБЖУ из исходного меню">
        {values.map((entry) => (
          <div key={entry.label}>
            <dt>{entry.label}</dt>
            <dd>{entry.value === undefined ? "—" : entry.value + entry.unit}</dd>
          </div>
        ))}
      </dl>
      {needsReview(nutrition) && <p className="menu-data-warning">КБЖУ требует уточнения у ресторана.</p>}
    </>
  );
}

function MenuCard({ item }: { item: MenuDish }) {
  return (
    <article className="menu-product-card" id={item.id}>
      <div className="menu-product-topline">
        <span>{item.category}</span>
        <strong className="menu-price">{item.price.toLocaleString("ru-RU")} ₽</strong>
      </div>
      <h3>{item.name}</h3>
      {item.portion && <p className="menu-portion">{item.portion}</p>}
      <p className="menu-description">{item.description || "Подробный состав в исходном меню не указан."}</p>
      {item.nutrition && (
        <div className="menu-nutrition">
          <span className="menu-nutrition-label">КБЖУ из меню</span>
          <MacroLine nutrition={item.nutrition} />
        </div>
      )}
      {!!item.nutritionVariants?.length && (
        <div className="menu-variants">
          <span className="menu-nutrition-label">КБЖУ по вариантам</span>
          {item.nutritionVariants.map((variant) => (
            <div className="menu-variant" key={variant.label}>
              <strong>{variant.label}</strong>
              <MacroLine nutrition={variant.nutrition} />
            </div>
          ))}
        </div>
      )}
      {!item.nutrition && !item.nutritionVariants?.length && (
        <p className="menu-no-nutrition">КБЖУ в исходном меню не указано.</p>
      )}
    </article>
  );
}

export default function MenuCatalog() {
  const [activeCategory, setActiveCategory] = useState<(typeof menuCategories)[number]>("Все");
  const [search, setSearch] = useState("");

  const filteredItems = useMemo(() => {
    const words = normalize(search).split(/\s+/).filter(Boolean);
    return menuItems.filter((item) => {
      const matchesCategory = activeCategory === "Все" || item.category === activeCategory;
      const searchableText = normalize([item.name, item.category, item.description ?? "", ...(item.nutritionVariants?.map(v => v.label) ?? [])].join(" "));
      return matchesCategory && words.every(word => searchableText.includes(word));
    });
  }, [activeCategory, search]);

  const groups = menuCategories.filter(category => category !== "Все")
    .map(category => ({ category, items: filteredItems.filter(item => item.category === category) }))
    .filter(group => group.items.length > 0);

  function reset() {
    setSearch("");
    setActiveCategory("Все");
  }

  return (
    <section className="menu-catalog" aria-label="Каталог блюд">
      <div className="menu-catalog-toolbar">
        <div className="menu-search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.7"/><path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Найти блюдо" aria-label="Поиск по меню" />
          {search && <button type="button" onClick={() => setSearch("")} aria-label="Очистить поиск">×</button>}
        </div>
        <label className="menu-mobile-category"><span>Категория</span><select aria-label="Категория меню" value={activeCategory} onChange={(event) => setActiveCategory(event.target.value as (typeof menuCategories)[number])}>{menuCategories.map(category => <option value={category} key={category}>{category === "Все" ? "Все категории" : category}</option>)}</select></label>
        <span className="menu-result-count" role="status">{countLabel(filteredItems.length)}</span>
      </div>
      <div className="menu-category-list" role="group" aria-label="Категории меню">
        {menuCategories.map((category) => (
          <button className={activeCategory === category ? "is-active" : ""} key={category} type="button" aria-pressed={activeCategory === category} onClick={() => setActiveCategory(category)}>
            {category}
          </button>
        ))}
      </div>
      <div className="menu-filter-info">
        <span>Поиск по названию и составу; не проверка аллергенов.</span>
        {(activeCategory !== "Все" || search) && <button type="button" onClick={reset}>Сбросить фильтры</button>}
      </div>
      {groups.length ? groups.map(group => (
        <section className="menu-category-section" key={group.category}>
          <div className="menu-category-heading"><h2>{group.category}</h2><span>{countLabel(group.items.length)}</span></div>
          <div className="menu-product-grid">{group.items.map(item => <MenuCard item={item} key={item.id} />)}</div>
        </section>
      )) : (
        <div className="menu-empty-state">
          <h2>Ничего не нашлось</h2>
          <p>Попробуй изменить запрос или выбрать другую категорию.</p>
          <button type="button" onClick={reset}>Сбросить фильтры</button>
        </div>
      )}
    </section>
  );
}
