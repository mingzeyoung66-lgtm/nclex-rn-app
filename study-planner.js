// Personalized "How to Study RN?" Adaptive Planner (Offline, Deterministic, Per-User Cached)
(function () {
  const PLANNER_KEY = "nclex_rn_planner_v1";

  const ALL_QUESTIONS = [
    {
      id: "role",
      title: "你目前的身份或生活状态最接近哪一种？",
      options: [
        { val: "student", label: "在校护理生 / 应届毕业生（还没正式上临床或刚实习）" },
        { val: "nurse", label: "临床在职护士（正在医院/诊所上班）" },
        { val: "mom", label: "宝妈 / 兼顾家庭与工作（每天下班很累，精力有限）" },
        { val: "returner", label: "护理专业毕业但已转行多年，现在想重新回归护理" },
        { val: "other", label: "其他（想转轨国际护士标准、提升职业天花板）" }
      ]
    },
    {
      id: "clinical",
      title: "你的护理临床工作经验大概有多久？",
      options: [
        { val: "none", label: "0 年 / 仅学校实习，临床经验很少" },
        { val: "junior", label: "1 – 3 年（熟悉基础操作，仍在积累临床判断）" },
        { val: "mid", label: "4 – 10 年（独立管床、处理常见急症没问题）" },
        { val: "senior", label: "10 年以上（老护士，临床直觉和经验非常扎实）" }
      ]
    },
    {
      id: "dept",
      title: "你最熟悉的临床科室是哪一类？",
      condition: (ans) => ans.clinical && ans.clinical !== "none",
      options: [
        { val: "medsurg", label: "内科 / 外科 / 综合病房" },
        { val: "icu", label: "急诊 / ICU / 手术室 / 麻醉" },
        { val: "maternal", label: "妇产科 / 儿科 / NICU" },
        { val: "other", label: "精神心理 / 门诊 / 社区 / 康复或其他科室" }
      ]
    },
    {
      id: "english",
      title: "你目前的英语实际水平如何？（诚实选，决定起步顺序）",
      options: [
        { val: "weak", label: "基础薄弱 / 多年没碰英语（看英文题干很吃力，单词大多不认识）" },
        { val: "fair", label: "一般（大学四级左右，能猜出大概意思，但做题慢、专业词卡壳）" },
        { val: "good", label: "良好（六级 / 雅思 6.5+，日常和学术阅读基本顺畅）" },
        { val: "strong", label: "优秀（全英文阅读无障碍，能直接快速抓题干关键词）" }
      ]
    },
    {
      id: "engGap",
      title: "如果英语是你的短板，具体卡在哪里？",
      condition: (ans) => ans.english === "weak" || ans.english === "fair",
      options: [
        { val: "both", label: "公共英语和医学英语都比较弱，句子结构也容易看晕" },
        { val: "medOnly", label: "基础语法还行，主要是医学单词、药名和临床缩写不认识" }
      ]
    },
    {
      id: "nursing",
      title: "你目前的护理专业课理论基础怎么样？",
      options: [
        { val: "weak", label: "比较薄弱 / 毕业多年基本忘光了（需要重新搭框架）" },
        { val: "fair", label: "一般（大方向记得，但药理、化验值、优先顺序容易混淆）" },
        { val: "strong", label: "扎实（专业课成绩好，或一直在临床/备考中保持手感）" }
      ]
    },
    {
      id: "dailyTime",
      title: "扣掉上班、家务和休息，你每天真实能拿出的有效学习时间是？",
      options: [
        { val: "t30", label: "30 分钟左右（碎片时间为主，下班已经很累了）" },
        { val: "t60", label: "1 小时左右（每天能挤出一段完整时间）" },
        { val: "t120", label: "2 小时左右（可以保持稳定的系统学习节奏）" },
        { val: "t180", label: "3 小时以上（脱产备考或全力冲刺阶段）" }
      ]
    },
    {
      id: "goal",
      title: "你学 NCLEX-RN（国际护士执业门槛）最核心的目标是？",
      options: [
        { val: "abroad", label: "拿到美/加/澳/新/新加坡等国际护士执业准入门槛，准备出国发展" },
        { val: "hospital", label: "进外资医院 / 涉外医疗，摆脱职业瓶颈、提高收入" },
        { val: "self", label: "不给自己留遗憾，系统提升专业与英语，也给孩子做个榜样" }
      ]
    },
    {
      id: "worry",
      title: "现在开始备考，你心里最焦虑的一件事是什么？",
      options: [
        { val: "engFear", label: "怕英语太差，连题目都看不懂，还没开始就想放弃" },
        { val: "timeFear", label: "怕下班太累、时间太碎，三天打鱼两天晒网坚持不下去" },
        { val: "baseFear", label: "怕基础太差/脱节太久，不知道先学哪块、后学哪块" },
        { val: "examFear", label: "怕 NGN 新题型和国际护理思维和国内考试不一样，刷题没效果" }
      ]
    }
  ];

  function getActiveQuestions(ans) {
    return ALL_QUESTIONS.filter((q) => !q.condition || q.condition(ans));
  }

  function buildPlan(ans) {
    const engWeak = ans.english === "weak";
    const engFair = ans.english === "fair";
    const engStrong = ans.english === "good" || ans.english === "strong";
    const nurWeak = ans.nursing === "weak";
    const nurStrong = ans.nursing === "strong";
    const clinStrong = ans.clinical === "mid" || ans.clinical === "senior";
    const clinNone = ans.clinical === "none";
    const lowTime = ans.dailyTime === "t30";
    const highTime = ans.dailyTime === "t180";

    // Deterministic archetype selection (stable across minor answers)
    let archetype = "balanced";
    if (engStrong && nurStrong && clinStrong) {
      archetype = "sprint";
    } else if (engStrong && (nurWeak || clinNone)) {
      archetype = "eng_strong_nur_weak";
    } else if (clinStrong && (engWeak || engFair)) {
      archetype = "clin_strong_eng_weak";
    } else if ((ans.role === "returner" || (engWeak && nurWeak))) {
      archetype = "rebuild";
    } else if (ans.role === "mom" || lowTime) {
      archetype = "fragment";
    } else {
      archetype = "balanced";
    }

    // Realistic daily quota based on time AND foundation (never unrealistic!)
    const quotaMap = {
      t30: engWeak || nurWeak ? "每天 5–8 题（保底做对 5 题打卡）+ 10 分钟词根/卡片" : "每天 10–15 题 + 5 分钟错题闪卡",
      t60: engWeak || nurWeak ? "每天 10–15 题精读 + 25 分钟学习卡片/词根" : "每天 20–25 题 + 15 分钟 FSRS 复习",
      t120: engWeak || nurWeak ? "每天 20–25 题精读 + 45 分钟学习板块 + 20 分钟复习" : "每天 35–45 题 + 错题解析复盘",
      t180: engWeak || nurWeak ? "每天 30–40 题精读 + 1.5 小时系统学习与词根" : "每天 60–75 题 + 每周 1 次 CAT 模考"
    };
    const dailyQuota = quotaMap[ans.dailyTime] || quotaMap.t60;

    const etaMap = {
      sprint: highTime ? "1.5 – 3 个月" : "3 – 4 个月",
      eng_strong_nur_weak: highTime ? "3 – 4 个月" : lowTime ? "6 – 9 个月" : "4 – 6 个月",
      clin_strong_eng_weak: highTime ? "4 – 6 个月" : lowTime ? "9 – 12 个月" : "6 – 9 个月",
      rebuild: highTime ? "6 – 8 个月" : lowTime ? "12 – 15 个月" : "8 – 12 个月",
      fragment: "8 – 12 个月（稳态复利节奏）",
      balanced: highTime ? "3 – 5 个月" : lowTime ? "8 – 10 个月" : "5 – 8 个月"
    };
    const eta = etaMap[archetype];

    const deptTips = {
      medsurg: "你在内外科综合病房的经验，能直接覆盖 NCLEX 占比最高的成人护理模块，后续重点补齐产儿、精神科与美国委派原则即可。",
      icu: "你的急诊/ICU 背景是巨大优势——NCLEX 最爱考的 ABC 气道呼吸循环、休克、电解质危象与优先级判断，你天生就比别人敏感。",
      maternal: "你在妇产/儿科的临床手感很扎实，这部分可以直接快速过题，把主要精力放在成人内科、药理学与 NGN 病例题上。",
      other: "你有真实临床沟通与评估经验，复习时注意把日常直觉对齐到 NCLEX 的「安全优先、先评估后干预」标准流程上。"
    };
    const deptNote = ans.dept && deptTips[ans.dept] ? deptTips[ans.dept] : "";

    const worryComfort = {
      engFear: "关于英语焦虑：NCLEX 不是考托福文学写作，它高频重复的医学词汇其实就几百个。先拿下词根和常见缩写，2 个月后你会发现题干完全能看懂。",
      timeFear: "关于精力与坚持：下班想躺着是人之常情。不要给自己定每天 80 题这种反人类目标——只要每天完成「做对 5 题」点亮打卡，哪怕只学 20 分钟，你就已经赢过 80% 中途放弃的人。",
      baseFear: "关于基础薄弱：国际护士考试（NCLEX-RN）考察的是「安全执业的最低准入门槛」，不是让你当医学教授。按顺序一块一块啃，完全来得及。",
      examFear: "关于 NGN 新题型：NGN 的本质就是把你平时护理病人的 6 步流程拆成小题，只要掌握「识别线索 → 优先处理」的套路，反而比老题型更容易拿部分分。"
    };
    const comfortLine = worryComfort[ans.worry] || worryComfort.baseFear;

    const plans = {
      clin_strong_eng_weak: {
        tag: "临床老兵 · 英语破冰型",
        headline: "核心主线：主攻医学英语与题干关键词，用你扎实的临床经验降维打击。",
        summary: `你最大的底牌是多年积累的临床直觉——很多应届生死记硬背的病情观察、急救优先级，对你来说早已是肌肉记忆。你现在唯一的“拦路虎”不是护理能力，而是英文题干这层窗户纸。${deptNote} ${comfortLine}`,
        phases: [
          "第 1 阶段（英语破冰，占 50% 精力）：先别急着狂刷题。每天用「学习 → 医学词根/缩写闪卡 + 化验值」积累高频医学词，做题时把不认识的词用右侧七彩荧光笔标出来，混个眼熟。",
          "第 2 阶段（双语对照过渡）：在题库中按「成人护理 → 药理学 → 基础护理」顺序，每天精做少量题目，重点看「解析」里的中英文对照，把你原本就会的临床知识“翻译”成英文考点。",
          "第 3 阶段（全英适应与提速）：英语顺手后，重点攻克「委派法律与管理」（中外护理制度差异最大的一块）和 NGN 6步病例题。"
        ]
      },
      eng_strong_nur_weak: {
        tag: "英语优势 · 专业夯实型",
        headline: "核心主线：英语已是你的王牌，集中火力夯实 12 大系统与 NGN 临床判断。",
        summary: `你没有语言障碍，这在备考国际护士的路上已经省去了至少一半的时间！你当前的核心短板在于临床场景感和专业课细节（比如药理副作用、化验危急值、先做什么后做什么）。不要靠死刷题碰运气，先把临床框架搭起来，你的提分速度会非常快。${comfortLine}`,
        phases: [
          "第 1 阶段（搭框架，占 60% 精力）：先系统通读「学习」板块里的「12大系统精讲」「36类药理总表」「化验值与解毒剂」，把核心疾病机制和红旗症状过一遍。",
          "第 2 阶段（分章节刷题）：每学完一个系统，就去「题库」筛选对应章节做题。做错的题不要只看答案，一定要看解析里的临床推理逻辑（为什么先评估、为什么不能选 B）。",
          "第 3 阶段（NGN 临床思维训练）：进入「学习 → NGN 6步判断 & 解题策略」，专门刷 NGN 病例题，补足临床决策短板。"
        ]
      },
      rebuild: {
        tag: "跨行回归 · 双基重建型",
        headline: "核心主线：医学词根 + 核心系统双线重建，小步慢跑、拒绝焦虑。",
        summary: `毕业多年或转行后再重新捡起护理和英语，迈出这一步本身就已经非常了不起。请记住：NCLEX-RN 是国际护士的“安全执业准入门槛”，并不要求你面面俱到。千万不要一开始就和全职考生比题量，你的制胜法宝是「先易后难、每天稳步推进」。${comfortLine}`,
        phases: [
          "第 1 阶段（找回手感，前 4–6 周）：每天先花一半时间看「学习 → 护理基础笔记 / Simple Nursing / 医学词根」，只做少量基础护理与成人护理题，把每天「做对 5 题打卡」作为第一目标。",
          "第 2 阶段（核心系统突破）：逐步攻克「12大系统精讲」与「药理总表」，配合「复习 → FSRS 闪卡」把错题反复巩固，利用遗忘曲线帮你记牢，而不是靠死记硬背。",
          "第 3 阶段（综合串联与模考）：当题库总体正确率稳定在 60% 以上时，开始混合章节刷题并尝试 CAT 自适应模考。"
        ]
      },
      fragment: {
        tag: "精力有限 · 碎片复利型",
        headline: "核心主线：拒绝高强度内卷，用每日 30–60 分钟碎片时间 + FSRS 记忆曲线稳步通关。",
        summary: `一边应付高强度工作或照顾家庭，下班只想躺着太正常了！你最不需要的就是“每天刷 80 题”这种制造焦虑的计划。只要把学习拆成极小的日常动作，靠时间复利，一样能稳稳拿下国际护士门槛。${deptNote} ${comfortLine}`,
        phases: [
          "通勤/午休（10–15 分钟）：打开「学习」板块看 2–3 张知识点卡片，或者刷「复习 → FSRS 闪卡」，利用零碎时间把高频口诀和单词磨熟。",
          "晚上睡前（20–30 分钟）：打开「题库」做完今日定量题目，确保完成「每日做对 5 题」连胜打卡即可收工，不熬夜透支自己。",
          "周末复盘（30 分钟）：点开「个人 → 各章节错题统计」，专攻本周错得最多的 1 个章节，用右侧七彩笔把反复错的关键词画出来。"
        ]
      },
      sprint: {
        tag: "准考冲刺 · 全速刷题型",
        headline: "核心主线：英语与专业均已过关，直接进入高频刷题 + NGN 病例 + CAT 模考冲刺。",
        summary: `你的英语能力、专业功底和临床经验都在线，不需要再在基础概念上耗费过多时间。现阶段对你提分最快的不是“看书”，而是通过高密度做题把知识转化为 NCLEX 的应试直觉与答题节奏。${deptNote} ${comfortLine}`,
        phases: [
          "第 1 阶段（高频混合刷题）：在「题库」选择全部章节混合练习，重点训练读题速度与排除干扰项的能力。",
          "第 2 阶段（NGN 与薄弱点清零）：专练「NGN 6步病例 + 领结题」，并每周在「个人 → 各章节错题统计」里把正确率最低的板块拉齐到 70% 以上。",
          "第 3 阶段（CAT 全真模考）：每周进行 1–2 次 CAT 自适应模考，适应考试压力与停题节奏，保持手感直到上考场。"
        ]
      },
      balanced: {
        tag: "职场进阶 · 稳步突破型",
        headline: "核心主线：语专并行、以题带学，每天定量刷题 + 错题复盘，稳扎稳打实现职业跃迁。",
        summary: `你的英语和护理都有一定底子，但离直接全英文顺畅通关还差临门一脚。你最适合“以题带学”的实用路线——不要等把厚书全背完再做题，边做题边查漏补缺，效率最高、成就感最强。${deptNote} ${comfortLine}`,
        phases: [
          "第 1 阶段（以题带学，打牢主干）：每天按「题库定量刷题 + 精读解析」推进，遇到卡壳的知识点立刻去「学习」顶部搜索框秒搜对应卡片。",
          "第 2 阶段（专项补短板）：重点拿下「药理学」「委派法律与管理」和「NGN 解题策略」三大高频拉分项。",
          "第 3 阶段（错题清零与冲刺）：每天坚持清完「复习 → FSRS 闪卡」到期卡片，考前 1 个月开启混合刷题与 CAT 模考。"
        ]
      }
    };

    const chosen = plans[archetype];
    return {
      archetype,
      tag: chosen.tag,
      headline: chosen.headline,
      dailyQuota,
      eta,
      summary: chosen.summary,
      phases: chosen.phases,
      updatedAt: Date.now()
    };
  }

  function initStudyPlanner() {
    const header = document.getElementById("plannerHeaderToggle");
    const toggleBtn = document.getElementById("plannerToggleBtn");
    const headlineEl = document.getElementById("plannerHeadlinePreview");
    const bodyEl = document.getElementById("plannerBody");
    if (!header || !bodyEl) return;

    const getPlannerStorageKey = () =>
      window.RNCloudSync && typeof window.RNCloudSync.getStorageKey === "function"
        ? window.RNCloudSync.getStorageKey(PLANNER_KEY)
        : PLANNER_KEY;

    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(getPlannerStorageKey()) || "null");
    } catch (e) {
      saved = null;
    }

    let isOpen = false;
    let draftAnswers = {};
    let stepIndex = 0;

    function updateCollapsedHeader() {
      if (saved && saved.plan) {
        headlineEl.innerHTML = `<strong style="color:var(--text);">[${saved.plan.tag}]</strong> ${saved.plan.headline}`;
        toggleBtn.textContent = isOpen ? "收起" : "查看报告";
      } else {
        headlineEl.textContent = "花 1 分钟回答几个问题，生成专属于你的国际护士（NCLEX-RN）起步路线图，告别焦虑与盲目刷题。";
        toggleBtn.textContent = isOpen ? "收起" : "开始评估";
      }
    }

    function renderQuiz() {
      const qs = getActiveQuestions(draftAnswers);
      if (stepIndex >= qs.length) stepIndex = qs.length - 1;
      if (stepIndex < 0) stepIndex = 0;
      const q = qs[stepIndex];
      const pct = Math.round(((stepIndex + 1) / qs.length) * 100);
      const currentVal = draftAnswers[q.id];

      bodyEl.innerHTML = `
        <div class="planner-progress-bar"><div class="planner-progress-fill" style="width:${pct}%"></div></div>
        <div class="planner-q-step">第 ${stepIndex + 1} / ${qs.length} 题 · 根据你的背景动态匹配</div>
        <div class="planner-q-title">${q.title}</div>
        <div class="planner-options">
          ${q.options
            .map(
              (opt) => `
            <button type="button" class="planner-opt-btn ${currentVal === opt.val ? "selected" : ""}" data-val="${opt.val}">
              ${opt.label}
            </button>`
            )
            .join("")}
        </div>
        <div class="planner-nav-row">
          <button type="button" class="btn btn-sm" id="plannerPrevBtn" ${stepIndex === 0 ? "disabled" : ""}>上一题</button>
          <span style="font-size:12px;color:var(--text-muted);">点击选项自动进入下一题</span>
        </div>
      `;

      bodyEl.querySelectorAll(".planner-opt-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          draftAnswers[q.id] = btn.dataset.val;
          const nextQs = getActiveQuestions(draftAnswers);
          if (stepIndex + 1 < nextQs.length) {
            stepIndex++;
            renderQuiz();
          } else {
            const plan = buildPlan(draftAnswers);
            saved = { answers: { ...draftAnswers }, plan };
            try {
              localStorage.setItem(getPlannerStorageKey(), JSON.stringify(saved));
              if (window.RNCloudSync && typeof window.RNCloudSync.notifyPlannerChanged === "function") {
                window.RNCloudSync.notifyPlannerChanged(saved);
              }
            } catch (e) {}
            updateCollapsedHeader();
            renderReport();
          }
        });
      });

      const prevBtn = document.getElementById("plannerPrevBtn");
      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          if (stepIndex > 0) {
            stepIndex--;
            renderQuiz();
          }
        });
      }
    }

    function renderReport() {
      if (!saved || !saved.plan) {
        renderQuiz();
        return;
      }
      const p = saved.plan;
      bodyEl.innerHTML = `
        <div class="planner-report-core">
          <span class="planner-core-tag">${p.tag}</span>
          <div class="planner-core-title">${p.headline}</div>
          <div class="planner-core-meta">
            <span>建议节奏：${p.dailyQuota}</span>
            <span>预计达标周期：${p.eta}</span>
          </div>
        </div>

        <div class="planner-report-section">
          <h4>一、你的现状与评估分析</h4>
          <p>${p.summary}</p>
        </div>

        <div class="planner-report-section">
          <h4>二、先学什么、后学什么（分阶段路线）</h4>
          <ul>
            ${p.phases.map((item) => `<li>${item}</li>`).join("")}
          </ul>
        </div>

        <div class="planner-report-section">
          <h4>三、怎么用好本系统（高效使用说明）</h4>
          <ul>
            <li><strong>题库板块</strong>：支持按章节、未做题、错题筛选，建议按上方「建议节奏」定量练习；每题提交后请细看解析。</li>
            <li><strong>学习板块</strong>：已内置高频考点自动高亮与顶部全局秒搜，遇到不懂的疾病、药理或化验值直接搜关键词。</li>
            <li><strong>复习板块</strong>：做错的题会自动进入 FSRS 记忆曲线闪卡，每天花 5–10 分钟清完到期卡片，防遗忘效果最好。</li>
            <li><strong>右侧七彩笔</strong>：点开右侧悬浮「笔记」图标，可随时用 7 色荧光笔标重点或手写批注，自动按页缓存不丢失。</li>
            <li><strong>每日 5 题打卡</strong>：每天只要做对 5 道题即可点亮上方连胜打卡，先把“不断档”坚持下来，你就已经成功一半。</li>
          </ul>
        </div>

        <div class="planner-report-footer">
          <span>本方案已永久保存在当前浏览器，不影响你的刷题与学习进度。</span>
          <button type="button" class="btn btn-sm" id="plannerResetBtn">重新评估</button>
        </div>
      `;

      const resetBtn = document.getElementById("plannerResetBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          draftAnswers = {};
          stepIndex = 0;
          renderQuiz();
        });
      }
    }

    function toggleOpen() {
      isOpen = !isOpen;
      bodyEl.classList.toggle("hidden", !isOpen);
      updateCollapsedHeader();
      if (isOpen) {
        if (saved && saved.plan) renderReport();
        else renderQuiz();
      }
    }

    header.addEventListener("click", (e) => {
      if (e.target.closest && e.target.closest("#plannerToggleBtn")) return;
      toggleOpen();
    });
    toggleBtn.addEventListener("click", toggleOpen);

    updateCollapsedHeader();
  }

  window.initStudyPlanner = initStudyPlanner;
})();
