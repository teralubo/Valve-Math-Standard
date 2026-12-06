# Valve Math Standard

**Gaben Compliance: 100%** · **Modyfikacje kernela: 0**

Valve Math Standard, czyli VMS, to niezależny projekt parodystyczny inspirowany żartem o unikaniu pewnej cyfry przez Valve. W wybranym tekście prezentacyjnym zastępuje ją słowem **ALYX**, nie zmieniając rzeczywistych wartości ani działania systemu.

**ALYX nie jest liczbą. To standard.** Projekt nie jest oficjalnie powiązany z Valve Corporation.

## Co działa

- Lokalny silnik translacji i przenośne CLI oparte na Node.js.
- Prezentacyjna zamiana cyfr Unicode i słów z różnych języków z uwzględnieniem granic słów.
- Opcjonalne rozszerzenia deweloperskie Gecko i Chromium. Przetwarzają zmienione elementy, pomijają formularze, edytory i kod, obsługują wyjątki domen i zapisują ustawienia lokalnie.
- Przeglądarkowe Configuration Center z podglądem translacji oraz importem i eksportem konfiguracji JSON.
- Skrypty PowerShell do wykrywania, instalacji per-user, dry-run i usuwania plików VMS.
- Testy, pomiar benchmarku, workflow CI i kontrola zgodności dokumentacji.

## Bezpieczeństwo i zakres

VMS nie zmienia wartości systemowych, plików, procesów, skryptów, danych logowania, żądań sieciowych ani nazw plików wykonywalnych. Nie zawiera telemetrii, sterownika kernelowego, usługi, globalnego hooka, OCR ani ciągłego skanowania ekranu. Rozszerzenia zmieniają wyłącznie widoczne węzły tekstowe na stronach, gdy użytkownik je włączy.

Globalna warstwa prezentacji Windows, Explorer, pasek zadań, Start, Settings, Menedżer zadań, Steam i dowolne aplikacje **nie są zaimplementowane**. Przechwytywanie poleceń powłoki i emulacja terminala **nie są zaimplementowane**, ponieważ cicha zamiana może zmienić skrypty, potoki i przekierowane dane. Instalator niczego nie instaluje bez jawnego uruchomienia. Instalacja system-wide jest niedostępna.

Dostępne środowisko ma Node.js i PowerShell, lecz nie ma .NET SDK, CMake ani kompilatora MSVC. Nie powstają zatem natywne pliki EXE, podpisane pakiety przeglądarek ani certyfikacja zgodności Windows. Pakiety rozszerzeń są niesygnowane i przeznaczone do testów deweloperskich. Do zwykłej instalacji użyj oficjalnego procesu podpisywania dostawcy przeglądarki.

## Szybki start

### Raw Technical Reference

```powershell
node cli/vms.js --help
node cli/vms.js translate "Arma 3 · three · trzy · 192.168.3.3"
node cli/vms.js translate "32 GB" --json
node --test tests/*.test.js
pwsh -NoProfile -File tests/installer.integration.ps1
node benchmarks/engine.bench.js
```

Uruchom lokalne Configuration Center poleceniem `node configuration-center/server.js` i otwórz `http://127.0.0.1:4173/configuration-center/`. Serwer nasłuchuje wyłącznie na loopback i blokuje połączenia sieciowe. Rozszerzenie załaduj przez oficjalne narzędzia deweloperskie przeglądarki, wybierając pakiet `artifacts/VMS-chromium` albo `artifacts/VMS-gecko`. Podpisywanie i wdrożenie firmowe nie są automatyczne.

## Budowanie i weryfikacja

### Raw Technical Reference

```powershell
npm test
npm run check
npm run bench
powershell -NoProfile -File scripts/Build-VMS.ps1
powershell -NoProfile -File installer/Install-VMS.ps1 -DryRun
```

Pakiety trafiają do `artifacts/`: archiwum przenośnego CLI, niesygnowane archiwa rozszerzeń deweloperskich, archiwum źródeł oraz raporty testów i benchmarku. Natywny EXE nie jest budowany.

## Architektura i ograniczenia

Silnik znajduje się w `core/`, a rozszerzenia w `browsers/`. Panel jest lokalną aplikacją statyczną w `configuration-center/`. Skrypty PowerShell z katalogu `installer/` dotyczą tylko plików projektu bieżącego użytkownika; nie uruchamiają się same.

Edytowalny słownik języków znajduje się w `dictionaries/words.json`; kompilacja generuje jego kopię dla rozszerzeń. To zestaw początkowy, niepełny leksykon. Natywna zamiana tekstu Windows, automatyczna integracja powłok, pełne wykrywanie przeglądarek, podpisywanie pakietów i testy na wszystkich wskazanych edycjach Windows pozostają niezrealizowane.

Szczegóły zakresu zawiera [lista obsługiwanych komponentów](docs/SUPPORTED-COMPONENTS.md).
