import type { Metadata } from "next";
import IntakeForm from "./IntakeForm";

export const metadata: Metadata = {
  title: "Анкета питания — ЕмПолезно",
  description: "Расскажи о своих целях и предпочтениях, чтобы получить предварительный ориентир питания."
};

export default function StartPage() {
  return <IntakeForm />;
}
