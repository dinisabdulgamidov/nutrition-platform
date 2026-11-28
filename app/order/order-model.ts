import { menuItems, type MenuDish, type NutritionFacts } from "../menu/menu-data";

export type ChoiceGroup = { label: string; options: string[] };
export type CartLine = { dishId: string; choices: string[]; quantity: number };
export type Fulfilment = "delivery" | "pickup";
export type Recipient = { name: string; phone: string; address: string };
export const emptyRecipient: Recipient = { name: "", phone: "", address: "" };

function cleanText(value: string) {
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
}

export function normalizeCustomerPhone(value: string): string | null {
  const cleaned = value.trim();
  if (!/^\+?[0-9\s().-]+$/.test(cleaned)) return null;
  let digits = cleaned.replace(/\D/g, "");
  if (!cleaned.startsWith("+")) {
    if (digits.length === 10) digits = "7" + digits;
    else if (digits.length === 11 && digits.startsWith("8")) digits = "7" + digits.slice(1);
    else if (digits.length !== 11 || !digits.startsWith("7")) return null;
  }
  if (!/^[1-9]\d{6,14}$/.test(digits)) return null;
  if (digits.startsWith("7") && digits.length !== 11) return null;
  return "+" + digits;
}

export function recipientErrors(recipient: Recipient, fulfilment: Fulfilment) {
  const errors: Partial<Record<keyof Recipient, string>> = {};
  const name = cleanText(recipient.name);
  const address = cleanText(recipient.address);
  if (name.length < 2 || name.length > 80 || !/\p{L}/u.test(name)) errors.name = "Укажи имя получателя (от 2 до 80 символов).";
  if (!normalizeCustomerPhone(recipient.phone)) errors.phone = "Укажи телефон: +7, 8 или другой международный номер с плюсом.";
  if (fulfilment === "delivery" && (address.length < 5 || address.length > 250)) errors.address = "Укажи город, улицу и номер дома, при необходимости квартиру.";
  return errors;
}

const choiceGroups: Record<string, ChoiceGroup[]> = {
  "dagestani-breakfast": [
    { label: "Молоко для чая", options: ["Овсяное", "Обычное"] },
    { label: "Чуду", options: ["С зеленью", "С тыквой"] }
  ],
  "salmon-proper-breakfast": [{ label: "Блин", options: ["Гречневый", "Овсяной"] }],
  "chicken-proper-breakfast": [{ label: "Блин", options: ["Гречневый", "Овсяной"] }],
  "homestyle-breakfast": [{ label: "Яйца", options: ["Глазунья", "Скрэмбл"] }],
  "chicken-benedict": [{ label: "Кофе", options: ["Капучино", "Американо"] }],
  "salmon-benedict": [{ label: "Кофе", options: ["Капучино", "Американо"] }],
  "caramel-rice-porridge": [{ label: "Молоко", options: ["Банановое", "Обычное"] }],
  "zucchini-waffle": [{ label: "Начинка", options: ["Куриная грудка", "Сёмга"] }],
  "salmon-bowl": [{ label: "Гарнир", options: ["Рис", "Булгур", "Киноа"] }],
  "chicken-bowl": [{ label: "Гарнир", options: ["Рис", "Булгур", "Киноа"] }],
  "shrimp-bowl": [{ label: "Гарнир", options: ["Рис", "Булгур", "Киноа"] }],
  "chicken-udon": [{ label: "Лапша", options: ["Пшеничная", "Гречневая"] }],
  "chicken-cheese-rice": [{ label: "Гарнир", options: ["Рис", "Булгур", "Киноа"] }],
  "french-fries": [{ label: "Соус", options: ["Кетчуп", "Соус ДиетOff"] }],
  "country-potatoes": [{ label: "Соус", options: ["Кетчуп", "Соус ДиетOff"] }]
};

export const MAX_QUANTITY = 50;
export const MAX_CART_LINES = 100;
export const restaurantPhone = process.env.NEXT_PUBLIC_RESTAURANT_WHATSAPP_PHONE?.trim() || "";

export function getChoiceGroups(dish: MenuDish): ChoiceGroup[] {
  return choiceGroups[dish.id] || [];
}

export function validChoices(dish: MenuDish, choices: string[]) {
  const groups = getChoiceGroups(dish);
  return choices.length === groups.length && groups.every((group, i) => group.options.includes(choices[i]));
}

export function lineKey(line: Pick<CartLine, "dishId" | "choices">) {
  return JSON.stringify([line.dishId, ...line.choices]);
}

export function getDish(id: string) {
  return menuItems.find(item => item.id === id);
}

export function describeChoices(dish: MenuDish, choices: string[]) {
  return getChoiceGroups(dish).map((group, i) => group.label + ": " + choices[i]).join("; ");
}

export function nutritionFor(dish: MenuDish, choices: string[]): NutritionFacts | undefined {
  if (dish.nutritionVariants?.length) {
    // The first cheese-chicken nutrition row has no identified garnish. Never
    // assign it to rice or bulgur, even though both are available as choices.
    return dish.nutritionVariants.find(variant => variant.label === choices[0])?.nutrition;
  }
  return dish.nutrition;
}

export function parseCart(raw: string): CartLine[] {
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    const result = new Map<string, CartLine>();
    for (const candidate of value.slice(0, MAX_CART_LINES)) {
      if (!candidate || typeof candidate !== "object" || typeof candidate.dishId !== "string" ||
          !Array.isArray(candidate.choices) || !candidate.choices.every((choice: unknown) => typeof choice === "string") ||
          !Number.isInteger(candidate.quantity) || candidate.quantity < 1) continue;
      const dish = getDish(candidate.dishId);
      if (!dish || !validChoices(dish, candidate.choices)) continue;
      const line: CartLine = { dishId: dish.id, choices: [...candidate.choices], quantity: Math.min(MAX_QUANTITY, candidate.quantity) };
      const key = lineKey(line);
      const previous = result.get(key);
      if (previous) line.quantity = Math.min(MAX_QUANTITY, previous.quantity + line.quantity);
      result.set(key, line);
    }
    return [...result.values()];
  } catch {
    return [];
  }
}

export function summarizeCart(lines: CartLine[]) {
  const keys = ["kcal", "protein", "fat", "carbs"] as const;
  const nutrition = { kcal: { value: 0, known: 0 }, protein: { value: 0, known: 0 }, fat: { value: 0, known: 0 }, carbs: { value: 0, known: 0 } };
  let quantity = 0;
  let subtotal = 0;
  for (const line of lines) {
    const dish = getDish(line.dishId);
    if (!dish) continue;
    quantity += line.quantity;
    subtotal += dish.price * line.quantity;
    const facts = nutritionFor(dish, line.choices);
    for (const key of keys) {
      const amount = facts?.[key];
      if (amount !== undefined) {
        nutrition[key].value += amount * line.quantity;
        nutrition[key].known += line.quantity;
      }
    }
  }
  return { quantity, subtotal, nutrition };
}

export function money(value: number) {
  return value.toLocaleString("ru-RU") + " ₽";
}

export function orderMessage(lines: CartLine[], fulfilment: Fulfilment, recipient: Recipient) {
  if (!lines.length || Object.keys(recipientErrors(recipient, fulfilment)).length) return "";
  const summary = summarizeCart(lines);
  const items = lines.flatMap(line => {
    const dish = getDish(line.dishId);
    if (!dish) return [];
    const options = describeChoices(dish, line.choices);
    return [dish.name + (options ? " (" + options + ")" : "") + " × " + line.quantity + " — " + money(dish.price * line.quantity)];
  });
  return [
    "Здравствуйте! Хочу оформить заказ через ЕмПолезно (ДиетOff).",
    "",
    ...items.map((item, index) => (index + 1) + ". " + item),
    "",
    "Стоимость блюд по меню: " + money(summary.subtotal),
    "Получение: " + (fulfilment === "delivery" ? "доставка" : "самовывоз"),
    "Имя получателя: " + cleanText(recipient.name),
    "Телефон: " + normalizeCustomerPhone(recipient.phone),
    ...(fulfilment === "delivery" ? ["Адрес доставки: " + cleanText(recipient.address)] : []),
    fulfilment === "delivery"
      ? "Уточните, пожалуйста, стоимость и время доставки."
      : "Уточните, пожалуйста, адрес и время самовывоза.",
    "Подтвердите наличие, итоговую сумму и доступный способ оплаты."
  ].join("\n");
}

// Click-to-chat: the customer must review and send the prefilled message.
// The number must already be in international format (digits only).
export function whatsappLink(phone: string, message: string): string | null {
  if (!/^[1-9]\d{6,14}$/.test(phone) || !message) return null;
  return "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
}

export const hasRestaurantPhone = /^[1-9]\d{6,14}$/.test(restaurantPhone);
