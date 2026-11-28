import type { Metadata } from "next";
import AccountLogin from "./AccountLogin";

export const metadata: Metadata = {
  title: "Вход и регистрация — ЕмПолезно",
  description: "Вход и регистрация в личном кабинете по номеру телефона или электронной почте."
};

export default function LoginPage() {
  return <AccountLogin />;
}
