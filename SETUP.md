# Szybki start - Dubai Million Pixels

## Wymagania wstępne

1. **Node.js 18+** - sprawdź wersję: `node --version`
2. **PostgreSQL 14+** - sprawdź czy działa: `psql --version`
3. **npm, yarn lub pnpm** - menedżer pakietów

## Instalacja krok po kroku

### 1. Zainstaluj zależności

```bash
npm install
```

### 2. Skonfiguruj bazę danych PostgreSQL

Utwórz nową bazę danych w PostgreSQL:

```bash
# Zaloguj się do PostgreSQL
psql postgres

# Utwórz bazę danych
CREATE DATABASE dubai_pixels;

# Utwórz użytkownika (opcjonalnie)
CREATE USER dubai_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE dubai_pixels TO dubai_user;

# Wyjdź
\q
```

### 3. Utwórz plik `.env`

Skopiuj `.env.example` do `.env` i wypełnij wartości:

```bash
cp .env.example .env
```

Edytuj `.env`:

```env
DATABASE_URL="postgresql://dubai_user:your_password@localhost:5432/dubai_pixels"
NEXTAUTH_SECRET="wygeneruj-losowy-sekret-tutaj"
NEXTAUTH_URL="http://localhost:3000"
```

Możesz wygenerować `NEXTAUTH_SECRET` używając:
```bash
openssl rand -base64 32
```

### 4. Zainicjalizuj bazę danych

```bash
# Push schema do bazy danych
npx prisma db push

# Wygeneruj Prisma Client
npx prisma generate
```

### 5. Wypełnij bazę danymi (seed)

⚠️ **UWAGA**: Ten krok może zająć 5-10 minut, ponieważ generuje setki tysięcy pól!

```bash
npm run db:seed
```

Powinien wyświetlić się postęp:
```
🌱 Starting database seed...
📍 Loaded Dubai boundary data
🗺️  Generating field grid...
✅ Generated XXXXX fields within Dubai boundaries
...
```

### 6. Uruchom serwer deweloperski

```bash
npm run dev
```

Aplikacja będzie dostępna pod: **http://localhost:3000**

## Pierwsze kroki w aplikacji

### 1. Zarejestruj konto
- Przejdź na http://localhost:3000
- Kliknij "Zarejestruj się"
- Wprowadź email i hasło (min. 6 znaków)

### 2. Zaloguj się
- Użyj swoich danych logowania

### 3. Wybierz pola na mapie
- Kliknij na szare (wolne) pola aby je wybrać
- Możesz wybrać wiele pól naraz
- Wybrane pola będą podświetlone na niebiesko

### 4. Kup pola
- Kliknij "Kup teraz" w dolnym panelu
- Potwierdź zakup (symulacja płatności)
- Po 2 sekundach otrzymasz potwierdzenie

### 5. Personalizuj swoje pola
- Kliknij "Dashboard" w górnym menu
- Wybierz pole z listy
- Dodaj nazwę, opis, link i obrazek
- Kliknij "Zapisz zmiany"

## Przydatne komendy

```bash
# Uruchom w trybie deweloperskim
npm run dev

# Zbuduj dla produkcji
npm run build

# Uruchom w trybie produkcyjnym
npm start

# Sprawdź linting
npm run lint

# Otwórz Prisma Studio (GUI dla bazy danych)
npx prisma studio

# Reset bazy danych (usuwa wszystkie dane!)
npx prisma db push --force-reset
npm run db:seed
```

## Troubleshooting

### Błąd połączenia z bazą danych

```
Error: Can't reach database server at localhost:5432
```

**Rozwiązanie**: Upewnij się, że PostgreSQL działa:
```bash
# macOS
brew services start postgresql

# Linux
sudo systemctl start postgresql

# Windows
# Uruchom PostgreSQL z Services
```

### Błąd przy seedowaniu

```
Error: ECONNREFUSED
```

**Rozwiązanie**: Sprawdź czy `DATABASE_URL` w `.env` jest poprawny

### Mapa się nie ładuje

**Rozwiązanie**: 
1. Sprawdź konsolę przeglądarki (F12)
2. Upewnij się, że Leaflet CSS jest załadowany
3. Wyczyść cache przeglądarki (Ctrl+Shift+Delete)

### Błędy TypeScript

```bash
# Regeneruj typy Prisma
npx prisma generate

# Restart TypeScript server w VSCode
# Ctrl+Shift+P -> "TypeScript: Restart TS Server"
```

## Struktura projektu - najważniejsze pliki

```
📦 Puzzle/
├── 📁 app/
│   ├── 📁 api/              # Backend endpoints
│   │   ├── auth/            # Autentykacja
│   │   ├── fields/          # Zarządzanie polami
│   │   └── purchase/        # Zakupy
│   ├── login/page.tsx       # Strona logowania
│   ├── register/page.tsx    # Strona rejestracji
│   ├── dashboard/page.tsx   # Panel użytkownika
│   └── page.tsx             # Strona główna
├── 📁 components/           # Komponenty React
├── 📁 prisma/              
│   ├── schema.prisma        # Schema bazy danych
│   └── seed.ts              # Skrypt seedowania
├── 📁 public/
│   └── data/
│       └── dubai-boundary.geojson  # Granice Dubaju
└── .env                     # Konfiguracja (utwórz z .env.example)
```

## Potrzebujesz pomocy?

1. Sprawdź README.md dla pełnej dokumentacji
2. Przejrzyj kod w plikach - zawiera komentarze
3. Sprawdź logi w konsoli: `npm run dev` i konsola przeglądarki

## Co dalej?

Po uruchomieniu projektu możesz:
- 🎨 Dostosować kolory w `tailwind.config.ts`
- 🗺️ Zmienić dane geograficzne w `public/data/dubai-boundary.geojson`
- 💳 Zintegrować Stripe dla prawdziwych płatności
- 🖼️ Dodać optymalizację obrazków (Cloudinary, S3)
- 📊 Dodać analytics i statystyki

Powodzenia! 🚀

