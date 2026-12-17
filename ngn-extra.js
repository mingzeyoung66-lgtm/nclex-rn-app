// High-Yield NGN Expansion: 2 Complete 6-Step Unfolding Case Studies (12 Qs) + 4 Stand-Alone Bow-Tie Items
(function () {
  if (!Array.isArray(window.NCLEX_QUESTIONS)) window.NCLEX_QUESTIONS = [];
  const baseIndex = window.NCLEX_QUESTIONS.length;

  const extraNgn = [
    // ==================== NGN 6-Step Case 1: Post-ORIF Acute Pulmonary Embolism ====================
    {
      id: "NGN-CASE-PE-01",
      index: baseIndex + 1,
      format: "NGN",
      questionType: "ngn",
      type: "sata",
      rawType: "NGN 6-Step · Recognize Cues",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "NGN 6步病例 · 肺栓塞",
      subject: "呼吸与循环急症",
      difficulty: 4,
      caseId: "CASE-PE-01",
      caseStage: 1,
      stem: "【Step 1 / 6 · Recognize Cues 识别线索】The nurse reviews the client's electronic health record at 1430. Which clinical findings require immediate follow-up by the nurse? Select all that apply.",
      parts: [{
        label: "选择需要立即跟进的异常线索",
        options: [
          "SpO2 dropped from 97% to 88% on room air",
          "Sudden-onset pleuritic chest pain (8/10) and dyspnea",
          "Heart rate increased from 78/min to 124/min",
          "Blood pressure 118/74 mmHg",
          "Right calf swelling, warmth, and tenderness on palpation",
          "Surgical incision on right hip clean, dry, and intact"
        ],
        keys: [0, 1, 2, 4],
        n: null
      }],
      options: [
        "SpO2 dropped from 97% to 88% on room air",
        "Sudden-onset pleuritic chest pain (8/10) and dyspnea",
        "Heart rate increased from 78/min to 124/min",
        "Blood pressure 118/74 mmHg",
        "Right calf swelling, warmth, and tenderness on palpation",
        "Surgical incision on right hip clean, dry, and intact"
      ],
      correct: [0, 1, 2, 4],
      rule: "plus",
      rationaleEn: "【解题策略 · 识别线索】术后 3 天出现急性低氧 (SpO2 88%)、胸膜性胸痛、心动过速 (124/min) 及右侧小腿肿胀压痛（DVT 典型征象），高度指向急性肺栓塞 (PE)。血压 118/74 与切口干燥清洁属正常/预期表现，无需紧急干预。\n\nAcute hypoxemia, pleuritic chest pain, tachycardia, and unilateral calf swelling/warmth are classic red-flag cues for deep vein thrombosis (DVT) complicated by pulmonary embolism (PE).",
      records: [
        ["Nurses' Notes", "Day 3 post-op right hip ORIF. 64-year-old client has been reluctant to ambulate due to pain.\n1430: Client suddenly calls out reporting sharp right-sided chest pain (8/10) worse on inspiration, severe shortness of breath, and feeling 'like I can't catch my breath.' Appears anxious and diaphoretic. Right calf is visibly swollen (+3 cm vs left), warm, and tender. Right hip incision is clean, dry, and intact."],
        ["Vital Signs", "0800: T 37.0°C, HR 78, RR 16, BP 124/76, SpO2 97% (RA)\n1430: T 37.2°C, HR 124, RR 28, BP 118/74, SpO2 88% (RA)"]
      ]
    },
    {
      id: "NGN-CASE-PE-02",
      index: baseIndex + 2,
      format: "NGN",
      questionType: "ngn",
      type: "single",
      rawType: "NGN 6-Step · Analyze Cues",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "NGN 6步病例 · 肺栓塞",
      subject: "呼吸与循环急症",
      difficulty: 4,
      caseId: "CASE-PE-01",
      caseStage: 2,
      stem: "【Step 2 / 6 · Analyze Cues 分析线索】Based on the client's postoperative history and current assessment findings, which complication is the client most likely experiencing?",
      parts: [{
        label: "最可能的急性并发症",
        options: [
          "Acute pulmonary embolism (PE)",
          "Postoperative wound infection",
          "Fat embolism syndrome with petechial rash",
          "Hospital-acquired bacterial pneumonia"
        ],
        keys: [0],
        n: 1
      }],
      options: [
        "Acute pulmonary embolism (PE)",
        "Postoperative wound infection",
        "Fat embolism syndrome with petechial rash",
        "Hospital-acquired bacterial pneumonia"
      ],
      correct: [0],
      rule: "0/1",
      rationaleEn: "【解题策略 · 分析线索】髋部 ORIF 术后卧床 + 单侧小腿肿热痛 (DVT) + 突发胸痛/低氧/心动过速 = 急性肺栓塞 (PE)。脂肪栓塞多发生在长骨骨折后 24–48h 且伴胸部/结膜瘀点与神经症状；肺炎通常有发热、脓痰与肺部湿啰音。\n\nUnilateral calf swelling (DVT) combined with sudden pleuritic chest pain, tachypnea, tachycardia, and hypoxemia strongly indicates acute PE.",
      records: [
        ["Clinical Summary", "64-year-old, Day 3 post-op right hip ORIF. Sudden pleuritic chest pain (8/10), HR 124, RR 28, SpO2 88% on RA, right calf swollen/warm/tender."]
      ]
    },
    {
      id: "NGN-CASE-PE-03",
      index: baseIndex + 3,
      format: "NGN",
      questionType: "ngn",
      type: "multi",
      rawType: "NGN 6-Step · Prioritize Hypotheses",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "NGN 6步病例 · 肺栓塞",
      subject: "呼吸与循环急症",
      difficulty: 4,
      caseId: "CASE-PE-01",
      caseStage: 3,
      stem: "【Step 3 / 6 · Prioritize Hypotheses 确立优先假设】Complete the following sentence by choosing the correct options for each part: The client is at highest risk for [Part 1] primarily due to [Part 2].",
      parts: [
        {
          label: "Part 1 · 最高风险 (Highest Risk)",
          options: ["Impaired gas exchange and hemodynamic collapse", "Urinary tract infection", "Hyperglycemic hyperosmolar state"],
          keys: [0],
          n: 1
        },
        {
          label: "Part 2 · 核心病理机制 (Primary Cause)",
          options: ["Pulmonary arterial obstruction from a dislodged venous thrombus", "Excessive IV fluid administration", "Postoperative opioid-induced constipation"],
          keys: [0],
          n: 1
        }
      ],
      options: [],
      correct: [],
      rule: "0/1",
      rationaleEn: "【解题策略 · 因果匹配】血栓从下肢深静脉脱落栓塞肺动脉，直接导致 V/Q 比例失调（气体交换受损）和右心室后负荷骤增（血流动力学崩溃）。\n\nA dislodged DVT obstructs pulmonary arterial blood flow, causing severe V/Q mismatch, hypoxemia, and potential right ventricular failure.",
      records: [
        ["Clinical Summary", "Suspected acute PE following right hip ORIF. SpO2 88%, HR 124, RR 28."]
      ]
    },
    {
      id: "NGN-CASE-PE-04",
      index: baseIndex + 4,
      format: "NGN",
      questionType: "ngn",
      type: "sata",
      rawType: "NGN 6-Step · Generate Solutions",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "NGN 6步病例 · 肺栓塞",
      subject: "呼吸与循环急症",
      difficulty: 5,
      caseId: "CASE-PE-01",
      caseStage: 4,
      stem: "【Step 4 / 6 · Generate Solutions 制定干预方案】Which provider prescriptions and nursing interventions should the nurse anticipate as INDICATED? Select all that apply.",
      parts: [{
        label: "选择推荐的护理与医疗干预 (Indicated)",
        options: [
          "Elevate head of bed to High-Fowler position and apply supplemental oxygen",
          "Prepare for STAT CT pulmonary angiography (CTPA)",
          "Initiate IV unfractionated heparin infusion per protocol",
          "Massage the client's right calf to relieve swelling and discomfort",
          "Maintain strict bed rest until anticoagulation is therapeutic",
          "Encourage immediate vigorous ambulation in the hallway"
        ],
        keys: [0, 1, 2, 4],
        n: null
      }],
      options: [
        "Elevate head of bed to High-Fowler position and apply supplemental oxygen",
        "Prepare for STAT CT pulmonary angiography (CTPA)",
        "Initiate IV unfractionated heparin infusion per protocol",
        "Massage the client's right calf to relieve swelling and discomfort",
        "Maintain strict bed rest until anticoagulation is therapeutic",
        "Encourage immediate vigorous ambulation in the hallway"
      ],
      correct: [0, 1, 2, 4],
      rule: "plus",
      rationaleEn: "【解题策略 · 区分推荐与禁忌】PE 急救：高半卧位 + 吸氧改善氧合、急查 CTPA 确诊、静滴肝素抗凝、急性期严格卧床。绝对禁忌 (Contraindicated)：按摩患肢或剧烈活动（会导致更多血栓脱落引发致命性大面积肺栓塞）。\n\nHigh-Fowler position, O2 therapy, CTPA, IV heparin, and bed rest are indicated. Massaging the calf or ambulating risks dislodging additional clots.",
      records: [
        ["Provider Orders Pending", "Rapid Response Team notified. Client remains dyspneic on room air."]
      ]
    },
    {
      id: "NGN-CASE-PE-05",
      index: baseIndex + 5,
      format: "NGN",
      questionType: "ngn",
      type: "single",
      rawType: "NGN 6-Step · Take Action",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "NGN 6步病例 · 肺栓塞",
      subject: "呼吸与循环急症",
      difficulty: 5,
      caseId: "CASE-PE-01",
      caseStage: 5,
      stem: "【Step 5 / 6 · Take Action 采取行动】The nurse enters the room and observes SpO2 88% and RR 28/min. Which action should the nurse perform FIRST?",
      parts: [{
        label: "第一步最优先行动",
        options: [
          "Raise the head of the bed and apply supplemental oxygen",
          "Draw blood for a D-dimer and baseline aPTT",
          "Call the radiology department to schedule a CT scan",
          "Obtain a written informed consent for thrombolytic therapy"
        ],
        keys: [0],
        n: 1
      }],
      options: [
        "Raise the head of the bed and apply supplemental oxygen",
        "Draw blood for a D-dimer and baseline aPTT",
        "Call the radiology department to schedule a CT scan",
        "Obtain a written informed consent for thrombolytic therapy"
      ],
      correct: [0],
      rule: "0/1",
      rationaleEn: "【解题策略 · ABC 气道呼吸第一】面对已明确的低氧血症 (SpO2 88%) 与呼吸窘迫，护士独立且最优先的第一步是抬高床头 + 立即给氧，之后再抽血、通知医生与安排检查。\n\nUsing ABC prioritization, addressing acute hypoxemia by elevating the HOB and applying oxygen is the immediate first nursing action.",
      records: [
        ["Vital Signs (1432)", "HR 126, RR 28, BP 116/72, SpO2 88% on room air."]
      ]
    },
    {
      id: "NGN-CASE-PE-06",
      index: baseIndex + 6,
      format: "NGN",
      questionType: "ngn",
      type: "sata",
      rawType: "NGN 6-Step · Evaluate Outcomes",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "NGN 6步病例 · 肺栓塞",
      subject: "呼吸与循环急症",
      difficulty: 4,
      caseId: "CASE-PE-01",
      caseStage: 6,
      stem: "【Step 6 / 6 · Evaluate Outcomes 评估结果】Four hours after initiating O2 therapy and IV heparin infusion, the nurse reassesses the client. Which findings indicate a POSITIVE response to treatment? Select all that apply.",
      parts: [{
        label: "选择提示治疗有效的指标",
        options: [
          "SpO2 increased to 95% on 4 L/min nasal cannula",
          "Heart rate decreased from 124/min to 88/min",
          "Respiratory rate decreased from 28/min to 18/min",
          "aPTT is 118 seconds (control 30 seconds) with new epistaxis",
          "Client reports chest pain decreased from 8/10 to 2/10"
        ],
        keys: [0, 1, 2, 4],
        n: null
      }],
      options: [
        "SpO2 increased to 95% on 4 L/min nasal cannula",
        "Heart rate decreased from 124/min to 88/min",
        "Respiratory rate decreased from 28/min to 18/min",
        "aPTT is 118 seconds (control 30 seconds) with new epistaxis",
        "Client reports chest pain decreased from 8/10 to 2/10"
      ],
      correct: [0, 1, 2, 4],
      rule: "plus",
      rationaleEn: "【解题策略 · 评估疗效与毒性】血氧升至 95%、心率/呼吸回落、胸痛明显减轻均说明治疗有效。但 aPTT 118 秒（远超正常 1.5–2.5 倍目标 45–75 秒）伴鼻出血提示肝素过量出血风险，需立即暂停肝素并汇报医生（拮抗剂：鱼精蛋白 Protamine sulfate）。\n\nImproved oxygenation, normalized vital signs, and reduced pain show positive response. An aPTT of 118 sec with epistaxis indicates supratherapeutic anticoagulation and bleeding risk.",
      records: [
        ["Reassessment (1830)", "SpO2 95% on 4 L/min NC, HR 88, RR 18, BP 122/76, pain 2/10. Lab: aPTT 118 sec; mild epistaxis noted."]
      ]
    },

    // ==================== NGN 6-Step Case 2: Diabetic Ketoacidosis (DKA) ====================
    {
      id: "NGN-CASE-DKA-01",
      index: baseIndex + 7,
      format: "NGN",
      questionType: "ngn",
      type: "sata",
      rawType: "NGN 6-Step · Recognize Cues",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "NGN 6步病例 · 酮症酸中毒",
      subject: "内分泌急症",
      difficulty: 4,
      caseId: "CASE-DKA-02",
      caseStage: 1,
      stem: "【Step 1 / 6 · Recognize Cues 识别线索】A 22-year-old client with Type 1 DM presents to the ED after stopping insulin for 2 days due to a viral illness. Which assessment findings are consistent with Diabetic Ketoacidosis (DKA)? Select all that apply.",
      parts: [{
        label: "选择符合 DKA 的关键线索",
        options: [
          "Blood glucose 542 mg/dL (30.1 mmol/L)",
          "Arterial pH 7.21, HCO3 14 mEq/L",
          "Deep, rapid respirations (Kussmaul respirations) with fruity breath odor",
          "Dry mucous membranes, poor skin turgor, BP 92/54 mmHg",
          "Serum sodium 140 mEq/L (WNL)"
        ],
        keys: [0, 1, 2, 3],
        n: null
      }],
      options: [
        "Blood glucose 542 mg/dL (30.1 mmol/L)",
        "Arterial pH 7.21, HCO3 14 mEq/L",
        "Deep, rapid respirations (Kussmaul respirations) with fruity breath odor",
        "Dry mucous membranes, poor skin turgor, BP 92/54 mmHg",
        "Serum sodium 140 mEq/L (WNL)"
      ],
      correct: [0, 1, 2, 3],
      rule: "plus",
      rationaleEn: "【解题策略 · 识别 DKA 典型四联征】高血糖 (>250) + 代谢性酸中毒 (pH <7.3, HCO3 <15) + Kussmaul 深快呼吸伴烂苹果味 + 渗透性利尿导致的严重脱水低血压。血钠 140 属正常范围 (WNL)。\n\nHyperglycemia, metabolic acidosis, Kussmaul respirations with acetone breath, and severe dehydration/hypotension are hallmark cues of DKA.",
      records: [
        ["ED Triage Note", "22-year-old with Type 1 DM. Stopped taking insulin 48h ago due to nausea/vomiting. Lethargic, fruity breath odor, deep rapid breathing (RR 32), dry mucous membranes."],
        ["Labs & Vitals", "BP 92/54, HR 122, RR 32, T 37.6°C. Glucose 542 mg/dL, ABG pH 7.21, PaCO2 26, HCO3 14, K+ 5.2 mEq/L, Na+ 140 mEq/L, Urine ketones: Large."]
      ]
    },
    {
      id: "NGN-CASE-DKA-02",
      index: baseIndex + 8,
      format: "NGN",
      questionType: "ngn",
      type: "single",
      rawType: "NGN 6-Step · Analyze Cues",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "NGN 6步病例 · 酮症酸中毒",
      subject: "内分泌急症",
      difficulty: 4,
      caseId: "CASE-DKA-02",
      caseStage: 2,
      stem: "【Step 2 / 6 · Analyze Cues 分析线索】The client's initial serum potassium is 5.2 mEq/L. How should the nurse interpret this value in the context of DKA?",
      parts: [{
        label: "正确解读当前血钾 5.2 mEq/L",
        options: [
          "Acidosis shifts potassium out of cells into blood, masking a total-body potassium deficit that will drop rapidly once insulin starts",
          "The client has true potassium overload and will never require potassium replacement",
          "The lab sample must be hemolyzed because DKA always presents with hypokalemia",
          "Hyperkalemia indicates the client does not have DKA"
        ],
        keys: [0],
        n: 1
      }],
      options: [
        "Acidosis shifts potassium out of cells into blood, masking a total-body potassium deficit that will drop rapidly once insulin starts",
        "The client has true potassium overload and will never require potassium replacement",
        "The lab sample must be hemolyzed because DKA always presents with hypokalemia",
        "Hyperkalemia indicates the client does not have DKA"
      ],
      correct: [0],
      rule: "0/1",
      rationaleEn: "【解题策略 · DKA 血钾陷阱（必考！）】酸中毒时 H+ 进入细胞、K+ 移出细胞，导致初期血钾假性正常或偏高 (5.2)。一旦开始静滴胰岛素，K+ 迅速回流细胞内，极易引发致命性低钾血症！\n\nIn DKA, acidosis shifts K+ extracellularly, masking total-body depletion. IV insulin drives K+ back into cells, causing rapid hypokalemia.",
      records: [
        ["Laboratory Results", "Glucose 542 mg/dL, pH 7.21, HCO3 14, K+ 5.2 mEq/L."]
      ]
    },
    {
      id: "NGN-CASE-DKA-03",
      index: baseIndex + 9,
      format: "NGN",
      questionType: "ngn",
      type: "single",
      rawType: "NGN 6-Step · Prioritize Hypotheses",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "NGN 6步病例 · 酮症酸中毒",
      subject: "内分泌急症",
      difficulty: 5,
      caseId: "CASE-DKA-02",
      caseStage: 3,
      stem: "【Step 3 / 6 · Prioritize Hypotheses 确立优先顺序】Which life-threatening problem requires the FIRST immediate intervention upon the client's arrival?",
      parts: [{
        label: "最优先抢救目标",
        options: [
          "Hypovolemic shock / severe dehydration (BP 92/54, HR 122)",
          "Mildly elevated temperature (37.6°C)",
          "Lack of knowledge regarding sick-day insulin rules",
          "Risk for impaired skin integrity"
        ],
        keys: [0],
        n: 1
      }],
      options: [
        "Hypovolemic shock / severe dehydration (BP 92/54, HR 122)",
        "Mildly elevated temperature (37.6°C)",
        "Lack of knowledge regarding sick-day insulin rules",
        "Risk for impaired skin integrity"
      ],
      correct: [0],
      rule: "0/1",
      rationaleEn: "【解题策略 · DKA 抢救顺序铁律】1. 补液扩容 (0.9% NS) 恢复循环灌注 → 2. 静滴 Regular Insulin 降糖消酮 → 3. 严密监测并补钾。健康教育 (sick-day rules) 等病情稳定出院前再做。\n\nFluid resuscitation with 0.9% NaCl to restore intravascular volume and tissue perfusion is always the #1 priority in DKA.",
      records: [
        ["Vital Signs", "BP 92/54 mmHg, HR 122/min, RR 32/min, capillary refill 4 sec."]
      ]
    },
    {
      id: "NGN-CASE-DKA-04",
      index: baseIndex + 10,
      format: "NGN",
      questionType: "ngn",
      type: "sata",
      rawType: "NGN 6-Step · Generate Solutions",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "NGN 6步病例 · 酮症酸中毒",
      subject: "内分泌急症",
      difficulty: 5,
      caseId: "CASE-DKA-02",
      caseStage: 4,
      stem: "【Step 4 / 6 · Generate Solutions 制定干预方案】Which provider orders should the nurse anticipate for DKA management? Select all that apply.",
      parts: [{
        label: "选择预期的标准 DKA 抢救医嘱",
        options: [
          "0.9% Sodium Chloride (Normal Saline) IV bolus 1,000 mL over 1 hour",
          "Regular insulin continuous IV infusion via smart pump",
          "Continuous cardiac telemetry monitoring",
          "Hourly point-of-care blood glucose checks",
          "Administer Insulin Glargine (Lantus) IV push STAT"
        ],
        keys: [0, 1, 2, 3],
        n: null
      }],
      options: [
        "0.9% Sodium Chloride (Normal Saline) IV bolus 1,000 mL over 1 hour",
        "Regular insulin continuous IV infusion via smart pump",
        "Continuous cardiac telemetry monitoring",
        "Hourly point-of-care blood glucose checks",
        "Administer Insulin Glargine (Lantus) IV push STAT"
      ],
      correct: [0, 1, 2, 3],
      rule: "plus",
      rationaleEn: "【解题策略 · 只有 Regular Insulin 能走静脉！】Lantus (Glargine) 绝对禁止静脉注射。DKA 标准方案：0.9% NS 扩容 + Regular Insulin 静滴 + 心电监护（防血钾波动致心律失常）+ 每小时测血糖。\n\nOnly Regular insulin can be given IV. Isotonic saline, continuous telemetry, and hourly glucose monitoring are essential in DKA.",
      records: [
        ["Current Status", "Large-bore IV access established. Awaiting initial DKA protocol orders."]
      ]
    },
    {
      id: "NGN-CASE-DKA-05",
      index: baseIndex + 11,
      format: "NGN",
      questionType: "ngn",
      type: "single",
      rawType: "NGN 6-Step · Take Action",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "NGN 6步病例 · 酮症酸中毒",
      subject: "内分泌急症",
      difficulty: 5,
      caseId: "CASE-DKA-02",
      caseStage: 5,
      stem: "【Step 5 / 6 · Take Action 采取行动】Three hours into IV Regular insulin therapy, blood glucose drops to 230 mg/dL (12.8 mmol/L) and serum K+ is now 3.6 mEq/L. Urine output is 60 mL/hr. Which IV fluid change should the nurse anticipate?",
      parts: [{
        label: "血糖降至 230 时的补液调整",
        options: [
          "Change IV fluid to D5 0.45% NaCl with KCl added while continuing low-dose IV insulin",
          "Stop IV insulin immediately and discharge the client",
          "Administer 20 mEq KCl IV push over 2 minutes",
          "Switch to sterile water IV infusion"
        ],
        keys: [0],
        n: 1
      }],
      options: [
        "Change IV fluid to D5 0.45% NaCl with KCl added while continuing low-dose IV insulin",
        "Stop IV insulin immediately and discharge the client",
        "Administer 20 mEq KCl IV push over 2 minutes",
        "Switch to sterile water IV infusion"
      ],
      correct: [0],
      rule: "0/1",
      rationaleEn: "【解题策略 · 250 mg/dL 转折点】当 DKA 患者血糖降至 200–250 mg/dL 时，需把补液换成含糖液 (D5 0.45% NS) 以防低血糖和脑水肿，同时继续小剂量胰岛素直到酮症酸中毒完全纠正；尿量正常 (>30 mL/h) 且血钾下降时应稀释静滴补钾（严禁 IV push KCl！）。\n\nOnce glucose reaches ≤250 mg/dL, dextrose-containing fluid (D5 0.45% NS) with potassium is added to prevent hypoglycemia and cerebral edema while continuing insulin to clear ketones.",
      records: [
        ["3-Hour Update", "Glucose 230 mg/dL, K+ 3.6 mEq/L, pH 7.31, Urine output 60 mL/hr."]
      ]
    },
    {
      id: "NGN-CASE-DKA-06",
      index: baseIndex + 12,
      format: "NGN",
      questionType: "ngn",
      type: "sata",
      rawType: "NGN 6-Step · Evaluate Outcomes",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "NGN 6步病例 · 酮症酸中毒",
      subject: "内分泌急症",
      difficulty: 4,
      caseId: "CASE-DKA-02",
      caseStage: 6,
      stem: "【Step 6 / 6 · Evaluate Outcomes 评估出院宣教】Before discharge, the nurse teaches the client 'sick-day rules' to prevent future DKA. Which statements by the client indicate EFFECTIVE understanding? Select all that apply.",
      parts: [{
        label: "选择说明患者已掌握生病日原则的表述",
        options: [
          "I will never skip my basal insulin even if I am sick and not eating.",
          "I will check my blood glucose every 4 hours and test urine for ketones if glucose is >240 mg/dL.",
          "I will drink sugar-free fluids every hour to stay hydrated.",
          "I will stop all insulin whenever I have nausea or vomiting.",
          "I will contact my provider if I have persistent vomiting or moderate-to-large ketones."
        ],
        keys: [0, 1, 2, 4],
        n: null
      }],
      options: [
        "I will never skip my basal insulin even if I am sick and not eating.",
        "I will check my blood glucose every 4 hours and test urine for ketones if glucose is >240 mg/dL.",
        "I will drink sugar-free fluids every hour to stay hydrated.",
        "I will stop all insulin whenever I have nausea or vomiting.",
        "I will contact my provider if I have persistent vomiting or moderate-to-large ketones."
      ],
      correct: [0, 1, 2, 4],
      rule: "plus",
      rationaleEn: "【解题策略 · 糖尿病 Sick-Day Rules 必考】生病应激会升高血糖，绝对不能停用胰岛素！要每 4 小时测血糖、血糖 >240 测尿酮体、多喝无糖液体防脱水、持续呕吐或酮体中重度阳性立即就医。\n\nSick-day rules: never omit insulin, monitor glucose q4h, check ketones if >240 mg/dL, stay hydrated, and notify provider for persistent vomiting or ketones.",
      records: [
        ["Discharge Teaching", "DKA resolved (pH 7.39, anion gap closed). Transitioned to subcutaneous insulin."]
      ]
    },

    // ==================== 4 Stand-Alone Bow-Tie Items (三栏领结题) ====================
    {
      id: "NGN-BOWTIE-01",
      index: baseIndex + 13,
      format: "NGN",
      questionType: "ngn",
      type: "bowtie",
      bowtie: true,
      rawType: "NGN Bow-Tie 领结题",
      domain: "Maternal & Child Health",
      domainZh: "妇儿护理",
      chapter: "NGN 领结题 · 硫酸镁中毒",
      subject: "产科危急症",
      difficulty: 5,
      stem: "【NGN Bow-Tie 领结题】A 29-year-old client at 36 weeks gestation with severe preeclampsia is receiving IV magnesium sulfate. Complete the Bow-Tie diagram by selecting 2 Actions to Take, 1 Potential Condition, and 2 Parameters to Monitor.",
      parts: [
        {
          label: "Actions to Take (选 2 项立即行动)",
          options: [
            "Discontinue the magnesium sulfate infusion immediately",
            "Prepare to administer IV calcium gluconate",
            "Increase the magnesium sulfate rate to prevent seizures",
            "Place the client flat in supine position",
            "Administer oral potassium chloride"
          ],
          keys: [0, 1],
          n: 2
        },
        {
          label: "Potential Condition (选 1 项最可能诊断)",
          options: [
            "Magnesium sulfate toxicity",
            "Placental abruption",
            "Postpartum hemorrhage",
            "Chorioamnionitis"
          ],
          keys: [0],
          n: 1
        },
        {
          label: "Parameters to Monitor (选 2 项核心监测)",
          options: [
            "Respiratory rate and oxygen saturation",
            "Deep tendon reflexes (DTRs) and hourly urine output",
            "Serum hemoglobin A1c",
            "Bowel sounds every 8 hours",
            "Fasting lipid panel"
          ],
          keys: [0, 1],
          n: 2
        }
      ],
      options: [],
      correct: [],
      rule: "0/1",
      rationaleEn: "【Bow-Tie 领结题解析】呼吸 10 次/分 (<12)、膝腱反射消失 (Absent DTRs)、尿量 18 mL/h (<30 mL/h) 是典型的「硫酸镁中毒」三联征！\n• 行动：立即停药 + 静脉给予拮抗剂葡萄糖酸钙 (Calcium gluconate)。\n• 监测：严密监测呼吸频率/血氧、深腱反射与每小时尿量。\n\nRR <12/min, absent DTRs, and oliguria (<30 mL/hr) confirm magnesium toxicity. Stop infusion immediately, give IV calcium gluconate, and monitor respirations, DTRs, and urine output.",
      records: [
        ["Nurses' Notes (2100)", "36 weeks gestation, severe preeclampsia on IV MgSO4 at 2 g/hr. Client is difficult to arouse, slurred speech, absent patellar deep tendon reflexes (0/4)."],
        ["Vital Signs & I&O", "BP 146/90, HR 72, RR 10/min, SpO2 91% on RA. Urine output: 18 mL over the past hour."]
      ]
    },
    {
      id: "NGN-BOWTIE-02",
      index: baseIndex + 14,
      format: "NGN",
      questionType: "ngn",
      type: "bowtie",
      bowtie: true,
      rawType: "NGN Bow-Tie 领结题",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "NGN 领结题 · 脓毒性休克",
      subject: "危重症护理",
      difficulty: 5,
      stem: "【NGN Bow-Tie 领结题】A 76-year-old client admitted with urosepsis becomes confused and hypotensive. Complete the Bow-Tie diagram (2 Actions · 1 Condition · 2 Parameters).",
      parts: [
        {
          label: "Actions to Take (选 2 项立即行动)",
          options: [
            "Obtain blood cultures ×2 then administer broad-spectrum IV antibiotics STAT",
            "Administer rapid isotonic crystalloid bolus (30 mL/kg 0.9% NS or LR)",
            "Delay antibiotics until urine culture returns in 48 hours",
            "Administer IV furosemide 40 mg STAT",
            "Place client in Trendelenburg and restrict all IV fluids"
          ],
          keys: [0, 1],
          n: 2
        },
        {
          label: "Potential Condition (选 1 项最可能诊断)",
          options: [
            "Septic shock",
            "Anaphylactic shock",
            "Neurogenic shock",
            "Autonomic dysreflexia"
          ],
          keys: [0],
          n: 1
        },
        {
          label: "Parameters to Monitor (选 2 项核心监测)",
          options: [
            "Mean arterial pressure (MAP ≥65 mmHg) and hourly urine output",
            "Serum lactate trend and level of consciousness",
            "Serum amylase and lipase",
            "Daily abdominal girth",
            "Thyroid-stimulating hormone (TSH)"
          ],
          keys: [0, 1],
          n: 2
        }
      ],
      options: [],
      correct: [],
      rule: "0/1",
      rationaleEn: "【Bow-Tie 领结题解析】尿路感染基础上出现高热 (39.1°C)、低血压 (78/46, MAP 57)、心动过速、乳酸 4.8 mmol/L、意识模糊 → 脓毒性休克 (Septic Shock)。\n• 1 小时集束化抢救：先抽血培养 → 立刻上广谱静脉抗生素 + 30 mL/kg 晶体液快速扩容。\n• 监测：MAP ≥65 mmHg、每小时尿量、乳酸下降趋势与意识状态。\n\nSepsis-1 hour bundle: blood cultures before broad-spectrum IV antibiotics, 30 mL/kg crystalloid bolus, and close monitoring of MAP (≥65), urine output, and lactate.",
      records: [
        ["Assessment", "76-year-old with indwelling catheter UTI. Newly confused andlethargic, warm flushed skin."],
        ["Vitals & Labs", "T 39.1°C, HR 128, RR 26, BP 78/46 (MAP 57), SpO2 93%. WBC 21,400/mm³, Serum lactate 4.8 mmol/L (normal <2.0)."]
      ]
    },
    {
      id: "NGN-BOWTIE-03",
      index: baseIndex + 15,
      format: "NGN",
      questionType: "ngn",
      type: "bowtie",
      bowtie: true,
      rawType: "NGN Bow-Tie 领结题",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "NGN 领结题 · 急性肺水肿",
      subject: "心血管急症",
      difficulty: 5,
      stem: "【NGN Bow-Tie 领结题】A 71-year-old client with heart failure develops severe dyspnea and pink frothy sputum at 0200. Complete the Bow-Tie diagram (2 Actions · 1 Condition · 2 Parameters).",
      parts: [
        {
          label: "Actions to Take (选 2 项立即行动)",
          options: [
            "Place in High-Fowler position with legs dependent and apply high-flow O2",
            "Administer IV furosemide (Lasix) as prescribed",
            "Infuse 1,000 mL 0.9% NaCl bolus over 30 minutes",
            "Place the client flat in supine position",
            "Encourage client to drink 500 mL of water"
          ],
          keys: [0, 1],
          n: 2
        },
        {
          label: "Potential Condition (选 1 项最可能诊断)",
          options: [
            "Acute decompensated heart failure / Pulmonary edema",
            "Tension pneumothorax",
            "Hypovolemic shock",
            "Acute pancreatitis"
          ],
          keys: [0],
          n: 1
        },
        {
          label: "Parameters to Monitor (选 2 项核心监测)",
          options: [
            "Lung sounds, SpO2, and work of breathing",
            "Hourly urine output, blood pressure, and serum potassium",
            "Serum bilirubin",
            "Visual acuity",
            "Head circumference"
          ],
          keys: [0, 1],
          n: 2
        }
      ],
      options: [],
      correct: [],
      rule: "0/1",
      rationaleEn: "【Bow-Tie 领结题解析】心衰病史 + 粉红色泡沫痰 (pink frothy sputum) + 双肺满布湿啰音 + 低氧 (SpO2 85%) = 急性左心衰伴急性肺水肿！\n• 行动：高半卧位双腿下垂（减少回心血量）+ 高流量吸氧 + 静脉呋塞米利尿。\n• 监测：肺部啰音/血氧、每小时尿量、血压及血钾（袢利尿剂排钾）。\n\nPink frothy sputum and diffuse bilateral crackles indicate acute pulmonary edema. Position upright with legs dependent, give O2 and IV furosemide, and monitor oxygenation, lung sounds, urine output, BP, and K+.",
      records: [
        ["Nurses' Notes (0200)", "71-year-old with HFrEF awakens gasping for air, coughing up pink frothy sputum. Bilateral crackles heard throughout all lung fields, JVD present."],
        ["Vital Signs", "BP 168/96, HR 118, RR 32, SpO2 85% on 2 L/min NC. BNP 1,850 pg/mL."]
      ]
    },
    {
      id: "NGN-BOWTIE-04",
      index: baseIndex + 16,
      format: "NGN",
      questionType: "ngn",
      type: "bowtie",
      bowtie: true,
      rawType: "NGN Bow-Tie 领结题",
      domain: "Pharmacology",
      domainZh: "药理学",
      chapter: "NGN 领结题 · 急性高钾血症",
      subject: "电解质与心电图急症",
      difficulty: 5,
      stem: "【NGN Bow-Tie 领结题】A 60-year-old client with acute kidney injury (AKI) has a STAT serum potassium of 6.8 mEq/L and peaked T waves on telemetry. Complete the Bow-Tie diagram (2 Actions · 1 Condition · 2 Parameters).",
      parts: [
        {
          label: "Actions to Take (选 2 项立即行动)",
          options: [
            "Administer IV calcium gluconate to stabilize cardiac membrane",
            "Administer IV Regular insulin with D50W to shift potassium into cells",
            "Administer IV potassium chloride 20 mEq",
            "Give oral spironolactone 50 mg",
            "Encourage orange juice and bananas"
          ],
          keys: [0, 1],
          n: 2
        },
        {
          label: "Potential Condition (选 1 项最可能诊断)",
          options: [
            "Severe hyperkalemia with cardiac toxicity",
            "Severe hypocalcemia",
            "Digitalis toxicity",
            "Metabolic alkalosis"
          ],
          keys: [0],
          n: 1
        },
        {
          label: "Parameters to Monitor (选 2 项核心监测)",
          options: [
            "Continuous ECG telemetry for resolution of peaked T waves / arrhythmias",
            "Repeat serum potassium and blood glucose (after IV insulin)",
            "Serum cholesterol",
            "Liver transaminases (ALT/AST)",
            "Urine specific gravity only"
          ],
          keys: [0, 1],
          n: 2
        }
      ],
      options: [],
      correct: [],
      rule: "0/1",
      rationaleEn: "【Bow-Tie 领结题解析】AKI 患者血钾 6.8 mEq/L + 心电图高尖 T 波 (peaked T waves) = 危及生命的急性高钾血症！\n• 行动：1. 静脉葡萄糖酸钙保护心肌细胞膜；2. 静脉 Regular Insulin + 葡萄糖 (D50W) 将钾迅速转入细胞内。\n• 监测：持续心电监护（观察 T 波与心律）+ 复查血钾与血糖（防胰岛素致低血糖）。\n\nK+ 6.8 with peaked T waves requires immediate IV calcium gluconate (cardioprotection) and IV Regular insulin + dextrose (intracellular K+ shift), followed by telemetry, repeat K+, and blood glucose monitoring.",
      records: [
        ["Telemetry & Labs", "60-year-old with oliguric AKI. Telemetry shows sinus rhythm with tall, peaked T waves and widening QRS. STAT BMP: K+ 6.8 mEq/L, Creatinine 4.9 mg/dL, BUN 68 mg/dL."]
      ]
    }
  ];

  extraNgn.forEach((q) => window.NCLEX_QUESTIONS.push(q));
})();
