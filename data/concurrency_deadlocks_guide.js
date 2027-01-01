window.OS_DATA = window.OS_DATA || {};

window.OS_DATA.concurrencyGuide = {
  partId: "part4",
  weight: "~40%",
  titleAr: "PART 4: التزامن والـ Semaphores والـ Deadlocks [~40%]",
  subtitleAr: "ده أكبر جزء في الامتحان (حوالي 19–22 درجة من 50). كل الشرح هنا بكلام عربي بسيط مع الحفاظ على المصطلحات الإنجليزية زي ما بتيجي في الورقة: الأنماط المتكررة + خطوات الحل الثابتة + كل أفكار شيت 6 وشيت 7 + مسائل الفاينالات الستة.",

  stats: [
    { label: "الوزن في الامتحان", value: "~40% (19–22m)", tone: "accent" },
    { label: "مسألة كود Semaphore", value: "6 / 6 فاينال", tone: "ok" },
    { label: "عدد الأنماط الأساسية", value: "10 أنماط", tone: "default" },
    { label: "الشيتات المغطاة", value: "Sheet 6 & 7", tone: "ok" }
  ],

  /* 1. Simple Mental Model & Exam Playbook */
  mentalModel: [
    {
      title: "1. إزاي تختار الـ Semaphore الصح في 5 ثواني؟",
      tag: "قاعدة سريعة",
      pointsAr: [
        "**لو عايز تحمي حاجة مشتركة (<bdi>Protection / Mutual Exclusion</bdi>)** ← اعمل `mutex = 1`. حط `wait(mutex)` قبلها و `signal(mutex)` بعدها على طول. ولو عندك حاجتين ملهمش علاقة ببعض (زي `Trip A` و `Trip B` أو الطابور و `random`)، اعمل **لكل واحدة mutex لوحدها** عشان الشغل يمشي بالتوازي ومتبطئش البرنامج.",
        "**لو فيه سعة مكان أو عدد موارد (<bdi>Capacity / Pool</bdi>)** ← اعمل `cap = K` (مثلاً 20 عميل في المكتب، أو 3 ملاعب، أو `room = N - 1` عشان نمنع الديدلوك). اللي داخل يعمل `wait(cap)` واللي خارج يعمل `signal(cap)`.",
        "**لو عايز ترتب خطوات (A تخلص قبل B — <bdi>Synchronization</bdi>)** ← اعمل `sync = 0` (**دايماً بيبدأ بصفر!**). اللي بيخلص الأول يعمل `signal(sync)` واللي مستني يعمل `wait(sync)`.",
        "**لو السؤال طلب عدالة (<bdi>Fairness</bdi>) أو كل واحد مستني رده هو** ← استخدم طابور <bdi>FIFO Queue</bdi> + مصفوفة `done[1..N] = {0}`. العميل `ID` يستنى على `wait(done[ID])`، والعامل لما يخلص شغله يصحيه هو بالاسم `signal(done[ID])`.",
        "**لو قالك مفيش مكان انتظار واللي يلاقي الدنيا مليانة يمشي (<bdi>Check & Go</bdi>)** ← **إياك تعمل `wait` على العداد!** لأن `wait` هتوقفه وتنيمه بدل ما يمشي. اعمل متغير عادي `int freeCnt = K` جوا `mutex = 1`، وجوا الـ `if` افحص واطرح وحط `bool enter = true`."
      ]
    },
    {
      title: "2. خطواتك الثابتة لما يجيلك سؤال الكود (12–14 درجة)",
      tag: "خطوات الحل",
      pointsAr: [
        "**الخطوة 1 — عدّ المتغيرات والموارد المشتركة**: كل طابور (`Queue`) أو عداد (`Counter`) أو `random()` ليه `mutex = 1` مستقل. *(خلي بالك: لو الخيوط شغالة على أجزاء منفصلة من مصفوفة زي `A[beg..end]` متحطش `mutex` على المصفوفة!)*",
        "**الخطوة 2 — شوف مين بيستنى مين**: كل انتظار أو تسليم مهمة بين خيط وخيط ياخد سيمافور قيمته **`0`** (`task_ready = 0`, `sortDone = 0`, `all_done = 0`).",
        "**الخطوة 3 — شوف لو فيه سعة أو شرط دخول**: فيه حد أقصى للناس واللي ييجي يستنى؟ يبقى `capacity = M`. مفيش مكان انتظار؟ يبقى متغير عادي + `mutex` (`Check & Go`).",
        "**الخطوة 4 — شيك على الـ <bdi>Fairness</bdi>**: لو طلب `fairness` أو كل عميل ليه نتيجة خاصة بيه `Reserved[ID]`، يبقى لازم مصفوفة `done[1..N] = {0}`.",
        "**الخطوة 5 — راجع 3 مصايب قبل ما تسلم**: (أ) في العامل: `wait(ready)` **قبل** `wait(mutex_Q)`، (ب) `signal(done)` **بره** الـ `if`، (ج) **مفيش** `wait(mutex)` جوا دالة <bdi>Recursive</bdi>!"
      ]
    }
  ],

  /* 2. 10 Patterns in Simple Arabic */
  patterns: [
    {
      id: "pat-1",
      category: "semaphores",
      badge: "النمط 1 • أساسيات وتصحيح",
      title: "حساب قيمة الـ Semaphore ومعنى السالب وعكس wait / signal",
      seenIn: ["Sheet 6 MCQ 4, 8, 13", "Summer 2025 Q1.1", "Jan 2026 Q3A.2"],
      whenToSpotAr: "لو اداك قيمة ابتدائية وعدد مرات `wait` و `signal`، أو سألك يعني إيه `S = -3`، أو قالك إن فيه عملية عكست الكود وحطت `release(lck)` أو `signal(mutex)` **قبل** الـ <bdi>Critical Section</bdi>.",
      ideaAr: "• كل `wait` بتطرح **1**، وكل `signal` بتجمع **1**.\n• لو القيمة طلعت بالسالب زي `-3`: ده عادي مش غلط! معناه إن فيه **3 عمليات نايمة مستنية في طابور السيمافور** (`S.queue`).\n• لو عملية واحدة عكست الترتيب (`release` قبل الـ <bdi>CS</bdi> و `acquire` بعده): هي كده بتفتح الباب لباقي العمليات وهي داخلة! النتيجة إن **أكتر من عملية ممكن يدخلوا الـ <bdi>Critical Section</bdi> في نفس الوقت** (كسر الـ <bdi>Mutual Exclusion</bdi>).",
      templateCode: `S_final = S_init - (#completed_waits) + (#completed_signals)
// Summer 2025 Q1.1:  7 - 20 + 15 = 2

// Reversed Lock Bug (Sheet 6 Q13 & Jan 2026 Q3A.2):
release(lck);        // opens lock prematurely!
  critical_section;  // -> several processes may enter CS simultaneously
acquire(lck);`,
      trapAr: "في سؤال <bdi>Jan 2026 Q3A.2 [Choose ALL]</bdi> إياك تختار `all processes will be deadlocked`؛ لأن العملية اللي عكست الكود دخلت وخلصت فعلاً! الإجابة الصح هي **<bdi>b. several processes maybe executing in the critical section at the same time</bdi>**."
    },
    {
      id: "pat-2",
      category: "concurrency",
      badge: "النمط 2 • Race Condition",
      title: "تداخل العمليات على متغير مشترك (4 احتمالات + Bounds اللوب)",
      seenIn: ["Sheet 6 Second Q1–Q3", "Sheet 6 Third Q1", "Summer 2025 Q1.4 & Q4A"],
      whenToSpotAr: "عمليتين بيعدلوا نفس المتغير المشترك (زي `M = M*2` و `M = M+1`) من غير أقفال، أو عمليتين كل واحدة بتعمل `tally++` جوا `for` loop.",
      ideaAr: "لو كل عملية بتقرا المتغير في متغير محلي مرة وتكتبه مرة، دايماً فيه **4 احتمالات بس**:\n1) الأولى تخلص كلها وبعدين التانية تبدأ.\n2) التانية تخلص كلها وبعدين الأولى تبدأ.\n3) الاتنين يقروا القيمة القديمة سوا، وبعدين الأولى تكتب آخر واحدة (تمسح شغل التانية).\n4) الاتنين يقروا القيمة القديمة سوا، وبعدين التانية تكتب آخر واحدة (تمسح شغل الأولى).\n• لو حطينا `signal(T)` في آخر الأولى و `wait(T)` في أول التانية (`T = 0`) → غصباً عنهم الأولى تخلص الأول، وتطلع **قيمة واحدة بس**!\n• في لوب `for(1..50) tally++`: أكبر قيمة = `50 * عدد العمليات`، وأصغر قيمة **دايماً = `2`** (مهما كان عدد اللفات أو العمليات!).",
      templateCode: `// Summer 2025 Q4A: M = 10 | P1: N = M*2; M = N; | P2: K = M+1; M = K;
// 1) P1 -> P2: 10 -> 20 -> 21      3) Both read 10, P1 writes last: 20
// 2) P2 -> P1: 10 -> 11 -> 22      4) Both read 10, P2 writes last: 11
// => 4 values: {11, 20, 21, 22}

// Sheet 6 Second Q2: 2 procs x 50 iterations of tally++ (init 0)
// => Lower bound = 2, Upper bound = 100`,
      trapAr: "الغلطة المشهورة إنك تنسى الحالتين 3 و 4 (<bdi>Lost Update</bdi>) وتكتب قيمتين بس بدل 4، أو تقول في `tally++` إن أصغر قيمة 50 (الصح دايماً **`2`**)."
    },
    {
      id: "pat-3",
      category: "concurrency",
      badge: "النمط 3 • تتبع الأقفال واللوب",
      title: "تتبع الطباعة مع Spinlocks / Semaphores (MAX و MIN) وحلول الـ Software",
      seenIn: ["Sheet 6 MCQ 9–11", "Sheet 6 Third Q2", "Jan 2023 Q1A.3", "Jan 2025 Q1B"],
      whenToSpotAr: "2 أو 3 عمليات جوا `while(true)` أو `goto` بيطبعوا حروف (`A, B, C`) ومعاهم قفلين `U, V`، أو عمليتين بيستخدموا متغيرات `w1, w2` / `S1, S2`.",
      ideaAr: "اعتبر كل قفل كأنه «مفتاح»:\n• عشان تجيب **<bdi>MAX</bdi>**: دور على القفل اللي **محدش بيرجّعه (`release/signal`)**! العملية اللي بتسحبه هتشتغل على قد عدده الابتدائي بس وتقف للأبد.\n• عشان تجيب **<bdi>MIN</bdi>**: لو فيه عملية «طماعة» بتاخد القفل ومبترجعوش، خلّي الـ scheduler يختارها هي الأول فتخطفه وتحرم التانية تماماً ← الناتج **`0`**!\n• في حلول السوفتوير:\n  - رفع العلم (`w1 = true; while(w2);`): بيمنع دخول الاتنين سوا (<bdi>Mutual Exclusion</bdi>) بس **ممكن يعمل <bdi>Deadlock</bdi>**.\n  - مقارنة (`while(S1 == S2)` ضد `while(S1 != S2)`): بيجبرهم يدخلوا بالدور بالتبادل (**<bdi>Strict Alternation</bdi>**).",
      templateCode: `// Jan 2025 Q1B: Spinlocks U = FREE, V = BUSY
// P1: acquire(U); print 'A'; release(V); goto L1;  // محدش بيعمل release(U) -> MAX 'A' = 1
// P2: acquire(V); print 'B'; release(V); goto L2;  // بياخد V ويرجعه (صافي = 0)
// P3: acquire(V); print 'C'; goto L3;              // بيخطف V للأبد -> MIN 'B' = 0`,
      trapAr: "ركز كويس: هل <bdi>P1</bdi> و <bdi>P2</bdi> جوا `while(true)` ولا بيشتغلوا **مرة واحدة بس** (زي <bdi>Sheet 6 MCQ 9</bdi> اللي بتطبع `'0'` **3 مرات بالظبط**)، وركز في اسم القفل جوا `release(...)`!"
    },
    {
      id: "pat-4",
      category: "semaphores",
      badge: "النمط 4 • رسمة الاعتمادية و Fork-Join",
      title: "ترتيب المهام (Precedence DAG) والـ Parallel MergeSort",
      seenIn: ["Sheet 6 Third Q8 & Q9", "Jan 2023 Q3B", "Jan 2024 Q3B"],
      whenToSpotAr: "رسمة أسهم بين خطوات (زي `test1 -> {test2, test3} -> test4`) أو تقسيم مصفوفة لنصين يشتغلوا بالتوازي وبعدين يندمجوا وتطبع `main` كلمة `Finished`.",
      ideaAr: "تحويل أي رسمة اعتمادية لكود سهل جداً:\n1) كل سيمافورات الترتيب تبدأ بـ **`0`**.\n2) لو خطوة طالع منها سهمين ← تعمل `signal` **مرتين** لما تخلص.\n3) لو خطوة داخل ليها سهمين ← تعمل `wait` **مرتين** قبل ما تبدأ.\n4) لو فيه عداد مشترك (زي `numOfSuccess++`) ← حوطه لوحده بـ `mutex = 1`، وحط `signal(done)` **بره الـ `if`** عشان اللي بعدك ميقفش للأبد لو الشرط طلع `false`!",
      templateCode: `// Jan 2024 Q3B: test1 -> {test2, test3} -> test4 -> Print
Semaphores: mutex = 1, t1_done = 0, t23_done = 0, all_done = 0;

void T1() {
  if (test1()) { wait(mutex); numOfSuccess++; signal(mutex); }
  signal(t1_done); signal(t1_done);  // بره الـ if دايماً!
}
void T2() { wait(t1_done); if (test2()) { wait(mutex); numOfSuccess++; signal(mutex); } signal(t23_done); }
void T3() { wait(t1_done); if (test3()) { wait(mutex); numOfSuccess++; signal(mutex); } signal(t23_done); }
void T4() { wait(t23_done); wait(t23_done); if (test4()) { ... } signal(all_done); }`,
      trapAr: "غلطتين بيضيعوا السؤال: (1) تحط `signal(done)` جوا `if` فيحصل **Deadlock** لو الاختبار فشل! (2) تحط `wait(mutex)` جوا دالة بتعمل **Recursion** (زي `MergeSort` أو `RecurseMax`) فتقفل على نفسها (**Self-Deadlock**)!"
    },
    {
      id: "pat-5",
      category: "semaphores",
      badge: "النمط 5 • أهم قالب في الفاينال (12–14m)",
      title: "طابور المهام والعمال مع العدالة (Worker Queue + Fairness Array)",
      seenIn: ["Sheet 6 Q4, Q6, Q10", "Feb 2022 Q3B", "Jan 2025 Q3B", "Jan 2026 Q3B"],
      whenToSpotAr: "عملاء/مهام بيحطوا `[ID, data]` في طابور `Queue` مشترك، وعدد من العمال (`Clerks / Kernel / Dispatchers / FindMax`) بيسحبوا بالترتيب وينفذوا، والسؤال يطلب **<bdi>Protection + Sync + Fairness</bdi>**.",
      ideaAr: "ده القالب الذهبي اللي اتكرر في 2022 و 2025 و 2026، احفظه زي اسمك (3 حتت بس):\n1) **حماية الطابور**: `mutex_Q = 1` حوالين `enqueue` و `dequeue` بس.\n2) **إيقاظ العامل**: `task_ready = 0`؛ العميل يعمل `signal` بعد ما يضيف في الطابور، والعامل يعمل **`wait(task_ready)` الأول قبل `wait(mutex_Q)`**.\n3) **العدالة (<bdi>Fairness</bdi>)**: مصفوفة `done[1..N] = {0}`؛ العميل `ID` ينام على `wait(done[ID])` والعامل لما يخلص شغله يعمل `signal(done[ID])` عشان يصحي نفس الشخص بالظبط!",
      templateCode: `Global Semaphores:
  capacity = MAX_CAP, mutex_Q = 1, task_ready = 0, done[1..N] = {0};

void Client(int ID) {
  wait(capacity);          // لو فيه سعة قصوى للمكتب أو الـ RAM
  wait(mutex_Q);
  Q.enqueue([ID, req]);
  signal(mutex_Q);
  signal(task_ready);

  wait(done[ID]);          // Fairness: يستنى نتيجته هو بالاسم
  signal(capacity);
}

void Worker() {
  while (true) {
    wait(task_ready);      // لازم قبل wait(mutex_Q)!
    wait(mutex_Q);
    [ID, req] = Q.dequeue();
    signal(mutex_Q);

    // نفّذ الشغل (لو بتعدل عداد مشترك احميه بـ mutex منفصل،
    // ولو شغال على جزء مصفوفة منفصل زي Jan 2026 Q3B متحطش mutex!)
    signal(done[ID]);
  }
}`,
      trapAr: "لو عكست وعملت `wait(mutex_Q)` قبل `wait(task_ready)` جوا `Worker()`، العامل هينام وهو ماسك قفل الطابور ومحدش هيعرف يحط طلبات تانية (**Deadlock فوري**!). وكمان لو عملت سيمافور واحد `done = 0` بدل `done[1..N]` هتخسر درجات الـ **Fairness**."
    },
    {
      id: "pat-6",
      category: "semaphores",
      badge: "النمط 6 • حجز أكتر من مورد و Check & Go",
      title: "حجز K موارد معاً + مفيش مكان انتظار (No Waiting Area)",
      seenIn: ["Sheet 6 Q3 (Tennis), Q5 (Barber), Q7 (Shop)", "Summer 2025 Q4B (Playing Area)"],
      whenToSpotAr: "كل عميل/طفل محتاج **أكتر من موظف في نفس اللحظة** (مثلاً 2 موظفين من 6)، أو بيقولك **مفيش منطقة انتظار — يدخل لو فاضي بس وإلا يمشي** (`no waiting area`).",
      ideaAr: "• **إياك** تعمل `wait(emp)` مرتين لأن لو فاضل موظف واحد الطفل هيمسكه ويستنى التاني ويحبس الكل (أو يقف ينتظر بدل ما يمشي!).\n• الصح: اعمل عداد عادي `int freeEmp = 6` محمي بـ `mutex = 1`، وجوا الـ `mutex` افحص `if (freeEmp >= 2)` واخصم الـ 2 مرة واحدة وحط `entered = true`!",
      templateCode: `// Summer 2025 Q4B: 6 employees, each kid needs 2, no waiting area
Global Var: freeEmp = 6;   Semaphores: mutex = 1, emp_req = 0, emp_done = 0;

void Kid() {
  bool entered = false;
  wait(mutex);
  if (freeEmp >= 2) { freeEmp -= 2; entered = true; } // حجز الاتنين معاً أو ولا واحد
  signal(mutex);

  if (entered) {
    signal(emp_req); signal(emp_req); // صحّي موظفين
    wait(emp_done);  wait(emp_done);  // استنى الاتنين يخلصوا
    wait(mutex); freeEmp += 2; signal(mutex);
  }
}`,
      trapAr: "لازم الفحص `if (freeEmp >= 2)` والطرح `freeEmp -= 2` يكونوا جوا **نفس الـ `mutex`**، وإلا طفلين هيدخلوا سوا ويسحبوا نفس الموظفين!"
    },
    {
      id: "pat-7",
      category: "deadlocks",
      badge: "النمط 7 • Deadlock Prevention",
      title: "إزاي نعرف أنهي شرط من شروط الـ Deadlock الأربعة اتكسر؟",
      seenIn: ["Sheet 7 MCQ 15–19 & Second Q1", "Jan 2024 Q3A.1", "Jan 2025 Q3A.2", "Jan 2026 Q3A.1"],
      whenToSpotAr: "بيديك جملة بتوصف تصرف في نظام التشغيل (تحميل، فلاسفة، تفريغ RAM، ترتيب `get()`) ويسألك ده كسر أنهي شرط من الأربعة؟",
      ideaAr: "احفظ القاموس البسيط ده بالظبط (من <bdi>L09 S38–40 & S71</bdi> وشيت 7):\n• **<bdi>Hold & Wait</bdi>**: العملية تطلب وتحجز **كل** مواردها مرة واحدة قبل ما تبدأ (أو متطلبش وهي ماسكة حاجة).\n• **<bdi>Non-preemption</bdi>**: حالتين في المحاضرة! (1) الـ OS **يسحب** المورد بالقوة زي عمل `suspend` لعملية على الديسك لما الرام تتملي، أو (2) لو طلب جديد اترفض العملية **تفك اللي حجزته** (`undo/free`) وترجع تطلبه تاني.\n• **<bdi>Circular wait</bdi>**: حالتين! (1) **ترقيم خطي** للموارد (`A < B < C`) وكل عملية تطلب تصاعدي، أو (2) **تقليل العدد لـ `N - 1`** زي قعاد **4 فلاسفة فقط** على ترابيزة عليها 5 شوكات (`room = 4`).",
      templateCode: `"Load ONLY if ALL required disk space is free"            => Hold & Wait    (Jan 2026 3A.1a)
"5 forks, allow ONLY 4 philosophers to sit (room = 4)"   => Circular wait  (Jan 2026 3A.1b)
"No RAM left -> FREE allocated so far & reacquire"       => Non-preemption (Jan 2026 3A.1c / Sheet 7)
"Kernel out-of-memory -> SUSPEND process to disk"        => Non-preemption (Jan 2026 3A.1d)
"Reorder P1: get(D);get(E);get(B) -> get(B);get(D);get(E)"=> Circular wait (Jan 2025 3A.2)`,
      trapAr: "أكبر خديعة في الامتحان: في المنهج (`L09 S39` و `Sheet 7 Second Q1`) جملة `free allocated & retry` بتكسر **<bdi>Non-preemption</bdi>** (مش Hold & Wait)، و `4 philosophers on 5 forks` بتكسر **<bdi>Circular wait</bdi>** (لأن الفيلسوف لسه بيمسك شوكة ويستنى التانية)."
    },
    {
      id: "pat-8",
      category: "deadlocks",
      badge: "النمط 8 • معادلة الموارد المتماثلة",
      title: "أكبر عدد عمليات يضمن مفيش Deadlock (قانون Max-n)",
      seenIn: ["Sheet 7 MCQ 2, MCQ 12, Fifth Q1", "Jan 2024 Q3A.2"],
      whenToSpotAr: "عندنا `R` نسخ من مورد واحد، وكل عملية بتحتاج حد أقصى `k` نسخ، عايزين أكبر عدد عمليات `n` يضمن إن مستحيل يحصل `Deadlock`.",
      ideaAr: "أسوأ حالة إن كل عملية تاخد `(k - 1)` وتفضل مستنية آخر واحدة؛ فنزود **1** زيادة عشان على الأقل عملية واحدة تخلص وتفك مواردها للباقي:\n**`n * (k - 1) + 1 <= R`** ← يعني `n_max = floor((R - 1) / (k - 1))`.",
      templateCode: `n_max = floor( (R - 1) / (k - 1) )

// Jan 2024 Q3A.2: R = 7 drives, k = 3  =>  floor((7 - 1) / (3 - 1)) = 3
// Sheet 7 MCQ 12: R = 6 drives, k = 3  =>  floor((6 - 1) / (3 - 1)) = 2
// Sheet 7 Fifth Q1: N channels, k = 2  =>  n_max = N - 1  (Room = N - 1)`,
      trapAr: "إياك تقسم `R / k` على طول (`7 / 3 = 2` غلط)! لازم تطرح **1** من الاتنين الأول."
    },
    {
      id: "pat-9",
      category: "deadlocks",
      badge: "النمط 9 • Resource Allocation Graph",
      title: "رسمة RAG وحلقات Hold-Wait من الكود",
      seenIn: ["Sheet 7 Second Q2 & Q3", "Jan 2023 Q3A", "Jan 2025 Q3A"],
      whenToSpotAr: "رسمة دوائر ومربعات فيها نقط ويسألك فيه `Deadlock` ولا لأ، أو كود `get(A); get(B);` وعايز سلسلة `[resource]->[process]->...`.",
      ideaAr: "• **اتجاه السهم**: من **مورد لعملية (`R -> P`)** = العملية **ماسكة** المورد. من **عملية لمورد (`P -> R`)** = العملية **بتطلب** المورد.\n• **لو كل مورد نسخة واحدة**: أي **<bdi>Cycle</bdi>** = ديدلوك أكيد.\n• **لو فيه مورد أكتر من نسخة**: الـ `Cycle` مش كفاية! دور على عملية **مبتطلبش حاجة** (أو طلبها متاح) وشيلها وارجّع مواردها — لو الكل خلص يبقى **No Deadlock**.",
      templateCode: `// Jan 2025 Q3A.1 (P0: A,B->C | P2: C,F->D | P1: D,E->B):
B -> P0 -> C -> P2 -> D -> P1 -> B
// Fix 1 process (Jan 2025 Q3A.2): P1 -> get(B); get(D); get(E);`,
      trapAr: "متعكسش الأسهم! `P0 -> B` معناها `P0` **بتطلب** `B` مش ماسكاها."
    },
    {
      id: "pat-10",
      category: "deadlocks",
      badge: "النمط 10 • Banker's ضد Detection",
      title: "الفرق بين Banker's Algorithm و Deadlock Detection",
      seenIn: ["Sheet 7 Third & Fourth", "Feb 2022 Q3A", "Jan 2023 Q1B.4", "Jan 2024 Q3A.3"],
      whenToSpotAr: "الجدول فيه `Max / Claim` ← **<bdi>Banker's</bdi>**. الجدول فيه `Request` حالي بس (مفيش `Max`) ← **<bdi>Detection</bdi>**.",
      ideaAr: "• **في <bdi>Banker's</bdi>**: احسب `Need = Max - Alloc` و `Available = Total - sum(Alloc)`. أي عملية `Need <= Work` خلصها واجمع الـ **`Alloc`** بتاعها على `Work`. *(اتأكد إن `Work` في الآخر = `Total`!)*. لو طلب جديد بيخلي الحالة `Unsafe` ← ارفضه واعمل للعملية **`Blocked`** (مش `Exit`).\n• **في <bdi>Detection</bdi>**: أول خطوة علم كل عملية معندهاش أي موارد (**`Alloc == [0..0]`**) إنها **مش في ديدلوك (`No: Not holding any resource`)** حتى لو طلبها أكبر من المتاح! وبعدين كمّل بـ `Request <= Work`.",
      templateCode: `// Banker's:
Need[i] = Max[i] - Alloc[i];
if (Need[i] <= Work) { Work += Alloc[i]; Finish[i] = true; } // Check: final Work == Total!

// Detection (Sheet 7 Fourth Q1):
if (Alloc[i] == 0) Finish[i] = true; // مش deadlocked أبداً!
while (exists !Finish[i] && Request[i] <= Work) { Work += Alloc[i]; Finish[i] = true; }`,
      trapAr: "1) اجمع **`Alloc`** على `Work`، مش `Need` ولا `Max`. 2) رفض طلب في `Banker's` يخلي العملية **`Blocked`**. 3) في `Detection` العملية اللي `Alloc = [0, 0]` **مش deadlocked** (`Sheet 7 Fourth Q1`)."
    }
  ],

  /* 3. All 6 Final Exam Semaphore Coding Problems (Simple Arabic Summary) */
  examCodingArchive: [
    {
      exam: "فاينال يناير 2026 • Q3B (13m)",
      questionId: "fin26-q3b",
      title: "RecurseMax + 4 خيوط FindMax",
      patternUsed: "النمط 5 (طابور عمال + Fairness) + النمط 4 (بدون mutex جوا recursion)",
      problemSummaryAr: "خيط واحد `RecurseMax` بيقسم المصفوفة لأجزاء صغيرة ويبعت `[ID, beg, end]` في طابور `subarrQ` لـ 4 خيوط `FindMax()` عشان يحطوا الماكس في `A[beg]` وبعدين يرجع الماكس النهائي لـ `main` عشان تطبعه.",
      whyThisSolutionAr: [
        "**الحماية**: نحمي الطابور فقط بـ `mutex_Q = 1`، ومفيش `mutex` على المصفوفة لأن كل جزء `[beg..end]` منفصل عن غيره.",
        "**التنسيق والعدالة**: `subarr_ready = 0` عشان الـ 4 خيوط يناموا لو الطابور فاضي، ومصفوفة `subarr_done[1..2*N] = {0}` عشان كل فرع يستنى نتيجته بالـ `ID`، و `all_done = 0` قبل `Print` في `main`."
      ],
      keySemaphores: "mutex_Q = 1 | subarr_ready = 0 | subarr_done[1..2*N] = {0} | all_done = 0"
    },
    {
      exam: "فاينال صيف 2025 • Q4B (6m)",
      questionId: "sum25-q4b",
      title: "منطقة ألعاب الأطفال (6 موظفين، 2 لكل طفل)",
      patternUsed: "النمط 6 (Check & Go + حجز 2 معاً)",
      problemSummaryAr: "50 طفل و 6 موظفين؛ كل طفل محتاج 2 موظفين معاً، ومفيش مكان انتظار (يدخل لو فيه 2 فاضيين بس).",
      whyThisSolutionAr: [
        "**الحماية والدخول**: عداد `freeEmp = 6` جوا `mutex = 1`؛ نفحص `if (freeEmp >= 2)` ونخصم 2 مرة واحدة.",
        "**التنسيق**: لما يدخل يعمل `signal(emp_req)` مرتين، وبعد اللعب `wait(emp_done)` مرتين وبعدين يرجع `freeEmp += 2`."
      ],
      keySemaphores: "mutex = 1 | emp_req = 0 | emp_done = 0  (+ int freeEmp = 6)"
    },
    {
      exam: "فاينال يناير 2025 • Q3B (12m)",
      questionId: "fin25-q3b",
      title: "مكتب حجز الطيران (100 عميل، 3 موظفين، سعة 20)",
      patternUsed: "النمط 5 (طابور + Fairness + فصل الـ mutexes + سعة)",
      problemSummaryAr: "أقصى سعة 20 عميل في المكتب؛ العميل يختار رحلة (`Trip A` أو `Trip B`) ويدخل طابور `InfoQueue`، و3 موظفين يحجزوا بالترتيب.",
      whyThisSolutionAr: [
        "**فصل الأقفال**: `mutex_rand = 1` و `mutex_Q = 1` و `mutex_A = 1` و `mutex_B = 1` عشان موظف يحجز في A والتاني في B في نفس اللحظة.",
        "**السعة والعدالة**: `Capacity = 20` و `cust_ready = 0` ومصفوفة `cust_done[1..100] = {0}` عشان كل عميل يستنى نتيجته قبل ما يقرأ `Reserved[ID]`."
      ],
      keySemaphores: "Capacity = 20 | mutex_rand/Q/A/B = 1 | cust_ready = 0 | cust_done[1..100] = {0}"
    },
    {
      exam: "فاينال يناير 2024 • Q3B (12m)",
      questionId: "fin24-q3b",
      title: "رسمة اعتمادية 4 اختبارات + عداد نجاح",
      patternUsed: "النمط 4 (DAG + mutex على العداد + signal بره if)",
      problemSummaryAr: "`test1` لازم يخلص قبل `test2` و `test3` (بالتوازي)، وبعدين `test4` يستنى الاتنين، وكل نجاح يزود `numOfSuccess`.",
      whyThisSolutionAr: [
        "**الترتيب**: `T1` تعمل `signal(t1_done)` مرتين؛ `T4` تعمل `wait(t23_done)` مرتين؛ `main` تستنى `all_done`.",
        "**الحماية**: `mutex = 1` حوالين `numOfSuccess++` بس، و `signal` لازم تبقى **بره الـ `if`**!"
      ],
      keySemaphores: "mutex = 1 | t1_done = 0 | t23_done = 0 | all_done = 0"
    },
    {
      exam: "فاينال يناير 2023 • Q3B (12m)",
      questionId: "fin23-q3b",
      title: "Parallel MergeSort (خيطان فرز + خيط دمج)",
      patternUsed: "النمط 4 (Fork-Join بدون أي mutex)",
      problemSummaryAr: "خيطان `MSThread` يرتبوا نصفي المصفوفة بالتوازي، و `MergeThread` يدمجهم، وبعدين `main` تطبع `Finished`.",
      whyThisSolutionAr: [
        "**تنسيق فقط**: كل `MSThread` يختم بـ `signal(sortDone)`؛ `MergeThread` يعمل `wait(sortDone)` مرتين وبعد الدمج يعمل `signal(mergeDone)`؛ و `main` تنتظر `mergeDone`."
      ],
      keySemaphores: "sortDone = 0 | mergeDone = 0"
    },
    {
      exam: "فاينال فبراير 2022 • Q3B (14m)",
      questionId: "fin22-q3b",
      title: "دورة حياة العمليات (Long-Term Sched + 4 Dispatchers + 4 CPUs)",
      patternUsed: "النمط 5 (طوابير متسلسلة + سعة RAM + handshake لكل CPU)",
      problemSummaryAr: "`N` عمليات في `newQ`، أقصى سعة للرام `M`؛ الـ `long_term_sched` ينقل لـ `readyQ` و 4 `dispatcher(id)` يودوا لـ 4 `CPU(id)` وبعدين `exitQ`.",
      whyThisSolutionAr: [
        "**فصل الأقفال**: `mutex_new = 1`, `mutex_ready = 1`, `mutex_exit = 1`.",
        "**السعة والتنسيق**: `ram_space = M`, `new_items = N`, `ready_items = 0`، ومصفوفتين `cpu_start[0..3] = {0}` و `cpu_done[0..3] = {0}` لكل معالج."
      ],
      keySemaphores: "ram_space = M | new_items = N | ready_items = 0 | mutex_new/ready/exit = 1 | cpu_start/done[0..3] = {0}"
    }
  ],

  /* 4. Simple Arabic Summary of Sheet 6 & Sheet 7 */
  sheetsArchive: [
    {
      sheet: "Sheet 6 — Concurrency & Semaphores",
      items: [
        {
          code: "First • 13 MCQs",
          topic: "المفاهيم الأساسية وتتبع السيمافور",
          summaryAr: "• أقصى عدد عمليات جوا الـ <bdi>CS</bdi> هو **1**، وقيمة الـ `mutex` الابتدائية **1**، والـ `race condition` بيعمل <bdi>data inconsistency</bdi>.\n• القيمة السالبة `-k` = عدد العمليات المستنية في الطابور (Q8).\n• `P0, P1, P2` (Q9، `P1, P2` بيشتغلوا مرة واحدة): `'0'` بتتطبع **3 مرات بالظبط** (`Exactly thrice`).\n• `w1, w2` (Q10): تضمن <bdi>Mutual Exclusion</bdi> لكن **ممكن يحصل <bdi>Deadlock</bdi>**.\n• `S1, S2` (Q11 / فاينال 2023): بتجبرهم على **التناوب الإجباري (<bdi>Strict Alternation</bdi>)**.\n• عكس `signal` قبل `wait` (Q13 / فاينال 2026): **أكتر من عملية بتدخل الـ CS في نفس الوقت**."
        },
        {
          code: "Second Q1–Q3 & Third Q1–Q2",
          topic: "تداخل المتغيرات وتتبع الطباعة",
          summaryAr: "• `Second Q1 (x=2, y=3)`: بالتسلسل `P1 -> P2` بتطلع `x = 7, y = 28`.\n• `Second Q2 (tally++ 50 مرة)`: أصغر قيمة = **2**، وأكبر قيمة = **100**.\n• `Second Q3 (X=5, *2 و +1)`: **4 قيم** `{6, 10, 11, 12}`؛ ولما نضيف `T=0` (`Third Q1`) بتطلع **قيمة واحدة** (`11`).\n• `Third Q2 (U=3, V=0)`: `'C'` تتطبع `3` مرات، `'D'` تتطبع `3` مرات، وأقل `'A'` = **`0`**."
        },
        {
          code: "Third Q3–Q8 (محلولة)",
          topic: "مسائل الكود المحلولة في الشيت",
          summaryAr: "• **Q3 (Tennis, 3 ملاعب)**: المنسق يجمع `2` للفردي أو `4` للزوجي الأول، وبعدين `wait(court)`.\n• **Q4 (FCFS — أصل مسألة العدالة)**: `mutex1` لـ `random`، `mutex2` للطابور، `ready = 0`، و `finished[1..5] = {0}`.\n• **Q5 (Barbershop)**: `ChairsCnt` جوا `mutex` + `bool Enter` (لو مليان الزبون يمشي) + `B_Chair = 1`.\n• **Q6 (128MB RAM)**: الكيرنل يفحص `mem_size >= p_size` جوا `mutex3` لحد ما عملية تخلص وتفضي مكان.\n• **Q7 (Shop, 4 بائعين)**: الزبون يخصم `SalesCnt -= 2` جوا `mutex` (زي صيف 2025)، و `Coord = 4` للكاشير والبيع.\n• **Q8 (رسمة `S0..S6`)**: سيمافور `0` لكل سهم أو عقدة."
        },
        {
          code: "Third Q9–Q12 (غير محلولة في الشيت — أهم فكرتها)",
          topic: "Precedence, Jurassic Park, Non-negative Sem, Santa Claus",
          summaryAr: "• **Q9**: `S0` تعمل 3 `signal` ← `S1, S2, S3` يشتغلوا بالتوازي ← `S4` تعمل 3 `wait`.\n• **Q10 (Jurassic Park بـ Fairness)**: طابور `passQ` + `mutex_Q = 1` + `pass_ready = 0` + `ride_done[1..m] = {0}` (النمط 5).\n• **Q11 (السيمافور غير السالب)**: **نفس السلوك بالظبط**، الفرق إننا بنعد المنتظرين من `s.queue` بدل القيمة السالبة.\n• **Q12 (Santa Claus)**: `mutex = 1` و `elfTex = 1` يمنع دخول أكتر من 3 أقزام؛ سانتا يشيّك `if (reindeerCnt == 9)` الأول عشان يدي أولوية للغزلان."
        }
      ]
    },
    {
      sheet: "Sheet 7 — Deadlocks",
      items: [
        {
          code: "First • 23 MCQs & foo/bar",
          topic: "أهم الأسئلة النظرية وتتبع القفلين",
          summaryAr: "• السحب المتكرر من نفس العملية بيعمل **<bdi>Starvation</bdi>** (Q3, Q22)؛ طلبات الموارد بتتم بـ **<bdi>System Calls</bdi>** (Q14)؛ الـ Prevention بيكسر **شرط واحد على الأقل** (Q15)؛ التغيير الآمن الوحيد في `Banker's` هو **زيادة `Available`** (`iii`, Q23).\n• **`foo` (`S` ثم `R`) ضد `bar` (`R` ثم `S`)**: ترتيب معكوس ← **Deadlock ممكن يحصل** (`foo` تاخد `S` و `bar` تاخد `R`) و **Starvation ممكن يحصل**."
        },
        {
          code: "Second Q1–Q3",
          topic: "Prevention & RAGs",
          summaryAr: "• **Q1**: فك الموارد قبل طلب جديد = **Non Preemption**؛ ترقيم خطي = **Circular Wait**؛ طلب الكل مرة واحدة = **Hold and Wait**.\n• **Q2 (زي فاينال 2023 Q3A)**: الأولى `Yes (P1, P3)`، التانية `No (-)`، التالتة `Yes (P1, P2, P3)`.\n• **Q3 (`get(A..F)` زي فاينال 2025 Q3A)**: الحلقة `B -> P0 -> C -> P2 -> D -> P1 -> B`؛ والحل تعديل `P1` لـ `get(B); get(D); get(E);`."
        },
        {
          code: "Third Q1–Q5 & Fourth Q1–Q3",
          topic: "Banker's ضد Detection",
          summaryAr: "• **Third Q1**: طلب يسبب ديدلوك = سحب كل الـ `Available (2,2,2,4)` مع إن العملية لسه مكملتش `Max Claim`.\n• **Third Q2**: `Need = Claim - Alloc`، والتسلسل الآمن `P3 -> P1 -> P0 -> P2 -> P4`.\n• **Third Q4 (زي فاينال 2022 Q3A)**: `Avail = 1`، آمن؛ ولو ادينا الـ 1 لـ `P4` يبقى `Unsafe`.\n• **Fourth Q1 (Detection)**: `C, D` معاهم `Alloc = [0, 0]` ← **مش deadlocked**؛ `B` تخلص؛ **`A` بس هي الـ deadlocked (`Yes`)**.\n• **الـ Recovery (Fourth Q3)**: (1) قتل الكل، (2) `Rollback` لنقطة حفظ، (3) قتل/سحب واحدة واحدة بأقل تكلفة."
        },
        {
          code: "Fifth Q1–Q4",
          topic: "قنوات الاتصال ومسائل الفلاسفة",
          summaryAr: "• **Q1 (`N` قنوات، كل عملية تاخد 2)**: نحيط `wait(channels)` مرتين بـ **`Room = N - 1`**.\n• **Q2 (`TypeA` أولوية على `TypeB`)**: عداد `A_Cnt` يقفل `Bsem = 1` + `z = 1` لتجميع `TypeB` (زي فكرة Readers-Writers).\n• **Q3 & Q4 (`Lefty + Righty`)**: وجود فيلسوف واحد بس بياخد الشمال الأول وواحد بياخد اليمين الأول بيكسر الدائرة (**مفيش Deadlock**)."
        }
      ]
    }
  ],

  /* 5. 60-Second Checklist */
  checklistAr: [
    "كتبت القيمة الابتدائية (<bdi>Initial Value</bdi>) لكل <bdi>Semaphore</bdi> في الأول؟ *(عليها درجتين!)*",
    "جوا أي عامل (`Worker / Clerk`): حطيت `wait(task_ready)` **قبل** `wait(mutex_Q)`؟ *(لو عكستهم = Deadlock!)*",
    "لو طلب <bdi>Fairness</bdi>: استخدمت `FIFO Queue` + مصفوفة `done[1..N] = {0}`؟",
    "حطيت `signal(done)` **بره الـ `if`** عشان اللي مستني ميقفش للأبد؟",
    "اتأكدت إن **مفيش** `wait(mutex)` جوا دالة <bdi>Recursive</bdi> (`MergeSort` / `RecurseMax`)؟",
    "في <bdi>Prevention</bdi>: الكل مرة واحدة = **Hold & Wait** | فك وارجع تاني أو `suspend` = **Non-preemption** | `4 فلاسفة` أو ترتيب خطي = **Circular wait**."
  ]
};
