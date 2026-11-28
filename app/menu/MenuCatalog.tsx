"use client";

import { useMemo, useState } from "react";
import { menuCategories, menuItems, type MenuDish, type NutritionFacts } from "./menu-data";

function MacroLine({ nutrition }: { nutrition: NutritionFacts }) {
  const values = [
    { label: "Ккал", value: nutrition.kcal },
    { label: "Б", value: nutrition.protein },
    { label: "Ж", value: nutrition.fat },
    { label: "У", value: nutrition.carbs }
  ];

  return (
    <div className="menu-macro-line" aria-label="Пищевая ценность">
      {values.map((entry) => (
        <span key={entry.label}>
          <small>{entry.label}</small>
          <strong>{entry.value ?? "—"}</strong>
        </span>
      ))}
    </div>
  );
}

function MenuCard({ item }: { item: MenuDish }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className="menu-product-card">
      <div className="menu-product-topline">
        <span>{item.category}</span>
        <span className="menu-product-marker">ЕП</span>
      </div>
      <h2>{item.name}</h2>
      {item.portion ? <p className="menu-portion">{item.portion}</p> : null}
      {item.description ? <p className="menu-description">{item.description}</p> : null}

      {item.nutrition ? (
        <div className="menu-nutrition">
          <span className="menu-nutrition-label">На порцию · КБЖУ</span>
          <MacroLine nutrition={item.nutrition} />
        </div>
      ) : null}

      {item.nutritionVariants?.length ? (
        <div className="menu-variants">
          <span className="menu-nutrition-label">КБЖУ по вариантам</span>
          {item.nutritionVariants.map((variant) => (
            <div className="menu-variant" key={variant.label}>
              <strong>{variant.label}</strong>
              <MacroLine nutrition={variant.nutrition} />
            </div>
          ))}
        </div>
      ) : null}

      {!item.nutrition && !item.nutritionVariants?.length ? (
        <p className="menu-no-nutrition">КБЖУ в исходном меню не указано</p>
      ) : null}

      <div className="menu-product-bottom">
        <strong className="menu-price">{item.price.toLocaleString("ru-RU")} ₽</strong>
        {item.description ? (
          <button
            className="menu-details-toggle"
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((current) => !current)}
          >
            {expanded ? "Скрыть состав" : "Состав"}
            <span aria-hidden="true">{expanded ? "−" : "+"}</span>
          </button>
        ) : null}
      </div>
      {expanded && item.description ? (
        <div className="menu-expanded-description">
          <span>Описание из меню ресторана</span>
          <p>{item.description}</p>
        </div>
      ) : null}
    </article>
  );
}

export default function MenuCatalog() {
  const [activeCategory, setActiveCategory] = useState<(typeof menuCategories)[number]>("Все");
  const [search, setSearch] = useState("");

  const filteredItems = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("ru-RU");

    return menuItems.filter((item) => {
      const matchesCategory = activeCategory === "Все" || item.category === activeCategory;
      const searchableText = [item.name, item.category, item.description ?? ""]
        .join(" ")
        .toLocaleLowerCase("ru-RU");
      return matchesCategory && (!normalizedSearch || searchableText.includes(normalizedSearch));
    });
  }, [activeCategory, search]);

  return (
    <section className="menu-catalog" aria-label="Каталог блюд">
      <div className="menu-catalog-toolbar">
        <label className="menu-search">
          <span className="menu-search-icon" aria-hidden="true">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Найти блюдо или ингредиент"
            aria-label="Найти блюдо или ингредиент"
          />
          {search ? (
            <button type="button" onClick={() => setSearch("")} aria-label="Очистить поиск">×</button>
          ) : null}
        </label>
        <span className="menu-result-count">{filteredItems.length} позиций</span>
      </div>

      <div className="menu-category-list" aria-label="Категории меню">
        {menuCategories.map((category) => (
          <button
            className={activeCategory === category ? "is-active" : ""}
            key={category}
            type="button"
            aria-pressed={activeCategory === category}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {filteredItems.length ? (
        <div className="menu-product-grid">
          {filteredItems.map((item) => <MenuCard item={item} key={item.id} />)}
        </div>
      ) : (
        <div className="menu-empty-state">
          <span>✳</span>
          <h2>Ничего не нашлось</h2>
          <p>Попробуй изменить запрос или выбрать другую категорию.</p>
          <button type="button" onClick={() => { setSearch(""); setActiveCategory("Все"); }}>
            Сбросить фильтры
          </button>
        </div>
      )}
    </section>
  );
}
