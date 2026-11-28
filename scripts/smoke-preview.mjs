import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const base = new URL(process.env.PREVIEW_URL || "http://127.0.0.1:4173/nutrition-platform/");
const browser = await chromium.launch({ headless: true });
const outDir = process.env.SMOKE_ARTIFACTS || "smoke-artifacts";
await mkdir(outDir, { recursive: true });

async function noOverflow(page, label) {
  const size = await page.evaluate(() => ({
    page: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth
  }));
  assert.ok(size.page <= size.viewport + 1, label + ": horizontal overflow " + JSON.stringify(size));
}

async function go(page, path = "") {
  const response = await page.goto(new URL(path, base).href, { waitUntil: "networkidle" });
  assert.ok(response?.ok(), "Failed to load " + path + " (" + response?.status() + ")");
}

async function countCards(page, count) {
  await page.waitForFunction(n => document.querySelectorAll(".menu-product-card").length === n, count);
}

async function testAtWidth(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
  const errors = [];
  const page = await context.newPage();
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => {
    const url = new URL(response.url());
    if (url.origin === base.origin && response.status() >= 400 && !url.pathname.endsWith("/favicon.ico")) {
      errors.push(response.status() + " " + url.pathname);
    }
  });
  // Third-party illustration and font URLs must not be required for navigation or layout.
  await page.route("**/*", route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
  try {
    await go(page);
    await page.locator("h1").waitFor();
    await noOverflow(page, "home " + width);
    await page.screenshot({path: outDir + "/home-" + width + ".png"});
    const nav = page.getByRole("navigation", { name: "Главная навигация" });
    await nav.getByRole("link", { name: "Меню", exact: true }).click();
    await page.waitForURL(/\/menu\/?$/);
    await countCards(page, 49);
    assert.equal(await page.locator(".menu-category-section").count(), 9);
    const fontSize = await page.locator(".menu-product-card h3").first().evaluate(el => parseFloat(getComputedStyle(el).fontSize));
    assert.ok(fontSize >= 18, "Catalogue heading too small or CSS not loaded: " + fontSize);
    await noOverflow(page, "menu " + width);
    await page.screenshot({path: outDir + "/menu-" + width + ".png"});
    if (width <= 650) {
      const firstCard = await page.locator(".menu-product-card").first().boundingBox();
      assert.ok(firstCard && firstCard.y < height, "First menu card should be visible without scrolling");
    }
    const chooseCategory = async (category) => {
      if (width <= 650) await page.getByRole("combobox", {name: "Категория меню"}).selectOption(category);
      else await page.getByRole("button", {name: category, exact: true}).click();
    };
    await chooseCategory("Завтраки");
    await countCards(page, 5);
    await page.getByRole("button", {name: "Сбросить фильтры", exact: true}).first().click();
    await countCards(page, 49);
    const search = page.getByRole("searchbox", {name: "Поиск по меню"});
    await search.fill("сэндвич тунцом");
    await countCards(page, 1);
    assert.match(await page.locator(".menu-product-card h3").innerText(), /безлактозной муке/);
    await search.fill("семгой");
    await page.waitForFunction(() => document.querySelectorAll(".menu-product-card").length > 0 && document.querySelectorAll(".menu-product-card").length < 49);
    await search.fill("xyz-нет-блюда");
    await page.getByRole("heading", {name: "Ничего не нашлось"}).waitFor();
    await page.getByRole("button", {name: "Сбросить фильтры", exact: true}).last().click();
    await countCards(page, 49);
    await chooseCategory("Основные блюда");
    await countCards(page, 9);
    assert.equal(await page.locator("#shrimp-bowl .menu-variant").count(), 3);
    await noOverflow(page, "filtered menu " + width);

    await go(page);
    await page.getByRole("link", {name: "Хочу подобрать питание"}).click();
    await page.waitForURL(/\/start\/?$/);
    await page.getByRole("button", {name: "Продолжить"}).click();
    await page.getByText("Анкета пока рассчитана на взрослых пользователей от 18 лет.", { exact: true }).waitFor();
    await page.getByLabel("Возраст").fill("28");
    await page.getByLabel("Рост").fill("175");
    await page.getByLabel("Текущий вес").fill("78");
    await page.getByRole("button", {name: "Мужской", exact: true}).click();
    await page.getByRole("button", {name: "Продолжить"}).click();
    await page.getByRole("button", {name: /^Низкая/}).click();
    await page.getByRole("button", {name: /^Поддерживать/}).click();
    await page.getByRole("button", {name: "Продолжить"}).click();
    await page.getByRole("button", {name: "Получить ориентир"}).click();
    await page.locator(".calorie-result").waitFor();
    await page.waitForFunction(() => { const heading = document.querySelector(".intake-panel__head h2"); const box = heading?.getBoundingClientRect(); return box && box.top >= 0 && box.top < innerHeight; });
    await noOverflow(page, "intake " + width);
    await page.screenshot({path: outDir + "/intake-" + width + ".png"});
    await page.getByRole("link", {name: "Перейти к меню"}).click();
    await page.waitForURL(/\/menu\/?$/);
    await countCards(page, 49);
    await page.getByRole("navigation", {name:"Главная навигация"}).getByRole("link", {name:/Кабинет/}).click();
    await page.waitForURL(/\/account\/login\/?$/);
    assert.ok(await page.getByRole("textbox", {name:/Номер телефона/}).isDisabled());
    await page.getByRole("button", {name:"По email"}).click();
    assert.ok(await page.getByRole("textbox", {name:/Электронная почта/}).isDisabled());
    await noOverflow(page, "login " + width);
    await page.getByRole("link", {name:/Открыть демо/}).click();
    await page.waitForURL(/\/account\/?$/);
    await page.getByRole("button", {name:/Мой прогресс/}).click();
    await page.getByLabel("Добавить новую запись веса").fill("78,5");
    await page.getByRole("button", {name:"Добавить запись"}).click();
    await page.getByText("Новая №1", {exact:true}).waitFor();
    assert.equal(await page.locator(".cab-history-row").count(), 7);
    await page.getByRole("button", {name:/Мои заказы/}).click();
    await page.getByRole("button", {name:"В пути", exact:true}).click();
    await page.getByText("В этой категории нет демонстрационных заказов.").waitFor();
    await page.getByRole("button", {name:"Доставленные", exact:true}).click();
    assert.equal(await page.locator(".cab-order-card").count(), 3);
    await noOverflow(page, "account " + width);
    assert.deepEqual(errors, [], "Browser errors");
    console.log("PASS " + width + "px: routes, search, categories, form, account and layout");
  } catch (error) {
    await page.screenshot({path: outDir + "/failure-" + width + ".png", fullPage:true}).catch(() => {});
    throw error;
  } finally {
    await context.close();
  }
}

try {
  for (const [width, height] of [[1440, 900], [390, 844], [320, 740]]) await testAtWidth(width, height);
} finally {
  await browser.close();
}
