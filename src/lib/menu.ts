// Henter menuen fra Supabase.
// Det sker når siden bygges, ikke når man besøger den. Astro henter data
// én gang og laver det om til almindelig HTML, så browseren snakker aldrig
// med Supabase. Ulempen er at hvergang menuen ændres skal siden bygges igen

const SUPABASE_URL = import.meta.env.PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.PUBLIC_SUPABASE_KEY;

// Sådan ser én række i menu_items tabellen ud
export interface MenuRow {
  id: number;
  category: string;
  name: string;
  name_en: string | null;
  description: string | null;
  description_en: string | null;
  price: number;
  price_bottle: number | null;
  is_favorite: boolean;
  sort_order: number;
  menu_items_category: string[] | null; // tags til filteret, fx ["morgen", "drinks"]
}

// Det som <MenuItem> skal bruge for at vise en ret
export interface Item {
  name: string;
  price: string;
  description?: string;
  favorite: boolean;
  tags: string[];
}

// Hvid/rød/rose står ikke i beskrivelsen i databasen, så vi tager den fra kategorien
const WINE_TYPE: Record<string, string> = {
  white_wine: "Hvid",
  red_wine: "Rød",
  rose: "Rosé",
};

export async function getMenu(): Promise<MenuRow[]> {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error("Missing PUBLIC_SUPABASE_URL or PUBLIC_SUPABASE_KEY. Copy .env.example to .env");
  }

  // Supabase laver automatisk en URL til hver tabel, så vi kan bare bruge
  // fetch. Vi behøver ikke installere supabase-js
  const res = await fetch(`${SUPABASE_URL}/rest/v1/menu_items?select=*&order=sort_order`, {
    headers: { apikey: SUPABASE_KEY },
  });

  // Hellere at buildet fejler end at vi lægger en tom menu online;)
  if (!res.ok) {
    throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  }

  return res.json();
}

// Laver en række fra databasen om til det vi viser. Vi bruger de danske kolonner,
// _en kolonnerne ligger stadig i databasen hvis vi laver en engelsk version senere
export function toItem(row: MenuRow): Item {
  const description = row.description ?? undefined;
  const wineType = WINE_TYPE[row.category];

  return {
    name: row.name,
    price: row.price_bottle ? `${row.price} / ${row.price_bottle}` : String(row.price),
    description: wineType ? [wineType, description].filter(Boolean).join(" · ") : description,
    favorite: row.is_favorite,
    tags: filterTags(row),
  };
}

// Tags som filteret leder efter. "favorite" kommer fra is_favorite kolonnen
// og ikke fra tag listen, så en ret kun kan være favorit ét sted
function filterTags(row: MenuRow): string[] {
  const tags = (row.menu_items_category ?? []).filter((tag) => tag !== "favorite");
  if (row.is_favorite) tags.push("favorite");
  return tags;
}

// Alle retter i de kategorier man giver den. De er allerede sorteret efter sort_order
export function itemsIn(rows: MenuRow[], categories: string[]): Item[] {
  return rows.filter((row) => categories.includes(row.category)).map(toItem);
}
