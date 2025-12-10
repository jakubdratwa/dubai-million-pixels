# Scripts

Pomocnicze skrypty do zarządzania aplikacją.

## Dostępne skrypty

### `backup-owned-fields.js`
Tworzy backup wszystkich kupionych pól przed regeneracją bazy danych.

```bash
node scripts/backup-owned-fields.js
```

**Uwaga**: Ten skrypt wymaga połączenia z bazą danych (Prisma).

### `verify-fields.js`
Sprawdza, czy `public/data/fields.json` ma poprawną strukturę (zawiera `row` i `col`).

```bash
node scripts/verify-fields.js
```

### `find-border-fields.js`
Znajduje wszystkie pola graniczne (pola na krawędzi Dubaju) i zapisuje je do `public/data/border-fields.json`.

```bash
node scripts/find-border-fields.js
```

**Uwaga**: Ten sam algorytm jest dostępny w UI przez przycisk "Select Border Fields" w komponencie `SelectionExport`.

### `find-border-fields.ts`
Wersja TypeScript powyższego skryptu (wymaga `tsx` do uruchomienia).

## Użycie podczas regeneracji bazy

Gdy regenerujesz bazę danych, użyj w kolejności:

1. `backup-owned-fields.js` - zrób backup
2. `npm run db:seed` - zregeneruj bazę
3. `verify-fields.js` - sprawdź, czy się udało

## Uwagi

- Wszystkie skrypty wymagają Node.js
- Skrypty używające Prisma wymagają poprawnie skonfigurowanego `DATABASE_URL` w `.env`

