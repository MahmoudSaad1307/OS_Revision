window.OS_DATA = window.OS_DATA || {};

window.OS_DATA.concurrencyGuide = {
  titleAr: "Concurrency, Semaphores & Deadlocks — Master Guide",
  subtitleAr: "ملخص مركز ومختصر لكل أفكار وأنماط Sheet 6 و Sheet 7 والفاينالات الستة (2022–2026) بالـ English terms زي ما هتكتب في الامتحان مع شرح عربي خفيف.",

  stats: [
    { label: "Exam Weight", value: "19–22 Marks", tone: "accent" },
    { label: "Semaphore Coding", value: "6 / 6 Finals", tone: "ok" },
    { label: "Core Patterns", value: "10 Patterns", tone: "default" },
    { label: "Sheets + Finals", value: "Sheet 6 & 7 + 6 Finals", tone: "ok" }
  ],

  /* 1. Quick Decision Rules */
  mentalModel: [
    {
      title: "1. Semaphore Selection Rules (Which one to use?)",
      tag: "Quick Rules",
      pointsAr: [
        "**<bdi>Protection (Mutual Exclusion)</bdi>** → `Semaphore mutex = 1` around the <bdi>Critical Section</bdi> only (`wait(mutex)` → CS → `signal(mutex)`). Use **separate mutexes** (`mutex_A`, `mutex_B`, `mutex_Q`) for independent resources to maximize concurrency.",
        "**<bdi>Capacity / Resource Pool</bdi>** → `Semaphore cap = K` (e.g., `Capacity = 20`, `court = 3`, `room = N - 1`). Enter with `wait(cap)`, leave with `signal(cap)`.",
        "**<bdi>Synchronization (Order: A before B)</bdi>** → `Semaphore sync = 0` (always init to `0`!). Producer/A calls `signal(sync)`; Consumer/B calls `wait(sync)`.",
        "**<bdi>Fairness (FIFO 1-to-1 Wakeup)</bdi>** → `FIFO Queue` + array `Semaphore done[1..N] = {0}`. Client waits on `wait(done[ID])`; worker signals `signal(done[ID])`.",
        "**<bdi>Check & Go (No Waiting Area)</bdi>** → **Do NOT block on a semaphore!** Use `int freeCnt = K` protected by `mutex = 1` + local `bool enter = false` inside `if (freeCnt >= need)`."
      ]
    },
    {
      title: "2. Exam Blueprint (How the 19–22 Marks Appear)",
      tag: "Exam Map",
      pointsAr: [
        "**<bdi>Part 1 — Lock & Semaphore Traces (2–5m)</bdi>**: `S_final = S_init - waits + signals`, `MAX / MIN` loop prints with <bdi>Spinlocks</bdi>, reversed `release/acquire`, or shared-variable <bdi>Interleaving</bdi> values.",
        "**<bdi>Part 2 — Deadlocks (6m)</bdi>**: <bdi>Deadlock Prevention</bdi> (which condition is broken), `n(k-1) + 1 <= R` formula, <bdi>RAG</bdi> cycle + `get()` reordering, or <bdi>Banker's / Detection</bdi> matrices.",
        "**<bdi>Part 3 — Semaphore Pseudocode (12–14m in EVERY Final)</bdi>**: Rewrite code for **<bdi>Protection + Synchronization + Fairness</bdi>** and specify **<bdi>Initial Values</bdi>**."
      ]
    }
  ],

  /* 2. Concise 10-Pattern Catalog */
  patterns: [
    {
      id: "pat-1",
      category: "semaphores",
      badge: "Pattern 1 • Basics & Bugs",
      title: "Semaphore Value Math, Negative Count & Reversed Lock Bug",
      seenIn: ["Sheet 6 MCQ 4, 8, 13", "Summer 2025 Q1.1", "Jan 2026 Q3A.2"],
      whenToSpotAr: "Given initial value + `#waits` / `#signals`, negative semaphore value `-k`, or a process calling `release(lck)` / `signal(mutex)` **before** the <bdi>Critical Section</bdi>.",
      ideaAr: "• **Value formula**: `wait` = `-1`, `signal` = `+1`.\n• **Negative value (`S = -k`)**: valid! `k` = **number of blocked processes waiting in `S.queue`**.\n• **Reversed `release` / `acquire`**: unlocks prematurely → **breaks <bdi>Mutual Exclusion</bdi>** (`several processes may execute in CS at the same time`).",
      templateCode: `S_final = S_init - (#completed_waits) + (#completed_signals)
// Ex (Summer 2025 Q1.1): 7 - 20 + 15 = 2

// Reversed Lock Bug (Sheet 6 Q13 & Jan 2026 Q3A.2):
release(lck);        // opens lock while others may enter!
  critical_section;  // -> several processes in CS simultaneously
acquire(lck);`,
      trapAr: "In <bdi>Jan 2026 Q3A.2 [Choose ALL]</bdi>, do **not** pick `all processes will be deadlocked` — the buggy process itself enters and finishes; only **<bdi>b (several processes in CS simultaneously)</bdi>** holds."
    },
    {
      id: "pat-2",
      category: "concurrency",
      badge: "Pattern 2 • Race Condition",
      title: "Shared-Variable Interleaving (4 Schedules) & Loop Bounds",
      seenIn: ["Sheet 6 Second Q1–Q3", "Sheet 6 Third Q1", "Summer 2025 Q1.4 & Q4A"],
      whenToSpotAr: "Two processes update one shared variable (`M = M*2` and `M = M+1`) without locks, or `k` processes run `for(1..N) tally++`.",
      ideaAr: "• **Single Read/Write per process** → check **4 schedules**: `P1→P2`, `P2→P1`, both read initial then `P1` writes last, both read initial then `P2` writes last.\n• **With `T = 0` (`P1` ends with `signal(T)`, `P2` starts with `wait(T)`)** → forces `P1 → P2` (**1 value only**).\n• **Loop `for(1..50) tally++` across 2+ processes** → `Upper = 50 * k`, **`Lower = 2`** (stale register overwrites 49 increments!).",
      templateCode: `// Ex (Summer 2025 Q4A): M = 10; P1: M = M*2; P2: M = M+1
// 1) P1 -> P2: 10 -> 20 -> 21     3) Both read 10, P1 last: 20
// 2) P2 -> P1: 10 -> 11 -> 22     4) Both read 10, P2 last: 11
// Answer: 4 values {11, 20, 21, 22}

// Ex (Sheet 6 Second Q2): 2 procs x 50 iterations of tally++ (init 0)
// Answer: Lower bound = 2, Upper bound = 100`,
      trapAr: "Don't forget the 2 **<bdi>Lost Update</bdi>** cases (both read the initial value), and never say `Lower bound = 50` in `tally++` — it is always **`2`**!"
    },
    {
      id: "pat-3",
      category: "concurrency",
      badge: "Pattern 3 • Lock & Loop Traces",
      title: "Spinlock / Semaphore MAX & MIN Prints + 2-Process Software Locks",
      seenIn: ["Sheet 6 MCQ 9–11", "Sheet 6 Third Q2", "Jan 2023 Q1A.3", "Jan 2025 Q1B"],
      whenToSpotAr: "Processes in `while(true)` / `goto` printing `'A'`, `'B'`, `'C'` with locks `U, V`, or boolean flags `w1, w2` / `S1, S2`.",
      ideaAr: "• **MAX prints**: find the lock/semaphore that **nobody ever signals/releases** — its user runs `initial_tokens` times then blocks forever.\n• **MIN prints**: let the \"thief\" process (the one that acquires `V` without releasing it) grab `V` first → victim prints **`0` times**!\n• **Software flags**: `w1=true; while(w2);` → Mutex OK, **Deadlock possible**. `while(S1==S2)` / `while(S1!=S2)` → **Strict Alternation**.",
      templateCode: `// Jan 2025 Q1B: Spinlocks U = FREE, V = BUSY
// P1: acquire(U); print 'A'; release(V); goto L1;  // U never released -> MAX 'A' = 1
// P2: acquire(V); print 'B'; release(V); goto L2;  // net change on V = 0
// P3: acquire(V); print 'C'; goto L3;              // steals V! -> MIN 'B' = 0 (P3 wins V first)`,
      trapAr: "Check whether helper processes run **once** (no loop, like `Sheet 6 MCQ 9` → prints `'0'` **3 times**) or inside `while(true)`, and check which lock name is inside `release(...)`!"
    },
    {
      id: "pat-4",
      category: "semaphores",
      badge: "Pattern 4 • Precedence & Fork-Join",
      title: "Precedence Graphs (DAG) & Parallel MergeSort",
      seenIn: ["Sheet 6 Third Q8 & Q9", "Jan 2023 Q3B", "Jan 2024 Q3B"],
      whenToSpotAr: "Task dependency graph (`test1 -> {test2, test3} -> test4`) or splitting an array into parallel halves then merging.",
      ideaAr: "• All ordering semaphores start at **`0`**.\n• Node with **2 outgoing edges** → calls `signal()` **twice** when done. Node with **2 incoming edges** → calls `wait()` **twice** before starting.\n• Shared counter (`numOfSuccess++`) → wrap **only the increment** in `mutex = 1`, and keep `signal(done)` **outside `if`**.",
      templateCode: `// Precedence DAG (Jan 2024 Q3B): test1 -> {test2, test3} -> test4
Semaphores: mutex = 1, t1_done = 0, t23_done = 0, all_done = 0;

void T1() {
  if (test1()) { wait(mutex); numOfSuccess++; signal(mutex); }
  signal(t1_done); signal(t1_done); // OUTSIDE if! Wakes T2 & T3
}
void T2() { wait(t1_done); if (test2()) { wait(mutex); numOfSuccess++; signal(mutex); } signal(t23_done); }
void T3() { wait(t1_done); if (test3()) { wait(mutex); numOfSuccess++; signal(mutex); } signal(t23_done); }
void T4() { wait(t23_done); wait(t23_done); if (test4()) { ... } signal(all_done); }`,
      trapAr: "1) Putting `signal()` inside `if(ok)` freezes downstream threads if `ok == false`! 2) Putting `wait(mutex)` inside a **recursive** function (`MergeSort` / `RecurseMax`) causes instant **Self-Deadlock**!"
    },
    {
      id: "pat-5",
      category: "semaphores",
      badge: "Pattern 5 • #1 Final Exam Blueprint",
      title: "Producer / Worker Queue + Fairness Array (12–14 Marks)",
      seenIn: ["Sheet 6 Q4, Q6, Q10", "Feb 2022 Q3B", "Jan 2025 Q3B", "Jan 2026 Q3B"],
      whenToSpotAr: "Clients/tasks push `[ID, data]` into a shared `Queue`, `K` workers dequeue and process them, and the prompt asks for **<bdi>Protection + Synchronization + Fairness</bdi>**.",
      ideaAr: "Memorize these **3 building blocks**:\n1) **Queue Protection**: `mutex_Q = 1` around `enqueue` / `dequeue` only.\n2) **Worker Wakeup**: `task_ready = 0`; producer signals after enqueue; worker calls **`wait(task_ready)` BEFORE `wait(mutex_Q)`**.\n3) **Fairness**: `done[1..N] = {0}`; requester `ID` blocks on `wait(done[ID])` and worker calls `signal(done[ID])` when finished.",
      templateCode: `Global Semaphores:
  capacity = MAX_CAP, mutex_Q = 1, task_ready = 0, done[1..N] = {0};

void Client(int ID) {
  wait(capacity);                  // if office/RAM capacity exists
  wait(mutex_Q);
  Q.enqueue([ID, req]);
  signal(mutex_Q);
  signal(task_ready);

  wait(done[ID]);                  // FAIRNESS: wait for MY result
  signal(capacity);
}

void Worker() {
  while (true) {
    wait(task_ready);              // MUST come BEFORE wait(mutex_Q)!
    wait(mutex_Q);
    [ID, req] = Q.dequeue();
    signal(mutex_Q);

    // Execute work (use separate mutex_A / mutex_B if updating shared counters;
    // NO mutex if working on disjoint subarray A[beg..end] like Jan 2026 Q3B!)
    signal(done[ID]);
  }
}`,
      trapAr: "1) Writing `wait(mutex_Q)` before `wait(task_ready)` in `Worker()` = **Deadlock** when queue is empty! 2) Using a single `done = 0` instead of `done[1..N]` loses the **Fairness** marks!"
    },
    {
      id: "pat-6",
      category: "semaphores",
      badge: "Pattern 6 • Multi-Resource & Check-and-Go",
      title: "Claiming K Resources Together + Check & Go (No Waiting Area)",
      seenIn: ["Sheet 6 Q3 (Tennis), Q5 (Barber), Q7 (Shop)", "Summer 2025 Q4B (Playing Area)"],
      whenToSpotAr: "Each client needs **2+ employees/resources at once** and/or **leaves immediately if full (`no waiting area`)**.",
      ideaAr: "• Do **not** use `wait(emp)` twice if there is no waiting area (causes hold-and-wait & blocks instead of leaving).\n• Use `int freeEmp = 6` protected by `mutex = 1`: check `if (freeEmp >= 2)` → `freeEmp -= 2; entered = true;` atomically inside the mutex!",
      templateCode: `// Summer 2025 Q4B: 6 employees, 2 per kid, no waiting area
Global Var: freeEmp = 6;   Semaphores: mutex = 1, emp_req = 0, emp_done = 0;

void Kid() {
  bool entered = false;
  wait(mutex);
  if (freeEmp >= 2) { freeEmp -= 2; entered = true; }
  signal(mutex);

  if (entered) {
    signal(emp_req); signal(emp_req); // wake 2 employees
    wait(emp_done);  wait(emp_done);
    wait(mutex); freeEmp += 2; signal(mutex);
  }
}`,
      trapAr: "Always keep **both** the `if (freeEmp >= 2)` check and `freeEmp -= 2` inside the **same `mutex`** critical section."
    },
    {
      id: "pat-7",
      category: "deadlocks",
      badge: "Pattern 7 • Deadlock Prevention",
      title: "Which of the 4 Deadlock Conditions Is Broken?",
      seenIn: ["Sheet 7 MCQ 15–19 & Second Q1", "Jan 2024 Q3A.1", "Jan 2025 Q3A.2", "Jan 2026 Q3A.1"],
      whenToSpotAr: "Given an OS policy/action and asked which condition (`Mutual Exclusion`, `Hold & Wait`, `Non-preemption`, `Circular wait`) it breaks.",
      ideaAr: "Exact course mapping (<bdi>L09 Slides 38–40 & 71</bdi> + <bdi>Sheet 7</bdi>):\n• **<bdi>Hold & Wait</bdi>**: request/allocate **all** resources at once before execution (or hold none when requesting).\n• **<bdi>Non-preemption</bdi>**: (Opt 1) OS **suspends/swaps out** process to disk when out of RAM; (Opt 2) if request fails, **free/undo allocated resources** and retry later.\n• **<bdi>Circular wait</bdi>**: (1) **Linear resource ordering** (`R1 < R2 < ...`), or (2) limit concurrent competitors to **`N - 1`** (e.g., **4 philosophers** on 5 forks `room = 4`).",
      templateCode: `"Load process ONLY if ALL disk space is available"        ==> Hold & Wait     (Jan 2026 3A.1a)
"5 forks, allow ONLY 4 philosophers at the table"         ==> Circular wait   (Jan 2026 3A.1b)
"No RAM left during alloc -> FREE allocated & reacquire"  ==> Non-preemption  (Jan 2026 3A.1c / Sheet 7)
"Kernel out-of-memory -> SUSPEND process on disk"         ==> Non-preemption  (Jan 2026 3A.1d)
"Reorder P1 get(D);get(E);get(B) -> get(B);get(D);get(E)" ==> Circular wait   (Jan 2025 3A.2)`,
      trapAr: "In Stallings / <bdi>L09 S39</bdi>, releasing held resources when denied (`undo & reacquire`) breaks **<bdi>Non-preemption</bdi>**, and `4 philosophers / 5 forks` breaks **<bdi>Circular wait</bdi>** (each seated philosopher still holds 1 fork and waits for the 2nd!)."
    },
    {
      id: "pat-8",
      category: "deadlocks",
      badge: "Pattern 8 • Max-n Formula",
      title: "Guaranteed Deadlock-Free Formula: n(k - 1) + 1 <= R",
      seenIn: ["Sheet 7 MCQ 2, MCQ 12, Fifth Q1", "Jan 2024 Q3A.2"],
      whenToSpotAr: "`R` identical units of a resource, `n` processes, each needing up to `k` units → find max `n` guaranteed deadlock-free.",
      ideaAr: "Worst case without finishing: each of `n` processes holds `k - 1` units. Add **1 extra unit** so at least one finishes: **`n * (k - 1) + 1 <= R`**.",
      templateCode: `n_max = floor( (R - 1) / (k - 1) )

// R = 7 drives, k = 3 (Jan 2024 Q3A.2): floor((7 - 1)/(3 - 1)) = 3 processes
// R = 6 drives, k = 3 (Sheet 7 MCQ 12): floor((6 - 1)/(3 - 1)) = 2 processes
// R = N channels, k = 2 (Sheet 7 Fifth Q1): n_max = N - 1 -> Semaphore Room = N - 1`,
      trapAr: "Never divide `R / k` (`7 / 3 = 2` is wrong!). Always subtract 1 from both: `(R - 1) / (k - 1)`."
    },
    {
      id: "pat-9",
      category: "deadlocks",
      badge: "Pattern 9 • RAG",
      title: "Resource Allocation Graph (RAG) Reduction & Code Cycles",
      seenIn: ["Sheet 7 Second Q2 & Q3", "Jan 2023 Q3A", "Jan 2025 Q3A"],
      whenToSpotAr: "Graph of processes & multi/single-instance resources, or `get(A); get(B);` code asking for `[resource]->[process]->...`.",
      ideaAr: "• **Arrow direction**: `Resource -> Process` = **Held by**; `Process -> Resource` = **Requested by**.\n• **Single instance per resource**: `Cycle` ⇔ **Deadlock**.\n• **Multi-instance resources**: `Cycle` is necessary **but NOT sufficient** — reduce the graph by finishing any process with `0` unmet outgoing requests (`Jan 2023 Q3A(a)` has no deadlock!).",
      templateCode: `// Jan 2025 Q3A.1 (P0: A,B->C | P2: C,F->D | P1: D,E->B):
B -> P0 -> C -> P2 -> D -> P1 -> B
// Fix in 1 process (Jan 2025 Q3A.2): change P1 to get(B); get(D); get(E);`,
      trapAr: "Don't reverse arrows (`P0 -> B` means `P0` **requests** `B`, NOT holds `B`!)."
    },
    {
      id: "pat-10",
      category: "deadlocks",
      badge: "Pattern 10 • Banker's vs Detection",
      title: "Banker's Avoidance (Max/Claim) vs Deadlock Detection (Request)",
      seenIn: ["Sheet 7 Third & Fourth", "Feb 2022 Q3A", "Jan 2023 Q1B.4", "Jan 2024 Q3A.3"],
      whenToSpotAr: "Matrices with `Max / Claim` → **Banker's Algorithm**. Matrices with current `Request` (no Max) → **Deadlock Detection**.",
      ideaAr: "• **Banker's**: `Need = Max - Alloc`. Find `Need[i] <= Work`, then **`Work += Alloc[i]`**. Final `Work` **must equal `Total`**. If a request leads to an `Unsafe` state → deny and **<bdi>BLOCK</bdi>** the process (`State = Blocked`, NOT `Exit`).\n• **Detection**: first mark every process with **`Alloc[i] == [0..0]`** as **NOT deadlocked (`Not holding any resource`)**! Then finish `Request[i] <= Work` (`Work += Alloc[i]`). Remaining unmarked = **Deadlocked**.",
      templateCode: `// Banker's Step:
Need[i] = Max[i] - Alloc[i];
if (Need[i] <= Work) { Work += Alloc[i]; Finish[i] = true; } // Final Work == Total!

// Detection Step (Sheet 7 Fourth Q1):
if (Alloc[i] == 0) Finish[i] = true; // NEVER deadlocked even if Request > Work!
while (exists !Finish[i] && Request[i] <= Work) { Work += Alloc[i]; Finish[i] = true; }`,
      trapAr: "1) Add `Alloc[i]` to `Work`, never `Need` or `Max`. 2) Denied Banker's request → **`Blocked`**. 3) In Detection, `Alloc = [0, 0]` is **never deadlocked** (`Sheet 7 Fourth Q1`)."
    }
  ],

  /* 3. Concise Comparison of All 6 Final Coding Problems */
  examCodingArchive: [
    {
      exam: "Final Jan 2026 • Q3B (13m)",
      questionId: "fin26-q3b",
      title: "Recursive Array Max + 4 FindMax Worker Threads",
      patternUsed: "Pattern 5 (Worker Queue + Fairness) + Pattern 4 (No Mutex in Recursion)",
      problemSummaryAr: "1 `RecurseMax` thread splits array to `sizeThreshold` and enqueues `[ID, beg, end]` into `subarrQ`; 4 `FindMax()` threads dequeue, place max in `A[beg]`, and wake that subarray's `ID`.",
      whyThisSolutionAr: [
        "**Protection**: `mutex_Q = 1` around `subarrQ` only (**no mutex** on `A[beg..end]` since subarrays are disjoint).",
        "**Sync & Fairness**: `subarr_ready = 0` for workers, `subarr_done[1..2*N] = {0}` per subarray `ID`, and `all_done = 0` before `Print` in `main`."
      ],
      keySemaphores: "mutex_Q = 1 | subarr_ready = 0 | subarr_done[1..2*N] = {0} | all_done = 0"
    },
    {
      exam: "Final Summer 2025 • Q4B (6m)",
      questionId: "sum25-q4b",
      title: "Kids Playing Area (6 Employees, 2 per Kid, No Waiting Area)",
      patternUsed: "Pattern 6 (Check & Go + Atomic 2-Resource Claim)",
      problemSummaryAr: "50 kids, 6 employees; each kid needs 2 employees (watch + photo) and only enters if 2 are free (`no waiting area`, no fairness needed).",
      whyThisSolutionAr: [
        "**Protection & Admission**: `freeEmp = 6` checked inside `mutex = 1` (`if (freeEmp >= 2) { freeEmp -= 2; entered = true; }`).",
        "**Sync**: `signal(emp_req)` ×2 on entry, `wait(emp_done)` ×2 before releasing `freeEmp += 2`."
      ],
      keySemaphores: "mutex = 1 | emp_req = 0 | emp_done = 0  (+ int freeEmp = 6)"
    },
    {
      exam: "Final Jan 2025 • Q3B (12m)",
      questionId: "fin25-q3b",
      title: "Airplane Reservation Office (100 Customers, 3 Clerks, Trips A & B, Cap 20)",
      patternUsed: "Pattern 5 (Worker Queue + Fairness + Split Mutexes + Capacity)",
      problemSummaryAr: "Max 20 customers inside office; customer picks random trip (1 or 2), enqueues `[ID, trip]` in `InfoQueue`; 3 clerks book `Trip A` (10) or `Trip B` (15) fairly.",
      whyThisSolutionAr: [
        "**Split Protection**: `mutex_rand = 1`, `mutex_Q = 1`, `mutex_A = 1`, `mutex_B = 1` (clerks book Trip A & Trip B in parallel).",
        "**Capacity, Sync & Fairness**: `Capacity = 20`, `cust_ready = 0`, and `cust_done[1..100] = {0}` before reading `Reserved[ID]`."
      ],
      keySemaphores: "Capacity = 20 | mutex_rand = 1 | mutex_Q = 1 | mutex_A = 1 | mutex_B = 1 | cust_ready = 0 | cust_done[1..100] = {0}"
    },
    {
      exam: "Final Jan 2024 • Q3B (12m)",
      questionId: "fin24-q3b",
      title: "4-Tests Precedence DAG + Shared numOfSuccess Counter",
      patternUsed: "Pattern 4 (DAG Sync + Counter Mutex + Signal Outside if)",
      problemSummaryAr: "`test1 -> {test2, test3} -> test4 -> main Print(numOfSuccess)`.",
      whyThisSolutionAr: [
        "**Sync**: `T1` signals `t1_done` twice; `T4` waits on `t23_done` twice; `main` waits on `all_done`.",
        "**Protection**: `mutex = 1` around `numOfSuccess++` only; `signal(...)` placed **outside `if`**."
      ],
      keySemaphores: "mutex = 1 | t1_done = 0 | t23_done = 0 | all_done = 0"
    },
    {
      exam: "Final Jan 2023 • Q3B (12m)",
      questionId: "fin23-q3b",
      title: "Parallel MergeSort (2 MSThread + 1 MergeThread + main)",
      patternUsed: "Pattern 4 (Fork-Join, Zero Mutexes)",
      problemSummaryAr: "2 `MSThread` sort disjoint halves `[1..N/2]` and `[N/2+1..N]`; `MergeThread` merges them; `main` prints `Finished`.",
      whyThisSolutionAr: [
        "**Sync only**: each `MSThread` ends with `signal(sortDone)`; `MergeThread` calls `wait(sortDone)` twice, merges, then `signal(mergeDone)`; `main` calls `wait(mergeDone)`."
      ],
      keySemaphores: "sortDone = 0 | mergeDone = 0"
    },
    {
      exam: "Final Feb 2022 • Q3B (14m)",
      questionId: "fin22-q3b",
      title: "Process Lifecycle (Long-Term Sched + 4 Dispatchers + 4 CPUs + RAM Limit M)",
      patternUsed: "Pattern 5 (Pipeline Queues + Capacity M + Per-CPU Handshake)",
      problemSummaryAr: "`N` jobs in `newQ`, max `M` in RAM; `long_term_sched` moves `newQ -> readyQ`; 4 `dispatcher(id)` feed `CPU(id)` then move to `exitQ` and free RAM.",
      whyThisSolutionAr: [
        "**Split Queue Mutexes**: `mutex_new = 1`, `mutex_ready = 1`, `mutex_exit = 1`.",
        "**Sync & Capacity**: `ram_space = M`, `new_items = N`, `ready_items = 0`, plus `cpu_start[0..3] = {0}` & `cpu_done[0..3] = {0}`."
      ],
      keySemaphores: "ram_space = M | new_items = N | ready_items = 0 | mutex_new/ready/exit = 1 | cpu_start[0..3] = {0} | cpu_done[0..3] = {0}"
    }
  ],

  /* 4. Concise Sheet 6 & Sheet 7 Summary */
  sheetsArchive: [
    {
      sheet: "Sheet 6 — Concurrency & Semaphores (Summary)",
      items: [
        {
          code: "First • 13 MCQs",
          topic: "Core Rules & Classic Traces",
          summaryAr: "• **CS & Mutex (Q1–Q7)**: max 1 process in CS; `mutex` init = `1`; race condition → `data inconsistency`.\n• **Negative Semaphore `-k` (Q8)**: `k` processes blocked in queue.\n• **`P0, P1, P2` Trace (Q9)**: `S0=1, S1=0, S2=0` (`P1, P2` run once) → `P0` prints `'0'` **`Exactly thrice (3)`**.\n• **Flags `w1, w2` (Q10)**: ensures Mutual Exclusion, **does NOT prevent Deadlock**.\n• **Flags `S1, S2` (Q11 / Jan 2023)**: enforces **Strict Alternation**.\n• **Reversed `signal` / `wait` (Q13 / Jan 2026)**: **several processes enter CS simultaneously**."
        },
        {
          code: "Second Q1–Q3 & Third Q1–Q2",
          topic: "Interleaving & Semaphore Traces",
          summaryAr: "• **Second Q1 (`x=2, y=3`)**: serial `P1 -> P2` gives `x = 7, y = 28`.\n• **Second Q2 (`tally++` 50x by 2 procs)**: `Lower = 2`, `Upper = 100`.\n• **Second Q3 (`X=5`, `*2` vs `+1`)**: **4 values** `{6, 10, 11, 12}` → with `T=0` (**Third Q1**): **1 value** (`11`).\n• **Third Q2 (`U=3, V=0`)**: `'C'` printed `3` times, `'D'` printed `3` times, min `'A'` = `0` (if `P3` always grabs `V`)."
        },
        {
          code: "Third Q3–Q8 (Solved Coding)",
          topic: "The 6 Solved Sheet Templates",
          summaryAr: "• **Q3 (Tennis, 3 courts)**: gather 2 (`ready_single`) or 4 (`ready_double`) players first, then `wait(court)`.\n• **Q4 (FCFS Sim)**: `mutex1` (`random`), `mutex2` (`queue`), `ready = 0`, `finished[1..5] = {0}` (**Fairness origin**).\n• **Q5 (Barbershop)**: `ChairsCnt = N` inside `mutex` + `bool Enter` (leaves if full) + `B_Chair = 1`.\n• **Q6 (128MB Dynamic RAM)**: Kernel dequeues job, polls `mem_size >= p_size` inside `mutex3`, signals `finished[num]`; process frees `mem_size += size`.\n• **Q7 (Shop, 4 SalesPersons)**: Customer claims `SalesCnt -= 2` atomically inside `mutex`; `Coord = 4` shared across sales & cashier.\n• **Q8 (DAG `S0..S6`)**: `signal` per outgoing arrow, `wait` per incoming arrow (init `0`)."
        },
        {
          code: "Third Q9–Q12 (Unsolved in PDF — Key Answers)",
          topic: "Precedence, Jurassic Park, Non-Negative Sem & Santa Claus",
          summaryAr: "• **Q9**: `S0` signals 3 times → `{S1, S2, S3}` run in parallel → `S4` waits 3 times.\n• **Q10 (Jurassic Park, `m` passengers, `n` cars + Fairness)**: `passQ` + `mutex_Q = 1` + `pass_ready = 0` + `ride_done[1..m] = {0}` (Pattern 5).\n• **Q11 (Non-negative semaphore)**: **Identical behavior** — queue length replaces negative `s.count`.\n• **Q12 (Santa Claus)**: `reindeerCnt` & `elfCnt` under `mutex = 1`, `elfTex = 1` blocks 4th elf; when woken on `santaSem`, Santa checks **`if (reindeerCnt == 9)` first** (priority over 3 elves)."
        }
      ]
    },
    {
      sheet: "Sheet 7 — Deadlocks (Summary)",
      items: [
        {
          code: "First • 23 MCQs & foo/bar Trace",
          topic: "Key Facts & Lock-Order Deadlock",
          summaryAr: "• **Key MCQs**: Repeated preemption from same victim → **Starvation** (Q3, Q22); resource requests are **System Calls** (Q14); Prevention breaks **at least one** condition (Q15); only safe dynamic change in Banker's is **increasing `Available`** (`iii`, Q23).\n• **`foo` (`wait(S); wait(R)`) vs `bar` (`wait(R); wait(S)`)**: opposite lock order → **Deadlock = Yes** (`foo` holds `S`, `bar` holds `R`) and **Starvation = Yes**."
        },
        {
          code: "Second Q1–Q3",
          topic: "Prevention & RAGs",
          summaryAr: "• **Q1**: release before requesting more → **Non-Preemption**; linear numbering → **Circular Wait**; request all at once → **Hold and Wait**.\n• **Q2 (3 RAGs / Jan 2023 Q3A)**: Fig 1 `Yes (P1, P3)`, Fig 2 `No (-)`, Fig 3 `Yes (P1, P2, P3)`.\n• **Q3 (`get(A..F)` / Jan 2025 Q3A)**: cycle `B -> P0 -> C -> P2 -> D -> P1 -> B`; fix `P1` to `get(B); get(D); get(E);`."
        },
        {
          code: "Third Q1–Q5 & Fourth Q1–Q3",
          topic: "Banker's Avoidance vs Detection",
          summaryAr: "• **Third Q1**: deadlock-causing request = requesting all `Available (2,2,2,4)` while still needing `(3,0,1,0)`.\n• **Third Q2**: `Need = Claim - Alloc`, safe sequence `P3 -> P1 -> P0 -> P2 -> P4`, final `Work == Total (10,5,7,10)`.\n• **Third Q4 (9 units / Feb 2022 Q3A)**: `Avail = 1`, safe (`P1->P4->P2->P3`); giving `1` to `P4` makes `Avail = 0` (**Unsafe**).\n• **Fourth Q1 (Detection)**: `C, D` have `Alloc = [0,0]` → **No (`Not holding any resource`)**; `B` finishes (`Req [1,2] <= [1,2]`); **`A` is Deadlocked (`Yes`)**.\n• **Recovery (Fourth Q3)**: (1) Abort all deadlocked, (2) Rollback to checkpoint, (3) Abort / preempt one-by-one by min cost."
        },
        {
          code: "Fifth Q1–Q4",
          topic: "Channels & Dining Philosophers Variations",
          summaryAr: "• **Q1 (`N` channels, 2 per process)**: wrap `wait(channels)` ×2 inside **`wait(Room)` (`Room = N - 1`)**.\n• **Q2 (`TypeA` priority over `TypeB`, `room = N - 1`)**: `TypeA` counter locks `Bsem = 1` (Readers-Writers priority style) + outer `z = 1` on `TypeB`.\n• **Q3 & Q4 (Lefty + Righty Philosophers)**: having **at least one Lefty and one Righty** breaks symmetry (`Circular Wait`) → **guaranteed deadlock-free**."
        }
      ]
    }
  ],

  /* 5. Short 6-Point Exam Checklist */
  checklistAr: [
    "**Initial Values**: Wrote explicit initial values for every semaphore (`mutex = 1`, `sync = 0`, `cap = K`, `done[1..N] = {0}`)? *(+2 marks)*",
    "**Order in Workers**: Placed `wait(task_ready)` **before** `wait(mutex_Q)`? *(Reversing = Deadlock!)*",
    "**Fairness**: Used `FIFO Queue` + `done[ID]` array instead of a single semaphore?",
    "**Conditionals**: Placed `signal(done)` **outside `if (...)`** so waiting threads never hang?",
    "**Recursion**: Verified **zero** `wait(mutex)` inside recursive functions (`MergeSort`, `RecurseMax`)?",
    "**Prevention Labels**: `All at once` = **Hold & Wait** | `Free & retry` or `Suspend to disk` = **Non-preemption** | `Room = N-1 (4 philosophers)` or `Linear order` = **Circular Wait**."
  ]
};
