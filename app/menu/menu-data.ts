export type NutritionFacts = {
  kcal?: number;
  protein?: number;
  fat?: number;
  carbs?: number;
};

export type NutritionVariant = {
  label: string;
  nutrition: NutritionFacts;
};

// Values are verbatim menu figures, not independently verified nutrition data.
export type MenuDish = {
  id: string;
  name: string;
  category: string;
  price: number;
  description?: string;
  portion?: string;
  nutrition?: NutritionFacts;
  nutritionVariants?: NutritionVariant[];
};

export const menuCategories = [
  "Все",
  "Комплексные завтраки",
  "Завтраки",
  "Салаты",
  "Сэндвичи",
  "Основные блюда",
  "Что-то не мучное",
  "Cheat meal time",
  "Десерты",
  "Добавки на выбор"
] as const;

export const menuItems: MenuDish[] = [
  // Комплексные завтраки
  {
    id: "dagestani-breakfast",
    name: "Дагестанский завтрак ДиетOff",
    category: "Комплексные завтраки",
    price: 550,
    description: "Калмыцкий чай на альтернативном овсяном или обычном молоке, чуду с зеленью или тыквой на цельнозерновой муке, цельнозерновая лепёшка, сметана, сыр брынза, варёное яйцо.",
    nutrition: { kcal: 757, protein: 31, fat: 36, carbs: 74 }
  },
  {
    id: "azerbaijani-breakfast",
    name: "Азербайджанский завтрак",
    category: "Комплексные завтраки",
    price: 510,
    description: "Шакшука (яйца со свежими помидорами), сыр брынза, лепёшка на цельнозерновой муке.",
    nutrition: { kcal: 547, protein: 28, fat: 34, carbs: 33 }
  },
  {
    id: "salmon-proper-breakfast",
    name: "Правильный завтрак с сёмгой",
    category: "Комплексные завтраки",
    price: 650,
    description: "Гречневый или овсяной блин с сёмгой и авокадо, ПП-соус ДиетOff.",
    nutrition: { kcal: 402, protein: 19, fat: 23, carbs: 24 }
  },
  {
    id: "chicken-proper-breakfast",
    name: "Правильный завтрак с курицей",
    category: "Комплексные завтраки",
    price: 650,
    description: "Гречневый или овсяной блин с курицей, помидором, огурцом, ПП-соус ДиетOff.",
    nutrition: { kcal: 426, protein: 26, fat: 23, carbs: 24 }
  },
  {
    id: "homestyle-breakfast",
    name: "Завтрак по-домашнему",
    category: "Комплексные завтраки",
    price: 550,
    description: "Глазунья или скрэмбл, куриные сосиски, салат, сметана, сыр, цельнозерновая лепёшка.",
    nutrition: { kcal: 814, protein: 59, fat: 21, carbs: 37 }
  },
  {
    id: "chicken-benedict",
    name: "Бенедикт с курицей",
    category: "Комплексные завтраки",
    price: 650,
    description: "В меню отмечена подача с капучино или американо. Соус ДиетOff, яйцо пашот, помидор, листья салата, куриная грудка, соус гуакамоле, творожный сыр, тыквенный хлеб.",
    nutrition: { kcal: 733, protein: 29, fat: 48, carbs: 41 }
  },
  {
    id: "salmon-benedict",
    name: "Бенедикт с сёмгой",
    category: "Комплексные завтраки",
    price: 750,
    description: "В меню отмечена подача с капучино или американо. Соус ДиетOff, яйцо пашот, помидор, листья салата, сёмга, соус гуакамоле, творожный сыр, тыквенный хлеб.",
    nutrition: { kcal: 725, protein: 25, fat: 49, carbs: 41 }
  },

  // Завтраки
  {
    id: "pp-syrniki",
    name: "ПП сырники с сезонными ягодами",
    category: "Завтраки",
    price: 580,
    description: "Крем-чиз, вишнёвый конфитюр.",
    nutrition: { kcal: 213, protein: 22, fat: 7, carbs: 12 }
  },
  {
    id: "almond-pancakes",
    name: "ПП блины на миндальной муке",
    category: "Завтраки",
    price: 490,
    description: "Крем-чиз, ПП-конфитюр.",
    nutrition: { kcal: 398, protein: 11, fat: 12, carbs: 55 }
  },
  {
    id: "apricot-porridge",
    name: "Каша абрикосовая с миндальным урбечем",
    category: "Завтраки",
    price: 380,
    nutrition: { kcal: 231, protein: 8, fat: 10, carbs: 26 }
  },
  {
    id: "caramel-rice-porridge",
    name: "Карамельная симфония рисовой каши",
    category: "Завтраки",
    price: 450,
    description: "Рис на банановом или обычном молоке, карамелизованные фрукты.",
    nutrition: { kcal: 388, protein: 5, fat: 15, carbs: 57 }
  },
  {
    id: "friendship-porridge",
    name: "Каша «Дружба народов»",
    category: "Завтраки",
    price: 450,
    description: "Рис с пшеном на кокосовом молоке, карамелизованные фрукты.",
    nutrition: { kcal: 405, protein: 6, fat: 16, carbs: 58 }
  },

  // Салаты
  {
    id: "caesar-chicken",
    name: "Цезарь с куриной грудкой под ПП-соусом",
    category: "Салаты",
    price: 450,
    nutrition: { kcal: 427, protein: 24, fat: 32, carbs: 10 }
  },
  {
    id: "caesar-shrimp",
    name: "Цезарь с креветками под ПП-соусом",
    category: "Салаты",
    price: 520,
    nutrition: { kcal: 409, protein: 20, fat: 31, carbs: 10 }
  },
  {
    id: "greek-salad",
    name: "Греческий салат",
    category: "Салаты",
    price: 520,
    nutrition: { kcal: 409, protein: 20, fat: 31, carbs: 10 }
  },

  // Сэндвичи
  {
    id: "pumpkin-sandwich-chicken",
    name: "Сэндвич с тыквенным безглютеновым хлебом и куриной грудкой",
    category: "Сэндвичи",
    price: 400,
    nutrition: { kcal: 399, protein: 21, fat: 11, carbs: 52 }
  },
  {
    id: "pumpkin-sandwich-salmon",
    name: "Сэндвич с тыквенным безглютеновым хлебом и сёмгой",
    category: "Сэндвичи",
    price: 520,
    nutrition: { kcal: 340, protein: 18, fat: 7, carbs: 51 }
  },
  {
    id: "chicken-quesadilla",
    name: "Кесадилья с курицей и овощами",
    category: "Сэндвичи",
    price: 420,
    nutrition: { kcal: 655, protein: 29, fat: 36, carbs: 56 }
  },
  {
    id: "tuna-pp-sandwich",
    name: "ПП сэндвич на безлактозной муке с тунцом",
    category: "Сэндвичи",
    price: 420,
    nutrition: { kcal: 356, protein: 20, fat: 15, carbs: 42 }
  },

  // Основные блюда
  {
    id: "zucchini-waffle",
    name: "Вафля из цуккини с сёмгой или куриной грудкой, яйцом пашот и ПП-ореховым соусом",
    category: "Основные блюда",
    price: 650,
    description: "Цуккини-вафля, малосольная сёмга или куриная грудка, авокадо, яйцо пашот, ПП-ореховый соус, тыквенные семена.",
    nutritionVariants: [
      { label: "Куриная грудка", nutrition: { kcal: 437, protein: 30, fat: 24, carbs: 26 } },
      { label: "Сёмга", nutrition: { kcal: 452, protein: 37, fat: 23, carbs: 26 } }
    ]
  },
  {
    id: "salmon-bowl",
    name: "Боул с сёмгой",
    category: "Основные блюда",
    price: 750,
    description: "Малосольная сёмга собственного приготовления, чука, сладкий перец, авокадо, огурцы, кукуруза, черри под фирменным ПП-соусом. На выбор: рис, киноа или булгур.",
    nutritionVariants: [
      { label: "Рис", nutrition: { kcal: 404, protein: 16, fat: 20, carbs: 40 } },
      { label: "Булгур", nutrition: { kcal: 566, protein: 25, fat: 32, carbs: 44 } },
      { label: "Киноа", nutrition: { kcal: 433, protein: 19, fat: 22, carbs: 20 } }
    ]
  },
  {
    id: "chicken-bowl",
    name: "Боул с курицей",
    category: "Основные блюда",
    price: 650,
    description: "Куриная грудка на гриле, чука, сладкий перец, авокадо, огурцы, кукуруза, черри под фирменным ПП-соусом. На выбор: рис, киноа или булгур.",
    nutritionVariants: [
      { label: "Рис", nutrition: { kcal: 480, protein: 38, fat: 16, carbs: 42 } },
      { label: "Булгур", nutrition: { kcal: 590, protein: 34, fat: 30, carbs: 44 } },
      { label: "Киноа", nutrition: { kcal: 455, protein: 27, fat: 21, carbs: 40 } }
    ]
  },
  {
    id: "shrimp-bowl",
    name: "Боул с креветкой",
    category: "Основные блюда",
    price: 700,
    description: "Креветки на гриле, чука, сладкий перец, авокадо, огурцы, кукуруза, черри под фирменным ПП-соусом. На выбор: рис, киноа или булгур.",
    nutritionVariants: [
      { label: "Рис", nutrition: { kcal: 401, protein: 18, fat: 18, carbs: 41 } },
      { label: "Булгур", nutrition: { kcal: 563, protein: 27, fat: 30, carbs: 44 } },
      { label: "Киноа", nutrition: { protein: 21, fat: 21, carbs: 40 } }
    ]
  },
  {
    id: "shrimp-rice-noodles-bowl",
    name: "Боул с рисовой безглютеновой лапшой и креветками",
    category: "Основные блюда",
    price: 690,
    nutrition: { kcal: 552, protein: 28, fat: 16, carbs: 75 }
  },
  {
    id: "chicken-udon",
    name: "Удон с курицей",
    category: "Основные блюда",
    price: 650,
    description: "Пшеничная или гречневая лапша, куриная грудка, баклажан, цуккини, морковь, сладкий перец, красный лук, ПП-соусы.",
    nutrition: { kcal: 565, protein: 32, fat: 17, carbs: 71 }
  },
  {
    id: "shrimp-udon",
    name: "Удон с креветкой",
    category: "Основные блюда",
    price: 590,
    description: "Пшеничная лапша, креветка, кабачок, цуккини, морковь, сладкий перец, красный лук, ПП-соус, кунжут.",
    nutrition: { kcal: 545, protein: 35, fat: 17, carbs: 71 }
  },
  {
    id: "chicken-cheese-rice",
    name: "Курица под сыром с рисом, булгуром или киноа и овощами ДиетOff",
    category: "Основные блюда",
    price: 650,
    description: "Куриная отбивная в духовке, пармезан, грецкие орехи, ПП-соус ДиетOff, рис, мини-кукуруза, стручковая фасоль, баклажан, черри, сладкий перец.",
    nutritionVariants: [
      { label: "Гарнир не подписан в строке КБЖУ", nutrition: { kcal: 480, protein: 38, fat: 16, carbs: 42 } },
      { label: "Киноа", nutrition: { kcal: 650, protein: 45, fat: 22, carbs: 107 } }
    ]
  },
  {
    id: "creamy-tom-yum",
    name: "Том-ям сливочный",
    category: "Основные блюда",
    price: 720,
    description: "Морепродукты, икра масаго, рисовые шарики, лимон.",
    nutrition: { kcal: 628, protein: 35, fat: 36, carbs: 38 }
  },

  // Что-то не мучное
  {
    id: "pp-bread-brynza",
    name: "ПП хлеб с сыром брынза",
    category: "Что-то не мучное",
    price: 150,
    portion: "2 кусочка · 140 г",
    nutrition: { kcal: 153, protein: 5, fat: 9, carbs: 13 }
  },
  {
    id: "pp-pancakes-cottage",
    name: "ПП блины с творогом",
    category: "Что-то не мучное",
    price: 390,
    nutrition: { kcal: 465, protein: 41, fat: 22, carbs: 40 }
  },
  {
    id: "pp-pancakes-chicken",
    name: "ПП блины с курицей",
    category: "Что-то не мучное",
    price: 550,
    nutrition: { kcal: 480, protein: 33, fat: 17, carbs: 43 }
  },
  {
    id: "pp-caesar-roll",
    name: "ПП цезарь ролл",
    category: "Что-то не мучное",
    price: 400,
    nutrition: { kcal: 378, protein: 24, fat: 11, carbs: 40 }
  },
  {
    id: "pp-bagel-chicken",
    name: "ПП бейгл с курицей",
    category: "Что-то не мучное",
    price: 550,
    description: "Сыр чеддер, помидор, огурец, кунжут, тыквенные семечки, листья салата.",
    nutrition: { kcal: 696, protein: 58, fat: 39, carbs: 30 }
  },
  {
    id: "pp-bagel-salmon",
    name: "ПП бейгл с сёмгой",
    category: "Что-то не мучное",
    price: 680,
    description: "Сёмга слабосолёная, сыр чеддер, помидор, огурец, кунжут, тыквенные семечки.",
    nutrition: { kcal: 691, protein: 55, fat: 41, carbs: 30 }
  },

  // Cheat meal time
  {
    id: "chicken-nuggets",
    name: "Куриные наггетсы с фирменным соусом",
    category: "Cheat meal time",
    price: 420
  },
  {
    id: "battered-shrimp",
    name: "Креветки в кляре (7 шт.)",
    category: "Cheat meal time",
    price: 700
  },
  {
    id: "french-fries",
    name: "Картофель фри",
    category: "Cheat meal time",
    price: 230,
    description: "На выбор: кетчуп или соус ДиетOff."
  },
  {
    id: "country-potatoes",
    name: "Картофель по-деревенски",
    category: "Cheat meal time",
    price: 260,
    description: "На выбор: кетчуп или соус ДиетOff."
  },
  {
    id: "creamy-pasta-shrimp",
    name: "Сливочная паста с креветками",
    category: "Cheat meal time",
    price: 650
  },
  {
    id: "creamy-pasta-chicken",
    name: "Сливочная паста с курицей",
    category: "Cheat meal time",
    price: 580
  },

  // Десерты
  {
    id: "cherry-crepe",
    name: "Блинно-вишнёвый",
    category: "Десерты",
    price: 420
  },
  {
    id: "banana-crepe",
    name: "Блинно-банановый",
    category: "Десерты",
    price: 420
  },
  {
    id: "carrot-cherry",
    name: "Морковный с вишней",
    category: "Десерты",
    price: 420
  },
  {
    id: "cherry-brownie",
    name: "Брауни с вишней",
    category: "Десерты",
    price: 350
  },

  // Добавки
  {
    id: "sausages-extra",
    name: "Сосиски · 2 шт.",
    category: "Добавки на выбор",
    price: 180
  },
  {
    id: "boiled-egg-extra",
    name: "Яйцо варёное · 1 шт.",
    category: "Добавки на выбор",
    price: 50
  },
  {
    id: "fried-eggs-extra",
    name: "Глазунья · 2 шт.",
    category: "Добавки на выбор",
    price: 150
  },
  {
    id: "scramble-extra",
    name: "Скрэмбл · 2 яйца",
    category: "Добавки на выбор",
    price: 150
  },
  {
    id: "pp-bread-extra",
    name: "ПП хлеб с сыром брынза",
    category: "Добавки на выбор",
    price: 150
  }
];
