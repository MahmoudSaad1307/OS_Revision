window.OS_DATA = window.OS_DATA || {};

/*
 * Exact 4-part blueprint from the Exam Structure slide:
 *   PART 1: OS & Process Management [~15%] -> L01, L02 (excl. spinlock trace which is in Part 4)
 *   PART 2: Memory Management       [~25%] -> L03, L04, L05
 *   PART 3: CPU Scheduling          [~20%] -> L06, L10
 *   PART 4: Concurrency             [~40%] -> L07, L08, L09 + Spinlock traces (uses window.OS_DATA.concurrencyGuide)
 */
window.OS_DATA.examParts = [
  {
    id: "part1",
    tabLabel: "Part 1: OS & Process [15%]",
    shortTitle: "OS & Process Management",
    weight: "~15%",
    lecturesLabel: "L01 + L02",
    titleAr: "PART 1: نظام التشغيل وإدارة العمليات [~15%]",
    subtitleAr: "ده أسهل جزء في الامتحان ودرجاته مضمونة (حوالي 6–8 درجات). كله أسئلة اختر وتوصيل وملء مربعات على رسمة الـ 7 حالات أو دورة الـ System Call. الشرح هنا بكلام عربي بسيط وخطوات سريعة.",
    stats: [
      { label: "الوزن في الامتحان", value: "~15% (6–8m)", tone: "accent" },
      { label: "المحاضرات", value: "L01 + L02", tone: "default" },
      { label: "الأنماط المتكررة", value: "6 أنماط", tone: "ok" },
      { label: "تكراره", value: "كل الامتحانات", tone: "ok" }
    ],
    playbookTitle: "خطواتك السريعة لحل أسئلة Part 1",
    playbook: [
      "**في أسئلة `Process vs Thread`**: اقرأ كلمة **`high` ولا `low`** كويس جداً لأن الدكتور بيعكس الصفة بين الميدتيرم والفاينال!",
      "**في أسئلة أدوار الـ OS**: اسأل نفسك — بيدي برنامج وهم مورد خاص (ملفات/ذاكرة افتراضية/threads)؟ يبقى **`Illusionist`**. بيوزع أو يحمي أو يبدل أو يوازن الحمل؟ يبقى **`Governor`**. بيتعلم من الماضي (زي اختيار ضحية LRU)؟ يبقى **`History Teacher`**.",
      "**في رسمة الـ 7-State**: الأول بص على **اتجاه رأس السهم** (طالع من مين ورايح لمين) وهل العملية في الرام (`Ready/Blocked`) ولا على الديسك (`Suspend`)، ومتتلخبطش بين السهم الصلب من `Running -> Exit` والسهم المتقطع من `Ready -> Exit`.",
      "**في `System Call / Context Switch`**: فرّق بين اللي بيعمله الـ **<bdi>Hardware</bdi>** (تغيير الوضع + تبديل الـ stack + حفظ `SS:SP, Flags, CS:IP` + البحث في `IDT`) وبين اللي بيعمله الـ **<bdi>OS Kernel</bdi>** (حفظ باقي الـ CPU regs وتشغيل الدالة والرجوع بـ `iret`)."
    ],
    patterns: [
      {
        badge: "النمط 1 • L01",
        title: "مقارنة Process ضد Thread",
        seenIn: ["Jan 2026 Q1A", "Midterm V1 1A"],
        whenToSpotAr: "جدول اختيارات (`Processes / Threads / Both`) بيسأل عن السرعة، التواصل، الحماية، أو التوازي.",
        ideaAr: "• الـ **`Processes`** كل واحدة ليها ذاكرة معزولة لوحدها ← فالحماية بتاعتها **عالية (`High protection`)**، لكن التبديل بينها **تقيل (`High switching overhead`)** لأننا بنغير الـ Page Table وبنمسح الـ TLB.\n• الـ **`Threads`** جوا نفس العملية متشاركين نفس الذاكرة ← فالتبديل **خفيف (`Low switching overhead`)**، والتواصل والمشاركة **سهل (`Easy to communicate / Low sharing overhead`)**، بس الحماية **ضعيفة (`Low protection`)**.\n• الاتنين (**`Both`**) ينفع يشتغلوا بالتوازي على كذا CPU!",
        formulaOrRule: `High switching overhead   => Processes     | Low switching overhead  => Threads
High protection           => Processes     | Low protection          => Threads
Easy to communicate       => Threads       | Low sharing overhead    => Threads
CPU regs + private stack  => Threads       | Parallel on multi-CPUs  => Both`,
        trapAr: "الفاينال بيعكس كلمة `low` لـ `high` عن الميدتيرم! وكمان الطلبة بتنسى إن **`Can be parallelized with multiple CPUs?`** إجابتها **`Both`** مش `Threads` بس."
      },
      {
        badge: "النمط 2 • L01",
        title: "أدوار نظام التشغيل التلاتة (OS Roles) و Multiprogramming",
        seenIn: ["Midterm 2026 1A", "Midterm Retake 1A", "Summer 2025 Q1.2", "Feb 2022 Q1A.1"],
        whenToSpotAr: "اختيارات بين `Illusionist / Governor / History Teacher`، أو تعريف `Multiprogramming` أو إقلاع الجهاز (`Kernel`).",
        ideaAr: "• **`Illusionist` (الساحر)**: بيوهم كل برنامج إنه لوحده في الجهاز (ذاكرة افتراضية `virtual space`، تمثيل الهارد كملفات ومجلدات، تمثيل الـ registers جوا `thread struct`).\n• **`Governor` (الحاكم/المدير)**: بيوزع الموارد بعدالة ويحميها (عمل `context switch`، موازنة الحمل بين `CPU` و `I/O`، حجز ذاكرة وقت التشغيل `dynamic memory allocation`).\n• **`History Teacher` (معلم التاريخ)**: بيتعلم من اللي حصل قبل كده عشان يتوقع اللي جاي (زي اختيار صفحة `victim` في `LRU`).\n• **`Multiprogramming`**: معناها إن **أكتر من عملية قاعدة في الـ RAM** في نفس الوقت (بـ CPU واحد يبدل بينهم) — مش تنفيذهم في نفس اللحظة!",
        formulaOrRule: `Virtual space / Files & Folders / Thread struct   => Illusionist
Fair CPU / Context switch / Load balance / Alloc  => Governor
Predict victim page from past behavior (LRU)      => History Teacher
First OS part loaded on boot                      => Kernel`,
        trapAr: "فرّق بين: توفير مساحة افتراضية (`Illusionist`) وبين حجز ذاكرة ديناميكي وقت التشغيل (`Governor`). وفرّق بين `Multiprogramming` (كذا عملية في الرام) و `Multiprocessing` (كذا CPU)."
      },
      {
        badge: "النمط 3 • L02",
        title: "نموذج الـ 7 حالات (7-State Process Model)",
        seenIn: ["Jan 2026 Q1B", "Midterm Retake 1B", "Summer 2025 Q1.5", "Jan 2024 Q1A", "Jan 2023 Q1B", "Feb 2022 Q1A"],
        whenToSpotAr: "رسمة فيها 7 دوائر ومربعات فاضية على الأسهم، أو وصف حالة عملية وبيسألك هي في أنهي حالة.",
        ideaAr: "احفظ أسباب أهم 6 أسهم زي اسمك (بتيجي بالنص!):\n• `Null -> New`: اتعملت بس لسه متحملتش في الرام.\n• `New -> Ready`: اتحملت في الرام.\n• `New -> Ready/Suspend`: عشان نحافظ على مجموعة عمليات غير محجوزة **لما مفيش مكان في الرام**.\n• `Ready/Suspend -> Ready`: لما **مفيش عمليات Ready** أو جت عملية **أولويتها أعلى**.\n• `Ready -> Ready/Suspend`: لما تكون الطريقة الوحيدة **لتفريغ قطعة كبيرة من الرام**.\n• `Blocked -> Blocked/Suspend`: نطلع عملية نايمة على الديسك **عشان نفضي مكان لواحدة Ready**.\n• `Running -> Blocked`: حصل `I/O` أو **`page fault`**.\n• `Blocked -> Ready`: خلصت الـ `I/O` أو **بعد معالجة الـ `page fault`**.\n• `Ready -> Exit` (السهم المتقطع!): **الأب اتقفل (`Parent process terminated`)**.",
        formulaOrRule: `In RAM:  Ready, Running, Blocked    |    On Disk:  Ready/Suspend, Blocked/Suspend
Running -> Exit (solid):   Completed or aborted
Ready   -> Exit (dashed):  Parent process is terminated
Banker's denied request:   State = Blocked (NOT Exit! — Jan 2023 Q1B.4)`,
        trapAr: "السهم المتقطع الواصل لـ `Exit` جاي من `Ready` فإجابته **`Parent terminated`** مش `completed or aborted`! وكمان افتكر إن `Blocked` في الرام، ولو قال `at disk` تبقى `Blocked/Suspend`."
      },
      {
        badge: "النمط 4 • L02",
        title: "دورة الـ System Call واكتشافها في الكود",
        seenIn: ["Midterm V1 1B", "Jan 2024 Q1B", "Jan 2025 Q1A.1"],
        whenToSpotAr: "رسمة فيها User Program و IDT و Kernel Stack ومربعات فاضية، أو كود C# ويسألك أنهي سطر بيعمل System Call.",
        ideaAr: "لما برنامج عادي يحتاج خدمة من الـ OS (طباعة، ملف، حجز ذاكرة `new/malloc`) بيعمل `System Call`:\n1) **الـ Hardware (تلقائياً)** يحول لـ `Kernel Mode` ← يبدل للـ `Kernel Stack` من الـ `TSS` ← يحفظ `SS:SP, Flags, CS:IP` ← يبص في جدول الـ `IDT` وينط للـ `Syscall Handler`.\n2) **الـ OS Handler** يحفظ باقي الـ `CPU Registers` ← يشيك على رقم الـ `syscall` ← يشغّل الدالة المطلوبة (بتاخد الـ arguments من الـ registers) ← يرجع الـ registers ← يعمل `iret` للـ User Mode.",
        formulaOrRule: `In code (Jan 2024 Q1B):
  new Random()       => YES (heap allocation / system clock syscall)
  Console.WriteLine  => YES (I/O output syscall)
  rnd.Next() / int z = x + y / ToString()  => NO (pure User Mode)`,
        trapAr: "متنساش إن `new` (حجز ذاكرة من الـ Heap) أو الطباعة (`WriteLine / printf`) هما `System Calls`؛ أما العمليات الحسابية العادية فبتتم في الـ `User Mode`."
      },
      {
        badge: "النمط 5 • L02",
        title: "الفرق بين Trapframe و Context Switch ومكونات ذاكرة العملية",
        seenIn: ["Midterm 2026 1B", "Summer 2025 Q1.3", "Jan 2025 Q1A.3–4", "Feb 2022 Q1A.4"],
        whenToSpotAr: "جدول مقارنة بين `Trapframe` و `Context`، أو سؤال عن اللي مش لازم يتحفظ في الـ Context Switch، أو مكان المتغيرات المحلية.",
        ideaAr: "• **`Trapframe`**: بيحفظه **`H/W + Kernel`** على الـ **`Kernel Stack`** عشان لما نرجع نكمل **`User code`**.\n• **`Context` (في `swtch`)**: بيحفظه **`Kernel` فقط** على الـ **`Kernel Stack`** عشان لما نرجع نكمل **`Kernel code`**.\n• وقت الـ `Context Switch` بنحفظ الـ `PC`, `SP`, و `General Registers` جوا الـ **`TCB / PCB`**. اللي **مش بيتحفظ** هو الـ **`TLB`** (بيتعمله `flush / invalidate`!).\n• أقسام ذاكرة العملية: **`Stack`** للمتغيرات المحلية (`local variables`) واستدعاء الدوال، **`Heap`** للحجز الديناميكي (`malloc/new`)، **`Data`** للـ `global/static`.",
        formulaOrRule: `Trapframe :  Saved by H/W + Kernel  |  Where: Kernel Stack  |  Returns to: User
Context   :  Saved by Kernel only   |  Where: Kernel Stack  |  Returns to: Kernel
NOT saved on context switch         => TLB (flushed!)
Local variables => Stack  |  Register snapshot => TCB / PCB`,
        trapAr: "في `Jan 2025 Q1A.4`: `snapshot from CPU registers` إجابته **`TCB`** مش `Registers`! وكمان في `Midterm 2026 1B` الاتنين (`Trapframe` و `Context`) بيتخزنوا في الـ **`Kernel Stack`** مش `User Stack`."
      }
    ],
    tables: [
      {
        title: "مقارنة سريعة: Trapframe ضد Context (Midterm 2026 1B)",
        headers: ["Point", "Trapframe", "Context"],
        rows: [
          ["Who stores it?", "H/W + Kernel", "Kernel only"],
          ["Stored where?", "Kernel Stack", "Kernel Stack"],
          ["Returns to?", "User code", "Kernel code"]
        ]
      },
      {
        title: "مقارنة سريعة: Process ضد Thread (Midterm V1 & Jan 2026)",
        headers: ["Feature", "Processes", "Threads"],
        rows: [
          ["Switching Overhead", "High (TLB flush)", "Low"],
          ["Protection", "High (isolated)", "Low (shared space)"],
          ["Communication / Sharing", "Hard / High overhead (IPC)", "Easy / Low overhead"],
          ["Parallel on Multi-CPUs", "Yes (Both)", "Yes (Both)"]
        ]
      }
    ],
    checklistAr: [
      "قرأت كلمة `high` vs `low` في جدول `Process vs Thread` ومجاوبتش بالحفظ؟",
      "في الـ `7-State`: شفت رأس السهم كويس ومفرق بين `Running->Exit` (صلب) و `Ready->Exit` (متقطع = parent terminated)؟",
      "افتكرت إن `TLB` **مش** بيتحفظ في الـ `Context Switch` (بيتعمله `flush`)؟",
      "افتكرت إن `local variables` في الـ `Stack` و `register snapshot` في الـ `TCB`؟",
      "افتكرت إن رفض طلب `Banker's` بيودي العملية لـ **`Blocked`** مش `Exit`؟"
    ]
  },

  {
    id: "part2",
    tabLabel: "Part 2: Memory [25%]",
    shortTitle: "Memory Management",
    weight: "~25%",
    lecturesLabel: "L03 + L04 + L05",
    titleAr: "PART 2: إدارة الذاكرة [~25%]",
    subtitleAr: "ده تاني أكبر جزء في الامتحان (11–15 درجة، ومضمون 100% في كل امتحان من 2022 لـ 2026!). دايماً 3 مسائل ثابتة: (A) ذاكرة فعلية `Paging/Segmentation/Dynamic/Buddy`، (B) `Multi-Level` أو `TLB`، (C) استبدال الصفحات `LRU/Clock` و `Disk R/W` و `Page Buffering`.",
    stats: [
      { label: "الوزن في الامتحان", value: "~25% (11–15m)", tone: "accent" },
      { label: "المحاضرات", value: "L03 + L04 + L05", tone: "default" },
      { label: "الأنماط المتكررة", value: "7 أنماط", tone: "ok" },
      { label: "تكراره", value: "9 / 9 امتحانات", tone: "ok" }
    ],
    playbookTitle: "خطواتك الثابتة في كل مسألة Memory",
    playbook: [
      "**أول ما تشوف مسألة ذاكرة — شيك الوحدات فوراً**: `1 KB = 2^10`, `1 MB = 2^20`, `1 GB = 2^30`, `1 TB = 2^40`. وشوف المعطى **<bdi>Virtual Addresses</bdi>** (تقسم على `Page Size`!) ولا **<bdi>Page References</bdi>** (تستخدم الرقم على طول من غير قسمة!).",
      "**في الـ `Segmentation / Dynamic Partitioning`**: اكتب عناوين بداية وأحجام كل الفراغات من الشمال (`0`). اقرأ السياسة (`First / Next / Best / Worst Fit`). لو فيه `Offset` لازم تتأكد **`Offset < Length`** الأول قبل `Base + Offset`! ومتعملش `Compaction` غير لو مفيش فراغ متصل يكفي.",
      "**في الـ `Multi-Level Paging`**: (1) `Offset = log2(PageSize)`، (2) `Max bits/level = log2(PageSize / PTESize)`، (3) `VPN = VA_bits - Offset`، (4) `Levels = ceil(VPN / Max_bits)`. ومتنساش تفحص شرط صلاحية التقسيم!",
      "**في الـ `TLB Trace`**: حوّل كل `VA` لـ `Page# = floor(VA / PageSize)`، وامشي واحدة واحدة (كل `Hit` = 1 RAM ref، وكل `Miss` = 2 RAM refs لـ 1-level PT)، ومتركبش `Modified=1` غير لو الحرف **`(w)`**.",
      "**في `LRU / Clock`**: اعرف هل هي `Demand Paging` (فاضي في الأول) ولا `Pre-paging` (أول 3 صفحات = **`0, 1, 2`** مش `1, 2, 3`!). وتتبع الـ `(w)` عشان تحسب `# disk writes` صح (لما صفحة متسخة تتطرد بس)."
    ],
    patterns: [
      {
        badge: "النمط 1 • L03",
        title: "Dynamic Partitioning & Segmentation (First / Next / Best / Worst Fit + Sharing + Compaction)",
        seenIn: ["Jan 2026 Q2A", "Midterm 2026 2A", "Midterm V1 2A", "Summer 2025 Q3A", "Jan 2025 Q2A"],
        whenToSpotAr: "شريط RAM فيه بلوكات سودا (محجوزة) وبيضا (فاضية)، وطالب `Segment Table` أو `Base + Offset` أو `Compaction` أو `Sharing`.",
        ideaAr: "1) ابدأ العد من **الشمال (`Address 0`)** واكتب بداية ونهاية كل فراغ أبيض.\n2) الفرق بين السياسات:\n   • **`First Fit`**: ارجع لأول الرام من الشمال في كل قطعة وخد أول فراغ يكفي!\n   • **`Next Fit`**: كمّل بحث من مكان آخر قطعة اتحجزت.\n   • **`Worst Fit`**: خد أكبر فراغ متاح.\n   • **`Best Fit`**: خد أصغر فراغ يكفي.\n3) **`Sharing`**: متسحبش مساحة جديدة! اكتب نفس الـ `Base` ونفس الـ `Length` بتوع القطعة اللي بتشاركها.\n4) **`Compaction`**: متعملوش غير لو **مفيش** فراغ متصل يكفي! لو احتجناه اجمع مجموع **كل البلوكات السودا** وده يبقى بداية الفراغ الكبير الجديد.\n5) **`Logical -> Physical`**: تأكد الأول إن **`Offset < Length`**؛ لو أكبر أو يساوي يبقى **`Illegal / Trap`**!",
        formulaOrRule: `Check legality FIRST:   if (Offset >= Limit) -> ILLEGAL / Trap!
                        else PA = Base + Offset
Compaction start addr = sum of ALL allocated (black) blocks`,
        trapAr: "في `Jan 2026 Q2A`: السياسة كانت **`First Fit`** فـ `Seg 2 (5 MB)` رجع لأول الرام وخد الفراغ `[0..5]` عند `Base = 0`، وبعدها `B.Seg0 (15 MB)` لقى `[130..150]` يكفيه **من غير compaction**! (عكس `Midterm V1` اللي كانت `Worst Fit`)."
      },
      {
        badge: "النمط 2 • L03",
        title: "Buddy System + Simple Paging + Combined Seg-Paging",
        seenIn: ["Feb 2022 Q2A", "Jan 2023 Q2A", "Jan 2024 Q2A", "Midterm Retake 2A"],
        whenToSpotAr: "طلبات `Allocate / De-allocate` على ذاكرة `16 MB`، أو جدول صفحات مع `Free Frame List`، أو تقسيم بتات `Seg-Paging`.",
        ideaAr: "• **`Buddy System`**: قرّب كل طلب لأقرب `2^k` أكبر أو يساوي الطلب (مثلاً `3 MB -> 4 MB`). دوّر على أصغر بلوك فاضي يكفي؛ لو لقيته جاهز خده متقسمش أكبر! عند `De-allocate` ادمج كل اتنين `buddies` فاضيين جنب بعض.\n• **`Simple Paging`**: حجم الصفحة = `RAM / #Frames`. كل صفحة تاخد أول فريم من شمال `FFL`، والمشاركة معناها تحط نفس رقم الفريم. الـ **`Internal Fragmentation`** بتحصل في **آخر صفحة بس** (`#pages * PageSize - ProcSize`).\n• **`Combined Seg-Paging`**: العنوان المنطقي بيتقسم `[Seg# | Page# | Offset]` بالترتيب.",
        formulaOrRule: `Paging VA -> PA:   [Page# | Offset]  --PT-->  [Frame# | Offset]  (Offset unchanged!)
Internal Frag   =  (#allocated_pages * PageSize) - ProcessSize
Seg-Paging VA   =  [log2(#segs) | log2(#pages_per_seg) | log2(PageSize)]`,
        trapAr: "في `Buddy` لو فيه `4 MB` جاهز وطلبت `3 MB`، خده ومتقسمش بلوك `8 MB`. وفي `Paging` احسب `PageSize = RAM / #Frames` ومتفترضش إنها `4 KB` دايماً!"
      },
      {
        badge: "النمط 3 • L04",
        title: "Multi-Level Paging (صلاحية التقسيم + عدد المستويات + الهدر)",
        seenIn: ["Midterm 2026 2B", "Midterm V1 2B", "Jan 2025 Q2B", "Feb 2022 Q2B"],
        whenToSpotAr: "بيديك `Page Size`, `VM Size`, `RAM Size`, `PTE Size` ويسأل عن أكبر عدد بتات للمستوى، أقل عدد مستويات، الهدر الداخلي (`Internal Frag`)، أو صلاحية تقسيم `[a | b | c]`.",
        ideaAr: "خطوات بالترتيب مبتتغيرش:\n1) **`Offset = log2(PageSize)`**.\n2) **`Max entries/table = PageSize / PTESize`** → **`Max bits/level = log2(Max entries)`**.\n3) **`VPN bits = VA_bits - Offset`**.\n4) **`Min levels = ceil(VPN / Max_bits)`**.\n5) **`Top-level bits = VPN - (levels - 1) * Max_bits`** ← **`Frag = PageSize - (2^top_bits * PTESize)`**.\n6) **فحص صلاحية تقسيم `[a | b | Offset]`**: لازم (أ) `Offset == log2(PageSize)`، (ب) مجموع كل البتات == `VA_bits`، (ج) **كل مستوى `<= Max_bits_per_level`**!",
        formulaOrRule: `Offset       = log2(PageSize)
MaxBits/Lvl  = log2(PageSize / PTESize)
VPN          = log2(VM) - Offset
MinLevels    = ceil(VPN / MaxBits/Lvl)
TopBits      = VPN - (MinLevels - 1) * MaxBits/Lvl
MinFrag (B)  = PageSize - (2^TopBits * PTESize)`,
        trapAr: "1) في `Midterm 2026 2B`: `[2|9|9|10]` غلط عشان `Offset = 10` مش `11`، و `[8|11|11]` غلط عشان مستوى واحد فيه `11 > 10`! 2) متنساش تطرح `Offset` قبل ما تقسم على `MaxBits/Lvl`!"
      },
      {
        badge: "النمط 4 • L04",
        title: "TLB Trace (2-Entry LRU) + حساب عدد الـ RAM References",
        seenIn: ["Jan 2026 Q2B", "Midterm Retake 2B", "Summer 2025 Q3B"],
        whenToSpotAr: "جدول `Page Table` + `TLB size = 2` + سلسلة `virtual addresses` فيها `(r)` و `(w)`.",
        ideaAr: "1) **أول خطوة**: حوّل كل عنوان لرقم صفحة بقسمة صحيحة **`Page# = floor(VA / PageSize)`**.\n2) لو الصفحة جوا الـ `TLB` ← **`TLB Hit`**: حدّث ترتيب الـ `LRU`، ولو `(w)` حط `M = 1`، وعد **`+1 RAM ref`** (للمحتوى بس).\n3) لو مش جوا الـ `TLB` ← **`TLB Miss`**: بص في الـ `Page Table` (وعد **`+2 RAM refs`** لـ 1-level PT). لو `Present = 0` يبقى **`Page Fault`** فاسحب أول فريم من شمال `FFL`! ودخلها الـ `TLB` (ولو الـ `TLB` مليان اطرد الأقدم `LRU`).",
        formulaOrRule: `1-level PT (no data cache):
  TLB Hit  =>  +1 RAM ref  (data only)
  TLB Miss =>  +2 RAM refs (1 PT + 1 data)
Evicting from TLB != Evicting from RAM  ==>  0 disk writes!`,
        trapAr: "فخ **`Jan 2026 Q2B`** القاتل: نفس أرقام `Midterm Retake 2025` بس غيّر حجم الصفحة من `16 B` لـ **`32 B`**! لما تقسم على `32` كل الأرقام بتقع في `Page 0` و `Page 1` فقط ← **`0 page faults` و `12 RAM refs`**!"
      },
      {
        badge: "النمط 5 • L04",
        title: "أزمنة الوصول (Multi-Level, EMAT & Inverted Page Table)",
        seenIn: ["Jan 2024 Q2B", "Jan 2023 Q2B", "Midterm 2026 2B.3"],
        whenToSpotAr: "أزمنة `TLB` و `RAM` و `Disk` مع احتمالية `P(hit)`، أو `Inverted Page Table` مع `chain length`.",
        ideaAr: "• **من غير TLB**: مع `k` مستويات بنقرأ الـ RAM `k` مرات للجداول + مرة للبيانات = **`(k + 1) * T_RAM`**.\n• **مع TLB**: لو `Hit` = **`T_TLB + T_RAM`**. لو `Miss` = **`T_TLB + k * T_RAM + T_RAM`**.\n• **`EMAT`**: المتوسط المرجح = `P_hit * T_hit + (1 - P_hit) * T_miss`.\n• **`Inverted Page Table`**: جدول واحد لكل النظام فيه **صف واحد لكل `Physical Frame`** (`#entries = RAM / PageSize`)، وزمنه الأقصى = **`(chain_length + 1) * T_RAM`**.",
        formulaOrRule: `T_hit   = T_TLB + T_RAM
T_miss  = T_TLB + (k + 1) * T_RAM
EMAT    = P(hit) * T_hit + (1 - P(hit)) * T_miss
Inv PT  = #entries = RAM / PageSize  |  Max Time = (max_chain + 1) * T_RAM`,
        trapAr: "في `Inverted PT` (`Jan 2024 Q2B.3`) متزودش قراءة رابعة للـ Hash؛ هي `chain * T_RAM` + `1 * T_RAM` للبيانات = `(3 + 1) * 100 = 400 ns`."
      },
      {
        badge: "النمط 6 • L05",
        title: "استبدال الصفحات (LRU, FIFO, OPT, Clock) + Pre-paging",
        seenIn: ["Jan 2026 Q2C", "Midterm 2026 2C", "Midterm Retake 2C", "Midterm V1 2C", "Summer 2025 Q3C", "Jan 2025 Q2C", "Jan 2024 Q2C", "Jan 2023 Q2C", "Feb 2022 Q2C"],
        whenToSpotAr: "سلسلة مراجع صفحات `(r)/(w)` مع سياسة `LRU / Clock / FIFO / OPT`، وبداية `Demand` أو `Pre-paged`.",
        ideaAr: "• شوف الأول: **`page references`** (استخدم الرقم مباشرة) ولا **`virtual addresses`** (اقسم على `PageSize` الأول!).\n• جملة **`first three pages pre-paged in ascending order`** معناها الصفحات **`0, 1, 2`** (مش `1, 2, 3`!).\n• **`LRU`**: لما ييجي `Hit` انقل الصفحة لآخر الصف (الأحدث)، ولما ييجي `Fault` اطرد أول واحدة (الأقدم).\n• **`Clock`**: المؤشر بيتحرك **وقت الـ `Fault` بس — مستحيل يتحرك وقت الـ `Hit`!** وقت الـ `Hit` خلي `used = 1` وبس. وقت الـ `Fault`: صفّر الـ `1` لـ `0` وامشي لحد ما تلاقي `0` بدّلها وحرّك المؤشر خطوة بعدها!\n• **`# disk reads`** = عدد الـ faults أثناء التشغيل. **`# disk writes`** = عدد المرات اللي **اتطردت** فيها صفحة عليها `(w)` (`modified`)!",
        formulaOrRule: `Clock Rules:
  On Load/Fault : new page gets used = 1, pointer advances 1 slot after replaced frame
  On Hit        : set used = 1 ONLY  (DO NOT move pointer!)
Mod-Clock Order : Pass 1 -> find (u=0, m=0) [keep u] | Pass 2 -> find (u=0, m=1) [u:1->0]`,
        trapAr: "غلطتين مشهورتين: (1) عدّ كل `(w)` في السلسلة على إنه `disk write` — غلط، الكتابة على الديسك بتحصل بس لما صفحة `dirty` **تتطرد**! (2) تحريك مؤشر `Clock` عند الـ `Hit` أو نسيان تحريكه خطوة بعد آخر استبدال (`Jan 2026 Q2C.2`: المؤشر في الآخر عند **`4`**)."
      },
      {
        badge: "النمط 7 • L05",
        title: "تأثير Page Buffering على Disk Reads و Disk Writes",
        seenIn: ["Midterm 2026 2C.3", "Jan 2024 Q2C.3", "Feb 2022 Q2C.3"],
        whenToSpotAr: "بعد مسألة `LRU` يسألك: لو استخدمنا `Page Buffering` وفيه `Modified List` بحجم `4` أو `10`، هيحصل كام `disk access`؟",
        ideaAr: "الصفحة اللي بتتطرد من الـ `Resident Set` **مبتتمسحش من الرام فوراً**! لو نظيفة بتروح لـ `Free List`، ولو متسخة بتروح لـ `Modified List` ومبتتكتبش على الديسك غير لما القائمة تتملي.\nالفايدة المزدوجة:\n1) لو القائمة متملتش ← **`# disk writes = 0`**!\n2) **المفاجأة!** لو العملية طلبت صفحة تاني وهي **لسه قاعدة جوا القائمة في الرام** ← بنرجعها فوراً (**`Reclaim`**) من غير ما نقرأ من الديسك (**وفّرنا `read` كمان!**).",
        formulaOrRule: `Modified List NOT full  ==>  0 disk writes
Page requested while still in Free/Modified List  ==>  Reclaim from RAM (0 disk reads!)
Ex (Midterm 2026 2C.3): without buffer = 4 (3r+1w)  -->  with buffer = 2 (2r+0w; page 2 reclaimed!)`,
        trapAr: "معظم الطلبة بتفتكر `Page Buffering` بيوفر الـ `write` بس! لا تنسَ تتأكد إن كانت الصفحة اللي اتطلبت في آخر خطوات موجودة جوا القائمة (`Reclaim` ← يقلل الـ `reads` كمان!)."
      }
    ],
    tables: [
      {
        title: "مقارنة سريعة: طرق الـ Memory (L03 & L04)",
        headers: ["Method", "Loading", "Fragmentation", "Needs Compaction?", "Sharing"],
        rows: [
          ["Dynamic Part.", "Full & Contiguous", "External", "Yes", "No"],
          ["Virtual Paging", "Partial & Non-contig", "Internal (last page)", "No", "Yes (L03 S75)"],
          ["Virtual Seg.", "Partial & Non-contig", "External", "Yes", "Yes (per seg)"],
          ["Inverted PT", "1 entry per Frame", "No PT growth w/ procs", "No", "Harder"]
        ]
      }
    ],
    checklistAr: [
      "شيكت المعطى `page references` ولا `virtual addresses` (تقسم على `PageSize`)؟",
      "في `Segmentation`: اتأكدت إن `Offset < Length` قبل `Base + Offset`؟ ومتعملش `Compaction` لو فيه مكان يكفي؟",
      "في `First / Next / Worst Fit`: قريت اسم السياسة بدقة ومخلطتش بينها؟",
      "في `Pre-paging`: بدأت الصفحات من **`0, 1, 2`** (مش `1, 2, 3`)؟",
      "في `Page Buffering`: شيكت لو فيه صفحة اتطردت وبعدين اتطلبت تاني (`Reclaim` ← يوفر قراءة)؟",
      "في `Clock`: محركتش المؤشر عند الـ `Hit` وحركته خطوة بعد آخر `Fault`؟"
    ]
  },

  {
    id: "part3",
    tabLabel: "Part 3: CPU Scheduling [20%]",
    shortTitle: "CPU Scheduling",
    weight: "~20%",
    lecturesLabel: "L06 + L10",
    titleAr: "PART 3: جدولة المعالج الواحد والمتعدد [~20%]",
    subtitleAr: "حوالي 10–13 درجة في الفاينال: مسألة `Uni-CPU` (وغالباً معاها `CPU + I/O` على رسمة!) + مسألة `Multi-CPU` (`Static` أو `Dynamic SPN/SRT` أو `Gang Scheduling`). كل الخطوات والقوانين متلخصة هنا ببساطة.",
    stats: [
      { label: "الوزن في الامتحان", value: "~20% (10–13m)", tone: "accent" },
      { label: "المحاضرات", value: "L06 + L10", tone: "default" },
      { label: "الأنماط المتكررة", value: "6 أنماط", tone: "ok" },
      { label: "تكراره", value: "6 / 6 فاينال", tone: "ok" }
    ],
    playbookTitle: "خطواتك الثابتة في كل مسألة Scheduling",
    playbook: [
      "**أول خطوة**: اقرأ **`Time now`**! لو `Time now = 4` أو `8`، ابدأ الـ Gantt من الرقم ده مش من `0`. وحط قدامك جدول واضح لكل عملية: `Arrival` + `CPU & I/O bursts` بالترتيب (احسب طول كل بلوك من فرق المحور الأفقي!).",
      "**لو فيه `I/O`**: افتكر القاعدة الذهبية: أثناء الـ `I/O` العملية في **`Blocked`** ومبتاخدش CPU، ولما تخلص `I/O` بترجع للـ `Ready Queue` في لحظة `t_end + IO_duration`. ولو آخر نشاط في الرسمة هو `I/O` (زي `Process B` في `Jan 2026`) **لازم تجمعه قبل ما تكتب `Finish Time`!**",
      "**لو `Multi-CPU`**: لما أكتر من معالج يكون فاضي، **حط العملية في `CPU1` الأول قبل `CPU2`**. وشيك هي **`Static Assignment`** (كل عملية متثبتة على معالجها) ولا **`Dynamic Assignment`** (أي معالج فاضي).",
      "**في الـ `Preemptive (RR / SRT / Gang)`**: دايماً ضيف العمليات اللي وصلت **خلال الـ slice** في الطابور **قبل** ما ترجع العملية اللي خلصت الـ slice بتاعها!",
      "**احفظ القوانين الأربعة** واكتب وحدتها صح (`TaT`, `nTaT`, `Wait`, `CPU Util%` / `CPU Waste%`)."
    ],
    patterns: [
      {
        badge: "النمط 1 • L06",
        title: "المعادلات الأساسية (TaT, nTaT, Wait, CPU Util% و Context Switches)",
        seenIn: ["Jan 2026 Q1C.3", "Jan 2026 Q1C.4.1", "Summer 2025 Q2A.2–3", "Jan 2024 Q1D.2"],
        whenToSpotAr: "بعد ما ترسم الـ Gantt يطلب `Wait Time`, `Turnaround`, `nTaT`, `CPU Utilization%`, أو `# context switches`.",
        ideaAr: "• **`TaT`** (الوقت الكلي في النظام) = `Finish - Arrival`.\n• **`Wait Time`** (وقت القعدة في الـ Ready Queue بس!) = `TaT - Total_CPU` — **ولو فيه I/O اطرح الـ I/O كمان!** (`TaT - Total_CPU - Total_I/O`).\n• **`nTaT`** = `TaT / Service`.\n• **`CPU Utilization%`** = `(مجموع أوقات شغل كل المعالجات / (عدد المعالجات × الزمن الكلي)) × 100%`.\n• **`# Context Switches` (مع `Idle Process`)**: اكتب ترتيب اللي مسك المعالج من `t = 0` لآخر لحظة (`Idle -> A -> C -> ... -> Idle`)، وعدّ كل تغيير في الاسم (تحويل `Idle` لعملية أو العكس بيتحسب `1`)!",
        formulaOrRule: `TaT            = Finish - Arrival
nTaT           = TaT / Service
Wait           = TaT - (Total_CPU + Total_I/O)
CPU Util (%)   = [ Total_Busy_CPU / (#CPUs * Makespan) ] * 100%
CPU Waste (%)  = [ Total_Idle_CPU / (#CPUs * Makespan) ] * 100%`,
        trapAr: "أشهر غلطة: نسيان طرح وقت الـ **`I/O`** لما تحسب `Wait Time` (العملية في الـ `I/O` حالتها `Blocked` مش `Ready Wait`!). وكمان افتكر إن `Two-CPUs Static` بيكون أسرع بس **`CPU Utilization` بتاعته أسوأ** (`Jan 2026 Q1C.4.1`)."
      },
      {
        badge: "النمط 2 • L06",
        title: "جدولة Uni-CPU مع فترات CPU & I/O (FCFS, SRT, RR, VRR)",
        seenIn: ["Jan 2026 Q1C.1", "Midterm 2026 Q3", "Summer 2025 Q2A", "Feb 2022 Q1B"],
        whenToSpotAr: "رسمة مستطيلات `CPU` و `I/O` على محور زمني لعمليتين أو تلاتة.",
        ideaAr: "• **`FCFS`**: غير قابلة للمقاطعة، بالترتيب اللي دخلت بيه الـ `Ready Q` (سواء أول وصول أو رجوع من I/O).\n• **`SRT`**: قابلة للمقاطعة عند وصول عملية جديدة أو رجوع من `I/O`! قارن الـ **CPU burst الحالي المتبقي** بأقصر واحد جاهز.\n• **`RR`**: كوانتم `q` وبعده العملية ترجع آخر الـ `Ready Q` (بتظلم عمليات الـ `I/O`).\n• **`VRR (Virtual RR)`**: لما عملية ترجع من الـ `I/O` بتدخل **`Auxiliary Queue`** (أولويتها أعلى من الـ `Ready Q`!)، وتشتغل بحد أقصى `1 quantum` ولو مكملتش ترجع للـ **`Ready Q`** (مش الـ Aux!).",
        formulaOrRule: `VRR Rule:  I/O Done -> [Auxiliary Queue (HIGH priority)] -> CPU -> (Timeout) -> [Ready Queue]
Check last burst: if diagram ends with an I/O box (e.g. Jan 2026 B), Finish = end of that I/O!`,
        trapAr: "لازم تحسب طول كل مستطيل من الطرح (`end - start`، مش الرقم اللي على المحور!). وفي `Jan 2026 Q1C.1` متنساش آخر `I/O = 8` بتاع `B` (خلصت `46` مش `38`)."
      },
      {
        badge: "النمط 3 • L06",
        title: "SPN, Priority, HRRN & MLFQ + Service Time Estimation",
        seenIn: ["Jan 2025 Q1C", "Jan 2024 Q1C", "Jan 2023 Q1A.2", "Sheet 4 Q7–Q8"],
        whenToSpotAr: "جدول `Arrival / Service / Priority`، أو اختيار `q1, q2, q3` لتحقيق نسب `40% / 40% / 20%` في `MLFQ`.",
        ideaAr: "• **`SPN` / `Simple Priority`**: غير قابل للمقاطعة (`Non-preemptive`). عند نهاية كل عملية خد الأقصر / الأعلى أولوية من العمليات اللي وصلت.\n• **`HRRN`**: غير قابل للمقاطعة، بيختار أعلى **`Response Ratio = (Wait + Service) / Service`** (بيمنع الـ `starvation`).\n• **`MLFQ`**: رتب العمليات تصاعدياً حسب المتبقي لها؛ `q1` يخلي أول نسبة (مثلاً 40% = عمليتين) يخلصوا، `q2` يخلص تاني نسبة من المتبقي، `q3` يخلص الباقي!\n• **`Exponential Avg`**: لتقدير وقت الخدمة القادم `S_{t+1} = alpha * T_t + (1 - alpha) * S_t`.",
        formulaOrRule: `HRRN:       RR = (Wait + Service) / Service
Exp Avg:    S_{t+1} = alpha * T_t + (1 - alpha) * S_t
MLFQ (Jan 2024 Q1C): [50,60,80,100,120] -> q1=60 (2 done), q2=40 (2 done), q3=20 (1 done)`,
        trapAr: "في `Priority` و `SPN` شوف هل قال `preemptive` ولا `non-preemptive` قبل ما تقطع عملية شغالة! وفي `MLFQ` اطرح `q1` من العمليات اللي لسه مكملتش قبل ما تحسب `q2`."
      },
      {
        badge: "النمط 4 • L10",
        title: "Multi-CPU Process Scheduling (Static vs Dynamic) + Max Useful CPUs",
        seenIn: ["Jan 2026 Q1C.2 & Q1C.4", "Jan 2025 Q1D", "Jan 2024 Q1D"],
        whenToSpotAr: "2 أو 3 معالجات، إما `Static Assignment` (عملية متثبتة على معالج معين) أو `Dynamic` (`SPN/SRT` على أي معالج فاضي)، أو سؤال `أقصى عدد CPUs مفيد`.",
        ideaAr: "• **`Static Assignment`**: لكل CPU طابور مستقل لوحده (كأنهم مسائل `Uni-CPU` منفصلة تماماً!). **ميزته**: `overhead` أقل و `cache` أحسن. **عيبه**: ممكن معالج يبقى فاضي والتاني مزحوم ← `CPU Utilization` أقل.\n• **`Dynamic Assignment`**: طابور واحد مشترك؛ أي معالج يفضى ياخد العملية الجاهزة (ولو اتنين فاضيين نحط في **`CPU1` الأول**).\n• **`Max Useful CPUs`**: تخيل إن كل عملية بتبدأ في لحظة وصولها `Arrival` وبتخلص في `Arrival + Service` — أكبر عدد عمليات **متداخلة مع بعض في نفس اللحظة** هو ده `Max Useful CPUs`!",
        formulaOrRule: `Tie-Breaker:    If CPU1 & CPU2 are both free -> assign to CPU1 first!
Max Useful CPUs = peak overlapping [Arr, Arr + Svc] intervals across all processes
Ex (Jan 2025 Q1D): P1(2..9), P4(3..8), P3(4..6) overlap at t=[4..6] => Max CPUs = 3`,
        trapAr: "1) `Max Useful CPUs` مش هو عدد العمليات الإجمالي (`5`)؛ ده أقصى تداخل في لحظة واحدة (`3`)! 2) لو `Wait(B) = 0` أصلاً في `2 CPUs` (`Jan 2026 Q1C.4.2–3`)، يبقى لا زيادة المعالجات لـ 3 ولا التغيير لسياسة `preemptive` هيحسّنه — التحسن بيكون للـ **`Uni-CPU`** فقط!"
      },
      {
        badge: "النمط 5 • L10",
        title: "Gang Scheduling (Uniform Preemptive + Time Now > 0 + CPU Waste%)",
        seenIn: ["Summer 2025 Q2B", "Jan 2023 Q1C"],
        whenToSpotAr: "عمليات وكل عملية ليها كذا `Thread` مرتبطين ببعض، وبيقول **`Gang Scheduling (Uniform)`** على `2` أو `3 CPUs` مع `time slice = q`.",
        ideaAr: "في **`Gang Uniform`**:\n1) كل عملية بتاخد **كل المعالجات** لمدة `q` ثانية في نفس الوقت (حتى لو الـ threads بتاعتها أقل من عدد المعالجات، المعالجات الزيادة بتفضل **`IDLE`**!).\n2) لو الـ `thread` خلص قبل نهاية الـ slice، المعالج بتاعه بيفضل `IDLE` لحد ما الـ slice تخلص.\n3) عند نهاية كل slice: ضيف أي عملية جديدة وصلت `<= t` في آخر الطابور **الأول**، وبعدين لو العملية الحالية لسه فيها `threads` غير منتهية رجّعها **وراهم**!",
        formulaOrRule: `At end of slice t:
  1) Enqueue any newly arrived processes (Arr <= t)
  2) Re-enqueue current process (if any thread still has rem > 0)
CPU Waste (%) = (Total Idle CPU-time) / (Makespan * #CPUs) * 100%`,
        trapAr: "ترتيب الطابور في نهاية الـ `slice`: الجديدة اللي وصلت خلال الـ `slice` بتدخل **قبل** العملية اللي خلصت الـ `slice`! ومتنساش **`Time now`** (في صيف 2025 كانت `4` مش `0`)."
      }
    ],
    tables: [
      {
        title: "مقارنة سريعة: سياسات جدولة الـ Uni-CPU (L06)",
        headers: ["Policy", "Preemptive?", "Starvation?", "Favors", "Note"],
        rows: [
          ["FCFS", "No", "No", "Long / CPU-bound", "Convoy effect"],
          ["SPN", "No", "Yes", "Short", "Needs estimate"],
          ["SRT", "Yes (arrival/IO)", "Yes", "Short", "Best avg wait"],
          ["HRRN", "No", "No", "Balanced", "RR=(W+S)/S"],
          ["RR", "Yes (quantum)", "No", "CPU-bound", "Hurts I/O (fixed by VRR)"],
          ["MLFQ", "Yes (quantum)", "Possible", "Short & I/O", "Multiple queues"]
        ]
      },
      {
        title: "مقارنة سريعة: Static ضد Dynamic Assignment (L10)",
        headers: ["Aspect", "Static Assignment", "Dynamic Assignment"],
        rows: [
          ["Queue", "1 queue per CPU", "1 shared queue"],
          ["Overhead / Cache", "Lower overhead / Better cache", "Higher overhead / May lose cache"],
          ["CPU Utilization", "Lower (one CPU can be idle)", "Higher (better load balance)"]
        ]
      }
    ],
    checklistAr: [
      "بدأت الـ Gantt من **`Time now`** (مش من 0 لو مديك رقم أكبر)؟",
      "جمعت آخر فترة **`I/O`** لو العملية بتنتهي بيها (زي `Process B` في `Jan 2026`)؟",
      "في حساب **`Wait Time`**: طرحت `CPU + I/O` الاتنين من `TaT`؟",
      "في **`Multi-CPU`**: لما معالجين فضيوا سوا حطيت في `CPU1` الأول؟",
      "في **`Gang Scheduling`**: دخلت العمليات الجديدة اللي وصلت قبل ما ترجّع العملية الحالية؟"
    ]
  }
];
