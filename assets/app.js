(function () {
  const DATA = window.OS_DATA || { exams: [], drills: [] };
  const STORAGE_KEY = "os_revision_status_v1";
  const THEME_KEY = "os_revision_theme_v1";

  const ALL_QUESTIONS = [];
  const QUESTION_MAP = {};
  (DATA.exams || []).forEach(exam => {
    (exam.questions || []).forEach(q => {
      ALL_QUESTIONS.push(q);
      QUESTION_MAP[q.id] = q;
    });
  });

  // State
  let statusMap = loadStatus();
  let bankFilters = {
    exam: "all",
    section: "all",
    lecture: "all",
    priority: "all",
    type: "all",
    search: "",
    mistakesOnly: false
  };
  let mockState = {
    activeExamId: "final-jan-2026",
    revealed: false,
    userNotes: {}
  };
  let generatedSamples = {};
  let partSubTab = "guide";    // "guide" | "questions"
  let partLecFilter = "all";   // "all" | "L01" | ...
  let concSubTab = "patterns"; // "patterns" | "coding" | "sheets" | "questions"
  let concPatFilter = "all";   // "all" | "concurrency" | "semaphores" | "deadlocks"
  let concQFilter = "all";     // "all" | "coding" | "deadlocks" | "traces"
  const expandedSolIds = new Set();
  const expandedBlockIds = new Set();

  function iconSvg(name, size = 16) {
    const paths = {
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
      moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
      shuffle: '<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/>',
      eye: '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
      arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
      rotate: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'
    };
    const body = paths[name] || "";
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function cleanLabel(str) {
    return String(str || "")
      .replace(/\s*\[[^\]]*\]/g, "")
      .replace(/(\d)\s*[—–]\s*(\d)/g, "$1-$2")
      .replace(/\s*[—–]\s*/g, ": ")
      .replace(/\s*[•·]\s*/g, " / ")
      .trim();
  }

  function loadStatus() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveStatus() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(statusMap));
    } catch {}
    updateSidebarCounters();
  }

  function setQuestionStatus(qId, state) {
    if (statusMap[qId] === state) {
      delete statusMap[qId];
    } else {
      statusMap[qId] = state;
    }
    saveStatus();
    renderCurrentRoute({ preserveScroll: true });
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderAr(str) {
    if (!str) return "";
    return String(str)
      .replace(/<bdi>/g, "%%BDI_OPEN%%")
      .replace(/<\/bdi>/g, "%%BDI_CLOSE%%")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/%%BDI_OPEN%%/g, "<bdi>")
      .replace(/%%BDI_CLOSE%%/g, "</bdi>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\n/g, "<br>");
  }

  function updateSidebarCounters() {
    const vals = Object.values(statusMap);
    const wrong = vals.filter(v => v === "wrong").length;
    const right = vals.filter(v => v === "right").length;
    const wEl = document.getElementById("sidebar-mistakes-count");
    const rEl = document.getElementById("sidebar-correct-count");
    if (wEl) wEl.textContent = wrong;
    if (rEl) rEl.textContent = right;
  }

  function updateThemeIcons() {
    const isDark = document.documentElement.classList.contains("dark");
    document.documentElement.dataset.mode = isDark ? "dark" : "light";
    const markup = iconSvg(isDark ? "sun" : "moon", 16);
    const label = isDark ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن";
    const dBtn = document.getElementById("theme-toggle-desktop");
    const mBtn = document.getElementById("theme-toggle-mobile");
    if (dBtn) {
      dBtn.innerHTML = markup;
      dBtn.setAttribute("aria-label", label);
    }
    if (mBtn) {
      mBtn.innerHTML = markup;
      mBtn.setAttribute("aria-label", label);
    }
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    updateThemeIcons();
    const toggle = () => {
      document.documentElement.classList.toggle("dark");
      localStorage.setItem(THEME_KEY, document.documentElement.classList.contains("dark") ? "dark" : "light");
      updateThemeIcons();
    };
    const dBtn = document.getElementById("theme-toggle-desktop");
    const mBtn = document.getElementById("theme-toggle-mobile");
    if (dBtn) dBtn.onclick = toggle;
    if (mBtn) mBtn.onclick = toggle;
  }

  function initMobileMenu() {
    const sidebar = document.getElementById("sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    const btn = document.getElementById("mobile-menu-btn");
    function close() {
      sidebar.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      if (btn) btn.setAttribute("aria-expanded", "false");
    }
    if (btn) {
      btn.onclick = () => {
        const open = sidebar.classList.toggle("is-open");
        backdrop.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      };
    }
    if (backdrop) backdrop.onclick = close;
    window._closeMobileMenu = close;
  }

  function initBackToTop() {
    const btn = document.getElementById("back-to-top");
    if (!btn) return;
    window.addEventListener("scroll", () => {
      btn.classList.toggle("is-visible", window.scrollY > 360);
    }, { passive: true });
    btn.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function shortExamNavLabel(ex) {
    const map = {
      "final-jan-2026": "فاينال يناير 2026",
      "final-summer-2025": "فاينال صيف 2025",
      "final-jan-2025": "فاينال يناير 2025",
      "final-jan-2024": "فاينال يناير 2024",
      "final-jan-2023": "فاينال يناير 2023",
      "final-feb-2022": "فاينال فبراير 2022",
      "midterm-2026": "ميدتيرم 2026 (Term 1)",
      "midterm-v1-2025": "ميدتيرم 2025 (V1)",
      "midterm-retake-2025": "ميدتيرم 2025 (Retake)"
    };
    return map[ex.id] || cleanLabel(ex.title);
  }

  function renderSidebar() {
    const nav = document.getElementById("sidebar-nav");
    const hash = window.location.hash || "#/";
    const links = [
      { href: "#/", label: "الرئيسية والإحصائيات", badge: "" },
      { href: "#/bank", label: "بنك الأسئلة", badge: `${ALL_QUESTIONS.length}` },
      { href: "#/drills", label: "المسائل والمولدات", badge: `${(DATA.drills || []).length}` },
      { href: "#/mistakes", label: "أخطائي للمراجعة", badge: "" }
    ];

    const examPartLinks = [
      { href: "#/part/part1", label: "Part 1: OS & Process", badge: "15%" },
      { href: "#/part/part2", label: "Part 2: Memory", badge: "25%" },
      { href: "#/part/part3", label: "Part 3: CPU Scheduling", badge: "20%" },
      { href: "#/part/part4", label: "Part 4: Concurrency", badge: "40%" }
    ];

    const examLinks = (DATA.exams || []).map(ex => ({
      href: `#/exam/${ex.id}`,
      label: shortExamNavLabel(ex),
      badge: `${ex.questionsFound}`
    }));

    const phase3Links = [
      { href: "#/lectures", label: "المحاضرات بالأولوية", badge: `${(DATA.lectures || []).length}` },
      { href: "#/cheatsheet", label: "ورقة القوانين (Cheat Sheet)", badge: "" },
    ];

    function linkHtml(item) {
      const isPart4Alias = item.href === "#/part/part4" && hash === "#/concurrency-deadlocks";
      const active = isPart4Alias || hash === item.href || (item.href !== "#/" && hash.startsWith(item.href));
      return `
        <a href="${item.href}" onclick="window._closeMobileMenu && window._closeMobileMenu()" class="nav-link ${active ? "is-active" : ""}">
          <span class="nav-link-text">${escapeHtml(item.label)}</span>
          ${item.badge ? `<span class="nav-badge">${escapeHtml(item.badge)}</span>` : ""}
        </a>
      `;
    }

    nav.innerHTML = `
      <div class="stack-sm" style="gap: var(--space-3xs);">${links.map(linkHtml).join("")}</div>
      <div class="sidebar-group-label">أجزاء الامتحان (Exam Structure)</div>
      <div class="stack-sm" style="gap: var(--space-3xs);">${examPartLinks.map(linkHtml).join("")}</div>
      <div class="sidebar-group-label">الامتحانات (الأحدث أولاً)</div>
      <div class="stack-sm" style="gap: var(--space-3xs);">${examLinks.map(linkHtml).join("")}</div>
      <div class="sidebar-group-label">الشرح والملخصات</div>
      <div class="stack-sm" style="gap: var(--space-3xs);">${phase3Links.map(linkHtml).join("")}</div>
    `;
    updateSidebarCounters();
  }

  function priorityBadge(p) {
    if (p === "High") return `<span class="chip chip--bad"><bdi>High</bdi></span>`;
    if (p === "Medium") return `<span class="chip chip--warn"><bdi>Medium</bdi></span>`;
    return `<span class="chip"><bdi>Low</bdi></span>`;
  }

  function sourceBadge(src) {
    if (src === "from solved sheet") {
      return `<span class="chip chip--ok"><bdi>from solved sheet</bdi></span>`;
    }
    return `<span class="chip chip--accent"><bdi>solved by AI</bdi></span>`;
  }

  function renderQuestionCard(q, opts = {}) {
    const st = statusMap[q.id];
    const startOpen = opts.defaultOpen === true;
    const hideSolutionInitially = opts.hideSolution === true;
    const stateCls = st === "wrong" ? "q-card--bad" : st === "right" ? "q-card--ok" : "";

    const similarHtml = (q.similarIds || [])
      .filter(id => QUESTION_MAP[id])
      .map(id => {
        const sq = QUESTION_MAP[id];
        return `<a href="#/question/${sq.id}" class="chip table-link"><bdi>${escapeHtml(sq.examName)} (${escapeHtml(sq.questionNumber)})</bdi></a>`;
      }).join(" ");

    const choicesHtml = q.choices && q.choices.length
      ? `<ul class="choices-list">${q.choices.map(c => `<li>${escapeHtml(c)}</li>`).join("")}</ul>`
      : "";

    const imgList = Array.isArray(q.images) ? q.images : (q.image ? [{ src: q.image, caption: q.imageCaption }] : []);
    const imageHtml = imgList.length
      ? `<div class="stack-sm">${imgList.map(img => `
           <figure class="diagram-plate">
             <img src="${escapeHtml(img.src)}" alt="${escapeHtml(String(img.caption || q.topic || q.questionNumber).replace(/<\/?bdi>/g, ''))}" />
             ${img.caption ? `<figcaption>${renderAr(img.caption)}</figcaption>` : ""}
           </figure>
         `).join("")}</div>`
      : "";

    const bodyHiddenCls = hideSolutionInitially
      ? (expandedSolIds.has(q.id) ? "" : "hidden")
      : (startOpen || expandedSolIds.has(q.id) ? "" : "hidden");
    const isExpanded = !bodyHiddenCls;

    return `
      <article id="qcard-${q.id}" class="panel ${stateCls}">
        <div class="panel-head-row" style="padding-bottom: var(--space-sm); border-bottom: var(--rule-hair) solid var(--color-rule);">
          <div class="chip-row text-xs text-muted">
            <span class="chip chip--accent"><bdi>${escapeHtml(q.examName)} (${escapeHtml(q.questionNumber)})</bdi></span>
            <span><bdi>${escapeHtml(q.lecture)}</bdi></span>
            <span class="num">الدرجة: ${q.marks}</span>
            ${priorityBadge(q.priority)}
          </div>
          <div class="chip-row">
            <button type="button" onclick="window.OS_APP.mark('${q.id}', 'right')" class="btn-mark btn-mark--ok ${st === "right" ? "is-active" : ""}" aria-pressed="${st === "right" ? "true" : "false"}">
              ${iconSvg("check", 14)}
              <span>صح</span>
            </button>
            <button type="button" onclick="window.OS_APP.mark('${q.id}', 'wrong')" class="btn-mark btn-mark--bad ${st === "wrong" ? "is-active" : ""}" aria-pressed="${st === "wrong" ? "true" : "false"}">
              ${iconSvg("x", 14)}
              <span>غلط</span>
            </button>
          </div>
        </div>

        <div class="stack-sm">
          <pre class="prompt-pre">${escapeHtml(q.questionText)}</pre>
          ${imageHtml}
          ${choicesHtml}
        </div>

        ${opts.mockInput ? `
          <div class="stack-sm">
            <label for="note-${q.id}" class="text-xs text-muted">مسودتك قبل كشف الحل:</label>
            <textarea id="note-${q.id}" rows="2" oninput="window.OS_APP.saveMockNote('${q.id}', this.value)" class="textarea-control" placeholder="اكتب إجابتك هنا للمقارنة...">${escapeHtml(mockState.userNotes[q.id] || "")}</textarea>
          </div>
        ` : ""}

        <div>
          <button type="button" onclick="window.OS_APP.toggleSol('${q.id}', this)" aria-expanded="${isExpanded ? "true" : "false"}" aria-controls="sol-${q.id}" class="btn-key">
            ${iconSvg("eye", 15)}
            <span>إظهار أو إخفاء الشرح والإجابة النموذجية</span>
          </button>
        </div>

        <div id="sol-${q.id}" class="${bodyHiddenCls} solution-body" ${isExpanded ? "" : "hidden"}>
          <div class="grid-2" style="gap: var(--space-sm);">
            <div class="well">
              <div class="well-title">المطلوب</div>
              <div>${renderAr(q.askingArabic)}</div>
            </div>
            <div class="well">
              <div class="well-title">الموضوع</div>
              <div><bdi>${escapeHtml(q.lecture)}: ${escapeHtml(q.topic)}</bdi></div>
            </div>
          </div>

          <div class="well">
            <div class="well-title">أساسيات سريعة</div>
            <div>${renderAr(q.prereqArabic)}</div>
          </div>

          <div class="well well--accent">
            <div class="well-title">خطوات الحل</div>
            <div>${renderAr(q.stepsArabic)}</div>
          </div>

          <div class="code-well">
            <div class="code-well-label">الإجابة النموذجية</div>
            <pre style="margin:0; white-space: pre-wrap;">${escapeHtml(q.modelAnswerEn)}</pre>
          </div>

          ${q.choicesBreakdownArabic ? `
            <div class="well">
              <div class="well-title">تحليل الاختيارات</div>
              <div>${renderAr(q.choicesBreakdownArabic)}</div>
            </div>
          ` : ""}

          <div class="well well--warn">
            <div class="well-title">الفخ والغلطات الشائعة</div>
            <div>${renderAr(q.trapArabic)}</div>
          </div>

          ${similarHtml ? `
            <div class="chip-row panel-split">
              <span class="text-xs text-muted">أسئلة مشابهة:</span>
              ${similarHtml}
            </div>
          ` : ""}
        </div>
      </article>
    `;
  }

  function renderHome() {
    const exams = DATA.exams || [];
    const totalFound = exams.reduce((s, e) => s + e.questionsFound, 0);
    const wrongCount = Object.values(statusMap).filter(v => v === "wrong").length;
    const rightCount = Object.values(statusMap).filter(v => v === "right").length;

    return `
      <div class="stack-lg">
        <section class="panel">
          <div class="cobalt-grid-band">
            <div class="cobalt-grid-content">
              <h1>بوابة التدريب للفاينال: <bdi>Operating Systems</bdi></h1>
              <p class="text-ink-2">
                كل أسئلة الفاينال والميدتيرم محلولة، مع محاكاة الامتحان ومولدات المسائل وملخصات المحاضرات.
              </p>
              <div class="chip-row" style="padding-top: var(--space-xs);">
                <a href="#/bank" class="btn-key">تصفح بنك الأسئلة</a>
              </div>
            </div>
            <div class="cobalt-dot-plate" aria-hidden="true">
              <svg class="cobalt-dot-svg" aria-hidden="true">
                <defs>
                  <pattern id="cobalt-cell-dots" width="8" height="16" patternUnits="userSpaceOnUse">
                    <circle cx="4" cy="8" r="1.2" fill="currentColor" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#cobalt-cell-dots)" />
              </svg>
            </div>
          </div>
          <div class="stats-strip">
            <div class="stat-cell">
              <div class="stat-label">إجمالي الأسئلة</div>
              <div class="stat-value stat-value--accent">${totalFound}</div>
            </div>
            <div class="stat-cell">
              <div class="stat-label">المولدات الحسابية</div>
              <div class="stat-value">${(DATA.drills || []).length}</div>
            </div>
            <div class="stat-cell">
              <div class="stat-label">حللتها صح</div>
              <div class="stat-value stat-value--ok">${rightCount}</div>
            </div>
            <div class="stat-cell">
              <div class="stat-label">أخطائي للمراجعة</div>
              <div class="stat-value stat-value--bad">${wrongCount}</div>
            </div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-head-row">
            <h2>هيكل الامتحان (<bdi>Exam Structure</bdi>) — تاب وملخص لكل جزء</h2>
            <span class="text-xs text-muted">اضغط على أي جزء عشان تفتح الأنماط + خطوات الحل + أسئلته</span>
          </div>
          <div class="grid-2">
            <a href="#/part/part1" class="action-tile">
              <div class="panel-head-row">
                <span class="chip chip--accent"><bdi>PART 1 • ~15%</bdi></span>
                <span class="text-xs text-muted"><bdi>L01 + L02</bdi></span>
              </div>
              <div class="action-tile-title"><bdi>OS &amp; Process Management</bdi></div>
              <p class="action-tile-desc">مقارنة Process/Thread، أدوار الـ OS، رسمة الـ 7 حالات، و الـ System Call.</p>
            </a>
            <a href="#/part/part2" class="action-tile">
              <div class="panel-head-row">
                <span class="chip chip--accent"><bdi>PART 2 • ~25%</bdi></span>
                <span class="text-xs text-muted"><bdi>L03 + L04 + L05</bdi></span>
              </div>
              <div class="action-tile-title"><bdi>Memory Management</bdi></div>
              <p class="action-tile-desc">Dynamic/Seg/Paging، Buddy، Multi-Level، TLB، LRU/Clock، و Page Buffering.</p>
            </a>
            <a href="#/part/part3" class="action-tile">
              <div class="panel-head-row">
                <span class="chip chip--accent"><bdi>PART 3 • ~20%</bdi></span>
                <span class="text-xs text-muted"><bdi>L06 + L10</bdi></span>
              </div>
              <div class="action-tile-title"><bdi>CPU Scheduling</bdi></div>
              <p class="action-tile-desc">FCFS/SRT/RR/VRR مع I/O، Static ضد Dynamic Multi-CPU، و Gang Scheduling.</p>
            </a>
            <a href="#/part/part4" class="action-tile action-tile--lead">
              <div class="panel-head-row">
                <span class="chip chip--bad"><bdi>PART 4 • ~40%</bdi></span>
                <span class="text-xs text-muted"><bdi>L07 + L08 + L09</bdi></span>
              </div>
              <div class="action-tile-title"><bdi>Concurrency (Semaphores &amp; Deadlocks)</bdi></div>
              <p class="action-tile-desc">أكبر جزء في الامتحان: 10 أنماط، قوالب الكود الجاهزة، شيت 6 و 7، و 6 فاينالات.</p>
            </a>
          </div>
        </section>

        <div class="grid-2">
          <a href="#/drills" class="action-tile">
            <div class="action-tile-title">تدريب المسائل والمولدات</div>
            <p class="action-tile-desc">أمثلة محلولة ومسائل تدريب ومولدات بأرقام جديدة.</p>
          </a>
          <a href="#/bank" class="action-tile">
            <div class="action-tile-title">تصفح بنك الأسئلة</div>
            <p class="action-tile-desc">تصفية حسب المحاضرة أو الأولوية أو أخطائك.</p>
          </a>
        </div>

        <section class="panel">
          <h2>الامتحانات</h2>
          <div class="table-wrap">
            <table class="data-table rtl-table">
              <thead>
                <tr>
                  <th>الامتحان</th>
                  <th>الدرجة</th>
                  <th>الأسئلة</th>
                </tr>
              </thead>
              <tbody>
                ${exams.map(e => `
                  <tr>
                    <td><a href="#/exam/${e.id}" class="table-link">${escapeHtml(shortExamNavLabel(e))}</a></td>
                    <td class="num"><bdi>${escapeHtml(e.totalMarks)}</bdi></td>
                    <td class="num">${e.questionsFound}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;
  }

  function renderBank() {
    const exams = DATA.exams || [];
    const lectures = Array.from(new Set(ALL_QUESTIONS.map(q => q.lecture))).sort();
    const sections = Array.from(new Set(ALL_QUESTIONS.map(q => q.sectionName))).sort();
    const types = Array.from(new Set(ALL_QUESTIONS.map(q => q.type))).sort();

    const filtered = ALL_QUESTIONS.filter(q => {
      if (bankFilters.exam !== "all" && q.examId !== bankFilters.exam) return false;
      if (bankFilters.section !== "all" && q.sectionName !== bankFilters.section) return false;
      if (bankFilters.lecture !== "all" && q.lecture !== bankFilters.lecture) return false;
      if (bankFilters.priority !== "all" && q.priority !== bankFilters.priority) return false;
      if (bankFilters.type !== "all" && q.type !== bankFilters.type) return false;
      if (bankFilters.mistakesOnly && statusMap[q.id] !== "wrong") return false;
      if (bankFilters.search) {
        const s = bankFilters.search.toLowerCase();
        const blob = `${q.questionText} ${q.topic} ${q.askingArabic} ${q.modelAnswerEn}`.toLowerCase();
        if (!blob.includes(s)) return false;
      }
      return true;
    });

    return `
      <div class="stack-md">
        <section class="panel">
          <div class="panel-head-row">
            <h1>بنك الأسئلة (<span class="num">${filtered.length}</span> من <span class="num">${ALL_QUESTIONS.length}</span>)</h1>
            <button type="button" onclick="window.OS_APP.resetFilters()" class="btn-key">
              ${iconSvg("rotate", 15)}
              <span>إعادة ضبط الفلاتر</span>
            </button>
          </div>
          <div class="filter-grid">
            <input type="text" aria-label="بحث في بنك الأسئلة" value="${escapeHtml(bankFilters.search)}" oninput="window.OS_APP.setFilter('search', this.value)" placeholder="ابحث بكلمة (TLB, Banker, LRU...)" class="field-control" />
            <select aria-label="تصفية حسب الامتحان" onchange="window.OS_APP.setFilter('exam', this.value)" class="field-control">
              <option value="all">كل الامتحانات</option>
              ${exams.map(e => `<option value="${e.id}" ${bankFilters.exam === e.id ? "selected" : ""}>${escapeHtml(shortExamNavLabel(e))}</option>`).join("")}
            </select>
            <select aria-label="تصفية حسب المحاضرة" onchange="window.OS_APP.setFilter('lecture', this.value)" class="field-control">
              <option value="all">كل المحاضرات</option>
              ${lectures.map(l => `<option value="${l}" ${bankFilters.lecture === l ? "selected" : ""}>${escapeHtml(l)}</option>`).join("")}
            </select>
            <select aria-label="تصفية حسب القسم" onchange="window.OS_APP.setFilter('section', this.value)" class="field-control">
              <option value="all">كل الأقسام</option>
              ${sections.map(s => `<option value="${escapeHtml(s)}" ${bankFilters.section === s ? "selected" : ""}>${escapeHtml(s)}</option>`).join("")}
            </select>
            <select aria-label="تصفية حسب الأولوية" onchange="window.OS_APP.setFilter('priority', this.value)" class="field-control">
              <option value="all">كل الأولويات</option>
              <option value="High" ${bankFilters.priority === "High" ? "selected" : ""}>High</option>
              <option value="Medium" ${bankFilters.priority === "Medium" ? "selected" : ""}>Medium</option>
              <option value="Low" ${bankFilters.priority === "Low" ? "selected" : ""}>Low</option>
            </select>
            <select aria-label="تصفية حسب النوع" onchange="window.OS_APP.setFilter('type', this.value)" class="field-control">
              <option value="all">كل الأنواع</option>
              ${types.map(t => `<option value="${escapeHtml(t)}" ${bankFilters.type === t ? "selected" : ""}>${escapeHtml(t)}</option>`).join("")}
            </select>
          </div>
          <label class="checkbox-row">
            <input type="checkbox" ${bankFilters.mistakesOnly ? "checked" : ""} onchange="window.OS_APP.setFilter('mistakesOnly', this.checked)" class="checkbox-input" />
            <span>عرض أخطائي فقط (<bdi>My Mistakes</bdi>)</span>
          </label>
        </section>

        <div class="stack-md">
          ${filtered.length ? filtered.map((q, i) => renderQuestionCard(q, { index: i })).join("") : `<div class="panel text-muted">لا توجد أسئلة مطابقة للفلاتر المحددة.</div>`}
        </div>
      </div>
    `;
  }

  function renderExamPage(examId) {
    const exam = (DATA.exams || []).find(e => e.id === examId);
    if (!exam) return `<div class="panel">الامتحان غير موجود.</div>`;

    return `
      <div class="stack-md">
        <section class="panel">
          <h1>${escapeHtml(cleanLabel(exam.titleAr))}</h1>
          <div class="chip-row">
            ${exam.sections.map(s => `<span class="chip"><bdi>${escapeHtml(s.title)} [${escapeHtml(s.marks)}m]</bdi></span>`).join("")}
          </div>
        </section>

        <div class="stack-md">
          ${exam.questions.map((q, i) => renderQuestionCard(q, { index: i })).join("")}
        </div>
      </div>
    `;
  }

  function renderMockFinal() {
    const lastThree = (DATA.exams || []).filter(e => ["final-jan-2026", "final-summer-2025", "final-jan-2025", "final-jan-2024"].includes(e.id));
    const exam = lastThree.find(e => e.id === mockState.activeExamId) || lastThree[0];

    return `
      <div class="stack-md">
        <section class="panel">
          <div class="panel-title-row">
            <div class="stack-sm" style="gap: var(--space-2xs);">
              <h1>وضع الامتحان التجريبي (<bdi>Mock Final</bdi>)</h1>
              <p class="text-sm text-muted">نفس أقسام ودرجات آخر 3 فاينالات، مع إخفاء الحلول حتى إنهاء التدريب.</p>
            </div>
            <select aria-label="اختيار نموذج الامتحان التجريبي" onchange="window.OS_APP.selectMockExam(this.value)" class="field-control" style="max-width: 22rem;">
              ${lastThree.map(e => `<option value="${e.id}" ${e.id === exam.id ? "selected" : ""}>${escapeHtml(shortExamNavLabel(e))}</option>`).join("")}
            </select>
          </div>

          <div class="chip-row">
            <button type="button" onclick="window.OS_APP.toggleMockReveal()" class="btn-key ${mockState.revealed ? "" : "btn-key--primary"}">
              ${iconSvg("eye", 15)}
              <span>${mockState.revealed ? "إخفاء كل الحلول" : "أنهيت الامتحان: اظهر كل الحلول للتصحيح"}</span>
            </button>
            <button type="button" onclick="window.OS_APP.clearMockNotes()" class="btn-key">مسح مسوداتي</button>
          </div>

          <div class="chip-row">
            ${exam.sections.map(s => `<span class="chip chip--accent"><bdi>${escapeHtml(s.title)}</bdi> (${escapeHtml(s.marks)} Marks)</span>`).join("")}
          </div>
        </section>

        <div class="stack-md">
          ${exam.questions.map((q, i) => renderQuestionCard(q, { index: i, hideSolution: !mockState.revealed, defaultOpen: mockState.revealed, mockInput: true })).join("")}
        </div>
      </div>
    `;
  }

  function renderDrills() {
    const drills = DATA.drills || [];
    return `
      <div class="stack-lg">
        <section class="panel">
          <h1>تدريبات المسائل الحسابية والمولدات (<span class="num">${drills.length}</span> أنواع)</h1>
          <p class="text-sm text-ink-2">كل نوع يشمل: مثالاً محلولاً خطوة بخطوة، ومسألة للتدريب بخطوات مخفية، ومولداً حتمياً ينتج أرقاماً جديدة بالحل الدقيق.</p>
        </section>

        ${drills.map((d) => {
          const gen = generatedSamples[d.id];
          return `
            <section class="panel">
              <div class="panel-head-row" style="padding-bottom: var(--space-sm); border-bottom: var(--rule-hair) solid var(--color-rule);">
                <div>
                  <h2><bdi>${escapeHtml(d.title)}</bdi></h2>
                  <div class="text-xs text-muted" style="margin-top: var(--space-2xs);"><bdi>${escapeHtml(d.lecture)}</bdi>: ${escapeHtml(d.descriptionAr)}</div>
                </div>
                ${priorityBadge(d.priority)}
              </div>

              <!-- 1. Solved Example -->
              <div class="stack-sm">
                <div class="well-title text-ok">أولاً: مثال محلول خطوة بخطوة (<bdi>${escapeHtml(d.solvedExample.title)}</bdi>)</div>
                <p class="prompt-pre">${escapeHtml(d.solvedExample.promptEn)}</p>
                <ol class="step-list text-sm">
                  ${d.solvedExample.stepsAr.map(s => `<li>${renderAr(s)}</li>`).join("")}
                </ol>
                <div class="code-well">${escapeHtml(d.solvedExample.answerEn)}</div>
              </div>

              <!-- 2. Practice Problem -->
              <div class="panel-split stack-sm">
                <div class="well-title">ثانياً: مسألة للتدريب (الخطوات مخفية)</div>
                <p class="prompt-pre">${escapeHtml(d.practiceProblem.promptEn)}</p>
                <div>
                  <button type="button" onclick="window.OS_APP.toggleBlock('prac-${d.id}', this)" aria-expanded="${expandedBlockIds.has('prac-' + d.id) ? "true" : "false"}" aria-controls="prac-${d.id}" class="btn-key">إظهار أو إخفاء خطوات الحل</button>
                </div>
                <div id="prac-${d.id}" class="${expandedBlockIds.has('prac-' + d.id) ? "" : "hidden"} stack-sm" ${expandedBlockIds.has('prac-' + d.id) ? "" : "hidden"}>
                  <ol class="step-list text-sm">
                    ${d.practiceProblem.stepsAr.map(s => `<li>${renderAr(s)}</li>`).join("")}
                  </ol>
                  <div class="code-well">${escapeHtml(d.practiceProblem.answerEn)}</div>
                </div>
              </div>

              <!-- 3. Generator -->
              <div class="panel-split stack-sm">
                <div class="panel-head-row">
                  <div class="well-title text-accent" style="margin:0;">ثالثاً: مولّد مسائل حتمي (<bdi>Random Generator</bdi>)</div>
                  <button type="button" onclick="window.OS_APP.runGenerator('${d.id}')" class="btn-key btn-key--primary">
                    ${iconSvg("shuffle", 15)}
                    <span>توليد مسألة جديدة</span>
                  </button>
                </div>
                ${gen ? `
                  <div class="stack-sm">
                    <h3><bdi>${escapeHtml(gen.title)}</bdi></h3>
                    <p class="prompt-pre">${escapeHtml(gen.promptEn)}</p>
                    <div class="table-wrap">
                      <table class="data-table ltr-table">
                        <thead>
                          <tr>${gen.tableHeaders.map(h => `<th>${escapeHtml(h)}</th>`).join("")}</tr>
                        </thead>
                        <tbody>
                          ${gen.tableRows.map(row => `<tr>${row.map(c => `<td class="font-mono">${escapeHtml(c)}</td>`).join("")}</tr>`).join("")}
                        </tbody>
                      </table>
                    </div>
                    <div>
                      <button type="button" onclick="window.OS_APP.toggleBlock('gen-sol-${d.id}', this)" aria-expanded="${expandedBlockIds.has('gen-sol-' + d.id) ? "true" : "false"}" aria-controls="gen-sol-${d.id}" class="btn-key">إظهار أو إخفاء الحل والخطوات</button>
                    </div>
                    <div id="gen-sol-${d.id}" class="${expandedBlockIds.has('gen-sol-' + d.id) ? "" : "hidden"} stack-sm" ${expandedBlockIds.has('gen-sol-' + d.id) ? "" : "hidden"}>
                      <ul class="formula-list">
                        ${gen.steps.map(s => `<li>${escapeHtml(s)}</li>`).join("")}
                      </ul>
                      <div class="table-wrap">
                        <table class="data-table ltr-table">
                          <thead>
                            <tr>${gen.resultHeaders.map(h => `<th>${escapeHtml(h)}</th>`).join("")}</tr>
                          </thead>
                          <tbody>
                            ${gen.resultRows.map(row => `<tr>${row.map(c => `<td class="font-mono">${escapeHtml(c)}</td>`).join("")}</tr>`).join("")}
                          </tbody>
                        </table>
                      </div>
                      <div class="code-well">${escapeHtml(gen.answerEn)}</div>
                    </div>
                  </div>
                ` : `<p class="text-xs text-muted">اضغط على "توليد مسألة جديدة" لإنشاء تمرين بأرقام جديدة.</p>`}
              </div>
            </section>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderMistakes() {
    const wrongList = ALL_QUESTIONS.filter(q => statusMap[q.id] === "wrong");
    return `
      <div class="stack-md">
        <section class="panel">
          <div class="panel-head-row">
            <div>
              <h1>أخطائي للمراجعة (<span class="num">${wrongList.length}</span>)</h1>
              <p class="text-sm text-muted">كل سؤال علمته "غلط" يبقى هنا حتى تحله وتعلمه "صح".</p>
            </div>
            ${wrongList.length ? `<button type="button" onclick="window.OS_APP.clearMistakes()" class="btn-key">مسح القائمة</button>` : ""}
          </div>
        </section>
        <div class="stack-md">
          ${wrongList.length ? wrongList.map((q, i) => renderQuestionCard(q, { index: i })).join("") : `<div class="panel text-muted">لا توجد أسئلة في قائمة أخطائك حالياً. علّم أي سؤال بزر "غلط" ليظهر هنا للمراجعة.</div>`}
        </div>
      </div>
    `;
  }

  function renderSingleQuestion(qId) {
    const q = QUESTION_MAP[qId];
    if (!q) return `<div class="panel">السؤال غير موجود.</div>`;
    return `
      <div class="stack-md">
        <div>
          <a href="#/exam/${q.examId}" class="inline-link">
            ${iconSvg("arrowRight", 15)}
            <span>العودة إلى ${escapeHtml(q.examName)}</span>
          </a>
        </div>
        ${renderQuestionCard(q, { defaultOpen: true })}
      </div>
    `;
  }

  function renderLecturesHub() {
    const lectures = (DATA.lectures || []).slice().sort((a, b) => a.order - b.order);
    return `
      <div class="stack-lg">
        <section class="panel">
          <h1>المحاضرات العشر مرتبة حسب أولوية الامتحان</h1>
          <p class="text-sm text-ink-2">الترتيب يبدأ بالمحاضرات الأعلى وزناً في الفاينال (<bdi>High Priority</bdi>) ثم المتوسطة والمنخفضة. كل محاضرة تحتوي على الأسئلة المتوقعة، والشرح بالمثال والتعريف الإنجليزي والرسومات، وجداول المقارنة، وملخص الصفحة الواحدة.</p>
        </section>

        <div class="grid-2">
          ${lectures.map(l => `
            <a href="#/lecture/${l.id}" class="action-tile">
              <div class="panel-head-row">
                <span class="chip chip--accent"><bdi>${escapeHtml(l.code)}</bdi></span>
                ${priorityBadge(l.priority)}
              </div>
              <div class="action-tile-title">${escapeHtml(cleanLabel(l.titleAr))}</div>
              <div class="text-xs text-muted ltr-block">${escapeHtml(cleanLabel(l.title))}</div>
              <div class="text-xs text-accent">الوزن بالامتحانات: <bdi>${escapeHtml(cleanLabel(l.examWeight))}</bdi></div>
            </a>
          `).join("")}
        </div>
      </div>
    `;
  }

  function renderLecturePage(lecId) {
    const lectures = (DATA.lectures || []).slice().sort((a, b) => a.order - b.order);
    const lec = lectures.find(l => l.id === lecId);
    if (!lec) return renderLecturesHub();
    const relatedQs = ALL_QUESTIONS.filter(q => q.lecture === lec.code);

    return `
      <div class="stack-lg">
        <section class="panel">
          <div class="panel-head-row">
            <a href="#/lectures" class="inline-link">
              ${iconSvg("arrowRight", 15)}
              <span>كل المحاضرات</span>
            </a>
            <div class="chip-row">
              <span class="text-xs text-muted"><bdi>${escapeHtml(lec.examWeight)}</bdi></span>
              ${priorityBadge(lec.priority)}
            </div>
          </div>
          <h1><bdi>${escapeHtml(lec.code)}</bdi>: ${escapeHtml(lec.titleAr)}</h1>
          <p class="text-sm text-muted ltr-block">${escapeHtml(lec.title)}</p>
        </section>

        <section class="panel">
          <h2>الأسئلة المتوقعة في الفاينال</h2>
          <div class="stack-sm">
            ${lec.expectedQuestions.map(eq => `
              <div class="well panel-head-row">
                <div class="text-sm"><bdi>${escapeHtml(eq.title)}</bdi></div>
                <div class="chip-row">
                  ${priorityBadge(eq.priority)}
                  <span class="text-xs text-muted"><bdi>${escapeHtml(eq.exams.join(" / "))}</bdi></span>
                </div>
              </div>
            `).join("")}
          </div>
        </section>

        <div class="stack-md">
          ${lec.topics.map((t, idx) => `
            <section class="panel">
              <h2><span class="num">${idx + 1}.</span> <bdi>${escapeHtml(t.title)}</bdi></h2>
              <div class="well">
                <div class="well-title">الفكرة ببساطة</div>
                <div>${renderAr(t.ideaAr)}</div>
              </div>
              <div class="well well--accent">
                <div class="well-title">مثال تطبيقي</div>
                <div>${renderAr(t.exampleAr)}</div>
              </div>
              <div class="code-well">
                <div class="code-well-label">التعريف العلمي (<bdi>Technical Definition</bdi>)</div>
                <div>${escapeHtml(t.definitionEn)}</div>
              </div>
              ${t.diagramAscii ? `
                <div class="code-well">
                  <div class="code-well-label">رسم توضيحي (<bdi>Diagram</bdi>)</div>
                  <pre style="margin:0; white-space: pre-wrap;">${escapeHtml(t.diagramAscii)}</pre>
                </div>
              ` : ""}
              <div class="well well--warn">
                <div class="well-title">أخطاء شائعة</div>
                <div>${renderAr(t.commonMistakesAr)}</div>
              </div>
            </section>
          `).join("")}
        </div>

        ${(lec.comparisons || []).map(cmp => `
          <section class="panel">
            <h2>مقارنة: <bdi>${escapeHtml(cmp.title)}</bdi></h2>
            <div class="table-wrap">
              <table class="data-table ltr-table">
                <thead>
                  <tr>${cmp.headers.map(h => `<th>${escapeHtml(h)}</th>`).join("")}</tr>
                </thead>
                <tbody>
                  ${cmp.rows.map(row => `<tr>${row.map(c => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`).join("")}
                </tbody>
              </table>
            </div>
          </section>
        `).join("")}

        <section class="panel">
          <div class="well well--ok stack-sm">
            <h2>ملخص الصفحة الواحدة (<bdi>One-Page Summary</bdi>)</h2>
            <div>${renderAr(lec.summaryAr)}</div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-head-row">
            <h2>أسئلة الامتحانات السابقة على <bdi>${escapeHtml(lec.code)}</bdi> (<span class="num">${relatedQs.length}</span>)</h2>
          </div>
          ${relatedQs.length ? `
            <div class="chip-row">
              ${relatedQs.map(q => `<button type="button" onclick="document.getElementById('qcard-${q.id}')?.scrollIntoView({behavior:'smooth', block:'start'})" class="btn-mark"><bdi>${escapeHtml(q.examName)} (${escapeHtml(q.questionNumber)})</bdi></button>`).join("")}
            </div>
          ` : `<p class="text-sm text-muted">لا توجد أسئلة امتحانات سابقة مباشرة على هذه المحاضرة (مغطاة نظرياً في الشرح أعلاه).</p>`}
        </section>

        ${relatedQs.length ? `
          <div class="stack-md">
            ${relatedQs.map((q, i) => renderQuestionCard(q, { index: i })).join("")}
          </div>
        ` : ""}
      </div>
    `;
  }

  function renderCheatSheet() {
    const sections = DATA.cheatSheet || [];
    return `
      <div class="stack-md">
        <section class="panel">
          <h1>ورقة القوانين والملخص السريع (<bdi>Cheat Sheet</bdi>)</h1>
          <p class="text-sm text-ink-2">كل القوانين والأنماط وقواعد حل المسائل للمحاضرات العشر في مكان واحد للمراجعة ليلة الامتحان — أو ادخل مباشرة على جزء معين من <bdi>Exam Structure</bdi>:</p>
          <div class="chip-row">
            <a href="#/part/part1" class="btn-mark"><bdi>Part 1: OS &amp; Process (15%)</bdi></a>
            <a href="#/part/part2" class="btn-mark"><bdi>Part 2: Memory (25%)</bdi></a>
            <a href="#/part/part3" class="btn-mark"><bdi>Part 3: CPU Scheduling (20%)</bdi></a>
            <a href="#/part/part4" class="btn-mark btn-mark--ok is-active"><bdi>Part 4: Concurrency (40%)</bdi></a>
          </div>
        </section>
        ${sections.map(sec => `
          <section class="panel">
            <h2>${escapeHtml(cleanLabel(sec.title))}</h2>
            <ul class="formula-list">
              ${sec.items.map(it => `<li>${escapeHtml(it)}</li>`).join("")}
            </ul>
          </section>
        `).join("")}
      </div>
    `;
  }

  function questionBelongsToPart(q, partId) {
    if (partId === "part4") return isConcurrencyOrDeadlockQuestion(q);
    if (partId === "part3") {
      return ["L06", "L10"].includes(q.lecture) || q.id === "fin26-q1c-3b" || q.id === "sum25-q2a-4";
    }
    if (partId === "part2") return ["L03", "L04", "L05"].includes(q.lecture);
    if (partId === "part1") {
      return ["L01", "L02"].includes(q.lecture) && !["fin25-q1b-1", "fin25-q1b-2"].includes(q.id);
    }
    return false;
  }

  function renderPartQuickNav(activePartId) {
    const items = [
      { id: "part1", label: "Part 1: OS & Process (15%)" },
      { id: "part2", label: "Part 2: Memory (25%)" },
      { id: "part3", label: "Part 3: CPU Scheduling (20%)" },
      { id: "part4", label: "Part 4: Concurrency (40%)" }
    ];
    return `
      <div class="chip-row">
        ${items.map(it => `
          <a href="#/part/${it.id}" class="btn-mark ${activePartId === it.id ? "btn-mark--ok is-active" : ""}">
            <bdi>${escapeHtml(it.label)}</bdi>
          </a>
        `).join("")}
      </div>
    `;
  }

  function renderExamPartPage(partId) {
    if (partId === "part4") return renderConcurrencyDeadlocksHub();
    const part = (DATA.examParts || []).find(p => p.id === partId);
    if (!part) return renderHome();

    const partQs = ALL_QUESTIONS.filter(q => questionBelongsToPart(q, partId));
    const lecOptions = Array.from(new Set(partQs.map(q => q.lecture))).sort();
    if (partLecFilter !== "all" && !lecOptions.includes(partLecFilter)) {
      partLecFilter = "all";
    }
    const filteredQs = partQs.filter(q => partLecFilter === "all" || q.lecture === partLecFilter);

    let body = "";
    if (partSubTab === "guide") {
      body = `
        <div class="stack-md">
          <section class="panel">
            <div class="panel-head-row">
              <h2>${escapeHtml(part.playbookTitle)}</h2>
              <span class="chip chip--accent">خطوات الحل</span>
            </div>
            <ol class="step-list text-sm" style="line-height: 1.85;">
              ${part.playbook.map(pt => `<li>${renderAr(pt)}</li>`).join("")}
            </ol>
          </section>

          ${part.patterns.map(p => `
            <section class="panel">
              <div class="panel-head-row" style="padding-bottom: var(--space-sm); border-bottom: var(--rule-hair) solid var(--color-rule);">
                <div class="stack-sm" style="gap: var(--space-2xs);">
                  <div class="chip-row">
                    <span class="chip chip--accent">${escapeHtml(p.badge)}</span>
                    ${(p.seenIn || []).map(s => `<span class="chip"><bdi>${escapeHtml(s)}</bdi></span>`).join("")}
                  </div>
                  <h2>${escapeHtml(p.title)}</h2>
                </div>
              </div>

              <div class="grid-2" style="gap: var(--space-sm);">
                <div class="well">
                  <div class="well-title">إزاي أعرف السؤال ده في الورقة؟</div>
                  <div class="text-sm" style="line-height: 1.8;">${renderAr(p.whenToSpotAr)}</div>
                </div>
                <div class="well well--warn">
                  <div class="well-title">أشهر فخ في الامتحان</div>
                  <div class="text-sm" style="line-height: 1.8;">${renderAr(p.trapAr)}</div>
                </div>
              </div>

              <div class="well well--accent">
                <div class="well-title">الشرح المبسط والخطوات</div>
                <div class="text-sm" style="line-height: 1.85;">${renderAr(p.ideaAr)}</div>
              </div>

              <div class="code-well">
                <div class="code-well-label">القانون / القالب السريع (<bdi>Cheat Sheet</bdi>)</div>
                <pre>${escapeHtml(p.formulaOrRule)}</pre>
              </div>
            </section>
          `).join("")}

          ${(part.tables || []).map(t => `
            <section class="panel">
              <h2>${escapeHtml(t.title)}</h2>
              <div class="table-wrap">
                <table class="data-table ltr-table">
                  <thead>
                    <tr>${t.headers.map(h => `<th>${escapeHtml(h)}</th>`).join("")}</tr>
                  </thead>
                  <tbody>
                    ${t.rows.map(r => `<tr>${r.map(c => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`).join("")}
                  </tbody>
                </table>
              </div>
            </section>
          `).join("")}

          <section class="panel">
            <div class="well well--ok stack-sm">
              <h2>مراجعة سريعة قبل التسليم (60 ثانية)</h2>
              <ol class="step-list text-sm" style="line-height: 1.85;">
                ${(part.checklistAr || []).map(c => `<li>${renderAr(c)}</li>`).join("")}
              </ol>
            </div>
          </section>
        </div>
      `;
    } else {
      body = `
        <div class="stack-md">
          <section class="panel">
            <div class="panel-head-row">
              <h2>أسئلة الامتحانات على <bdi>${escapeHtml(part.shortTitle)}</bdi> (<span class="num">${filteredQs.length}</span>)</h2>
              <div class="chip-row">
                <button type="button" onclick="window.OS_APP.setPartLecFilter('all')" class="btn-mark ${partLecFilter === "all" ? "btn-mark--ok is-active" : ""}">
                  <span>الكل (${partQs.length})</span>
                </button>
                ${lecOptions.map(l => `
                  <button type="button" onclick="window.OS_APP.setPartLecFilter('${l}')" class="btn-mark ${partLecFilter === l ? "btn-mark--ok is-active" : ""}">
                    <span><bdi>${escapeHtml(l)}</bdi> (${partQs.filter(q => q.lecture === l).length})</span>
                  </button>
                `).join("")}
              </div>
            </div>
          </section>
          <div class="stack-md">
            ${filteredQs.map((q, i) => renderQuestionCard(q, { index: i })).join("")}
          </div>
        </div>
      `;
    }

    return `
      <div class="stack-lg">
        <section class="panel">
          ${renderPartQuickNav(partId)}
          <div class="stack-sm">
            <h1>${escapeHtml(part.titleAr)}</h1>
            <p class="text-sm text-ink-2" style="line-height: 1.8;">${renderAr(part.subtitleAr)}</p>
          </div>
          <div class="stats-strip">
            ${(part.stats || []).map(st => `
              <div class="stat-cell">
                <div class="stat-label">${escapeHtml(st.label)}</div>
                <div class="stat-value ${st.tone === "accent" ? "stat-value--accent" : st.tone === "ok" ? "stat-value--ok" : ""}">${escapeHtml(st.value)}</div>
              </div>
            `).join("")}
          </div>
          <div class="chip-row panel-split" role="tablist" aria-label="أقسام ${escapeHtml(part.shortTitle)}">
            <button type="button" role="tab" aria-selected="${partSubTab === "guide" ? "true" : "false"}" onclick="window.OS_APP.setPartSubTab('guide')" class="btn-key ${partSubTab === "guide" ? "btn-key--primary" : ""}">
              <span>ملخص القواعد والأنماط وخطوات الحل (${part.patterns.length})</span>
            </button>
            <button type="button" role="tab" aria-selected="${partSubTab === "questions" ? "true" : "false"}" onclick="window.OS_APP.setPartSubTab('questions')" class="btn-key ${partSubTab === "questions" ? "btn-key--primary" : ""}">
              <span>أسئلة الامتحانات المحلولة (${partQs.length})</span>
            </button>
          </div>
        </section>
        ${body}
      </div>
    `;
  }

  function isConcurrencyOrDeadlockQuestion(q) {
    if (["L07", "L08", "L09"].includes(q.lecture)) return true;
    const blob = `${q.topic} ${q.sectionName} ${q.questionText}`.toLowerCase();
    return blob.includes("spinlock") || blob.includes("sleep lock") || blob.includes("sleeplock") || blob.includes("semaphore") || blob.includes("deadlock") || blob.includes("banker");
  }

  function renderConcurrencyDeadlocksHub() {
    const G = DATA.concurrencyGuide;
    if (!G) return `<div class="panel">جاري تحميل دليل التزامن والـ Deadlocks...</div>`;

    const allConcQs = ALL_QUESTIONS.filter(isConcurrencyOrDeadlockQuestion);
    const filteredConcQs = allConcQs.filter(q => {
      if (concQFilter === "coding") return q.type === "Coding";
      if (concQFilter === "deadlocks") return q.lecture === "L09" || q.topic.toLowerCase().includes("banker") || q.sectionName.toLowerCase().includes("deadlock");
      if (concQFilter === "traces") return q.type !== "Coding" && q.lecture !== "L09" && !q.topic.toLowerCase().includes("banker");
      return true;
    });

    const filteredPatterns = (G.patterns || []).filter(p => concPatFilter === "all" || p.category === concPatFilter);

    const subTabs = [
      { id: "patterns", label: `الأنماط وخطوات الحل (${(G.patterns || []).length})` },
      { id: "coding", label: `مسائل الكود بالفاينالات (${(G.examCodingArchive || []).length}/6)` },
      { id: "sheets", label: "ملخص شيت 6 وشيت 7" },
      { id: "questions", label: `كل أسئلة الامتحانات (${allConcQs.length})` }
    ];

    let tabBody = "";

    if (concSubTab === "patterns") {
      tabBody = `
        <div class="stack-md">
          <div class="grid-2">
            ${(G.mentalModel || []).map(box => `
              <section class="panel">
                <div class="panel-head-row">
                  <h2>${escapeHtml(box.title)}</h2>
                  <span class="chip chip--accent">${escapeHtml(box.tag)}</span>
                </div>
                <ul class="step-list text-sm" style="line-height: 1.85;">
                  ${box.pointsAr.map(pt => `<li>${renderAr(pt)}</li>`).join("")}
                </ul>
              </section>
            `).join("")}
          </div>

          <section class="panel">
            <div class="panel-head-row">
              <h2>كل الأنماط المتكررة في الشيتات والامتحانات (بالعربي البسيط)</h2>
              <div class="chip-row">
                ${[
                  { id: "all", label: "الكل (10)" },
                  { id: "semaphores", label: "Semaphores وكود" },
                  { id: "concurrency", label: "تتبع Locks و Race" },
                  { id: "deadlocks", label: "Deadlocks و Banker's" }
                ].map(f => `
                  <button type="button" onclick="window.OS_APP.setConcPatFilter('${f.id}')" class="btn-mark ${concPatFilter === f.id ? "btn-mark--ok is-active" : ""}">
                    <span>${escapeHtml(f.label)}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          </section>

          ${filteredPatterns.map(p => `
            <section id="${p.id}" class="panel">
              <div class="panel-head-row" style="padding-bottom: var(--space-sm); border-bottom: var(--rule-hair) solid var(--color-rule);">
                <div class="stack-sm" style="gap: var(--space-2xs);">
                  <div class="chip-row">
                    <span class="chip chip--accent">${escapeHtml(p.badge)}</span>
                    ${p.seenIn.map(s => `<span class="chip"><bdi>${escapeHtml(s)}</bdi></span>`).join("")}
                  </div>
                  <h2>${escapeHtml(p.title)}</h2>
                </div>
              </div>

              <div class="grid-2" style="gap: var(--space-sm);">
                <div class="well">
                  <div class="well-title">إزاي أعرف السؤال ده في الورقة؟</div>
                  <div class="text-sm" style="line-height: 1.8;">${renderAr(p.whenToSpotAr)}</div>
                </div>
                <div class="well well--warn">
                  <div class="well-title">أشهر فخ في الامتحان</div>
                  <div class="text-sm" style="line-height: 1.8;">${renderAr(p.trapAr)}</div>
                </div>
              </div>

              <div class="well well--accent">
                <div class="well-title">الشرح المبسط والخطوات</div>
                <div class="text-sm" style="line-height: 1.85;">${renderAr(p.ideaAr)}</div>
              </div>

              <div class="code-well">
                <div class="code-well-label">القالب / القانون الجاهز (<bdi>Exam Blueprint</bdi>)</div>
                <pre>${escapeHtml(p.templateCode)}</pre>
              </div>
            </section>
          `).join("")}

          <section class="panel">
            <div class="well well--ok stack-sm">
              <h2>مراجعة سريعة قبل التسليم (60 ثانية)</h2>
              <ol class="step-list text-sm" style="line-height: 1.85;">
                ${(G.checklistAr || []).map(c => `<li>${renderAr(c)}</li>`).join("")}
              </ol>
            </div>
          </section>
        </div>
      `;
    } else if (concSubTab === "coding") {
      tabBody = `
        <div class="stack-md">
          <section class="panel">
            <h2>ملخص مسائل الكود الكبيرة (12–14 درجة) في الفاينالات الستة</h2>
            <p class="text-sm text-ink-2">كل مسائل الكود في المادة ماشية بنفس القوالب. اضغط «افتح الكود كامل» عشان تشوف الحل والسطور بالتفصيل.</p>
          </section>

          ${(G.examCodingArchive || []).map(item => `
            <section class="panel">
              <div class="panel-head-row" style="padding-bottom: var(--space-sm); border-bottom: var(--rule-hair) solid var(--color-rule);">
                <div class="stack-sm" style="gap: var(--space-2xs);">
                  <div class="chip-row">
                    <span class="chip chip--accent">${escapeHtml(item.exam)}</span>
                    <span class="chip chip--ok">${escapeHtml(item.patternUsed)}</span>
                  </div>
                  <h2>${escapeHtml(item.title)}</h2>
                </div>
                <a href="#/question/${item.questionId}" class="btn-key btn-key--primary">افتح الكود كامل</a>
              </div>

              <div class="well">
                <div class="well-title">فكرة المسألة ببساطة</div>
                <div class="text-sm" style="line-height: 1.8;">${renderAr(item.problemSummaryAr)}</div>
              </div>

              <div class="well well--accent">
                <div class="well-title">إزاي بنحلها؟ (<bdi>Protection + Sync + Fairness</bdi>)</div>
                <ul class="step-list text-sm" style="line-height: 1.85;">
                  ${item.whyThisSolutionAr.map(w => `<li>${renderAr(w)}</li>`).join("")}
                </ul>
              </div>

              <div class="code-well">
                <div class="code-well-label">الـ <bdi>Semaphores</bdi> وقيمها الابتدائية</div>
                <pre>${escapeHtml(item.keySemaphores)}</pre>
              </div>
            </section>
          `).join("")}
        </div>
      `;
    } else if (concSubTab === "sheets") {
      tabBody = `
        <div class="stack-lg">
          ${(G.sheetsArchive || []).map(sh => `
            <section class="panel">
              <h2><bdi>${escapeHtml(sh.sheet)}</bdi></h2>
              <div class="stack-md">
                ${sh.items.map(it => `
                  <div class="well stack-sm">
                    <div class="panel-head-row">
                      <span class="chip chip--accent"><bdi>${escapeHtml(it.code)}</bdi></span>
                      <strong class="text-sm">${escapeHtml(it.topic)}</strong>
                    </div>
                    <div class="text-sm" style="line-height: 1.85;">${renderAr(it.summaryAr)}</div>
                  </div>
                `).join("")}
              </div>
            </section>
          `).join("")}
        </div>
      `;
    } else {
      tabBody = `
        <div class="stack-md">
          <section class="panel">
            <div class="panel-head-row">
              <h2>كل أسئلة الامتحانات السابقة في التزامن والـ Semaphores والـ Deadlocks (<span class="num">${filteredConcQs.length}</span>)</h2>
              <div class="chip-row">
                ${[
                  { id: "all", label: `الكل (${allConcQs.length})` },
                  { id: "coding", label: "مسائل كود Semaphores" },
                  { id: "traces", label: "تتبع Locks & Concurrency" },
                  { id: "deadlocks", label: "Deadlocks & Banker's" }
                ].map(f => `
                  <button type="button" onclick="window.OS_APP.setConcQFilter('${f.id}')" class="btn-mark ${concQFilter === f.id ? "btn-mark--ok is-active" : ""}">
                    <span>${escapeHtml(f.label)}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          </section>

          <div class="stack-md">
            ${filteredConcQs.map((q, i) => renderQuestionCard(q, { index: i })).join("")}
          </div>
        </div>
      `;
    }

    return `
      <div class="stack-lg">
        <section class="panel">
          ${renderPartQuickNav("part4")}
          <div class="stack-sm">
            <h1>${escapeHtml(G.titleAr)}</h1>
            <p class="text-sm text-ink-2" style="line-height: 1.8;">${renderAr(G.subtitleAr)}</p>
          </div>
          <div class="stats-strip">
            ${(G.stats || []).map(st => `
              <div class="stat-cell">
                <div class="stat-label">${escapeHtml(st.label)}</div>
                <div class="stat-value ${st.tone === "accent" ? "stat-value--accent" : st.tone === "ok" ? "stat-value--ok" : ""}">${escapeHtml(st.value)}</div>
              </div>
            `).join("")}
          </div>
          <div class="chip-row panel-split" role="tablist" aria-label="أقسام دليل التزامن والـ Deadlocks">
            ${subTabs.map(t => `
              <button type="button" role="tab" aria-selected="${concSubTab === t.id ? "true" : "false"}" onclick="window.OS_APP.setConcTab('${t.id}')" class="btn-key ${concSubTab === t.id ? "btn-key--primary" : ""}">
                <span>${escapeHtml(t.label)}</span>
              </button>
            `).join("")}
          </div>
        </section>

        ${tabBody}
      </div>
    `;
  }

  function renderStudyPlan() {
    const plan = DATA.studyPlan || [];
    return `
      <div class="stack-md">
        <section class="panel">
          <h1>خطة المذاكرة اليومية (6 أيام قبل الفاينال)</h1>
          <p class="text-sm text-ink-2">خطة عملية مركزة على التدريب وحل الامتحانات، مرتبة من الأعلى وزناً في الدرجات (<bdi>L07, L04, L05</bdi>) حتى ليلة الامتحان.</p>
        </section>
        <div class="stack-md">
          ${plan.map(item => `
            <section class="panel">
              <div class="panel-head-row">
                <h2>${escapeHtml(cleanLabel(item.day))}</h2>
                <span class="chip chip--accent"><bdi>${escapeHtml(item.focus)}</bdi></span>
              </div>
              <ul class="step-list text-sm text-ink-2">
                ${item.tasks.map(t => `<li>${renderAr(t)}</li>`).join("")}
              </ul>
            </section>
          `).join("")}
        </div>
      </div>
    `;
  }

  function renderCurrentRoute(opts = {}) {
    renderSidebar();
    const root = document.getElementById("app-root");
    const hash = window.location.hash || "#/";
    let html = "";
    if (hash === "#/" || hash === "") {
      html = renderHome();
    } else if (hash.startsWith("#/part/")) {
      html = renderExamPartPage(hash.slice("#/part/".length));
    } else if (hash === "#/concurrency-deadlocks") {
      html = renderConcurrencyDeadlocksHub();
    } else if (hash === "#/bank") {
      html = renderBank();
    } else if (hash === "#/mock") {
      html = renderMockFinal();
    } else if (hash === "#/drills") {
      html = renderDrills();
    } else if (hash === "#/mistakes") {
      html = renderMistakes();
    } else if (hash.startsWith("#/exam/")) {
      html = renderExamPage(hash.slice("#/exam/".length));
    } else if (hash.startsWith("#/question/")) {
      html = renderSingleQuestion(hash.slice("#/question/".length));
    } else if (hash === "#/lectures") {
      html = renderLecturesHub();
    } else if (hash.startsWith("#/lecture/")) {
      html = renderLecturePage(hash.slice("#/lecture/".length));
    } else if (hash === "#/cheatsheet") {
      html = renderCheatSheet();
    } else if (hash === "#/plan") {
      html = renderStudyPlan();
    } else {
      html = renderHome();
    }
    root.innerHTML = html;
    if (!opts.preserveScroll) {
      window.scrollTo({ top: 0 });
    }
  }

  window.OS_APP = {
    mark: setQuestionStatus,
    toggleSol: function (qId, btn) {
      const el = document.getElementById("sol-" + qId);
      if (el) {
        const shouldShow = el.hasAttribute("hidden") || el.classList.contains("hidden");
        if (shouldShow) {
          el.classList.remove("hidden");
          el.removeAttribute("hidden");
          expandedSolIds.add(qId);
        } else {
          el.classList.add("hidden");
          el.setAttribute("hidden", "");
          expandedSolIds.delete(qId);
        }
        if (btn) btn.setAttribute("aria-expanded", shouldShow ? "true" : "false");
      }
    },
    toggleBlock: function (elId, btn) {
      const el = document.getElementById(elId);
      if (el) {
        const shouldShow = el.hasAttribute("hidden") || el.classList.contains("hidden");
        if (shouldShow) {
          el.classList.remove("hidden");
          el.removeAttribute("hidden");
          expandedBlockIds.add(elId);
        } else {
          el.classList.add("hidden");
          el.setAttribute("hidden", "");
          expandedBlockIds.delete(elId);
        }
        if (btn) btn.setAttribute("aria-expanded", shouldShow ? "true" : "false");
      }
    },
    setFilter: function (key, val) {
      bankFilters[key] = val;
      renderCurrentRoute({ preserveScroll: true });
    },
    resetFilters: function () {
      bankFilters = { exam: "all", section: "all", lecture: "all", priority: "all", type: "all", search: "", mistakesOnly: false };
      renderCurrentRoute();
    },
    selectMockExam: function (id) {
      mockState.activeExamId = id;
      mockState.revealed = false;
      expandedSolIds.clear();
      renderCurrentRoute();
    },
    toggleMockReveal: function () {
      mockState.revealed = !mockState.revealed;
      expandedSolIds.clear();
      const exam = (DATA.exams || []).find(e => e.id === mockState.activeExamId);
      if (mockState.revealed && exam) {
        (exam.questions || []).forEach(q => expandedSolIds.add(q.id));
      }
      renderCurrentRoute({ preserveScroll: true });
    },
    saveMockNote: function (qId, val) {
      mockState.userNotes[qId] = val;
    },
    clearMockNotes: function () {
      mockState.userNotes = {};
      renderCurrentRoute({ preserveScroll: true });
    },
    runGenerator: function (drillId) {
      const d = (DATA.drills || []).find(x => x.id === drillId);
      if (d) {
        expandedBlockIds.delete("gen-sol-" + drillId);
        generatedSamples[drillId] = d.generate();
        renderCurrentRoute({ preserveScroll: true });
      }
    },
    clearMistakes: function () {
      Object.keys(statusMap).forEach(k => {
        if (statusMap[k] === "wrong") delete statusMap[k];
      });
      saveStatus();
      renderCurrentRoute();
    },
    setPartSubTab: function (tab) {
      partSubTab = tab;
      renderCurrentRoute({ preserveScroll: true });
    },
    setPartLecFilter: function (val) {
      partLecFilter = val;
      renderCurrentRoute({ preserveScroll: true });
    },
    setConcTab: function (tab) {
      concSubTab = tab;
      renderCurrentRoute({ preserveScroll: true });
    },
    setConcPatFilter: function (val) {
      concPatFilter = val;
      renderCurrentRoute({ preserveScroll: true });
    },
    setConcQFilter: function (val) {
      concQFilter = val;
      renderCurrentRoute({ preserveScroll: true });
    }
  };

  window.addEventListener("hashchange", () => renderCurrentRoute());
  initTheme();
  initMobileMenu();
  initBackToTop();
  renderCurrentRoute();
})();
