"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

type Sex = "female" | "male" | "skip";
type Goal = "lose" | "maintain" | "gain";
type Pace = "gentle" | "steady";
type Activity = "low" | "light" | "moderate" | "high" | "very_high";

type Intake = {
  age: string;
  sex: Sex;
  height: string;
  weight: string;
  activity: Activity | "";
  goal: Goal | "";
  pace: Pace;
  allergies: string[];
  otherAllergies: string;
  intolerances: string;
  preferences: string[];
};

type Estimate = {
  calories: number | null;
  maintenance: number | null;
  protein: number | null;
  fat: number | null;
  carbs: number | null;
  explanation: string;
};

const initialIntake: Intake = {
  age: "",
  sex: "skip",
  height: "",
  weight: "",
  activity: "",
  goal: "",
  pace: "gentle",
  allergies: [],
  otherAllergies: "",
  intolerances: "",
  preferences: []
};

const activityFactors: Record<Activity, number> = {
  low: 1.2,
  light: 1.375,
  moderate: 1.55,
  high: 1.725,
  very_high: 1.9
};

const allergyOptions = [
  "Молоко",
  "Яйца",
  "Рыба",
  "Морепродукты",
  "Арахис",
  "Орехи",
  "Соя",
  "Пшеница / глютен",
  "Кунжут",
  "Горчица"
];

const preferenceOptions = [
  "Халяль",
  "Без свинины",
  "Вегетарианское",
  "Без лактозы",
  "Без глютена",
  "Больше овощей",
  "Без острого"
];

const activityOptions: { value: Activity; title: string; note: string }[] = [
  { value: "low", title: "Низкая", note: "В основном сижу, мало хожу" },
  { value: "light", title: "Небольшая", note: "Прогулки или тренировки 1–3 раза в неделю" },
  { value: "moderate", title: "Средняя", note: "Активность или тренировки 3–5 раз в неделю" },
  { value: "high", title: "Высокая", note: "Интенсивные тренировки почти каждый день" },
  { value: "very_high", title: "Очень высокая", note: "Тяжёлая физическая работа и частые тренировки" }
];

const goalOptions: { value: Goal; title: string; note: string }[] = [
  { value: "lose", title: "Снизить вес", note: "Постепенно и без крайностей" },
  { value: "maintain", title: "Поддерживать", note: "Сохранить текущий вес и привычный ритм" },
  { value: "gain", title: "Набрать массу", note: "Поддержать набор мышечной массы и восстановление" }
];

function ArrowIcon({ direction = "right" }: { direction?: "left" | "right" }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={direction === "left" ? "arrow-icon arrow-icon--left" : "arrow-icon"}>
      <path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="m3.5 9.2 3.4 3.4 7.6-7.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function calculateEstimate(intake: Intake): Estimate {
  const age = Number(intake.age);
  const height = Number(intake.height);
  const weight = Number(intake.weight);

  if (intake.sex === "skip" || !intake.activity) {
    return {
      calories: null,
      maintenance: null,
      protein: null,
      fat: null,
      carbs: null,
      explanation: "Чтобы не подставлять неподходящие допущения, мы не показываем числовую норму без выбранного пола для формулы и уровня активности. Ответы можно просмотреть, но персональный подбор блюд пока не выполняется."
    };
  }

  // Mifflin–St Jeor estimate. This is a population estimate, not a medical prescription.
  const restingEnergy = intake.sex === "male"
    ? 10 * weight + 6.25 * height - 5 * age + 5
    : 10 * weight + 6.25 * height - 5 * age - 161;
  const maintenance = Math.round((restingEnergy * activityFactors[intake.activity]) / 50) * 50;

  let target = maintenance;
  if (intake.goal === "lose") target = maintenance * (intake.pace === "gentle" ? 0.9 : 0.85);
  if (intake.goal === "gain") target = maintenance * (intake.pace === "gentle" ? 1.05 : 1.08);

  const calories = Math.round(target / 50) * 50;

  // Conservative product safeguard: don't automate very low calorie targets in this prototype.
  if (calories < 1400 || (intake.goal === "lose" && weight / ((height / 100) ** 2) < 18.5)) {
    return {
      calories: null,
      maintenance,
      protein: null,
      fat: null,
      carbs: null,
      explanation: "Для этих исходных данных прототип не предлагает числовую цель без индивидуальной оценки специалиста."
    };
  }

  // Temporary demonstration split. A qualified nutrition professional must validate
  // the platform's macro methodology before these values are used commercially.
  const protein = Math.round((calories * 0.25) / 4);
  const fat = Math.round((calories * 0.3) / 9);
  const carbs = Math.round((calories * 0.45) / 4);

  return {
    calories,
    maintenance,
    protein,
    fat,
    carbs,
    explanation: "Ориентир рассчитан по формуле Mifflin–St Jeor с поправкой на активность и мягкой коррекцией под выбранную цель. Распределение БЖУ пока демонстрационное и должно быть проверено специалистом перед коммерческим запуском."
  };
}

function NumberField({
  label,
  value,
  onChange,
  placeholder,
  suffix,
  min,
  max
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  suffix: string;
  min: number;
  max: number;
}) {
  return (
    <label className="intake-field">
      <span className="intake-field__label">{label}</span>
      <span className="intake-input-wrap">
        <input
          inputMode={suffix === "лет" ? "numeric" : "decimal"}
          type="number"
          step={suffix === "лет" ? 1 : "any"}
          min={min}
          max={max}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required
        />
        <span>{suffix}</span>
      </span>
    </label>
  );
}

function OptionCard({
  selected,
  title,
  note,
  onClick
}: {
  selected: boolean;
  title: string;
  note: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={selected ? "choice-card choice-card--selected" : "choice-card"}
      onClick={onClick}
      aria-pressed={selected}
    >
      <span className="choice-card__radio"><span /></span>
      <span className="choice-card__copy">
        <strong>{title}</strong>
        <small>{note}</small>
      </span>
      <span className="choice-card__check"><CheckIcon /></span>
    </button>
  );
}

export default function IntakeForm() {
  const [intake, setIntake] = useState<Intake>(initialIntake);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [estimate, setEstimate] = useState<Estimate | null>(null);

  const progress = useMemo(() => ((step + 1) / 4) * 100, [step]);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const previousStepRef = useRef(step);
  useEffect(() => {
    if (previousStepRef.current === step) return;
    previousStepRef.current = step;
    stepHeading.current?.focus({ preventScroll: true });
    stepHeading.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [step]);

  function update<K extends keyof Intake>(key: K, value: Intake[K]) {
    setIntake((current) => ({ ...current, [key]: value }));
    setError("");
  }

  function toggleArray(key: "allergies" | "preferences", value: string) {
    setIntake((current) => ({
      ...current,
      [key]: current[key].includes(value)
        ? current[key].filter((item) => item !== value)
        : [...current[key], value]
    }));
  }

  function validateCurrentStep() {
    if (step === 0) {
      const age = Number(intake.age);
      const height = Number(intake.height);
      const weight = Number(intake.weight);
      if (!intake.age || !Number.isFinite(age) || !Number.isInteger(age) || age < 18 || age > 100) {
        return "Анкета пока рассчитана на взрослых пользователей от 18 лет.";
      }
      if (!intake.height || !Number.isFinite(height) || height < 120 || height > 230) {
        return "Укажи рост от 120 до 230 см.";
      }
      if (!intake.weight || !Number.isFinite(weight) || weight < 35 || weight > 300) {
        return "Укажи вес от 35 до 300 кг.";
      }
    }

    if (step === 1) {
      if (!intake.activity) return "Выбери уровень физической активности.";
      if (!intake.goal) return "Выбери цель питания.";
    }

    return "";
  }

  function nextStep() {
    const validationError = validateCurrentStep();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setStep((current) => Math.min(current + 1, 3));
  }

  function previousStep() {
    setError("");
    setStep((current) => Math.max(current - 1, 0));
  }

  function calculate() {
    const validationError = validateCurrentStep();
    if (validationError) {
      setError(validationError);
      return;
    }
    setEstimate(calculateEstimate(intake));
    setStep(3);
  }

  function reset() {
    setIntake(initialIntake);
    setEstimate(null);
    setError("");
    setStep(0);
  }

  return (
    <main className="intake-page">
      <div className="intake-topbar">
        <Link className="intake-brand" href="/">
          <span className="intake-brand__mark">Е</span>
          <span>Ем<span>Полезно</span></span>
        </Link>
        <Link className="intake-back-home" href="/">Вернуться на главную <ArrowIcon /></Link>
      </div>

      <div className="intake-shell">
        <div className="intake-intro">
          <div className="eyebrow"><span /> ТВОЙ ЛИЧНЫЙ ПЛАН</div>
          <h1>Начнём <em>с тебя.</em></h1>
          <p>Демонстрационная анкета рассчитывает предварительный ориентир. Используй вымышленные данные: персональный подбор блюд пока не подключён.</p>
          <div className="intake-promise">
            <span><CheckIcon /> Без сложных терминов</span>
            <span><CheckIcon /> Только нужные вопросы</span>
            <span><CheckIcon /> Можно изменить ответы</span>
          </div>
          <div className="intake-aside-note">
            <span className="intake-aside-note__star">✳</span>
            <div>
              <strong>Твой ритм — твои правила</strong>
              <small>Наша задача — помочь сделать выбор понятнее, а не навязать строгие ограничения.</small>
            </div>
          </div>
        </div>

        <section className="intake-panel" aria-label="Анкета персонального питания">
          <div className="intake-panel__head">
            <div>
              <span className="intake-step-label">ШАГ 0{step + 1} / 04</span>
              <h2 ref={stepHeading} tabIndex={-1}>{step === 0 ? "Немного о тебе" : step === 1 ? "Твоя цель и активность" : step === 2 ? "Особенности питания" : "Твой предварительный ориентир"}</h2>
            </div>
            <span className="intake-step-count">{step + 1}<i>/</i>4</span>
          </div>

          <div
            className="intake-progress"
            role="progressbar"
            aria-label="Прогресс анкеты"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <span style={{ width: progress + "%" }} />
          </div>

          {step === 0 && (
            <div className="intake-step-content">
              <p className="intake-help">Эти данные нужны для приблизительной оценки ежедневной потребности в энергии.</p>
              <div className="intake-fields-grid">
                <NumberField label="Возраст" value={intake.age} onChange={(value) => update("age", value)} placeholder="Например, 28" suffix="лет" min={18} max={100} />
                <NumberField label="Рост" value={intake.height} onChange={(value) => update("height", value)} placeholder="Например, 175" suffix="см" min={120} max={230} />
                <NumberField label="Текущий вес" value={intake.weight} onChange={(value) => update("weight", value)} placeholder="Например, 78" suffix="кг" min={35} max={300} />
              </div>

              <div className="intake-field-group">
                <span className="intake-field__label">Пол для формулы расчёта</span>
                <div className="segmented-options">
                  <button type="button" className={intake.sex === "female" ? "segment-option is-active" : "segment-option"} onClick={() => update("sex", "female")} aria-pressed={intake.sex === "female"}>Женский</button>
                  <button type="button" className={intake.sex === "male" ? "segment-option is-active" : "segment-option"} onClick={() => update("sex", "male")} aria-pressed={intake.sex === "male"}>Мужской</button>
                  <button type="button" className={intake.sex === "skip" ? "segment-option is-active" : "segment-option"} onClick={() => update("sex", "skip")} aria-pressed={intake.sex === "skip"}>Не указывать</button>
                </div>
                <small className="field-note">Пол влияет на используемую формулу. Можно не указывать — тогда числовой расчёт калорий не будет показан.</small>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="intake-step-content">
              <p className="intake-help">Нет правильных или неправильных ответов. Выбери то, что ближе к твоей обычной жизни.</p>
              <div className="intake-field-group">
                <span className="intake-field__label">Как часто ты двигаешься?</span>
                <div className="choice-list">
                  {activityOptions.map((option) => (
                    <OptionCard
                      key={option.value}
                      selected={intake.activity === option.value}
                      title={option.title}
                      note={option.note}
                      onClick={() => update("activity", option.value)}
                    />
                  ))}
                </div>
              </div>

              <div className="intake-field-group intake-field-group--spaced">
                <span className="intake-field__label">Какую цель ты преследуешь?</span>
                <div className="choice-list">
                  {goalOptions.map((option) => (
                    <OptionCard
                      key={option.value}
                      selected={intake.goal === option.value}
                      title={option.title}
                      note={option.note}
                      onClick={() => update("goal", option.value)}
                    />
                  ))}
                </div>
              </div>

              {intake.goal && intake.goal !== "maintain" && (
                <div className="intake-field-group intake-field-group--spaced">
                  <span className="intake-field__label">Какой темп тебе комфортен?</span>
                  <div className="segmented-options segmented-options--two">
                    <button type="button" className={intake.pace === "gentle" ? "segment-option is-active" : "segment-option"} onClick={() => update("pace", "gentle")} aria-pressed={intake.pace === "gentle"}>Более мягкий</button>
                    <button type="button" className={intake.pace === "steady" ? "segment-option is-active" : "segment-option"} onClick={() => update("pace", "steady")} aria-pressed={intake.pace === "steady"}>Умеренный</button>
                  </div>
                  <small className="field-note">Мы не предлагаем экстремальные темпы и резкие ограничения.</small>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="intake-step-content">
              <p className="intake-help">Для демонстрации отметь пример ограничений. Автоматическая проверка блюд на аллергены пока не работает.</p>

              <div className="intake-field-group">
                <span className="intake-field__label">Есть ли продукты, на которые у тебя аллергия?</span>
                <div className="tag-options">
                  {allergyOptions.map((item) => (
                    <button
                      type="button"
                      key={item}
                      className={intake.allergies.includes(item) ? "tag-option is-selected" : "tag-option"}
                      onClick={() => toggleArray("allergies", item)}
                      aria-pressed={intake.allergies.includes(item)}
                    >
                      {intake.allergies.includes(item) && <CheckIcon />}{item}
                    </button>
                  ))}
                </div>
                <label className="intake-field intake-field--textarea">
                  <span className="intake-field__label">Другие аллергии</span>
                  <textarea value={intake.otherAllergies} onChange={(event) => update("otherAllergies", event.target.value)} placeholder="Напиши свои варианты, если не нашёл их выше" rows={2} />
                </label>
              </div>

              <div className="intake-field-group intake-field-group--spaced">
                <label className="intake-field">
                  <span className="intake-field__label">Непереносимость продуктов</span>
                  <input className="plain-input" value={intake.intolerances} onChange={(event) => update("intolerances", event.target.value)} placeholder="Например, лактоза" />
                </label>
              </div>

              <div className="intake-field-group intake-field-group--spaced">
                <span className="intake-field__label">Пищевые предпочтения</span>
                <div className="tag-options">
                  {preferenceOptions.map((item) => (
                    <button
                      type="button"
                      key={item}
                      className={intake.preferences.includes(item) ? "tag-option is-selected" : "tag-option"}
                      onClick={() => toggleArray("preferences", item)}
                      aria-pressed={intake.preferences.includes(item)}
                    >
                      {intake.preferences.includes(item) && <CheckIcon />}{item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="allergy-warning">
                <span>!</span>
                <p>Анкета не подтверждает безопасность блюда. Ресторан должен проверять состав, рецептуру и риск перекрёстного контакта на кухне.</p>
              </div>
            </div>
          )}

          {step === 3 && estimate && (
            <div className="intake-step-content">
              <div className="result-intro">
                <span className="result-spark">✳</span>
                <div>
                  <strong>Спасибо, ответы готовы.</strong>
                  <p>Это предварительная оценка для знакомства с платформой.</p>
                </div>
              </div>

              {estimate.calories ? (
                <>
                  <div className="calorie-result">
                    <span>ОРИЕНТИР НА ДЕНЬ</span>
                    <strong>{estimate.calories.toLocaleString("ru-RU")} <small>ккал</small></strong>
                    <small>Расчётная цель, а не медицинское назначение</small>
                  </div>
                  <div className="macro-results">
                    <div><span>Белки</span><strong>{estimate.protein} г</strong></div>
                    <div><span>Жиры</span><strong>{estimate.fat} г</strong></div>
                    <div><span>Углеводы</span><strong>{estimate.carbs} г</strong></div>
                  </div>
                  {estimate.maintenance && <p className="maintenance-note">Оценка поддержания веса: около {estimate.maintenance.toLocaleString("ru-RU")} ккал в день.</p>}
                </>
              ) : (
                <div className="no-estimate">
                  <strong>Пока без числовой нормы</strong>
                  <p>{estimate.explanation}</p>
                </div>
              )}

              <div className="result-summary">
                <span>ТВОИ ОТВЕТЫ</span>
                <p><strong>Цель:</strong> {intake.goal === "lose" ? "снижение веса" : intake.goal === "gain" ? "набор массы" : "поддержание веса"}</p>
                <p><strong>Активность:</strong> {activityOptions.find((option) => option.value === intake.activity)?.title}</p>
                <p><strong>Аллергии:</strong> {[...intake.allergies, intake.otherAllergies].filter(Boolean).join(", ") || "не указаны"}</p>
                <p><strong>Непереносимости:</strong> {intake.intolerances || "не указаны"}</p>
                <p><strong>Предпочтения:</strong> {intake.preferences.join(", ") || "не указаны"}</p>
              </div>

              <p className="estimate-disclaimer">{estimate.explanation} Не используй результат для лечения заболеваний, беременности, расстройств пищевого поведения или специальных лечебных диет. При таких обстоятельствах нужен индивидуальный совет квалифицированного специалиста.</p>
              <p className="local-data-note"><CheckIcon /> Ответы пока находятся только в памяти этой страницы и исчезнут после обновления или закрытия вкладки. Они не отправляются на сервер.</p>
            </div>
          )}

          {error && <p className="intake-error" role="alert">{error}</p>}

          <div className="intake-panel__footer">
            {step > 0 && step < 3 ? (
              <button type="button" className="intake-prev" onClick={previousStep}><ArrowIcon direction="left" /> Назад</button>
            ) : step === 3 ? (
              <button type="button" className="intake-prev" onClick={reset}>Заполнить заново</button>
            ) : (
              <span className="intake-secure-note">Твои ответы не сохраняются</span>
            )}

            {step < 2 && (
              <button type="button" className="intake-next" onClick={nextStep}>Продолжить <ArrowIcon /></button>
            )}
            {step === 2 && (
              <button type="button" className="intake-next" onClick={calculate}>Получить ориентир <ArrowIcon /></button>
            )}
            {step === 3 && (
              <Link className="intake-next" href="/menu">Перейти к меню <ArrowIcon /></Link>
            )}
          </div>
        </section>
      </div>

      <div className="intake-footer">
        <span>ЕмПолезно</span>
        <span>Правильное питание. Персонально для тебя.</span>
        <span>Информационный сервис · Не медицинская услуга</span>
      </div>
    </main>
  );
}
