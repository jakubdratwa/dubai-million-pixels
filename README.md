# Dubai Million Pixels

Interaktywna mapa Dubaju podzielona na ~5,000 pól do zakupu. Każdy użytkownik może kupić dowolną liczbę pól za $100 za pole i personalizować je dodając nazwę, link, opis oraz obrazek.

## 🚀 Funkcjonalności

- ✅ Interaktywna mapa Dubaju z Canvas rendering
- ✅ ~5,000 pól proporcjonalnie rozłożonych w granicach miasta (100x100 grid)
- ✅ System rejestracji i logowania użytkowników
- ✅ Zakup pól po $100/pole (symulacja płatności, gotowe pod Stripe)
- ✅ Personalizacja pól:
  - Własna nazwa
  - Link do strony internetowej
  - Opis (max 100 znaków)
  - Obrazek tła (JPG, PNG, WebP, max 5MB)
- ✅ Panel zarządzania zakupionymi polami
- ✅ Sidebar z gratulacjami dla właścicieli
- ✅ Wyświetlanie informacji o polach innych użytkowników

## 🛠️ Stack Technologiczny

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Styling**: Tailwind CSS, Radix UI
- **Mapa**: Leaflet.js, React-Leaflet
- **Geospatial**: Turf.js
- **Backend**: Next.js API Routes
- **Baza danych**: PostgreSQL z Prisma ORM
- **Autentykacja**: NextAuth.js v5
- **Walidacja**: Zod

## 📦 Instalacja

### Wymagania

- Node.js 18+ i npm/yarn/pnpm
- PostgreSQL 14+

### Kroki instalacji

1. **Sklonuj repozytorium (lub już jesteś w katalogu projektu)**

2. **Zainstaluj zależności**

```bash
npm install
# lub
yarn install
# lub
pnpm install
```

3. **Skonfiguruj bazę danych**

Utwórz plik `.env` w katalogu głównym projektu:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/dubai_pixels"

# NextAuth
NEXTAUTH_SECRET="your-secret-key-here-change-in-production"
NEXTAUTH_URL="http://localhost:3000"
```

4. **Uruchom migracje bazy danych**

```bash
npx prisma db push
```

5. **Wygeneruj dane geograficzne (seed)**

Ten krok wygeneruje ~1 milion pól na mapie Dubaju. Może zająć kilka minut.

```bash
npm run db:seed
```

6. **Uruchom serwer deweloperski**

```bash
npm run dev
```

Aplikacja będzie dostępna pod adresem [http://localhost:3000](http://localhost:3000)

## 📖 Jak używać

### Dla użytkowników

1. **Rejestracja**: Kliknij "Zarejestruj się" i utwórz konto
2. **Przeglądanie mapy**: Użyj scroll/zoom do nawigacji po mapie Dubaju
3. **Wybieranie pól**: Kliknij na szare (wolne) pola aby je wybrać
4. **Zakup**: Kliknij "Kup teraz" i przejdź przez symulację płatności
5. **Personalizacja**: Przejdź do Dashboard aby edytować swoje pola
6. **Przeglądanie**: Kliknij na kolorowe pola aby zobaczyć informacje innych właścicieli

### Kolory pól na mapie

- **Szary**: Wolne pole (dostępne do zakupu)
- **Niebieski**: Pole wybrane przez Ciebie (przed zakupem)
- **Pomarańczowy**: Zajęte pole (bez obrazka)
- **Zielony**: Zajęte pole z obrazkiem

## 🗂️ Struktura projektu

```
├── app/
│   ├── api/              # API routes (auth, fields, purchase)
│   ├── dashboard/        # Panel zarządzania polami
│   ├── login/            # Strona logowania
│   ├── register/         # Strona rejestracji
│   ├── layout.tsx        # Root layout z navbar
│   ├── page.tsx          # Strona główna z mapą
│   └── globals.css       # Style globalne
├── components/
│   ├── ui/               # Komponenty UI (button, input, dialog)
│   ├── DubaiMap.tsx      # Główny komponent mapy
│   ├── PaymentModal.tsx  # Modal płatności
│   ├── FieldEditor.tsx   # Edytor pola
│   ├── FieldInfoModal.tsx # Modal z info o polu
│   ├── WelcomeSidebar.tsx # Sidebar powitalny
│   ├── Navbar.tsx        # Nawigacja
│   └── AuthProvider.tsx  # Provider autentykacji
├── lib/
│   ├── auth.ts           # Konfiguracja NextAuth
│   ├── db.ts             # Prisma client
│   ├── map-utils.ts      # Narzędzia do generowania siatki
│   └── utils.ts          # Pomocnicze funkcje
├── prisma/
│   ├── schema.prisma     # Schema bazy danych
│   └── seed.ts           # Skrypt seedowania
├── public/
│   └── data/
│       └── dubai-boundary.geojson  # Granice Dubaju
└── types/
    ├── index.ts          # Typy TypeScript
    └── next-auth.d.ts    # Typy NextAuth
```

## 🔧 Konfiguracja produkcyjna

### Integracja Stripe

Obecnie system używa symulacji płatności. Aby zintegrować rzeczywiste płatności:

1. Zainstaluj Stripe SDK:
```bash
npm install stripe @stripe/stripe-js
```

2. Dodaj klucze API do `.env`:
```env
STRIPE_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
```

3. Zaktualizuj endpoint `/api/purchase/route.ts` aby używał Stripe
4. Zaktualizuj `PaymentModal.tsx` aby używał Stripe Elements

### Optymalizacja

- Rozważ dodanie cachingu dla listy pól
- Implementuj lazy loading / virtualizację dla dużej liczby pól
- Użyj CDN dla obrazków (np. Cloudinary, AWS S3)
- Włącz kompresję obrazków
- Dodaj indeksy w bazie danych dla często używanych zapytań

## 🐛 Troubleshooting

### Problem z Leaflet CSS

Jeśli mapa nie wyświetla się poprawnie, upewnij się że `leaflet/dist/leaflet.css` jest importowany w `DubaiMap.tsx`.

### Problem z bazą danych

```bash
# Reset bazy danych
npx prisma db push --force-reset

# Ponowne seedowanie
npm run db:seed
```

### Problem z TypeScript

```bash
# Regeneruj Prisma Client
npx prisma generate
```

## 📝 Licencja

Ten projekt jest utworzony jako demo/proof of concept.

## 🤝 Contributing

Pull requesty są mile widziane! Dla większych zmian, otwórz najpierw issue aby przedyskutować propozycje.

## 📧 Kontakt

W razie pytań lub problemów, utwórz issue w repozytorium.

