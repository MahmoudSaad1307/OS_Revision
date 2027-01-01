window.OS_DATA = window.OS_DATA || {};
window.OS_DATA.lectures = window.OS_DATA.lectures || [];

window.OS_DATA.lectures.push(
  {
    id: "L06",
    order: 5,
    code: "L06",
    title: "Uni-Processor Scheduling",
    titleAr: "جدولة المعالج الواحد",
    priority: "High",
    examWeight: "4–13 Marks (6/6 Finals)",
    expectedQuestions: [
      { title: "Single-CPU Scheduling with CPU & I/O Bursts (FCFS / SRT / RR / VRR): Finish, Wait, CPU Util%, Context Switches", priority: "High", exams: ["Jan 2026 Q1C", "Midterm 2026 Q3", "Summer 2025 Q2A", "Feb 2022 Q1B"] },
      { title: "Non-Preemptive Simple Priority / SPN: Finish & Average Wait Time", priority: "High", exams: ["Jan 2025 Q1C", "Jan 2023 Q1A.2"] },
      { title: "MLFQ Quantum Design (Percentage finishing per level)", priority: "High", exams: ["Jan 2024 Q1C", "Sheet 4 Q2"] },
      { title: "HRRN & Exponential Service Time Estimation", priority: "Low", exams: ["Sheet 4 Q7, Q8"] }
    ],
    topics: [
      {
        title: "Scheduling Levels & Performance Measures",
        ideaAr: "عندنا 3 أنواع جدولة: <bdi>Long-term</bdi> (مين يدخل الـ RAM من <bdi>New -> Ready</bdi>، بيتحكم في درجة الـ <bdi>multiprogramming</bdi>)، <bdi>Medium-term</bdi> (الـ <bdi>swapping</bdi> بين RAM والديسك)، <bdi>Short-term (Dispatcher)</bdi> (مين ياخد الـ CPU دلوقتي من <bdi>Ready -> Running</bdi>). المقاييس الأساسية: <bdi>TaT = Finish - Arrival</bdi>، <bdi>nTaT = TaT / Service</bdi>، <bdi>Wait = TaT - Service</bdi> (أو <bdi>TaT - CPU - I/O</bdi> لو فيه I/O).",
        exampleAr: "في <bdi>Summer 2025 Q2A.2</bdi>: <bdi>TaT(A) = 28</bdi>، مجموع CPU=8 و I/O=19 ← <bdi>Wait(A) = 28 - (8 + 19) = 1</bdi>.",
        definitionEn: "Turnaround Time (TaT) = Finish - Arrival. Normalized TaT (nTaT) = TaT / Service. Wait Time = TaT - (Total CPU + Total I/O). CPU Utilization = (Total CPU Busy Time / Total Makespan) * 100%.",
        diagramAscii: "Long-Term (Admit) -> [Ready Q] -> Short-Term (Dispatch) -> [CPU] -> Exit\n                       ^--- Medium-Term (Swap In/Out) ---^",
        commonMistakesAr: "1) طرح <bdi>CPU</bdi> بس ونسيان طرح وقت الـ <bdi>I/O</bdi> في حساب الـ <bdi>Wait Time</bdi>. 2) حساب <bdi>nTaT = Finish / Service</bdi> بدل <bdi>TaT / Service</bdi>."
      },
      {
        title: "Short-Term Algorithms (FCFS, SPN, SRT, HRRN, RR, VRR, MLFQ)",
        ideaAr: "<bdi>FCFS</bdi>: أول من يصل يشتغل (بسيط بس يضر القصير). <bdi>SPN</bdi>: الأقصر خدمةً (non-preemptive، ممكن يعمل starvation للطويل). <bdi>SRT</bdi>: الأقصر وقتًا متبقيًا (preemptive عند وصول جديد أو رجوع من I/O). <bdi>HRRN</bdi>: غير قابل للمقاطعة، بيختار أعلى <bdi>Response Ratio = (Wait + Service) / Service</bdi> فيمنع الـ starvation. <bdi>RR</bdi>: بياخد <bdi>quantum</bdi> وبيرجع لآخر الـ <bdi>Ready Q</bdi> (بيظلم عمليات الـ I/O، فبنحله بـ <bdi>Virtual RR (VRR)</bdi> عبر <bdi>Auxiliary Queue</bdi> بأولوية أعلى). <bdi>MLFQ</bdi>: طوابير بأولويات مختلفة وكوانتم يكبر كل ما تنزل لتحت.",
        exampleAr: "في <bdi>Jan 2024 Q1C</bdi>: مع 5 عمليات أوقاتهم 50, 60, 80, 100, 120 وعايزين 40% (2) في Level 1، و40% (2) في Level 2، و20% (1) في Level 3 ← <bdi>q1 = 60</bdi> (يتبقى 20, 40, 60)، ثم <bdi>q2 = 40</bdi> (يتبقى 20)، ثم <bdi>q3 = 20</bdi>.",
        definitionEn: "Virtual Round Robin (VRR): Adds an Auxiliary Queue with priority over the Ready Queue for processes returning from I/O; each process from the Auxiliary Queue executes for at most one quantum (or remaining slice) and if it times out, returns to the Ready Queue.",
        diagramAscii: "HRRN: RR = (Wait + Service) / Service\nVRR:  I/O Done -> [Auxiliary Q (High Priority)] -> CPU -> (Timeout) -> [Ready Q]",
        commonMistakesAr: "1) في <bdi>CPU+I/O SRT</bdi>: 'After I/O, consider process to be new' يعني نقارن الـ CPU burst الجديد بالمتبقي للي شغال حالياً! 2) في <bdi>VRR</bdi>: لما يحصل timeout لعملية جاية من <bdi>Aux Q</bdi> بترجع للـ <bdi>Ready Q</bdi> مش لـ <bdi>Aux Q</bdi>!"
      },
      {
        title: "Service Time Estimation (Normal vs Exponential Averaging)",
        ideaAr: "خوارزميات <bdi>SPN, SRT, HRRN</bdi> محتاجة تعرف طول الـ burst القادم مسبقًا! بنقدّره يا بمتوسط بسيط لكل اللي فات، يا بالـ <bdi>Exponential Averaging</bdi>: <bdi>S_{t+1} = alpha * T_t + (1 - alpha) * S_t</bdi> عشان ندي وزن أكبر لآخر سلوك للعملية.",
        exampleAr: "في <bdi>Sheet 4 Q8</bdi>: لو <bdi>S_1 = 10, alpha = 0.8, T_1 = 6</bdi> ← <bdi>S_2 = 0.8*6 + 0.2*10 = 6.8</bdi>.",
        definitionEn: "Exponential Averaging: S_{t+1} = alpha * T_t + (1 - alpha) * S_t, where T_t is the observed t-th CPU burst, S_t is the previous estimate, and 0 < alpha < 1 controls responsiveness to recent bursts.",
        diagramAscii: "S_{t+1} = alpha * T_t + (1 - alpha) * S_t\n(Large alpha -> tracks recent bursts quickly; Small alpha -> smooths history)",
        commonMistakesAr: "تبديل معاملات `alpha` و `(1 - alpha)` في المعادلة."
      }
    ],
    comparisons: [
      {
        title: "Uni-Processor Scheduling Policies Comparison (L06)",
        headers: ["Policy", "Preemptive?", "Starvation?", "Favors", "Main Drawback"],
        rows: [
          ["FCFS", "No", "No", "CPU-bound / Long", "Convoy effect (bad avg wait)"],
          ["SPN", "No", "Yes (Long procs)", "Short processes", "Needs service time estimate"],
          ["SRT", "Yes (on arrival)", "Yes (Long procs)", "Short processes", "Needs estimate + overhead"],
          ["HRRN", "No", "No (aging built-in)", "Balanced", "Needs estimate + O(N) calc"],
          ["RR", "Yes (quantum)", "No", "CPU-bound over I/O", "Penalizes I/O-bound (fixed by VRR)"],
          ["MLFQ", "Yes (quantum)", "Possible without aging", "Short & I/O-bound", "Complex tuning of quanta"]
        ]
      }
    ],
    summaryAr: "ملخص L06: (1) <bdi>Non-preemptive</bdi> (FCFS, SPN, HRRN, Simple Priority) مبيقطعوش اللي على الـ CPU. (2) <bdi>Preemptive</bdi> (SRT على الوصول/الرجوع من I/O، و RR/MLFQ على الساعة). (3) اكتب دايمًا جدول <bdi>Finish, TaT, nTaT, Wait</bdi> بجانب الـ Gantt Chart."
  },
  {
    id: "L10",
    order: 6,
    code: "L10",
    title: "Multi-Processor Scheduling",
    titleAr: "جدولة متعدد المعالجات",
    priority: "High",
    examWeight: "6–8 Marks (5/6 Finals — Last 5 Finals!)",
    expectedQuestions: [
      { title: "Multi-CPU Process Scheduling (Static FCFS / Dynamic SPN / SRT on 2–3 CPUs + Max Useful CPUs)", priority: "High", exams: ["Jan 2026 Q1C.2-4", "Jan 2025 Q1D", "Jan 2024 Q1D"] },
      { title: "Gang Scheduling (Uniform Preemptive, Time Now >= 0, Finish Times & CPU Waste%)", priority: "High", exams: ["Summer 2025 Q2B", "Jan 2023 Q1C"] },
      { title: "Load Sharing / Dedicated Assignment / Design Issues", priority: "Medium", exams: ["Sheet 5 Part 2 Q2, Q4-Q7"] }
    ],
    topics: [
      {
        title: "Granularity & Multiprocessor Design Issues",
        ideaAr: "تصميم جدولة الـ Multi-CPU بيتأثر بـ <bdi>Synchronization Granularity</bdi> (من Independent لحد Fine-grained). من أهم قرارات التصميم: (1) التخصيص <bdi>Static</bdi> (تثبيت العملية على CPU) ولا <bdi>Dynamic</bdi> (تشتغل على أي CPU فاضي). (2) إدارة الكيرنل: <bdi>Master/Slave</bdi> (CPU1 فقط يشغل الكيرنل — عيبه: <bdi>single point of failure + bottleneck</bdi>) ولا <bdi>Peer</bdi> (الكيرنل يشتغل على أي CPU — يحتاج تزامن وحماية للـ Ready Q). (3) سياسة الجدولة نفسها أقل حساسية على 2+ CPUs فـ FCFS أحيانًا كافي.",
        exampleAr: "في <bdi>L10 Slide 35–38</bdi>: بمقارنة dual-CPU مقابل single-CPU لنفس العمليات، الفرق بين FCFS و SRT بيقل جدًا لأن عملية طويلة على CPU1 مبتعطلش CPU2.",
        definitionEn: "Master/Slave Architecture: Kernel always runs on one dedicated master processor (bottleneck & single point of failure). Peer Architecture: Kernel can execute on any processor; each CPU self-schedules from shared queues using synchronization.",
        diagramAscii: "Master/Slave: [Queue] -> CPU1(Master/Kernel) -> Slaves(CPU2..N)\nPeer:         [Shared Queue + Lock] <-> Any CPU runs Kernel & User",
        commonMistakesAr: "القاعدة الثابتة في كل مسائل الكورس: 'if more than one processor is available, schedule on the first one (<bdi>CPU1</bdi> first)'!"
      },
      {
        title: "Dynamic Process Scheduling (SPN / SRT) & Max Useful CPUs",
        ideaAr: "في جدولة العمليات على <bdi>k CPUs</bdi>، أي عملية تقدر تشتغل على أول <bdi>CPU</bdi> فاضي (CPU1 ثم CPU2...). في الـ <bdi>SRT</bdi> لو وصلت عملية جديدة أقصر من أطول واحدة شغالة حاليًا على المعالجات، بتطردها (<bdi>preempt</bdi>). سؤال مشهور: 'أقصى عدد <bdi>CPUs</bdi> بعده مفيش تحسن؟' = أقصى عدد عمليات متداخلة في نفس اللحظة لو كلهم اشتغلوا وقت وصولهم!",
        exampleAr: "في <bdi>Jan 2025 Q1D</bdi>: <bdi>P1(2..9), P2(1..2), P3(4..6), P4(3..8), P5(10..13)</bdi>. في الفترة <bdi>4..6</bdi> متداخلين 3 عمليات (<bdi>P1, P4, P3</bdi>) ← إذن <bdi>Max CPUs = 3</bdi>.",
        definitionEn: "Max Useful CPUs: The peak concurrency (maximum number of overlapping intervals if every process starts immediately at arrival time); adding more CPUs beyond this number yields zero speedup.",
        diagramAscii: "t=1..2: P2 | t=2..9: P1 | t=3..8: P4 | t=4..6: P3  ==> Peak @ t=[4..6] = 3 CPUs!",
        commonMistakesAr: "اختيار رقم إجمالي العمليات (مثلاً 5) بدل أقصى تداخل زمني (3)!"
      },
      {
        title: "Thread Scheduling: Load Sharing, Gang Scheduling & Dedicated",
        ideaAr: "(1) <bdi>Load Sharing</bdi>: طابور عام واحد للـ threads وكل CPU فاضي يسحب منه (بسيط ويوزع الحمل، بس عيبه queue lock bottleneck وcache invalidation وعدم تشغيل threads العملية الواحدة مع بعض). (2) <bdi>Gang Scheduling</bdi>: كل threads العملية بتشتغل في نفس اللحظة (<bdi>simultaneously</bdi>) لمدة <bdi>time slice</bdi> (ممتاز للـ medium/fine-grained؛ نوعيه <bdi>Uniform</bdi> وقت متساوي لكل عملية أو <bdi>Weighted</bdi> متناسب مع عدد الـ threads). (3) <bdi>Dedicated Processor Assignment</bdi>: كل thread ياخد CPU خاص بيه للنهاية (<bdi>non-preemptive</bdi>، سريع بس بيهدر الـ CPUs).",
        exampleAr: "في <bdi>Summer 2025 Q2B</bdi>: 3 CPUs، <bdi>Gang Uniform q=2</bdi>، <bdi>Time now=4</bdi> ← نبدأ الجدول من t=4 بالعمليات اللي وصلت حتى t=4 (<bdi>[P1, P2]</bdi>) و P3 توصل @5 فتدخل الطابور قبل رجوع P1 @6!",
        definitionEn: "Gang Scheduling: Scheduling a set of related threads (an activity working set) to run simultaneously on a set of processors on a 1-to-1 basis during the same time slice. CPU Waste% = (Idle CPU-time / Total CPU-time) * 100%.",
        diagramAscii: "Gang Uniform (3 CPUs, q=2): Slot [4..6] P1(2 threads) -> CPU1:T1, CPU2:T2, CPU3:IDLE (waste=2/6 in this slot)",
        commonMistakesAr: "1) نسيان <bdi>Time now > 0</bdi> والبدء من 0. 2) في حساب <bdi>CPU Waste%</bdi> نضرب الزمن الكلي في عدد الـ <bdi>CPUs</bdi> في المقام."
      }
    ],
    comparisons: [
      {
        title: "Thread Scheduling Approaches (L10)",
        headers: ["Approach", "Preemptive?", "Simultaneous Threads?", "Cache Affinity", "Main Con"],
        rows: [
          ["Load Sharing", "Depends on policy", "No (random)", "Poor (migrates)", "Global queue lock + threads wait on sync"],
          ["Gang Scheduling", "Yes (time slice)", "Yes (all threads together)", "Medium", "CPU waste if #threads < #CPUs"],
          ["Dedicated Assignment", "No (until finish)", "Yes (1-to-1)", "Best (no switch)", "Severe CPU waste when thread blocks"]
        ]
      }
    ],
    summaryAr: "ملخص L10: (1) دايمًا شغّل على <bdi>CPU1</bdi> قبل <bdi>CPU2</bdi> لما يكونوا فاضيين مع بعض. (2) في <bdi>Gang Scheduling</bdi>: العملية بتاخد الـ CPUs كلهم لـ <bdi>q</bdi> ثانية، وأي threads زيادة عن حاجتها تسيب باقي الـ CPUs <bdi>idle</bdi>. (3) لما عملية جديدة توصل في نص الـ time slice، بتستنى في الطابور قبل ما العملية الحالية ترجع في نهاية الـ slice."
  },
  {
    id: "L09",
    order: 7,
    code: "L09",
    title: "Deadlocks",
    titleAr: "الاختناقات (Deadlocks)",
    priority: "High",
    examWeight: "6 Marks (5/6 Finals)",
    expectedQuestions: [
      { title: "Banker's Algorithm (Available, Need, Safe State, Safe Sequence, Request Check)", priority: "High", exams: ["Jan 2024 Q3A.3", "Feb 2022 Q3A"] },
      { title: "Resource Allocation Graph (RAG): Cycle Detection & Deadlocked Processes", priority: "High", exams: ["Jan 2025 Q3A.1", "Jan 2023 Q3A"] },
      { title: "Deadlock Prevention (4 Conditions, Dining Philosophers Room=4, Linear Ordering, Max-n Formula)", priority: "High", exams: ["Jan 2026 Q3A.1", "Jan 2025 Q3A.2", "Jan 2024 Q3A.1, Q3A.2"] },
      { title: "Deadlock Detection Algorithm (Allocation + Request + Available)", priority: "Low", exams: ["Sheet 7 Fourth Q1-Q3"] }
    ],
    topics: [
      {
        title: "4 Deadlock Conditions & Resource Allocation Graphs (RAG)",
        ideaAr: "الـ <bdi>Deadlock</bdi> هو توقف دائم لمجموعة عمليات مستنية بعض. بيحصل بـ 3 شروط ضرورية (<bdi>Mutual Exclusion, Hold and Wait, No Preemption</bdi>) + شرط رابع كافي وضروري (<bdi>Circular Wait</bdi>). في الـ <bdi>RAG</bdi>: سهم من عملية لمورد = <bdi>Request</bdi>، وسهم من نقطة جوا مورد لعملية = <bdi>Allocated/Held</bdi>. لو كل الموارد نسخة واحدة، وجود <bdi>Cycle</bdi> معناه <bdi>Deadlock</bdi> أكيد؛ لو في مورد متعدد النسخ، الـ <bdi>Cycle</bdi> شرط ضروري بس مش كافي (لازم نشوف لو عملية تانية تقدر تخلص وتفك الحلقة).",
        exampleAr: "في <bdi>Jan 2023 Q3A(a)</bdi>: فيه أسهم كتير بس العملية <bdi>Z</bdi> مش طالبة حاجة فبتخلص وتفك <bdi>R2, R3</bdi> ← مفيش deadlock. أما <bdi>(b)</bdi> و <bdi>(c)</bdi> فيهم <bdi>cycles</bdi> بموارد أحادية النسخة ← فيه deadlock!",
        definitionEn: "Deadlock: Permanent blocking of a set of processes that either compete for system resources or communicate with each other. Necessary conditions: Mutual Exclusion, Hold & Wait, No Preemption. Sufficient condition (given the first 3): Circular Wait.",
        diagramAscii: "Hold-Wait Chain:  R_i ---> P_a ---> R_j ---> P_b ---> R_i\n                 (held by)  (requests)",
        commonMistakesAr: "1) عكس اتجاه الأسهم في الـ RAG (<bdi>Resource -> Process</bdi> يعني محجوز، <bdi>Process -> Resource</bdi> يعني مطلوب). 2) اعتبار أي cycle في وجود multi-instance resource ديدلوك أوتوماتيك بدون اختزال الرسمة!"
      },
      {
        title: "Deadlock Prevention & Max-n Deadlock-Free Formula",
        ideaAr: "الـ <bdi>Prevention</bdi> يكسر شرط من الأربعة قبل التنفيذ: منع <bdi>Hold & Wait</bdi> (تطلب الكل في البداية أو متطلبش ومعاها حاجة)، منع <bdi>No Preemption</bdi> (تسيب مواردها لو طلبها اترفض)، منع <bdi>Circular Wait</bdi> (ترتيب خطي للموارد <bdi>R1 < R2 < ...</bdi> وكل عملية تطلب تصاعديًا، زي <bdi>Jan 2025 Q3A.2</bdi>). ولمعرفة أكبر عدد عمليات `n` يضمن عدم حدوث ديدلوك مع `R` موارد متطابقة وكل عملية تحتاج بحد أقصى `k`: <bdi>n * (k - 1) + 1 <= R</bdi>.",
        exampleAr: "في <bdi>Jan 2024 Q3A.2</bdi>: `R = 7`, `k = 3` ← <bdi>n * (3 - 1) + 1 <= 7</bdi> ← <bdi>2n <= 6</bdi> ← <bdi>n = 3</bdi>.",
        definitionEn: "Deadlock Prevention: Eliminating at least one of the four deadlock conditions by design (e.g., imposing a strict linear ordering on resource types to prevent circular wait).",
        diagramAscii: "Linear Order Fix (Jan 2025 Q3A.2): P1 changed from get(D);get(E);get(B) -> get(B);get(D);get(E)",
        commonMistakesAr: "تنساش إن منع <bdi>Mutual Exclusion</bdi> مش عملي للموارد غير القابلة للمشاركة زي الطابعة (<bdi>Sheet 7 Q16</bdi>)."
      },
      {
        title: "Deadlock Avoidance (Banker's Algorithm) vs Detection",
        ideaAr: "في <bdi>Banker's Algorithm</bdi>: بنعرف مسبقًا <bdi>Max Claim</bdi>، ونحسب <bdi>Need = Max - Alloc</bdi>. عند أي طلب: نفرض إنه اتنفذ، نحدث `Alloc` و `Avail`، ونشوف هل فيه <bdi>Safe Sequence</bdi> يخلّص الكل؟ لو أه نقبل؛ لو لأ نرفض ونعمل <bdi>Block</bdi> للعملية (<bdi>L09 S51</bdi> & <bdi>Jan 2023 Q1B.4</bdi>)! أما <bdi>Deadlock Detection</bdi> فبيشتغل على <bdi>Request</bdi> (مش `Max`): نعلّم العمليات اللي `Alloc = 0` أنها منتهية، ونمشي بالـ `Work = Avail` على اللي `Request <= Work`؛ اللي يتبقى في الآخر غير معلم يبقى <bdi>Deadlocked</bdi> (وركّز إن عملية `Alloc = 0` مبتكونش <bdi>Deadlocked</bdi> حتى لو `Request > Avail` زي <bdi>Sheet 7 Fourth Q1</bdi>!).",
        exampleAr: "في <bdi>Feb 2022 Q3A</bdi>: Total=9, Alloc=[1,2,2,3], Max=[2,6,9,5] ← Avail=1, Need=[1,4,7,2] ← <bdi>Safe Sequence: P1 -> P4 -> P2 -> P3</bdi>. لو ادينا الـ 1 المتاح لـ P4 يبقى Avail=0 ومحدش يقدر يخلص (<bdi>Unsafe</bdi>).",
        definitionEn: "Safe State: A state in which there is at least one execution sequence of all processes that does not result in deadlock. Unsafe State: Not necessarily deadlocked yet, but cannot guarantee deadlock will not occur.",
        diagramAscii: "Banker's: Need = Max - Alloc  |  Detection: Finish[i] = (Alloc[i] == 0), check Request[i] <= Work",
        commonMistakesAr: "1) في <bdi>Banker's</bdi>: الاعتقاد إن الطلب المرفوض بيموّت العملية (<bdi>Exit</bdi>)؛ الصح إنه بيعملها <bdi>Block</bdi>! 2) في <bdi>Detection</bdi>: اعتبار عملية معهاش موارد (`Alloc=0`) ميتة في الديدلوك؛ الصح إنها مش <bdi>deadlocked</bdi> (<bdi>Sheet 7 Fourth Q1</bdi>)."
      }
    ],
    comparisons: [
      {
        title: "Deadlock Handling Strategies (L09)",
        headers: ["Approach", "When Checked", "Needs Max Claim?", "Main Trade-off"],
        rows: [
          ["Prevention", "At system design", "No", "Breaks 1 of 4 conditions; low resource utilization"],
          ["Avoidance (Banker's)", "Every resource request", "Yes (advance max)", "Safe, less restrictive than prevention, needs static max"],
          ["Detection & Recovery", "Periodically / on request", "No (uses current Request)", "Allows deadlock then aborts/rolls back; starvation risk"]
        ]
      }
    ],
    summaryAr: "ملخص L09: (1) <bdi>Max n formula</bdi>: `n(k-1)+1 <= R`. (2) <bdi>Banker's</bdi>: احسب `Need = Max - Alloc`، لو اتنفذت عملية ضيف الـ `Alloc` بتاعها على `Work` لحد ما توصل لـ `Total`. (3) رفض الطلب في `Banker's` يخلي العملية <bdi>Blocked</bdi> مش <bdi>Exit</bdi>."
  },
  {
    id: "L02",
    order: 8,
    code: "L02",
    title: "Process Management — States, Dual-Mode Switch & Locks",
    titleAr: "إدارة العمليات — الحالات والتبديل والأقفال",
    priority: "High",
    examWeight: "4–6 Marks (9/9 Exams)",
    expectedQuestions: [
      { title: "7-State Process Model (Identify State or Transition Reason)", priority: "High", exams: ["Jan 2026 Q1B", "Summer 2025 Q1.5", "Jan 2024 Q1A", "Jan 2023 Q1B", "Feb 2022 Q1A", "Midterm Retake 1B"] },
      { title: "System Call Interrupt Cycle & Identifying Syscall Lines in Code", priority: "High", exams: ["Jan 2025 Q1A.1", "Jan 2024 Q1B", "Midterm V1 1B"] },
      { title: "Spinlock Execution Trace (acquire/release MAX & MIN prints)", priority: "Medium", exams: ["Jan 2025 Q1B"] },
      { title: "Process Memory Image & TCB Contents", priority: "High", exams: ["Jan 2025 Q1A.3-4", "Feb 2022 Q1A.4"] }
    ],
    topics: [
      {
        title: "Process Image, PCB/TCB & 7-State Model",
        ideaAr: "الـ <bdi>Process</bdi> مكونة من: <bdi>Code</bdi>، <bdi>Data Section</bdi> (global/static)، <bdi>User Stack</bdi> (local vars & function calls)، <bdi>User Heap</bdi> (dynamic alloc)، و <bdi>PCB/TCB</bdi> (بيحفظ الـ PID، الحالة، أولوية، و <bdi>snapshot من CPU registers</bdi>). نموذج الـ 7 حالات بيزود <bdi>Blocked/Suspend</bdi> و <bdi>Ready/Suspend</bdi> (على الديسك) عشان لو كل العمليات في الرام مستنية I/O ننقل بعضهم للديسك ونستغل الـ CPU.",
        exampleAr: "في <bdi>Midterm Retake 1B</bdi>: `New -> Ready/Suspend` سببه الحفاظ على pool من العمليات الجاهزة لما مفيش مكان في الرام؛ `Ready -> Ready/Suspend` عشان نفضي بلوك كبير كافي في الرام؛ و `Blocked -> Blocked/Suspend` عشان نوسع مكان لعملية `Ready`.",
        definitionEn: "Process Control Block (PCB) / TCB: OS data structure containing process identifier, state, scheduling priority, memory pointers, and saved CPU register snapshot. 7-State Model adds Blocked/Suspend and Ready/Suspend (in secondary memory/disk) to enable swapping.",
        diagramAscii: "New -> Ready <-> Running -> Exit\n |      ^  \\       |\n v      |   v      v\nReady/Susp <- Blocked/Susp <- Blocked",
        commonMistakesAr: "1) `New -> Ready`: بمجرد تحميلها في الرام بتبقى `Ready` مش `New`! 2) `Blocked` في الرام، `Blocked/Suspend` على الديسك. 3) الانتقال `Blocked -> Running` مستحيل!"
      },
      {
        title: "Dual Mode Switching & System Call Cycle",
        ideaAr: "عشان نحمي الهاردوير، برامج المستخدم بتشتغل في <bdi>User Mode</bdi>؛ ولما تحتاج خدمة من الـ OS (زي `cprintf` أو `Console.WriteLine` أو `malloc/new`) بتعمل <bdi>System Call</bdi> (عبر Trap). الهاردوير بيعمل 5 خطوات أوتوماتيك (منها التحويل لـ <bdi>Kernel Mode</bdi>، التحويل لـ <bdi>Kernel Stack</bdi> من الـ <bdi>TSS</bdi>، حفظ <bdi>SS:SP, Flags, CS:IP</bdi>، البحث في الـ <bdi>IDT</bdi> والقفز للـ <bdi>Syscall Handler</bdi>). بعدها الـ OS Handler بيحفظ باقي الـ <bdi>CPU Reg's</bdi>، يفحص رقم الـ syscall، ينادي الدالة المطلوبة (بتاخد الـ params من الـ CPU registers)، يرجع الـ Reg's، وينفذ `iret` للعودة لـ <bdi>User Mode</bdi>.",
        exampleAr: "في <bdi>Jan 2024 Q1B</bdi>: جوا كود C#، السطر `new Random()` (استخدام `new` لـ heap allocation/clock) والسطر `Console.WriteLine(z)` (طباعة I/O) هما اللي بيعملوا <bdi>System Call</bdi>، بينما `rnd.Next()` و `ToString()` شغالين في <bdi>User Mode</bdi>.",
        definitionEn: "System Call: A controlled entry point (software trap) allowing user-mode programs to request privileged OS kernel services; hardware switches mode, swaps to kernel stack, saves flags/CS:IP/old stack, and dispatches via IDT.",
        diagramAscii: "User Mode --(trap/syscall)--> [H/W: Kernel Mode, TSS Stack, Push SS:SP/Flags/CS:IP, IDT]\n          <--(iret)---------- [OS Handler: Save Regs, Check SysNo, Run Fn, Restore Regs]",
        commonMistakesAr: "1) خلط مهام الـ <bdi>H/W</bdi> (3, 5) ومهام الـ <bdi>OS handler</bdi> (1, 7) في رسمة <bdi>Midterm V1 1B</bdi>. 2) نسيان إن <bdi>TLB</bdi> مش بيتحفظ في الـ PCB وقت الـ <bdi>context switch</bdi> بل بيتعمله <bdi>flush</bdi>."
      },
      {
        title: "SpinLock Execution & Kernel Models",
        ideaAr: "في الـ <bdi>SpinLock</bdi> لو قفل اتعمله <bdi>acquire</bdi> ومتعملش <bdi>release</bdi> لنفس القفل، العملية بتلف في حلقة مفرغة. كمان الـ OS نفسه ليه 3 طرق للتنفيذ: <bdi>Non-process kernel</bdi> (خارج أي عملية)، <bdi>Kernel within user process</bdi> (الأشهر في Windows و FOS — أسرع لأن مفيش process switch)، و <bdi>Process-based OS</bdi> (مفيد في الـ multiprocessors).",
        exampleAr: "في <bdi>Jan 2025 Q1B</bdi>: `U=FREE, V=BUSY`؛ P1 عملت `acquire(U)` ثم `release(V)` ومحدش عمل `release(U)` أبدًا ← P1 تطبع 'A' مرة واحدة كحد أقصى، و P3 ممكن تاخد `V` قبل P2 ومتفكوش ← P2 تطبع 'B' صفر مرة كحد أدنى.",
        definitionEn: "Spinlock: A busy-waiting lock (using atomic exchange) where a waiting thread loops repeatedly checking the lock variable without yielding the CPU.",
        diagramAscii: "P1: acquire(U) -> print 'A' -> release(V) -> goto L1 (deadlocked on U!)\nP3: acquire(V) -> print 'C' -> goto L3 (never releases V -> P2 gets 0 prints!)",
        commonMistakesAr: "عدم الانتباه لأسماء الأقفال (`U` vs `V`) في `acquire` و `release`!"
      }
    ],
    comparisons: [
      {
        title: "Mechanisms for Interrupting Execution (L02 Slide 22)",
        headers: ["Mechanism", "Cause", "Sync / Async", "Examples"],
        rows: [
          ["Interrupt", "External H/W event", "Asynchronous", "Keyboard input, Timer, Printer ready"],
          ["Trap / Exception", "Error/condition in current instr.", "Synchronous", "Divide by zero, Page fault"],
          ["System Call", "Explicit OS service request", "Synchronous", "cprintf(), malloc() / new, read()"]
        ]
      }
    ],
    summaryAr: "ملخص L02: احفظ (1) أسباب الـ 7-state transitions نصًا من سلايد 19 و 98. (2) في `Stack` بنخزن الـ `local variables`، وفي `TCB` بنحفظ `snapshot of CPU registers`، والـ `TLB` بيتعمله `flush`. (3) في `System Call`: الـ H/W يبدل stack ويحفظ SS:SP/Flags/CS:IP، والـ OS يحفظ باقي الـ Registers."
  }
);
