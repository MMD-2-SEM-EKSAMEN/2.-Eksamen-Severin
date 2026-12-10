// Menu data from Supabase.
// Runs at BUILD time: Astro fetches once, writes static HTML, and the
// visitor's browser never talks to Supabase. A menu change = a redeploy.

const SUPABASE_URL = import.meta.env.PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.PUBLIC_SUPABASE_KEY;

// One row in the menu_items table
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
  menu_items_category: string[] | null; // filter tags, e.g. ["morning", "drinks"]
}

// What <MenuItem> needs
export interface Item {
  name: string;
  price: string;
  description?: string;
  favorite: boolean;
  tags: string[];
}

// Wine type comes from the category, not the description
const WINE_TYPE: Record<string, string> = {
  white_wine: "White",
  red_wine: "Red",
  rose: "Rosé",
};

export async function getMenu(): Promise<MenuRow[]> {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error("Missing PUBLIC_SUPABASE_URL or PUBLIC_SUPABASE_KEY. Copy .env.example to .env");
  }

  // Supabase exposes every table as a REST endpoint, so plain fetch is
  // enough. No extra package needed.
  const res = await fetch(`${SUPABASE_URL}/rest/v1/menu_items?select=*&order=sort_order`, {
    headers: { apikey: SUPABASE_KEY },
  });

  // Fail the build instead of shipping an empty menu
  if (!res.ok) {
    throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  }

  return res.json();
}

// Turn a database row into display data (English, Danish as fallback)
export function toItem(row: MenuRow): Item {
  const description = row.description_en ?? row.description ?? undefined;
  const wineType = WINE_TYPE[row.category];

  return {
    name: row.name_en ?? row.name,
    price: row.price_bottle ? `${row.price} / ${row.price_bottle}` : String(row.price),
    description: wineType ? [wineType, description].filter(Boolean).join(" · ") : description,
    favorite: row.is_favorite,
    tags: filterTags(row),
  };
}

// Tags the filter buttons match against. "favorite" comes from is_favorite
// (the yes/no column), not from the tag list, so there is one source of truth.
function filterTags(row: MenuRow): string[] {
  const tags = (row.menu_items_category ?? []).filter((tag) => tag !== "favorite");
  if (row.is_favorite) tags.push("favorite");
  return tags;
}

// All items in one or more categories, already sorted by sort_order
export function itemsIn(rows: MenuRow[], categories: string[]): Item[] {
  return rows.filter((row) => categories.includes(row.category)).map(toItem);
}
