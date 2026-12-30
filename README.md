# IB Score Calculator & Diploma Requirements Checker

A clean, zero-dependency IB Diploma score calculator web app and Python library/CLI featuring an **interactive EE × TOK A–E matrix**, live checks for **all 9 IB Diploma awarding conditions**, and approximate **HKU / CUHK / HKUST, UK, and US** target bands.

- **Live App (EN):** https://www.yanmai.us/en/ib-score-calculator
- **Live App (繁體):** https://www.yanmai.us/zh-hk/ib-score-calculator
- **Live App (简体):** https://www.yanmai.us/ib-score-calculator

## Features

- **6 subjects (3 HL + 3 SL or 4 HL + 2 SL):** Optional subject names and bilingual diploma pathway tracker
- **Interactive EE × TOK matrix:** Click any cell in the 5×5 A–E matrix to set core bonus points (0–3) or simulate an `E` failing condition
- **Live 9-condition breakdown:** Clear green/red pass-fail display with exact metrics
- **Approximate university reference bands:** HKU / CUHK / HKUST, UK (Oxbridge & Russell Group), and US selective universities (planning reference only)
- **Bilingual UI:** Instant **EN / 繁體中文** toggle
- **Zero dependencies & offline-ready:** Works on GitHub Pages and directly via `file://`

## The 9 IB Diploma Awarding Conditions

1. **Total ≥ 24 points** (6 subjects + EE/TOK core bonus)
2. **CAS completed**
3. **No grade `E`** in EE or TOK
4. **No grade `1`** in any subject (HL or SL)
5. **At most two grade `2`s** (HL or SL combined)
6. **At most three grades `≤ 3`** (1, 2, or 3 combined)
7. **HL minimum ≥ 12 points** (for 4 HL subjects, the **highest 3 HL grades** count per IB General Regulations)
8. **SL minimum met** (`≥ 9` for 3 SL, or **`≥ 5` for 2 SL** per IB General Regulations)
9. **No academic misconduct penalty** from the Final Award Committee

*(Receiving an `N` grade in any contributing subject, EE, or TOK also prevents the diploma from being awarded.)*

## CLI & Unit Tests

`ib_calculator.py` uses only the Python 3 standard library.

```bash
# Calculate a score from the command line
python3 ib_calculator.py --hl 6,6,5 --sl 6,5,5 --ee A --tok B

# Output JSON
python3 ib_calculator.py --hl 6,5,4,4 --sl 3,2 --ee C --tok C --json

# Run unit tests
python3 -m unittest -v
```

## Disclaimer

Results are estimates only and not official IB results. University target bands are **approximate public admissions reference ranges** — always check official entry requirements and required HL subjects on each university's website for your entry year.

---

# IB 分數計算器與文憑通過條件檢查

零依賴、可離線使用的 IB 文憑分數計算器與 Python CLI，提供**互動式 EE × TOK 矩陣**、**全部 9 項 IB 文憑通過條件即時檢查**，以及 **HKU / CUHK / HKUST、英國、美國** 大致目標分數參考區間。

- **線上使用（繁體）：** https://www.yanmai.us/zh-hk/ib-score-calculator
- **简体中文版：** https://www.yanmai.us/ib-score-calculator
- **English:** https://www.yanmai.us/en/ib-score-calculator

## 主要功能

- 支援 **3 HL + 3 SL** 與 **4 HL + 2 SL**（依 IB 官方規定：4 HL 取最高 3 門 ≥ 12 分，2 SL ≥ 5 分）
- 互動式 **EE × TOK A–E 矩陣**（直接點擊格子或使用下拉選單）
- 即時顯示 **9 項文憑頒發條件**（綠色達標 / 紅色未達標 + 數值）
- 提供 **EN / 繁體中文** 一鍵切換與雙語文憑路徑提示
- 內附 **HKU / CUHK / HKUST、英國、美國** 大致規劃參考分數帶（請以大學官網當年公布為準）

Community open-source tool maintained by [Yanmai Education](https://www.yanmai.us/en/ib-score-calculator). Licensed under the MIT License. *(Static offline mirror: `index.html` runs directly via `file://` or on `yanmai-education.github.io/ib-score-calculator/`.)*
