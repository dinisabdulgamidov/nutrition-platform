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

    // Cart starts empty. Variant selection must be explicit, and different
    // configurations of the same dish must remain separate order lines.
    const chickenBowl = page.locator("#chicken-bowl");
    const addBowl = chickenBowl.getByRole("button", {name: "В корзину: Боул с курицей"});
    assert.ok(await addBowl.isDisabled());
    await chickenBowl.getByRole("combobox").selectOption("Рис");
    await addBowl.click();
    await chickenBowl.getByRole("combobox").selectOption("Киноа");
    await addBowl.click();
    await chooseCategory("Завтраки");
    const addSyrniki = page.locator("#pp-syrniki .menu-add-button");
    await addSyrniki.click();
    await addSyrniki.click();
    await chooseCategory("Десерты");
    await page.locator("#cherry-brownie .menu-add-button").click();
    await page.getByRole("link", {name: "Перейти в корзину", exact: true}).click();
    await page.waitForURL(/\/cart\/?$/);
    await page.waitForFunction(() => document.querySelectorAll(".checkout-line").length === 4);
    const subtotal = page.getByTestId("cart-subtotal");
    const amount = async () => (await subtotal.innerText()).replace(/[^0-9]/g, "");
    assert.equal(await amount(), "2810");
    assert.equal(await page.locator('.checkout-line[data-dish-id="chicken-bowl"]').count(), 2);
    assert.ok((await page.locator(".checkout-nutrition-grid").innerText()).includes("4 из 5"));
    assert.ok(await page.getByRole("radio", {name: /Доставка/}).isChecked());
    await noOverflow(page, "checkout " + width);
    await page.screenshot({path: outDir + "/cart-" + width + ".png", fullPage:true});
    await page.reload({waitUntil:"networkidle"});
    await page.waitForFunction(() => document.querySelectorAll(".checkout-line").length === 4);
    assert.equal(await amount(), "2810", "Cart persists after reload");

    const syrupLine = page.locator('.checkout-line[data-dish-id="pp-syrniki"]');
    await syrupLine.getByRole("button", {name: /^Увеличить количество/}).click();
    await page.waitForFunction(() => document.querySelector('[data-testid="cart-subtotal"]')?.textContent?.replace(/[^0-9]/g,"") === "3390");
    await syrupLine.getByRole("button", {name: /^Уменьшить количество/}).click();
    await page.locator('.checkout-line[data-dish-id="cherry-brownie"]').getByRole("button", {name: /^Удалить:/}).click();
    await page.waitForFunction(() => document.querySelector('[data-testid="cart-subtotal"]')?.textContent?.replace(/[^0-9]/g,"") === "2460");
    const orderText = page.getByRole("textbox", {name: "Текст заказа для WhatsApp"});
    const recipientName = page.getByLabel("Имя получателя");
    const recipientPhone = page.getByLabel("Номер телефона", {exact:false});
    const recipientAddress = page.getByLabel("Адрес доставки");
    const checkoutButton = page.getByRole("button", {name:"Оформить в WhatsApp"});
    const expectedPhone = (process.env.EXPECT_RESTAURANT_WHATSAPP_PHONE || "").trim();
    const configured = /^[1-9]\d{6,14}$/.test(expectedPhone);
    assert.equal(await orderText.inputValue(), "");
    await page.getByRole("button", {name:"Скопировать заказ"}).click();
    assert.equal(await recipientName.getAttribute("aria-invalid"), "true");
    await recipientName.fill("Тестовый Получатель");
    await recipientPhone.fill("123");
    await recipientAddress.fill("Тестовый город, улица Примерная 1, кв. 2 & 3");
    await page.getByRole("button", {name:"Скопировать заказ"}).click();
    assert.equal(await recipientPhone.getAttribute("aria-invalid"), "true");
    assert.equal(await orderText.inputValue(), "");
    await recipientPhone.fill("+1 (202) 555-0142");
    let draft = await orderText.inputValue();
    assert.match(draft, /Боул с курицей \(Гарнир: Рис\) × 1/);
    assert.match(draft, /Боул с курицей \(Гарнир: Киноа\) × 1/);
    assert.match(draft, /ПП сырники с сезонными ягодами × 2/);
    assert.match(draft, /Получение: доставка/);
    assert.match(draft, /Имя получателя: Тестовый Получатель/);
    assert.ok(draft.includes("Телефон: +12025550142"));
    assert.ok(draft.includes("Адрес доставки: Тестовый город, улица Примерная 1, кв. 2 & 3"));
    assert.match(draft, /стоимость и время доставки/);
    assert.ok(!draft.includes("Брауни"));
    assert.ok(!JSON.stringify(await page.evaluate(() => ({local: {...localStorage}, session: {...sessionStorage}}))).includes("Тестовый Получатель"));
    assert.ok(!JSON.stringify(await page.evaluate(() => ({local: {...localStorage}, session: {...sessionStorage}}))).includes("555-0142"));
    assert.ok(!page.url().includes("text="));
    await noOverflow(page, "recipient form " + width);
    await page.screenshot({path: outDir + "/recipient-" + width + ".png", fullPage:true});
    await page.getByRole("radio", {name: /Самовывоз/}).check();
    assert.equal(await recipientAddress.count(), 0);
    draft = await orderText.inputValue();
    assert.match(draft, /Получение: самовывоз/);
    assert.ok(!draft.includes("Адрес доставки:"));
    await page.getByRole("radio", {name: /Доставка/}).check();
    await recipientAddress.fill("");
    assert.equal(await orderText.inputValue(), "");
    if (configured) {
      await checkoutButton.click();
      assert.equal(await recipientAddress.getAttribute("aria-invalid"), "true");
    }
    await recipientAddress.fill("Тестовый город, улица Примерная 1, кв. 2 & 3");
    draft = await orderText.inputValue();
    if (configured) {
      // Intercept the external navigation locally; never send a real message.
      let handoff;
      await page.route("https://wa.me/**", async route => {
        handoff = new URL(route.request().url());
        await route.fulfill({status:200, contentType:"text/plain", body:"WhatsApp hand-off intercepted by test"});
      });
      await checkoutButton.click();
      await page.waitForURL("https://wa.me/**");
      assert.ok(handoff);
      assert.equal(handoff.origin, "https://wa.me");
      assert.equal(handoff.pathname, "/" + expectedPhone);
      assert.equal(handoff.searchParams.get("text"), draft);
      await page.unroute("https://wa.me/**");
    } else {
      assert.ok(await checkoutButton.isDisabled());
      assert.ok(await page.getByText("WhatsApp ресторана пока не подключён.", {exact:false}).isVisible());
    }
    await go(page, "cart/");
    await page.waitForFunction(() => document.querySelectorAll(".checkout-line").length === 3);
    assert.equal(await recipientName.inputValue(), "");
    assert.equal(await recipientPhone.inputValue(), "");
    assert.equal(await recipientAddress.inputValue(), "");
    await page.getByRole("button", {name:"Очистить", exact:true}).click();
    await page.getByRole("button", {name:"Отмена", exact:true}).click();
    assert.equal(await page.locator(".checkout-line").count(), 3);
    await page.getByRole("button", {name:"Очистить", exact:true}).click();
    await page.getByRole("button", {name:"Да, очистить", exact:true}).click();
    await page.getByRole("heading", {name:"Корзина пока пуста"}).waitFor();
    await page.reload({waitUntil:"networkidle"});
    await page.getByRole("heading", {name:"Корзина пока пуста"}).waitFor();
    await noOverflow(page, "empty checkout " + width);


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
    console.log("PASS " + width + "px: routes, search, categories, cart, WhatsApp draft, form, account and layout");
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
