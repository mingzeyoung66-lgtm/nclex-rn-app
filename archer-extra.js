// Archer Review Interactive NCLEX Workbook — High-Yield Mock NCLEX (25 Qs incl. 6-Step Burn NGN Case Study) + Willie's Stroke NGN Bow-Tie
(function () {
  if (!Array.isArray(window.NCLEX_QUESTIONS)) window.NCLEX_QUESTIONS = [];
  const baseIndex = window.NCLEX_QUESTIONS.length;

  const archerQuestions = [
    // ==================== 1. Archer Mock NCLEX Q1: Bacterial Meningitis / Kernig's Sign ====================
    {
      id: "ARCHER-MOCK-01",
      index: baseIndex + 1,
      format: "Traditional",
      questionType: "traditional",
      type: "single",
      rawType: "Archer Mock NCLEX · Single Choice",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "Archer 模考 · 神经系统",
      subject: "脑膜炎与体征鉴别",
      difficulty: 3,
      stem: "The emergency department (ED) nurse triages a client with suspected bacterial meningitis. The nurse plans on assessing the client for Kernig's sign. The nurse understands that this sign is positive when the client:",
      parts: [{
        label: "选择最准确的阳性表现",
        options: [
          "Reports pain when the knee is extended and the hip flexed.",
          "Has a stiff neck when the neck is flexed towards the chest.",
          "Develops forearm spasms when a blood pressure cuff is inflated on the upper arm.",
          "Reports pain in the calf when the foot is dorsiflexed."
        ],
        keys: [0],
        n: 1
      }],
      options: [
        "Reports pain when the knee is extended and the hip flexed.",
        "Has a stiff neck when the neck is flexed towards the chest.",
        "Develops forearm spasms when a blood pressure cuff is inflated on the upper arm.",
        "Reports pain in the calf when the foot is dorsiflexed."
      ],
      correct: [0],
      rule: "0/1",
      rationaleEn: "【核心解析】Kernig 征（凯尔尼格征）阳性：仰卧屈髋 90° 后伸直膝关节时，因牵拉发炎的脑膜和神经根而出现剧烈疼痛或阻力。B 项是 Brudzinski 征（屈颈时髋膝被动屈曲）；C 项是 Trousseau 征（低钙/低镁手足搐搦）；D 项是 Homan 征（DVT 参考征，已不推荐单凭其诊断）。\n\nChoice A is correct. Kernig's sign is positive if pain occurs upon extension of the knee with the hip flexed at 90 degrees, stretching inflamed meninges. B describes Brudzinski's sign, C describes Trousseau's sign (hypocalcemia), and D describes Homan's sign (DVT)."
    },

    // ==================== 2. Archer Mock NCLEX Q2: Hypothyroidism ====================
    {
      id: "ARCHER-MOCK-02",
      index: baseIndex + 2,
      format: "Traditional",
      questionType: "traditional",
      type: "single",
      rawType: "Archer Mock NCLEX · Single Choice",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "Archer 模考 · 内分泌系统",
      subject: "甲状腺功能减退",
      difficulty: 2,
      stem: "Which of the following is most consistent with a patient who has hypothyroidism?",
      parts: [{
        label: "选择最符合甲减的临床表现",
        options: [
          "Thin, anxious-appearing female with exophthalmos, rapid pulse, and complaints of diarrhea",
          "Slightly obese, perspiring female who complains of feeling cold all the time and frequent diarrhea",
          "Thin, perspiring male with a hoarse voice, facial edema, and a thick tongue with complaints of diarrhea",
          "Slightly obese female with periorbital edema who complains of cold intolerance, brittle hair, and dry skin"
        ],
        keys: [3],
        n: 1
      }],
      options: [
        "Thin, anxious-appearing female with exophthalmos, rapid pulse, and complaints of diarrhea",
        "Slightly obese, perspiring female who complains of feeling cold all the time and frequent diarrhea",
        "Thin, perspiring male with a hoarse voice, facial edema, and a thick tongue with complaints of diarrhea",
        "Slightly obese female with periorbital edema who complains of cold intolerance, brittle hair, and dry skin"
      ],
      correct: [3],
      rule: "0/1",
      rationaleEn: "【核心解析】甲减（Hypothyroidism）的核心是「全身低代谢」：体重增加/微胖、眶周水肿（黏液性水肿）、畏寒（cold intolerance）、毛发干脆、皮肤干燥、便秘、心动过缓。A 项突眼/消瘦/腹泻/心动过速是甲亢；B、C 项中的多汗和腹泻均不符合甲减。\n\nChoice D is correct. Hypothyroidism presents with low metabolic rate: weight gain, periorbital edema, cold intolerance, brittle hair, dry skin, and constipation. Exophthalmos, diaphoresis, and diarrhea point toward hyperthyroidism."
    },

    // ==================== 3. Archer Mock NCLEX Q3: Hyponatremia & D5W ====================
    {
      id: "ARCHER-MOCK-03",
      index: baseIndex + 3,
      format: "Traditional",
      questionType: "traditional",
      type: "single",
      rawType: "Archer Mock NCLEX · Lab & Pharmacology",
      domain: "Pharmacological Therapies",
      domainZh: "药物治疗",
      chapter: "Archer 模考 · 水电解质与补液",
      subject: "低钠血症与输液安全",
      difficulty: 3,
      stem: "The nurse is reviewing the client's laboratory data. Which current prescription should the nurse clarify with the primary healthcare provider (PHCP)?",
      parts: [{
        label: "选择需要向医生核实/质疑的医嘱",
        options: [
          "Dextrose 5% in water (D5W)",
          "Dexamethasone",
          "Digoxin",
          "Ergocalciferol"
        ],
        keys: [0],
        n: 1
      }],
      options: [
        "Dextrose 5% in water (D5W)",
        "Dexamethasone",
        "Digoxin",
        "Ergocalciferol"
      ],
      correct: [0],
      rule: "0/1",
      rationaleEn: "【核心解析】化验单显示低钠血症（Na+ 129 mEq/L，正常 135–145），其余血钾/血钙/肾功能正常。D5W 虽然在输液袋里是等渗的，但进入体内后葡萄糖迅速被代谢，剩下游离水变成「低渗液」，会进一步稀释血钠、加重低钠血症和脑水肿！因此必须向医生核实。地塞米松会保钠；地高辛主要盯血钾；维生素 D2 主要影响血钙。\n\nChoice A is correct. The client has hyponatremia (Na+ 129 mEq/L). D5W is isotonic in the bag but becomes hypotonic in the body once dextrose is metabolized, infusing free water that worsens hyponatremia."
      ,
      records: [
        ["Laboratory Results", "Sodium: 129 mEq/L (Ref: 135–145 mEq/L) [LOW]\nPotassium: 3.7 mEq/L (Ref: 3.5–5.0 mEq/L)\nCalcium: 9.4 mg/dL (Ref: 9.0–10.5 mg/dL)\nBUN: 12 mg/dL (Ref: 10–20 mg/dL)\nCreatinine: 1.0 mg/dL (Ref: 0.6–1.2 mg/dL)"]
      ]
    },

    // ==================== 4. Archer Mock NCLEX Q4: ABG Interpretation ====================
    {
      id: "ARCHER-MOCK-04",
      index: baseIndex + 4,
      format: "Traditional",
      questionType: "traditional",
      type: "single",
      rawType: "Archer Mock NCLEX · ABG Interpretation",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "Archer 模考 · 血气分析",
      subject: "ABG 酸碱平衡判读",
      difficulty: 3,
      stem: "A nurse is reviewing a client's arterial blood gas results and notes the following: pH 7.45, PCO2 of 30 mm Hg, and HCO3 of 22 mEq/L. Which of the following conditions do these results indicate?",
      parts: [{
        label: "选择正确的 ABG 判读结果",
        options: [
          "Metabolic acidosis, compensated",
          "Respiratory alkalosis, compensated",
          "Metabolic alkalosis, uncompensated",
          "Respiratory acidosis, uncompensated"
        ],
        keys: [1],
        n: 1
      }],
      options: [
        "Metabolic acidosis, compensated",
        "Respiratory alkalosis, compensated",
        "Metabolic alkalosis, uncompensated",
        "Respiratory acidosis, uncompensated"
      ],
      correct: [1],
      rule: "0/1",
      rationaleEn: "【核心解析】Archer 血气 3 步法：① pH 7.45 在正常范围（7.35–7.45）但偏向碱性（>7.40）→ 提示已完全代偿的碱中毒；② PCO2 30 mmHg（<35，偏低=呼吸性碱中毒），与 pH 偏碱方向一致 → 呼吸性碱中毒；③ HCO3 22 mEq/L 处于正常下限（正往低处代偿）且 pH 回到正常范围 → 完全代偿性呼吸性碱中毒。\n\nChoice B is correct. pH 7.45 is within normal range (compensated) on the alkalotic side (>7.40). Low PCO2 (30 mmHg) indicates respiratory alkalosis."
    },

    // ==================== 5. Archer Mock NCLEX Q5: Suspected PE Priority SATA ====================
    {
      id: "ARCHER-MOCK-05",
      index: baseIndex + 5,
      format: "Traditional",
      questionType: "traditional",
      type: "sata",
      rawType: "Archer Mock NCLEX · SATA",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "Archer 模考 · 呼吸急症",
      subject: "肺栓塞急救护理",
      difficulty: 4,
      stem: "The nurse is caring for a client with a suspected pulmonary embolism. After the nurse notifies the rapid response team, the nurse should perform which action? Select all that apply.",
      parts: [{
        label: "选择所有正确的紧急护理措施",
        options: [
          "Place the client in a left lateral Trendelenburg position",
          "Obtain vital signs",
          "Obtain a prescription for warfarin",
          "Place the client in the high-Fowler's position",
          "Obtain an order for a chest radiograph (x-ray)"
        ],
        keys: [1, 3],
        n: null
      }],
      options: [
        "Place the client in a left lateral Trendelenburg position",
        "Obtain vital signs",
        "Obtain a prescription for warfarin",
        "Place the client in the high-Fowler's position",
        "Obtain an order for a chest radiograph (x-ray)"
      ],
      correct: [1, 3],
      rule: "plus",
      rationaleEn: "【核心解析】疑似肺栓塞 (PE) 呼叫 RRT 后，护士应立即：① 测生命体征（评估缺氧、呼吸急促、心动过速与低血压，B 对）；② 置于高半卧位 High-Fowler's（最大程度扩张胸廓、改善氧合，D 对）。干扰项拆解：A 项左侧头低脚高位是「空气栓塞 (Air embolism)」专用体位；C 项华法林需 3–5 天起效，急性期用肝素/溶栓；E 项确诊 PE 用 CT 肺动脉造影 (CTPA) 而非胸片。\n\nChoices B and D are correct. Obtain vital signs to assess hypoxia/hemodynamics and place in high-Fowler's to maximize chest expansion. Left lateral Trendelenburg is for air embolism; warfarin takes 3–5 days; CT angiogram diagnoses PE."
    },

    // ==================== 6. Archer Mock NCLEX Q6: Lithium Toxicity Lab Highlight (NGN) ====================
    {
      id: "ARCHER-MOCK-06",
      index: baseIndex + 6,
      format: "NGN",
      questionType: "ngn",
      type: "sata",
      rawType: "NGN Highlight / Lab Follow-Up",
      domain: "Mental Health",
      domainZh: "精神心理",
      chapter: "Archer 模考 · 精神药理",
      subject: "锂盐中毒与化验判读",
      difficulty: 4,
      stem: "The nurse working in the clinic reviews laboratory data for a client prescribed lithium. Select all laboratory findings that require immediate follow-up.",
      parts: [{
        label: "选择所有需要立即跟进的异常化验项",
        options: [
          "White Blood Cell: 10,500/mm³ (Ref: 5,000–10,000/mm³)",
          "Sodium: 130 mEq/L (Ref: 135–145 mEq/L)",
          "Potassium: 3.7 mEq/L (Ref: 3.5–5.0 mEq/L)",
          "Blood Urea Nitrogen (BUN): 29 mg/dL (Ref: 10–20 mg/dL)",
          "Creatinine: 1.0 mg/dL (Ref: 0.6–1.2 mg/dL)",
          "Lithium Level: 1.5 mEq/L (Ref: 0.6–1.2 mEq/L)"
        ],
        keys: [1, 3, 5],
        n: null
      }],
      options: [
        "White Blood Cell: 10,500/mm³ (Ref: 5,000–10,000/mm³)",
        "Sodium: 130 mEq/L (Ref: 135–145 mEq/L)",
        "Potassium: 3.7 mEq/L (Ref: 3.5–5.0 mEq/L)",
        "Blood Urea Nitrogen (BUN): 29 mg/dL (Ref: 10–20 mg/dL)",
        "Creatinine: 1.0 mg/dL (Ref: 0.6–1.2 mg/dL)",
        "Lithium Level: 1.5 mEq/L (Ref: 0.6–1.2 mEq/L)"
      ],
      correct: [1, 3, 5],
      rule: "plus",
      rationaleEn: "【核心解析】锂盐 (Lithium) 治疗窗极窄（0.6–1.2 mEq/L），1.5 mEq/L 已达中毒水平！且锂与钠呈「反比关系」：低钠 (130) 和脱水 (BUN 29 升高) 会导致肾脏重吸收更多锂盐，迅速诱发锂中毒。大陷阱：WBC 10,500 轻度升高是锂盐的良性预期副作用（leukocytosis），不作为紧急中毒指征。\n\nSodium 130 (hyponatremia precipitates lithium toxicity), BUN 29 (dehydration), and Lithium 1.5 (toxic >1.2) require follow-up. Mild leukocytosis (WBC 10,500) is a benign expected effect of lithium."
    },

    // ==================== 7. Archer Mock NCLEX Q7: Infant VP Shunt Malfunction ====================
    {
      id: "ARCHER-MOCK-07",
      index: baseIndex + 7,
      format: "Traditional",
      questionType: "traditional",
      type: "single",
      rawType: "Archer Mock NCLEX · Pediatrics",
      domain: "Pediatrics",
      domainZh: "儿科护理",
      chapter: "Archer 模考 · 儿科神经",
      subject: "脑室腹腔分流术 (VP Shunt) 术后监测",
      difficulty: 3,
      stem: "The infant just finished surgery for the repair of a malfunctioning ventriculoperitoneal (VP) shunt. Which symptom would indicate to the nurse that a problem could be arising?",
      parts: [{
        label: "选择提示分流管故障/颅内压增高的早期表现",
        options: [
          "Increased urine output",
          "Depressed fontanelles",
          "Decreased heart rate",
          "Irritability"
        ],
        keys: [3],
        n: 1
      }],
      options: [
        "Increased urine output",
        "Depressed fontanelles",
        "Decreased heart rate",
        "Irritability"
      ],
      correct: [3],
      rule: "0/1",
      rationaleEn: "【核心解析】婴儿 VP 分流术后出现烦躁易激惹 (Irritability) 是颅内压增高 (Increased ICP) 或分流管堵塞的早期敏感征象！B 项囟门轻度凹陷反而是脑脊液引流通畅的表现（膨隆才提示高压）；C 项心动过缓是 Cushing 三联征的晚期表现，不是早期表现。\n\nChoice D is correct. Irritability is an early sign of increased ICP in an infant. Depressed fontanels indicate proper CSF drainage (bulging indicates increased ICP), and bradycardia is a late sign."
    },

    // ==================== 8. Archer Mock NCLEX Q8: Insulin Glargine SATA ====================
    {
      id: "ARCHER-MOCK-08",
      index: baseIndex + 8,
      format: "Traditional",
      questionType: "traditional",
      type: "sata",
      rawType: "Archer Mock NCLEX · Pharmacology SATA",
      domain: "Pharmacological Therapies",
      domainZh: "药物治疗",
      chapter: "Archer 模考 · 内分泌用药",
      subject: "甘精胰岛素 (Insulin Glargine) 宣教",
      difficulty: 3,
      stem: "The nurse is teaching a client about newly prescribed insulin glargine. The nurse recognizes the need for further instruction when the client makes which of the following statements? Select all that apply.",
      parts: [{
        label: "选择所有错误、需要进一步纠正的患者陈述",
        options: [
          "\"I will take this insulin right before my meals.\"",
          "\"I should roll this vial of insulin before removing it with the syringe.\"",
          "\"This insulin will help control my glucose for 24 hours.\"",
          "\"I can only inject this insulin into my abdomen.\"",
          "\"I'm glad to know I can mix this with my regular insulin.\""
        ],
        keys: [0, 1, 3, 4],
        n: null
      }],
      options: [
        "\"I will take this insulin right before my meals.\"",
        "\"I should roll this vial of insulin before removing it with the syringe.\"",
        "\"This insulin will help control my glucose for 24 hours.\"",
        "\"I can only inject this insulin into my abdomen.\"",
        "\"I'm glad to know I can mix this with my regular insulin.\""
      ],
      correct: [0, 1, 3, 4],
      rule: "plus",
      rationaleEn: "【核心解析】甘精胰岛素 (Glargine/Lantus) 必背 4 条铁律：① 长效基础胰岛素、无峰值 (No peak)、每日固定时间打一次管 24 小时（C 对，不选），不需要餐前打（A 错）；② 清亮溶液，不是混悬液，不需要像 NPH 那样搓匀（B 错）；③ 注射部位需轮换（腹部/大腿/上臂），不能只打腹部（D 错）；④ 绝对不能与任何其他胰岛素混合（E 错）。\n\nChoices A, B, D, and E require further instruction. Glargine is a clear, peakless, 24-hour basal insulin (C is correct) that is not tied to meals, not rolled, rotated across sites, and never mixed with other insulins."
    },

    // ==================== 9. Archer Mock NCLEX Q9: Postpartum Hemorrhage Assessment ====================
    {
      id: "ARCHER-MOCK-09",
      index: baseIndex + 9,
      format: "Traditional",
      questionType: "traditional",
      type: "single",
      rawType: "Archer Mock NCLEX · Maternity",
      domain: "Maternity",
      domainZh: "产科护理",
      chapter: "Archer 模考 · 产后并发症",
      subject: "产后出血 (PPH) 优先评估",
      difficulty: 3,
      stem: "The nurse is caring for a client who is six hours postpartum. The client informs the nurse that they have changed their peri-pad four times in the last six hours. The nurse should take which action?",
      parts: [{
        label: "选择最优先的护理行动",
        options: [
          "Document the finding as expected",
          "Massage the client's fundus",
          "Assess the client for hemorrhage",
          "Ambulate the client to the bathroom"
        ],
        keys: [2],
        n: 1
      }],
      options: [
        "Document the finding as expected",
        "Massage the client's fundus",
        "Assess the client for hemorrhage",
        "Ambulate the client to the bathroom"
      ],
      correct: [2],
      rule: "0/1",
      rationaleEn: "【核心解析】产后正常出血量为每 2 小时更换 1 片卫生巾（6 小时最多 3 片）。该产妇 6 小时已换 4 片，属于异常增多！按照护理程序 ADPIE，在尚未确认子宫是否松软（boggy）或出血量是否浸透前，第一步必须先「评估 (Assess)」产后出血（查宫底硬度/位置、恶露量及生命体征），确认宫缩乏力后再按摩宫底。\n\nChoice C is correct. Normal postpartum pad count is 1 pad every 2 hours. Exceeding this requires immediate assessment for postpartum hemorrhage before intervening (such as fundal massage)."
    },

    // ==================== 10. Archer Mock NCLEX Q10: MAOI & Tyramine ====================
    {
      id: "ARCHER-MOCK-10",
      index: baseIndex + 10,
      format: "Traditional",
      questionType: "traditional",
      type: "single",
      rawType: "Archer Mock NCLEX · Mental Health Pharm",
      domain: "Mental Health",
      domainZh: "精神心理",
      chapter: "Archer 模考 · 抗抑郁药",
      subject: "MAOI 与酪胺饮食禁忌",
      difficulty: 2,
      stem: "A nurse is conducting client teaching on a client receiving a monoamine oxidase inhibitor (MAOI) about his drug therapy. The client has demonstrated understanding by stating, \"I should avoid tyramine-containing foods, or I may go into a hypertensive crisis.\" When asked to list specific tyramine-containing foods, the client would be correct by including which food?",
      parts: [{
        label: "选择富含酪胺、必须忌口的食物",
        options: [
          "Cream cheese",
          "Swiss cheese",
          "Milk",
          "Ice cream"
        ],
        keys: [1],
        n: 1
      }],
      options: [
        "Cream cheese",
        "Swiss cheese",
        "Milk",
        "Ice cream"
      ],
      correct: [1],
      rule: "0/1",
      rationaleEn: "【核心解析】服用 MAOI 期间必须忌口「陈年、发酵、烟熏、腌制」的高酪胺 (Tyramine) 食物，否则易诱发高血压危象！瑞士奶酪 (Swiss cheese) 属于发酵陈年奶酪，富含酪胺；而奶油奶酪 (Cream cheese)、牛奶、冰淇淋均属未发酵乳制品，可安全食用。\n\nChoice B is correct. Aged/fermented cheeses like Swiss cheese are high in tyramine and must be avoided with MAOIs. Cream cheese, milk, and ice cream are unfermented and safe."
    },

    // ==================== 11. Archer Mock NCLEX Q11: 4-Client Prioritization ====================
    {
      id: "ARCHER-MOCK-11",
      index: baseIndex + 11,
      format: "Traditional",
      questionType: "traditional",
      type: "single",
      rawType: "Archer Mock NCLEX · Prioritization",
      domain: "Management of Care",
      domainZh: "护理管理",
      chapter: "Archer 模考 · 优先级排序",
      subject: "多患者接班优先顺序",
      difficulty: 3,
      stem: "The nurse is caring for a group of four clients: (1) 65-year-old newly admitted with acute coronary syndrome (ACS) on a heparin infusion; (2) 51-year-old with discharge prescriptions after HF exacerbation who has questions; (3) 46-year-old 2 days post-op vaginal hysterectomy reporting burning at the indwelling catheter site; (4) 31-year-old 3 days post-op requiring a sterile dressing change. Which order correctly ranks these clients from highest to lowest priority?",
      parts: [{
        label: "选择从最高优先级到最低优先级的正确顺序",
        options: [
          "1 → 3 → 4 → 2",
          "1 → 4 → 3 → 2",
          "3 → 1 → 4 → 2",
          "1 → 2 → 3 → 4"
        ],
        keys: [0],
        n: 1
      }],
      options: [
        "1 → 3 → 4 → 2",
        "1 → 4 → 3 → 2",
        "3 → 1 → 4 → 2",
        "1 → 2 → 3 → 4"
      ],
      correct: [0],
      rule: "0/1",
      rationaleEn: "【核心解析】优先级排序黄金法则（危及生命/不稳定 > 新发症状/感染 > 常规操作 > 稳定出院宣教）：① 新入院 ACS 伴肝素静滴（最不稳定、高危出血/心梗）；② 术后 2 天导尿管灼痛（提示感染或导管问题）；③ 术后 3 天常规无菌换药；④ 准备出院的心衰患者（最稳定，仅需宣教）。\n\nOrder 1 → 3 → 4 → 2 is correct: unstable ACS on heparin drip first, then new urinary burning (possible infection), then routine sterile dressing change, and finally stable discharge teaching."
    },

    // ==================== 12. Archer Mock NCLEX Q12: Major Thermal Burn Initial Labs SATA ====================
    {
      id: "ARCHER-MOCK-12",
      index: baseIndex + 12,
      format: "Traditional",
      questionType: "traditional",
      type: "sata",
      rawType: "Archer Mock NCLEX · Burns SATA",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "Archer 模考 · 烧伤护理",
      subject: "大面积烧伤休克期化验改变",
      difficulty: 4,
      stem: "The nurse is caring for a client with a major thermal burn. Which initial laboratory abnormalities does the nurse anticipate in response to the burn? Select all that apply.",
      parts: [{
        label: "选择烧伤早期（复苏期）预期的化验异常",
        options: [
          "Hemodilution",
          "Hyperkalemia",
          "Metabolic acidosis",
          "Hyperglycemia",
          "Hemoconcentration"
        ],
        keys: [1, 2, 3, 4],
        n: null
      }],
      options: [
        "Hemodilution",
        "Hyperkalemia",
        "Metabolic acidosis",
        "Hyperglycemia",
        "Hemoconcentration"
      ],
      correct: [1, 2, 3, 4],
      rule: "plus",
      rationaleEn: "【核心解析】大面积烧伤早期（Emergent/Resuscitative Phase 0–48h）典型化验变化：① 高钾血症（细胞破坏释放大量 K+）；② 代谢性酸中毒（低灌注产乳酸 + 肾排酸障碍）；③ 高血糖（应激儿茶酚胺促肝糖原分解）；④ 血液浓缩 Hemoconcentration（血浆大量渗出至第三间隙，Hct 升高）。血液稀释 (Hemodilution) 出现在后期液体回吸收阶段。\n\nChoices B, C, D, and E are correct. Initial burn injury causes cell lysis (hyperkalemia), hypoperfusion (metabolic acidosis), stress response (hyperglycemia), and third-spacing fluid loss (hemoconcentration)."
    },

    // ==================== 13. Archer Mock NCLEX Q13: NGN Bow-Tie Hypoglycemia ====================
    {
      id: "ARCHER-MOCK-13",
      index: baseIndex + 13,
      format: "NGN",
      questionType: "ngn",
      type: "multi",
      rawType: "NGN Bow-Tie · Archer Mock NCLEX",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "Archer 模考 · NGN 领结题",
      subject: "胰岛素致严重低血糖急救",
      difficulty: 4,
      stem: "【NGN Bow-Tie 领结题】Review the client's electronic health record below. Complete the Bow-Tie by selecting the most likely Potential Condition, two (2) Actions to Take, and two (2) Parameters to Monitor.",
      parts: [
        {
          label: "中间 · 最可能诊断 (Potential Condition - 选 1 项)",
          options: [
            "Cerebrovascular accident",
            "Diabetic Ketoacidosis",
            "Hypoglycemia",
            "Vancomycin infusion reaction"
          ],
          keys: [2],
          n: 1
        },
        {
          label: "左侧 · 立即采取的措施 (Actions to Take - 选 2 项)",
          options: [
            "Keep client NPO until mental status improves",
            "Administer glucagon 1 mg IM",
            "Have the client drink 8 oz of skim milk",
            "Stop the vancomycin"
          ],
          keys: [0, 1],
          n: 2
        },
        {
          label: "右侧 · 重点监测指标 (Parameters to Monitor - 选 2 项)",
          options: [
            "Creatinine",
            "Glasgow coma scale",
            "Capillary blood glucose",
            "Urinary ketones"
          ],
          keys: [1, 2],
          n: 2
        }
      ],
      options: [],
      correct: [],
      rule: "0/1",
      rationaleEn: "【NGN 领结题解析】0845 注射速效赖脯胰岛素 (Lispro) 后未吃早餐，0950 出现苍白、大汗、嗜睡、言语含糊、定向障碍、血糖 41 mg/dL、GCS 13 → 典型严重低血糖 (Hypoglycemia)！因患者意识障碍/言语含糊有误吸风险，必须立即 NPO 禁食（绝不能喝牛奶！）并肌注胰高血糖素 Glucagon 1 mg IM（或静推 D50W）。随后严密复测毛细血管血糖与 GCS 意识评分。\n\nCondition: Hypoglycemia. Actions: Keep NPO (aspiration risk with slurred speech/lethargy) + Administer glucagon 1 mg IM. Monitor: Capillary blood glucose + Glasgow Coma Scale (GCS).",
      records: [
        ["Nurses' Notes", "59-year-old female with Type 1 DM admitted for cellulitis.\n0845: Morning CBG 189 mg/dL. 4 units of insulin lispro administered per sliding scale. Vancomycin 1 g IV started in patent left PIV.\n0950: Client pale, diaphoretic, lethargic, slurred speech, disoriented ('where am I?'). Breakfast tray untouched. CBG 41 mg/dL (2.2 mmol/L). GCS 13. VS: T 36.7°C, HR 108, RR 22, BP 150/86, SpO2 95%. Rapid response called."],
        ["Orders (0700)", "Vancomycin 1 g IV q12h; Insulin lispro sliding scale AC; Consistent carbohydrate diet; Daily CBC & CMP."]
      ]
    },

    // ==================== 14. Archer Mock NCLEX Q14: Congenital Heart Defects SATA ====================
    {
      id: "ARCHER-MOCK-14",
      index: baseIndex + 14,
      format: "Traditional",
      questionType: "traditional",
      type: "sata",
      rawType: "Archer Mock NCLEX · Pediatrics SATA",
      domain: "Pediatrics",
      domainZh: "儿科护理",
      chapter: "Archer 模考 · 先天性心脏病",
      subject: "肺血增多型先心病鉴别",
      difficulty: 3,
      stem: "While reviewing congenital heart defects with a senior nurse in the PICU, she asks you which defects have increased pulmonary blood flow. You respond by listing which of the following? Select all that apply.",
      parts: [{
        label: "选择所有「肺血增多型 (Increased Pulmonary Blood Flow)」先心病",
        options: [
          "Atrial septal defect (ASD)",
          "Atrioventricular canal defect",
          "Ventricular septal defect (VSD)",
          "Aortic stenosis",
          "Transposition of the Great Arteries"
        ],
        keys: [0, 1, 2],
        n: null
      }],
      options: [
        "Atrial septal defect (ASD)",
        "Atrioventricular canal defect",
        "Ventricular septal defect (VSD)",
        "Aortic stenosis",
        "Transposition of the Great Arteries"
      ],
      correct: [0, 1, 2],
      rule: "plus",
      rationaleEn: "【核心解析】左向右分流（肺血增多型）先心病口诀：**ASD、VSD、PDA、AV Canal**（还有房室管缺损），血液从高压左心分流至低压右心再进入肺动脉，导致肺充血。主动脉瓣狭窄 (Aortic stenosis) 属流出道梗阻型；大动脉转位 (TGA) 属混合血型。\n\nChoices A, B, and C are correct. ASD, AV canal defect, and VSD cause left-to-right shunting, increasing pulmonary blood flow. Aortic stenosis is obstructive; TGA is a mixed-blood-flow defect."
    },

    // ==================== 15. Archer Mock NCLEX Q15: NGN Cloze Anorexia + Dehydration ====================
    {
      id: "ARCHER-MOCK-15",
      index: baseIndex + 15,
      format: "NGN",
      questionType: "ngn",
      type: "multi",
      rawType: "NGN Cloze · Mental Health + Safety",
      domain: "Mental Health",
      domainZh: "精神心理",
      chapter: "Archer 模考 · NGN 下拉填空",
      subject: "神经性厌食症生理优先原则",
      difficulty: 4,
      stem: "【NGN 下拉填空】Based on the client's clinical data below, complete the following sentence: The nurse should immediately [Part 1] based on the client's [Part 2].",
      parts: [
        {
          label: "Part 1 · 立即执行的医嘱 (PHCP Prescription)",
          options: [
            "Administer olanzapine",
            "Initiate 0.9% saline infusion",
            "Weigh the client",
            "Establish a therapeutic rapport"
          ],
          keys: [1],
          n: 1
        },
        {
          label: "Part 2 · 核心临床依据 (Clinical Finding)",
          options: [
            "Suicidal ideations",
            "Severe dehydration",
            "Altered nutrition",
            "Underweight appearance"
          ],
          keys: [1],
          n: 1
        }
      ],
      options: [],
      correct: [],
      rule: "0/1",
      rationaleEn: "【NGN 核心陷阱】即使在精神科患者中，**Maslow 生理需求（血流动力学/循环灌注）依然优先于心理需求**！该 17 岁厌食症患者已出现严重脱水、持续头晕和晕厥 ('blacked out')，随时可能循环衰竭，必须第一时间建立静脉通路输注 0.9% NS 纠正严重脱水，随后立即确保环境安全防范自杀风险。\n\nInitiate 0.9% saline infusion based on severe dehydration. Even in mental health clients, acute physiological threats (severe dehydration with syncope) take top priority before addressing suicidal ideation safety and rapport.",
      records: [
        ["Nurse's Note (2100)", "17-year-old female admitted with severe dehydration after 'blacking out' at school. Underweight and malnourished; diagnosed with anorexia nervosa 2 years ago. Endorses suicidal ideations ('tired of her body and wants to end it all'). Reports persistent dizziness and headache."],
        ["PHCP Prescriptions", "• 0.9% saline at 150 mL/hr\n• Psychiatry consultation\n• Fluoxetine 40 mg PO daily\n• Daily weights\n• Dietician consultation\n• Supervise mealtimes"]
      ]
    },

    // ==================== 16. Archer Mock NCLEX Q16: Sepsis 1-Hour Bundle SATA ====================
    {
      id: "ARCHER-MOCK-16",
      index: baseIndex + 16,
      format: "Traditional",
      questionType: "traditional",
      type: "sata",
      rawType: "Archer Mock NCLEX · Sepsis SATA",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "Archer 模考 · 休克与感染",
      subject: "脓毒症 1 小时集束化抢救",
      difficulty: 4,
      stem: "A 78-year-old man is admitted with sepsis. Which of the following should the nurse expect the health care provider to order? Select all that apply.",
      parts: [{
        label: "选择脓毒症标准抢救医嘱",
        options: [
          "Crystalloids (isotonic IV fluids)",
          "Blood cultures (before antibiotics)",
          "Abdominal x-ray",
          "Broad-spectrum antibiotics",
          "Two large-bore IVs",
          "Vasopressors if shock persists"
        ],
        keys: [0, 1, 3, 4, 5],
        n: null
      }],
      options: [
        "Crystalloids (isotonic IV fluids)",
        "Blood cultures (before antibiotics)",
        "Abdominal x-ray",
        "Broad-spectrum antibiotics",
        "Two large-bore IVs",
        "Vasopressors if shock persists"
      ],
      correct: [0, 1, 3, 4, 5],
      rule: "plus",
      rationaleEn: "【核心解析】脓毒症 1 小时抢救包（Surviving Sepsis Campaign）：① 两条大号留置针（16–18G）；② 立即抽 2 套血培养（务必在给抗生素前）；③ 1 小时内给广谱抗生素；④ 快速晶体液复苏（30 mL/kg）；⑤ 充分补液后仍低血压（MAP <65）加用去甲肾上腺素 (Norepinephrine) 升压。腹部 X 线不是所有脓毒症的常规必查项。\n\nChoices A, B, D, E, and F are correct. Sepsis management requires two large-bore IVs, blood cultures prior to empiric broad-spectrum antibiotics, aggressive crystalloid resuscitation, and vasopressors (norepinephrine) for persistent hypotension."
    },

    // ==================== 17. Archer Mock NCLEX Q17: 3rd-Degree Heart Block ECG ====================
    {
      id: "ARCHER-MOCK-17",
      index: baseIndex + 17,
      format: "Traditional",
      questionType: "traditional",
      type: "single",
      rawType: "Archer Mock NCLEX · Cardiac Rhythm",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "Archer 模考 · 心电图识别",
      subject: "三度房室传导阻滞特征",
      difficulty: 3,
      stem: "Which EKG rhythm description represents a third-degree (complete) heart block?",
      parts: [{
        label: "选择符合三度房室传导阻滞 (3rd-Degree AV Block) 的心电图特征",
        options: [
          "P waves and QRS complexes march out independently with no consistent PR interval (complete AV dissociation).",
          "Every P wave is followed by a QRS complex, with a consistently prolonged PR interval (>0.20 seconds).",
          "PR interval progressively lengthens until a QRS complex is dropped.",
          "Regular rhythm with a rate >100 bpm and a normal P wave before every QRS complex."
        ],
        keys: [0],
        n: 1
      }],
      options: [
        "P waves and QRS complexes march out independently with no consistent PR interval (complete AV dissociation).",
        "Every P wave is followed by a QRS complex, with a consistently prolonged PR interval (>0.20 seconds).",
        "PR interval progressively lengthens until a QRS complex is dropped.",
        "Regular rhythm with a rate >100 bpm and a normal P wave before every QRS complex."
      ],
      correct: [0],
      rule: "0/1",
      rationaleEn: "【核心解析】三度房室传导阻滞（完全性房室阻滞）：心房 P 波与心室 QRS 波「各走各的、毫无关系」（AV dissociation，PR 间期完全不固定），临床常需经皮/永久起搏器治疗。B 是一度房室阻滞；C 是二度 I 型（Wenckebach）；D 是窦性心动过速。\n\nChoice A is correct. In 3rd-degree heart block, there is no AV conduction, so P waves and QRS complexes occur independently without interacting."
    },

    // ==================== 18. Archer Mock NCLEX Q18: Prolapsed Umbilical Cord Priority ====================
    {
      id: "ARCHER-MOCK-18",
      index: baseIndex + 18,
      format: "Traditional",
      questionType: "traditional",
      type: "single",
      rawType: "Archer Mock NCLEX · OB Emergency",
      domain: "Maternity",
      domainZh: "产科护理",
      chapter: "Archer 模考 · 分娩急症",
      subject: "脐带脱垂 5 步抢救顺序",
      difficulty: 4,
      stem: "The nurse is caring for a client experiencing variable decelerations and observes the umbilical cord protruding through the vagina. Which sequence places the priority nursing actions in the correct order?\n1. Place the client in Trendelenburg position\n2. Prepare for immediate delivery\n3. Apply gloved pressure to lift the presenting fetal part off the cord\n4. Administer oxygen via face mask (8–10 L/min)\n5. Stay with the client and call for help",
      parts: [{
        label: "选择脐带脱垂的正确抢救顺序",
        options: [
          "3 → 5 → 1 → 4 → 2",
          "5 → 1 → 3 → 4 → 2",
          "1 → 3 → 4 → 5 → 2",
          "3 → 1 → 5 → 2 → 4"
        ],
        keys: [0],
        n: 1
      }],
      options: [
        "3 → 5 → 1 → 4 → 2",
        "5 → 1 → 3 → 4 → 2",
        "1 → 3 → 4 → 5 → 2",
        "3 → 1 → 5 → 2 → 4"
      ],
      correct: [0],
      rule: "0/1",
      rationaleEn: "【核心解析】脐带脱垂（Prolapsed Umbilical Cord）救命顺序：① 第一秒戴无菌手套上托胎先露，解除脐带受压（绝不松手直至剖宫产！）；② 留在床旁大声呼救；③ 协助置于头低脚高位 (Trendelenburg) 或膝胸卧位；④ 面罩高流量吸氧 8–10 L/min；⑤ 立即准备急诊剖宫产。\n\nOrder 3 → 5 → 1 → 4 → 2 is correct. Immediately lift the presenting part off the cord, stay with the client and call for help, position in Trendelenburg/knee-chest, administer O2 8–10 L/min, and prepare for emergency delivery."
    },

    // ==================== 19. Archer Mock NCLEX Q19: Intussusception Stool ====================
    {
      id: "ARCHER-MOCK-19",
      index: baseIndex + 19,
      format: "Traditional",
      questionType: "traditional",
      type: "single",
      rawType: "Archer Mock NCLEX · Pediatrics GI",
      domain: "Pediatrics",
      domainZh: "儿科护理",
      chapter: "Archer 模考 · 儿科消化",
      subject: "肠套叠典型大便性状",
      difficulty: 2,
      stem: "A 3-month-old infant is in the emergency room for acute abdominal pain. The nurse suspects intussusception. Which assessment data would further support the nurse's suspicion?",
      parts: [{
        label: "选择最支持肠套叠 (Intussusception) 的大便特征",
        options: [
          "Black tarry stool",
          "Ribbon-like stool",
          "Red, currant jelly-like stool",
          "Frothy, foul-smelling stool"
        ],
        keys: [2],
        n: 1
      }],
      options: [
        "Black tarry stool",
        "Ribbon-like stool",
        "Red, currant jelly-like stool",
        "Frothy, foul-smelling stool"
      ],
      correct: [2],
      rule: "0/1",
      rationaleEn: "【核心解析】儿科 4 大经典大便必背：① 果酱样血便 (Red currant jelly-like stool) = **肠套叠 (Intussusception)**；② 柏油样黑便 (Black tarry) = 上消化道出血；③ 细带状便 (Ribbon-like) = **先天性巨结肠 (Hirschsprung's)**；④ 泡沫恶臭油腻便 (Frothy, foul-smelling) = **囊性纤维化 (Cystic Fibrosis)**。\n\nChoice C is correct. Red, currant jelly-like stools are classic for intussusception."
    },

    // ==================== 20–25. Archer Mock NCLEX NGN 6-Step Unfolding Case Study: Major Thermal Burn ====================
    {
      id: "ARCHER-BURN-01",
      index: baseIndex + 20,
      format: "NGN",
      questionType: "ngn",
      type: "sata",
      rawType: "NGN 6-Step · Recognize Cues (Select 2)",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "Archer NGN 6步病例 · 大面积烧伤",
      subject: "烧伤线索识别",
      difficulty: 4,
      caseId: "CASE-ARCHER-BURN",
      caseStage: 1,
      stem: "【Step 1 / 6 · Recognize Cues】A 29-year-old male arrives in the ED after a thermal burn injury. Which two (2) assessment findings is the nurse most concerned with?",
      parts: [{
        label: "选择最令护士担忧的 2 项评估发现 (Select 2)",
        options: [
          "Respiratory status",
          "Extent of injury",
          "Oral temperature",
          "Type of burns",
          "Sensation in the right arm"
        ],
        keys: [1, 3],
        n: 2
      }],
      options: [
        "Respiratory status",
        "Extent of injury",
        "Oral temperature",
        "Type of burns",
        "Sensation in the right arm"
      ],
      correct: [1, 3],
      rule: "0/1",
      rationaleEn: "【Step 1 解析】该患者烧伤面积极大（36% TBSA）且包含全层烧伤（Full-thickness burns），烧伤面积 (Extent of injury) 与深度类型 (Type of burns) 是最核心的危急线索！目前双肺呼吸音清、SpO2 95%、无吸入性损伤征象；右臂麻木无痛是全层烧伤破坏神经末梢的预期表现。\n\nChoices B and D are correct. The extent (36% TBSA) and type (full-thickness) of burns represent a severe burn injury requiring immediate resuscitation. Lungs are currently clear (SpO2 95%), and numbness is expected in full-thickness burns.",
      records: [
        ["ED Nurse's Note (2115)", "29-year-old male brought by EMS after lighter fluid ignited his sweater. Sustained full-thickness burns to his right hand and entire right arm, and superficial partial-thickness burns to his right torso and entire back. Screaming in pain over torso/back; reports right arm/hand feels 'numb.' EMS established 16G PIV in left AC."],
        ["Vital Signs", "Oral Temp: 99°F (37.0°C) | HR: 114/min | RR: 22/min | BP: 98/62 mmHg | SpO2: 95% on RA"],
        ["Systems Assessment", "Neuro: Alert & oriented, distressed.\nCV: Thready peripheral pulses, no edema, no JVD.\nResp: Clear lung fields, unlabored, tachypnea.\nGI/GU: Normoactive bowel sounds.\nSkin: Full-thickness right hand/arm; superficial partial-thickness right torso & entire back. Pale and diaphoretic elsewhere."]
      ]
    },
    {
      id: "ARCHER-BURN-02",
      index: baseIndex + 21,
      format: "NGN",
      questionType: "ngn",
      type: "single",
      rawType: "NGN 6-Step · Analyze Cues (Rule of 9s)",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "Archer NGN 6步病例 · 大面积烧伤",
      subject: "九分法 TBSA 计算",
      difficulty: 3,
      caseId: "CASE-ARCHER-BURN",
      caseStage: 2,
      stem: "【Step 2 / 6 · Analyze Cues】Based on the client's injuries (entire right arm/hand, right anterior torso, and entire back), the client has sustained what total body surface area (TBSA) burn?",
      parts: [{
        label: "选择正确的烧伤总面积 (% TBSA)",
        options: [
          "18%",
          "27%",
          "36%",
          "45%"
        ],
        keys: [2],
        n: 1
      }],
      options: [
        "18%",
        "27%",
        "36%",
        "45%"
      ],
      correct: [2],
      rule: "0/1",
      rationaleEn: "【Step 2 解析 · 成人九分法 Rule of 9s】整条右臂（含右手）= 9%；整个背部 = 18%；前躯干右侧一半（前躯干总共 18%，一半即 9%）= 9%。合计：9% + 18% + 9% = **36% TBSA**！\n\n36% TBSA is correct: Entire right arm (9%) + Entire back (18%) + Right half of anterior torso (9%) = 36%.",
      records: [
        ["Burn Distribution", "Full-thickness: Right hand and entire right arm (9%)\nSuperficial partial-thickness: Right torso (9%) and entire back (18%)"]
      ]
    },
    {
      id: "ARCHER-BURN-03",
      index: baseIndex + 22,
      format: "NGN",
      questionType: "ngn",
      type: "single",
      rawType: "NGN 6-Step · Prioritize Hypotheses",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "Archer NGN 6步病例 · 大面积烧伤",
      subject: "烧伤休克期首要风险",
      difficulty: 4,
      caseId: "CASE-ARCHER-BURN",
      caseStage: 3,
      stem: "【Step 3 / 6 · Prioritize Hypotheses】Based on the clinical data (HR 114, BP 98/62, thready peripheral pulses, 36% TBSA burn, clear lungs), the nurse's immediate concern is the client's:",
      parts: [{
        label: "选择当前最紧迫的首要问题",
        options: [
          "Risk for infection",
          "Inability to thermoregulate",
          "Airway patency",
          "Fluid volume deficit"
        ],
        keys: [3],
        n: 1
      }],
      options: [
        "Risk for infection",
        "Inability to thermoregulate",
        "Airway patency",
        "Fluid volume deficit"
      ],
      correct: [3],
      rule: "0/1",
      rationaleEn: "【Step 3 解析】患者气道通畅、双肺清、SpO2 95%，无面部/气道烧伤线索；但已出现明显低血容量休克早期表现：HR 114、BP 98/62、脉搏细弱 (Thready pulses)、皮肤湿冷，叠加 36% TBSA 烧伤 → 当前最致命的首要问题是**体液容量不足 / 低血容量休克 (Fluid volume deficit)**！\n\nChoice D is correct. Tachycardia (114), borderline hypotension (98/62), thready pulses, and 36% TBSA burns point to acute hypovolemia as the immediate priority while the airway remains patent."
    },
    {
      id: "ARCHER-BURN-04",
      index: baseIndex + 23,
      format: "NGN",
      questionType: "ngn",
      type: "sata",
      rawType: "NGN 6-Step · Generate Solutions (Anticipated Care)",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "Archer NGN 6步病例 · 大面积烧伤",
      subject: "烧伤急诊护理措施甄别",
      difficulty: 4,
      caseId: "CASE-ARCHER-BURN",
      caseStage: 4,
      stem: "【Step 4 / 6 · Generate Solutions】Which interventions should the nurse anticipate being incorporated into the client's plan of care? Select all that apply.",
      parts: [{
        label: "选择所有「预期纳入 (Anticipated)」的护理措施",
        options: [
          "Insertion of indwelling urinary catheter",
          "Irrigate wounds with cool saline solution",
          "Implement fluid restrictions",
          "Remove any jewelry from affected extremity",
          "Administer tetanus prophylaxis (Tdap)"
        ],
        keys: [0, 1, 3, 4],
        n: null
      }],
      options: [
        "Insertion of indwelling urinary catheter",
        "Irrigate wounds with cool saline solution",
        "Implement fluid restrictions",
        "Remove any jewelry from affected extremity",
        "Administer tetanus prophylaxis (Tdap)"
      ],
      correct: [0, 1, 3, 4],
      rule: "plus",
      rationaleEn: "【Step 4 解析】大面积烧伤急诊必须：① 留置导尿管精准监测每小时尿量（评估补液效果）；② 用凉生理盐水（cool，非冰水！）冲洗创面并用无菌纱布轻覆；③ 立即摘除患肢首饰/手表防肿胀后血运受阻；④ 打破伤风疫苗 (Tdap)。绝对禁忌限液（必须大量补液！）。\n\nChoices A, B, D, and E are anticipated. Foley monitors resuscitation, cool (not cold) saline irrigates wounds, jewelry must be removed before edema causes ischemia, and Tdap is indicated. Fluid restriction is contraindicated."
    },
    {
      id: "ARCHER-BURN-05",
      index: baseIndex + 24,
      format: "NGN",
      questionType: "ngn",
      type: "multi",
      rawType: "NGN 6-Step · Take Action (Cloze)",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "Archer NGN 6步病例 · 大面积烧伤",
      subject: "Parkland 补液公式与晶体液选择",
      difficulty: 4,
      caseId: "CASE-ARCHER-BURN",
      caseStage: 5,
      stem: "【Step 5 / 6 · Take Action】Complete the sentences: The nurse should obtain a prescription for [Part 1] to restore circulating volume. The [Part 2] will be used to determine the 24-hour fluid requirement. To measure the effectiveness of fluid replacement, the nurse plans to [Part 3].",
      parts: [
        {
          label: "Part 1 · 首选复苏液体",
          options: ["0.45% saline", "Dextrose 5% Water (D5W)", "Lactated Ringer's (LR)"],
          keys: [2],
          n: 1
        },
        {
          label: "Part 2 · 24小时补液计算公式",
          options: ["Parkland formula", "Pulmonary function tests", "TNM staging"],
          keys: [0],
          n: 1
        },
        {
          label: "Part 3 · 评估补液有效性的核心操作",
          options: ["Insert an indwelling urinary catheter", "Collect serial complete blood counts", "Monitor the serum potassium level"],
          keys: [0],
          n: 1
        }
      ],
      options: [],
      correct: [],
      rule: "0/1",
      rationaleEn: "【Step 5 解析】烧伤休克复苏三件套：① 首选等渗晶体液 **乳酸林格氏液 (Lactated Ringer's, LR)**；② 使用 **Parkland 公式**（4 mL × 体重 kg × %TBSA，前 8 小时输一半，从烧伤发生时刻起算，后 16 小时输另一半）；③ 留置导尿管监测每小时尿量是评估复苏有效性的金标准。\n\nLactated Ringer's (isotonic crystalloid), Parkland formula (4 mL × kg × %TBSA), and inserting an indwelling urinary catheter to track hourly urine output."
    },
    {
      id: "ARCHER-BURN-06",
      index: baseIndex + 25,
      format: "NGN",
      questionType: "ngn",
      type: "single",
      rawType: "NGN 6-Step · Evaluate Outcomes",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "Archer NGN 6步病例 · 大面积烧伤",
      subject: "烧伤液体复苏达标尿量",
      difficulty: 3,
      caseId: "CASE-ARCHER-BURN",
      caseStage: 6,
      stem: "【Step 6 / 6 · Evaluate Outcomes】The nurse has initiated prescribed intravenous Lactated Ringer's (LR) and inserted an indwelling urinary catheter. The nurse determines the adult client is meeting the minimum hourly urine output goal when it is:",
      parts: [{
        label: "选择成人烧伤复苏达标的最低每小时尿量标准",
        options: [
          "0.10 mL/kg/hr",
          "0.25 mL/kg/hr",
          "0.5 mL/kg/hr",
          "0.15 mL/kg/hr"
        ],
        keys: [2],
        n: 1
      }],
      options: [
        "0.10 mL/kg/hr",
        "0.25 mL/kg/hr",
        "0.5 mL/kg/hr",
        "0.15 mL/kg/hr"
      ],
      correct: [2],
      rule: "0/1",
      rationaleEn: "【Step 6 解析】成人烧伤液体复苏的最低达标尿量为 **0.5 mL/kg/hr**（约 30–50 mL/hr）；若低于 0.5 mL/kg/hr 提示灌注不足，需通知医生调快补液速度。\n\nChoice C (0.5 mL/kg/hr) is correct. Adult burn resuscitation targets a minimum hourly urine output of 0.5 mL/kg/hr (approx. 30–50 mL/hr)."
    },

    // ==================== 26. Archer Day 2: Willie's NGN Bow-Tie (Acute Stroke / CVA) ====================
    {
      id: "ARCHER-NGN-STROKE-01",
      index: baseIndex + 26,
      format: "NGN",
      questionType: "ngn",
      type: "multi",
      rawType: "NGN Bow-Tie · Archer Neuro Review",
      domain: "Adult Health",
      domainZh: "成人护理",
      chapter: "Archer 精讲 · NGN 领结题",
      subject: "急性脑卒中 (CVA) 急诊处理",
      difficulty: 4,
      stem: "【NGN Bow-Tie 领结题 · Willie's Case】Willie arrives at the ED with left facial droop, inability to move his left arm and leg, and expressive aphasia starting 45 minutes ago. Complete the Bow-Tie by selecting the most likely Potential Condition, two (2) Actions to Take, and two (2) Parameters to Monitor.",
      parts: [
        {
          label: "中间 · 最可能诊断 (Potential Condition - 选 1 项)",
          options: [
            "Bell's palsy",
            "Complex partial seizure",
            "Complex migraine",
            "Severe hypoglycemia",
            "Cerebrovascular accident (CVA)"
          ],
          keys: [4],
          n: 1
        },
        {
          label: "左侧 · 立即采取的措施 (Actions to Take - 选 2 项)",
          options: [
            "Transport the client for a stat CT scan",
            "Obtain a manual blood pressure",
            "Prepare the client for a lumbar puncture (LP)",
            "Obtain stat labs (PT, INR, aPTT, troponin, CBC, CMP, CBG)",
            "Prepare the client for an MRI"
          ],
          keys: [0, 3],
          n: 2
        },
        {
          label: "右侧 · 重点监测指标 (Parameters to Monitor - 选 2 项)",
          options: [
            "Glasgow Coma Scale (GCS)",
            "Gait",
            "Vital signs",
            "Orthostatic blood pressure",
            "Visual acuity"
          ],
          keys: [0, 2],
          n: 2
        }
      ],
      options: [],
      correct: [],
      rule: "0/1",
      rationaleEn: "【NGN 领结题解析】突发左侧面瘫、左侧肢体偏瘫、运动性失语（发病仅 45 分钟，在溶栓时间窗内）+ 血压 181/109 → 典型急性脑卒中 (CVA)！急诊黄金两步：① 立刻行头颅平扫 CT（区分缺血性 vs 出血性卒中，决定能否给 tPA，CT 比 MRI 更快！）；② 立刻抽血查凝血 (PT/INR/aPTT)、血糖（排除低血糖伪卒中）、血常规/生化。重点监测 GCS 神经功能与生命体征（尤其是血压）。\n\nCondition: Cerebrovascular accident (CVA). Actions: Stat CT scan (to rule out hemorrhage before tPA) + Stat labs (coags, CBG, CBC, CMP). Monitor: GCS + Vital signs.",
      records: [
        ["History & Physical (1900)", "Client arrives with left facial droop, inability to move left arm and leg, and expressive aphasia. Symptoms started 45 minutes prior to arrival. PMH: SCI to T4, hypertension, diabetes mellitus, hyperlipidemia."],
        ["Vital Signs", "T: 99.5°F (37.5°C) | HR: 86/min | RR: 18/min | BP: 181/109 mmHg | SpO2: 95% on RA"]
      ]
    }
  ];

  window.NCLEX_QUESTIONS.push(...archerQuestions);
})();
