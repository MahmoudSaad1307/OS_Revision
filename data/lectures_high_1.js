window.OS_DATA = window.OS_DATA || {};
window.OS_DATA.lectures = window.OS_DATA.lectures || [];

window.OS_DATA.lectures.push(
  {
    id: "L07",
    order: 1,
    code: "L07",
    title: "Concurrency I — Mutual Exclusion & Semaphores",
    titleAr: "التزامن 1 — المنع المتبادل والـ Semaphores",
    priority: "High",
    examWeight: "12–16 Marks (6/6 Finals)",
    expectedQuestions: [
      { title: "Semaphore Coding Problem (Protection + Synchronization + Fairness)", priority: "High", exams: ["Jan 2026 Q3B", "Summer 2025 Q4B", "Jan 2025 Q3B", "Jan 2024 Q3B", "Jan 2023 Q3B", "Feb 2022 Q3B"] },
      { title: "Variable Interleaving Possible Values / Semaphore & SleepLock Trace", priority: "High", exams: ["Jan 2026 Q3A.2", "Summer 2025 Q1.1, Q1.4, Q4A"] },
      { title: "Concurrency MCQs (Mutual Exclusion, Race Condition, Software Construct)", priority: "Medium", exams: ["Summer 2025 Q1.6", "Jan 2023 Q1A.3"] }
    ],
    topics: [
      {
        title: "Concurrency, Race Condition & Mutual Exclusion",
        ideaAr: "لما أكتر من <bdi>thread</bdi> أو <bdi>process</bdi> يقرأوا ويكتبوا على نفس المتغير المشترك في نفس الوقت، النتيجة بتتوقف على ترتيب التشغيل العشوائي من الـ <bdi>scheduler</bdi> — ده اسمه <bdi>Race Condition</bdi>. الحل إننا نحوط الجزء اللي بيلمس المتغير المشترك (<bdi>Critical Section</bdi>) بحيث عملية واحدة بس تدخله في اللحظة (<bdi>Mutual Exclusion</bdi>).",
        exampleAr: "في <bdi>Summer 2025 Q4A</bdi>: لو <bdi>M=10</bdi> وعمليتين واحدة بتعمل <bdi>M=M*2</bdi> والتانية <bdi>M=M+1</bdi> على سطرين (قراءة ثم كتابة) بدون حماية، بيطلع 4 قيم مختلفة (<bdi>11, 20, 21, 22</bdi>).",
        definitionEn: "Race Condition: A situation where multiple processes/threads read and write shared data items concurrently and the final result depends on the execution order. Mutual Exclusion: Requirement that when one process is executing in its critical section, no other process is allowed to execute in its critical section.",
        diagramAscii: "Thread A:  Read(X=5) -----> Y=10 -----> Write(X=10)\nThread B:         Read(X=5) -> Z=6 -------------> Write(X=6)  [Race!]",
        commonMistakesAr: "الافتراض إن سطر زي `X = X + 1` بيتم في خطوة واحدة! في الحقيقة بيتقسم في الـ CPU لـ Load و Add و Store، وممكن يحصل <bdi>context switch</bdi> في النص."
      },
      {
        title: "Hardware Locks vs OS Semaphores",
        ideaAr: "الـ <bdi>SpinLock</bdi> (عن طريق <bdi>Exchange / Test-and-Set</bdi>) بيشتغل في الـ <bdi>user mode</bdi> وبيلف في <bdi>busy-waiting</bdi>؛ أما الـ <bdi>Semaphore</bdi> فده أداة من الـ <bdi>OS</bdi> فيها عداد <bdi>count</bdi> وطابور انتظار <bdi>queue</bdi>: <bdi>wait(s)</bdi> بتنقص 1 ولو بقى سالب بتنيم العملية (<bdi>blocked</bdi>) بدون استهلاك <bdi>CPU</bdi>، و <bdi>signal(s)</bdi> بتزود 1 وتصحّي عملية من الطابور.",
        exampleAr: "لو <bdi>S = 7</bdi> واتنفذ 20 <bdi>wait</bdi> و 15 <bdi>signal</bdi>، القيمة النهائية = <bdi>7 - 20 + 15 = 2</bdi> (<bdi>Summer 2025 Q1.1</bdi>). لو القيمة سالبة مثلاً <bdi>-3</bdi> فده معناه فيه 3 عمليات مستنية في الطابور.",
        definitionEn: "Semaphore: An integer value used for signaling among processes with three atomic operations: initialize, wait (semWait: decrements count; blocks process if count < 0), and signal (semSignal: increments count; wakes one blocked process if count <= 0).",
        diagramAscii: "semWait(s):  s.count--; if (s.count < 0) { enqueue(s.queue); block(); }\nsemSignal(s): s.count++; if (s.count <= 0) { p = dequeue(s.queue); ready(p); }",
        commonMistakesAr: "1) وضع <bdi>signal(mutex)</bdi> قبل <bdi>wait(mutex)</bdi> يبوظ الـ mutual exclusion. 2) عكس ترتيب <bdi>wait(full)</bdi> و <bdi>wait(mutex)</bdi> في Producer-Consumer بيعمل <bdi>Deadlock</bdi>!"
      },
      {
        title: "4 Standard Semaphore Coding Patterns (Exam Blueprint)",
        ideaAr: "كل أسئلة البرمجة الـ 12 درجة في الفاينال بتتحل بـ 4 أنماط ثابتة: (1) <bdi>Mutex = 1</bdi> لحماية طابور أو عداد أو <bdi>random()</bdi>؛ (2) <bdi>Capacity = N</bdi> لتحديد الحد الأقصى في المكان؛ (3) <bdi>Precedence / Dependency = 0</bdi> لترتيب خطوات (<bdi>A -> B</bdi>) أو انتظار النهاية (<bdi>done = 0</bdi>)؛ (4) <bdi>Fairness Array: finished[ID] = 0</bdi> عشان كل عميل/عملية تاخد إشارتها هي بالذات.",
        exampleAr: "في <bdi>Jan 2025 Q3B</bdi> (حجز الطيران): فصلنا <bdi>mutex_A = 1</bdi> عن <bdi>mutex_B = 1</bdi> عشان موظفين مختلفين يشتغلوا بالتوازي، واستخدمنا <bdi>cust_done[1..100] = {0}</bdi> للـ <bdi>Fairness</bdi>.",
        definitionEn: "Semaphore Design Rules: (1) Separate mutex per independent shared resource to maximize concurrency. (2) Always place completion signal() outside conditional branches (if) when downstream threads wait unconditionally. (3) Never wrap recursive functions inside a mutex.",
        diagramAscii: "Protection:      wait(mutex);  /* CS */  signal(mutex);\nSync (A -> B):   A: work(); signal(sem);  |  B: wait(sem); work();\nFairness (ID):   Producer: signal(done[id]);  |  Client(id): wait(done[id]);",
        commonMistakesAr: "1) حط `signal(done)` جوا `if` فيحصل Deadlock لو الشرط ماحصلش (<bdi>Jan 2024 Q3B</bdi>). 2) حط `wait(mutex)` جوا دالة Recursive (<bdi>Jan 2023 Q3B</bdi>). 3) عدم فصل `mutex` لكل طابور مستقل فيقلل التوازي."
      }
    ],
    comparisons: [
      {
        title: "Hardware Locks vs OS Semaphores",
        headers: ["Aspect", "Interrupt Disable", "SpinLock (xchg)", "SleepLock / Semaphore"],
        rows: [
          ["Busy Waiting?", "No (disables interrupts)", "Yes (burns CPU)", "No (sleeps in queue)"],
          ["Works on Multi-CPU?", "No (disables 1 CPU only)", "Yes", "Yes"],
          ["Usable by User Code?", "No (Kernel only)", "Yes", "Yes (via OS syscall)"],
          ["Best Use Case", "Very short kernel CS", "Short CS on Multi-CPU", "Long CS & Synchronization"]
        ]
      }
    ],
    summaryAr: "ملخص L07 في صفحة واحدة: (1) أي متغير مشترك أو دالة غير آمنة (زي <bdi>InfoQueue</bdi> أو <bdi>random</bdi>) يتحمي بـ <bdi>mutex = 1</bdi> مستقل عشان التوازي. (2) أي ترتيب أو انتظار يتحل بـ <bdi>semaphore = 0</bdi>، ولو فيه 1-to-1 رد لعميل معين اعمل مصفوفة <bdi>done[ID] = 0</bdi> للـ <bdi>Fairness</bdi>. (3) اذكر دايمًا الـ <bdi>Global Variables</bdi> والـ <bdi>Semaphores + Initial Values</bdi> قبل الدوال. (4) تأكد إن مسارات الـ <bdi>if/else</bdi> مبتعملش skip لـ <bdi>signal</bdi> حد مستنيه!"
  },
  {
    id: "L05",
    order: 2,
    code: "L05",
    title: "Virtual Memory — OS Role (Replacement & Buffering)",
    titleAr: "الذاكرة الافتراضية — دور نظام التشغيل",
    priority: "High",
    examWeight: "4–6 Marks (9/9 Exams)",
    expectedQuestions: [
      { title: "Pre-paging + LRU/Clock: Faults, Final RS, Disk Reads & Writes", priority: "High", exams: ["Jan 2026 Q2C", "Summer 2025 Q3C", "Jan 2025 Q2C", "Jan 2024 Q2C", "Feb 2022 Q2C", "Midterm 2026 2C", "Midterm V1 2C", "Midterm Retake 2C"] },
      { title: "Page Buffering Effect on Disk Reads & Writes", priority: "High", exams: ["Jan 2024 Q2C.3", "Feb 2022 Q2C.3"] },
      { title: "Normal Clock & Modified Clock Trace (Used & Modified Bits)", priority: "High", exams: ["Jan 2023 Q2C", "Midterm Retake 2C", "Sheet 3 Q5"] }
    ],
    topics: [
      {
        title: "Fetch Policy: Demand Paging vs Pre-paging",
        ideaAr: "هدف الـ <bdi>OS</bdi> الأساسي تقليل عدد مرات الوصول للـ <bdi>Disk</bdi> (لأن الديسك أبطأ بـ 10^5–10^6 مرة من الـ RAM). في <bdi>Demand Paging</bdi> بنحمل الصفحة فقط عند أول طلب ليها؛ في <bdi>Pre-paging</bdi> بنحمل صفحات متوقعة وقت التحميل (<bdi>load-time</bdi>) فبتبقى جاهزة في الـ <bdi>Resident Set</bdi> ومبتعملش <bdi>faults</bdi> لما تتطلب.",
        exampleAr: "في <bdi>Jan 2024 Q2C</bdi>: <bdi>RS=4</bdi> والـ <bdi>pre-paged = {1, 2, 3}</bdi>. لما اتطلبت الصفحة 6 دخلت في المكان الرابع الفاضي الأول من غير ما تطرد حد!",
        definitionEn: "Demand Paging: A page is brought into main memory only when a reference is made to a location on that page. Prepaging: Pages other than the one demanded by a page fault are brought in (e.g., at load-time) to exploit spatial locality.",
        diagramAscii: "Pre-paged {1,2,3} in RS=4:  [ 1 | 2 | 3 | _ ]\nNext ref 6(r) fills slot 4: [ 1 | 2 | 3 | 6 ] (Fault, 0 evictions)",
        commonMistakesAr: "1) خلط `3rd page` (`Page# 2`) بـ `Page# 3`. 2) نسيان إن لو عدد الصفحات الـ pre-paged أصغر من <bdi>RS</bdi> ففيه أماكن فاضية بتتملي الأول قبل الطرد."
      },
      {
        title: "Replacement Policies: OPT, LRU, FIFO, Clock, Modified Clock",
        ideaAr: "<bdi>OPT</bdi> يطرد الصفحة اللي هتتطلب أبعد في المستقبل (أفضل نتيجة نظرية). <bdi>LRU</bdi> يطرد الأقدم استخدامًا (ننقل الصفحة لآخر الصف عند أي <bdi>Hit</bdi>). <bdi>FIFO</bdi> يطرد الأقدم دخولاً. <bdi>Clock</bdi> بيحط <bdi>used bit = 1</bdi> ويمشي بالمؤشر وقت الـ <bdi>Fault</bdi> فقط: يصفّر الـ 1 ويستبدل أول 0 يلاقيها. <bdi>Modified Clock</bdi> بيفضّل يطرد <bdi>(u=0, m=0)</bdi> الأول عشان ميعملش كتابة على الديسك.",
        exampleAr: "في <bdi>Jan 2023 Q2C</bdi> (<bdi>Normal Clock, RS=4</bdi>): عند <bdi>[7(1),3(1),1(1),6(1)]</bdi> ووصول <bdi>4</bdi>، المؤشر بيمسح الأربعة لـ 0 ويستبدل 7 ويقف عند 3. عند <bdi>3</bdi> (Hit) نرفع <bdi>u=1</bdi> ومبنحركش المؤشر!",
        definitionEn: "Clock (Second-Chance): Frames form a circular buffer with a use bit set to 1 on load/reference. On page fault, the pointer scans: if u=1, reset to 0 and advance; if u=0, replace this page and advance. Modified Clock checks (u,m): Pass 1 looks for (0,0) without changing u; Pass 2 looks for (0,1) while resetting u=1 to 0.",
        diagramAscii: "Mod-Clock Priority:\n1) Scan for (u=0, m=0) [no u reset]\n2) Scan for (u=0, m=1) [reset u=1 -> 0]\n3) Repeat step 1 then step 2 if needed",
        commonMistakesAr: "1) تحريك مؤشر الـ <bdi>Clock</bdi> عند الـ <bdi>Hit</bdi> (غلط! يتحرك عند الـ Fault فقط). 2) عد الـ `(w)` في السلسلة على إنها <bdi>disk writes</bdi> (الكتابة على الديسك بتحصل فقط عند طرد صفحة `m=1`)."
      },
      {
        title: "Page Buffering & Load Control (Working Set / Thrashing)",
        ideaAr: "في <bdi>Page Buffering</bdi> الصفحة المطرودة مبتتمسحش من الـ <bdi>RAM</bdi> فورًا: لو نظيفة بتروح لآخر الـ <bdi>Free List</bdi> ولو متغيرة بتروح لآخر الـ <bdi>Modified List</bdi>. الفايدة المزدوجة: (1) لو العملية احتاجتها تاني وهي لسه في القائمتين بنعملها <bdi>Reclaim</bdi> ببلاش (<bdi>0 disk reads</bdi>)! (2) الصفحات المتغيرة بتتجمع وتتكتب على الديسك لما القائمة تتملي (<bdi>0 disk writes</bdi> لحد ما تتملي).",
        exampleAr: "في <bdi>Jan 2024 Q2C.3</bdi>: طردنا `2*` للـ <bdi>Modified List</bdi> (سعة 10)، وفي آخر مرجع `2(r)` رجعناها من الـ RAM بـ `0 reads` و `0 writes` (الـ reads قلت من 4 لـ 3 والـ writes قلت من 2 لـ 0)!",
        definitionEn: "Page Buffering: Replaced pages are not discarded immediately; clean frames move to the tail of the Free Page List and modified frames to the tail of the Modified Page List, allowing fast in-RAM reclaim and batched disk writes.",
        diagramAscii: "Evicted Clean -> Tail of Free List\nEvicted Dirty -> Tail of Modified List (flushed to disk only when full)",
        commonMistakesAr: "الافتراض إن <bdi>Page Buffering</bdi> بيقلل الـ <bdi>writes</bdi> بس؛ ده كمان بيقلل الـ <bdi>reads</bdi> لو الصفحة المطرودة رجعت اتطلبت تاني (<bdi>Reclaim</bdi>)!"
      }
    ],
    comparisons: [
      {
        title: "Page Replacement Policies Comparison",
        headers: ["Policy", "Selection Rule", "Need H/W Bits?", "Overhead", "Performance"],
        rows: [
          ["OPT", "Farthest future use", "Impossible (future)", "N/A", "Optimal (Lower bound)"],
          ["LRU", "Longest unused time", "Timestamp / Stack", "High", "Near-Optimal"],
          ["FIFO", "Oldest loaded frame", "None", "Lowest", "Poor (Belady's anomaly)"],
          ["Clock", "First u=0 in sweep", "1 Use bit", "Low", "Good (approximates LRU)"],
          ["Mod-Clock", "(0,0) then (0,1)", "Use + Modified bits", "Low", "Reduces disk writes"]
        ]
      }
    ],
    summaryAr: "ملخص L05: (1) دايمًا اتأكد هل السلسلة المعطاة <bdi>page numbers</bdi> ولا <bdi>virtual addresses</bdi> (لو <bdi>VA</bdi> اقسم على <bdi>Page Size</bdi>). (2) <bdi>Disk Reads</bdi> = عدد الـ <bdi>page faults</bdi> أثناء التشغيل (ناقص أي <bdi>Reclaim</bdi> في الـ <bdi>Page Buffering</bdi>). (3) <bdi>Disk Writes</bdi> = عدد مرات طرد صفحة علمت عليها `(w)` (أو 0 لو <bdi>Modified List</bdi> متملتش في <bdi>Page Buffering</bdi>)."
  },
  {
    id: "L04",
    order: 3,
    code: "L04",
    title: "Virtual Memory — H/W Role II (Multi-Level, TLB, Inverted PT)",
    titleAr: "الذاكرة الافتراضية — دور الهاردوير 2 (الجداول متعددة المستويات والـ TLB)",
    priority: "High",
    examWeight: "4–7 Marks (9/9 Exams)",
    expectedQuestions: [
      { title: "Multi-Level Paging: Max Bits/Index, Min Levels, Min PT Internal Frag", priority: "High", exams: ["Jan 2025 Q2B", "Midterm 2026 2B", "Midterm V1 2B", "Final 2022 Q2B"] },
      { title: "TLB Trace (2-entry LRU) & RAM References / Access Choice", priority: "High", exams: ["Jan 2026 Q2B", "Summer 2025 Q3B", "Midterm Retake 2B"] },
      { title: "EMAT & Multi-Level / Inverted Page Table Timing", priority: "High", exams: ["Jan 2024 Q2B", "Jan 2023 Q2B"] }
    ],
    topics: [
      {
        title: "Problem 1: Sparse VM & Large Page Table -> Multi-Level Paging",
        ideaAr: "جدول الصفحة الواحدة ممكن يكبر جدًا (مثلاً <bdi>4 MB</bdi> لكل عملية في نظام 32-bit) ويبقى محتاج حجز متصل، مع إن معظم الصفحات مش مستخدمة. الحل نقسم الـ <bdi>Page Table</bdi> لشجرة مستويات بحيث كل جدول فرعي يركب في <bdi>1 page</bdi>.",
        exampleAr: "في <bdi>Midterm V1 2B</bdi>: صفحة <bdi>4 KB</bdi>، <bdi>PTE = 4 B</bdi> ← أقصى عدد صفوف = <bdi>4096/4 = 1024 = 2¹⁰</bdi> (<bdi>10 bits/level</bdi>). لو <bdi>VM = 2 TB (2⁴¹)</bdi>، <bdi>VPN = 41 - 12 = 29 bits</bdi> ← نحتاج <bdi>ceil(29/10) = 3 levels</bdi> (<bdi>9 + 10 + 10</bdi>). الجدول الأعلى فيه <bdi>2⁹ = 512</bdi> صف × 4 B = 2048 B ← الهدر = <bdi>4096 - 2048 = 2048 B</bdi>.",
        definitionEn: "Multi-Level Paging: Divides the virtual page number into k hierarchical index fields so that each page table fits within a single page frame (Entries/table = PageSize / PTESize) and unused subtrees are not allocated.",
        diagramAscii: "VA (64-bit, 4KB page, 4B PTE -> 10 bits/level):\n[ L6:2b | L5:10b | L4:10b | L3:10b | L2:10b | L1:10b | Offset:12b ] -> 6 levels",
        commonMistakesAr: "1) نسيان طرح بتات الـ <bdi>Offset</bdi> من حجم الـ <bdi>VA</bdi> قبل القسمة على بتات المستوى. 2) خلط <bdi>max #entries (1024)</bdi> مع <bdi>max #bits (10)</bdi>. 3) نسيان ضرب عدد صفوف الجدول الأعلى في حجم الـ PTE قبل الطرح من حجم الفريم."
      },
      {
        title: "Problem 2: Extra Memory References -> TLB Cache & EMAT",
        ideaAr: "مع المستويات، كل وصول للذاكرة محتاج k+1 قراءة للـ RAM! الحل كاش سريع اسمه <bdi>TLB</bdi> بيحفظ آخر ترجمات <bdi>(Page#, Frame#, Modified)</bdi>. لو حصل <bdi>TLB Hit</bdi> بناخد الفريم فورًا (1 RAM access للمحتوى)؛ لو <bdi>TLB Miss</bdi> بندخل الـ <bdi>Page Table</bdi> في الـ RAM وبعدين نجيب المحتوى (وبنحدث الـ TLB بسياسة LRU).",
        exampleAr: "في <bdi>Jan 2023 Q2B</bdi>: <bdi>T_TLB = 0.1 µs</bdi>، <bdi>T_RAM = 1 µs</bdi>، <bdi>P(hit) = 0.7</bdi> ← <bdi>T_hit = 1.1</bdi>، <bdi>T_miss = 2.1</bdi> ← <bdi>EMAT = 0.7(1.1) + 0.3(2.1) = 1.4 µs</bdi>.",
        definitionEn: "TLB (Translation Lookaside Buffer): High-speed associative cache storing recent virtual-to-physical page translations. On context switch to a different address space, TLB entries must be flushed/invalidated.",
        diagramAscii: "CPU VA -> Check TLB --(HIT)--> PA -> 1 RAM access\n                    --(MISS)-> Check k-level PT (k RAM accesses) -> Update TLB -> PA -> 1 RAM access",
        commonMistakesAr: "1) عند <bdi>TLB Hit</bdi> بنقرا الـ RAM **مرة واحدة فقط** للمحتوى. 2) الطرد من الـ <bdi>TLB</bdi> مش طرد من الـ <bdi>RAM</bdi> ومبيعملش <bdi>disk write</bdi>!"
      },
      {
        title: "Problem 3: Tables Grow Proportionally with #Processes -> Inverted Page Table",
        ideaAr: "الـ Forward Page Table بيكبر مع كل عملية جديدة. الـ <bdi>Inverted Page Table</bdi> جدول واحد على مستوى النظام كله فيه **entry واحدة لكل Physical Frame** في الـ RAM (يعني حجمه ثابت = <bdi>RAM / PageSize</bdi>)، وبندور فيه بدالة <bdi>Hash(PID, Page#)</bdi> وسلسلة تصادم (<bdi>chain</bdi>).",
        exampleAr: "في <bdi>Jan 2024 Q2B.3</bdi>: مع <bdi>max chain length = 3</bdi> وزمن الـ RAM = 100 ns، أسوأ زمن = <bdi>3 * 100 (فحص السلسلة) + 100 (قراءة البيانات) = 400 ns</bdi>. وكل صف يحتوي على: <bdi>Page# + PID + Control bits + Chain pointer</bdi>.",
        definitionEn: "Inverted Page Table: A single system-wide page table indexed by physical frame number (number of entries = RAM Size / Page Size), searched via a hash function on (PID, Page#) with collision chaining.",
        diagramAscii: "Entry Size = bits(Page#) + bits(PID) + control_bits + bits(Chain_index = log2(#frames))",
        commonMistakesAr: "الخلط بين عدد صفوف الـ Inverted PT (بيساوي <bdi>#Frames</bdi> في الـ RAM) وعدد صفحات العملية (ملهاش علاقة بحجم الجدول)."
      }
    ],
    comparisons: [
      {
        title: "Address Translation Structures Comparison (L04 Slide 77)",
        headers: ["Method", "Table Size Depends On", "RAM Refs (No TLB)", "Main Advantage", "Main Disadvantage"],
        rows: [
          ["1-Level Paging", "VM Size × #Processes", "2 (1 PT + 1 Data)", "Simple translation", "Huge contiguous PT"],
          ["Multi-Level Paging", "Active VM × #Processes", "k + 1", "No large contiguous PT", "More memory refs on miss"],
          ["Inverted PT", "RAM Size only (Fixed!)", "1+chain + 1 Data", "Independent of #processes & VM", "Hash collisions & sharing harder"]
        ]
      }
    ],
    summaryAr: "ملخص L04: احفظ الثلاث مشاكل وحلولهم: (1) <bdi>Sparse VM</bdi> ← <bdi>Multi-Level Paging</bdi> (`Entries = PageSize / PTESize`). (2) <bdi>Extra RAM Refs</bdi> ← <bdi>TLB</bdi> (`Hit = TLB + RAM`, `Miss = TLB + k*RAM + RAM`). (3) <bdi>Table growth with #Processes</bdi> ← <bdi>Inverted PT</bdi> (`#entries = #frames`, <bdi>Chain pointer bits = log2(#entries)</bdi>)."
  },
  {
    id: "L03",
    order: 4,
    code: "L03",
    title: "Virtual Memory — H/W Role I (Partitioning, Paging, Segmentation)",
    titleAr: "إدارة الذاكرة الفعلية والافتراضية — دور الهاردوير 1",
    priority: "High",
    examWeight: "4–8 Marks (9/9 Exams)",
    expectedQuestions: [
      { title: "Dynamic Partitioning / Segmentation: First/Next/Worst Fit + Sharing + Compaction", priority: "High", exams: ["Jan 2026 Q2A", "Summer 2025 Q3A", "Jan 2025 Q2A", "Midterm 2026 2A", "Midterm V1 2A"] },
      { title: "Simple Paging: Table Construction, Sharing, Binary VA->PA & Internal Fragmentation", priority: "High", exams: ["Jan 2024 Q2A", "Midterm Retake 2A"] },
      { title: "Buddy System & Combined Segmentation-Paging Bit Split", priority: "High", exams: ["Feb 2022 Q2A", "Jan 2023 Q2A"] },
      { title: "Thrashing, Locality & Paging vs Dynamic Partitioning Table", priority: "High", exams: ["Summer 2025 Q1.7, Q1.8-10"] }
    ],
    topics: [
      {
        title: "Dynamic Partitioning, Placement Algorithms & Buddy System",
        ideaAr: "في <bdi>Dynamic Partitioning</bdi> كل عملية بتاخد قطعة متصلة على قدها، وده بيعمل <bdi>External Fragmentation</bdi> (فراغات متفرقة بين العمليات) حلها الـ <bdi>Compaction</bdi>. خوارزميات الاختيار: <bdi>First-Fit</bdi> (أول فراغ يكفي من الشمال — الأسرع)، <bdi>Next-Fit</bdi> (أول فراغ بعد آخر مكان)، <bdi>Best-Fit</bdi> (أصغر فراغ يكفي — بيترك شظايا صغيرة جدًا)، <bdi>Worst-Fit</bdi> (أكبر فراغ متاح). أما <bdi>Buddy System</bdi> فبيقرب الطلب لأقرب <bdi>2^k</bdi> ويقسم أصغر بلوك متاح للنص، ولما بلوكين <bdi>buddies</bdi> يفضوا بيتحدوا تاني.",
        exampleAr: "في <bdi>Summer 2025 Q3A</bdi>: لو الذاكرة `[5 free | 45 A | 40 free | 20 B | 10 free]`، عنوان بداية B هو `5+45+40 = 90 MB`، وعملية C (50 MB) بعد الـ compaction تبدأ عند `45+20 = 65 MB`.",
        definitionEn: "External Fragmentation: Unused memory scattered outside allocated partitions that cannot satisfy a large contiguous request. Buddy System: Allocates memory in power-of-two blocks by recursively splitting the smallest sufficient free block and coalescing adjacent buddies upon release.",
        diagramAscii: "Buddy 16 MB -> Alloc 7(8) -> [A:8 | free:8] -> Alloc 1(1) -> [A:8 | B:1 | f:1 | f:2 | f:4]",
        commonMistakesAr: "1) في الـ <bdi>Buddy System</bdi> لو فيه بلوك بمقاس الطلب جاهز (مثلاً `4 MB`) تاخده هو وماتقسمش بلوك أكبر (`8 MB`). 2) في جدول العناوين نعد من `0` من الشمال."
      },
      {
        title: "Simple Paging & Combined Segmentation-Paging Translation",
        ideaAr: "في الـ <bdi>Paging</bdi>، الذاكرة بتتقسم لـ <bdi>Frames</bdi> متساوية والعملية لـ <bdi>Pages</bdi> بنفس الحجم. العنوان المنطقي بيتقسم `[Page# | Offset]`، والـ MMU بيبص في الـ <bdi>Page Table</bdi> يستبدل `Page#` بـ `Frame#` ويسيب الـ `Offset` زي ما هو. بيحصل <bdi>Internal Fragmentation</bdi> فقط في آخر صفحة، وممكن مشاركة صفحة بأن اتنين <bdi>Page Tables</bdi> يشاوروا على نفس الـ `Frame#`.",
        exampleAr: "في <bdi>Jan 2024 Q2A</bdi>: صفحة `4 KB` (`12-bit offset`)، عملية `14 KB` (4 صفحات = `16 KB`) ← <bdi>Internal Frag = 2 KB</bdi>. في <bdi>Jan 2023 Q2A</bdi> (<bdi>Seg-Paging</bdi>): 4 segments (2b) × 8 pages (3b) × 2 KB (11b) = <bdi>16-bit VA (64 KB)</bdi>.",
        definitionEn: "Paging: Divides physical memory into fixed-size frames and logical memory into same-size pages; eliminates external fragmentation. Combined Segmentation-Paging: User views logical space as variable segments, while each segment has its own page table mapped to physical frames.",
        diagramAscii: "Paging:     [ Page# (p bits) | Offset (d bits) ]  --PT--> [ Frame# (f bits) | Offset (d bits) ]\nSeg-Paging: [ Seg# (s bits)  | Page# (p bits) | Offset (d bits) ]",
        commonMistakesAr: "1) في الـ <bdi>Binary Translation</bdi> عد الـ <bdi>Offset</bdi> من اليمين، وأكمل أصفار الشمال في الـ <bdi>Frame#</bdi> عشان تكمل طول العنوان الفيزيائي. 2) في <bdi>Segmentation</bdi> لازم تتأكد إن `Offset < Limit` قبل ما تجمع `Base + Offset`!"
      },
      {
        title: "Locality, Working Set & Thrashing",
        ideaAr: "<bdi>Principle of Locality</bdi> معناه إن البرنامج بيركز وصوله في فترة قصيرة على مجموعة صفحات محددة (<bdi>Working Set</bdi>): <bdi>Temporal Locality</bdi> (إعادة استخدام نفس الكود/البيانات زي اللوب) و <bdi>Spatial Locality</bdi> (الوصول لبيانات متجاورة زي عناصر مصفوفة). لو الـ <bdi>Resident Set</bdi> أصغر من الـ <bdi>Working Set</bdi> بيحصل <bdi>Thrashing</bdi> (الـ CPU يضيع وقته في تبديل الصفحات مع الديسك بدل التنفيذ).",
        exampleAr: "في <bdi>Summer 2025 Q1.7</bdi> التعريف الحرفي للـ <bdi>Thrashing</bdi>: `CPU spends most of its time swapping process pieces rather than executing instructions`.",
        definitionEn: "Principle of Locality: Program and data references tend to cluster (Temporal: recently accessed items; Spatial: nearby items). Thrashing: A state in which the system spends most of its time swapping pieces rather than executing instructions.",
        diagramAscii: "Resident Set < Working Set  ==>  Frequent Page Faults  ==>  Thrashing (CPU util drops!)",
        commonMistakesAr: "لا تخلط بين <bdi>Temporal</bdi> (في الزمن) و <bdi>Spatial</bdi> (في المكان)، ولا تخلط بين حل الـ Thrashing (<bdi>Load Control / Swap out process</bdi>) وبين الـ <bdi>Compaction</bdi>."
      }
    ],
    comparisons: [
      {
        title: "Virtual Paging vs Virtual Segmentation vs Combined (L03 Slides 75–76 & 86)",
        headers: ["Feature", "Dynamic Partitioning", "Virtual Paging", "Virtual Segmentation"],
        rows: [
          ["Loading", "Full & Contiguous", "Partial & Non-contiguous", "Partial & Non-contiguous"],
          ["Fragmentation", "External", "Internal (last page only)", "External"],
          ["Needs Compaction?", "Yes", "No", "Yes"],
          ["Sharing Modules", "No", "Yes (L03 S75: OS+Prog coop.)", "Yes (Natural, per segment)"],
          ["Programmer Aware?", "No", "No (Transparent)", "Yes (Visible modularity)"]
        ]
      }
    ],
    summaryAr: "ملخص L03: (1) <bdi>1 KB=2¹⁰, 1 MB=2²⁰, 1 GB=2³⁰, 1 TB=2⁴⁰</bdi>. (2) <bdi>Segmentation</bdi>: تأكد `Offset < Length` الأول، وبعدين `PA = Base + Offset`. (3) <bdi>Paging</bdi>: مفيش External Frag، فيه Internal Frag في آخر صفحة، وعلشان <bdi>L03 Slide 75</bdi> بيدعم <bdi>Sharing</bdi>. (4) في <bdi>Buddy System</bdi>: لو لقيت مقاسك متقسم جاهز خده قبل ما تقسم بلوك أكبر."
  }
);
