window.OS_DATA = window.OS_DATA || {};

window.OS_DATA.cheatSheet = [
  {
    title: "1. وحدات الذاكرة وترجمة العناوين (L03 & L04)",
    items: [
      "Powers of 2: 1 KB = 2^10 (1024), 1 MB = 2^20, 1 GB = 2^30, 1 TB = 2^40.",
      "Paging Address Split: Offset bits = log2(Page Size) | Page# bits = VA bits - Offset bits | Frame# bits = PA bits - Offset bits.",
      "Segmentation Check: ALWAYS verify (Offset < Length) BEFORE computing Physical Address = Base + Offset! (If Offset >= Length -> Trap / Segment Fault).",
      "Combined Seg-Paging: Logical Address = [ Seg# (log2 #segs) | Page# (log2 #entries per seg PT) | Offset (log2 PageSize) ].",
      "Multi-Level Paging: Max entries/table = PageSize / PTESize -> Max bits/level = log2(Max entries). Min levels = ceil(VPN_bits / Max_bits_per_level).",
      "Page Table Internal Fragmentation: Top-level bits = VPN_bits - (levels - 1) * max_bits_per_level -> Top_entries = 2^(top_bits) -> Frag = PageSize - (Top_entries * PTESize).",
      "Inverted Page Table: #entries = RAM_Size / Page_Size (FIXED regardless of #processes!). Chain pointer bits = log2(#entries). Entry = Page# + PID + Control + Chain."
    ]
  },
  {
    title: "2. زمن الوصول للذاكرة والـ TLB واستبدال الصفحات (L04 & L05)",
    items: [
      "TLB Hit Time = T_TLB + T_RAM (1 RAM ref for content).",
      "TLB Miss (k-level PT, no PF) = T_TLB + k * T_RAM + T_RAM (k+1 RAM refs).",
      "EMAT = P(TLB_hit) * T_hit + (1 - P(TLB_hit)) * T_miss (expand with P(PF) if non-zero!).",
      "Disk Reads = # Page Faults during execution (pre-paged pages at load-time do NOT count as faults; in Page Buffering subtract any in-RAM Reclaims!).",
      "Disk Writes = # times a MODIFIED (dirty, 'w') page is evicted from RAM (0 in Page Buffering until Modified List fills up!).",
      "Clock Rule: Pointer advances ONLY on Page Fault, NEVER on Hit! On Hit: set u = 1 only. New/loaded page starts with u = 1.",
      "Modified Clock Order: Pass 1 looks for (u=0, m=0) without clearing u; Pass 2 looks for (u=0, m=1) clearing u=1 -> 0; repeat Pass 1 then Pass 2."
    ]
  },
  {
    title: "3. جدولة المعالج الواحد والمتعدد (L06 & L10)",
    items: [
      "Turnaround (TaT) = Finish - Arrival | Normalized TaT (nTaT) = TaT / Service.",
      "Wait Time = TaT - Service (or TaT - Total_CPU - Total_I/O when I/O bursts exist).",
      "CPU Utilization (%) = (Total CPU Busy Time / Total Makespan) * 100%.",
      "HRRN Priority: Response Ratio = (Wait + Service) / Service (Non-preemptive, no starvation).",
      "Exponential Service Estimation: S_{t+1} = alpha * T_t + (1 - alpha) * S_t.",
      "VRR (Virtual RR): I/O completion -> Auxiliary Queue (higher priority than Ready Q); runs 1 quantum max; timeout -> back to Ready Queue.",
      "Multi-CPU Tie-Breaker: If >1 CPU is free, ALWAYS assign to the lowest-numbered CPU first (CPU1 before CPU2).",
      "Max Useful CPUs: Plot [Arrival, Arrival + Service] for each process and find the maximum concurrent overlap at any time.",
      "Gang Scheduling CPU Waste (%) = (Idle CPU-time / (Total_Time * #CPUs)) * 100%."
    ]
  },
  {
    title: "4. قوالب الـ Semaphores والـ Deadlocks (L07 & L09)",
    items: [
      "Semaphore Arithmetic: S_final = S_init - (#completed waits) + (#completed signals). If S < 0, |S| = #blocked processes in S.queue.",
      "Semaphore Coding Checklist: (1) List Global Variables, (2) List Semaphores + Initial Values, (3) Separate mutex=1 per independent queue/counter, (4) Use sem=0 for precedence/sync, (5) Use array done[ID]=0 for 1-to-1 fairness, (6) Put completion signal() OUTSIDE if() branches!",
      "Max Deadlock-Free Processes: n * (k - 1) + 1 <= R  ==>  n_max = floor((R - 1) / (k - 1)).",
      "Banker's Algorithm: Need = Max - Alloc; Available = Total - sum(Alloc). If request granted tentatively: Work = Avail - Req, Alloc += Req, Need -= Req. If no safe sequence -> DENY & BLOCK process (NOT Exit!).",
      "Deadlock Detection: Processes with Alloc == 0 are NOT deadlocked (mark Finish=true immediately); iteratively satisfy Request <= Work."
    ]
  }
];

window.OS_DATA.studyPlan = [
  {
    day: "اليوم 1 — التزامن والـ Semaphores (أكبر وزن: 12–16 درجة في كل فاينال)",
    focus: "L07 (+ أساسيات L02 Spinlocks)",
    tasks: [
      "راجع صفحة محاضرة L07 وتأكد من فهم الـ 4 أنماط للحل (Mutex, Capacity, Precedence, Fairness Array).",
      "حل 3 مسائل كتابة كود كاملة بإيدك من امتحانات الفاينال: Jan 2025 Q3B، Jan 2024 Q3B، Feb 2022 Q3B، وبعدين قارن بالكود النموذجي.",
      "حل مسائل التتبع: Summer 2025 Q1.1, Q1.4, Q4A و Jan 2025 Q1B، وجرّب مولد التداخل رقم 8 في صفحة التدريبات."
    ]
  },
  {
    day: "اليوم 2 — الذاكرة الافتراضية HW & OS (ثاني أكبر وزن: 10–13 درجة مضمونة 7/7)",
    focus: "L04 + L05",
    tasks: [
      "راجع محاضرة L04 و L05 والفرق الدقيق بين disk reads, disk writes, RAM refs, و Page Buffering Reclaim.",
      "حل كل أسئلة Q2B و Q2C من: Summer 2025، Jan 2025، Jan 2024، Midterm V1 & Retake (بملاحظات الأخطاء المطبعية).",
      "اتدرب بـ 5 جولات على مولدات رقم 5 (Multi-level)، 6 (TLB)، و 7 (LRU / Clock)."
    ]
  },
  {
    day: "اليوم 3 — الذاكرة الفعلية وحالات العملية والـ Syscall (7–10 درجات)",
    focus: "L03 + L02",
    tasks: [
      "راجع محاضرة L03 (Paging, Segmentation, Dynamic Partitioning, Buddy System, Combined Seg-Paging) ومقارنة سلايد 75.",
      "راجع محاضرة L02 (أسباب الـ 7-state transitions نصًا + خطوات H/W vs OS في الـ System Call + TCB & Stack).",
      "حل كل أسئلة Q1A/Q1B و Q2A من الـ 5 فاينالات، واستخدم مولد رقم 3 و 4."
    ]
  },
  {
    day: "اليوم 4 — جدولة المعالج الواحد والمتعدد (12–15 درجة في كل فاينال)",
    focus: "L06 + L10",
    tasks: [
      "راجع محاضرة L06 (SRT with I/O, Priority, MLFQ, VRR) و L10 (Dynamic SPN/SRT, Max CPUs, Gang Uniform + CPU Waste%).",
      "حل بإيدك المسائل التقيلة: Summer 2025 Q2A & Q2B، Jan 2025 Q1C & Q1D، Jan 2024 Q1C & Q1D، Jan 2023 Q1C، Feb 2022 Q1B.",
      "اتدرب بمولد رقم 1 و 2 لحد ما توصل لـ 0 أخطاء في الـ Gantt."
    ]
  },
  {
    day: "اليوم 5 — الاختناقات (Deadlocks) + الموضوعات المتوسطة والمنخفضة (6–9 درجات)",
    focus: "L09 + L01 + L08",
    tasks: [
      "راجع محاضرة L09: Banker's, RAG cycle direction, Prevention (Linear Ordering), Max-n formula, و Detection.",
      "حل كل أسئلة Q3A في Jan 2025, Jan 2024, Jan 2023, Feb 2022 ومولد رقم 9.",
      "اقرأ ملخص L01 (Illusionist vs Governor + Process vs Thread) و L08 (Message Passing table) ومولد رقم 10."
    ]
  },
  {
    day: "اليوم 6 (ليلة الامتحان) — امتحانان تجريبيان + تصفير قائمة أخطائي",
    focus: "Mock Finals + My Mistakes + Cheat Sheet",
    tasks: [
      "ادخل وضع Mock Final واحل Final Jan 2025 كامل في ساعتين من غير ما تفتح الإجابات.",
      "صحح لنفسك وعلّم الغلطات بـ '✕ غلط'، ثم ادخل على صفحة 'أخطائي للمراجعة' وراجع كل بند فيها.",
      "احل Final Summer 2025 أو Final Jan 2024 بنفس الطريقة، واختم بمرور سريع على ورقة القوانين (Cheat Sheet)."
    ]
  }
];
