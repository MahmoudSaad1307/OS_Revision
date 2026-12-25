window.OS_DATA = window.OS_DATA || {};

(function () {
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // 1. Uni-CPU Scheduling Solver & Generator (FCFS, SPN, SRT, HRRN, RR)
  function solveUniCPU(procs, policy, q) {
    const n = procs.length;
    const state = procs.map(p => ({
      name: p.name,
      arr: p.arr,
      svc: p.svc,
      rem: p.svc,
      finish: 0
    }));
    const gantt = [];
    const steps = [];
    let t = 0;
    let done = 0;

    if (policy === "RR") {
      const queue = [];
      const arrived = new Set();
      let running = null;
      while (done < n) {
        let timedOut = null;
        if (running) {
          if (running.p.rem === 0) {
            running.p.finish = t;
            done++;
            steps.push(`t=${t}: ${running.p.name} finished.`);
            running = null;
          } else if (running.slice === 0) {
            timedOut = running.p;
            running = null;
          }
        }
        state.forEach(p => {
          if (p.arr <= t && !arrived.has(p.name)) {
            arrived.add(p.name);
            queue.push(p);
          }
        });
        if (timedOut) queue.push(timedOut);
        if (done === n) break;
        if (!running && queue.length > 0) {
          const next = queue.shift();
          running = { p: next, slice: q };
          steps.push(`t=${t}: Dispatch ${next.name} (rem=${next.rem})`);
        }
        const label = running ? running.p.name : "IDLE";
        if (gantt.length && gantt[gantt.length - 1].label === label && gantt[gantt.length - 1].end === t) {
          gantt[gantt.length - 1].end = t + 1;
        } else {
          gantt.push({ start: t, end: t + 1, label });
        }
        if (running) {
          running.p.rem--;
          running.slice--;
        }
        t++;
      }
    } else if (policy === "SRT") {
      while (done < n) {
        const ready = state.filter(p => p.arr <= t && p.rem > 0);
        let cur = null;
        if (ready.length > 0) {
          ready.sort((a, b) => a.rem - b.rem || a.arr - b.arr);
          cur = ready[0];
        }
        const label = cur ? cur.name : "IDLE";
        if (!gantt.length || gantt[gantt.length - 1].label !== label || gantt[gantt.length - 1].end !== t) {
          if (cur) steps.push(`t=${t}: Run ${cur.name} (rem=${cur.rem})`);
          gantt.push({ start: t, end: t + 1, label });
        } else {
          gantt[gantt.length - 1].end = t + 1;
        }
        if (cur) {
          cur.rem--;
          if (cur.rem === 0) {
            cur.finish = t + 1;
            done++;
            steps.push(`t=${t + 1}: ${cur.name} finished.`);
          }
        }
        t++;
      }
    } else {
      // Non-preemptive: FCFS, SPN, HRRN
      while (done < n) {
        const ready = state.filter(p => p.arr <= t && p.rem > 0);
        if (ready.length === 0) {
          const nextArr = Math.min(...state.filter(p => p.rem > 0).map(p => p.arr));
          gantt.push({ start: t, end: nextArr, label: "IDLE" });
          t = nextArr;
          continue;
        }
        if (policy === "FCFS") {
          ready.sort((a, b) => a.arr - b.arr);
        } else if (policy === "SPN") {
          ready.sort((a, b) => a.svc - b.svc || a.arr - b.arr);
        } else if (policy === "HRRN") {
          ready.sort((a, b) => {
            const rra = ((t - a.arr) + a.svc) / a.svc;
            const rrb = ((t - b.arr) + b.svc) / b.svc;
            return rrb - rra || a.arr - b.arr;
          });
          const detail = ready.map(p => `${p.name}: RR=(${t - p.arr}+${p.svc})/${p.svc}=${(((t - p.arr) + p.svc) / p.svc).toFixed(2)}`).join(", ");
          steps.push(`t=${t}: ${detail} -> Pick ${ready[0].name}`);
        }
        const cur = ready[0];
        if (policy !== "HRRN") steps.push(`t=${t}: Run ${cur.name} (${t}..${t + cur.svc})`);
        gantt.push({ start: t, end: t + cur.svc, label: cur.name });
        t += cur.svc;
        cur.rem = 0;
        cur.finish = t;
        done++;
      }
    }

    const rows = state.map(p => {
      const tat = p.finish - p.arr;
      const ntat = +(tat / p.svc).toFixed(2);
      const wait = tat - p.svc;
      return { name: p.name, arr: p.arr, svc: p.svc, finish: p.finish, tat, ntat, wait };
    });
    const avgWait = +(rows.reduce((s, r) => s + r.wait, 0) / n).toFixed(2);
    const avgTat = +(rows.reduce((s, r) => s + r.tat, 0) / n).toFixed(2);
    const avgNtat = +(rows.reduce((s, r) => s + r.ntat, 0) / n).toFixed(2);
    return { gantt, rows, avgWait, avgTat, avgNtat, steps };
  }

  // 2. Multi-CPU Scheduling (Dynamic SPN/SRT or Gang Uniform)
  function solveMultiCPU(procs, numCPUs, policy) {
    const state = procs.map(p => ({ ...p, rem: p.svc, finish: 0, runningOn: -1 }));
    const cpus = Array.from({ length: numCPUs }, () => null);
    const timelines = Array.from({ length: numCPUs }, () => []);
    const steps = [];
    let t = 0;
    let done = 0;
    const n = state.length;

    while (done < n) {
      // finish any completed processes at t
      for (let c = 0; c < numCPUs; c++) {
        if (cpus[c] && cpus[c].rem === 0) {
          cpus[c].finish = t;
          cpus[c].runningOn = -1;
          steps.push(`t=${t}: CPU${c + 1} finished ${cpus[c].name}`);
          cpus[c] = null;
          done++;
        }
      }
      if (done === n) break;

      if (policy === "SRT") {
        // Preemptive: assign top numCPUs shortest remaining ready+running processes
        const avail = state.filter(p => p.arr <= t && p.rem > 0);
        avail.sort((a, b) => a.rem - b.rem || a.arr - b.arr);
        const desired = avail.slice(0, numCPUs);
        const desiredSet = new Set(desired.map(p => p.name));
        for (let c = 0; c < numCPUs; c++) {
          if (cpus[c] && !desiredSet.has(cpus[c].name)) {
            steps.push(`t=${t}: Preempt ${cpus[c].name} (rem=${cpus[c].rem}) on CPU${c + 1}`);
            cpus[c].runningOn = -1;
            cpus[c] = null;
          }
        }
        desired.forEach(p => {
          if (p.runningOn === -1) {
            const freeCpu = cpus.findIndex(x => x === null);
            cpus[freeCpu] = p;
            p.runningOn = freeCpu;
            steps.push(`t=${t}: Assign ${p.name} (rem=${p.rem}) -> CPU${freeCpu + 1}`);
          }
        });
      } else {
        // Non-preemptive SPN
        const waiting = state.filter(p => p.arr <= t && p.rem > 0 && p.runningOn === -1);
        waiting.sort((a, b) => a.svc - b.svc || a.arr - b.arr);
        for (let c = 0; c < numCPUs && waiting.length > 0; c++) {
          if (!cpus[c]) {
            const p = waiting.shift();
            cpus[c] = p;
            p.runningOn = c;
            steps.push(`t=${t}: Assign ${p.name} (svc=${p.svc}) -> CPU${c + 1}`);
          }
        }
      }

      for (let c = 0; c < numCPUs; c++) {
        const lbl = cpus[c] ? cpus[c].name : "IDLE";
        const tl = timelines[c];
        if (tl.length && tl[tl.length - 1].label === lbl && tl[tl.length - 1].end === t) {
          tl[tl.length - 1].end = t + 1;
        } else {
          tl.push({ start: t, end: t + 1, label: lbl });
        }
        if (cpus[c]) cpus[c].rem--;
      }
      t++;
    }

    const rows = state.map(p => {
      const tat = p.finish - p.arr;
      const ntat = +(tat / p.svc).toFixed(2);
      return { name: p.name, arr: p.arr, svc: p.svc, finish: p.finish, tat, ntat };
    });
    const avgNtat = +(rows.reduce((s, r) => s + r.ntat, 0) / n).toFixed(2);
    return { timelines, rows, avgNtat, steps };
  }

  // 3. Dynamic Partitioning & Buddy System
  function solveBuddy(requests) {
    const blocks = [{ start: 0, size: 16, proc: null }];
    const steps = [];
    const results = [];

    function nextPow2(x) {
      let p = 1;
      while (p < x) p *= 2;
      return p;
    }

    requests.forEach(req => {
      if (req.type === "alloc") {
        const need = nextPow2(req.size);
        // Find smallest free block >= need
        let bestIdx = -1;
        blocks.forEach((b, i) => {
          if (!b.proc && b.size >= need) {
            if (bestIdx === -1 || b.size < blocks[bestIdx].size) bestIdx = i;
          }
        });
        if (bestIdx === -1) {
          results.push({ req: `Allocate ${req.size} MB (${req.proc})`, granted: "No", start: "NA" });
          steps.push(`Allocate ${req.size} MB (${req.proc}) -> needs ${need} MB: No free block >= ${need} MB.`);
        } else {
          while (blocks[bestIdx].size > need) {
            const half = blocks[bestIdx].size / 2;
            const bStart = blocks[bestIdx].start;
            blocks.splice(bestIdx, 1, { start: bStart, size: half, proc: null }, { start: bStart + half, size: half, proc: null });
          }
          blocks[bestIdx].proc = req.proc;
          results.push({ req: `Allocate ${req.size} MB (${req.proc})`, granted: "Yes", start: `${blocks[bestIdx].start} MB` });
          steps.push(`Allocate ${req.size} MB (${req.proc}) -> needs ${need} MB: Granted at ${blocks[bestIdx].start} MB (size ${need} MB).`);
        }
      } else {
        const idx = blocks.findIndex(b => b.proc === req.proc);
        if (idx !== -1) {
          blocks[idx].proc = null;
          steps.push(`De-allocate ${req.proc} at ${blocks[idx].start} MB (size ${blocks[idx].size} MB).`);
          // coalesce buddies
          let merged = true;
          while (merged) {
            merged = false;
            for (let i = 0; i < blocks.length - 1; i++) {
              const a = blocks[i], b = blocks[i + 1];
              if (!a.proc && !b.proc && a.size === b.size && (a.start % (2 * a.size) === 0)) {
                blocks.splice(i, 2, { start: a.start, size: a.size * 2, proc: null });
                merged = true;
                break;
              }
            }
          }
        }
        results.push({ req: `De-allocate ${req.proc}`, granted: "-", start: "-" });
      }
    });
    return { results, steps, finalBlocks: blocks };
  }

  // 4. Multi-level Paging Calculator
  function solveMultiLevel(pageKB, vmPow, ramPow, pteBytes) {
    const offsetBits = Math.log2(pageKB * 1024);
    const entriesPerPage = (pageKB * 1024) / pteBytes;
    const maxBitsPerLevel = Math.log2(entriesPerPage);
    const vpnBits = vmPow - offsetBits;
    const levels = Math.ceil(vpnBits / maxBitsPerLevel);
    const topBits = vpnBits - (levels - 1) * maxBitsPerLevel;
    const topEntries = Math.pow(2, topBits);
    const topBytes = topEntries * pteBytes;
    const minFrag = pageKB * 1024 - topBytes;
    const frameBits = ramPow - offsetBits;
    return {
      offsetBits,
      entriesPerPage,
      maxBitsPerLevel,
      vpnBits,
      levels,
      topBits,
      topEntries,
      minFrag,
      frameBits,
      steps: [
        `Page Size = ${pageKB} KB = 2^${offsetBits} bytes -> Offset = ${offsetBits} bits`,
        `Max entries/table = ${pageKB * 1024} / ${pteBytes} = ${entriesPerPage} -> Max bits/level = ${maxBitsPerLevel} bits`,
        `VPN bits = ${vmPow} - ${offsetBits} = ${vpnBits} bits`,
        `Min levels = ceil(${vpnBits} / ${maxBitsPerLevel}) = ${levels} levels`,
        `Top-level index = ${topBits} bits -> ${topEntries} entries * ${pteBytes} B = ${topBytes} B`,
        `Min internal fragmentation in top-level PT frame = ${pageKB * 1024} - ${topBytes} = ${minFrag} Bytes`
      ]
    };
  }

  // 5. TLB Trace (LRU TLB of size 2) & EMAT
  function solveTLBTrace(pageSize, pt, refs, tlbCap) {
    const tlb = []; // {page, frame, mod}
    let hits = 0, misses = 0, pf = 0, ramRefs = 0;
    const steps = [];

    refs.forEach((r, idx) => {
      const page = Math.floor(r.va / pageSize);
      const tIdx = tlb.findIndex(e => e.page === page);
      if (tIdx !== -1) {
        hits++;
        const entry = tlb.splice(tIdx, 1)[0];
        if (r.op === "w") entry.mod = 1;
        tlb.push(entry);
        ramRefs += 1;
        steps.push(`#${idx + 1} VA=${r.va}(${r.op}) -> Page ${page}: TLB HIT (Frame ${entry.frame}, M=${entry.mod}). RAM refs +1 = ${ramRefs}`);
      } else {
        misses++;
        const ptEntry = pt[page];
        if (!ptEntry || ptEntry.present === 0) {
          pf++;
          const newFrame = 11 + pf - 1;
          const entry = { page, frame: newFrame, mod: r.op === "w" ? 1 : 0 };
          if (tlb.length >= tlbCap) tlb.shift();
          tlb.push(entry);
          ramRefs += 2;
          steps.push(`#${idx + 1} VA=${r.va}(${r.op}) -> Page ${page}: TLB MISS -> PT Page Fault! Alloc Frame ${newFrame}. RAM refs +2 = ${ramRefs}`);
        } else {
          const entry = { page, frame: ptEntry.frame, mod: r.op === "w" ? 1 : (ptEntry.mod || 0) };
          if (tlb.length >= tlbCap) tlb.shift();
          tlb.push(entry);
          ramRefs += 2;
          steps.push(`#${idx + 1} VA=${r.va}(${r.op}) -> Page ${page}: TLB MISS -> PT HIT (Frame ${entry.frame}). RAM refs +2 = ${ramRefs}`);
        }
      }
    });
    return { hits, misses, pf, ramRefs, finalTlb: tlb, steps };
  }

  // 6. Page Replacement (LRU, FIFO, Clock, OPT)
  function solvePageReplacement(refs, cap, policy, prePaged) {
    const rs = prePaged.map(p => ({ page: p, used: 1, mod: 0 }));
    let ptr = 0;
    let faults = 0, reads = 0, writes = 0;
    const steps = [];

    refs.forEach((r, idx) => {
      const foundIdx = rs.findIndex(x => x.page === r.page);
      if (foundIdx !== -1) {
        if (r.op === "w") rs[foundIdx].mod = 1;
        if (policy === "LRU") {
          const item = rs.splice(foundIdx, 1)[0];
          rs.push(item);
        } else if (policy === "Clock") {
          rs[foundIdx].used = 1;
        }
        steps.push(`#${idx + 1} ${r.page}(${r.op}): HIT -> RS=[${rs.map(x => x.page + (x.mod ? "*" : "")).join(", ")}]`);
      } else {
        faults++;
        reads++;
        if (rs.length < cap) {
          rs.push({ page: r.page, used: 1, mod: r.op === "w" ? 1 : 0 });
          if (policy === "Clock") ptr = rs.length % cap;
          steps.push(`#${idx + 1} ${r.page}(${r.op}): FAULT (free slot) -> RS=[${rs.map(x => x.page + (x.mod ? "*" : "")).join(", ")}]`);
        } else {
          let victimIdx = 0;
          if (policy === "FIFO" || policy === "LRU") {
            victimIdx = 0;
          } else if (policy === "OPT") {
            let farthest = -1;
            rs.forEach((item, i) => {
              const nextUse = refs.slice(idx + 1).findIndex(x => x.page === item.page);
              const dist = nextUse === -1 ? Infinity : nextUse;
              if (dist > farthest) { farthest = dist; victimIdx = i; }
            });
          } else if (policy === "Clock") {
            while (rs[ptr].used === 1) {
              rs[ptr].used = 0;
              ptr = (ptr + 1) % cap;
            }
            victimIdx = ptr;
            ptr = (ptr + 1) % cap;
          }
          const victim = rs[victimIdx];
          if (victim.mod) writes++;
          if (policy === "LRU") {
            rs.splice(victimIdx, 1);
            rs.push({ page: r.page, used: 1, mod: r.op === "w" ? 1 : 0 });
          } else {
            rs[victimIdx] = { page: r.page, used: 1, mod: r.op === "w" ? 1 : 0 };
          }
          steps.push(`#${idx + 1} ${r.page}(${r.op}): FAULT (evict ${victim.page}${victim.mod ? " [DIRTY->write]" : ""}) -> RS=[${rs.map(x => x.page + (x.mod ? "*" : "")).join(", ")}]`);
        }
      }
    });
    return { faults, reads, writes, finalRS: rs.map(x => x.page), steps };
  }

  // 7. Banker's Safety Algorithm
  function solveBanker(alloc, max, avail) {
    const n = alloc.length;
    const m = avail.length;
    const need = alloc.map((row, i) => row.map((a, j) => max[i][j] - a));
    const work = [...avail];
    const finish = Array(n).fill(false);
    const seq = [];
    const steps = [];
    let progress = true;

    while (progress) {
      progress = false;
      for (let i = 0; i < n; i++) {
        if (!finish[i] && need[i].every((val, j) => val <= work[j])) {
          finish[i] = true;
          for (let j = 0; j < m; j++) work[j] += alloc[i][j];
          seq.push(`P${i}`);
          steps.push(`P${i} can finish (Need=[${need[i].join(",")}] <= Work) -> New Work=[${work.join(",")}]`);
          progress = true;
        }
      }
    }
    const safe = finish.every(Boolean);
    return { safe, seq, need, finalWork: work, steps };
  }

  // 8. Deadlock Detection Algorithm
  function solveDetection(alloc, req, avail) {
    const n = alloc.length;
    const m = avail.length;
    const work = [...avail];
    const finish = alloc.map(row => row.every(v => v === 0));
    const steps = [];
    finish.forEach((f, i) => {
      if (f) steps.push(`P${i} holds nothing (Alloc=[0..0]) -> marked finished.`);
    });
    let progress = true;
    while (progress) {
      progress = false;
      for (let i = 0; i < n; i++) {
        if (!finish[i] && req[i].every((val, j) => val <= work[j])) {
          finish[i] = true;
          for (let j = 0; j < m; j++) work[j] += alloc[i][j];
          steps.push(`P${i} request [${req[i].join(",")}] <= Work -> P${i} finishes, Work=[${work.join(",")}]`);
          progress = true;
        }
      }
    }
    const deadlocked = [];
    finish.forEach((f, i) => { if (!f) deadlocked.push(`P${i}`); });
    return { deadlocked, hasDeadlock: deadlocked.length > 0, steps };
  }

  // 9. Concurrency Interleaving (2 processes, 1 shared variable)
  function solveInterleaving(initVal, opA, kA, opB, kB) {
    function apply(x, op, k) {
      if (op === "+") return x + k;
      if (op === "-") return x - k;
      return x * k;
    }
    // 4 key schedules: A->B, B->A, both read then B writes last, both read then A writes last
    const v1 = apply(apply(initVal, opA, kA), opB, kB);
    const v2 = apply(apply(initVal, opB, kB), opA, kA);
    const v3 = apply(initVal, opA, kA);
    const v4 = apply(initVal, opB, kB);
    const unique = Array.from(new Set([v1, v2, v3, v4])).sort((a, b) => a - b);
    return {
      unique,
      steps: [
        `1) A finishes then B: ${initVal} -> ${v3} -> ${v1}`,
        `2) B finishes then A: ${initVal} -> ${v4} -> ${v2}`,
        `3) Both read ${initVal}, A writes last: ${v3}`,
        `4) Both read ${initVal}, B writes last: ${v4}`,
        `Distinct values (${unique.length}): ${unique.join(", ")}`
      ]
    };
  }

  // 10. Service Time Estimation (Normal vs Exponential Avg)
  function solveServiceEstimation(bursts, alpha, s1) {
    const exp = [s1];
    const norm = [null]; // S2 = T1
    const steps = [];
    let sum = 0;
    for (let i = 0; i < bursts.length; i++) {
      sum += bursts[i];
      const nextNorm = +(sum / (i + 1)).toFixed(2);
      const nextExp = +(alpha * bursts[i] + (1 - alpha) * exp[i]).toFixed(2);
      norm.push(nextNorm);
      exp.push(nextExp);
      steps.push(`t=${i + 1} (T=${bursts[i]}): Normal S_${i + 2} = ${nextNorm} | Exp S_${i + 2} = ${alpha}*${bursts[i]} + ${(1 - alpha).toFixed(2)}*${exp[i]} = ${nextExp}`);
    }
    return { exp, norm, steps };
  }

  window.OS_DATA.drills = [
    {
      id: "drill-unicpu",
      title: "1. Uni-CPU Scheduling (FCFS / SPN / SRT / HRRN / RR)",
      lecture: "L06 / Sheet 4",
      priority: "High",
      descriptionAr: "توليد وحل مسائل جدولة المعالج الواحد مع كل مقاييس الأداء (Finish, TaT, nTaT, Wait).",
      solvedExample: {
        title: "Sheet 4 Q1 (Processes A–E, SRT & RR q=4)",
        promptEn: "Processes: A(Arr=0, Svc=3), B(Arr=2, Svc=6), C(Arr=4, Svc=4), D(Arr=6, Svc=5), E(Arr=8, Svc=2). Find Finish, TaT, nTaT, Wait under SRT.",
        stepsAr: [
          "0..2: A يشتغل (يتبقى 1).",
          "t=2: B توصل (6)؛ A متبقي 1 < 6 ← A تكمل 2..3 وتخلص @3.",
          "3..4: B يشتغل (يتبقى 5). عند t=4: C توصل (4 < 5) ← C تعمل preempt وتشتغل 4..8 وتخلص @8 (عند t=6, D=5 > C=2).",
          "8..10: E توصل (2) < B(5), D(5) ← E تشتغل 8..10 وتخلص @10.",
          "10..15: B(5) و D(5) متساويين، B وصلت الأول ← B تخلص @15، ثم D تخلص @20."
        ],
        answerEn: "Finish: A=3, B=15, C=8, D=20, E=10 | Avg nTaT = 1.59 | Avg Wait = 3.2"
      },
      practiceProblem: {
        promptEn: "Single-CPU Non-Preemptive Priority (smaller number = higher priority): P1(Arr=0, Svc=50, Pri=4), P2(Arr=20, Svc=20, Pri=1), P3(Arr=40, Svc=100, Pri=3), P4(Arr=60, Svc=40, Pri=2). Find finish times and average wait time.",
        stepsAr: [
          "t=0: P1 فقط موجودة وتكمل 0..50 (non-preemptive).",
          "t=50: المتاح P2(Pri 1) و P3(Pri 3) ← P2 تشتغل 50..70.",
          "t=70: P4 وصلت عند 60 (Pri 2) قبل P3 (Pri 3) ← P4 تشتغل 70..110.",
          "t=110: P3 تشتغل 110..210."
        ],
        answerEn: "Finish: P1=50, P2=70, P4=110, P3=210 | Avg Wait = (0+30+10+70)/4 = 27.5"
      },
      generate: function () {
        const policy = pick(["FCFS", "SPN", "SRT", "HRRN", "RR"]);
        const q = pick([2, 3, 4]);
        const names = ["A", "B", "C", "D", "E"];
        let arr = 0;
        const procs = names.map((name, i) => {
          if (i > 0) arr += randInt(1, 3);
          return { name, arr, svc: randInt(2, 8) };
        });
        const sol = solveUniCPU(procs, policy, q);
        return {
          title: `Generated Uni-CPU Problem (${policy}${policy === "RR" ? `, q=${q}` : ""})`,
          promptEn: `Schedule the following processes on 1 CPU using ${policy}${policy === "RR" ? ` (quantum = ${q})` : ""}. Calculate Finish, TaT, nTaT, and Wait time.`,
          tableHeaders: ["Process", "Arrival", "Service"],
          tableRows: procs.map(p => [p.name, p.arr, p.svc]),
          steps: sol.steps,
          resultHeaders: ["Process", "Finish", "TaT", "nTaT", "Wait"],
          resultRows: sol.rows.map(r => [r.name, r.finish, r.tat, r.ntat, r.wait]),
          answerEn: `Gantt: ${sol.gantt.map(g => `${g.start}-${g.end}:${g.label}`).join(" | ")} | Avg TaT=${sol.avgTat}, Avg nTaT=${sol.avgNtat}, Avg Wait=${sol.avgWait}`
        };
      }
    },
    {
      id: "drill-multicpu",
      title: "2. Multi-CPU Scheduling (Dynamic SPN / SRT)",
      lecture: "L10 / Sheet 5",
      priority: "High",
      descriptionAr: "توليد وحل مسائل جدولة متعدد المعالجات (2 أو 3 CPUs) بنظام SPN أو SRT.",
      solvedExample: {
        title: "Final 2024 Q1D (2 CPUs, SPN)",
        promptEn: "2 CPUs, SPN: P1(0,6), P2(2,8), P3(4,10), P4(6,6), P5(8,4). Find Finish & TaT.",
        stepsAr: [
          "t=0: P1 -> CPU1 (0..6). t=2: P2 -> CPU2 (2..10).",
          "t=6: CPU1 يفضى؛ بين P3(10) و P4(6) نختار P4 -> CPU1 (6..12).",
          "t=10: CPU2 يفضى؛ بين P3(10) و P5(4) نختار P5 -> CPU2 (10..14).",
          "t=12: CPU1 يفضى؛ P3 -> CPU1 (12..22)."
        ],
        answerEn: "Finish: P1=6, P2=10, P3=22, P4=12, P5=14 | TaT: 6, 8, 18, 6, 6 | Avg nTaT = 1.26"
      },
      practiceProblem: {
        promptEn: "2 CPUs, SRT: P1(2,7), P2(1,1), P3(4,2), P4(3,5), P5(10,3). Find Finish(P1) and Finish(P5).",
        stepsAr: [
          "1..2: P2 على CPU1 (تخلص @2).",
          "2..3: P1(7) على CPU1. t=3: P4(5) على CPU2 (متبقي P1=6, P4=4 عند t=4).",
          "t=4: P3(2) توصل ← تعمل preempt لـ P1(5) وتشتغل 4..6.",
          "6..11: P1 تكمل الـ 5 الباقية وتخلص @11؛ P4 تخلص @8؛ P5(10..13) تخلص @13."
        ],
        answerEn: "Finish(P1) = 11, Finish(P5) = 13"
      },
      generate: function () {
        const numCPUs = pick([2, 3]);
        const policy = pick(["SPN", "SRT"]);
        let arr = 0;
        const procs = ["P1", "P2", "P3", "P4", "P5"].map((name, i) => {
          if (i > 0) arr += randInt(1, 3);
          return { name, arr, svc: randInt(2, 9) };
        });
        const sol = solveMultiCPU(procs, numCPUs, policy);
        return {
          title: `Generated Multi-CPU Problem (${numCPUs} CPUs, ${policy})`,
          promptEn: `Schedule on ${numCPUs} CPUs using dynamic ${policy} (time now = 0). Find Finish, TaT, and Avg nTaT.`,
          tableHeaders: ["Process", "Arrival", "Service"],
          tableRows: procs.map(p => [p.name, p.arr, p.svc]),
          steps: sol.steps,
          resultHeaders: ["Process", "Finish", "TaT", "nTaT"],
          resultRows: sol.rows.map(r => [r.name, r.finish, r.tat, r.ntat]),
          answerEn: `Avg nTaT = ${sol.avgNtat} | ${sol.timelines.map((tl, i) => `CPU${i + 1}: ${tl.map(g => `${g.start}-${g.end}:${g.label}`).join(", ")}`).join(" || ")}`
        };
      }
    },
    {
      id: "drill-buddy",
      title: "3. Buddy System & Dynamic Partitioning",
      lecture: "L03 / Sheet 1",
      priority: "High",
      descriptionAr: "توليد وحل طلبات الحجز والإلغاء في نظام Buddy System (16 MB).",
      solvedExample: {
        title: "Sheet 1 Q1 / Final 2022 Q2A (16 MB Buddy System)",
        promptEn: "1) Alloc 7MB A, 2) Alloc 1MB B, 3) Alloc 5MB C, 4) Free A, 5) Alloc 3MB D.",
        stepsAr: [
          "1) A(7MB -> 8MB): نقسم 16 إلى 8+8، تاخد [0..8]. Start = 0 MB.",
          "2) B(1MB -> 1MB): نقسم 8 إلى 4+4 ثم 2+2+4 ثم 1+1+2+4، تاخد [8..9]. Start = 8 MB.",
          "3) C(5MB -> 8MB): أكبر بلوك حر 4MB ← مرفوض (No).",
          "4) Free A: [0..8] يرجع حر.",
          "5) D(3MB -> 4MB): يوجد بلوك جاهز 4MB عند [12..16] ← Start = 12 MB."
        ],
        answerEn: "A: Yes (0 MB), B: Yes (8 MB), C: No (NA), D: Yes (12 MB)"
      },
      practiceProblem: {
        promptEn: "Dynamic Partitioning (First Fit): RAM = [5 free | 45 A | 40 free | 20 B | 10 free]. Where does Process C (50 MB) go if compaction is allowed?",
        stepsAr: [
          "إجمالي الفراغ = 5+40+10 = 55 MB (>= 50 MB).",
          "بعد Compaction: A(45) من 0..45، B(20) من 45..65.",
          "المساحة الفاضية المجمعة تبدأ من 65 MB."
        ],
        answerEn: "Yes (after compaction), Start Address = 65 MB"
      },
      generate: function () {
        const requests = [
          { type: "alloc", proc: "A", size: randInt(3, 7) },
          { type: "alloc", proc: "B", size: randInt(1, 4) },
          { type: "alloc", proc: "C", size: randInt(2, 6) },
          { type: "free", proc: "A" },
          { type: "alloc", proc: "D", size: randInt(2, 7) }
        ];
        const sol = solveBuddy(requests);
        return {
          title: "Generated 16 MB Buddy System Trace",
          promptEn: "Initial memory = 16 MB. Trace each request (granted? yes/no, start address in MB).",
          tableHeaders: ["Step", "Request"],
          tableRows: requests.map((r, i) => [i + 1, r.type === "alloc" ? `Allocate ${r.size} MB of ${r.proc}` : `De-allocate ${r.proc}`]),
          steps: sol.steps,
          resultHeaders: ["Request", "Granted?", "Start Address"],
          resultRows: sol.results.map(r => [r.req, r.granted, r.start]),
          answerEn: sol.results.map(r => `${r.req}: ${r.granted} (${r.start})`).join(" | ")
        };
      }
    },
    {
      id: "drill-seg-paging",
      title: "4. Paging & Segmentation Address Translation",
      lecture: "L03 / Sheet 1",
      priority: "High",
      descriptionAr: "توليد مسائل ترجمة العناوين المنطقية لفيزيائية في الـ Paging والـ Segmentation وفحص الحماية.",
      solvedExample: {
        title: "Final 2024 Q2A (Paging Binary Translation)",
        promptEn: "Page=4 KB, RAM=1 MB, Proc A=14 KB, Page 1 -> Frame 16. Find Frag type/size & PA for logical (01,0101,0101,0111)₂.",
        stepsAr: [
          "نوع التشتت: Internal Fragmentation = 4*4 - 14 = 2 KB.",
          "Offset = 12 bits (من اليمين): 0101,0101,0111.",
          "Page# = 01 (1) -> Frame 16 = (0001,0000)₂ (8 bits).",
          "PA = (0001,0000,0101,0101,0111)₂."
        ],
        answerEn: "Internal Frag = 2 KB | PA = (0001,0000,0101,0101,0111)₂"
      },
      practiceProblem: {
        promptEn: "Segment Table: 0:(1024,512), 1:(0,128), 2:(256,512), 3:(2048,2048). Check logical (1,0001,0000,0000)₂.",
        stepsAr: [
          "4 segments -> Seg# = 2 bits; max length 2048 -> Offset = 11 bits (13 bits total).",
          "Seg# = 10₂ = 2; Offset = 00100000000₂ = 256 < 512 (Legal!).",
          "PA = 256 + 256 = 512."
        ],
        answerEn: "Legal: Yes | Physical Address = 512"
      },
      generate: function () {
        const segs = [
          { id: 0, start: 1024, len: pick([256, 512]) },
          { id: 1, start: 0, len: pick([128, 256]) },
          { id: 2, start: 256, len: pick([512, 1024]) },
          { id: 3, start: 2048, len: pick([1024, 2048]) }
        ];
        const segId = randInt(0, 3);
        const offset = randInt(64, 1500);
        const legal = offset < segs[segId].len;
        const pa = legal ? segs[segId].start + offset : "TRAP (Illegal: offset >= limit)";
        const binSeg = segId.toString(2).padStart(2, "0");
        const binOff = offset.toString(2).padStart(11, "0");
        return {
          title: "Generated Segmentation Legality & Translation",
          promptEn: `Given the segment table (4 segments, max length 2048 -> 13-bit logical address), check if logical address (${binSeg}${binOff})₂ is legal and find PA (decimal).`,
          tableHeaders: ["Seg#", "Start Address", "Length"],
          tableRows: segs.map(s => [s.id, s.start, s.len]),
          steps: [
            `4 segments -> 2-bit Seg#; max length <= 2048 -> 11-bit Offset.`,
            `Seg# = (${binSeg})₂ = ${segId}, Offset = (${binOff})₂ = ${offset}.`,
            `Check: ${offset} < ${segs[segId].len}? -> ${legal ? "YES (Legal)" : "NO (Illegal / Segment Fault)"}`,
            legal ? `PA = Start(${segs[segId].start}) + Offset(${offset}) = ${pa}` : "No physical address (Trap to OS)."
          ],
          resultHeaders: ["Field", "Value"],
          resultRows: [["Seg#", segId], ["Offset", offset], ["Legal?", legal ? "Yes" : "No"], ["Physical Address", pa]],
          answerEn: legal ? `Legal: Yes, PA = ${pa}` : "Legal: No (Segment Fault)"
        };
      }
    },
    {
      id: "drill-multilevel",
      title: "5. Multi-Level Paging Sizing & Fragmentation",
      lecture: "L04 / Sheet 2",
      priority: "High",
      descriptionAr: "حساب عدد بتات كل مستوى، أقل عدد مستويات، والـ Internal Fragmentation في جدول الصفحات.",
      solvedExample: {
        title: "Midterm V1 2025 Q2B (4 KB Page, 4 B PTE, 2 TB VM)",
        promptEn: "Page=4 KB, PTE=4 B, VM=2 TB. Find max bits/index, min levels, and min internal fragmentation in PT frames.",
        stepsAr: [
          "Offset = log2(4 KB) = 12 bits.",
          "Entries/page = 4096 / 4 = 1024 -> max 10 bits/index.",
          "VM = 2 TB = 2^41 -> VPN = 41 - 12 = 29 bits.",
          "Levels = ceil(29 / 10) = 3 levels (9 + 10 + 10).",
          "Top level has 2^9 = 512 entries * 4 B = 2048 B -> Frag = 4096 - 2048 = 2048 Bytes."
        ],
        answerEn: "Max bits/index = 10 | Min levels = 3 | Min internal frag = 2048 Bytes"
      },
      practiceProblem: {
        promptEn: "Page = 4 KB, PTE = 4 B, VM = 64-bit. Find max entries/table and min levels.",
        stepsAr: [
          "Max entries = 4096 / 4 = 1024 = 2^10 (10 bits/level).",
          "VPN = 64 - 12 = 52 bits -> ceil(52 / 10) = 6 levels."
        ],
        answerEn: "Max entries = 2^10 (1024) | Min levels = 6"
      },
      generate: function () {
        const pageKB = pick([1, 2, 4, 8]);
        const pteBytes = pick([2, 4]);
        const vmPow = pick([24, 28, 32, 36, 41, 48, 64]);
        const ramPow = pick([20, 24, 30, 32]);
        const sol = solveMultiLevel(pageKB, vmPow, ramPow, pteBytes);
        return {
          title: "Generated Multi-Level Paging Sizing",
          promptEn: `Page size = ${pageKB} KB, PTE size = ${pteBytes} Bytes, Virtual memory = 2^${vmPow} Bytes, RAM = 2^${ramPow} Bytes. Each page table fits in 1 page. Find max bits/level, min levels, and min PT internal fragmentation.`,
          tableHeaders: ["Parameter", "Value"],
          tableRows: [["Page Size", `${pageKB} KB`], ["PTE Size", `${pteBytes} Bytes`], ["Virtual Space", `2^${vmPow} B`], ["Physical RAM", `2^${ramPow} B`]],
          steps: sol.steps,
          resultHeaders: ["Metric", "Result"],
          resultRows: [
            ["Offset bits", sol.offsetBits],
            ["Max bits per level", sol.maxBitsPerLevel],
            ["Min # levels", sol.levels],
            ["Min PT internal frag", `${sol.minFrag} Bytes`]
          ],
          answerEn: `Max bits/level = ${sol.maxBitsPerLevel}, Min levels = ${sol.levels}, Min internal frag = ${sol.minFrag} Bytes`
        };
      }
    },
    {
      id: "drill-tlb",
      title: "6. TLB Trace & Effective Memory Access Time (EMAT)",
      lecture: "L04 / Sheet 2",
      priority: "High",
      descriptionAr: "تتبع محتوى الـ TLB (2-entry LRU) وحساب عدد الـ RAM refs والـ EMAT.",
      solvedExample: {
        title: "Midterm Retake 2025 Q2B (16 B Page, 2-entry TLB)",
        promptEn: "Page=16B, TLB=2 (LRU), PT: 0->5, 1->6, 2->7, 3->-(P=0). Refs: 1(r),2(r),2(w),18(r),16(r),40(r),17(w),44(w),17(r),50(w). Find TLB, disk R/W, RAM refs.",
        stepsAr: [
          "Pages: 0, 0, 0w, 1, 1, 2, 1w, 2w, 1, 3w.",
          "TLB Hits = 6 (1 RAM ref each = 6); TLB Misses = 4 (2 RAM refs each = 8).",
          "Page Fault only on Page 3 -> 1 disk read, 0 disk writes; Total RAM refs = 14."
        ],
        answerEn: "Final TLB: [P1->F6(M=1), P3->F11(M=1)] | Disk: 1r, 0w | RAM Refs = 14"
      },
      practiceProblem: {
        promptEn: "TLB time = 0.1 us (hit prob = 0.7), RAM time = 1 us, P(page fault) = 0. Find EMAT.",
        stepsAr: [
          "T_hit = 0.1 + 1 = 1.1 us.",
          "T_miss = 0.1 + 1 + 1 = 2.1 us.",
          "EMAT = 0.7 * 1.1 + 0.3 * 2.1 = 1.4 us."
        ],
        answerEn: "EMAT = 1.4 microseconds"
      },
      generate: function () {
        const pageSize = pick([16, 32, 64]);
        const pt = {
          0: { frame: 5, present: 1, mod: 0 },
          1: { frame: 6, present: 1, mod: 0 },
          2: { frame: 7, present: 1, mod: 0 },
          3: { frame: null, present: 0, mod: 0 }
        };
        const refs = Array.from({ length: 8 }, () => {
          const pg = pick([0, 0, 1, 1, 2, 3]);
          return { va: pg * pageSize + randInt(1, pageSize - 1), op: pick(["r", "w"]) };
        });
        const sol = solveTLBTrace(pageSize, pt, refs, 2);
        return {
          title: "Generated 2-Entry LRU TLB Trace",
          promptEn: `Page size = ${pageSize} B, 2-entry LRU TLB (initially empty), Demand paging, FFL = (11,12,13). PT: 0->5(P=1), 1->6(P=1), 2->7(P=1), 3->-(P=0). Trace VAs: ${refs.map(r => `${r.va}(${r.op})`).join(", ")}.`,
          tableHeaders: ["Ref#", "Virtual Address", "Page#", "Op"],
          tableRows: refs.map((r, i) => [i + 1, r.va, Math.floor(r.va / pageSize), r.op]),
          steps: sol.steps,
          resultHeaders: ["Metric", "Value"],
          resultRows: [
            ["TLB Hits", sol.hits],
            ["TLB Misses", sol.misses],
            ["Page Faults (Disk Reads)", sol.pf],
            ["Total RAM Refs", sol.ramRefs],
            ["Final TLB", sol.finalTlb.map(e => `P${e.page}->F${e.frame}(M=${e.mod})`).join(", ")]
          ],
          answerEn: `Hits=${sol.hits}, Misses=${sol.misses}, PF=${sol.pf}, RAM Refs=${sol.ramRefs}, Final TLB: [${sol.finalTlb.map(e => `P${e.page}->F${e.frame}(M=${e.mod})`).join(", ")}]`
        };
      }
    },
    {
      id: "drill-pagereplace",
      title: "7. Page Replacement (LRU / FIFO / Clock / OPT)",
      lecture: "L05 / Sheet 3",
      priority: "High",
      descriptionAr: "تتبع خوارزميات استبدال الصفحات وحساب عدد الـ faults وقراءات وكتابات الديسك.",
      solvedExample: {
        title: "Final 2024 Q2C (Pre-paging + LRU)",
        promptEn: "RS=4, Pre-paged={1,2,3}, LRU. Refs: 3(w), 2(w), 3(r), 6(r), 4(w), 6(w), 7(r), 6(r), 2(r).",
        stepsAr: [
          "البداية: [1, 2, 3] (باقي مكان فاضي). 6(r) تدخل المكان الفاضي (Fault #1).",
          "4(w) تطرد 1 (نظيفة، Fault #2). 7(r) تطرد 2* (dirty -> Write #1, Fault #3).",
          "2(r) تطرد 3* (dirty -> Write #2, Fault #4)."
        ],
        answerEn: "Final RS: {4, 7, 6, 2} | Reads = 4, Writes = 2"
      },
      practiceProblem: {
        promptEn: "Demand paging, Normal Clock, RS=4. Refs: 7, 3, 1, 6, 4, 3, 5, 4, 5. Find final RS and Used bits.",
        stepsAr: [
          "بعد أول 4: [7(1), 3(1), 1(1), 6(1)] والمؤشر عند 7.",
          "عند 4: يمسح الكل لـ 0 ويستبدل 7 ← [4(1), 3(0), 1(0), 6(0)], ptr->3.",
          "3 hit يرفع u=1. عند 5: يمسح 3(0) ويستبدل 1 ← [4(1), 3(0), 5(1), 6(0)]."
        ],
        answerEn: "Pages: [4, 3, 5, 6], Used bits: [1, 0, 1, 0]"
      },
      generate: function () {
        const policy = pick(["LRU", "FIFO", "Clock", "OPT"]);
        const cap = pick([3, 4]);
        const pre = Math.random() < 0.5 ? [0, 1] : [];
        const refs = Array.from({ length: 9 }, () => ({ page: randInt(0, 6), op: pick(["r", "w"]) }));
        const sol = solvePageReplacement(refs, cap, policy, pre);
        return {
          title: `Generated Page Replacement (${policy}, RS=${cap}${pre.length ? `, Pre-paged={${pre.join(",")}}` : ", Demand"})`,
          promptEn: `Trace ${policy} with RS=${cap}${pre.length ? ` and load-time pre-paged pages {${pre.join(",")}}` : " (demand paging)"}. Sequence: ${refs.map(r => `${r.page}(${r.op})`).join(", ")}.`,
          tableHeaders: ["Ref#", "Page", "Op"],
          tableRows: refs.map((r, i) => [i + 1, r.page, r.op]),
          steps: sol.steps,
          resultHeaders: ["Metric", "Value"],
          resultRows: [["Page Faults", sol.faults], ["Disk Reads", sol.reads], ["Disk Writes", sol.writes], ["Final RS", sol.finalRS.join(", ")]],
          answerEn: `Faults=${sol.faults}, Reads=${sol.reads}, Writes=${sol.writes}, Final RS={${sol.finalRS.join(", ")}}`
        };
      }
    },
    {
      id: "drill-concurrency",
      title: "8. Concurrency Interleaving & Semaphore Arithmetic",
      lecture: "L07 / Sheet 6",
      priority: "High",
      descriptionAr: "تحليل قيم المتغيرات الممكنة مع الـ interleaving وحساب قيمة الـ semaphore.",
      solvedExample: {
        title: "Summer 2025 Q4A (M=10 Interleaving)",
        promptEn: "M=10. P1: N=M*2; M=N; | P2: K=M+1; M=K;. Find all possible final values of M.",
        stepsAr: [
          "1) P1 تخلص قبل P2: 10 -> 20 -> 21.",
          "2) P2 تخلص قبل P1: 10 -> 11 -> 22.",
          "3) الاتنين يقرأوا 10: لو P1 تكتب آخر واحدة -> 20؛ لو P2 تكتب آخر واحدة -> 11."
        ],
        answerEn: "4 possible values: 11, 20, 21, 22"
      },
      practiceProblem: {
        promptEn: "Semaphore S = 7. After 20 wait operations and 15 signal operations complete, what is S?",
        stepsAr: ["S_final = 7 - 20 + 15 = 2."],
        answerEn: "2"
      },
      generate: function () {
        const init = randInt(2, 10);
        const opA = pick(["+", "*"]);
        const kA = randInt(2, 4);
        const opB = pick(["+", "-"]);
        const kB = randInt(1, 3);
        const sol = solveInterleaving(init, opA, kA, opB, kB);
        return {
          title: "Generated Variable Interleaving Trace",
          promptEn: `Shared variable X = ${init}. Process A executes: Y = X ${opA} ${kA}; X = Y; Process B executes: Z = X ${opB} ${kB}; X = Z;. Find all possible final values of X.`,
          tableHeaders: ["Process A", "Process B"],
          tableRows: [[`Y = X ${opA} ${kA};`, `Z = X ${opB} ${kB};`], [`X = Y;`, `X = Z;`]],
          steps: sol.steps,
          resultHeaders: ["Count", "Possible Values"],
          resultRows: [[sol.unique.length, sol.unique.join(", ")]],
          answerEn: `${sol.unique.length} values: ${sol.unique.join(", ")}`
        };
      }
    },
    {
      id: "drill-deadlocks",
      title: "9. Deadlocks (Banker's Safety, Detection & Max-n)",
      lecture: "L09 / Sheet 7",
      priority: "High",
      descriptionAr: "توليد مسائل Banker's Algorithm وحساب Need والـ Safe Sequence، واكتشاف الـ Deadlock.",
      solvedExample: {
        title: "Final 2024 Q3A.3 (Banker's 12 Tape Drives)",
        promptEn: "Total=12. P0(Max=10,Alloc=5), P1(Max=4,Alloc=2), P2(Max=9,Alloc=2). Find safe sequence.",
        stepsAr: [
          "Avail = 12 - (5+2+2) = 3. Need: P0=5, P1=2, P2=7.",
          "P1(2<=3) finishes -> Avail=5. P0(5<=5) finishes -> Avail=10. P2(7<=10) finishes -> Avail=12."
        ],
        answerEn: "Safe sequence: P1 -> P0 -> P2"
      },
      practiceProblem: {
        promptEn: "7 tape drives, n processes, each needs max 3. Find max n guaranteed deadlock-free.",
        stepsAr: ["n*(k-1) + 1 <= R -> n*2 + 1 <= 7 -> 2n <= 6 -> n = 3."],
        answerEn: "n = 3"
      },
      generate: function () {
        const alloc = [
          [randInt(0, 2), randInt(0, 1), randInt(0, 1)],
          [randInt(1, 2), randInt(0, 1), randInt(0, 1)],
          [randInt(0, 2), randInt(1, 2), randInt(0, 1)],
          [randInt(0, 1), randInt(0, 1), randInt(1, 2)]
        ];
        const max = alloc.map(r => r.map(v => v + randInt(1, 3)));
        const avail = [randInt(1, 3), randInt(1, 2), randInt(1, 3)];
        const sol = solveBanker(alloc, max, avail);
        return {
          title: "Generated Banker's Safety Check",
          promptEn: `Check if the following state is SAFE (Available = [${avail.join(", ")}]). If safe, give a safe sequence.`,
          tableHeaders: ["Process", "Alloc (A,B,C)", "Max (A,B,C)", "Need (A,B,C)"],
          tableRows: alloc.map((a, i) => [`P${i}`, a.join(", "), max[i].join(", "), sol.need[i].join(", ")]),
          steps: sol.steps.length ? sol.steps : ["No process has Need <= Available."],
          resultHeaders: ["Safe?", "Safe Sequence"],
          resultRows: [[sol.safe ? "Yes (SAFE)" : "No (UNSAFE)", sol.safe ? sol.seq.join(" -> ") : "None"]],
          answerEn: sol.safe ? `Safe: ${sol.seq.join(" -> ")}` : "Unsafe state"
        };
      }
    },
    {
      id: "drill-estimation",
      title: "10. Service Time Estimation (Normal vs Exponential Avg)",
      lecture: "L06 / Sheet 4 Q8",
      priority: "Low",
      descriptionAr: "تقدير وقت الـ CPU burst القادم بالمتوسط البسيط والمتوسط الأسي.",
      solvedExample: {
        title: "Sheet 4 Q8 (Bursts: 6, 4, 6, 4, 13, 13, 13; alpha=0.8, S1=10)",
        promptEn: "Bursts: 6, 4, 6, 4, 13. Initial guess S1 = 10, alpha = 0.8. Compute S2..S6.",
        stepsAr: [
          "S2 = 0.8*6 + 0.2*10 = 6.8",
          "S3 = 0.8*4 + 0.2*6.8 = 4.56",
          "S4 = 0.8*6 + 0.2*4.56 = 5.71",
          "S5 = 0.8*4 + 0.2*5.71 = 4.34",
          "S6 = 0.8*13 + 0.2*4.34 = 11.27"
        ],
        answerEn: "S2=6.8, S3=4.56, S4=5.71, S5=4.34, S6=11.27"
      },
      practiceProblem: {
        promptEn: "Bursts: 8, 12, 6. Initial guess S1 = 10, alpha = 0.5. Compute S4.",
        stepsAr: [
          "S2 = 0.5*8 + 0.5*10 = 9",
          "S3 = 0.5*12 + 0.5*9 = 10.5",
          "S4 = 0.5*6 + 0.5*10.5 = 8.25"
        ],
        answerEn: "S4 = 8.25"
      },
      generate: function () {
        const bursts = Array.from({ length: 5 }, () => randInt(4, 16));
        const alpha = pick([0.5, 0.7, 0.8]);
        const s1 = randInt(8, 12);
        const sol = solveServiceEstimation(bursts, alpha, s1);
        return {
          title: "Generated Service Time Estimation",
          promptEn: `Observed bursts: [${bursts.join(", ")}], initial guess S1 = ${s1}, alpha = ${alpha}. Compute S2..S6 for Exponential & Simple Average.`,
          tableHeaders: ["Index t", "Actual T_t"],
          tableRows: bursts.map((b, i) => [i + 1, b]),
          steps: sol.steps,
          resultHeaders: ["Estimate", "Normal Avg", "Exp Avg"],
          resultRows: bursts.map((_, i) => [`S_${i + 2}`, sol.norm[i + 1], sol.exp[i + 1]]),
          answerEn: `Exp S_${bursts.length + 1} = ${sol.exp[bursts.length]}, Normal S_${bursts.length + 1} = ${sol.norm[bursts.length]}`
        };
      }
    }
  ];

  window.OS_DATA.solvers = {
    solveUniCPU,
    solveMultiCPU,
    solveBuddy,
    solveMultiLevel,
    solveTLBTrace,
    solvePageReplacement,
    solveBanker,
    solveDetection,
    solveInterleaving,
    solveServiceEstimation
  };
})();
