/* Zero-dependency IB Score Calculator (EN / 繁體中文). */
(function () {
  "use strict";

  const MATRIX = {
    A: { A: 3, B: 3, C: 2, D: 2, E: null },
    B: { A: 3, B: 2, C: 2, D: 1, E: null },
    C: { A: 2, B: 2, C: 1, D: 0, E: null },
    D: { A: 2, B: 1, C: 0, D: 0, E: null },
    E: { A: null, B: null, C: null, D: null, E: null },
  };
  const GRADES = ["A", "B", "C", "D", "E"];

  const I18N = {
    en: {
      brandTitle: "IB Score Calculator",
      brandSub: "EE×TOK Matrix · 9 Diploma Rules",
      eyebrow: "Open-Source IBDP Tool · Zero Dependencies",
      heroTitle: 'IB Diploma <span class="accent">Score Calculator</span>',
      heroLead: "Calculate your total out of 45, interact with the official EE × TOK matrix, verify all 9 IB Diploma awarding conditions live, and compare approximate target bands for HK, UK, and US universities.",
      subjectsTitle: "Six Subjects",
      subjectsDesc: "Supports 3 HL + 3 SL or 4 HL + 2 SL. Subject names are optional and stay in your browser.",
      preset3hl: "3 HL + 3 SL",
      preset4hl: "4 HL + 2 SL",
      thSlot: "#",
      thSubject: "Subject Name (optional)",
      thLevel: "Level",
      thGrade: "Grade",
      subjectPlaceholder: (i) => ["e.g. Math AA", "e.g. Physics", "e.g. Economics", "e.g. English A", "e.g. Chinese B", "e.g. Chemistry"][i],
      bilingualLabel: "Bilingual Diploma pathway",
      bilingualHint: "Two Language A courses, or Group 3/4 taught in a language other than your Language A.",
      coreTitle: "Core: EE × TOK Matrix & CAS",
      coreDesc: "Click any cell in the matrix or use the selectors below. An E in either EE or TOK is a failing condition.",
      eeLabel: "Extended Essay (EE)",
      tokLabel: "Theory of Knowledge (TOK)",
      casLabel: "CAS requirements completed",
      casHint: "Creativity, Activity, Service portfolio signed off by your coordinator.",
      conductLabel: "No academic misconduct penalty",
      conductHint: "Uncheck to simulate a Final Award Committee penalty.",
      totalScoreLabel: "Estimated IB Total",
      statSubjects: "Subjects",
      statCore: "EE + TOK",
      statHL: "HL Top 3",
      statSL: "SL Sum",
      bilingualBadge: "Bilingual Diploma pathway checked — confirm Language A / Group 3–4 rules with your IB coordinator.",
      hlWarning: "Diploma requires exactly 3 or 4 HL subjects. Please adjust your subject levels.",
      passLabel: "PASS",
      failLabel: "NOT MET",
      verdictPass: "All 9 IB Diploma awarding conditions are currently met.",
      verdictFail: (n) => `${n} condition${n === 1 ? "" : "s"} not yet met. Check the highlighted items below.`,
      conditionsTitle: "9 IB Diploma Conditions",
      conditionsDesc: "Every condition must pass — reaching 24 points alone is not enough.",
      nGradeNote: 'Note: Receiving an "N" (no grade) in any contributing subject, EE, or TOK also prevents the diploma from being awarded.',
      bandsTitle: "Approximate University Target Bands",
      bandsDesc: "Indicative public admissions reference ranges for planning only. Always verify official entry requirements, conditional offers, and required HL subjects on each university's website for your entry year.",
      approxTag: "Reference Estimates Only",
      notesTitle: "How IB Scoring Works",
      note1Title: "4 HL + 2 SL Rule",
      note1Body: "Under IB General Regulations, when taking 4 HL subjects the three highest HL grades count towards the 12-point HL minimum, and the 2 SL subjects need at least 5 points combined (instead of 9 for 3 SL).",
      note2Title: "Grade Boundaries & Predictions",
      note2Body: "Raw mark boundaries shift every May and November session. University conditional offers often specify both a total score and exact grades in relevant HL subjects (e.g. Math AA HL or Chemistry HL).",
      note3Title: "Privacy & Offline Use",
      note3Body: "All calculations run locally in your browser. Zero tracking, zero external CDNs, and full CLI/unit-test parity via ib_calculator.py.",
      footerMaintainer: "Community open-source tool maintained by Yanmai Education.",
      footerDisclaimer: "Estimates only — not an official IB result or university admissions guarantee.",
      rules: {
        total: ["Total points ≥ 24", "Combined 6 subjects + EE/TOK core bonus."],
        cas: ["CAS completed", "Creativity, Activity, Service met."],
        core: ["No grade E in EE or TOK", "E in either core essay fails the diploma."],
        no1: ["No grade 1 in any subject", "Applies to both HL and SL subjects."],
        twos: ["At most two grade 2s", "Combined count across HL and SL."],
        low: ["At most three grades ≤ 3", "Total subjects graded 1, 2, or 3."],
        hl: ["HL minimum ≥ 12 points", "Top 3 HL grades count if taking 4 HL."],
        sl: ["SL minimum met", "≥ 9 for 3 SL, or ≥ 5 for 2 SL."],
        conduct: ["No academic misconduct penalty", "Clean Final Award Committee record."],
      },
      bands: [
        {
          region: "Hong Kong (JUPAS-eq. Non-JUPAS)",
          title: "HKU / CUHK / HKUST",
          rows: [
            { name: "HKU — Medicine / Law / Competitive", note: "Often 40–43+, strict HL subjects", min: 40, max: 45, label: "40–43+" },
            { name: "HKU / CUHK / HKUST — Business, Sci & Eng", note: "Typical competitive range", min: 35, max: 39, label: "35–39" },
            { name: "HKU / CUHK / HKUST — General Entry", note: "Broad programmes; check HL prefs", min: 31, max: 34, label: "31–34" },
          ],
        },
        {
          region: "United Kingdom (UCAS)",
          title: "Oxbridge & Russell Group",
          rows: [
            { name: "Oxford / Cambridge", note: "Typically 776 or 766 at HL", min: 40, max: 45, label: "40–42+" },
            { name: "Imperial / LSE / UCL", note: "Course-dependent HL requirements", min: 38, max: 41, label: "38–41" },
            { name: "Russell Group (typical)", note: "E.g. Edinburgh, Manchester, Warwick", min: 34, max: 37, label: "34–37" },
          ],
        },
        {
          region: "United States (Holistic)",
          title: "Selective US Universities",
          rows: [
            { name: "Ivy League / Top 15", note: "Holistic review; strong HL rigor", min: 39, max: 45, label: "39–43+" },
            { name: "Top 30 Universities", note: "Context + essays + activities", min: 35, max: 38, label: "35–38" },
            { name: "Competitive / Merit", note: "Possible HL credit at 5–7", min: 30, max: 34, label: "30–34" },
          ],
        },
      ],
    },
    zh: {
      brandTitle: "IB 分數計算器",
      brandSub: "EE×TOK 矩陣 · 9 項文憑條件",
      eyebrow: "開源 IBDP 工具 · 零依賴可離線使用",
      heroTitle: 'IB 文憑 <span class="accent">分數計算器</span>',
      heroLead: "輸入六門科目成績與 EE / TOK 等級，即時計算總分（滿分 45），逐條核對 9 項 IB 文憑頒發條件，並參考香港、英國、美國大學的大致目標分數區間。",
      subjectsTitle: "六門科目",
      subjectsDesc: "支援 3 HL + 3 SL 或 4 HL + 2 SL。科目名稱可選填，僅保留在本地瀏覽器。",
      preset3hl: "3 HL + 3 SL",
      preset4hl: "4 HL + 2 SL",
      thSlot: "#",
      thSubject: "科目名稱（選填）",
      thLevel: "級別",
      thGrade: "成績",
      subjectPlaceholder: (i) => ["例如 Math AA", "例如 Physics", "例如 Economics", "例如 English A", "例如 中文 B", "例如 Chemistry"][i],
      bilingualLabel: "雙語文憑路徑（Bilingual Diploma）",
      bilingualHint: "兩門不同語種的 Language A，或第 3/4 組學科授課語言與 Language A 不同。",
      coreTitle: "核心課程：EE × TOK 矩陣與 CAS",
      coreDesc: "直接點擊矩陣格子或使用下方下拉選單。EE 或 TOK 任一拿到 E 均無法獲得文憑。",
      eeLabel: "拓展論文（EE）",
      tokLabel: "知識理論（TOK）",
      casLabel: "已完成 CAS 要求",
      casHint: "創意、行動與服務（CAS）獲學校協調員確認。",
      conductLabel: "無學術不端處罰",
      conductHint: "取消勾選可模擬最終評審委員會處罰情況。",
      totalScoreLabel: "預估 IB 總分",
      statSubjects: "六科總分",
      statCore: "核心分",
      statHL: "HL 最高3門",
      statSL: "SL 總分",
      bilingualBadge: "已標記雙語文憑路徑 — 請向學校 IB 協調員確認具體語言與第 3/4 組規定。",
      hlWarning: "IB 文憑要求 3 或 4 門 HL 科目，請調整科目級別。",
      passLabel: "達標",
      failLabel: "未達標",
      verdictPass: "目前滿足全部 9 項 IB 文憑頒發條件。",
      verdictFail: (n) => `尚有 ${n} 項文憑條件未滿足，請查看下方紅色標記項目。`,
      conditionsTitle: "9 項 IB 文憑通過條件",
      conditionsDesc: "所有條件必須同時滿足 — 僅總分達 24 分並不足夠。",
      nGradeNote: "註：任何計入成績的科目、EE 或 TOK 若獲「N」（無等級），同樣無法獲發 IB 文憑。",
      bandsTitle: "目標大學大致參考分數帶",
      bandsDesc: "以下僅為公開資訊整理的大致規劃參考範圍，各學院與專業的具體要求及指定 HL 成績每年可能調整，請務必以目標大學官網當年公布為準。",
      approxTag: "僅供規劃參考",
      notesTitle: "IB 計分規則說明",
      note1Title: "4 HL + 2 SL 規則",
      note1Body: "按 IB General Regulations，選修 4 門 HL 時僅計算最高的 3 門 HL 成績（至少 12 分）；2 門 SL 合計至少需 5 分（3 門 SL 則需 9 分）。",
      note2Title: "分數線與預估分",
      note2Body: "每年 5 月與 11 月考季的分數線（grade boundaries）均會浮動。大學有條件錄取往往同時要求總分與指定 HL 科目成績（如 Math AA HL 或 Chemistry HL）。",
      note3Title: "私隱與離線使用",
      note3Body: "所有計算均在瀏覽器本地完成，零追蹤、零外部 CDN，並提供同邏輯的 Python CLI（ib_calculator.py）與單元測試。",
      footerMaintainer: "開源社區工具，由言麥教育維護。",
      footerDisclaimer: "結果僅供估算參考，並非 IB 官方成績或大學錄取保證。",
      rules: {
        total: ["總分 ≥ 24 分", "六門科目總分 + EE/TOK 核心分。"],
        cas: ["完成 CAS 要求", "創意、行動與服務達標。"],
        core: ["EE 與 TOK 均非 E", "任一項拿 E 即不通過。"],
        no1: ["無任何科目拿 1 分", "適用於所有 HL 與 SL 科目。"],
        twos: ["最多兩科 2 分", "HL 與 SL 合併計算。"],
        low: ["3 分及以下最多三科", "成績為 1、2、3 的科目總數。"],
        hl: ["HL 最低分 ≥ 12 分", "4 門 HL 時取最高 3 門計算。"],
        sl: ["SL 達到最低分要求", "3 門 SL ≥ 9 分；2 門 SL ≥ 5 分。"],
        conduct: ["無學術不端處罰", "無最終評審委員會處罰紀錄。"],
      },
      bands: [
        {
          region: "香港（Non-JUPAS）",
          title: "港大 HKU / 中大 CUHK / 科大 HKUST",
          rows: [
            { name: "HKU 醫科 / 法律 / 熱門神科", note: "常見 40–43+，重指定 HL", min: 40, max: 45, label: "40–43+" },
            { name: "HKU / CUHK / HKUST 商科、理學院、工程", note: "具競爭力常見區間", min: 35, max: 39, label: "35–39" },
            { name: "HKU / CUHK / HKUST 一般課程", note: "視學院與 HL 科目而定", min: 31, max: 34, label: "31–34" },
          ],
        },
        {
          region: "英國（UCAS）",
          title: "牛劍與羅素集團大學",
          rows: [
            { name: "牛津 / 劍橋", note: "HL 常見要求 776 或 766", min: 40, max: 45, label: "40–42+" },
            { name: "Imperial / LSE / UCL", note: "視專業對指定 HL 要求", min: 38, max: 41, label: "38–41" },
            { name: "羅素集團（典型）", note: "如愛丁堡、曼徹斯特、華威", min: 34, max: 37, label: "34–37" },
          ],
        },
        {
          region: "美國（綜合評估）",
          title: "美國選擇性大學",
          rows: [
            { name: "常春藤 / Top 15", note: "綜合審查 + 具挑戰性 HL 組合", min: 39, max: 45, label: "39–43+" },
            { name: "Top 30 大學", note: "兼顧校內背景、文書與活動", min: 35, max: 38, label: "35–38" },
            { name: "具競爭力 / 獎學金院校", note: "HL 5–7 分有機會換學分", min: 30, max: 34, label: "30–34" },
          ],
        },
      ],
    },
  };

  const state = {
    lang: "en",
    subjects: [
      { name: "", level: "HL", grade: 5 },
      { name: "", level: "HL", grade: 5 },
      { name: "", level: "HL", grade: 5 },
      { name: "", level: "SL", grade: 5 },
      { name: "", level: "SL", grade: 5 },
      { name: "", level: "SL", grade: 5 },
    ],
    ee: "B",
    tok: "B",
    cas: true,
    noMisconduct: true,
    bilingual: false,
  };

  const t = () => I18N[state.lang];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sum = (arr) => arr.reduce((a, b) => a + b, 0);

  function evaluate() {
    const grades = state.subjects.map((s) => s.grade);
    const hlGrades = state.subjects.filter((s) => s.level === "HL").map((s) => s.grade).sort((a, b) => b - a);
    const slGrades = state.subjects.filter((s) => s.level === "SL").map((s) => s.grade);
    const core = MATRIX[state.tok][state.ee];
    const subjectsTotal = sum(grades);
    const total = subjectsTotal + (core === null ? 0 : core);
    const hlTop3 = sum(hlGrades.slice(0, 3));
    const slSum = sum(slGrades);
    const slMin = slGrades.length <= 2 ? 5 : 9;
    const count1 = grades.filter((g) => g === 1).length;
    const count2 = grades.filter((g) => g === 2).length;
    const countLow = grades.filter((g) => g <= 3).length;
    const validStructure = hlGrades.length === 3 || hlGrades.length === 4;

    const checks = [
      { id: "total", ok: total >= 24, metric: `${total} / ≥24` },
      { id: "cas", ok: state.cas, metric: state.cas ? "✓" : "✗" },
      { id: "core", ok: core !== null, metric: `${state.ee}+${state.tok} (${core === null ? "✗" : "+" + core})` },
      { id: "no1", ok: count1 === 0, metric: `${count1} / 0` },
      { id: "twos", ok: count2 <= 2, metric: `${count2} / ≤2` },
      { id: "low", ok: countLow <= 3, metric: `${countLow} / ≤3` },
      { id: "hl", ok: hlTop3 >= 12, metric: `${hlTop3} / ≥12` },
      { id: "sl", ok: slSum >= slMin, metric: `${slSum} / ≥${slMin}` },
      { id: "conduct", ok: state.noMisconduct, metric: state.noMisconduct ? "✓" : "✗" },
    ];

    const failedCount = checks.filter((c) => !c.ok).length;
    const pass = validStructure && failedCount === 0;
    return { subjectsTotal, core, total, hlTop3, slSum, slMin, hlCount: hlGrades.length, validStructure, checks, failedCount, pass };
  }

  function applyStaticI18n() {
    document.documentElement.lang = state.lang === "zh" ? "zh-HK" : "en";
    const dict = t();
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (typeof dict[k] === "string") {
        if (k === "heroTitle") el.innerHTML = dict[k];
        else el.textContent = dict[k];
      }
    });
    document.querySelectorAll("[data-lang]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === state.lang));
    });
  }

  function renderSubjectsTable() {
    const tbody = document.getElementById("subjects-tbody");
    tbody.innerHTML = state.subjects.map((s, i) => {
      const opts = [7, 6, 5, 4, 3, 2, 1].map((g) => `<option value="${g}"${s.grade === g ? " selected" : ""}>${g}</option>`).join("");
      return `<tr>
        <td class="slot-num">${i + 1}</td>
        <td><input type="text" class="text-input" data-idx="${i}" data-field="name" value="${esc(s.name)}" placeholder="${esc(t().subjectPlaceholder(i))}" aria-label="Subject ${i + 1} name"></td>
        <td>
          <div class="level-pills" role="group" aria-label="Subject ${i + 1} level">
            <button type="button" class="lv-btn" data-idx="${i}" data-set-level="HL" aria-pressed="${s.level === "HL"}">HL</button>
            <button type="button" class="lv-btn" data-idx="${i}" data-set-level="SL" aria-pressed="${s.level === "SL"}">SL</button>
          </div>
        </td>
        <td><select class="select-input grade-select" data-idx="${i}" data-field="grade" aria-label="Subject ${i + 1} grade">${opts}</select></td>
      </tr>`;
    }).join("");

    tbody.querySelectorAll('[data-field="name"]').forEach((input) => {
      input.addEventListener("input", (e) => {
        state.subjects[Number(e.target.dataset.idx)].name = e.target.value;
      });
    });
    tbody.querySelectorAll('[data-field="grade"]').forEach((sel) => {
      sel.addEventListener("change", (e) => {
        state.subjects[Number(e.target.dataset.idx)].grade = Number(e.target.value);
        renderResults();
      });
    });
    tbody.querySelectorAll("[data-set-level]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const idx = Number(e.target.dataset.idx);
        state.subjects[idx].level = e.target.dataset.setLevel;
        renderSubjectsTable();
        renderResults();
      });
    });
  }

  function renderMatrix() {
    document.getElementById("ee-select").value = state.ee;
    document.getElementById("tok-select").value = state.tok;
    const tbody = document.getElementById("matrix-tbody");
    tbody.innerHTML = GRADES.map((tok) => {
      const cells = GRADES.map((ee) => {
        const val = MATRIX[tok][ee];
        const active = tok === state.tok && ee === state.ee;
        const cls = ["matrix-cell", val === null ? "is-fail" : "", active ? "is-active" : ""].filter(Boolean).join(" ");
        return `<td><button type="button" class="${cls}" data-tok="${tok}" data-ee="${ee}" aria-pressed="${active}" aria-label="TOK ${tok}, EE ${ee}: ${val === null ? "Fail" : val + " points"}">${val === null ? "✗" : val}</button></td>`;
      }).join("");
      return `<tr><th>${tok}</th>${cells}</tr>`;
    }).join("");

    tbody.querySelectorAll(".matrix-cell").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tok = btn.dataset.tok;
        state.ee = btn.dataset.ee;
        renderMatrix();
        renderResults();
      });
    });
  }

  function renderResults() {
    const r = evaluate();
    const card = document.getElementById("score-card");
    card.classList.toggle("is-pass", r.pass);
    card.classList.toggle("is-fail", !r.pass);

    document.getElementById("total-score").textContent = String(r.total);
    document.getElementById("subjects-sum").textContent = String(r.subjectsTotal);
    document.getElementById("core-points").textContent = r.core === null ? "✗" : `+${r.core}`;
    document.getElementById("hl-sum").textContent = String(r.hlTop3);
    document.getElementById("sl-sum").textContent = String(r.slSum);

    const pill = document.getElementById("diploma-status");
    pill.textContent = r.pass ? t().passLabel : t().failLabel;
    pill.classList.toggle("is-pass", r.pass);
    pill.classList.toggle("is-fail", !r.pass);

    document.getElementById("hl-warning").hidden = r.validStructure;
    document.getElementById("bilingual-badge").hidden = !state.bilingual;
    document.getElementById("score-verdict").textContent = r.pass
      ? t().verdictPass
      : t().verdictFail(r.failedCount + (r.validStructure ? 0 : 1));

    const rulesEl = document.getElementById("rules-list");
    rulesEl.innerHTML = r.checks.map((c) => {
      const [title, desc] = t().rules[c.id];
      return `<li class="rule-item ${c.ok ? "is-ok" : "is-bad"}">
        <span class="rule-icon" aria-hidden="true">${c.ok ? "✓" : "✗"}</span>
        <div class="rule-body"><strong>${esc(title)}</strong><span>${esc(desc)}</span></div>
        <span class="rule-metric">${esc(c.metric)}</span>
      </li>`;
    }).join("");

    renderBands(r.total, r.pass);
  }

  function renderBands(total, pass) {
    const grid = document.getElementById("bands-grid");
    grid.innerHTML = t().bands.map((group) => {
      const rowsHtml = group.rows.map((row) => {
        let cls = "band-row";
        if (pass && total >= row.min) cls += " is-hit";
        else if (pass && total >= row.min - 2) cls += " is-near";
        return `<div class="${cls}">
          <div class="band-row-info"><strong>${esc(row.name)}</strong><small>${esc(row.note)}</small></div>
          <span class="band-range">${esc(row.label)}</span>
        </div>`;
      }).join("");
      return `<article class="band-card">
        <div>
          <span class="band-region">${esc(group.region)}</span>
          <h3 class="band-title">${esc(group.title)}</h3>
        </div>
        <div class="band-rows">${rowsHtml}</div>
      </article>`;
    }).join("");
  }

  function renderAll() {
    applyStaticI18n();
    renderSubjectsTable();
    renderMatrix();
    renderResults();
  }

  // Event bindings
  document.querySelectorAll("[data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lang = btn.dataset.lang;
      renderAll();
    });
  });

  document.getElementById("preset-3hl").addEventListener("click", () => {
    state.subjects.forEach((s, i) => { s.level = i < 3 ? "HL" : "SL"; });
    renderSubjectsTable();
    renderResults();
  });

  document.getElementById("preset-4hl").addEventListener("click", () => {
    state.subjects.forEach((s, i) => { s.level = i < 4 ? "HL" : "SL"; });
    renderSubjectsTable();
    renderResults();
  });

  document.getElementById("ee-select").addEventListener("change", (e) => {
    state.ee = e.target.value;
    renderMatrix();
    renderResults();
  });

  document.getElementById("tok-select").addEventListener("change", (e) => {
    state.tok = e.target.value;
    renderMatrix();
    renderResults();
  });

  document.getElementById("cas-toggle").addEventListener("change", (e) => {
    state.cas = e.target.checked;
    renderResults();
  });

  document.getElementById("conduct-toggle").addEventListener("change", (e) => {
    state.noMisconduct = e.target.checked;
    renderResults();
  });

  document.getElementById("bilingual-toggle").addEventListener("change", (e) => {
    state.bilingual = e.target.checked;
    renderResults();
  });

  renderAll();
})();
