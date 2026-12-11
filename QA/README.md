# PDVR Gaming — Automated Live QA Testing

Zero-cost Python + Playwright QA suite that opens a **visible browser** onto your live GitHub Pages site (`https://pdvrgaming.github.io/loyaltycard/`), performs automated clicks and typing slowly so you can watch how it tests, checks mobile/tablet/desktop responsiveness, records console errors & warnings, saves screenshots, and opens `QA/reports/qa_report.html`.

## Quick Start (Watch Live in Browser)

Double-click **`QA/run_qa.bat`** (or run from PowerShell):

```powershell
QA\.venv\Scripts\python.exe QA\run_qa.py
```

### Useful Options
- Test your local files instead of GitHub Pages:
  ```powershell
  QA\.venv\Scripts\python.exe QA\run_qa.py --local
  ```
- Speed up or slow down live actions (`--slowmo` in milliseconds, default `500`):
  ```powershell
  QA\.venv\Scripts\python.exe QA\run_qa.py --slowmo 250
  ```
- Run silently in the background (no visible window):
  ```powershell
  QA\.venv\Scripts\python.exe QA\run_qa.py --headless
  ```
