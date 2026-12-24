import type { Metadata } from "next";
import CheckoutPage from "@/components/CheckoutPage";

export const metadata: Metadata = {
  title: "Оформление заказа",
  robots: { index: false },
};

export default function Checkout() {
  return <CheckoutPage />;
}
