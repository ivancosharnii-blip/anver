import type { Metadata } from "next";
import CatalogPage from "@/components/CatalogPage";
import { getSeoText } from "@/lib/i18n";
import { SATEEN_PRINT_STOREPART } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const [title, description] = await Promise.all([
    getSeoText("seo.sateenPrint"),
    getSeoText("seo.sateenPrintDescr"),
  ]);
  return { title, description };
}

export default function SateenPrintPage() {
  return (
    <CatalogPage
      storepart={SATEEN_PRINT_STOREPART}
      titleKey="page.sateenPrint"
      crumbKey="page.sateenPrint"
      descrKey="page.sateenPrintDescr"
      showRating
    />
  );
}
