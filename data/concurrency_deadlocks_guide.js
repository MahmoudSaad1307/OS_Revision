window.OS_DATA = window.OS_DATA || {};

window.OS_DATA.concurrencyGuide = {
  titleAr: "الدليل الشامل: التزامن والـ Semaphores والـ Deadlocks",
  subtitleAr: "استخلاص جميع الأنماط والأفكار والحلول من شيت 6 وشيت 7 وجميع امتحانات الفاينال الستة (2022 إلى يناير 2026) بشرح عربي مبسط ومباشر (يمثل ~40% من درجة الفاينال: 19–22 درجة مضمونة).",

  stats: [
    { label: "وزن القسم في الفاينال", value: "19–22 درجة", tone: "accent" },
    { label: "ظهور سؤال كود Semaphore", value: "6 / 6 فاينال", tone: "ok" },
    { label: "أنماط الحل القياسية", value: "10 أنماط", tone: "default" },
    { label: "مسائل الشيتات والامتحانات", value: "36+ مسألة", tone: "ok" }
  ],

  /* 1. Big-Picture Mental Model */
  mentalModel: [
    {
      title: "1. امتى أستخدم Mutex وامتى Semaphore عادي وامتى Array؟",
      tag: "القاعدة الذهبية",
      pointsAr: [
        "**حماية مورد مشترك (<bdi>Protection / Mutual Exclusion</bdi>)** ← <bdi>Semaphore mutex = 1</bdi>. تحوط بيه الكود الخطر بس: <bdi>wait(mutex)</bdi> قبله و <bdi>signal(mutex)</bdi> بعده فوراً. لو عندك موردين مستقلين (زي <bdi>Trip A</bdi> و <bdi>Trip B</bdi> أو <bdi>Queue</bdi> و <bdi>Random</bdi>) اعمل **2 Mutex منفصلين** عشان متقتلش التوازي!",
        "**سعة مكان / عدد موارد متماثلة (<bdi>Capacity / Pool</bdi>)** ← <bdi>Semaphore cap = K</bdi> (مثلاً 20 كرسي في المكتب، أو 3 ملاعب تنس، أو <bdi>room = N - 1</bdi> لمنع الديدلوك). اللي داخل يعمل <bdi>wait(cap)</bdi> واللي خارج يعمل <bdi>signal(cap)</bdi>.",
        "**ترتيب وتنسيق (<bdi>Synchronization: A قبل B</bdi>)** ← <bdi>Semaphore sync = 0</bdi> دائماً يبدأ بصفر! الطرف اللي بيخلص الأول أو بيحط شغل في الطابور يعمل <bdi>signal(sync)</bdi>، والطرف اللي مستني يعمل <bdi>wait(sync)</bdi>.",
        "**العدالة والرد لشخص بعينه (<bdi>Fairness / 1-to-1 Reply</bdi>)** ← طابور <bdi>FIFO Queue</bdi> + مصفوفة <bdi>Semaphore done[1..N] = {0}</bdi>. العميل رقم <bdi>ID</bdi> ينام على <bdi>wait(done[ID])</bdi>، والعامل بعد ما يخلص طلبه يصحيه هو بالاسم <bdi>signal(done[ID])</bdi>.",
        "**ادخل لو فيه مكان وإلا امشِ فوراً (<bdi>Check & Go — No Waiting Area</bdi>)** ← **إياك تعمل <bdi>wait</bdi> على العداد!** لأن <bdi>wait</bdi> هينيمه لو المكان مليان. الحل: متغير عادي <bdi>int freeCnt = K</bdi> محمي بـ <bdi>mutex = 1</bdi> ومتغير محلي <bdi>bool enter = false</bdi> جوا <bdi>if (freeCnt >= need)</bdi>!"
      ]
    },
    {
      title: "2. الخريطة الكاملة لأسئلة الامتحان في هذا الجزء",
      tag: "توزيع الدرجات",
      pointsAr: [
        "**الجزء الأول — تتبع التزامن والأقفال (<bdi>2–5 درجات</bdi>)**: حساب قيمة <bdi>Semaphore</bdi> النهائية، تتبع <bdi>Spinlock / SleepLock / Semaphore</bdi> (أقصى وأقل عدد طباعات أو عكس <bdi>release/acquire</bdi>)، أو حساب القيم الممكنة لمتغير مشترك (<bdi>Race Condition Interleaving</bdi>).",
        "**الجزء الثاني — الـ <bdi>Deadlocks</bdi> (<bdi>6 درجات ثابتة</bdi>)**: إما تحديد الشرط المكسور في <bdi>Deadlock Prevention</bdi>، أو معادلة أقصى عدد عمليات بدون ديدلوك <bdi>n(k-1)+1 <= R</bdi>، أو رسمة <bdi>Resource Allocation Graph (RAG)</bdi> وفك الحلقة بترتيب <bdi>get()</bdi>، أو جدول <bdi>Banker's Algorithm</bdi> / <bdi>Detection</bdi>.",
        "**الجزء الثالث — مسألة الكود الكبيرة بالـ <bdi>Semaphores</bdi> (<bdi>12–14 درجة في كل فاينال بلا استثناء!</bdi>)**: كتابة أو تصحيح <bdi>Pseudocode</bdi> يحقق 3 مطالب: <bdi>Protection</bdi> + <bdi>Synchronization</bdi> + <bdi>Fairness</bdi> مع تحديد القيم الابتدائية."
      ]
    }
  ],

  /* 2. Master Pattern Catalog (10 Patterns capturing ALL sheets + exams) */
  patterns: [
    {
      id: "pat-1",
      category: "semaphores",
      badge: "النمط 1 • أساسيات التتبع",
      title: "حساب قيمة الـ Semaphore ومعنى القيمة السالبة وعكس wait/signal",
      seenIn: ["Sheet 6 MCQ 4, 8, 13", "Summer 2025 Q1.1", "Jan 2026 Q3A.2"],
      whenToSpotAr: "لما يديك قيمة ابتدائية <bdi>S0</bdi> وعدد عمليات <bdi>wait</bdi> و <bdi>signal</bdi>، أو يسألك عن معنى <bdi>S = -k</bdi>، أو يعكس ترتيب <bdi>release/signal</bdi> قبل الـ <bdi>Critical Section</bdi>.",
      ideaAr: "• كل عملية <bdi>wait(S)</bdi> اكتملت بتنقص القيمة بـ <bdi>1</bdi>، وكل <bdi>signal(S)</bdi> بتزودها بـ <bdi>1</bdi>.\n• لو القيمة موجبة <bdi>(+k)</bdi>: معناها فيه <bdi>k</bdi> تصاريح متاحة بدون انتظار.\n• لو القيمة سالبة <bdi>(-k)</bdi>: القيمة صحيحة مش خطأ! ومقدارها <bdi>k</bdi> يساوي **عدد العمليات النائمة حالياً في طابور انتظار هذا الـ Semaphore**.\n• لو عملية واحدة عكست الترتيب فكتبت <bdi>signal(mutex) / release(lck)</bdi> قبل الـ <bdi>Critical Section</bdi> و <bdi>wait / acquire</bdi> بعده: القفل بيتفتح لغيرها، فـ **أكثر من عملية تدخل الـ Critical Section في نفس الوقت** (انكسار الـ <bdi>Mutual Exclusion</bdi>).",
      templateCode: `// 1) Semaphore Arithmetic:
S_final = S_initial - (#wait_operations) + (#signal_operations)
// Example (Summer 2025 Q1.1): S_init = 7, 20 waits, 15 signals -> 7 - 20 + 15 = 2

// 2) Negative Value Meaning (Sheet 6 MCQ 8):
S == -3  ==>  3 processes are currently blocked in S.queue

// 3) Reversed Lock/Semaphore Bug (Sheet 6 MCQ 13 & Final Jan 2026 Q3A.2):
release(lck);        // or signal(mutex);  --> opens lock prematurely!
  critical_section;  // SEVERAL processes may execute in CS simultaneously!
acquire(lck);        // or wait(mutex);`,
      trapAr: "في سؤال عكس <bdi>release/acquire</bdi> في <bdi>Jan 2026 Q3A.2</bdi> حطه كـ <bdi>[Choose ALL that Apply]</bdi>؛ إياك تختار `all processes will be deadlocked` لأن العملية المخالفة نفسها دخلت وخلصت، والنتيجة المؤكدة هي `several processes maybe executing in the critical section at the same time`."
    },
    {
      id: "pat-2",
      category: "concurrency",
      badge: "النمط 2 • Race Condition",
      title: "تداخل العمليات على متغير مشترك (Interleaving & Bounds)",
      seenIn: ["Sheet 6 Second Q1, Q2, Q3", "Sheet 6 Third Q1", "Summer 2025 Q1.4 & Q4A"],
      whenToSpotAr: "عمليتين بيقرأوا ويكتبوا نفس المتغير المشترك <bdi>X</bdi> أو <bdi>M</bdi> بدون أقفال (زي <bdi>N = M * 2; M = N;</bdi> مع <bdi>K = M + 1; M = K;</bdi>) ويسألك: كم عدد القيم الممكنة وما هي؟ أو ما هو الـ <bdi>Lower/Upper Bound</bdi> في لوب؟",
      ideaAr: "طالما كل عملية بتقرأ المتغير في سجل محلي مرة وتكتبه مرة، فكل القيم الممكنة بتيجي من **4 سيناريوهات فقط** لا خامس لهم:\n1) الأولى تخلص بالكامل ثم الثانية.\n2) الثانية تخلص بالكامل ثم الأولى.\n3) الاثنتان تقرآن القيمة الابتدائية القديمة معاً، ثم الأولى تكتب في النهاية (فتمسح شغل الثانية!).\n4) الاثنتان تقرآن القيمة الابتدائية القديمة معاً، ثم الثانية تكتب في النهاية (فتمسح شغل الأولى!).\n• أما لو حطينا <bdi>signal(T)</bdi> في نهاية A و <bdi>wait(T)</bdi> في بداية B (حيث <bdi>T = 0</bdi>) فده بيجبر التنفيذ يمشي <bdi>A -> B</bdi> فقط وتطلع **قيمة واحدة فقط**!",
      templateCode: `// Example: M = 10;  P1: { N = M*2; M = N; }   P2: { K = M+1; M = K; }
// 1) P1 then P2:          10 * 2 = 20  -->  20 + 1 = 21
// 2) P2 then P1:          10 + 1 = 11  -->  11 * 2 = 22
// 3) Both read 10, P1 last: P2 writes 11, then P1 overwrites 20 --> 20
// 4) Both read 10, P2 last: P1 writes 20, then P2 overwrites 11 --> 11
// Result: 4 possible values {11, 20, 21, 22}.

// Classic Tally Loop Puzzle (Sheet 6 Second Q2):
// 2 processes each run: for (1..50) tally++;  (tally starts at 0)
// Upper bound = 50 + 50 = 100 (serial execution)
// Lower bound = 2! (NOT 50! P1 loads 0->reg=1, pauses; P2 runs 49 times -> tally=49;
// P1 stores 1 overwriting 49!; P2 loads 1 on its 50th iter, pauses; P1 finishes remaining 49;
// P2 finally stores reg+1 = 2!)`,
      trapAr: "1) الطلاب بتنسى السيناريوهين 3 و 4 (<bdi>Lost Update</bdi>) فتكتب قيمتين بس بدل 4 قيم! 2) في مسألة اللوب <bdi>tally++</bdi> الـ <bdi>Lower bound</bdi> هو **2** مهما كان عدد لفات اللوب أو عدد العمليات (حتى لو 10 عمليات مش عمليتين، تظل أصغر قيمة = 2)!"
    },
    {
      id: "pat-3",
      category: "concurrency",
      badge: "النمط 3 • تتبع اللوب والأقفال",
      title: "تتبع الطباعة مع Spinlocks / Semaphores (MAX & MIN Prints) وحلول الـ Software",
      seenIn: ["Sheet 6 MCQ 9, 10, 11", "Sheet 6 Third Q2", "Jan 2023 Q1A.3", "Jan 2025 Q1B"],
      whenToSpotAr: "3 عمليات في لوب (<bdi>while(true) / goto</bdi>) بتطبع حروف <bdi>'A', 'B', 'C'</bdi> ومعاها قفلين <bdi>U, V</bdi> ويسأل عن <bdi>MAX</bdi> أو <bdi>MIN</bdi> عدد مرات الطباعة، أو كود بمتغيرين منطقيين <bdi>w1, w2</bdi> أو <bdi>S1, S2</bdi>.",
      ideaAr: "في أسئلة <bdi>MAX / MIN prints</bdi> امسك كل قفل أو سيمافور كأنه عملة (Token):\n1) دور على القفل اللي **مفيش أي عملية بتعمله <bdi>release/signal</bdi>**: العملية اللي بتطلبه هتشتغل بعدد رصيده الابتدائي فقط ثم تقف للأبد!\n2) شوف لو فيه عملية (لص!) بتعمل <bdi>acquire/wait</bdi> ومبتعملش <bdi>release/signal</bdi> في آخر لفتها: عشان تجيب الـ **<bdi>MIN</bdi>** لعملية تانية منافسة ليها، خلّي العملية اللص تسرق القفل أول ما يتفتح، فتمنع التانية تماماً ويطلع الـ <bdi>MIN = 0</bdi>!\n3) في حلول السوفتوير لعمليتين:\n   • رفع العلم الأول <bdi>w1=true; while(w2==true);</bdi> ← يضمن <bdi>Mutual Exclusion</bdi> لكن **ممكن يعمل <bdi>Deadlock</bdi>** لو الاتنين رفعوا علمهم سوا.\n   • فحص التناوب <bdi>while(S1==S2)</bdi> مع <bdi>while(S1!=S2)</bdi> ← يضمن <bdi>Mutual Exclusion</bdi> بس بيجبرهم على **التناوب الإجباري (<bdi>Strict Alternation</bdi>)**.",
      templateCode: `// Pattern A — Final Jan 2025 Q1B (Spinlocks U=FREE, V=BUSY):
// P1: acquire(U); print 'A'; release(V); goto L1;   <-- NOBODY ever calls release(U)!
// P2: acquire(V); print 'B'; release(V); goto L2;   <-- returns V (net change = 0)
// P3: acquire(V); print 'C'; goto L3;               <-- steals V forever!
// -> MAX 'A' = 1 (U becomes BUSY and is never released).
// -> MIN 'B' = 0 (when P1 releases V once, scheduler picks P3 first -> P3 steals V forever).

// Pattern B — Sheet 6 MCQ 9 (S0=1, S1=0, S2=0):
// P0 (loop): wait(S0); print '0'; signal(S1); signal(S2);
// P1 (once!): wait(S1); signal(S0);   |   P2 (once!): wait(S2); signal(S0);
// -> P0 prints #1 -> wakes P1 & P2 -> P1 gives +1 to S0, P2 gives +1 to S0 (2 extra tokens)
// -> P0 prints #2 and #3, then stalls forever -> Answer: Exactly thrice (3).`,
      trapAr: "افحص دايماً: هل <bdi>P1</bdi> و <bdi>P2</bdi> جوا <bdi>while(true)</bdi> ولا بيتنفذوا **مرة واحدة بس** (زي <bdi>Sheet 6 MCQ 9</bdi>)؟ وهل العملية بتفك نفس القفل اللي مسكته ولا بتفك قفل تاني (<bdi>acquire(U)</bdi> ثم <bdi>release(V)</bdi>)؟"
    },
    {
      id: "pat-4",
      category: "semaphores",
      badge: "النمط 4 • Precedence DAG & Fork-Join",
      title: "ترتيب المهام واعتمادية الرسوم (Precedence Graph / Parallel MergeSort)",
      seenIn: ["Sheet 6 Third Q8 & Q9", "Jan 2023 Q3B (MergeSort)", "Jan 2024 Q3B (4 Tests DAG)"],
      whenToSpotAr: "رسمة أسهم بين مهام (<bdi>S0 -> S1, S2 -> S4 -> S6</bdi> أو <bdi>test1 -> {test2, test3} -> test4</bdi>) أو تقسيم مصفوفة لنصفين يترتبوا بالتوازي ثم يُدمجوا ثم تطبع <bdi>main</bdi> رسالة النهاية.",
      ideaAr: "قاعدة تحويل أي رسمة اعتمادية لكود <bdi>Semaphores</bdi> في 10 ثوانٍ:\n1) كل الكود هنا **ترتيب (<bdi>Synchronization</bdi>)** ← كل الـ <bdi>Semaphores</bdi> تبدأ بـ **<bdi>0</bdi>**.\n2) لو عقدة <bdi>A</bdi> طالع منها سهمين لـ <bdi>B</bdi> و <bdi>C</bdi>: بعد ما <bdi>A</bdi> تخلص شغلها تعمل **مرتين <bdi>signal</bdi>** (إما على سيمافورين منفصلين <bdi>semAB, semAC</bdi> — وده الأضمن — أو مرتين على <bdi>semA</bdi> لو كل فرع بيسحب مرة واحدة).\n3) لو عقدة <bdi>D</bdi> داخل ليها سهمين من <bdi>B</bdi> و <bdi>C</bdi>: في أول <bdi>D</bdi> تعمل **مرتين <bdi>wait</bdi>** قبل ما تبدأ!\n4) لو فيه عداد مشترك (زي <bdi>numOfSuccess++</bdi> في <bdi>Jan 2024 Q3B</bdi>): حوط التعديل بـ <bdi>mutex = 1</bdi>، وخلي **<bdi>signal(done)</bdi> بره الـ <bdi>if</bdi>** عشان اللي مستنيها ميقفش للأبد لو الشرط طلع <bdi>false</bdi>!",
      templateCode: `// Template 1: DAG (Jan 2024 Q3B: test1 -> {test2, test3} -> test4 -> main print)
Semaphores: mutex = 1, t1_done = 0, t23_done = 0, all_done = 0;

void T1() {
  bool ok = test1();
  if (ok) { wait(mutex); numOfSuccess++; signal(mutex); }
  signal(t1_done); signal(t1_done); // ALWAYS signal outside if! Wakes BOTH T2 & T3
}
void T2() {
  wait(t1_done);
  if (test2()) { wait(mutex); numOfSuccess++; signal(mutex); }
  signal(t23_done);
}
void T3() {
  wait(t1_done);
  if (test3()) { wait(mutex); numOfSuccess++; signal(mutex); }
  signal(t23_done);
}
void T4() {
  wait(t23_done); wait(t23_done);   // wait for BOTH T2 and T3
  if (test4()) { wait(mutex); numOfSuccess++; signal(mutex); }
  signal(all_done);
}

// Template 2: Parallel MergeSort (Jan 2023 Q3B)
// NEVER put wait(mutex) inside recursive MergeSort()! Put sync in wrapper threads:
void MSThread(A[], l, r) { MergeSort(A, l, r); signal(sortDone); }
void MergeThread(A[], l, m, r) { wait(sortDone); wait(sortDone); Merge(A, l, m, r); signal(mergeDone); }`,
      trapAr: "أكبر كارثتين في الامتحانات السابقة:\n1) وضع <bdi>signal(done)</bdi> جوا <bdi>if (res == true)</bdi> ← لو الاختبار فشل، الخيط اللي بعده هيفضل نايم في <bdi>Deadlock</bdi> للأبد!\n2) وضع <bdi>wait(mutex)</bdi> جوا دالة <bdi>Recursive</bdi> (زي <bdi>MergeSort</bdi> أو <bdi>RecurseMax</bdi>) ← أول نداء داخلي هيقفل على نفسه (**Self-Deadlock**)!"
    },
    {
      id: "pat-5",
      category: "semaphores",
      badge: "النمط 5 • الأكثر تكراراً في الفاينال!",
      title: "طابور المهام والعمال مع العدالة (Producer/Worker Queue + Fairness Array)",
      seenIn: ["Sheet 6 Q4 (FCFS), Q6 (RAM), Q10 (Safari)", "Feb 2022 Q3B (Schedulers & 4 CPUs)", "Jan 2025 Q3B (Airplane Reservation)", "Jan 2026 Q3B (RecurseMax + 4 FindMax)"],
      whenToSpotAr: "عملاء/عمليات/مهام بتبعت طلباتها مع <bdi>ID</bdi> في طابور مشترك (<bdi>Queue</bdi>)، ومجموعة عمال (<bdi>Clerks / Kernel / Dispatchers / FindMax threads</bdi>) بيسحبوا من الطابور وينفذوا، والسؤال يطلب **<bdi>Protection + Synchronization + Fairness</bdi>**!",
      ideaAr: "ده **أهم قالب في المادة كلها** (جه بـ 12–14 درجة في 2022 و 2025 و 2026!). بيتكون من 3 قطع ثابتة زي الليجو:\n1) **حماية الطابور**: <bdi>mutex_Q = 1</bdi> حول <bdi>enqueue</bdi> و <bdi>dequeue</bdi> فقط.\n2) **إيقاظ العامل**: <bdi>items_ready = 0</bdi>؛ المنتج يعمل <bdi>signal(items_ready)</bdi> بعد الإضافة، والعامل يبدأ بـ **<bdi>wait(items_ready)</bdi> قبل <bdi>wait(mutex_Q)</bdi>**.\n3) **العدالة (<bdi>Fairness</bdi>)**: مصفوفة <bdi>done[1..N] = {0}</bdi>؛ صاحب الطلب رقم <bdi>ID</bdi> يستنى على <bdi>wait(done[ID])</bdi>، والعامل اللي سحب <bdi>ID</bdi> من الطابور يعمل <bdi>signal(done[ID])</bdi> بعد ما يخلص شغله بالكامل!",
      templateCode: `// UNIVERSAL FAIR WORKER-QUEUE TEMPLATE (12-14 Marks!)
Global Semaphores:
  capacity   = MAX_CAP     // optional: only if room/RAM has max capacity (e.g. 20 or M)
  mutex_Q    = 1           // protects shared FIFO queue
  mutex_res  = 1           // protects shared counters/lists (split into mutex_A, mutex_B if independent!)
  task_ready = 0           // counts requests waiting in queue
  done[1..N] = {0}         // FAIRNESS: wakes the exact requester ID in FIFO order

void Client_or_Producer(int ID) {
  wait(capacity);                  // (if max office/RAM capacity exists)

  wait(mutex_Q);
  sharedQ.enqueue([ID, data]);
  signal(mutex_Q);
  signal(task_ready);              // notify workers

  wait(done[ID]);                  // wait for MY specific request to finish
  // safely read result[ID] here...

  signal(capacity);                // (when leaving office / freeing RAM)
}

void Worker_or_Clerk() {
  while (true) {
    wait(task_ready);              // MUST be BEFORE wait(mutex_Q)!
    wait(mutex_Q);
    [ID, data] = sharedQ.dequeue();
    signal(mutex_Q);

    // Process request (if touching shared counter, wrap ONLY that part in mutex_res;
    // if working on disjoint subarray A[beg..end] like Jan 2026 Q3B, NO mutex here -> full parallelism!)

    signal(done[ID]);              // wake up exact requester ID
  }
}`,
      trapAr: "أخطر 3 غلطات بتنقص درجات هنا:\n1) **عكس الترتيب** وكتابة `wait(mutex_Q)` قبل `wait(task_ready)` في العامل ← العامل هيمسك قفل الطابور وينام لأن الطابور فاضي، فمفيش عميل هيعرف يعمل `enqueue` (**Deadlock فوري**!).\n2) استخدام سيمافور مفرد `done = 0` بدل مصفوفة `done[ID]` ← بيضيع درجات الـ **Fairness** (وبوظ النتيجة لو عميل قرأ قبل ما دوره يخلص).\n3) قفل الشغل الطويل كله بـ `mutex` واحد رغم إن الموارد منفصلة (زي قفل `Trip A` مع `Trip B` أو قفل المصفوفة `A[beg..end]` المنفصلة في `Jan 2026`)."
    },
    {
      id: "pat-6",
      category: "semaphores",
      badge: "النمط 6 • الحجز المتعدد و Check & Go",
      title: "حجز K موارد لكل فرد + نمط (No Waiting Area / Check & Go)",
      seenIn: ["Sheet 6 Q3 (Tennis Courts), Q5 (Barbershop), Q7 (Shop 4 SalesPersons)", "Summer 2025 Q4B (Playing Area: 6 Employees, 2 per Kid)"],
      whenToSpotAr: "لما كل شخص يدخل يحتاج **أكثر من موظف/مورد معاً** (مثلاً طفل محتاج 2 موظفين من 6، أو عميل محتاج 2 بائعين من 4)، و/أو يقولك **<bdi>There is no waiting area / leaves if full / only enters if can be attended to</bdi>**.",
      ideaAr: "عندك حالتين مهمتين جداً في الشيت والامتحانات:\n• **الحالة أ (لو العميل يمشي فوراً لو مليان — مثل Barbershop Q5، أو يفحص وجود 2 معاً قبل الدخول بدون حجز نصف مورد — مثل Shop Q7 & Summer 2025 Q4B)**: نستخدم عداد صحيح <bdi>int freeEmp = 6</bdi> محمي بـ <bdi>mutex = 1</bdi>، ونفحص <bdi>if (freeEmp >= 2)</bdi>؛ لو صح ننقص 2 ونحط <bdi>enter = true</bdi>! ليه؟ عشان مستحيل طفل يمسك موظف واحد ويستنى التاني أو يدخل والعدد فردي ناقص!\n• **الحالة ب (تجميع فريق قبل حجز ملعب — Tennis Sheet 6 Q3)**: منسق الماتش يستنى عدد اللاعبين يكتمل (<bdi>2</bdi> للفردي أو <bdi>4</bdi> للزوجي عبر لوب على <bdi>wait(ready_single)</bdi>)، وبعد ما الفريق يكتمل يحجز ملعب بـ <bdi>wait(court)</bdi> (حيث <bdi>court = 3</bdi>).",
      templateCode: `// Pattern A: Summer 2025 Q4B (6 employees, each of 50 kids needs 2 employees, no waiting area)
Global Variables:  freeEmp = 6;
Global Semaphores: mutex = 1, emp_req = 0, emp_done = 0;

void Kid() { // 50 instances
  bool entered = false;
  wait(mutex);
  if (freeEmp >= 2) {
    freeEmp -= 2;        // atomically claim BOTH employees (no hold-and-wait!)
    entered = true;
  }
  signal(mutex);

  if (entered) {
    signal(emp_req); signal(emp_req); // wake 2 Employee threads (1 watch + 1 photo)
    // Kid plays in playing area...
    wait(emp_done);  wait(emp_done);  // wait until both employees finish with kid

    wait(mutex);
    freeEmp += 2;
    signal(mutex);
  } // else: no waiting area -> kid leaves (or loops if prompt says waits outside door)
}

void Employee() { // 6 instances
  while (true) {
    wait(emp_req);
    // Watch kid OR take & send photos...
    signal(emp_done);
  }
}`,
      trapAr: "لو كتبت `if (freeEmp >= 2)` من غير `wait(mutex)` حواليها، طفلين هيدخلوا في نفس اللحظة وهما شايفين `freeEmp == 2` ويسحبوا 4 موظفين وهميين (**Race Condition**)! دايماً الفحص والطرح جوا نفس الـ `mutex`."
    },
    {
      id: "pat-7",
      category: "deadlocks",
      badge: "النمط 7 • Deadlock Prevention",
      title: "شروط الـ Deadlock الأربعة وكيف نكسر كلاً منها (بأمثلة يناير 2026!)",
      seenIn: ["Sheet 7 MCQ 15–19 & Second Q1", "Jan 2024 Q3A.1", "Jan 2025 Q3A.2", "Jan 2026 Q3A.1 (a, b, c, d)"],
      whenToSpotAr: "يديك تصرف معين في نظام التشغيل (تحميل، فلاسفة، سحب ذاكرة، ترتيب طلبات) ويسألك: **أي شرط من الأربعة انكسر؟** أو إزاي تعدل كود <bdi>get()</bdi> لمنع الديدلوك.",
      ideaAr: "احفظ جدول الربط المباشر طبقاً لتصنيف د. أحمد صلاح ومحاضرة <bdi>L09 Slides 38–40 & 71</bdi> وشيت 7:\n1) **<bdi>Mutual Exclusion</bdi>**: لا يمكن كسره للموارد غير القابلة للمشاركة (كالطابعة والشوكة).\n2) **<bdi>Hold & Wait</bdi>**: يُكسر بطلب وحجز **كل** الموارد دفعة واحدة قبل البدء (أو عدم طلب أي مورد والعملية معها مورد آخر). *(عيبه: استغلال ضعيف للموارد واحتمال التجويع)*.\n3) **<bdi>Non-Preemption (No Preemption)</bdi>**: له طريقتان صريحتان في <bdi>L09 Slide 39</bdi>:\n   • **Opt 1**: الـ <bdi>OS / Kernel</bdi> يسحب المورد بالقوة (مثل عمل <bdi>suspend / swap-out</bdi> لعملية على الديسك عند امتلاء الـ <bdi>RAM</bdi> — `Jan 2026 3A.1d`).\n   • **Opt 2**: لو عملية معها موارد واترفض طلبها الجديد، **تفك اللي حجزته (<bdi>free/undo</bdi>) وتطلبه تاني لاحقاً** (`Sheet 7 Second Q1(i)` و `Jan 2026 3A.1c`).\n4) **<bdi>Circular Wait</bdi>**: يُكسر بطريقتين في المنهج:\n   • **ترتيب خطي للموارد (<bdi>Linear Ordering: R1 < R2 < ...</bdi>)** بحيث كل عملية تطلب تصاعدياً فقط (`Jan 2025 Q3A.2`).\n   • **تقليل عدد المتنافسين في الغرفة لـ <bdi>N - 1</bdi>** (مثل السماح لـ **4 فلاسفة فقط** بالجلوس مع 5 شوكات `room = 4` في `Jan 2026 3A.1b` و `Sheet 7 Fifth Q1`: الشوك لا تزال محجوزة بـ Hold & Wait، لكن الدائرة المقفولة من 5 مستحيل تتقفل!).",
      templateCode: `// Quick Mapping Cheat Table (Sheet 7 + Jan 2024 + Jan 2025 + Jan 2026):
1. "Allocate ALL required disk/resources at once, else don't load"  ==> Breaks: Hold & Wait
2. "If no RAM space left during alloc, FREE allocated so far & retry" ==> Breaks: Non-preemption (L09 S39 Opt2)
3. "Kernel runs out of RAM -> SUSPEND process to disk"                ==> Breaks: Non-preemption (L09 S39 Opt1)
4. "5 forks on table, allow only 4 philosophers to sit (room = N-1)"  ==> Breaks: Circular Wait
5. "Number resources A<B<C<D and reorder P1: get(B); get(D); get(E);" ==> Breaks: Circular Wait`,
      trapAr: "أشهر غلطة في الامتحان: اختيار `Hold & Wait` في سؤال `free allocated space till now and reacquire` أو سؤال `4 philosophers with 5 forks`! في منهج المحاضرة (`L09 S39` و `Sheet 7 Second Q1`) فك المحجوز عند رفض الطلب اسمه **Non-preemption**، وتقليل الفلاسفة لـ 4 بيكسر **Circular wait**!"
    },
    {
      id: "pat-8",
      category: "deadlocks",
      badge: "النمط 8 • قانون الموارد المتطابقة",
      title: "معادلة أقصى عدد عمليات مضمون بدون Deadlock (Max-n Formula & Room = N-1)",
      seenIn: ["Sheet 7 MCQ 2 & MCQ 12", "Sheet 7 Fifth Q1 (Communication Channels)", "Jan 2024 Q3A.2"],
      whenToSpotAr: "نظام فيه <bdi>R</bdi> نسخ من مورد واحد (مثلاً 7 <bdi>tape drives</bdi> أو 6 <bdi>drives</bdi> أو <bdi>N channels</bdi>)، وكل عملية بتحتاج حد أقصى <bdi>k</bdi> نسخ، ويسأل: ما أكبر عدد عمليات <bdi>n</bdi> يضمن أن النظام **<bdi>Deadlock-Free</bdi>**؟",
      ideaAr: "فكر في **أسوأ توزیع قبل ما الدنيا تقفل**: كل عملية من الـ <bdi>n</bdi> تاخد <bdi>(k - 1)</bdi> موارد (يعني فاضلها مورد واحد بس وتخلص!). لو مجموع اللي خدوه <bdi>n * (k - 1)</bdi> استهلك كل الـ <bdi>R</bdi> موارد، هيحصل ديدلوك. لكن لو فضل **مورد واحد بس زيادة (<bdi>+ 1</bdi>)**، عملية واحدة هتاخده وتكمل <bdi>k</bdi> وتخلص وتفك مواردها للباقيين!\n• إذن الشرط المضمون 100% هو: **<bdi>n * (k - 1) + 1 <= R</bdi>**، ومنها: **<bdi>n_max = floor((R - 1) / (k - 1))</bdi>**.",
      templateCode: `// Formula:   n * (k - 1) + 1 <= R   ===>   n_max = floor( (R - 1) / (k - 1) )

// Ex 1 (Jan 2024 Q3A.2): R = 7 tape drives, each needs k = 3:
// n * (3 - 1) + 1 <= 7  -->  2n <= 6  -->  n_max = 3 processes.

// Ex 2 (Sheet 7 MCQ 12): R = 6 tape drives, each needs k = 3:
// n * (3 - 1) + 1 <= 6  -->  2n <= 5  -->  n_max = 2 processes.

// Ex 3 (Sheet 7 MCQ 2):  n = 3 processes, R = 4 resources, k = 2:
// 3 * (2 - 1) + 1 = 4 <= 4  -->  Deadlock CAN NEVER OCCUR!

// Ex 4 (Sheet 7 Fifth Q1): N channels, each process needs k = 2 channels (1 at a time):
// n_max = floor((N - 1) / (2 - 1)) = N - 1  ==>  Use semaphore Room = N - 1 before wait(channels)!`,
      trapAr: "إياك تقسم <bdi>R / k</bdi> مباشرة! في <bdi>Jan 2024</bdi> الطلاب اللي قسمت <bdi>7 / 3 = 2</bdi> غلطت لأن الإجابة الصحيحة هي **3**؛ دايماً اطرح 1 من البسط و 1 من المقام: <bdi>(R - 1) / (k - 1)</bdi>."
    },
    {
      id: "pat-9",
      category: "deadlocks",
      badge: "النمط 9 • Resource Allocation Graph (RAG)",
      title: "تحليل رسومات RAG واستخراج حلقات Hold-Wait من الكود",
      seenIn: ["Sheet 7 Second Q2 & Q3", "Jan 2023 Q3A (a, b, c)", "Jan 2025 Q3A.1 & Q3A.2"],
      whenToSpotAr: "يديك رسمة دوائر (عمليات) ومربعات بنقط (موارد بنسخها) ويسأل: هل فيه <bdi>Deadlock</bdi> ومين العمليات المتورطة؟ أو يديك كود <bdi>get(A); get(B);</bdi> ويطلب كتابة السلسلة <bdi>R -> P -> R -> P</bdi>.",
      ideaAr: "1) **اتجاه الأسهم مقدس**:\n   • سهم <bdi>Resource -> Process</bdi> = المورد **محجوز حالياً** بواسطة العملية (<bdi>Held by</bdi>).\n   • سهم <bdi>Process -> Resource</bdi> = العملية **تطلب وتنتظر** المورد (<bdi>Requests</bdi>).\n2) **طريقة الاختزال (<bdi>Graph Reduction</bdi>) — الأضمن مع الموارد متعددة النسخ**:\n   • دور على عملية **مفيش سهم طلب طالع منها** (أو طلبها متاح في المربع حالياً).\n   • خلّصها وامسح كل أسهمها (رجّع نسخها للمربعات).\n   • كرر لحد ما كل العمليات تخلص (**No Deadlock**)، أو تتبقى عمليات مقفولة مش قادرة تتحرك (**Deadlock = Yes**).\n3) **قاعدة الحلقة (<bdi>Cycle Rule</bdi>)**:\n   • لو كل مورد نسخة واحدة (<bdi>1 instance</bdi>): وجود <bdi>Cycle</bdi> = **<bdi>Deadlock</bdi> أكيد 100%**.\n   • لو فيه موارد متعددة النسخ (<bdi>multi-instance</bdi>): الـ <bdi>Cycle</bdi> شرط ضروري لكن **غير كافٍ** (ممكن عملية بره الحلقة تفك نسخة فتفك الحلقة، زي `Jan 2023 Q3A(a)`!).",
      templateCode: `// Extracting RAG Hold-Wait Cycle from Code (Sheet 7 Second Q3 & Final Jan 2025 Q3A):
// P0: get(A); get(B); get(C);
// P1: get(D); get(E); get(B);
// P2: get(C); get(F); get(D);
//
// Suppose each grabs its first two resources and blocks on its 3rd:
// - B is held by P0, and P0 requests C:   B -> P0 -> C
// - C is held by P2, and P2 requests D:   C -> P2 -> D
// - D is held by P1, and P1 requests B:   D -> P1 -> B
// Cycle:  B -> P0 -> C -> P2 -> D -> P1 -> B
//
// Single-process fix (break Circular Wait via linear order A < B < C < D < E < F):
// Reorder P1 only:  get(B); get(D); get(E);   (now all shared resources obey B -> C -> D!)`,
      trapAr: "1) عكس الأسهم في الكتابة النصية (كتابة `P0 -> B` بمعنى ماسكة B غلط! الصح `B -> P0` يعني B ممسوك بواسطة P0، و `P0 -> C` يعني P0 تطلب C). 2) في تحديد `Deadlocked Processes` في الشيت (`Sheet 7 Second Q2(a)`): ركز على العمليات المكونة للحلقة المقفولة (ولو فيه عملية أخرى مستنية على مورد مسكاه الحلقة وضّحها بوضوح، وإياك تكتب عملية منعزلة أو خلصت)."
    },
    {
      id: "pat-10",
      category: "deadlocks",
      badge: "النمط 10 • Banker's & Detection",
      title: "خوارزمية البنك (Banker's Safety & Request) مقابل اكتشاف الديدلوك (Detection)",
      seenIn: ["Sheet 7 MCQ 5, 6, 7, 10, 23", "Sheet 7 Third Q1–Q5 & Fourth Q1–Q3", "Feb 2022 Q3A", "Jan 2023 Q1B.4", "Jan 2024 Q3A.3"],
      whenToSpotAr: "جداول <bdi>Allocation</bdi> مع <bdi>Max / Claim</bdi> (تبقى **<bdi>Banker's Avoidance</bdi>**) أو جداول <bdi>Allocation</bdi> مع <bdi>Request</bdi> حالي فقط (تبقى **<bdi>Deadlock Detection</bdi>**).",
      ideaAr: "افصل بين الخوارزميتين بوضوح تام:\n1) **<bdi>Banker's Algorithm (Avoidance)</bdi>**:\n   • احسب <bdi>Available = Total - sum(Allocation)</bdi>، واحسب مصفوفة المتبقي <bdi>Need = Max - Allocation</bdi>.\n   • دور على عملية <bdi>Need <= Work (Available)</bdi>؛ لما تخلص ضيف الـ **<bdi>Allocation</bdi>** بتاعها على <bdi>Work</bdi> (`Work += Alloc[i]`). *(تشيك ذكي: في الآخر لازم `Work` النهائي يساوي `Total Resources` بالظبط!)*\n   • لو جالك طلب جديد <bdi>Req</bdi>: اتأكد `Req <= Need` و `Req <= Avail`، افترض مؤقتاً إنك اديتهولها (`Avail -= Req`, `Alloc += Req`, `Need -= Req`)، وشغّل فحص الأمان. لو **Safe** اقبل؛ لو **Unsafe** ارفض الطلب واعمل للعملية **<bdi>BLOCK</bdi>** (مش Exit!).\n2) **<bdi>Deadlock Detection Algorithm</bdi>**:\n   • مفيش `Max` هنا! فيه <bdi>Request</bdi> حالي بس.\n   • **قاعدة ذهبية في الشيت (`Sheet 7 Fourth Q1`)**: أي عملية مش ماسكة أي موارد حالياً (**<bdi>Allocation == [0, 0, ...]</bdi>**) بتتعلم فوراً **غير متورطة في الديدلوك (<bdi>Deadlocked = No, Reason: Not holding any resource</bdi>)** حتى لو كانت طالبة موارد أكتر من المتاح!\n   • بعدها نمشي بـ <bdi>Request[i] <= Work</bdi> ونضيف `Alloc[i]` لـ `Work`؛ اللي ميتعلمش في النهاية هو اللي **<bdi>Deadlocked = Yes</bdi>**.",
      templateCode: `// 1) BANKER'S ALGORITHM CHECKLIST:
Avail = Total - Sum(Alloc);
Need[i] = Max[i] - Alloc[i];
Work = Avail;
while (exists unfinished P_i with Need[i] <= Work) {
  Work = Work + Alloc[i];   // NEVER add Max or Need! Always add Alloc[i]!
  mark P_i finished;
}
// Sanity Check: at end of a Safe Sequence, Work MUST equal Total!
// If request makes state UNSAFE -> Deny request & BLOCK process (state = Blocked, L09 S51 / Jan 2023 Q1B.4).

// 2) DEADLOCK DETECTION CHECKLIST (Sheet 7 Fourth Q1):
// Step 1: For every P_i where Alloc[i] == [0, ..., 0] -> Finish[i] = true ("Not holding any resource" -> NOT deadlocked!)
// Step 2: While exists unfinished P_i with Request[i] <= Work:
//           Work = Work + Alloc[i]; Finish[i] = true;
// Step 3: Any P_i still having Finish[i] == false is DEADLOCKED!`,
      trapAr: "3 فخاخ كلاسيكية:\n1) جمع `Need` أو `Max` على `Work` بدل `Allocation`!\n2) الاعتقاد إن رفض طلب في `Banker's` بيموّت العملية (`Exit`) — الصح إنها بتبقى **`Blocked`** (`Jan 2023 Q1B.4`).\n3) في `Deadlock Detection`: اعتبار عملية `Allocation = [0, 0]` في ديدلوك لأن `Request > Available` — الصح طبقاً لنموذج حل `Sheet 7 Fourth Q1` إنها **`No (Not holding any resource)`** لأنها مابتعطلش حد!"
    }
  ],

  /* 3. Complete Walkthrough of All 6 Final Exam 12-14 Mark Semaphore Coding Problems */
  examCodingArchive: [
    {
      exam: "فاينال يناير 2026 — Q3B (13 درجة)",
      questionId: "fin26-q3b",
      title: "البحث التكراري عن أكبر عنصر + 4 خيوط عمال (RecurseMax + 4 FindMax Threads)",
      patternUsed: "النمط 5 (Worker Queue + Fairness Array) + النمط 4 (Fork-Join بدون قفل Recursion)",
      problemSummaryAr: "خيط واحد `RecurseMax` بيقسم المصفوفة لنصفين تكرارياً لحد `sizeThreshold`، ولما يوصل لجزء صغير بيبعت `[ID, beg, end]` في طابور مشترك `subarrQ` لـ 4 خيوط `FindMax()` شغالين في `while(true)` عشان يحطوا أكبر عنصر في `A[beg]`، وبعدها `RecurseMax` يقرأ `A[beg]` ويرجع الماكس لـ `main` عشان تطبعه.",
      whyThisSolutionAr: [
        "**Protection**: نحمي `subarrQ` فقط بـ `mutex_Q = 1`. **ممنوع** نحط `mutex` على المصفوفة `A[]` لأن كل subarray حدودها `[beg..end]` منفصلة تماماً عن غيرها، فالأربع خيوط يشتغلوا بالتوازي الكامل!",
        "**Synchronization**: `subarr_ready = 0` عشان الـ 4 خيوط يناموا لو الطابور فاضي، و `all_done = 0` عشان `main` متطبعش قبل ما `RecurseMax` تخلص (لأن خيوط `FindMax` في `while(true)` مبتنتهيش).",
        "**Fairness & Exact Match**: مصفوفة `subarr_done[1..2*N] = {0}`؛ كل فرع في `RecurseMax` ينام على `wait(subarr_done[ID])` الخاص بيه، والعامل بعد ما يخلص الـ `Swap` يعمل `signal(subarr_done[ID])`."
      ],
      keySemaphores: "mutex_Q = 1 | subarr_ready = 0 | subarr_done[1..2*N] = {0} | all_done = 0"
    },
    {
      exam: "فاينال صيف 2025 — Q4B (6 درجات)",
      questionId: "sum25-q4b",
      title: "منطقة ألعاب الأطفال (6 موظفين، كل طفل يحتاج 2 موظفين، بدون منطقة انتظار)",
      patternUsed: "النمط 6 (Check & Go + Multi-Resource Claim بدون Fairness)",
      problemSummaryAr: "6 موظفين و 50 طفل عند الباب، كل طفل محتاج 2 موظفين معاً (واحد يراقبه وواحد يصوره)، ومفيش منطقة انتظار (الطفل يدخل فقط لو فيه 2 فاضيين).",
      whyThisSolutionAr: [
        "**منع Hold & Wait والسباق**: متغير `freeEmp = 6` محمي بـ `mutex = 1`؛ الطفل يفحص `if (freeEmp >= 2)` ويخصم 2 مرة واحدة جوا الـ `mutex` ويحفظ النتيجة في متغير محلي `bool entered`.",
        "**Synchronization**: الطفل اللي دخل يعمل مرتين `signal(emp_req)` ليوقظ موظفين، وبعد اللعب يستنى مرتين `wait(emp_done)` ثم يرجع `freeEmp += 2` جوا `mutex`."
      ],
      keySemaphores: "mutex = 1 | emp_req = 0 | emp_done = 0  (+ int freeEmp = 6)"
    },
    {
      exam: "فاينال يناير 2025 — Q3B (12 درجة)",
      questionId: "fin25-q3b",
      title: "مكتب حجز الطيران (100 عميل، 3 موظفين، رحلتان A و B، سعة المكتب 20 + Fairness)",
      patternUsed: "النمط 5 (Worker Queue + Fairness Array + Split Mutexes + Capacity)",
      problemSummaryAr: "سعة المكتب 20 عميلاً، كل عميل يختار رحلة عشوائياً (1 أو 2) ويدخل طابور `InfoQueue`، و3 موظفين يسحبون من الطابور ويحجزون في `Trip A` (10 مقاعد) أو `Trip B` (15 مقعداً) إن وجد مكان، ثم يطبع العميل نتيجته ويغادر.",
      whyThisSolutionAr: [
        "**Capacity**: `Capacity = 20`؛ `wait(Capacity)` قبل دخول المكتب و `signal(Capacity)` عند المغادرة.",
        "**Max Concurrency Protection**: نفصل 4 أقفال مستقلة `mutex_rand = 1`, `mutex_Q = 1`, `mutex_A = 1`, `mutex_B = 1` عشان موظف يحجز لعميل في `Trip A` في نفس اللحظة اللي موظف تاني بيحجز في `Trip B`!",
        "**Synchronization & Fairness**: `cust_ready = 0` لإيقاظ الموظفين، ومصفوفة `cust_done[1..100] = {0}` عشان العميل رقم `ID` ميفحصش `Reserved[ID]` إلا لما الموظف يخلص طلبه هو."
      ],
      keySemaphores: "Capacity = 20 | mutex_rand = 1 | mutex_Q = 1 | mutex_A = 1 | mutex_B = 1 | cust_ready = 0 | cust_done[1..100] = {0}"
    },
    {
      exam: "فاينال يناير 2024 — Q3B (12 درجة)",
      questionId: "fin24-q3b",
      title: "رسمة اعتمادية لـ 4 اختبارات مع عداد نجاح مشترك (Precedence DAG + Shared Counter)",
      patternUsed: "النمط 4 (Precedence DAG + Mutex حول العداد + Signal خارج الـ if)",
      problemSummaryAr: "`test1` لازم يخلص قبل `test2` و `test3` (يشتغلوا بالتوازي)، و `test4` يستنى الاتنين يخلصوا، وكل اختبار ناجح يزود `numOfSuccess`، وفي النهاية تطبع النتيجة.",
      whyThisSolutionAr: [
        "**Precedence**: `t1_done = 0` (تعملها `T1` مرتين `signal` عشان تصحي `T2` و `T3`)، و `t23_done = 0` (تستناها `T4` مرتين `wait`)، و `all_done = 0` للطباعة.",
        "**Protection**: `mutex = 1` حول `numOfSuccess++` فقط (مش حول دالة `test()` نفسها عشان `T2` و `T3` يشتغلوا بالتوازي!).",
        "**الفخ الأهم**: `signal` الانتهاء لازم تكون **خارج `if (res)`** وإلا لو الاختبار فشل النظام كله يتجمد!"
      ],
      keySemaphores: "mutex = 1 | t1_done = 0 | t23_done = 0 | all_done = 0"
    },
    {
      exam: "فاينال يناير 2023 — Q3B (12 درجة)",
      questionId: "fin23-q3b",
      title: "الترتيب بالدمج المتوازي (Parallel MergeSort: 2 MSThread + 1 MergeThread)",
      patternUsed: "النمط 4 (Fork-Join بدون أي Mutex لأن النصفين منفصلان)",
      problemSummaryAr: "خيطان `MSThread` يرتبان نصفي المصفوفة `[1..N/2]` و `[N/2+1..N]` بالتوازي، وخيط `MergeThread` يدمج النصفين، ثم تطبع `main` كلمة `Finished`.",
      whyThisSolutionAr: [
        "**لا يوجد Mutex**: النصفان منفصلان تماماً في الذاكرة؛ إضافة `mutex` تمنع التوازي أو تسبب **Self-Deadlock** داخل `MergeSort` التكرارية.",
        "**Synchronization**: كل `MSThread` ينتهي بـ `signal(sortDone)`؛ `MergeThread` يبدأ بمرتين `wait(sortDone)` وينتهي بـ `signal(mergeDone)`؛ و `main` تعمل `wait(mergeDone)` قبل `Print`."
      ],
      keySemaphores: "sortDone = 0 | mergeDone = 0"
    },
    {
      exam: "فاينال فبراير 2022 — Q3B (12 + 2 درجة)",
      questionId: "fin22-q3b",
      title: "محاكاة دورة حياة العمليات (Long-Term Scheduler + 4 Dispatchers + 4 CPUs + RAM Limit M)",
      patternUsed: "النمط 5 (Multi-Stage Pipeline + Capacity M + Per-CPU Semaphores + Fairness)",
      problemSummaryAr: "`N` عمليات في `newQ`، أقصى سعة للـ `RAM` هي `M` عمليات، `long_term_sched` ينقل من `newQ` لـ `readyQ`، و 4 `dispatcher(CPU_ID)` يسحبون لـ 4 معالجات `CPU(CPU_ID)` ثم ينقلونها لـ `exitQ` ويحررون مكان الـ `RAM`.",
      whyThisSolutionAr: [
        "**Protection (أعلى توازي)**: 3 أقفال مستقلة للطوابير الثلاثة `mutex_new = 1`, `mutex_ready = 1`, `mutex_exit = 1`.",
        "**Capacity & Sync**: `ram_space = M` لسعة الـ `RAM`، و `new_items = N` لعدد العمليات في `newQ`، و `ready_items = 0` لـ `readyQ`.",
        "**1-to-1 CPU Handshake & Fairness**: مصفوفة `cpu_start[0..3] = {0}` ومصفوفة `cpu_done[0..3] = {0}` لربط كل `dispatcher(id)` بمعالجه `CPU(id)` بالظبط، مع سحب `FIFO` من الطوابير للعدالة."
      ],
      keySemaphores: "ram_space = M | new_items = N | ready_items = 0 | mutex_new = 1 | mutex_ready = 1 | mutex_exit = 1 | cpu_start[0..3] = {0} | cpu_done[0..3] = {0}"
    }
  ],

  /* 4. Solved & Unsolved Sheet 6 + Sheet 7 Guide (Everything in the Sheets in Simple Arabic!) */
  sheetsArchive: [
    {
      sheet: "Sheet 6 — Concurrency & Semaphores",
      items: [
        {
          code: "Sheet 6 • First (13 MCQs)",
          topic: "المفاهيم الأساسية وتتبع السيمافور",
          summaryAr: "• **Mutual Exclusion (Q1, Q6)**: منع تواجد عمليتين في الـ <bdi>Critical Section</bdi> في نفس الوقت؛ عدد العمليات المسموح بها داخل الـ CS = **1** (Q3)، والقيمة الابتدائية لسيمافور الـ Mutex = **1** (Q4).\n• **Race Condition (Q5, Q12)**: النتيجة تعتمد على ترتيب التنفيذ وتسبب <bdi>Data Inconsistency</bdi>.\n• **Negative Semaphore (Q8)**: القيمة السالبة <bdi>-k</bdi> معناها وجود <bdi>k</bdi> عمليات منتظرة في طابور السيمافور.\n• **P0, P1, P2 Trace (Q9)**: <bdi>S0=1, S1=0, S2=0</bdi>؛ <bdi>P0</bdi> تطبع `'0'` وتنبه <bdi>P1, P2</bdi> (كل واحدة تشتغل مرة واحدة فترجع <bdi>+1</bdi> لـ <bdi>S0</bdi>) ← تطبع **3 مرات بالظبط (`Exactly thrice`)**.\n• **Software Flags `w1, w2` (Q10)**: تضمن <bdi>Mutual Exclusion</bdi> لكن **لا تمنع <bdi>Deadlock</bdi>** (لو الاثنتان رفعتا الراية معاً).\n• **Strict Alternation `S1, S2` (Q11 — جاءت نصاً في فاينال 2023 Q1A.3!)**: تجبر العمليتين على التناوب الصارم.\n• **عكس `signal(mutex)` قبل `wait(mutex)` (Q13 — جاءت في فاينال يناير 2026 Q3A.2!)**: عدة عمليات تدخل الـ <bdi>CS</bdi> في نفس الوقت."
        },
        {
          code: "Sheet 6 • Second Q1–Q3",
          topic: "تداخل التعليمات (Assembly Interleaving & Tally Bounds)",
          summaryAr: "• **Q1 (`x=2, y=3`)**: تنفيذ <bdi>P1 (x=x*y; y++)</bdi> ثم <bdi>P2 (x++; y=x*y)</bdi> تسلسلياً يعطي <bdi>x = 7, y = 28</bdi>. لو تداخلت التعليمات قبل الـ `STORE` تختلف النتيجة.\n• **Q2 (`tally++` 50 مرة في عمليتين)**: الحد الأقصى = **100**، والحد الأدنى = **2** (حتى مع أي عدد <bdi>k</bdi> من العمليات يظل الحد الأدنى 2 والحد الأقصى <bdi>50k</bdi>).\n• **Q3 (`X=5`, `X=X*2` و `X=X+1` — جاءت في صيف 2025 Q4A بـ `M=10`!)**: 4 قيم ممكنة <bdi>{6, 10, 11, 12}</bdi>."
        },
        {
          code: "Sheet 6 • Third Q1–Q2",
          topic: "تتبع الـ Semaphores (Ordering & Halting Trace)",
          summaryAr: "• **Q1 (إضافة `T=0`: `signal(T)` بعد A و `wait(T)` قبل B — جاءت في صيف 2025 Q1.4!)**: تجبر الترتيب <bdi>A -> B</bdi> فتنتج **قيمة واحدة فقط** (<bdi>5*2 + 1 = 11</bdi>).\n• **Q2 (`U=3, V=0` — فكرة فاينال يناير 2025 Q1B!)**: <bdi>P1</bdi> تطبع `'C'` ثلاث مرات لأن مفيش `signal(U)`؛ كل مرة تدي `signal(V)`؛ <bdi>P2</bdi> تاخد `V` وترجعه (صافي التغيير صفر) بينما <bdi>P3</bdi> تستهلك `V` وتطبع `'D'` ثلاث مرات؛ أقل عدد طباعات لـ `'A'` في <bdi>P2</bdi> هو **0** لو <bdi>P3</bdi> خطفت الـ `V` في كل مرة!"
        },
        {
          code: "Sheet 6 • Third Q3–Q8 (محلولة)",
          topic: "مسائل الكود الستة المحلولة في الشيت",
          summaryAr: "• **Q3 (3 ملاعب تنس فردي/زوجي)**: `court = 3`، ومنسق الفردي ينتظر 2 `wait(ready_single)` ومنسق الزوجي ينتظر 4 `wait(ready_double)` قبل حجز الملعب.\n• **Q4 (محاكاة جدولة FCFS — أصل مسألة العدالة!)**: `mutex1=1` لـ `random`، `mutex2=1` للطابور، `ready=0` للكورنل، ومصفوفة `finished[1..5] = {0}` للعدالة.\n• **Q5 (صالون الحلاقة Barbershop)**: `ChairsCnt = N` بمتغير محمي بـ `X = 1` مع `bool Enter` (لو مفيش كرسي الزبون يمشي فوراً!) + `B_Chair = 1`.\n• **Q6 (حجز ذاكرة 128 MB بـ FCFS)**: الكيرنل يسحب الطلب من الطابور ويفضل يفحص `mem_size >= p_size` جوا `mutex3` لحد ما عملية تخلص وتزود `mem_size`.\n• **Q7 (المتجر و 4 بائعين — أصل مسألة صيف 2025 Q4B!)**: الزبون يفحص `if (SalesCnt >= 2)` جوا `mutex` فيخصم 2 مرة واحدة، و `Coord = 4` لتنسيق الـ 4 أشخاص بين البيع والكاشير.\n• **Q8 (رسمة الاعتمادية `S0..S6` — أصل فاينال 2024 Q3B!)**: سيمافور `= 0` لكل سهم (أو لكل عقدة مع تكرار `signal` بعدد الأسهم الخارجة و `wait` بعدد الأسهم الداخلة)."
        },
        {
          code: "Sheet 6 • Third Q9–Q12 (غير محلولة في الشيت — محلولة هنا!)",
          topic: "حلول مسائل الشيت غير المحلولة (Precedence, Jurassic Park, Non-negative Sem, Santa Claus)",
          summaryAr: "• **Q9 (`S0: x=6,y=7,z=9`; `S1: a=x+y`; `S2: b=y+z`; `S3: c=x+z`; `S4: m=a+b+c`)**: `S0` تسبق `{S1, S2, S3}` (تشتغل التلاتة بالتوازي بعد `S0` عبر 3 إشارات `signal(s0_done)`)، و `S4` تنتظر التلاتة بثلاثة `wait(s123_done)`.\n• **Q10 (Jurassic Park — `m` ركاب و `n` سيارات مع Fairness)**: نفس النمط 5! طابور ركاب `passQ` محمي بـ `mutex_Q = 1`، `pass_ready = 0` لإيقاظ السيارة الفاضية، ومصفوفة `ride_done[1..m] = {0}` عشان كل راكب ينزل بعد ما رحلته هو تخلص بالترتيب.\n• **Q11 (مقارنة السيمافور غير السالب مع السالب)**: متكافئان وظيفياً تماماً في البرامج! الفرق الوحيد أن التعريف القياسي يخزن سالب عدد المنتظرين في `s.count`، بينما التعريف الآخر يبقي `s.count == 0` ويعرف المنتظرين من فحص `s.queue` مباشرة.\n• **Q12 (Santa Claus — 9 غزلان وأقزام بحد 3 مع أولوية الغزلان)**: عداد `reindeerCnt = 0` و `elfCnt = 0` بـ `mutex = 1`، وسيمافور `elfTex = 1` يمنع دخول مجموعة أقزام جديدة لحد ما الـ 3 يرجعوا؛ الغزلان الـ 9 أو الأقزام الـ 3 يصحّوا سانتا بـ `signal(santaSem)`، ولما يصحى سانتا يفحص `if (reindeerCnt == 9)` الأول قبل الأقزام لتحقيق الأولوية!"
        }
      ]
    },
    {
      sheet: "Sheet 7 — Deadlocks",
      items: [
        {
          code: "Sheet 7 • First (23 MCQs + Q2 Trace)",
          topic: "كل أفكار اختر وتتبع القفلين `foo / bar`",
          summaryAr: "• **أهم قواعد الـ 23 MCQ**: الديدلوك = كل عملية `blocked` للأبد (Q1)؛ التكرار في سحب المورد من نفس العملية يسبب **Starvation** (Q3, Q22)؛ معادلة `n(k-1)+1 <= R` (Q2, Q12)؛ `Banker's` يفحص `resource allocation state` (Q4)؛ طلبات الموارد تتم عبر **System Calls** (Q14)؛ الـ Prevention يكسر **شرطاً واحداً على الأقل** (Q15)؛ في نظام شغال بـ `Banker's` التغيير الوحيد الآمن بدون إحداث ديدلوك هو **زيادة `Available` بإضافة موارد جديدة** (`Answer: iii` في Q23).\n• **First Q2 Trace (`foo`: `wait(S); wait(R);` مقابل `bar`: `wait(R); wait(S);`)**:\n  (a) **نعم يحدث Deadlock!** لو `foo` نفذت `wait(S)` ثم حصل تبديل ونفذت `bar` تعليمة `wait(R)`، الاثنتان تقفان للأبد.\n  (b) **نعم يمكن حدوث Indefinite Postponement (Starvation)** لو إحداهما دخلت وخرجت وحصلت على المعالج في كل لفة بينما الأخرى تصادف القفل مشغولاً دائماً."
        },
        {
          code: "Sheet 7 • Second Q1–Q3",
          topic: "Deadlock Prevention & Resource Allocation Graphs",
          summaryAr: "• **Q1**: (i) تفريغ الموارد قبل طلب المزيد = **Non Preemption**؛ (ii) الترقيم الخطي للموارد = **Circular Wait**؛ (iii) طلب كل الموارد معاً = **Hold and Wait**.\n• **Q2 (ثلاث رسومات RAG — جاءت في فاينال 2023 Q3A!)**: الأولى `Yes (P1, P3)`، الثانية `No (-)` لأن `P3` بتخلص وتفك الموارد، الثالثة `Yes (P1, P2, P3)`.\n• **Q3 (كود `P0, P1, P2` مع الموارد `A..F` — جاء نصاً في فاينال يناير 2025 Q3A!)**: حلقة `B -> P0 -> C -> P2 -> D -> P1 -> B`، وتتحل بتعديل `P1` لتطلب `get(B)` قبل `get(D), get(E)`."
        },
        {
          code: "Sheet 7 • Third Q1–Q5",
          topic: "Deadlock Avoidance (Banker's Algorithm)",
          summaryAr: "• **Q1**: طلب يسبب ديدلوك = عملية تطلب **كل الـ `Available` الحالي** وهي لسه مكملتش الـ `Max Claim` بتاعها (زي `P1` تطلب `(2,2,2,4)` فيصبح المتاح أصفاراً ولا أحد يستطيع الانتهاء!). بينما طلب صغير زي `(0,0,0,1)` يبقي النظام في `Safe State` بالتسلسل `P3 -> P1 -> P2 -> P4`.\n• **Q2**: مصفوفة `Remain = Claim - Alloc`، والتسلسل الآمن `P3 -> P1 -> P0 -> P2 -> P4` (مع قاعدة اختيار الأصغر رقماً عند التعادل) و `Available` النهائي يطابق `Total (10, 5, 7, 10)`.\n• **Q4 (مورد واحد بـ 9 نسخ — جاءت نصاً في فاينال 2022 Q3A!)**: `Alloc=[1,2,2,3]` (مجموع 8 ← `Avail=1`)، `Need=[1,4,7,2]` ← آمن بالتسلسل `P1 -> P4 -> P2 -> P3`؛ ولو أعطينا الـ 1 المتاح لـ `P4` يصبح `Avail=0` و `Need=[1,4,7,1]` ← **Unsafe**!"
        },
        {
          code: "Sheet 7 • Fourth Q1–Q3",
          topic: "Deadlock Detection & Recovery",
          summaryAr: "• **Q1 (مهمة جداً!)**: العمليتان `C` و `D` لهما `Allocation = [0, 0]` ← ليستا في ديدلوك فوراً (`No: Not holding any resource`). مع `Avail = [1, 2]`، العملية `B` طلبها `[1, 2] <= [1, 2]` فتخلص وتفك `[1, 2]` فيصبح المتاح `[2, 4]`، لكن `A` تطلب `[3, 1]` (> 2 في R1) ← **`A` فقط هي المتورطة في الديدلوك (`Yes`)**!\n• **طرق الـ Recovery الثلاثة (Q3)**: (1) إلغاء كل العمليات المتورطة، (2) الرجوع لنقطة حفظ `Rollback / Checkpointing`، (3) إلغاء العمليات المتورطة أو سحب مواردها واحدة تلو الأخرى بتكلفة أقل حتى ينفك الديدلوك."
        },
        {
          code: "Sheet 7 • Fifth Q1–Q4",
          topic: "مسائل الفلاسفة وقنوات الاتصال (Dining Philosophers Variations)",
          summaryAr: "• **Q1 (`N` قنوات اتصال وكل عملية تحتاج قناتين)**: نضع `Room = N - 1` حول `wait(channels); wait(channels);` لمنع `Circular Wait`.\n• **Q2 (فلاسفة بنوعين `TypeA` له أولوية على `TypeB` مع `room = N - 1`)**: نفس فكرة `Readers-Writers`! أول `TypeA` يقفل بوابة `wait(Bsem)` على `TypeB` وآخر `TypeA` يفتحها، مع سيمافور إضافي `z = 1` ليتجمع عليه `TypeB` فيعطي الأولوية لـ `TypeA`.\n• **Q3 & Q4 (الفلاسفة الزوجي / Lefty & Righty)**: لو وجد على الأقل فيلسوف واحد يلتقط الشوكة اليسار أولاً (`Lefty`) وآخر يلتقط الشوكة اليمين أولاً (`Righty`)، مستحيل تتكون حلقة دائرية لأن أحدهما يطلب عكس اتجاه الدائرة ← **يمنع الـ Deadlock تماماً**!"
        }
      ]
    }
  ],

  /* 5. Exam-Room 60-Second Checklist before handing in the paper */
  checklistAr: [
    "هل كتبت القيمة الابتدائية (<bdi>Initial Value</bdi>) لكل <bdi>Semaphore</bdi> في قسم <bdi>Global Semaphores</bdi>؟ (عليها درجتان صريحتان في كل فاينال!).",
    "في أي عامل يسحب من طابور: هل كتبت <bdi>wait(items_ready)</bdi> **قبل** <bdi>wait(mutex_Q)</bdi>؟ (عكسهم = <bdi>Deadlock</bdi> وصفر في التزامن!).",
    "لو السؤال ذكر كلمة <bdi>Fairness</bdi>: هل استخدمت طابور <bdi>FIFO</bdi> + مصفوفة <bdi>done[1..N] = {0}</bdi> بدلاً من سيمافور واحد؟",
    "هل وضعت <bdi>signal(done)</bdi> **خارج** جملة <bdi>if</bdi> حتى لا يتجمد الخيط المنتظر عندما يكون الشرط <bdi>false</bdi>؟",
    "هل تأكدت أنك **لم تضع** <bdi>wait(mutex)</bdi> داخل دالة <bdi>Recursive</bdi> (مثل <bdi>MergeSort</bdi> أو <bdi>RecurseMax</bdi>)؟",
    "في أسئلة <bdi>Deadlock Prevention</bdi>: هل فرقت بين طلب الكل في البداية (<bdi>Hold & Wait</bdi>)، وتفريغ المحجوز عند الرفض أو تعليق العملية للديسك (<bdi>Non-preemption</bdi>)، وتقليل الجالسين لـ <bdi>N - 1</bdi> أو الترتيب الخطي (<bdi>Circular Wait</bdi>)؟"
  ]
};
