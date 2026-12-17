# Severin – 2. semester eksamen, gruppe 4

Redesign af hjemmesiden for Severin, café og pizzarestaurant på Nybrogade 30, København K.
Multimediedesign, EK, 2. semester (E26).

**Live:** https://severin-eksamen-gruppe4.netlify.app (noindex – forslag, ikke lanceret)

## Sider

| Rute | Indhold |
|---|---|
| `/` | Forside med stemningsbilleder, dagens tilbud og vej til selskaber |
| `/menu` | Menukort hentet fra Supabase, med filter (fx brunch, pizza, favoritter) |
| `/book` | Forespørgsel på bord for 6+ personer, tider hentet fra Supabase |
| `/thanks` | Bekræftelse efter forespørgsel |
| `/private-events` | Selskaber i Stuen |

## Teknik

- [Astro](https://astro.build) med komponenter (`Header`, `Footer`, `MenuItem`, `MenuFilter` m.fl.) og et fælles `Layout`
- [Supabase](https://supabase.com): tabellerne `menu_items` og `booking_time` hentes med `fetch` mod REST-API'et, når siden bygges. Billeder ligger i Supabase Storage
- Farver, typografi og afstande som CSS-variabler i `src/styles/global.css`
- Hostet på Netlify

## Kom i gang

```sh
npm install
cp .env.example .env
npm run dev
```

`.env` skal indeholde `PUBLIC_SUPABASE_URL` og `PUBLIC_SUPABASE_KEY`. De samme to variabler skal sættes under Environment variables på Netlify.

## Gruppe

Frederikke (forside), Lachlan (menukort, header, footer, globale styles), Denis (selskaber), Jacob (booking).
