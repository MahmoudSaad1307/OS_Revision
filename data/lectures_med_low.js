window.OS_DATA = window.OS_DATA || {};
window.OS_DATA.lectures = window.OS_DATA.lectures || [];

window.OS_DATA.lectures.push(
  {
    id: "L01",
    order: 9,
    code: "L01",
    title: "Operating System Overview & Architecture",
    titleAr: "مقدمة في نظم التشغيل والمفاهيم الأساسية",
    priority: "Medium",
    examWeight: "1–4 Marks (6/9 Exams)",
    expectedQuestions: [
      { title: "OS Three Roles (Illusionist vs Governor vs History Teacher)", priority: "Medium", exams: ["Midterm 2026 1A", "Midterm Retake 1A"] },
      { title: "Process vs Thread Properties Table", priority: "High", exams: ["Jan 2026 Q1A", "Midterm V1 1A"] },
      { title: "Multiprogramming Definition & OS Booting (Kernel)", priority: "Medium", exams: ["Summer 2025 Q1.2", "Feb 2022 Q1A.1"] }
    ],
    topics: [
      {
        title: "Three Roles of an OS (Illusionist, Governor, History Teacher)",
        ideaAr: "نظام التشغيل ليه 3 أدوار: (1) <bdi>Illusionist</bdi>: بيدي البرامج وهم إن الموارد لا نهائية ومخصصة ليها لوحدها (زي <bdi>Threads</bdi> كمعالجات افتراضية، <bdi>Virtual Address Space</bdi>، و <bdi>Files & Folders</bdi> على الهارد). (2) <bdi>Governor / Referee</bdi>: مدير موارد بيضمن العدالة والحماية والعزل (زي <bdi>Context Switch</bdi>، توزيع الحمل <bdi>CPU/IO</bdi>، وحجز الذاكرة <bdi>Dynamic Allocation</bdi>). (3) <bdi>History Teacher</bdi>: التطور التاريخي.",
        exampleAr: "في <bdi>Midterm Retake 1A</bdi>: `Give each process virtual space` = Illusionist؛ أما `Allow dynamic memory allocation in run-time` = Governor!",
        definitionEn: "OS as Illusionist: Provides clean abstractions of physical resources (infinite CPU/memory, files). OS as Governor: Manages protection, isolation, sharing, and efficient allocation of CPU, RAM, and I/O devices.",
        diagramAscii: "Illusionist = Virtual Abstractions (Threads, Virtual Memory, Files)\nGovernor    = Resource Control (Context Switch, Allocation, Load Balance, Protection)",
        commonMistakesAr: "الخلط بين توفير مساحة افتراضية (`Illusionist`) وإدارة تخصيص الذاكرة وقت التشغيل (`Governor`)."
      },
      {
        title: "Uniprogramming vs Multiprogramming vs Multiprocessing & Threads",
        ideaAr: "في <bdi>Uniprogramming</bdi> برنامج واحد في الرام والـ CPU بيستنى لما يخلص I/O. في <bdi>Multiprogramming</bdi> أكتر من عملية بتقعد في الـ <bdi>RAM</bdi> ولما واحدة تطلب I/O الـ CPU يبدل على غيرها (1 CPU). في <bdi>Multiprocessing (SMP)</bdi> أكتر من CPU شغالين بالتوازي. الـ <bdi>Thread</bdi> هو وحدة التنفيذ (<bdi>registers + private stack</bdi>) جوا الـ <bdi>Address Space</bdi> بتاعة الـ <bdi>Process</bdi>.",
        exampleAr: "في <bdi>Summer 2025 Q1.2</bdi>: تعريف الـ Multiprogramming هو `More than one process resides in the memory` (مش تنفيذ أكتر من عملية في نفس اللحظة!).",
        definitionEn: "Multiprogramming: Maintaining multiple processes in main memory simultaneously so the single processor can switch to another job during I/O waits. Thread: Dispatchable unit of work (CPU registers + private stack) sharing the process's address space.",
        diagramAscii: "Process = [Protected Address Space (Code, Data, Heap, Files)] + [1 or more Threads (Regs + Stack)]",
        commonMistakesAr: "خلط <bdi>Multiprogramming</bdi> بـ <bdi>Multiprocessing</bdi>، ونسيان إن الـ `Processes` والـ `Threads` الاتنين ينفع يتعملهم parallelization على Multi-CPU (<bdi>Midterm V1 1A.6 = Both</bdi>)."
      },
      {
        title: "OS Architectures (Monolithic vs Microkernel vs SMP)",
        ideaAr: "<bdi>Monolithic Kernel</bdi> بيحط كل خدمات الـ OS جوا الكيرنل (سريع بس تقيل وممكن غلطة توقعه). <bdi>Microkernel</bdi> بيسيب الأساسيات بس جوا الكيرنل (Virtual Mem, IPC, Basic Sched) ويطلع الباقي كـ user servers (مرن وآمن بس فيه overhead رسائل). <bdi>SMP</bdi> معالجات متماثلة متشاركة في الرام والـ I/O (أداء وتوافرية أعلى).",
        exampleAr: "عند إقلاع الجهاز (<bdi>booting</bdi>)، أول جزء من الـ OS يتحمل في الذاكرة هو الـ <bdi>Kernel</bdi> (<bdi>Feb 2022 Q1A.1</bdi>).",
        definitionEn: "Microkernel Architecture: Assigns only essential functions to the kernel (address spaces, IPC, basic scheduling) while running other OS services as user-level processes.",
        diagramAscii: "Monolithic: [All OS services in Kernel Mode]  vs  Microkernel: [Minimal Kernel] <-> [User-space OS Servers]",
        commonMistakesAr: "الخلط بين الـ <bdi>BIOS</bdi> (في الـ ROM) والـ <bdi>Kernel</bdi> (أول جزء من الـ OS يتحمل في الـ RAM)."
      }
    ],
    comparisons: [
      {
        title: "Process vs Thread (Midterm V1 1A Official Model)",
        headers: ["Property", "Processes", "Threads (same process)"],
        rows: [
          ["Switching Overhead", "High (TLB flush + mem map)", "Low"],
          ["Communication & Sharing", "Hard / High overhead (IPC)", "Easy / Low overhead (shared space)"],
          ["Protection Between Units", "High (isolated address spaces)", "Low (share same address space)"],
          ["Core Components", "Address space + I/O + Threads", "CPU registers + private stack"],
          ["Parallelized on Multi-CPU?", "Yes (Both)", "Yes (Both)"]
        ]
      }
    ],
    summaryAr: "ملخص L01: احفظ (1) جدول <bdi>Illusionist vs Governor</bdi>، (2) جدول <bdi>Process vs Thread</bdi>، (3) إن <bdi>Multiprogramming</bdi> معناها أكتر من عملية في الرام، (4) أول جزء من الـ OS يتحمل في الذاكرة عند الـ booting هو الـ <bdi>Kernel</bdi>."
  },
  {
    id: "L08",
    order: 10,
    code: "L08",
    title: "Concurrency II — Message Passing & Classical IPC",
    titleAr: "التزامن 2 — تمرير الرسائل ومسائل IPC",
    priority: "Low",
    examWeight: "0 Marks in Past 5 Finals & 2 Midterms (Syllabus / Backup)",
    expectedQuestions: [
      { title: "Message Passing Synchronization & Addressing Modes (Send/Receive)", priority: "Low", exams: ["Sheet 6 (theoretical backup)"] },
      { title: "Check-and-Go / Barbershop / Fair Semaphore Patterns", priority: "Medium", exams: ["Used indirectly in Jan 2025 Q3B"] }
    ],
    topics: [
      {
        title: "Message Passing: Synchronization & Addressing",
        ideaAr: "بدل الذاكرة المشتركة والـ Semaphores، العمليات تقدر تتواصل وتنسق بالرسائل عبر <bdi>send(dest, msg)</bdi> و <bdi>receive(src, msg)</bdi>. في التزامن الأشهر هو <bdi>Non-blocking Send + Blocking Receive</bdi> (المرسل يبعت ويكمل شغله، والمستقبل يستنى لحد ما الرسالة توصل). في العنونة: <bdi>Direct</bdi> (باسم العملية مباشرة) أو <bdi>Indirect</bdi> (عبر <bdi>Mailbox / Port</bdi> مشترك — وده يقدر يعمل Mutual Exclusion لو حطينا فيه رسالة <bdi>NULL</bdi> واحدة في الأول!).",
        exampleAr: "في <bdi>L08 Slide 28</bdi>: لعمل <bdi>Mutual Exclusion</bdi> بالـ Mailbox `mutex`: نبعت فيه `NULL` واحدة في البداية؛ كل عملية تعمل `receive(mutex, &msg)` قبل الـ CS و `send(mutex, msg)` بعده.",
        definitionEn: "Message Passing: IPC mechanism using send(destination, message) and receive(source, message) primitives. Non-blocking send / blocking receive allows the sender to continue immediately while the receiver blocks until a message arrives. Indirect addressing routes messages through shared Mailboxes.",
        diagramAscii: "Mutex via Mailbox: init -> send(box, NULL); | Enter CS -> receive(box, &m); | Exit CS -> send(box, m);",
        commonMistakesAr: "الافتراض إن <bdi>Blocking Send + Blocking Receive</bdi> هو الافتراضي؛ هذا يسمى <bdi>Rendezvous</bdi>، بينما الأكثر شيوعًا في الشبكات والأنظمة هو <bdi>Non-blocking Send + Blocking Receive</bdi>."
      },
      {
        title: "Check-and-Go Pattern & Fairness (Barbershop Lessons)",
        ideaAr: "في <bdi>L08 Slide 45 & 50</bdi>: عشان نعمل نمط 'ادخل لو فيه مكان، ولو مفيش امشي' (<bdi>Check & Go</bdi>، بدل ما يفضل واقف في wait)، بنستبدل الـ Semaphore بمتغير عادي محمي بـ <bdi>mutex</bdi>، ونحفظ نتيجة الفحص في متغير محلي <bdi>bool Enter</bdi> قبل ما نسيب الـ mutex! أما الـ <bdi>Fairness</bdi> فبنحققه بمصفوفة <bdi>sem[ID]</bdi> وتمرير الـ ID عبر طابور أو Mailbox.",
        exampleAr: "في <bdi>Sheet 6 Q5 (Barbershop)</bdi> و <bdi>Jan 2025 Q3B</bdi>: `TripACnt` متغير عادي محمي بـ `mutex_A` عشان الموظف يشيك `if (TripACnt > 0)`؛ لو حجز يحجز، ولو مفيش العميل يمشي من غير ما يقف للأبد!",
        definitionEn: "Check-and-Go Pattern: Replace a blocking counting semaphore with a shared counter protected by a mutex, storing the admission outcome in a local variable inside the critical section before releasing the mutex.",
        diagramAscii: "wait(mutex); if (cnt > 0) { cnt--; enter=true; } else enter=false; signal(mutex);\nif (enter) { /* proceed */ }",
        commonMistakesAr: "استخدام `semaphore` لعدّاد بيحتاج قرار 'ادخل أو امشي فورًا' — لأن `wait(sem)` بينيّم العملية لو صفر مبيقولهاش ترجع تمشي!"
      }
    ],
    comparisons: [
      {
        title: "Message Passing Synchronization Combinations (L08 Slides 18–20)",
        headers: ["Combination", "Sender Blocks?", "Receiver Blocks?", "Notes"],
        rows: [
          ["Blocking Send, Blocking Receive", "Yes (until received)", "Yes (until message arrives)", "Rendezvous (tight synchronization)"],
          ["Non-blocking Send, Blocking Receive", "No", "Yes (until message arrives)", "Most common (Client/Server, Producer/Consumer)"],
          ["Non-blocking Send, Non-blocking Receive", "No", "No", "Avoids blocking, harder error/status check"]
        ]
      }
    ],
    summaryAr: "ملخص L08: بالرغم إن أسئلة <bdi>Message Passing</bdi> و <bdi>Monitors</bdi> مجتش مباشر في الـ 5 فاينالات، أنماط <bdi>Fairness</bdi> (`done[ID]`) و <bdi>Check & Go</bdi> اللي في المحاضرة دي هي أساس سؤال الـ 12 درجة في L07! ركّز على القاعدتين دول."
  }
);
