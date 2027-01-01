window.OS_DATA = window.OS_DATA || {};

/*
 * Interactive Step-by-Step Deadlock Visualizers
 * Covers EVERY Deadlock question across Past Finals (2022 -> Jan 2026) & Sheet 7:
 *  - SVG Resource Allocation Graphs (RAG) with live instance dots, edges, graph reduction & cycle highlights
 *  - Matrix Visualizers (Allocation, Max/Claim, Need/Request, Available/Work, Finish, Safe Sequence)
 *  - Dining Philosophers Circular Table + Tape-Drive Slots + 4-Condition Breaker Visualizers
 */
window.OS_DATA.deadlockDemos = [
  /* =========================================================================
   * 1. RAG (a) — Final Jan 2023 Q3A(a) / Sheet 7 Second Q2(b) [Multi-instance Reduction -> NO Deadlock]
   * ========================================================================= */
  {
    id: "rag-fin23-a",
    category: "rag",
    examBadge: "Final Jan 2023 • Q3A (a)",
    sheetBadge: "Sheet 7 • Second Q2 (b)",
    title: "رسمة RAG (a) — موارد متعددة النسخ واختزال الرسمة (Graph Reduction)",
    questionIds: ["fin23-q3a-a"],
    summaryAr: "رسمة فيها 3 عمليات (`X, Y, Z`) و 4 موارد (`R1..R4`) بعضها ليه نسختين و 3 نسخ! بنشوف إزاي نطبق **اختزال الرسمة (`Graph Reduction`)** خطوة بخطوة: نبدأ بالعملية اللي مفيش سهم طلب طالع منها (`Z`).",
    kind: "rag",
    viewBox: "0 0 560 310",
    nodes: [
      { id: "R1", type: "res", instances: 1, x: 185, y: 55 },
      { id: "R2", type: "res", instances: 1, x: 355, y: 55 },
      { id: "X",  type: "proc", x: 145, y: 155 },
      { id: "Y",  type: "proc", x: 270, y: 155 },
      { id: "Z",  type: "proc", x: 395, y: 155 },
      { id: "R3", type: "res", instances: 2, x: 205, y: 250 },
      { id: "R4", type: "res", instances: 3, x: 365, y: 250 }
    ],
    edges: [
      { id: "r1_y", from: "R1", to: "Y", kind: "alloc", dot: 0 },
      { id: "x_r1", from: "X",  to: "R1", kind: "req" },
      { id: "r2_z", from: "R2", to: "Z", kind: "alloc", dot: 0 },
      { id: "y_r2", from: "Y",  to: "R2", kind: "req" },
      { id: "r3_x", from: "R3", to: "X", kind: "alloc", dot: 0 },
      { id: "r3_z", from: "R3", to: "Z", kind: "alloc", dot: 1 },
      { id: "y_r3", from: "Y",  to: "R3", kind: "req" },
      { id: "r4_z", from: "R4", to: "Z", kind: "alloc", dot: 1 }
    ],
    steps: [
      {
        title: "الخطوة 1: اقرأ الرسمة وافهم اتجاه الأسهم",
        explainAr: "• **سهم من نقطة جوا المربع للدائرة (`R -> P`)** = المورد **محجوز (`Held`)** للعملية.\n• **سهم من الدائرة للمربع (`P -> R`)** = العملية **بتطلب (`Requests`)** نسخة من المورد.\n• بص على العمليات التلاتة `X, Y, Z`: مين فيهم **مفيش ولا سهم طلب طالع منها**؟",
        activeNodes: [],
        doneNodes: [],
        deadNodes: [],
        removedEdges: [],
        highlightEdges: [],
        cycleEdges: [],
        statusBadge: "افحص الأسهم الخارجة من الدوائر"
      },
      {
        title: "الخطوة 2: اكتشاف العملية الحرة Z (0 طلبات خارجة!)",
        explainAr: "العملية **`Z`** ماسكة نسخة من `R2` ونسخة من `R3` ونسخة من `R4`، و **مش طالبة أي حاجة خالص**! إذن `Z` تقدر تكمل شغلها وتخلص فوراً.",
        activeNodes: ["Z"],
        doneNodes: [],
        deadNodes: [],
        removedEdges: [],
        highlightEdges: ["r2_z", "r3_z", "r4_z"],
        cycleEdges: [],
        statusBadge: "Z شغالة وتقدر تخلص فوراً"
      },
      {
        title: "الخطوة 3: إنهاء Z وتحرير مواردها (R2 و R3 و R4)",
        explainAr: "لما `Z` تخلص بنمسح كل أسهمها! دلوقتي `R2` فضي وبقى فيه نسخة حرة، و `R3` بقى فيه نسخة تانية حرة! شوف مين كان مستني `R2` و `R3`؟ العملية **`Y`**!",
        activeNodes: ["Y"],
        doneNodes: ["Z"],
        deadNodes: [],
        removedEdges: ["r2_z", "r3_z", "r4_z"],
        highlightEdges: ["y_r2", "y_r3"],
        cycleEdges: [],
        statusBadge: "تم تحرير R2 ونسخة من R3 ← الدور على Y"
      },
      {
        title: "الخطوة 4: إنهاء Y وتحرير R1",
        explainAr: "العملية **`Y`** تاخد `R2` ونسخة `R3` اللي فضيوا، تخلص شغلها وتفك **`R1`** اللي كانت ماسكاه! دلوقتي `R1` بقى فاضي لمين؟ للعملية **`X`**!",
        activeNodes: ["X"],
        doneNodes: ["Z", "Y"],
        deadNodes: [],
        removedEdges: ["r2_z", "r3_z", "r4_z", "y_r2", "y_r3", "r1_y"],
        highlightEdges: ["x_r1"],
        cycleEdges: [],
        statusBadge: "تم تحرير R1 ← الدور على X"
      },
      {
        title: "الخطوة 5: إنهاء X — النتيجة النهائية: لا يوجد Deadlock!",
        explainAr: "العملية **`X`** تاخد `R1` وتخلص وتفك `R3`. كل العمليات (`Z -> Y -> X`) خلصت بالكامل!\n**الإجابة في الامتحان**: `Deadlock? No | Deadlocked Processes: -`.",
        activeNodes: [],
        doneNodes: ["Z", "Y", "X"],
        deadNodes: [],
        removedEdges: ["r2_z", "r3_z", "r4_z", "y_r2", "y_r3", "r1_y", "x_r1", "r3_x"],
        highlightEdges: [],
        cycleEdges: [],
        statusBadge: "Deadlock? No (تسلسل الإنهاء: Z → Y → X)",
        tone: "ok"
      }
    ]
  },

  /* =========================================================================
   * 2. RAG (b) — Final Jan 2023 Q3A(b) / Sheet 7 Second Q2(a) [Cycle X <-> Y -> Deadlock]
   * ========================================================================= */
  {
    id: "rag-fin23-b",
    category: "rag",
    examBadge: "Final Jan 2023 • Q3A (b)",
    sheetBadge: "Sheet 7 • Second Q2 (a)",
    title: "رسمة RAG (b) — اكتشاف الحلقة المقفولة بين X و Y",
    questionIds: ["fin23-q3a-b"],
    summaryAr: "رسمة فيها 4 عمليات (`X, Y, Z, W`) وموردين بنسخة واحدة (`R1, R2`). نشوف إزاي `W` بتخلص بينما `X` و `Y` قافلين على بعض في دايرة مقفولة!",
    kind: "rag",
    viewBox: "0 0 560 300",
    nodes: [
      { id: "R1", type: "res", instances: 1, x: 245, y: 60 },
      { id: "Z",  type: "proc", x: 405, y: 60 },
      { id: "X",  type: "proc", x: 145, y: 155 },
      { id: "Y",  type: "proc", x: 345, y: 155 },
      { id: "R2", type: "res", instances: 1, x: 245, y: 245 },
      { id: "W",  type: "proc", x: 445, y: 245 }
    ],
    edges: [
      { id: "r1_y", from: "R1", to: "Y", kind: "alloc", dot: 0 },
      { id: "x_r1", from: "X",  to: "R1", kind: "req" },
      { id: "z_r1", from: "Z",  to: "R1", kind: "req" },
      { id: "r2_x", from: "R2", to: "X", kind: "alloc", dot: 0 },
      { id: "y_r2", from: "Y",  to: "R2", kind: "req" }
    ],
    steps: [
      {
        title: "الخطوة 1: افحص العمليات وموارد النسخة الواحدة",
        explainAr: "عندنا `R1` (نسخة واحدة) و `R2` (نسخة واحدة).\n• `W` منعزلة مش ماسكة ولا طالبة حاجة.\n• `Z` مش ماسكة حاجة بس طالبة `R1`.\n• `X` ماسكة `R2` وطالبة `R1`.\n• `Y` ماسكة `R1` وطالبة `R2`.",
        activeNodes: [],
        doneNodes: [],
        deadNodes: [],
        removedEdges: [],
        highlightEdges: [],
        cycleEdges: [],
        statusBadge: "الحالة الابتدائية للرسمة"
      },
      {
        title: "الخطوة 2: اختزال العملية الحرة W",
        explainAr: "العملية **`W`** معليهاش أي طلبات فتخلص عادي جداً ومش داخلة في أي مشكلة. طب هل فيه أي عملية تانية ماعندهاش طلب معلق؟ لأ! `X` و `Y` و `Z` كلهم مستنيين.",
        activeNodes: ["W"],
        doneNodes: ["W"],
        deadNodes: [],
        removedEdges: [],
        highlightEdges: [],
        cycleEdges: [],
        statusBadge: "W خلصت — الباقي كله واقف"
      },
      {
        title: "الخطوة 3: تتبع الحلقة المقفولة (Cycle = Deadlock!)",
        explainAr: "امشي ورا الأسهم الحمرا:\n**`X -> R1 -> Y -> R2 -> X`**!\nبما إن `R1` و `R2` كل واحد **نسخة واحدة بس**، فالدايرة دي مستحيل تتفك ← **`Deadlock = Yes`** والعمليتين اللي قافلين الحلقة هما **`X, Y`** (وطبقاً لنموذج حل `Sheet 7 Q2` بنكتب `X, Y`، مع ملاحظة إن `Z` كمان هتفضل واقفة مستنية `R1`).",
        activeNodes: [],
        doneNodes: ["W"],
        deadNodes: ["X", "Y"],
        removedEdges: [],
        highlightEdges: ["z_r1"],
        cycleEdges: ["x_r1", "r1_y", "y_r2", "r2_x"],
        statusBadge: "Deadlock? Yes | العمليات في الحلقة: X, Y",
        tone: "bad"
      }
    ]
  },

  /* =========================================================================
   * 3. RAG (c) — Final Jan 2023 Q3A(c) [Cycle Y <-> Z with R3 & R4]
   * ========================================================================= */
  {
    id: "rag-fin23-c",
    category: "rag",
    examBadge: "Final Jan 2023 • Q3A (c)",
    sheetBadge: "4 Single-Instance Resources",
    title: "رسمة RAG (c) — إزاي تصطاد الحلقة وسط أسهم كتير؟",
    questionIds: ["fin23-q3a-c"],
    summaryAr: "4 عمليات (`X, Y, W, Z`) و 4 موارد كل واحد نسخة واحدة (`R1..R4`). اتعلم إزاي تفصل العمليات اللي جوا الحلقة نفسها (`Y, Z`) عن العمليات اللي مستنية من بره (`X, W`).",
    kind: "rag",
    viewBox: "0 0 560 315",
    nodes: [
      { id: "X",  type: "proc", x: 145, y: 60 },
      { id: "R1", type: "res", instances: 1, x: 280, y: 60 },
      { id: "Y",  type: "proc", x: 415, y: 60 },
      { id: "R2", type: "res", instances: 1, x: 145, y: 165 },
      { id: "R3", type: "res", instances: 1, x: 280, y: 165 },
      { id: "R4", type: "res", instances: 1, x: 415, y: 165 },
      { id: "W",  type: "proc", x: 195, y: 265 },
      { id: "Z",  type: "proc", x: 375, y: 265 }
    ],
    edges: [
      { id: "x_r1", from: "X",  to: "R1", kind: "req" },
      { id: "r1_y", from: "R1", to: "Y",  kind: "alloc", dot: 0 },
      { id: "r2_x", from: "R2", to: "X",  kind: "alloc", dot: 0 },
      { id: "w_r2", from: "W",  to: "R2", kind: "req" },
      { id: "w_r3", from: "W",  to: "R3", kind: "req" },
      { id: "y_r3", from: "Y",  to: "R3", kind: "req" },
      { id: "r3_z", from: "R3", to: "Z",  kind: "alloc", dot: 0 },
      { id: "z_r4", from: "Z",  to: "R4", kind: "req" },
      { id: "r4_y", from: "R4", to: "Y",  kind: "alloc", dot: 0 }
    ],
    steps: [
      {
        title: "الخطوة 1: شوف هل فيه أي عملية من غير سهم طلب خارج؟",
        explainAr: "• `W` طالبة `R2` و `R3`.\n• `X` طالبة `R1`.\n• `Y` طالبة `R3`.\n• `Z` طالبة `R4`.\nمفيش ولا عملية حرة! وكل الموارد نسخة واحدة ← يبقى **لازم فيه Cycle (Deadlock)**!",
        activeNodes: [],
        doneNodes: [],
        deadNodes: [],
        removedEdges: [],
        highlightEdges: [],
        cycleEdges: [],
        statusBadge: "كل العمليات عليها سهم طلب خارج!"
      },
      {
        title: "الخطوة 2: امشي ورا أي سهم لحد ما تقفل دايرة!",
        explainAr: "ابدأ من `W` مثلاً: `W -> R2 -> X -> R1 -> Y -> R3 -> Z -> R4 -> Y`!\nلاحظ إن المسار قفل على نفسه عند **`Y`**! يعني الحلقة المقفولة هي:\n**`Y -> R3 -> Z -> R4 -> Y`**!",
        activeNodes: ["Y", "Z"],
        doneNodes: [],
        deadNodes: ["Y", "Z"],
        removedEdges: [],
        highlightEdges: [],
        cycleEdges: ["y_r3", "r3_z", "z_r4", "r4_y"],
        statusBadge: "الحلقة المقفولة: Y → R3 → Z → R4 → Y",
        tone: "bad"
      },
      {
        title: "الخطوة 3: مصير X و W والإجابة الكاملة",
        explainAr: "• العمليتين الأساسيتين جوا حلقة الديدلوك هما **`Y, Z`**.\n• وكمان `X` مستنية `R1` اللي مع `Y`، و `W` مستنية `R2` و `R3`، فهيفضلوا متعطلين هما كمان بسبب الحلقة.\n**الإجابة النموذجية**: `Deadlock? Yes | Deadlocked Proc's: Y, Z (and X, W blocked waiting on the cycle)`.",
        activeNodes: [],
        doneNodes: [],
        deadNodes: ["Y", "Z"],
        removedEdges: [],
        highlightEdges: ["x_r1", "r1_y", "w_r2", "r2_x", "w_r3"],
        cycleEdges: ["y_r3", "r3_z", "z_r4", "r4_y"],
        statusBadge: "Deadlock? Yes | الحلقة الأساسية: Y, Z",
        tone: "bad"
      }
    ]
  },

  /* =========================================================================
   * 4. Code -> RAG Hold-Wait Cycle + Fix — Final Jan 2025 Q3A.1 & Q3A.2 / Sheet 7 Second Q3
   * ========================================================================= */
  {
    id: "rag-fin25-code",
    category: "rag",
    examBadge: "Final Jan 2025 • Q3A.1 & Q3A.2",
    sheetBadge: "Sheet 7 • Second Q3",
    title: "تحويل كود get() لرسمة RAG وفك الـ Deadlock بترتيب الموارد",
    questionIds: ["fin25-q3a-1", "fin25-q3a-2"],
    summaryAr: "إزاي تحول سطور `P0: get(A); get(B); get(C);` و `P1: get(D); get(E); get(B);` و `P2: get(C); get(F); get(D);` لرسمة RAG وتستنتج سلسلة `[resource]->[process]` وبعدين تكسرها بتعديل عملية واحدة بس!",
    kind: "rag",
    viewBox: "0 0 580 315",
    nodes: [
      { id: "A",  type: "res", instances: 1, x: 75,  y: 65 },
      { id: "B",  type: "res", instances: 1, x: 205, y: 65 },
      { id: "C",  type: "res", instances: 1, x: 375, y: 65 },
      { id: "F",  type: "res", instances: 1, x: 505, y: 65 },
      { id: "P0", type: "proc", x: 165, y: 170 },
      { id: "P2", type: "proc", x: 415, y: 170 },
      { id: "P1", type: "proc", x: 290, y: 265 },
      { id: "D",  type: "res", instances: 1, x: 415, y: 265 },
      { id: "E",  type: "res", instances: 1, x: 165, y: 265 }
    ],
    edges: [
      { id: "a_p0", from: "A",  to: "P0", kind: "alloc", dot: 0 },
      { id: "b_p0", from: "B",  to: "P0", kind: "alloc", dot: 0 },
      { id: "c_p2", from: "C",  to: "P2", kind: "alloc", dot: 0 },
      { id: "f_p2", from: "F",  to: "P2", kind: "alloc", dot: 0 },
      { id: "d_p1", from: "D",  to: "P1", kind: "alloc", dot: 0 },
      { id: "e_p1", from: "E",  to: "P1", kind: "alloc", dot: 0 },
      { id: "p0_c", from: "P0", to: "C",  kind: "req" },
      { id: "p2_d", from: "P2", to: "D",  kind: "req" },
      { id: "p1_b", from: "P1", to: "B",  kind: "req" }
    ],
    steps: [
      {
        title: "الخطوة 1: خلّي كل عملية تنفذ أول أمرين get() بس",
        explainAr: "• `P0` نفذت `get(A); get(B);` ← فبقى السهم من `A -> P0` ومن `B -> P0`.\n• `P1` نفذت `get(D); get(E);` ← السهم من `D -> P1` ومن `E -> P1`.\n• `P2` نفذت `get(C); get(F);` ← السهم من `C -> P2` ومن `F -> P2`.",
        activeNodes: ["P0", "P1", "P2"],
        doneNodes: [],
        deadNodes: [],
        removedEdges: ["p0_c", "p2_d", "p1_b"],
        highlightEdges: ["b_p0", "c_p2", "d_p1"],
        cycleEdges: [],
        statusBadge: "كل عملية حجزت أول موردين ليها"
      },
      {
        title: "الخطوة 2 (Q3A.1): كل عملية تطلب تالت get() ← الحلقة قفلت!",
        explainAr: "• `P0` تطلب `get(C)` (`P0 -> C`) بس `C` مع `P2`!\n• `P2` تطلب `get(D)` (`P2 -> D`) بس `D` مع `P1`!\n• `P1` تطلب `get(B)` (`P1 -> B`) بس `B` مع `P0`!\n**سلسلة Q3A.1 المطلوبة نصاً**:\n`B -> P0 -> C -> P2 -> D -> P1 -> B`",
        activeNodes: [],
        doneNodes: [],
        deadNodes: ["P0", "P1", "P2"],
        removedEdges: [],
        highlightEdges: [],
        cycleEdges: ["b_p0", "p0_c", "c_p2", "p2_d", "d_p1", "p1_b"],
        statusBadge: "B → P0 → C → P2 → D → P1 → B (Deadlock!)",
        tone: "bad"
      },
      {
        title: "الخطوة 3: نطبق الترتيب الخطي A < B < C < D < E < F",
        explainAr: "نفحص ترتيب الموارد المشتركة (`B, C, D`) جوا كل عملية:\n• `P0`: تطلب `B` ثم `C` (**تصاعدي سليم ✓**).\n• `P2`: تطلب `C` ثم `D` (**تصاعدي سليم ✓**).\n• **`P1`**: تطلب `D` الأول وبعدين ترجع لـ `B` (**عكس الترتيب ✕** ← هي سبب الحلقة!).",
        activeNodes: ["P1"],
        doneNodes: [],
        deadNodes: [],
        removedEdges: ["a_p0", "f_p2", "e_p1"],
        highlightEdges: ["d_p1", "p1_b"],
        cycleEdges: ["b_p0", "p0_c", "c_p2", "p2_d", "d_p1", "p1_b"],
        statusBadge: "P1 هي الوحيدة اللي كسرت الترتيب (D قبل B)",
        tone: "warn"
      },
      {
        title: "الخطوة 4 (Q3A.2): تعديل P1 إلى get(B); get(D); get(E);",
        explainAr: "لما نعدّل **`P1`** عشان تطلب **`get(B); get(D); get(E);`**:\nلو `P0` ماسكة `B`، يبقى `P1` هتقف عند أول سطر **قبل ما تمسك `D`!**\nوبكده `D` فاضي لـ **`P2`** تخلص وتفك `C` لـ **`P0`**، وبعدها `P0` تفك `B` لـ **`P1`** ← الكل يخلص ومستحيل تحصل حلقة **Circular Wait**!",
        activeNodes: ["P2", "P0", "P1"],
        doneNodes: ["P2", "P0", "P1"],
        deadNodes: [],
        removedEdges: ["d_p1", "e_p1", "p1_b"],
        highlightEdges: ["c_p2", "p2_d", "b_p0", "p0_c"],
        cycleEdges: [],
        statusBadge: "تعديل P1 إلى: get(B); get(D); get(E); ← مستحيل يحصل Deadlock!",
        tone: "ok"
      }
    ]
  },

  /* =========================================================================
   * 5. Banker's Matrix (Single Resource + Request Test) — Final Feb 2022 Q3A.1-3 / Sheet 7 Third Q4
   * ========================================================================= */
  {
    id: "mat-fin22-banker",
    category: "matrix",
    examBadge: "Final Feb 2022 • Q3A.1, Q3A.2, Q3A.3",
    sheetBadge: "Sheet 7 • Third Q4",
    title: "مصفوفات Banker's Algorithm + فحص طلب P4 (Feb 2022 Q3A)",
    questionIds: ["fin22-q3a-1", "fin22-q3a-2", "fin22-q3a-3"],
    summaryAr: "نظام فيه `9 instances` من مورد واحد و 4 عمليات `P1..P4`. هنشوف خطوة بخطوة إزاي نحسب `Available` و `Need = Claim - Alloc`، ونجيب الـ `Safe Sequence`، ونشوف إيه اللي يحصل لو ادينا المورد المتاح لـ `P4`!",
    kind: "matrix",
    mode: "Banker's Avoidance",
    resNames: ["R"],
    totalVec: [9],
    procs: ["P1", "P2", "P3", "P4"],
    secondColTitle: "Max / Claim (C)",
    thirdColTitle: "Need (C - A)",
    steps: [
      {
        title: "الخطوة 1 (Q3A.1): حساب Available ومصفوفة Need",
        explainAr: "• نجمع عمود الـ `Allocation`: `1 + 2 + 2 + 3 = 8`.\n• نحسب **`Available = Total - Sum(Alloc) = 9 - 8 = 1`**.\n• نحسب عمود **`Need = Claim - Alloc`** لكل عملية: `P1: 2-1=1`، `P2: 6-2=4`، `P3: 9-2=7`، `P4: 5-3=2`.",
        alloc: [[1], [2], [2], [3]],
        maxOrInfo: [[2], [6], [9], [5]],
        needOrReq: [[1], [4], [7], [2]],
        prevWork: null,
        work: [1],
        finish: [false, false, false, false],
        activeRow: -1,
        seq: [],
        statusBadge: "Available = 1 | جاهزين لفحص الأمان"
      },
      {
        title: "الخطوة 2 (Q3A.2): تشغيل P1 لأن Need(1) <= Work(1)",
        explainAr: "ندور في الجدول على عملية لم تنتهِ وتكون `Need <= Work (1)`:\n• **`P1`** محتاجة `1 <= 1` فقط! تشتغل وتخلص وترجّع الـ `Alloc` بتاعها (`1`) على `Work` ← **`Work = 1 + 1 = 2`**.",
        alloc: [[1], [2], [2], [3]],
        maxOrInfo: [[2], [6], [9], [5]],
        needOrReq: [[1], [4], [7], [2]],
        prevWork: [1],
        work: [2],
        finish: [true, false, false, false],
        activeRow: 0,
        seq: ["P1"],
        statusBadge: "P1 خلصت ← Work: 1 → 2"
      },
      {
        title: "الخطوة 3: تشغيل P4 لأن Need(2) <= Work(2)",
        explainAr: "مع `Work = 2`: `P2` محتاجة 4 (متنفعش)، `P3` محتاجة 7 (متنفعش)، لكن **`P4`** محتاجة **`2 <= 2`**!\nتشتغل `P4` وتخلص وترجّع الـ `Alloc` بتاعها (`3`) ← **`Work = 2 + 3 = 5`**.",
        alloc: [[1], [2], [2], [3]],
        maxOrInfo: [[2], [6], [9], [5]],
        needOrReq: [[1], [4], [7], [2]],
        prevWork: [2],
        work: [5],
        finish: [true, false, false, true],
        activeRow: 3,
        seq: ["P1", "P4"],
        statusBadge: "P4 خلصت ← Work: 2 → 5"
      },
      {
        title: "الخطوة 4: تشغيل P2 لأن Need(4) <= Work(5)",
        explainAr: "مع `Work = 5`: **`P2`** محتاجة `4 <= 5` ← تشتغل وتخلص وترجّع `Alloc = 2` ← **`Work = 5 + 2 = 7`**.",
        alloc: [[1], [2], [2], [3]],
        maxOrInfo: [[2], [6], [9], [5]],
        needOrReq: [[1], [4], [7], [2]],
        prevWork: [5],
        work: [7],
        finish: [true, true, false, true],
        activeRow: 1,
        seq: ["P1", "P4", "P2"],
        statusBadge: "P2 خلصت ← Work: 5 → 7"
      },
      {
        title: "الخطوة 5: تشغيل P3 ← Safe State والـ Work == Total (9)!",
        explainAr: "مع `Work = 7`: **`P3`** محتاجة `7 <= 7` ← تخلص وترجّع `Alloc = 2` فيصبح **`Work = 9 == Total`**!\n**إجابة Q3A.2**: `Yes, Safe State! Safe Sequence: P1 -> P4 -> P2 -> P3`.",
        alloc: [[1], [2], [2], [3]],
        maxOrInfo: [[2], [6], [9], [5]],
        needOrReq: [[1], [4], [7], [2]],
        prevWork: [7],
        work: [9],
        finish: [true, true, true, true],
        activeRow: 2,
        seq: ["P1", "P4", "P2", "P3"],
        statusBadge: "Safe Sequence: P1 → P4 → P2 → P3 (Work = 9 = Total)",
        tone: "ok"
      },
      {
        title: "الخطوة 6 (Q3A.3): ماذا لو أعطينا الـ 1 المتاح في البداية لـ P4؟",
        explainAr: "نرجع للحالة الأصلية (`Avail = 1`) ونديه لـ `P4`:\n• يصبح `Alloc(P4) = 3 + 1 = 4`، و `Need(P4) = 5 - 4 = 1`.\n• لكن **`Available (Work)` أصبح = `0`**!\n• بص لعمود `Need`: `[1, 4, 7, 1]` — **ولا عملية `Need <= 0`**! كلهم واقفين!\n**إجابة Q3A.3**: `No, UNSAFE state!` (ويرفض Banker's الطلب ويعمل `Block` لـ `P4`).",
        alloc: [[1], [2], [2], [4]],
        maxOrInfo: [[2], [6], [9], [5]],
        needOrReq: [[1], [4], [7], [1]],
        prevWork: [1],
        work: [0],
        finish: [false, false, false, false],
        activeRow: 3,
        blockedRows: [0, 1, 2, 3],
        seq: [],
        statusBadge: "Work = 0 بينما أقل Need = 1 ← UNSAFE State!",
        tone: "bad"
      }
    ]
  },

  /* =========================================================================
   * 6. Banker's Matrix — Final Jan 2024 Q3A.3 / Sheet 7 First Q5 (+ Jan 2023 Q1B.4 Denied State)
   * ========================================================================= */
  {
    id: "mat-fin24-tapes",
    category: "matrix",
    examBadge: "Final Jan 2024 • Q3A.3 + Jan 2023 • Q1B.4",
    sheetBadge: "Sheet 7 • First Q5",
    title: "مصفوفة Banker's لـ 12 Tape Drives + حالة الرفض (Blocked)",
    questionIds: ["fin24-q3a-3", "fin23-q1b-4"],
    summaryAr: "12 شريط مغناطيسي (`Total = 12`) و 3 عمليات `P0, P1, P2`. شوف إزاي نطلع الـ `Safe Sequence` الوحيد الصح من الاختيارات، وإيه مصير العملية لما `Banker's` يرفض طلبها (`Jan 2023 Q1B.4`).",
    kind: "matrix",
    mode: "Banker's Avoidance",
    resNames: ["Tapes"],
    totalVec: [12],
    procs: ["P0", "P1", "P2"],
    secondColTitle: "Max Needs",
    thirdColTitle: "Need (Max - Alloc)",
    steps: [
      {
        title: "الخطوة 1: احسب Available و Need",
        explainAr: "• مجموع المحجوز `Alloc = 5 + 2 + 2 = 9`.\n• المتاح حالياً **`Available = 12 - 9 = 3`**.\n• المتبقي `Need`: لـ `P0 = 10 - 5 = 5`، ولـ `P1 = 4 - 2 = 2`، ولـ `P2 = 9 - 2 = 7`.",
        alloc: [[5], [2], [2]],
        maxOrInfo: [[10], [4], [9]],
        needOrReq: [[5], [2], [7]],
        prevWork: null,
        work: [3],
        finish: [false, false, false],
        activeRow: -1,
        seq: [],
        statusBadge: "Available (Work) = 3"
      },
      {
        title: "الخطوة 2: الوحيدة اللي تنفع تبدأ هي P1!",
        explainAr: "مع `Work = 3`: لا `P0` (محتاجة 5) ولا `P2` (محتاجة 7) يقدروا يبدأوا! الوحيدة هي **`P1`** لأن `Need(2) <= 3`.\nتخلص `P1` وترجّع الـ `2` اللي معاها ← **`Work = 3 + 2 = 5`**.",
        alloc: [[5], [2], [2]],
        maxOrInfo: [[10], [4], [9]],
        needOrReq: [[5], [2], [7]],
        prevWork: [3],
        work: [5],
        finish: [false, true, false],
        activeRow: 1,
        seq: ["P1"],
        statusBadge: "لازم التسلسل يبدأ بـ P1 ← Work: 3 → 5"
      },
      {
        title: "الخطوة 3 (Jan 2024 Q3A.3): P0 تشتغل ثم P2 ← <P1, P0, P2>",
        explainAr: "• مع `Work = 5`: **`P0`** محتاجة `5 <= 5` بالظبط! تخلص وترجع `Alloc = 5` فيصبح `Work = 10`.\n• مع `Work = 10`: **`P2`** محتاجة `7 <= 10` ← تخلص وترجع `2` فيصبح **`Work = 12 == Total`**!\n**الإجابة**: **`d. P1, P0, P2`**.",
        alloc: [[5], [2], [2]],
        maxOrInfo: [[10], [4], [9]],
        needOrReq: [[5], [2], [7]],
        prevWork: [5],
        work: [12],
        finish: [true, true, true],
        activeRow: 0,
        seq: ["P1", "P0", "P2"],
        statusBadge: "Safe Sequence: P1 → P0 → P2 (Work = 12)",
        tone: "ok"
      },
      {
        title: "الخطوة 4 (Jan 2023 Q1B.4): لو P2 طلبت 2 شريط من البداية؟",
        explainAr: "لو في البداية (`Avail = 3`)، العملية `P2` طلبت `2`: مؤقتاً يصبح `Avail = 1` و `Need = [5, 2, 5]`.\nمفيش ولا عملية `Need <= 1` (**Unsafe!**). يعمل إيه الـ `Banker's`؟ **يرفض الطلب ويعمل للعملية `BLOCK`** (مش `Exit` أبداً!) لحد ما غيرها يخلص.\n**إجابة Jan 2023 Q1B.4**: **`(d) Blocked`**.",
        alloc: [[5], [2], [4]],
        maxOrInfo: [[10], [4], [9]],
        needOrReq: [[5], [2], [5]],
        prevWork: [3],
        work: [1],
        finish: [false, false, false],
        activeRow: 2,
        blockedRows: [0, 1, 2],
        seq: [],
        statusBadge: "طلب مرفوض (Unsafe) ⇒ العملية تتحول إلى Blocked",
        tone: "bad"
      }
    ]
  },

  /* =========================================================================
   * 7. Multi-Resource 4-Column Banker's Matrix — Sheet 7 Third Q2 (A, B, C, D)
   * ========================================================================= */
  {
    id: "mat-sheet7-4res",
    category: "matrix",
    examBadge: "Multi-Resource Matrix (A, B, C, D)",
    sheetBadge: "Sheet 7 • Third Q2",
    title: "مصفوفة Banker's متعددة الموارد (5 عمليات × 4 موارد A, B, C, D)",
    questionIds: [],
    summaryAr: "التدريب الكامل على جمع وطرح المصفوفات لما يكون عندك 4 أعمدة موارد (`A=10, B=5, C=7, D=10`) مع قاعدة المقارنة: **لازم كل أرقام الصف في `Need` تكون `<=` كل أرقام `Work` في نفس الوقت!**",
    kind: "matrix",
    mode: "Banker's Multi-Resource",
    resNames: ["A", "B", "C", "D"],
    totalVec: [10, 5, 7, 10],
    procs: ["P0", "P1", "P2", "P3", "P4"],
    secondColTitle: "Max Claim",
    thirdColTitle: "Need (Max - Alloc)",
    steps: [
      {
        title: "الخطوة 1: اطرح Max - Allocation عنصر بعنصر لبناء مصفوفة Need",
        explainAr: "• المتاح المعطى: **`Work = [3, 3, 2, 3]`**.\n• نقارن كل صف في `Need` مع `[3, 3, 2, 3]`:\n  - `P0: [7,4,3,7]` (أكبر)\n  - `P1: [1,4,2,1]` (**خلي بالك!** عمود `B=4 > 3` فمتنفعش دلوقتي!)\n  - `P2: [6,0,0,6]` (أكبر)\n  - **`P3: [0,1,1,0] <= [3,3,2,3]`** (كل الـ 4 خانات أصغر أو يساوي!).",
        alloc: [[0,1,0,0], [2,0,0,2], [3,0,2,3], [2,1,1,2], [0,0,2,0]],
        maxOrInfo: [[7,5,3,7], [3,4,2,3], [9,0,2,9], [2,2,2,2], [4,5,3,4]],
        needOrReq: [[7,4,3,7], [1,4,2,1], [6,0,0,6], [0,1,1,0], [4,5,1,4]],
        prevWork: null,
        work: [3, 3, 2, 3],
        finish: [false, false, false, false, false],
        activeRow: 3,
        seq: [],
        statusBadge: "الوحيدة المؤهلة في البداية هي P3"
      },
      {
        title: "الخطوة 2: إنهاء P3 ← Work: [3,3,2,3] → [5,4,3,5]",
        explainAr: "نجمع `[3,3,2,3] + Alloc(P3)[2,1,1,2]` = **`Work = [5, 4, 3, 5]`**!\nدلوقتي `B` بقت `4`، فـ **`P1 [1, 4, 2, 1]`** بقت `<= [5, 4, 3, 5]`!",
        alloc: [[0,1,0,0], [2,0,0,2], [3,0,2,3], [2,1,1,2], [0,0,2,0]],
        maxOrInfo: [[7,5,3,7], [3,4,2,3], [9,0,2,9], [2,2,2,2], [4,5,3,4]],
        needOrReq: [[7,4,3,7], [1,4,2,1], [6,0,0,6], [0,1,1,0], [4,5,1,4]],
        prevWork: [3, 3, 2, 3],
        work: [5, 4, 3, 5],
        finish: [false, false, false, true, false],
        activeRow: 1,
        seq: ["P3"],
        statusBadge: "P3 خلصت ← الدور على P1"
      },
      {
        title: "الخطوة 3: إنهاء P1 ← Work: [5,4,3,5] → [7,4,3,7]",
        explainAr: "نجمع `[5,4,3,5] + Alloc(P1)[2,0,0,2]` = **`Work = [7, 4, 3, 7]`**.\nدلوقتي `P0 [7,4,3,7]` و `P2 [6,0,0,6]` الاتنين ينفعوا! السؤال قال اختار الأصغر رقماً ← نختار **`P0`**.",
        alloc: [[0,1,0,0], [2,0,0,2], [3,0,2,3], [2,1,1,2], [0,0,2,0]],
        maxOrInfo: [[7,5,3,7], [3,4,2,3], [9,0,2,9], [2,2,2,2], [4,5,3,4]],
        needOrReq: [[7,4,3,7], [1,4,2,1], [6,0,0,6], [0,1,1,0], [4,5,1,4]],
        prevWork: [5, 4, 3, 5],
        work: [7, 4, 3, 7],
        finish: [false, true, false, true, false],
        activeRow: 0,
        seq: ["P3", "P1"],
        statusBadge: "P1 خلصت ← نختار P0 (الأصغر رقماً)"
      },
      {
        title: "الخطوة 4: إنهاء P0 ← Work: [7,4,3,7] → [7,5,3,7]",
        explainAr: "نجمع `[7,4,3,7] + Alloc(P0)[0,1,0,0]` = **`Work = [7, 5, 3, 7]`**.\nدلوقتي `P2 [6,0,0,6]` و `P4 [4,5,1,4]` الاتنين ينفعوا ← نختار الأصغر **`P2`**.",
        alloc: [[0,1,0,0], [2,0,0,2], [3,0,2,3], [2,1,1,2], [0,0,2,0]],
        maxOrInfo: [[7,5,3,7], [3,4,2,3], [9,0,2,9], [2,2,2,2], [4,5,3,4]],
        needOrReq: [[7,4,3,7], [1,4,2,1], [6,0,0,6], [0,1,1,0], [4,5,1,4]],
        prevWork: [7, 4, 3, 7],
        work: [7, 5, 3, 7],
        finish: [true, true, false, true, false],
        activeRow: 2,
        seq: ["P3", "P1", "P0"],
        statusBadge: "P0 خلصت ← نختار P2"
      },
      {
        title: "الخطوة 5: إنهاء P2 ← Work: [7,5,3,7] → [10,5,5,10]",
        explainAr: "نجمع `[7,5,3,7] + Alloc(P2)[3,0,2,3]` = **`Work = [10, 5, 5, 10]`**.\nمفاضلش غير **`P4`** وطلبها `[4,5,1,4] <= [10,5,5,10]`!",
        alloc: [[0,1,0,0], [2,0,0,2], [3,0,2,3], [2,1,1,2], [0,0,2,0]],
        maxOrInfo: [[7,5,3,7], [3,4,2,3], [9,0,2,9], [2,2,2,2], [4,5,3,4]],
        needOrReq: [[7,4,3,7], [1,4,2,1], [6,0,0,6], [0,1,1,0], [4,5,1,4]],
        prevWork: [7, 5, 3, 7],
        work: [10, 5, 5, 10],
        finish: [true, true, true, true, false],
        activeRow: 4,
        seq: ["P3", "P1", "P0", "P2"],
        statusBadge: "P2 خلصت ← الدور الأخير على P4"
      },
      {
        title: "الخطوة 6: إنهاء P4 — التشييك الذهبي Work == Total [10, 5, 7, 10]!",
        explainAr: "نجمع `[10,5,5,10] + Alloc(P4)[0,0,2,0]` = **`Work = [10, 5, 7, 10] == Total`**!\nأول ما `Work` النهائي يطابق `Total` اعرف إن جمعك صح 100%!",
        alloc: [[0,1,0,0], [2,0,0,2], [3,0,2,3], [2,1,1,2], [0,0,2,0]],
        maxOrInfo: [[7,5,3,7], [3,4,2,3], [9,0,2,9], [2,2,2,2], [4,5,3,4]],
        needOrReq: [[7,4,3,7], [1,4,2,1], [6,0,0,6], [0,1,1,0], [4,5,1,4]],
        prevWork: [10, 5, 5, 10],
        work: [10, 5, 7, 10],
        finish: [true, true, true, true, true],
        activeRow: 4,
        seq: ["P3", "P1", "P0", "P2", "P4"],
        statusBadge: "SAFE STATE: P3 → P1 → P0 → P2 → P4",
        tone: "ok"
      }
    ]
  },

  /* =========================================================================
   * 8. Deadlock Detection Matrix — Sheet 7 Fourth Q1 (The Alloc == [0,0] Rule!)
   * ========================================================================= */
  {
    id: "mat-sheet7-detection",
    category: "matrix",
    examBadge: "Deadlock Detection Matrix",
    sheetBadge: "Sheet 7 • Fourth Q1",
    title: "مصفوفة Deadlock Detection — قاعدة العمليات اللي مش ماسكة موارد (Alloc = 0)",
    questionIds: [],
    summaryAr: "إزاي تحل مسألة `Detection` (معطى `Allocation` و `Request` فقط بدون `Max`)؟ شوف ليه `C` و `D` **مش في ديدلوك** برغم إن طلباتهم أكبر من المتاح!",
    kind: "matrix",
    mode: "Deadlock Detection",
    resNames: ["R1", "R2"],
    totalVec: [4, 5],
    procs: ["A", "B", "C", "D"],
    secondColTitle: "Status Rule",
    thirdColTitle: "Current Request",
    steps: [
      {
        title: "الخطوة 1: القاعدة الذهبية — علّم أي عملية Alloc == [0, 0] بـ Finish = true فوراً!",
        explainAr: "بص على `C` و `D`: الـ `Allocation` بتاعهم **`[0, 0]`** (مش ماسكين أي مورد معطلين بيه حد!).\nفي خوارزمية `Detection`، بنعلم `Finish[C] = true` و `Finish[D] = true` من البداية، وسبب عدم تورطهم هو: **`Not holding any resource`**!",
        alloc: [[2,1], [1,2], [0,0], [0,0]],
        maxOrInfo: [["Holding"], ["Holding"], ["0 Held → No"], ["0 Held → No"]],
        needOrReq: [[3,1], [1,2], [2,3], [4,2]],
        prevWork: null,
        work: [1, 2],
        finish: [false, false, true, true],
        activeRow: 2,
        seq: ["C (0 held)", "D (0 held)"],
        statusBadge: "C و D غير متورطين لأن Alloc = [0, 0]"
      },
      {
        title: "الخطوة 2: فحص العمليات اللي ماسكة موارد (A و B) مع Work = [1, 2]",
        explainAr: "• العملية `A` طالبة `[3, 1]` ← أكبر من `Work [1, 2]` (متقدرش).\n• العملية **`B`** طالبة **`[1, 2] <= Work [1, 2]`** ← تشتغل وتخلص وتفك مواردها `[1, 2]` فيصبح **`Work = [1+1, 2+2] = [2, 4]`**!",
        alloc: [[2,1], [1,2], [0,0], [0,0]],
        maxOrInfo: [["Holding"], ["Finished!"], ["0 Held"], ["0 Held"]],
        needOrReq: [[3,1], [1,2], [2,3], [4,2]],
        prevWork: [1, 2],
        work: [2, 4],
        finish: [false, true, true, true],
        activeRow: 1,
        seq: ["C (0 held)", "D (0 held)", "B"],
        statusBadge: "B خلصت ← Work: [1,2] → [2,4]"
      },
      {
        title: "الخطوة 3: فحص A مرة أخيرة ← A هي الوحيدة المتورطة!",
        explainAr: "مع `Work = [2, 4]`: العملية **`A`** لسه طالبة **`[3, 1]`** (محتاجة `3` من `R1` والمتاح `2` بس!).\nإذن النتيجة النهائية في الجدول:\n• **`A` → Deadlocked = Yes** (`Cannot take its request and finish`)\n• **`B` → No** (`Can take its request and finish`)\n• **`C, D` → No** (`Not holding any resource`).",
        alloc: [[2,1], [1,2], [0,0], [0,0]],
        maxOrInfo: [["DEADLOCKED"], ["Finished"], ["0 Held"], ["0 Held"]],
        needOrReq: [[3,1], [1,2], [2,3], [4,2]],
        prevWork: [2, 4],
        work: [2, 4],
        finish: [false, true, true, true],
        activeRow: 0,
        blockedRows: [0],
        seq: ["C (0 held)", "D (0 held)", "B"],
        statusBadge: "A فقط Deadlocked = Yes | B, C, D = No",
        tone: "bad"
      }
    ]
  },

  /* =========================================================================
   * 9. Dining Philosophers Circular Table — Final Jan 2026 Q3A.1b & L09 S71
   * ========================================================================= */
  {
    id: "scene-dining-2026",
    category: "prevention",
    examBadge: "Final Jan 2026 • Q3A.1b",
    sheetBadge: "L09 Slide 71 (room = 4)",
    title: "محاكي ترابيزة الفلاسفة (5 شوكات × 4 فلاسفة = كسر Circular Wait)",
    questionIds: ["fin26-q3a-1b"],
    summaryAr: "شوف بعينك على الترابيزة الدائرية ليه لو قعد الـ 5 فلاسفة كلهم بيحصل `Deadlock`، وليه لما نقعد **4 فلاسفة بس (`room = 4`)** اللي بيتكسر هو **`Circular Wait`** (مش `Hold & Wait`!).",
    kind: "scene",
    steps: [
      {
        title: "الخطوة 1: 5 فلاسفة مع 5 شوكات = Deadlock دائري!",
        sceneType: "philosophers-5",
        explainAr: "لما الـ **5 فلاسفة** يقعدوا في نفس اللحظة، كل واحد بيمسك الشوكة اللي على شماله (`F0..F4` كلهم اتاخدوا!). ييجي كل واحد يمد إيده لليمين ميلاقيش شوكة ← **حلقة دائرية مقفولة من 5 فلاسفة (`Circular Wait`)**!",
        statusBadge: "5 فلاسفة × 5 شوكات ← كل واحد ماسك 1 ومستني 1 (Deadlock!)",
        tone: "bad"
      },
      {
        title: "الخطوة 2 (Jan 2026 Q3A.1b): اقعد 4 فلاسفة بس (room = 4)",
        sceneType: "philosophers-4",
        explainAr: "منعنا الخامس (`P4`) يقعد! بص للرسمة:\n• الشوكة مبيمسكهاش غير واحد (**Mutual Exclusion شغال**).\n• `P0, P1, P2` لسه ماسكين شوكة ومستنيين التانية (**Hold & Wait شغال!**).\n• مفيش سحب شوكة بالقوة (**Non-preemption شغال**).\n• لكن لأن الكرسي الخامس فاضي، الشوكة **`F4` فضلت حرة**، فـ **`P3` لقى شوكتين (`F3` و `F4`)** فهياكل! إذن الشرط المكسور هو **`d. Circular wait`**!",
        statusBadge: "1.b → Circular wait (الدائرة مفتوحة عند الكرسي الخامس!)",
        tone: "ok"
      },
      {
        title: "الخطوة 3: P3 يخلص ويفك الترابيزة كلها بالتتابع!",
        sceneType: "philosophers-cascade",
        explainAr: "أول ما **`P3`** يخلص أكل ويسيب `F3` و `F4`:\n• **`P2`** ياخد `F3` وياكل ويخلص ويسيب `F2, F3`.\n• **`P1`** ياخد `F2` وياكل ويخلص، وبعدين **`P0`** ياكل ويخلص!\n**الخلاصة**: `room = N - 1` بيكسر **`Circular Wait`** ومستحيل يحصل `Deadlock`.",
        statusBadge: "تسلسل الأكل: P3 → P2 → P1 → P0 (No Deadlock!)",
        tone: "ok"
      }
    ]
  },

  /* =========================================================================
   * 10. Max-n Tape Slots & Prevention Cards — Jan 2024 Q3A.1–2 & Jan 2026 Q3A.1 (a, c, d)
   * ========================================================================= */
  {
    id: "scene-prev-maxn",
    category: "prevention",
    examBadge: "Final Jan 2026 • Q3A.1 (a,c,d) + Jan 2024 • Q3A.1–2",
    sheetBadge: "L09 S38–40 & Sheet 7",
    title: "محاكي قانون Max-n (7 Tape Drives) + كروت كسر الشروط (Disk & RAM)",
    questionIds: ["fin24-q3a-2", "fin26-q3a-1a", "fin26-q3a-1c", "fin26-q3a-1d", "fin24-q3a-1"],
    summaryAr: "شوف بالرسم ليه مع **7 شرائط (`R = 7`) وكل عملية عايزة 3 (`k = 3`)** أقصى عدد آمن هو **3 عمليات**، والفرق بين كسر **`Hold & Wait`** (حجز كل الديسك مرة واحدة) وكسر **`Non-preemption`** (تفريغ الرام / suspend على الديسك).",
    kind: "scene",
    steps: [
      {
        title: "الخطوة 1 (Jan 2024 Q3A.2): 7 شرائط مع n = 3 عمليات (آمن 100%!)",
        sceneType: "tapes-7-n3",
        explainAr: "وزّع على كل عملية أسوأ حالة قبل ما تخلص (`k - 1 = 2` شريط):\n• `P1` معاها `2`، `P2` معاها `2`، `P3` معاها `2` (المجموع `6`).\n• **الشريط السابع فاضي (ذهبي)!** أي عملية تاخده وتكمل `3` وتخلص وتفك الباقي.\nالقانون: **`n_max = floor((R - 1) / (k - 1)) = (7 - 1) / (3 - 1) = 3`**.",
        statusBadge: "n = 3: 2+2+2 = 6 ويفضل 1 حر ⇒ Deadlock-Free!",
        tone: "ok"
      },
      {
        title: "الخطوة 2: لو زودناها لـ n = 4 عمليات (Deadlock!)",
        sceneType: "tapes-7-n4",
        explainAr: "مع **`n = 4`**: يتوزعوا `2 + 2 + 2 + 1 = 7` ومفيش **ولا شريط حر (`0` free)**!\nكل عملية محتاجة شريط أو اتنين زيادة ومحدش هيخلص ← **`Deadlock`**! عشان كده الإجابة هي **`c. 3`** (مش `4`).",
        statusBadge: "n = 4: 2+2+2+1 = 7 (0 حر) ⇒ Deadlock!",
        tone: "bad"
      },
      {
        title: "الخطوة 3 (Jan 2026 Q3A.1a & Jan 2024 Q3A.1): حجز كل الموارد مرة واحدة",
        sceneType: "prev-disk-all",
        explainAr: "• **Jan 2026 Q3A.1a**: العملية متتحملش إلا لو **كل** مساحة الديسك اللي محتاجاها متاحة مرة واحدة.\n• **Jan 2024 Q3A.1**: نفس المبدأ بصياغات متعددة (`d. All of the choices`).\nالنتيجة: مستحيل عملية تمسك مورد وتستنى غيره ← كسر شرط **`b. Hold & Wait`**!",
        statusBadge: "1.a → b. Hold & Wait | Jan 2024 3A.1 → d. All of the choices",
        tone: "ok"
      },
      {
        title: "الخطوة 4 (Jan 2026 Q3A.1c & Q3A.1d): طريقتين لكسر Non-preemption",
        sceneType: "prev-ram-preempt",
        explainAr: "طبقاً لـ **`L09 Slide 39`** فيه طريقتين لكسر **`No Preemption`**:\n• **`1.c` (Opt 2 — Process Releases)**: لو مفيش مكان يكفي باقي الحجز في الرام، العملية تفك اللي حجزته (`undo/free`) وترجع تطلبه من الأول.\n• **`1.d` (Opt 1 — OS Preempts)**: لو الرام خلصت، الكيرنل يعمل `suspend` لعملية على الديسك وياخد الرام بتاعتها بالقوة.\nالاتنين إجابتهم **`c. Non preemption`**!",
        statusBadge: "1.c → Non-preemption (Opt2) | 1.d → Non-preemption (Opt1)",
        tone: "ok"
      }
    ]
  }
];
