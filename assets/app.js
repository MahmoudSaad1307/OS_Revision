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
    activeExamId: "final-summer-2025",
    revealed: false,
    userNotes: {}
  };
  let generatedSamples = {};
  let activeScrollObserver = null;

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
      .replace(/\n/g, "<br>");
  }

  // Scroll Animation (IntersectionObserver + Tailwind CSS, one-shot, GPU-friendly)
  function initScrollAnimations(root = document) {
    if (activeScrollObserver) {
      activeScrollObserver.disconnect();
      activeScrollObserver = null;
    }

    const variants = {
      "fade-up": "translate-y-10",
      "fade-down": "-translate-y-10",
      "fade-left": "translate-x-10",
      "fade-right": "-translate-x-10",
      "zoom-in": "scale-95"
    };

    const els = root.querySelectorAll("[data-scroll-anim]");
    if (!els.length) return;

    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      els.forEach(el => {
        el.classList.remove("opacity-0", ...Object.values(variants));
        el.classList.add("opacity-100", "transform-none");
      });
      return;
    }

    activeScrollObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const variant = el.dataset.scrollAnim || "fade-up";
          el.classList.remove("opacity-0", variants[variant] || "translate-y-10");
          el.classList.add("opacity-100", "transform-none");
          activeScrollObserver.unobserve(el);
        });
      },
      { threshold: 0.1 }
    );

    els.forEach(el => {
      const variant = el.dataset.scrollAnim || "fade-up";
      const delay = Math.min(parseInt(el.dataset.delay || "0", 10) || 0, 300);
      el.classList.add("transition-all", "duration-700", "ease-out", "opacity-0", variants[variant] || "translate-y-10");
      el.style.transitionDelay = `${delay}ms`;
      activeScrollObserver.observe(el);
    });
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
    const dBtn = document.getElementById("theme-toggle-desktop");
    const mBtn = document.getElementById("theme-toggle-mobile");
    if (dBtn) dBtn.textContent = isDark ? "☀️" : "🌙";
    if (mBtn) mBtn.textContent = isDark ? "☀️" : "🌙";
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || (!saved && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      document.documentElement.classList.add("dark");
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
      sidebar.classList.add("translate-x-full");
      backdrop.classList.add("hidden");
    }
    if (btn) {
      btn.onclick = () => {
        sidebar.classList.toggle("translate-x-full");
        backdrop.classList.toggle("hidden");
      };
    }
    if (backdrop) backdrop.onclick = close;
    window._closeMobileMenu = close;
  }

  function initBackToTop() {
    const btn = document.getElementById("back-to-top");
    if (!btn) return;
    window.addEventListener("scroll", () => {
      if (window.scrollY > 360) {
        btn.classList.remove("hidden");
        btn.classList.add("flex");
      } else {
        btn.classList.add("hidden");
        btn.classList.remove("flex");
      }
    }, { passive: true });
    btn.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderSidebar() {
    const nav = document.getElementById("sidebar-nav");
    const hash = window.location.hash || "#/";
    const links = [
      { href: "#/", label: "الرئيسية والإحصائيات", badge: "" },
      { href: "#/bank", label: "بنك الأسئلة", badge: `${ALL_QUESTIONS.length}` },
      { href: "#/mock", label: "امتحان تجريبي (Mock)", badge: "3" },
      { href: "#/drills", label: "المسائل والمولدات", badge: `${(DATA.drills || []).length}` },
      { href: "#/mistakes", label: "أخطائي للمراجعة", badge: "" }
    ];

    const examLinks = (DATA.exams || []).map(ex => ({
      href: `#/exam/${ex.id}`,
      label: ex.title.replace(" — ", " • "),
      badge: `${ex.questionsFound}`
    }));

    const phase3Links = [
      { href: "#/lectures", label: "المحاضرات بالأولوية", badge: `${(DATA.lectures || []).length}` },
      { href: "#/cheatsheet", label: "ورقة القوانين (Cheat Sheet)", badge: "" },
      { href: "#/plan", label: "خطة المذاكرة (6 أيام)", badge: "" }
    ];

    function linkHtml(item) {
      const active = hash === item.href || (item.href !== "#/" && hash.startsWith(item.href));
      const cls = active
        ? "bg-indigo-600 text-white shadow-xs font-semibold"
        : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70";
      const badgeCls = active
        ? "bg-white/20 text-white"
        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400";
      return `
        <a href="${item.href}" onclick="window._closeMobileMenu && window._closeMobileMenu()" class="flex items-center justify-between gap-2 px-3 py-2 min-h-[40px] rounded-xl transition-colors ${cls}">
          <span class="truncate">${escapeHtml(item.label)}</span>
          ${item.badge ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${badgeCls}">${escapeHtml(item.badge)}</span>` : ""}
        </a>
      `;
    }

    nav.innerHTML = `
      <div class="space-y-1">${links.map(linkHtml).join("")}</div>
      <div class="pt-5 pb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">الامتحانات (الأحدث أولاً)</div>
      <div class="space-y-1">${examLinks.map(linkHtml).join("")}</div>
      <div class="pt-5 pb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">الشرح والملخصات</div>
      <div class="space-y-1">${phase3Links.map(linkHtml).join("")}</div>
    `;
    updateSidebarCounters();
  }

  function priorityBadge(p) {
    if (p === "High") return `<span class="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-rose-50 text-rose-700 border border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900"><bdi>High</bdi></span>`;
    if (p === "Medium") return `<span class="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-amber-50 text-amber-700 border border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900"><bdi>Medium</bdi></span>`;
    return `<span class="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"><bdi>Low</bdi></span>`;
  }

  function sourceBadge(src) {
    if (src === "from solved sheet") {
      return `<span class="px-2.5 py-0.5 text-xs font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900"><bdi>from solved sheet</bdi></span>`;
    }
    return `<span class="px-2.5 py-0.5 text-xs font-medium rounded-full bg-sky-50 text-sky-700 border border-sky-200/80 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-900"><bdi>solved by AI</bdi></span>`;
  }

  function renderQuestionCard(q, opts = {}) {
    const idx = opts.index || 0;
    const st = statusMap[q.id];
    const startOpen = opts.defaultOpen === true;
    const hideSolutionInitially = opts.hideSolution === true;
    const cardBorder = st === "wrong"
      ? "border-rose-300 dark:border-rose-800 ring-1 ring-rose-200/50 dark:ring-rose-900/40"
      : st === "right"
        ? "border-emerald-300 dark:border-emerald-800 ring-1 ring-emerald-200/50 dark:ring-emerald-900/40"
        : "border-slate-200/90 dark:border-slate-800";

    const similarHtml = (q.similarIds || [])
      .filter(id => QUESTION_MAP[id])
      .map(id => {
        const sq = QUESTION_MAP[id];
        return `<a href="#/question/${sq.id}" class="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 dark:bg-slate-900 dark:hover:bg-indigo-950/60 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"><bdi>${escapeHtml(sq.examName)} — ${escapeHtml(sq.questionNumber)}</bdi></a>`;
      }).join(" ");

    const choicesHtml = q.choices && q.choices.length
      ? `<ul class="mt-3 space-y-1.5 ltr-block bg-slate-50/80 dark:bg-slate-950/60 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 text-sm">${q.choices.map(c => `<li class="font-mono text-slate-800 dark:text-slate-200 leading-relaxed">${escapeHtml(c)}</li>`).join("")}</ul>`
      : "";

    const imgList = Array.isArray(q.images) ? q.images : (q.image ? [{ src: q.image, caption: q.imageCaption }] : []);
    const imageHtml = imgList.length
      ? `<div class="mt-3 space-y-2.5">${imgList.map(img => `
           <figure class="bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-200/90 dark:border-slate-800 flex flex-col items-center gap-2">
             <img src="${escapeHtml(img.src)}" alt="${escapeHtml(String(img.caption || q.topic || q.questionNumber).replace(/<\/?bdi>/g, ''))}" loading="lazy" class="max-w-full h-auto max-h-96 rounded-lg object-contain bg-white p-1" />
             ${img.caption ? `<figcaption class="text-xs text-slate-500 dark:text-slate-400 text-center">${renderAr(img.caption)}</figcaption>` : ""}
           </figure>
         `).join("")}</div>`
      : "";

    const bodyHiddenCls = hideSolutionInitially ? "hidden" : (startOpen ? "" : "hidden");
    const delay = Math.min(idx * 45, 225);

    return `
      <article id="qcard-${q.id}" data-scroll-anim="fade-up" data-delay="${delay}" class="bg-white dark:bg-slate-900 rounded-2xl border ${cardBorder} shadow-xs hover:shadow-md transition-shadow p-5 sm:p-6 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3.5">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold tracking-wide"><bdi>${escapeHtml(q.examName)} · ${escapeHtml(q.questionNumber)}</bdi></span>
            <span class="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300"><bdi>${escapeHtml(q.lecture)}</bdi> • <bdi>${escapeHtml(q.sectionName)}</bdi></span>
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400">${q.marks} درجات</span>
            ${priorityBadge(q.priority)}
            ${sourceBadge(q.answerSource)}
          </div>
          <div class="flex items-center gap-2">
            <button type="button" onclick="window.OS_APP.mark('${q.id}', 'right')" class="px-3.5 min-h-[38px] rounded-xl text-xs font-bold border transition-colors ${st === "right" ? "bg-emerald-600 text-white border-emerald-600" : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-emerald-50 hover:border-emerald-300 dark:hover:bg-emerald-950/40"}">✓ صح</button>
            <button type="button" onclick="window.OS_APP.mark('${q.id}', 'wrong')" class="px-3.5 min-h-[38px] rounded-xl text-xs font-bold border transition-colors ${st === "wrong" ? "bg-rose-600 text-white border-rose-600" : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-rose-50 hover:border-rose-300 dark:hover:bg-rose-950/40"}">✕ غلط</button>
          </div>
        </div>

        <!-- 1. Question text exactly as written -->
        <div>
          <div class="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
            <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-[11px]">1</span>
            <span>نص السؤال (<bdi>${escapeHtml(q.type)}</bdi>)</span>
          </div>
          <pre class="ltr-block whitespace-pre-wrap font-sans text-sm sm:text-[15px] bg-slate-50/90 dark:bg-slate-950/70 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-slate-100 leading-7">${escapeHtml(q.questionText)}</pre>
          ${imageHtml}
          ${choicesHtml}
        </div>

        ${opts.mockInput ? `
          <div>
            <label class="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">مسودتك / إجابتك قبل كشف الحل:</label>
            <textarea rows="2" oninput="window.OS_APP.saveMockNote('${q.id}', this.value)" class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950 p-3 text-sm ltr-block" placeholder="اكتب إجابتك هنا للمقارنة...">${escapeHtml(mockState.userNotes[q.id] || "")}</textarea>
          </div>
        ` : ""}

        <div class="pt-1">
          <button type="button" onclick="window.OS_APP.toggleSol('${q.id}')" class="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl text-sm font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60 border border-indigo-200/80 dark:border-indigo-800/80 transition-colors">
            <span>إظهار / إخفاء الشرح والإجابة النموذجية</span>
          </button>
        </div>

        <div id="sol-${q.id}" class="${bodyHiddenCls} space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800 text-sm sm:text-base">
          <div class="grid sm:grid-cols-2 gap-3">
            <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300 mb-1">2. السؤال طالب إيه؟</div>
              <div class="leading-7">${renderAr(q.askingArabic)}</div>
            </div>
            <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300 mb-1">3. المحاضرة والموضوع</div>
              <div class="leading-7"><bdi>${escapeHtml(q.lecture)} — ${escapeHtml(q.lectureTitle)}</bdi><br><span class="text-xs text-slate-500 dark:text-slate-400"><bdi>${escapeHtml(q.topic)}</bdi></span></div>
            </div>
          </div>

          <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
            <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300 mb-1">4. لازم تعرف الأول</div>
            <div class="leading-7">${renderAr(q.prereqArabic)}</div>
          </div>

          <div class="p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/70 dark:border-blue-900/50">
            <div class="text-xs font-bold text-blue-800 dark:text-blue-300 mb-1.5">5. خطوات الحل بالتفصيل</div>
            <div class="leading-8">${renderAr(q.stepsArabic)}</div>
          </div>

          <div class="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-900/60">
            <div class="text-xs font-bold text-emerald-800 dark:text-emerald-300 mb-1.5">6. الإجابة النموذجية للامتحان (<bdi>English</bdi>)</div>
            <pre class="ltr-block whitespace-pre-wrap font-mono text-sm text-emerald-950 dark:text-emerald-100 leading-relaxed">${escapeHtml(q.modelAnswerEn)}</pre>
          </div>

          ${q.choicesBreakdownArabic ? `
            <div class="p-4 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200/70 dark:border-purple-900/50">
              <div class="text-xs font-bold text-purple-800 dark:text-purple-300 mb-1.5">7. ليه الإجابة صح وليه الباقي غلط؟</div>
              <div class="leading-8">${renderAr(q.choicesBreakdownArabic)}</div>
            </div>
          ` : `
            <div class="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/30 text-xs text-slate-500">
              <span class="font-bold">7. تحليل الاختيارات:</span> سؤال مقالي / مسألة (ليس اختيار من متعدد).
            </div>
          `}

          <div class="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-900/50">
            <div class="text-xs font-bold text-amber-800 dark:text-amber-300 mb-1">8. الفخ والغلطات الشائعة</div>
            <div class="leading-7">${renderAr(q.trapArabic)}</div>
          </div>

          <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 flex flex-wrap items-center gap-2">
            <span class="text-xs font-bold text-slate-600 dark:text-slate-300">9. أسئلة مشابهة:</span>
            ${similarHtml || `<span class="text-xs text-slate-400">لا يوجد</span>`}
          </div>
        </div>
      </article>
    `;
  }

  function renderHome() {
    const exams = DATA.exams || [];
    const totalFound = exams.reduce((s, e) => s + e.questionsFound, 0);
    const totalSolved = exams.reduce((s, e) => s + e.questionsSolved, 0);
    const wrongCount = Object.values(statusMap).filter(v => v === "wrong").length;
    const rightCount = Object.values(statusMap).filter(v => v === "right").length;

    return `
      <div class="space-y-6">
        <section data-scroll-anim="fade-up" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6 sm:p-8 space-y-5">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900 text-xs font-bold">
            جاهز بالكامل: الامتحانات + المولدات + المحاضرات + ورقة القوانين
          </div>
          <div class="space-y-2">
            <h2 class="text-2xl sm:text-3xl font-bold tracking-tight">بوابة التدريب للفاينال — <bdi>Operating Systems</bdi></h2>
            <p class="text-slate-600 dark:text-slate-300 max-w-2xl leading-8">
              كل أسئلة الـ 5 فاينال والـ 2 ميدتيرم محلولة بالكامل سؤال بسؤال (${totalFound} / ${totalSolved})، مع محاكاة الامتحان، ومولدات المسائل الحسابية، وملخصات المحاضرات حسب الأولوية.
            </p>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div data-scroll-anim="zoom-in" data-delay="0" class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700">
              <div class="text-xs text-slate-500 dark:text-slate-400">إجمالي الأسئلة</div>
              <div class="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">${totalFound}</div>
            </div>
            <div data-scroll-anim="zoom-in" data-delay="60" class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700">
              <div class="text-xs text-slate-500 dark:text-slate-400">المولدات الحسابية</div>
              <div class="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">${(DATA.drills || []).length}</div>
            </div>
            <div data-scroll-anim="zoom-in" data-delay="120" class="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800">
              <div class="text-xs text-emerald-700 dark:text-emerald-300">حلّيتها صح</div>
              <div class="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">${rightCount}</div>
            </div>
            <div data-scroll-anim="zoom-in" data-delay="180" class="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-800">
              <div class="text-xs text-rose-700 dark:text-rose-300">أخطائي للمراجعة</div>
              <div class="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">${wrongCount}</div>
            </div>
          </div>
        </section>

        <div class="grid sm:grid-cols-3 gap-4">
          <a href="#/mock" data-scroll-anim="fade-up" data-delay="0" class="block p-5 rounded-2xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs hover:shadow-md transition-all">
            <div class="font-bold text-lg mb-1">ابدأ امتحان تجريبي</div>
            <p class="text-xs text-indigo-100 leading-6">نفس أقسام ودرجات آخر 3 فاينالات والإجابات مخفية لحد ما تخلص.</p>
          </a>
          <a href="#/drills" data-scroll-anim="fade-up" data-delay="60" class="block p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-400 shadow-xs hover:shadow-md transition-all">
            <div class="font-bold text-lg mb-1">تدريب المسائل + المولدات</div>
            <p class="text-xs text-slate-500 dark:text-slate-400 leading-6">10 أنواع مسائل بمثال محلول + تدريب + مولد أرقام جديدة بالخطوات.</p>
          </a>
          <a href="#/bank" data-scroll-anim="fade-up" data-delay="120" class="block p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-400 shadow-xs hover:shadow-md transition-all">
            <div class="font-bold text-lg mb-1">تصفح بنك الأسئلة</div>
            <p class="text-xs text-slate-500 dark:text-slate-400 leading-6">فلتر حسب المحاضرة، الأولوية، القسم، النوع، أو أخطائك فقط.</p>
          </a>
        </div>

        <section data-scroll-anim="fade-up" data-delay="100" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6">
          <h3 class="font-bold text-lg mb-4">تقرير الامتحانات (<bdi>Questions Found / Solved</bdi>)</h3>
          <div class="overflow-x-auto">
            <table class="w-full text-xs sm:text-sm border-collapse">
              <thead>
                <tr class="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th class="py-2.5 px-2 sm:px-3 text-right">الامتحان</th>
                  <th class="hidden sm:table-cell py-2.5 px-3 text-right">التاريخ</th>
                  <th class="py-2.5 px-2 sm:px-3 text-right">الدرجة</th>
                  <th class="hidden md:table-cell py-2.5 px-3 text-right">النموذج</th>
                  <th class="py-2.5 px-2 sm:px-3 text-right"><bdi>Found/Solved</bdi></th>
                </tr>
              </thead>
              <tbody>
                ${exams.map(e => `
                  <tr class="border-b border-slate-100 dark:border-slate-800/70 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td class="py-3 px-2 sm:px-3 font-bold"><a href="#/exam/${e.id}" class="text-indigo-600 dark:text-indigo-400 hover:underline">${escapeHtml(e.titleAr)}</a></td>
                    <td class="hidden sm:table-cell py-3 px-3"><bdi>${escapeHtml(e.date)}</bdi></td>
                    <td class="py-3 px-2 sm:px-3"><bdi>${escapeHtml(e.totalMarks)}</bdi></td>
                    <td class="hidden md:table-cell py-3 px-3">${e.isOfficialModelAnswer ? '<span class="text-emerald-600 dark:text-emerald-400 font-semibold">موديل رسمي</span>' : '<span class="text-amber-600 dark:text-amber-400 font-semibold">ورقة طالب (حل AI/شيت)</span>'}</td>
                    <td class="py-3 px-2 sm:px-3 font-bold text-emerald-600 dark:text-emerald-400"><bdi>${e.questionsFound} / ${e.questionsSolved}</bdi></td>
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
      <div class="space-y-5">
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-5 sm:p-6 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-xl sm:text-2xl font-bold">بنك الأسئلة (${filtered.length} من ${ALL_QUESTIONS.length})</h2>
            <button type="button" onclick="window.OS_APP.resetFilters()" class="text-xs font-semibold px-3.5 min-h-[36px] rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">إعادة ضبط الفلاتر</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
            <input type="text" value="${escapeHtml(bankFilters.search)}" oninput="window.OS_APP.setFilter('search', this.value)" placeholder="ابحث بكلمة (مثل: TLB, Banker, LRU...)" class="px-3.5 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950" />
            <select onchange="window.OS_APP.setFilter('exam', this.value)" class="px-3.5 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950">
              <option value="all">كل الامتحانات</option>
              ${exams.map(e => `<option value="${e.id}" ${bankFilters.exam === e.id ? "selected" : ""}>${escapeHtml(e.title)}</option>`).join("")}
            </select>
            <select onchange="window.OS_APP.setFilter('lecture', this.value)" class="px-3.5 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950">
              <option value="all">كل المحاضرات</option>
              ${lectures.map(l => `<option value="${l}" ${bankFilters.lecture === l ? "selected" : ""}>${escapeHtml(l)}</option>`).join("")}
            </select>
            <select onchange="window.OS_APP.setFilter('section', this.value)" class="px-3.5 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950">
              <option value="all">كل الأقسام</option>
              ${sections.map(s => `<option value="${escapeHtml(s)}" ${bankFilters.section === s ? "selected" : ""}>${escapeHtml(s)}</option>`).join("")}
            </select>
            <select onchange="window.OS_APP.setFilter('priority', this.value)" class="px-3.5 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950">
              <option value="all">كل الأولويات</option>
              <option value="High" ${bankFilters.priority === "High" ? "selected" : ""}>High</option>
              <option value="Medium" ${bankFilters.priority === "Medium" ? "selected" : ""}>Medium</option>
              <option value="Low" ${bankFilters.priority === "Low" ? "selected" : ""}>Low</option>
            </select>
            <select onchange="window.OS_APP.setFilter('type', this.value)" class="px-3.5 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950">
              <option value="all">كل الأنواع</option>
              ${types.map(t => `<option value="${escapeHtml(t)}" ${bankFilters.type === t ? "selected" : ""}>${escapeHtml(t)}</option>`).join("")}
            </select>
          </div>
          <label class="inline-flex items-center gap-2.5 text-sm font-semibold cursor-pointer pt-1">
            <input type="checkbox" ${bankFilters.mistakesOnly ? "checked" : ""} onchange="window.OS_APP.setFilter('mistakesOnly', this.checked)" class="w-4 h-4 rounded accent-indigo-600" />
            <span>عرض أخطائي فقط (<bdi>My Mistakes</bdi>)</span>
          </label>
        </div>

        <div class="space-y-4">
          ${filtered.length ? filtered.map((q, i) => renderQuestionCard(q, { index: i })).join("") : `<div class="p-10 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">مفيش أسئلة مطابقة للفلاتر دي.</div>`}
        </div>
      </div>
    `;
  }

  function renderExamPage(examId) {
    const exam = (DATA.exams || []).find(e => e.id === examId);
    if (!exam) return `<div class="p-6 bg-white dark:bg-slate-900 rounded-2xl">الامتحان غير موجود.</div>`;

    return `
      <div class="space-y-5">
        <section data-scroll-anim="fade-up" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6 space-y-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-2xl font-bold">${escapeHtml(exam.titleAr)}</h2>
            <span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900 text-xs font-bold">
              الأسئلة: <bdi>${exam.questionsFound} found / ${exam.questionsSolved} solved</bdi>
            </span>
          </div>
          <div class="text-sm text-slate-600 dark:text-slate-300 flex flex-wrap gap-x-5 gap-y-1">
            <span>المادة: <bdi>${escapeHtml(exam.course)}</bdi></span>
            <span>التاريخ: <bdi>${escapeHtml(exam.date)}</bdi></span>
            <span>المدة: <bdi>${escapeHtml(exam.duration)}</bdi></span>
            <span>الدرجة: <bdi>${escapeHtml(exam.totalMarks)}</bdi></span>
            <span>المصححون: <bdi>${escapeHtml(exam.examiners)}</bdi></span>
          </div>
          <div class="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900 text-sm text-amber-900 dark:text-amber-200 leading-7">
            ${escapeHtml(exam.noteAr)}
          </div>
          <div class="flex flex-wrap gap-2 pt-1">
            ${exam.sections.map(s => `<span class="px-3 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800"><bdi>${escapeHtml(s.title)}</bdi> [${escapeHtml(s.marks)}m]</span>`).join("")}
          </div>
        </section>

        <div class="space-y-4">
          ${exam.questions.map((q, i) => renderQuestionCard(q, { index: i })).join("")}
        </div>
      </div>
    `;
  }

  function renderMockFinal() {
    const lastThree = (DATA.exams || []).filter(e => ["final-summer-2025", "final-jan-2025", "final-jan-2024"].includes(e.id));
    const exam = lastThree.find(e => e.id === mockState.activeExamId) || lastThree[0];

    return `
      <div class="space-y-5">
        <section data-scroll-anim="fade-up" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-2xl font-bold">وضع الامتحان التجريبي (<bdi>Mock Final</bdi>)</h2>
              <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">نفس أقسام ودرجات آخر 3 فاينالات — الإجابات مخفية لحد ما تضغط إنهاء وتصحيح.</p>
            </div>
            <select onchange="window.OS_APP.selectMockExam(this.value)" class="px-3.5 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 text-sm font-bold">
              ${lastThree.map(e => `<option value="${e.id}" ${e.id === exam.id ? "selected" : ""}>${escapeHtml(e.title)} (${e.totalMarks} marks)</option>`).join("")}
            </select>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <button type="button" onclick="window.OS_APP.toggleMockReveal()" class="px-5 min-h-[44px] rounded-xl text-sm font-bold transition-colors ${mockState.revealed ? "bg-slate-700 text-white hover:bg-slate-800" : "bg-emerald-600 text-white hover:bg-emerald-700"}">
              ${mockState.revealed ? "إخفاء كل الحلول تاني" : "أنهيت الامتحان — اظهر كل الحلول للتصحيح"}
            </button>
            <button type="button" onclick="window.OS_APP.clearMockNotes()" class="px-4 min-h-[44px] rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">مسح مسوداتي</button>
          </div>

          <div class="flex flex-wrap gap-2">
            ${exam.sections.map(s => `<span class="px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200"><bdi>${escapeHtml(s.title)}</bdi> — [${escapeHtml(s.marks)} Marks]</span>`).join("")}
          </div>
        </section>

        <div class="space-y-4">
          ${exam.questions.map((q, i) => renderQuestionCard(q, { index: i, hideSolution: !mockState.revealed, defaultOpen: mockState.revealed, mockInput: true })).join("")}
        </div>
      </div>
    `;
  }

  function renderDrills() {
    const drills = DATA.drills || [];
    return `
      <div class="space-y-6">
        <section data-scroll-anim="fade-up" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6">
          <h2 class="text-2xl font-bold mb-1.5">تدريبات المسائل الحسابية والمولدات (${drills.length} أنواع)</h2>
          <p class="text-sm text-slate-600 dark:text-slate-300 leading-7">كل نوع فيه: (1) مثال محلول خطوة بخطوة، (2) مسألة تدريب خطواتها مخفية، (3) مولد حتمي يعمل أرقام جديدة ويحسب خطوات الحل الدقيقة.</p>
        </section>

        ${drills.map((d, idx) => {
          const gen = generatedSamples[d.id];
          return `
            <section data-scroll-anim="fade-up" data-delay="${Math.min(idx * 50, 200)}" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-5 sm:p-6 space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3.5">
                <div>
                  <h3 class="text-lg font-bold"><bdi>${escapeHtml(d.title)}</bdi></h3>
                  <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5"><bdi>${escapeHtml(d.lecture)}</bdi> • ${escapeHtml(d.descriptionAr)}</div>
                </div>
                ${priorityBadge(d.priority)}
              </div>

              <!-- 1. Solved Example -->
              <div class="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900 space-y-2.5">
                <div class="font-bold text-sm text-emerald-800 dark:text-emerald-300">أولاً: مثال محلول خطوة بخطوة (<bdi>${escapeHtml(d.solvedExample.title)}</bdi>)</div>
                <p class="ltr-block text-sm font-mono bg-white/90 dark:bg-slate-950/70 p-3 rounded-xl border border-emerald-100 dark:border-emerald-900">${escapeHtml(d.solvedExample.promptEn)}</p>
                <ol class="list-decimal list-inside space-y-1.5 text-sm text-slate-800 dark:text-slate-200 leading-7">
                  ${d.solvedExample.stepsAr.map(s => `<li>${renderAr(s)}</li>`).join("")}
                </ol>
                <div class="ltr-block font-mono text-sm font-bold text-emerald-900 dark:text-emerald-200 pt-1">${escapeHtml(d.solvedExample.answerEn)}</div>
              </div>

              <!-- 2. Practice Problem -->
              <div class="p-4 rounded-xl bg-slate-50/90 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700 space-y-2.5">
                <div class="font-bold text-sm text-indigo-700 dark:text-indigo-300">ثانياً: مسألة للتدريب (الخطوات مخفية)</div>
                <p class="ltr-block text-sm font-mono bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-700">${escapeHtml(d.practiceProblem.promptEn)}</p>
                <button type="button" onclick="document.getElementById('prac-${d.id}').classList.toggle('hidden')" class="px-4 min-h-[38px] rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors">إظهار / إخفاء خطوات الحل</button>
                <div id="prac-${d.id}" class="hidden space-y-1.5 pt-2 text-sm">
                  <ol class="list-decimal list-inside space-y-1.5 leading-7">
                    ${d.practiceProblem.stepsAr.map(s => `<li>${renderAr(s)}</li>`).join("")}
                  </ol>
                  <div class="ltr-block font-mono font-bold text-emerald-700 dark:text-emerald-300 pt-1">${escapeHtml(d.practiceProblem.answerEn)}</div>
                </div>
              </div>

              <!-- 3. Generator -->
              <div class="p-4 rounded-xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-200/80 dark:border-indigo-900 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="font-bold text-sm text-indigo-800 dark:text-indigo-300">ثالثاً: مولّد مسائل حتمي (<bdi>Random Generator</bdi>)</div>
                  <button type="button" onclick="window.OS_APP.runGenerator('${d.id}')" class="px-4 min-h-[40px] rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors">🎲 توليد مسألة جديدة</button>
                </div>
                ${gen ? `
                  <div class="space-y-3">
                    <div class="font-bold text-sm"><bdi>${escapeHtml(gen.title)}</bdi></div>
                    <p class="ltr-block text-sm bg-white dark:bg-slate-950 p-3.5 rounded-xl border border-indigo-100 dark:border-indigo-900">${escapeHtml(gen.promptEn)}</p>
                    <div class="overflow-x-auto">
                      <table class="ltr-table w-full text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                        <thead class="bg-slate-100 dark:bg-slate-800">
                          <tr>${gen.tableHeaders.map(h => `<th class="p-2.5 border border-slate-200 dark:border-slate-700">${escapeHtml(h)}</th>`).join("")}</tr>
                        </thead>
                        <tbody>
                          ${gen.tableRows.map(row => `<tr>${row.map(c => `<td class="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">${escapeHtml(c)}</td>`).join("")}</tr>`).join("")}
                        </tbody>
                      </table>
                    </div>
                    <button type="button" onclick="document.getElementById('gen-sol-${d.id}').classList.toggle('hidden')" class="px-4 min-h-[38px] rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors">إظهار / إخفاء الحل والخطوات</button>
                    <div id="gen-sol-${d.id}" class="hidden space-y-3 pt-2">
                      <ul class="ltr-block space-y-1 text-xs font-mono bg-white dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                        ${gen.steps.map(s => `<li>• ${escapeHtml(s)}</li>`).join("")}
                      </ul>
                      <div class="overflow-x-auto">
                        <table class="ltr-table w-full text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                          <thead class="bg-emerald-50 dark:bg-emerald-950/50">
                            <tr>${gen.resultHeaders.map(h => `<th class="p-2.5 border border-slate-200 dark:border-slate-700">${escapeHtml(h)}</th>`).join("")}</tr>
                          </thead>
                          <tbody>
                            ${gen.resultRows.map(row => `<tr>${row.map(c => `<td class="p-2.5 border border-slate-200 dark:border-slate-700 font-mono">${escapeHtml(c)}</td>`).join("")}</tr>`).join("")}
                          </tbody>
                        </table>
                      </div>
                      <div class="ltr-block font-mono text-xs font-bold text-emerald-800 dark:text-emerald-300">${escapeHtml(gen.answerEn)}</div>
                    </div>
                  </div>
                ` : `<p class="text-xs text-slate-500">اضغط على "توليد مسألة جديدة" لإنشاء تمرين بأرقام جديدة.</p>`}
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
      <div class="space-y-5">
        <section data-scroll-anim="fade-up" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-2xl font-bold">أخطائي للمراجعة (${wrongList.length})</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">كل سؤال علّمته "غلط" هيفضل هنا لحد ما تحله وتعلّمه "صح".</p>
          </div>
          ${wrongList.length ? `<button type="button" onclick="window.OS_APP.clearMistakes()" class="px-4 min-h-[38px] rounded-xl text-xs font-semibold border border-rose-300 text-rose-700 dark:border-rose-800 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors">مسح القائمة</button>` : ""}
        </section>
        <div class="space-y-4">
          ${wrongList.length ? wrongList.map((q, i) => renderQuestionCard(q, { index: i })).join("") : `<div data-scroll-anim="zoom-in" class="p-10 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">مفيش أسئلة في قائمة أخطائك حاليًا. علّم أي سؤال بـ "✕ غلط" عشان يظهر هنا للمراجعة.</div>`}
        </div>
      </div>
    `;
  }

  function renderSingleQuestion(qId) {
    const q = QUESTION_MAP[qId];
    if (!q) return `<div class="p-6 bg-white dark:bg-slate-900 rounded-2xl">السؤال غير موجود.</div>`;
    return `
      <div class="space-y-4">
        <a href="#/exam/${q.examId}" class="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">← العودة إلى ${escapeHtml(q.examName)}</a>
        ${renderQuestionCard(q, { defaultOpen: true })}
      </div>
    `;
  }

  function renderLecturesHub() {
    const lectures = (DATA.lectures || []).slice().sort((a, b) => a.order - b.order);
    return `
      <div class="space-y-6">
        <section data-scroll-anim="fade-up" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6 space-y-2">
          <h2 class="text-2xl font-bold">المحاضرات العشر مرتبة حسب أولوية الامتحان</h2>
          <p class="text-sm text-slate-600 dark:text-slate-300 leading-7">الترتيب يبدأ بالمحاضرات الأعلى وزنًا في الفاينال (<bdi>High Priority</bdi>) ثم المتوسطة والمنخفضة. كل محاضرة فيها: الأسئلة المتوقعة، شرح مبسط بالمثال والتعريف الإنجليزي والرسومات والأخطاء الشائعة، جداول مقارنة، وملخص صفحة واحدة.</p>
        </section>

        <div class="grid sm:grid-cols-2 gap-4">
          ${lectures.map((l, idx) => `
            <a href="#/lecture/${l.id}" data-scroll-anim="fade-up" data-delay="${Math.min(idx * 45, 225)}" class="block p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-400 shadow-xs hover:shadow-md transition-all space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2.5 py-0.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"><bdi>${escapeHtml(l.code)}</bdi></span>
                ${priorityBadge(l.priority)}
              </div>
              <div class="font-bold text-base">${escapeHtml(l.titleAr)}</div>
              <div class="text-xs text-slate-500 dark:text-slate-400 ltr-block">${escapeHtml(l.title)}</div>
              <div class="text-xs font-semibold text-indigo-600 dark:text-indigo-400">الوزن بالامتحانات: <bdi>${escapeHtml(l.examWeight)}</bdi></div>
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
      <div class="space-y-6">
        <section data-scroll-anim="fade-up" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <a href="#/lectures" class="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">← كل المحاضرات</a>
            <div class="flex items-center gap-2">
              <span class="text-xs font-semibold text-slate-500"><bdi>${escapeHtml(lec.examWeight)}</bdi></span>
              ${priorityBadge(lec.priority)}
            </div>
          </div>
          <h2 class="text-2xl font-bold"><bdi>${escapeHtml(lec.code)}</bdi> — ${escapeHtml(lec.titleAr)}</h2>
          <p class="text-sm text-slate-500 dark:text-slate-400 ltr-block">${escapeHtml(lec.title)}</p>
        </section>

        <section data-scroll-anim="fade-up" data-delay="60" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6 space-y-3">
          <h3 class="font-bold text-lg">الأسئلة المتوقعة في الفاينال</h3>
          <div class="space-y-2">
            ${lec.expectedQuestions.map(eq => `
              <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
                <div class="font-semibold text-sm"><bdi>${escapeHtml(eq.title)}</bdi></div>
                <div class="flex flex-wrap items-center gap-2">
                  ${priorityBadge(eq.priority)}
                  <span class="text-xs text-slate-500 dark:text-slate-400"><bdi>${escapeHtml(eq.exams.join(" • "))}</bdi></span>
                </div>
              </div>
            `).join("")}
          </div>
        </section>

        <div class="space-y-4">
          ${lec.topics.map((t, idx) => `
            <section data-scroll-anim="fade-up" data-delay="${Math.min(idx * 50, 200)}" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6 space-y-3.5">
              <h3 class="font-bold text-lg text-indigo-700 dark:text-indigo-300">${idx + 1}. <bdi>${escapeHtml(t.title)}</bdi></h3>
              <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <div class="font-bold text-xs text-slate-500 mb-1">الفكرة ببساطة</div>
                <div class="leading-8">${renderAr(t.ideaAr)}</div>
              </div>
              <div class="p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/50">
                <div class="font-bold text-xs text-blue-700 dark:text-blue-300 mb-1">مثال تطبيقي</div>
                <div class="leading-8">${renderAr(t.exampleAr)}</div>
              </div>
              <div class="p-4 rounded-xl bg-slate-100/80 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div class="font-bold text-xs text-slate-500 mb-1">التعريف العلمي (<bdi>Technical Definition</bdi>)</div>
                <p class="ltr-block text-sm font-mono leading-relaxed">${escapeHtml(t.definitionEn)}</p>
              </div>
              ${t.diagramAscii ? `
                <div>
                  <div class="font-bold text-xs text-slate-500 mb-1">رسم توضيحي (<bdi>Diagram</bdi>)</div>
                  <pre class="ltr-block whitespace-pre-wrap text-xs sm:text-sm font-mono bg-slate-900 text-emerald-300 p-4 rounded-xl overflow-x-auto">${escapeHtml(t.diagramAscii)}</pre>
                </div>
              ` : ""}
              <div class="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-900/50">
                <div class="font-bold text-xs text-amber-800 dark:text-amber-300 mb-1">أخطاء شائعة</div>
                <div class="leading-7">${renderAr(t.commonMistakesAr)}</div>
              </div>
            </section>
          `).join("")}
        </div>

        ${(lec.comparisons || []).map(cmp => `
          <section data-scroll-anim="fade-up" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6 space-y-3">
            <h3 class="font-bold text-lg">مقارنة: <bdi>${escapeHtml(cmp.title)}</bdi></h3>
            <div class="overflow-x-auto">
              <table class="ltr-table w-full text-sm border border-slate-200 dark:border-slate-700">
                <thead class="bg-slate-100 dark:bg-slate-800">
                  <tr>${cmp.headers.map(h => `<th class="p-3 border border-slate-200 dark:border-slate-700">${escapeHtml(h)}</th>`).join("")}</tr>
                </thead>
                <tbody>
                  ${cmp.rows.map(row => `<tr>${row.map(c => `<td class="p-3 border border-slate-200 dark:border-slate-700">${escapeHtml(c)}</td>`).join("")}</tr>`).join("")}
                </tbody>
              </table>
            </div>
          </section>
        `).join("")}

        <section data-scroll-anim="zoom-in" class="bg-emerald-50/70 dark:bg-emerald-950/25 rounded-2xl border border-emerald-200/80 dark:border-emerald-900 p-6 space-y-2">
          <h3 class="font-bold text-lg text-emerald-800 dark:text-emerald-300">ملخص الصفحة الواحدة (<bdi>One-Page Summary</bdi>)</h3>
          <div class="leading-8">${renderAr(lec.summaryAr)}</div>
        </section>

        <section data-scroll-anim="fade-up" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-bold text-lg">أسئلة الامتحانات السابقة على <bdi>${escapeHtml(lec.code)}</bdi> (${relatedQs.length})</h3>
            <span class="text-xs text-slate-500 dark:text-slate-400">كل الأسئلة موجودة هنا بالشرح والإجابة النموذجية</span>
          </div>
          ${relatedQs.length ? `
            <div class="flex flex-wrap gap-2 pb-2">
              ${relatedQs.map(q => `<button type="button" onclick="document.getElementById('qcard-${q.id}')?.scrollIntoView({behavior:'smooth', block:'start'})" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-indigo-100 dark:bg-slate-800 dark:hover:bg-indigo-950 border border-slate-200 dark:border-slate-700 transition-colors"><bdi>${escapeHtml(q.examName)} — ${escapeHtml(q.questionNumber)}</bdi></button>`).join("")}
            </div>
          ` : `<p class="text-sm text-slate-500 dark:text-slate-400">لا توجد أسئلة امتحانات سابقة مباشرة على هذه المحاضرة (مغطاة نظريًا في الشرح أعلاه).</p>`}
        </section>

        ${relatedQs.length ? `
          <div class="space-y-4">
            ${relatedQs.map((q, i) => renderQuestionCard(q, { index: i })).join("")}
          </div>
        ` : ""}
      </div>
    `;
  }

  function renderCheatSheet() {
    const sections = DATA.cheatSheet || [];
    return `
      <div class="space-y-5">
        <section data-scroll-anim="fade-up" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6">
          <h2 class="text-2xl font-bold mb-1.5">ورقة القوانين والملخص السريع (<bdi>Cheat Sheet</bdi>)</h2>
          <p class="text-sm text-slate-600 dark:text-slate-300 leading-7">كل القوانين والأنماط وقواعد حل المسائل للـ 10 محاضرات في مكان واحد للمراجعة ليلة الامتحان.</p>
        </section>
        ${sections.map((sec, idx) => `
          <section data-scroll-anim="fade-up" data-delay="${Math.min(idx * 60, 240)}" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6 space-y-3">
            <h3 class="font-bold text-lg text-indigo-700 dark:text-indigo-300">${escapeHtml(sec.title)}</h3>
            <ul class="ltr-block space-y-2.5 text-sm font-mono bg-slate-50 dark:bg-slate-950/70 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 leading-relaxed">
              ${sec.items.map(it => `<li>• ${escapeHtml(it)}</li>`).join("")}
            </ul>
          </section>
        `).join("")}
      </div>
    `;
  }

  function renderStudyPlan() {
    const plan = DATA.studyPlan || [];
    return `
      <div class="space-y-5">
        <section data-scroll-anim="fade-up" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6">
          <h2 class="text-2xl font-bold mb-1.5">خطة المذاكرة اليومية (6 أيام قبل الفاينال)</h2>
          <p class="text-sm text-slate-600 dark:text-slate-300 leading-7">خطة عملية مركّزة على التدريب وحل الامتحانات، مرتبة من الأعلى وزنًا في الدرجات (<bdi>L07, L04, L05</bdi>) لحد ليلة الامتحان.</p>
        </section>
        <div class="space-y-4">
          ${plan.map((item, idx) => `
            <section data-scroll-anim="fade-up" data-delay="${Math.min(idx * 50, 250)}" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6 space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h3 class="font-bold text-lg text-indigo-700 dark:text-indigo-300">${escapeHtml(item.day)}</h3>
                <span class="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"><bdi>${escapeHtml(item.focus)}</bdi></span>
              </div>
              <ul class="list-disc list-inside space-y-1.5 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-8">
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
    initScrollAnimations(root);
  }

  window.OS_APP = {
    mark: setQuestionStatus,
    toggleSol: function (qId) {
      const el = document.getElementById("sol-" + qId);
      if (el) el.classList.toggle("hidden");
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
      renderCurrentRoute();
    },
    toggleMockReveal: function () {
      mockState.revealed = !mockState.revealed;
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
        generatedSamples[drillId] = d.generate();
        renderCurrentRoute({ preserveScroll: true });
        const sol = document.getElementById("gen-sol-" + drillId);
        if (sol) sol.classList.add("hidden");
      }
    },
    clearMistakes: function () {
      Object.keys(statusMap).forEach(k => {
        if (statusMap[k] === "wrong") delete statusMap[k];
      });
      saveStatus();
      renderCurrentRoute();
    }
  };

  window.addEventListener("hashchange", () => renderCurrentRoute());
  initTheme();
  initMobileMenu();
  initBackToTop();
  renderCurrentRoute();
})();
