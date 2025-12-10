# Instrukcje naprawy problemu z polami granicznymi

## Problem
Zaznaczyłeś 394 pola tworzące kontur Dubaju, ale dostajesz błąd "niektóre pola nie istnieją". 

**Przyczyna**: `fields.json` zawiera pola, które nie istnieją w bazie danych (były wygenerowane jako prosta siatka 100x100, ale baza ma tylko pola wewnątrz granic Dubaju).

## Rozwiązanie - KROK PO KROKU

### Krok 1: Zapisz swój wybór (WAŻNE!)

1. Odśwież stronę aplikacji
2. Po lewej stronie zobaczysz nowy panel "Selection Tools"
3. Kliknij przycisk **"Select Border Fields"** - automatycznie zaznaczy wszystkie pola graniczne
4. Kliknij **"Export ... fields"** - zapisze wybór do pliku JSON i skopiuje do schowka
5. Zachowaj ten plik w bezpiecznym miejscu!

### Krok 2: Sprawdź, czy są kupione pola (opcjonalnie, ale ważne!)

Jeśli ktoś już kupił jakieś pola, zrób backup:

```bash
cd /Users/jakubdratwa/Projects/Puzzle

# Sprawdź i zrób backup (jeśli są kupione pola)
node scripts/backup-owned-fields.js
```

Jeśli nie ma kupionych pól, możesz pominąć ten krok.

### Krok 3: Zregeneruj bazę danych

Teraz naprawiłem skrypty, żeby prawidłowo generowały pola z informacją o `row/col`. Musisz zregenerować bazę:

```bash
cd /Users/jakubdratwa/Projects/Puzzle

# Zregeneruj bazę danych
npm run db:seed
# LUB
npx prisma db seed
```

To wykona skrypt `prisma/seed.ts`, który:
- Wygeneruje pola TYLKO wewnątrz granic Dubaju (z informacją row/col)
- Zapisze je do bazy danych
- Zapisze również do `public/data/fields.json`

### Krok 4: Zweryfikuj, że wszystko się udało (opcjonalnie)

```bash
node scripts/verify-fields.js
```

Powinno pokazać, że wszystkie pola mają `row` i `col`.

### Krok 5: Przywróć swój wybór

Po regeneracji bazy:

1. Odśwież aplikację
2. W panelu "Selection Tools" wklej wyeksportowany JSON do textarea
3. Kliknij "Import selection"
4. Gotowe! Twoje 394 pola (lub podobna liczba) będą zaznaczone

### Krok 6: Kup pola

Teraz możesz spokojnie kliknąć "Kup teraz" - wszystkie zaznaczone pola istnieją w bazie!

## Co zostało naprawione?

1. **`lib/map-utils.ts`** - Dodano `row` i `col` do `GridCell`
2. **`prisma/seed.ts`** - Zapisuje `row` i `col` do JSON
3. **`components/SelectionExport.tsx`** - Nowy komponent z przyciskiem do automatycznego zaznaczania pól granicznych
4. **`components/DubaiMap.tsx`** - Dodano SelectionExport

## Notatki

- Liczba pól granicznych będzie prawdopodobnie inna niż 394, bo będzie oparta na RZECZYWISTYCH granicach Dubaju, a nie na prostej siatce 100x100
- Po regeneracji bazy WSZYSTKIE istniejące kupione pola zostaną USUNIĘTE (dlatego ważny jest backup jeśli coś było kupione)
- Jeśli masz już kupione pola i nie chcesz ich stracić, daj mi znać - stworzymy skrypt migracji

## Dlaczego to się stało?

Pierwotna wersja generowała:
- **fields.json**: Prosta siatka 100x100 = 10,000 pól (ID 1-10000), każde z `row/col`
- **Baza danych**: Tylko pola WEWNĄTRZ granic Dubaju (~6000-8000 pól), ale z tymi samymi ID

Problem: Gdy klikałeś na pole na brzegu mapy (np. row=5, col=95), kod znajdował pole o tym row/col w `fields.json` (np. ID 595), ale to pole nie istniało w bazie danych, bo było poza granicami Dubaju.

Po naprawie:
- Zarówno **fields.json** jak i **baza danych** będą zawierać DOKŁADNIE te same pola (tylko wewnątrz Dubaju)
- Każde pole ma przypisane row/col z oryginalnej siatki 100x100
- Kliknięcie zawsze znajduje pole, które istnieje w bazie

## Co dalej?

Po wykonaniu powyższych kroków wszystko powinno działać poprawnie!

