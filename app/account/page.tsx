import type { Metadata } from "next";
import AccountDashboard from "./AccountDashboard";

export const metadata: Metadata = {
  title: "Личный кабинет — ЕмПолезно",
  description: "Демонстрация личного кабинета: рацион, прогресс, профиль и история заказов."
};

export default function AccountPage() {
  return <AccountDashboard />;
}
