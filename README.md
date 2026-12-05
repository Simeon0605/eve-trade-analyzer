# EVE Trade Analyzer

Lokales EVE-Online-Trading-Tool: Preischarts, Orderbücher, Hub-Arbitrage, Station-Trading-Scanner und KI-Empfehlungen (DeepSeek via NVIDIA NIM).

## Start

```
start.bat
```
(oder `python server.py`, dann http://localhost:8787 öffnen)

## KI aktivieren

1. Auf https://build.nvidia.com registrieren und API-Key erstellen (`nvapi-...`)
2. ⚙️ Einstellungen → Key einfügen → Speichern
3. Tab KI-Berater → „Modelle laden" → DeepSeek-Modell wählen

Anforderungen: Python 3 (nur Standardbibliothek), Internetzugang.
