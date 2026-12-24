(() => {
  const isLocal = ["localhost", "127.0.0.1", ""].includes(window.location.hostname);
  const siteRoutes = {
    hub: isLocal ? "../jefferylegolas.github.io/index.html" : "https://jefferylegolas.github.io/",
    services: isLocal ? "../jefferylegolas.github.io/index.html#services" : "https://jefferylegolas.github.io/#services",
    gan: isLocal ? "../gan-schottky-radiation-detector/index.html" : "https://jefferylegolas.github.io/gan-schottky-radiation-detector/",
  };
  document.querySelectorAll("[data-site-link]").forEach((el) => {
    const k = el.getAttribute("data-site-link");
    if (siteRoutes[k]) el.setAttribute("href", siteRoutes[k]);
  });

  // =========================================================================
  // 1. SYNTHESIZED HIGH-FIDELITY ARC DATASET (Strictly matching Thesis Fig 4.12-4.16 & Table 4.1)
  // =========================================================================
  // Key anchor points: [time_h, voltage_V, temp_C, shr_C_per_min]
  const arcAnchors = [
    [0.0, 4.17, 50.0, 0.002],
    [2.0, 4.12, 60.0, 0.003],
    [4.0, 4.10, 72.0, 0.005],
    [6.5, 4.08, 84.0, 0.009],
    [9.5, 4.06, 93.5, 0.021], // Exotherm onset (~95°C)
    [13.0, 4.03, 98.5, 0.028],
    [16.5, 4.00, 104.0, 0.038],
    [19.50, 3.98, 109.8, 0.052],
    [19.65, 2.48, 110.2, 0.055], // DROP 1
    [20.1, 2.42, 111.5, 0.061],
    [21.2, 2.40, 115.2, 0.075],
    [22.5, 2.34, 120.5, 0.098],
    [23.52, 2.25, 126.2, 0.132],
    [23.65, 0.20, 127.4, 0.145], // DROP 2
    [23.95, 0.72, 129.8, 0.175],
    [24.30, 1.48, 133.5, 0.23],
    [24.70, 1.82, 138.2, 0.34],
    [25.00, 1.62, 142.5, 0.48],
    [25.55, 2.98, 152.0, 0.95],
    [26.10, 3.46, 168.0, 2.6],   // Recovery peak
    [26.50, 3.41, 196.0, 18.0],
    [26.62, 3.35, 218.0, 85.0],  // ADC overload boundary
    [26.72, 0.16, 450.0, 1350.0], // Thermal runaway peak (post-overload voltage qualitative only)
    [27.00, 0.14, 340.0, 120.0],
    [27.50, 0.15, 265.0, 15.0],
  ];

  function interpolateARC(t) {
    if (t <= arcAnchors[0][0]) return { t, v: arcAnchors[0][1], T: arcAnchors[0][2], shr: arcAnchors[0][3] };
    for (let i = 0; i < arcAnchors.length - 1; i++) {
      const a = arcAnchors[i], b = arcAnchors[i + 1];
      if (t >= a[0] && t <= b[0]) {
        const r = (t - a[0]) / (b[0] - a[0] || 1);
        return {
          t,
          v: a[1] + (b[1] - a[1]) * r,
          T: a[2] + (b[2] - a[2]) * r,
          shr: Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * r),
        };
      }
    }
    const last = arcAnchors[arcAnchors.length - 1];
    return { t, v: last[1], T: last[2], shr: last[3] };
  }

  // Dense sampled series for smooth rendering and CSV demo export
  const denseARC = [];
  for (let i = 0; i <= 275; i++) {
    denseARC.push(interpolateARC(Number((i * 0.1).toFixed(2))));
  }

  // =========================================================================
  // 2. BILINGUAL I18N DICTIONARY
  // =========================================================================
  const i18n = {
    zh: {
      backHub: "← 总主页",
      brandSub: "UCL 锂电池热安全交互实验室",
      navSim: "BMS 预警模拟器",
      navEvidence: "多维表征看板",
      navMech: "机理鉴别与数据表",
      navTool: "CSV 异常检测工具",
      navPdf: "论文 PDF ↗",
      heroEyebrow: "UCL 化学工程系 · 电化学推进系统硕士研究项目（2026）",
      heroTitle: '在热失控爆发前 <span class="accent-teal">7 小时</span> 捕捉信号：圆柱锂电池异常电压响应与 BMS 多信号预警实验室',
      heroLead: "以 100% SOC 商业圆柱电池 <code>BAK B18650CX-20M</code>（LMFP/NMC 复合正极）为对象，联合 ARC 绝热加速量热、X-ray CT、XRD、DSC 与 TGA 表征，揭示热失控前两次离散端电压跌落与 3.2 V 非单调回升现象，并将研究逻辑转化为可交互 BMS 仿真台与免费 CSV 异常检测工具。",
      metaAuthorL: "作者：",
      metaSupL: "导师：",
      metaCellL: "样品：",
      ctaSim: "启动 BMS 预警交互回放 ↓",
      ctaTool: "上传 CSV 检测你的电池数据",
      ctaPdf: "阅读完整论文 PDF ↗",
      bndTag: "STUDY & DATA BOUNDARY · 研究边界声明",
      bnd1T: "电芯与工况范围",
      bnd1D: "探索性单电芯 ARC 绝热测试（100% SOC BAK B18650CX-20M，50 °C 起步 HWS，5 °C/步，自放热阈值 0.02 °C/min）；结论不直接外推至所有化学体系或 SOC。",
      bnd2T: "数据有效性边界（关键）",
      bnd2D: "<code>&lt; 26.6 h</code> 处于有效量程，可用于定量提取 Drop 1 / Drop 2 与回升；<code>≥ 26.6 h</code> 触发 ADC 过载饱和，后续 0–0.2 V 仅作定性参考。",
      bnd3T: "非原位表征边界",
      bnd3D: "X-ray CT、XRD、DSC（≤120 °C）与 TGA（≤111 °C）为热失控前离线基线表征，因此无法单凭端电压唯一区分 CID 动作与局部内短路。",
      k1L: "首次离散压降 · Drop 1",
      k1S: "≈19.6 h · ≈110 °C · 无同步温升尖峰",
      k2L: "二次深度压降 · Drop 2",
      k2S: "≈23.6 h · ≈125–130 °C · 降幅约 91%",
      k3L: "异常非单调回升 · Recovery",
      k3S: "≈23.7–26.2 h · 回升 ≈3.2 V（排除永久硬短路）",
      k4L: "最终热失控峰值 · Peak TR",
      k4S: "≈26.7 h · 相对 Drop 1 提前约 7.1 小时",
      simTitle: "ARC 电压-温度时序回放 & BMS 分级预警策略对比",
      simDesc: "拖动下方时间轴或点击关键事件节点，实时对比「传统单一温度阈值报警」与论文提出的「V + dV/dt + T + dT/dt 多信号分级预警框架」在预警提前量与抗误判能力上的差异。",
      jBase: "稳态基线 10h",
      jRec: "回升峰值 26.1h",
      jTr: "过载与失控 26.7h",
      btnPlay: "▶ 自动回放",
      btnPause: "⏸ 暂停回放",
      chkShr: "叠加自放热率 dT/dt（对数）",
      lgV: "有效端电压 V(t)",
      lgOv: "ADC 过载后（仅定性）",
      lgT: "电芯表面温度 T(t)",
      lgShr: "自放热率 dT/dt (log)",
      bmsPropName: "论文多信号分级 BMS",
      bmsLeadL: "相对热失控提前量",
      bmsTempName: "传统单一温度阈值 BMS",
      bmsTempLeadL: "首次报警时间 / 提前量",
      thTitle: "实时调节 BMS 报警阈值（观察提前量变化）",
      thDv: "离散压降触发 ΔV",
      thTemp: "传统温度报警 T_max",
      thShr: "加速自放热 dT/dt",
      evTitle: "五维联用表征交互看板（告别 15 张静态图刷屏）",
      evDesc: "按表征技术分 Tab 交互检视论文第 4 章的核心结构、晶相与热分析证据——每项数据均严格对应原始硕士论文实测结果。",
      tabCt: "X-ray CT 结构",
      tabXrd: "XRD 晶相",
      tabDsc: "DSC 阶梯热流",
      tabTga: "TGA 热重失重",
      tabVt: "ARC V–T 与 dT/dt",
      ctBtnCid: "CID 泄压断流片",
      ctBtnTab: "正极集流极耳",
      ctBtnCap: "正极顶盖端子",
      ctBtnPtc: "顶板 / PTC",
      ctBtnGasket: "绝缘密封圈",
      ctBtnJelly: "卷芯结构",
      ctKicker: "点击左侧结构部件查看失效机理关联",
      ctFact1: "• <strong>初始完整性基线：</strong>实验前 CT 证实卷芯对齐良好、无外壳压溃或卷芯塌陷，排除了初始机械缺陷导致的异常电压。",
      ctFact2: "• <strong>顶部路径高度集中：</strong>正极极耳、CID、PTC 与顶盖全部集中在端盖区域，任何微米级热膨胀或气压形变都会直接反映为端电压阶跃。",
      xrdChkBg: "应用 AsLS 背景扣除",
      xrdH3: "证实正极由橄榄石 LMFP 与层状氧化物混合组成",
      xrdP: "快速扫描（5.08 s/step）与长时扫描（40.005 s/step）经时间归一化后相关系数高达 <code>r = 0.9941</code>、角偏移 <code>-0.000°</code>。采用非对称最小二乘（AsLS）扣除随角度上升的背景后，主强峰位于 <code>35.6°</code>，并在 36–45°、58–60°、64–70°、77–78° 匹配到层状氧化物特征峰。",
      xrdF1: "• <strong>电化学意义：</strong>复合正极解释了为何电池兼具中等热稳定性（LMFP 橄榄石骨架）与较高能量密度及产气风险（层状 NMC 组分）。",
      xrdF2: "• <strong>边界说明：</strong>XRD 反映的是失效前基线晶相，不直接证明 ARC 过程中的原位晶格相变。",
      dscModeHold: "六阶段恒温热流 (95–120 °C)",
      dscModeCool: "降温热流响应 (120→29.3 °C)",
      dscH3: "95–120 °C 呈现连续递增热响应，但无单一剧烈放热尖峰",
      dscP: "对含 LMFP/NMC 正极的扣式样品依次阶梯升温至 95、100、105、110、115、120 °C 并各恒温 60 分钟。每阶段末 10 min 平均差分热流从约 <code>4.95 mW</code> 平稳升至 <code>6.09 mW</code>；降温曲线在 80–85 °C 与 45 °C 穿越零点，保留了样品与无正极参比间的热容差异。",
      dscF1: "• <strong>对 Drop 1 的约束：</strong>在 Drop 1 所处的 ~110 °C 区间内未见不可逆剧烈正极分解峰，说明 Drop 1 并非由正极主体热崩解触发。",
      dscF2: "• <strong>温控精度验证：</strong>恒温初期最大温偏 +1.5 °C、最小 -0.1 °C，20–30 min 后收敛至接近 0 °C。",
      tgaMeta: "LMFP/NMC 正极刮粉 · 25→110 °C（105 °C 恒温）· 初始质量 8.47 mg",
      tgaH3: "低温至 110 °C 持续轻微失重（0.23–0.24 mg），对应挥发与早期副反应",
      tgaP: "样品质量由初始 <code>8.47 mg</code> 渐进降至 <code>8.23–8.24 mg</code>，在约 <code>36 min</code> 和 <code>68 min</code>（106→111 °C 升温段）出现阶跃变化，未观察到正极活性材料剧烈热分解的陡降区间。",
      tgaF1: "• <strong>机理含义：</strong>吸附水、残余电解液溶剂挥发与低温界面副反应为电池内部缓慢升压创造了前驱条件，配合 CT 顶盖结构解释了早期接触状态变化。",
      tgaF2: "• <strong>测试上限边界：</strong>TGA 上限 111 °C，覆盖 Drop 1 区间但低于 Drop 2（125–130 °C），后续建议扩展至 250–300 °C。",
      vtModeVt: "端电压 vs 表面温度 (Fig 4.16)",
      vtModeShr: "自放热率 dT/dt vs 温度 (Fig 4.15)",
      vtH3: "电压异常远早于自放热率跃升：清晰的“电先于热”时间序列",
      vtP: "将端电压映射至表面温度轴可见：Drop 1 发生于 <code>~110 °C</code>（自放热率仅 ~0.04–0.06 °C/min），Drop 2 发生于 <code>~125–130 °C</code>（~0.12 °C/min），并在 <code>135–165 °C</code> 出现非单调回升至 3.4–3.5 V；直到超过 <code>210–230 °C</code> 后自放热率才跨数量级飙升至 <code>&gt;1000 °C/min</code>，峰值达 <code>450 °C</code>。",
      vtF1: "• <strong>工程价值：</strong>这证明仅靠表面温度往往在指数级失控前夕才告警，而融合异常压降与回升特征可赢得数小时预警提前量。",
      mechTitle: "五阶段完整实测数据表与三大竞争机理解析",
      thEvent: "事件阶段",
      thTime: "时间 (h)",
      thPreV: "事件前电压",
      thPostV: "最低/事件后电压",
      thResp: "主要电压特征",
      thThermal: "对应热状态",
      tb1R: "瞬降 ≈1.5 V（37–38%），后维持稳定非零电压",
      tb1T: "≈ 110 °C；缓慢自放热",
      tb2E: "Drop 1 后稳定期",
      tb2R: "轻微回弹后缓慢渐降",
      tb2T: "自放热率逐步升高",
      tb3R: "瞬降 ≈2.05 V（≈91%），短暂逼近零点",
      tb3T: "≈ 125–130 °C；剧烈温升前夕",
      tb4E: "Drop 2 后异常回升",
      tb4R: "非单调回升 ≈3.2 V（恢复至初始 OCV 的 82–84%）",
      tb4T: "自放热持续加速（约 3 h）",
      tb5E: "ADC 过载",
      tb5V: "过载后仅定性",
      tb5R: "有效电压定量记录终止",
      tb5T: "逼近急速温升与 450 °C 热失控",
      m1Tag: "候选机理 01 · 最贴合回升波形",
      m1Title: "瞬态电接触状态变化（顶盖 / 极耳路径）",
      m1Desc: "内压上升、热膨胀或泄压位移引起正极极耳与端盖之间接触电阻突变或短暂失联，泄压回弹后部分重连，从而出现“近零骤降 → 3.2 V 非单调回升”且无同步硬短路焦耳热尖峰的特征。",
      m2Tag: "候选机理 02 · 安全结构联动",
      m2Title: "CID / 泄压防爆片触发与界面扰动",
      m2Desc: "由 TGA/低温副反应产气推动内压逼近 CID 动作阈值；尽管传统 CID 设计为不可逆断开，但动作前后的形变、浮空测量端或极耳应力变化均可能导致电压阶跃，易与内短路混淆。",
      m3Tag: "候选机理 03 · 排除“永久硬短路”",
      m3Title: "局部/自愈型微短路（非永久硬短路）",
      m3Desc: "永久硬内短路会导致电压单调归零并伴随瞬时剧烈放热，与 3 小时持续回升的实测矛盾；但仍不能完全排除局部微短路短暂熔断/自清除后电压恢复的可能性，需原位测试进一步解耦。",
      toolTitle: "电池 ARC / 热滥用异常电压 CSV 自动检测工具",
      toolDesc: "将论文第 3.2 节的「基线噪声带 + 一阶导数 dV/dt + 连续 ≥3 点确认 + 自放热率 dT/dt」算法封装成零安装网页工具。100% 本地浏览器运行，支持上传你的真实测试 CSV 或一键加载论文演示数据体验。",
      toolPrivacy: "🔒 原始实验数据不离开你的电脑",
      dzTitle: "拖拽 CSV 文件到此处，或点击选择文件",
      dzSub: "支持 3 列格式：time_h, voltage_V, temp_C（自动识别表头）",
      btnBrowse: "选择本地 CSV",
      btnDemoCsv: "一键载入论文演示数据",
      btnTplCsv: "下载 CSV 模板",
      tpDv: "有效压降阈值 |ΔV| (V)",
      tpShr: "自放热起始 dT/dt (°C/min)",
      tpPts: "最小连续确认点数",
      btnExportJson: "导出 JSON 报告",
      btnExportCsv: "导出带导数 CSV",
      tsHead: "自动诊断事件列表",
      sbTitle: "需要针对你课题组或产线的批量数据处理脚本（ARC / DSC / XRD / 充放电循环）？",
      sbDesc: "提供 Python / MATLAB 自动化管线、论文级批量绘图与私有本地网页工具定制。",
      sbBtn: "查看定制服务与联系 →",
      footerNote: "UCL MSc Electrochemical Propulsion Systems · 欢迎电池安全、BMS 算法与工程自动化合作交流。",
      flHub: "总主页",
      flGan: "GaN 肖特基平台",
    },
    en: {
      backHub: "← Portfolio Hub",
      brandSub: "UCL Battery Safety Interactive Lab",
      navSim: "BMS Simulator",
      navEvidence: "Characterization",
      navMech: "Mechanisms & Data",
      navTool: "CSV Event Detector",
      navPdf: "Thesis PDF ↗",
      heroEyebrow: "UCL Dept. of Chemical Engineering · MSc Electrochemical Propulsion Systems (2026)",
      heroTitle: 'Detecting Battery Failure <span class="accent-teal">~7 Hours</span> Before Thermal Runaway: Interactive BMS &amp; ARC Diagnostics Lab',
      heroLead: "Combining ARC adiabatic calorimetry, X-ray CT, XRD, DSC, and TGA on 100% SOC <code>BAK B18650CX-20M</code> cylindrical cells (hybrid LMFP/NMC cathode), this project uncovers two discrete pre-runaway voltage drops and a 3.2 V non-monotonic recovery — translated into a live BMS replay simulator and free client-side CSV detector.",
      metaAuthorL: "Author: ",
      metaSupL: "Supervisor: ",
      metaCellL: "Cell: ",
      ctaSim: "Launch BMS Warning Simulator ↓",
      ctaTool: "Analyze Your Own Battery CSV",
      ctaPdf: "Read Full Thesis PDF ↗",
      bndTag: "STUDY & DATA BOUNDARY",
      bnd1T: "Cell & Protocol Scope",
      bnd1D: "Exploratory single-cell ARC study (100% SOC BAK B18650CX-20M, HWS from 50 °C, 5 °C steps, 0.02 °C/min adiabatic threshold); not generalized across all chemistries/SOCs.",
      bnd2T: "Data-Quality Boundary (Critical)",
      bnd2D: "<code>&lt; 26.6 h</code> is quantitatively valid for Drop 1, Drop 2 &amp; recovery analysis; <code>≥ 26.6 h</code> hits ADC overload saturation and is treated qualitatively only.",
      bnd3T: "Ex-Situ Diagnostic Scope",
      bnd3D: "CT, XRD, DSC (≤120 °C), and TGA (≤111 °C) are pre-failure ex-situ baselines; terminal voltage alone cannot uniquely separate CID actuation from localized ISC.",
      k1L: "First Discrete Drop · Drop 1",
      k1S: "≈19.6 h · ≈110 °C · No synchronous thermal spike",
      k2L: "Second Deep Drop · Drop 2",
      k2S: "≈23.6 h · ≈125–130 °C · ~91% voltage collapse",
      k3L: "Anomalous Recovery",
      k3S: "≈23.7–26.2 h · +3.2 V rebound (rules out permanent hard ISC)",
      k4L: "Thermal Runaway Peak",
      k4S: "≈26.7 h · ~7.1 h lead time from Drop 1",
      simTitle: "ARC Voltage–Thermal Replay & Phased BMS Strategy Comparison",
      simDesc: "Scrub through the 27.5-hour adiabatic test or jump to key anomalies to compare a conventional temperature-only BMS against the thesis's multi-signal (V + dV/dt + T + dT/dt) framework.",
      jBase: "Baseline 10h",
      jRec: "Recovery 26.1h",
      jTr: "Overload & TR 26.7h",
      btnPlay: "▶ Auto Replay",
      btnPause: "⏸ Pause",
      chkShr: "Overlay self-heating rate dT/dt (log)",
      lgV: "Valid Voltage V(t)",
      lgOv: "Post-ADC Overload (qualitative)",
      lgT: "Surface Temp T(t)",
      lgShr: "Self-Heating dT/dt (log)",
      bmsPropName: "Proposed Multi-Signal BMS",
      bmsLeadL: "Lead time before peak TR",
      bmsTempName: "Conventional Temp-Only BMS",
      bmsTempLeadL: "First alarm / Lead time",
      thTitle: "Tune BMS Thresholds Live (Watch Lead-Time Shift)",
      thDv: "Discrete Drop Trigger ΔV",
      thTemp: "Temp-Only Alarm T_max",
      thShr: "Escalating dT/dt Trigger",
      evTitle: "Tabbed Multi-Modal Characterization Explorer",
      evDesc: "Inspect all five diagnostic techniques from Chapter 4 interactively — strictly grounded in the thesis measurements.",
      tabCt: "X-ray CT",
      tabXrd: "XRD Phases",
      tabDsc: "Stepped DSC",
      tabTga: "TGA Mass Loss",
      tabVt: "ARC V–T & dT/dt",
      ctBtnCid: "CID / Vent Disk",
      ctBtnTab: "Collector Tab",
      ctBtnCap: "Terminal Cap",
      ctBtnPtc: "Top Plate / PTC",
      ctBtnGasket: "Sealing Gasket",
      ctBtnJelly: "Jelly Roll",
      ctKicker: "Click any internal component to inspect failure relevance",
      ctFact1: "• <strong>Pre-failure structural integrity:</strong> Baseline X-ray CT confirmed intact jelly-roll alignment with no casing collapse prior to heating.",
      ctFact2: "• <strong>Top-cap concentration:</strong> Positive tab, CID, PTC, and terminal cap sit in one compact stack where micro-deformation or pressure immediately perturbs terminal voltage.",
      xrdChkBg: "Apply AsLS Background Subtraction",
      xrdH3: "Confirms Hybrid Olivine LMFP + Layered Oxide (NMC) Cathode",
      xrdP: "Quick (5.08 s/step) and long (40.005 s/step) scans achieve <code>r = 0.9941</code> correlation with <code>-0.000°</code> offset. After Asymmetric Least Squares (AsLS) baseline removal, the main peak sits at <code>35.6°</code> alongside layered-oxide peaks at 36–45°, 58–60°, 64–70°, and 77–78°.",
      xrdF1: "• <strong>Electrochemical implication:</strong> Explains balanced thermal baseline (LMFP) coupled with layered-oxide gas/heat escalation pathways.",
      xrdF2: "• <strong>Scope boundary:</strong> Pre-failure ex-situ XRD establishes composition, not in-operando lattice phase transitions.",
      dscModeHold: "Isothermal Stages (95–120 °C)",
      dscModeCool: "Cooling Curve (120→29.3 °C)",
      dscH3: "Smoothly Rising Heat Flow (95–120 °C) Without Catastrophic Peak",
      dscP: "Stepped DSC on LMFP/NMC coin samples (60 min holds from 95 to 120 °C) shows late-hold heat flow rising monotonically from <code>~4.95 mW</code> to <code>~6.09 mW</code>. Cooling crosses zero at 80–85 °C and 45 °C due to heat-capacity mismatch vs. cathode-free reference.",
      dscF1: "• <strong>Constraint on Drop 1:</strong> No sharp exothermic cathode breakdown occurs near ~110 °C, ruling out bulk cathode collapse as the trigger for Drop 1.",
      dscF2: "• <strong>Thermal control stability:</strong> Initial step overshoot +1.5 °C / -0.1 °C settles to ~0 °C within 20–30 min.",
      tgaMeta: "LMFP/NMC Cathode Powder · 25→110 °C (105 °C hold) · Initial 8.47 mg",
      tgaH3: "Gradual 2.7%–2.9% Mass Loss (0.23–0.24 mg) from Volatilization",
      tgaP: "Sample mass decreases steadily from <code>8.47 mg</code> to <code>8.23–8.24 mg</code> with minor step transitions near <code>36 min</code> and <code>68 min</code> (106→111 °C), indicating solvent/moisture volatilization rather than bulk cathode decomposition.",
      tgaF1: "• <strong>Mechanistic role:</strong> Low-temperature volatilization and side reactions drive gradual internal pressure build-up prior to venting.",
      tgaF2: "• <strong>Temperature limit:</strong> Upper bound of 111 °C covers Drop 1 but falls below Drop 2 (125–130 °C); future runs should reach 250–300 °C.",
      vtModeVt: "Voltage vs. Surface Temp (Fig 4.16)",
      vtModeShr: "Self-Heating dT/dt vs. Temp (Fig 4.15)",
      vtH3: "Clear Electrical-Before-Thermal Sequence Across Temperature",
      vtP: "Mapping voltage onto surface temperature shows Drop 1 at <code>~110 °C</code> (~0.05 °C/min) and Drop 2 at <code>~125–130 °C</code> (~0.14 °C/min), followed by non-monotonic recovery up to 3.45 V across 135–165 °C — hours before dT/dt explodes past <code>1000 °C/min</code> (peak <code>450 °C</code>).",
      vtF1: "• <strong>Engineering takeaway:</strong> Multi-signal BMS logic unlocks multi-hour warning margins that temperature-only monitoring misses.",
      mechTitle: "Complete Five-Stage Table (Table 4.1) & Competing Mechanisms",
      thEvent: "Event Stage",
      thTime: "Time (h)",
      thPreV: "Pre-Event V",
      thPostV: "Min / Post V",
      thResp: "Primary Voltage Signature",
      thThermal: "Thermal State",
      tb1R: "Drop ≈1.5 V (37–38%) to stable non-zero plateau",
      tb1T: "≈ 110 °C; slow self-heating",
      tb2E: "Post-Drop 1 Stabilization",
      tb2R: "Slight rebound then gradual decline",
      tb2T: "Gradually rising self-heating",
      tb3R: "Drop ≈2.05 V (≈91%), briefly near zero",
      tb3T: "≈ 125–130 °C; prior to rapid rise",
      tb4E: "Post-Drop 2 Recovery",
      tb4R: "Non-monotonic +3.2 V recovery (82–84% of initial OCV)",
      tb4T: "Accelerating self-heating (~3 h)",
      tb5E: "ADC Overload",
      tb5V: "Qualitative only",
      tb5R: "Termination of valid quantitative voltage",
      tb5T: "Approaching rapid 450 °C thermal runaway",
      m1Tag: "Hypothesis 01 · Best Fit to Recovery",
      m1Title: "Transient Electrical Contact Change (Top-Cap / Tab)",
      m1Desc: "Internal pressure, thermal expansion, or relief displacement perturbs contact resistance or briefly interrupts the positive tab path before mechanical relaxation re-establishes partial continuity (+3.2 V rebound).",
      m2Tag: "Hypothesis 02 · Safety Hardware",
      m2Title: "CID / Pressure-Relief Disk Interaction",
      m2Desc: "Gas evolution pushes internal pressure toward CID actuation thresholds. While CIDs are intended to open permanently, pre-rupture flexing or floating-terminal effects can mimic severe voltage collapses.",
      m3Tag: "Hypothesis 03 · Rules Out Hard ISC",
      m3Title: "Localized / Self-Clearing Micro-Short (Not Permanent ISC)",
      m3Desc: "A permanent hard internal short drives monotonic collapse to 0 V with immediate Joule heating — contradicted by the 3-hour recovery. Transient localized ISC cannot yet be fully excluded without in-situ imaging.",
      toolTitle: "Free Client-Side ARC / Battery Voltage-Anomaly CSV Detector",
      toolDesc: "Implements Section 3.2 of the thesis (baseline noise band + dV/dt derivative + ≥3-point persistence + dT/dt self-heating onset) directly in your browser. Zero upload, 100% private.",
      toolPrivacy: "🔒 100% Client-Side · Raw Data Never Leaves Browser",
      dzTitle: "Drag & drop a CSV file here, or click to browse",
      dzSub: "3 columns: time_h, voltage_V, temp_C (headers auto-detected)",
      btnBrowse: "Select Local CSV",
      btnDemoCsv: "Load Thesis Demo Dataset",
      btnTplCsv: "Download CSV Template",
      tpDv: "Valid Drop Threshold |ΔV| (V)",
      tpShr: "Self-Heating Onset (°C/min)",
      tpPts: "Min Persistence Points",
      btnExportJson: "Export JSON Report",
      btnExportCsv: "Export Annotated CSV",
      tsHead: "Detected Events Summary",
      sbTitle: "Need custom Python/MATLAB pipelines for your lab's ARC, DSC, XRD or cycler batch reports?",
      sbDesc: "Custom data-cleaning scripts, publication-grade batch plotting, and private browser tools.",
      sbBtn: "View Automation Services →",
      footerNote: "UCL MSc Electrochemical Propulsion Systems · Open to battery safety, BMS & lab automation collaborations.",
      flHub: "Portfolio Hub",
      flGan: "GaN Device Lab",
    },
  };

  const ctPartsInfo = {
    cid: {
      zh: ["压力泄放片 / 电流切断装置（CID）", "位于正极导电路径关键节点。随低温副反应产气导致内压升高，泄压片发生形变并可能触发 CID 断开正极连接；压力变化或结构回弹也可能引起瞬态接触改变，与 Drop 1 / Drop 2 强相关。"],
      en: ["Pressure-Relief Disk / Current Interrupt Device (CID)", "Positioned directly in the positive electrical path. Rising gas pressure deforms the disk to disconnect current; mechanical flexing or partial re-contact around actuation closely aligns with Drop 1 and Drop 2."],
    },
    tab: {
      zh: ["正极集流极耳（Positive Collector Tab）", "连接内部卷芯正极集流体与顶部端盖。若在升温与内压冲击下发生焊点微松动或接触电阻突增，会导致端电压离散阶跃与非单调波动。"],
      en: ["Positive Current-Collector Tab", "Bridges the internal jelly roll to the top cap. Thermal expansion or pressure-induced displacement at the tab weld can cause discrete voltage steps and non-monotonic recovery."],
    },
    cap: {
      zh: ["正极顶盖端子（Positive Terminal Cap）", "外部电压测试引线的直接接触点。ARC 测量记录的是顶盖与钢壳之间的外部端电压，因此内部任何串联保护件状态都会耦合至采集信号。"],
      en: ["Positive Terminal Cap", "External voltage sensing point during ARC. Any impedance jump or transient break inside the top-cap stack appears directly on the open-circuit voltage channel."],
    },
    ptc: {
      zh: ["顶板与 PTC 热敏电阻（Tentative）", "位于端盖层叠结构内，过温或过流时电阻急剧上升以限制电流，同时与压力泄放结构共享热-力耦合环境。"],
      en: ["Top Cover Plate & PTC Thermistor (Tentative)", "Stacked beneath the terminal cap; rises sharply in resistance under over-temperature/over-current while sharing the same thermo-mechanical stress zone."],
    },
    gasket: {
      zh: ["绝缘密封圈（Insulating Sealing Gasket）", "维持端盖与钢壳卷边之间的电绝缘与气密性。高温软化（>110 °C）可能改变顶盖组件压紧力与泄气路径。"],
      en: ["Insulating Sealing Gasket", "Maintains electrical isolation and gas seal at the crimped can edge. Thermal softening above 110 °C can alter clamping force and venting behavior."],
    },
    jelly: {
      zh: ["卷芯结构（正极 / 隔膜 / 负极）", "LMFP/NMC 正极、聚烯烃隔膜与石墨负极交替卷绕。CT 证实测试前无塌陷，而 ~110–130 °C 区间 SEI 分解与隔膜软化是产气与局部微短路的前兆来源。"],
      en: ["Wound Jelly Roll (Cathode / Separator / Anode)", "Alternating layers of LMFP/NMC cathode, polyolefin separator, and graphite anode. Baseline CT confirms intact alignment before SEI decomposition and separator softening begin."],
    },
    can: {
      zh: ["圆柱钢壳（Steel Can）", "提供刚性约束（约占电芯质量 13.53%），使内部电解液挥发与副反应产气在封闭空间内转化为显著内压，推动顶盖保护结构响应。"],
      en: ["Cylindrical Steel Can", "Rigid casing (~13.53 wt%) that confines early volatilization and side-reaction gases, converting chemical degradation into internal pressure that acts on the top cap."],
    },
  };

  let currentLang = localStorage.getItem("tianli_lang_pref") || "en";
  let currentTime = 23.65;
  let playing = false;
  let playTimer = null;
  let activeCtPart = "cid";
  let dscMode = "hold";
  let vtMode = "vt";
  let currentCsvData = null;
  let lastCsvReport = null;

  function applyLang(lang, persist = false) {
    currentLang = lang;
    if (persist) {
      localStorage.setItem("tianli_lang_pref", lang);
      localStorage.setItem("tianli_lang", lang);
    }
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    const dict = i18n[lang];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (dict[k] !== undefined) el.innerHTML = dict[k];
    });
    document.querySelectorAll("[data-lang-label]").forEach((p) => {
      p.classList.toggle("active", p.getAttribute("data-lang-label") === lang);
    });
    document.getElementById("playBtn").textContent = playing ? dict.btnPause : dict.btnPlay;
    updateCtInfo(activeCtPart);
    renderSimulator();
    drawXRD();
    drawDSC();
    drawTGA();
    drawVT();
    if (currentCsvData) runCsvAnalysis(currentCsvData);
  }

  document.getElementById("langToggle").addEventListener("click", () => {
    applyLang(currentLang === "zh" ? "en" : "zh", true);
  });

  // =========================================================================
  // 3. INTERACTIVE ARC REPLAY & BMS PHASED WARNING SIMULATOR
  // =========================================================================
  const timeSlider = document.getElementById("timeSlider");
  const dvSlider = document.getElementById("dvSlider");
  const tMaxSlider = document.getElementById("tMaxSlider");
  const shrSlider = document.getElementById("shrSlider");
  const showShrToggle = document.getElementById("showShrToggle");

  function computeBmsMetrics() {
    const dvTh = parseFloat(dvSlider.value);
    const tMax = parseFloat(tMaxSlider.value);
    const shrTh = parseFloat(shrSlider.value);
    const peakTrTime = 26.72;

    // Find conventional temp alarm time
    const tempAlarmPt = denseARC.find((p) => p.T >= tMax);
    const tempAlarmTime = tempAlarmPt ? tempAlarmPt.t : peakTrTime;

    // Proposed multi-signal: L1 triggered if Drop 1 (1.5V) >= dvTh; L2 at Drop 2 (2.05V) >= dvTh or shr >= shrTh
    const l1Time = 1.50 >= dvTh ? 19.65 : (2.05 >= dvTh ? 23.65 : null);
    const l2Time = 2.05 >= dvTh ? 23.65 : null;
    const shrPt = denseARC.find((p) => p.shr >= shrTh);
    const l3Time = shrPt ? shrPt.t : peakTrTime;

    return { dvTh, tMax, shrTh, peakTrTime, tempAlarmTime, l1Time, l2Time, l3Time };
  }

  function renderSimulator() {
    const pt = interpolateARC(currentTime);
    const m = computeBmsMetrics();
    const zh = currentLang === "zh";

    document.getElementById("dvVal").textContent = `${m.dvTh.toFixed(2)} V`;
    document.getElementById("tMaxVal").textContent = `${m.tMax} °C`;
    document.getElementById("shrVal").textContent = `${m.shrTh.toFixed(1)} °C/min`;

    const vDisplay = pt.t >= 26.62 ? (zh ? "过载(定性)" : "Overload(qual.)") : `${pt.v.toFixed(2)} V`;
    document.getElementById("liveReadout").innerHTML =
      `t = <strong>${pt.t.toFixed(2)} h</strong> · V = <strong>${vDisplay}</strong> · T = <strong>${pt.T.toFixed(1)} °C</strong> · dT/dt = <strong>${pt.shr < 1 ? pt.shr.toFixed(3) : pt.shr.toFixed(1)} °C/min</strong>`;

    // Stage narrative
    const stageBadge = document.getElementById("stageBadge");
    const stageTitle = document.getElementById("stageTitle");
    const stageDesc = document.getElementById("stageDesc");
    if (pt.t < 19.55) {
      stageBadge.textContent = zh ? "STAGE 1 · 稳态 / 缓慢自放热" : "STAGE 1 · SLOW SELF-HEATING";
      stageTitle.textContent = zh ? "基线缓降期（4.17 → 3.98 V）" : "Baseline Slow Drift (4.17 → 3.98 V)";
      stageDesc.textContent = zh
        ? "电芯按 HWS 程序阶梯升温至 ~95 °C 进入绝热追踪，端电压平稳缓降，无显著电学突变。"
        : "Cell steps up via HWS into adiabatic tracking (~95 °C); terminal voltage drifts gently with no discrete electrical anomaly.";
    } else if (pt.t < 23.55) {
      stageBadge.textContent = "DROP 1 · ≈19.6 h · ≈110 °C";
      stageTitle.textContent = zh ? "首次离散电压跌落（3.98 → 2.48 V）" : "First Discrete Voltage Drop (3.98 → 2.48 V)";
      stageDesc.textContent = zh
        ? "端电压突降约 1.5 V（37–38%）后维持稳定非零平台，且无同步温升尖峰——比剧烈热失控提前约 7.1 小时。"
        : "Abrupt ~1.5 V (37–38%) drop to a stable non-zero plateau with no synchronous temperature spike — ~7.1 hours ahead of runaway.";
    } else if (pt.t < 24.1) {
      stageBadge.textContent = "DROP 2 · ≈23.6 h · ≈125–130 °C";
      stageTitle.textContent = zh ? "二次深度压降（2.25 → 0.20 V）" : "Second Deep Voltage Drop (2.25 → 0.20 V)";
      stageDesc.textContent = zh
        ? "电压瞬跌 2.05 V（91%）短暂逼近零点，但电芯尚未失控；传统单一温度阈值往往在此阶段仍保持静默。"
        : "2.05 V (91%) drop briefly approaches 0 V while temperature is still only 125–130 °C; temperature-only BMS remains blind.";
    } else if (pt.t < 26.62) {
      stageBadge.textContent = zh ? "RECOVERY · 23.7–26.2 h" : "ANOMALOUS RECOVERY · 23.7–26.2 h";
      stageTitle.textContent = zh ? "非单调电压回升至 3.45 V（自放热持续加速）" : "Non-Monotonic Recovery to 3.45 V (Accelerating Self-Heating)";
      stageDesc.textContent = zh
        ? "电压回升约 3.2 V（达初始 OCV 的 82–84%），直接否定了“永久硬短路”假说；但危险并未解除，热失控在 3 小时内逼近。"
        : "A +3.2 V rebound (82–84% of initial OCV) refutes permanent hard ISC — yet self-heating accelerates relentlessly toward thermal runaway.";
    } else {
      stageBadge.textContent = zh ? "OVERLOAD & RUNAWAY · ≥26.6 h" : "ADC OVERLOAD & RUNAWAY · ≥26.6 h";
      stageTitle.textContent = zh ? "ADC 量程过载 → 450 °C 剧烈热失控" : "ADC Overload → 450 °C Rapid Thermal Runaway";
      stageDesc.textContent = zh
        ? "超过 26.6 h 后电压通道进入饱和（灰线仅定性），自放热率跨数量级跃升至 >1000 °C/min，表面峰值温度达 450 °C。"
        : "Past 26.6 h voltage saturates (qualitative only) while self-heating surges past 1000 °C/min to a 450 °C peak.";
    }

    // Proposed BMS state at currentTime
    const propPill = document.getElementById("propStatePill");
    const propLead = document.getElementById("propLeadVal");
    const propNote = document.getElementById("propNote");
    if (pt.t >= m.l3Time) {
      propPill.textContent = zh ? "L3 紧急切断" : "L3 IMMINENT TR";
      propPill.className = "state-pill danger";
      propNote.textContent = zh ? "多信号确认热失控临近（压降历史 + 加速自放热），触发最高级热管理与排烟隔离。" : "Confirmed escalating runaway (prior voltage events + high dT/dt); trigger maximum thermal mitigation.";
    } else if (m.l2Time && pt.t >= m.l2Time) {
      propPill.textContent = zh ? "L2 升级告警" : "L2 ESCALATION";
      propPill.className = "state-pill danger";
      propNote.textContent = zh ? "捕获二次深度压降与后续回升，标记“CID/接触变化 vs 局部内短路”歧义，禁止因电压回升自动复位报警。" : "Second deep drop + recovery flagged; latches alarm to prevent false reset while noting CID vs. localized ISC ambiguity.";
    } else if (m.l1Time && pt.t >= m.l1Time) {
      propPill.textContent = zh ? "L1 早期异常" : "L1 EARLY ANOMALY";
      propPill.className = "state-pill warn";
      propNote.textContent = zh ? "在表面仅 ~110 °C 时即通过离散压降捕获早期电学异常，赢得约 7 小时干预与降载窗口。" : "Discrete voltage drop flagged at ~110 °C, opening a ~7-hour early intervention window.";
    } else {
      propPill.textContent = zh ? "L0 正常监测" : "L0 NOMINAL";
      propPill.className = "state-pill ok";
      propNote.textContent = zh ? "当前电压、dV/dt 与自放热率均处于基线窗口内。" : "Voltage, dV/dt, and self-heating rate remain within baseline bounds.";
    }
    const l1LeadStr = m.l1Time ? `~${(m.peakTrTime - m.l1Time).toFixed(1)} h` : (zh ? "未触发" : "N/A");
    const l2LeadStr = m.l2Time ? `~${(m.peakTrTime - m.l2Time).toFixed(1)} h` : (zh ? "未触发" : "N/A");
    propLead.textContent = `${l1LeadStr} (L1) / ${l2LeadStr} (L2)`;

    // Conventional Temp-Only BMS state
    const tempPill = document.getElementById("tempStatePill");
    const tempLead = document.getElementById("tempLeadVal");
    const tempNote = document.getElementById("tempNote");
    const tempLeadH = Math.max(0, m.peakTrTime - m.tempAlarmTime);
    tempLead.textContent = `${m.tempAlarmTime.toFixed(1)} h (~${tempLeadH.toFixed(1)} h)`;
    if (pt.T >= m.tMax) {
      tempPill.textContent = zh ? "高温报警触发" : "TEMP ALARM";
      tempPill.className = "state-pill danger";
      tempNote.textContent = zh
        ? `当前温度已达 ${pt.T.toFixed(1)} °C（≥ ${m.tMax} °C），但比多信号 L1 晚了约 ${(m.tempAlarmTime - (m.l1Time || m.tempAlarmTime)).toFixed(1)} 小时。`
        : `Reached ${pt.T.toFixed(1)} °C (≥ ${m.tMax} °C), alerting ~${(m.tempAlarmTime - (m.l1Time || m.tempAlarmTime)).toFixed(1)} h later than multi-signal L1.`;
    } else {
      tempPill.textContent = zh ? "未触发报警" : "NO ALARM";
      tempPill.className = "state-pill ok";
      tempNote.textContent = zh
        ? `当前温度 ${pt.T.toFixed(1)} °C 仍低于 ${m.tMax} °C 设定门槛；在两次电压异常期间可能保持静默。`
        : `Surface temp (${pt.T.toFixed(1)} °C) is still below ${m.tMax} °C; stays silent during early electrical anomalies.`;
    }

    drawArcSimCanvas(m);
  }

  function drawArcSimCanvas(m) {
    const canvas = document.getElementById("arcSimCanvas");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 760, H = 360;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const pad = { l: 50, r: 58, t: 28, b: 36 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    const xOf = (t) => pad.l + (t / 27.5) * pw;
    const yV = (v) => pad.t + ph - (v / 4.5) * ph;
    const yT = (T) => pad.t + ph - (Math.min(T, 480) / 480) * ph;
    const yShr = (s) => {
      const lg = Math.log10(Math.max(0.002, Math.min(2000, s)));
      const norm = (lg - Math.log10(0.002)) / (Math.log10(2000) - Math.log10(0.002));
      return pad.t + ph - norm * ph;
    };

    ctx.fillStyle = "#111513";
    ctx.fillRect(0, 0, W, H);

    // Horizontal grid + Left Y (Voltage) + Right Y (Temp)
    ctx.font = "11px ui-monospace, monospace";
    for (let v = 0; v <= 4; v++) {
      const y = yV(v);
      ctx.strokeStyle = "rgba(244,244,237,0.1)";
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
      ctx.fillStyle = "#d2ff00";
      ctx.fillText(`${v}.0 V`, 8, y + 4);
    }
    [0, 120, 240, 360, 480].forEach((T) => {
      const y = yT(T);
      ctx.fillStyle = "#e5a93b";
      ctx.fillText(`${T}°C`, W - pad.r + 8, y + 4);
    });

    // Post-ADC overload zone shading
    ctx.fillStyle = "rgba(224, 90, 58, 0.18)";
    ctx.fillRect(xOf(26.62), pad.t, xOf(27.5) - xOf(26.62), ph);
    ctx.fillStyle = "#111513";
    ctx.fillRect(xOf(26.62) - 86, pad.t + 44, 80, 18);
    ctx.strokeStyle = "#e05a3a";
    ctx.strokeRect(xOf(26.62) - 86, pad.t + 44, 80, 18);
    ctx.fillStyle = "#e05a3a";
    ctx.font = "bold 9px ui-monospace, monospace";
    ctx.fillText("ADC OVERLOAD", xOf(26.62) - 81, pad.t + 56);

    // Threshold line for T_max
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "rgba(229, 169, 59, 0.5)";
    ctx.beginPath(); ctx.moveTo(pad.l, yT(m.tMax)); ctx.lineTo(W - pad.r, yT(m.tMax)); ctx.stroke();
    ctx.fillStyle = "#e5a93b";
    ctx.fillText(`T_alarm ${m.tMax}°C`, pad.l + 6, yT(m.tMax) - 5);
    ctx.restore();

    // Event vertical guide lines (well-separated labels with zero overlap)
    const eventLines = [
      { t: 19.65, label: "Drop 1 (19.6h)", color: "#e5a93b", dx: -92, dy: 14 },
      { t: 23.65, label: "Drop 2 (23.6h)", color: "#e05a3a", dx: -92, dy: 30 },
    ];
    eventLines.forEach((ev) => {
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = ev.color;
      ctx.globalAlpha = 0.72;
      ctx.beginPath(); ctx.moveTo(xOf(ev.t), pad.t); ctx.lineTo(xOf(ev.t), pad.t + ph); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = ev.color;
      ctx.font = "bold 10px ui-monospace, monospace";
      ctx.fillText(ev.label, xOf(ev.t) + ev.dx, pad.t + ev.dy);
    });

    // Optional Log Self-Heating Rate dT/dt curve
    if (showShrToggle.checked) {
      ctx.beginPath();
      denseARC.forEach((p, idx) => {
        const x = xOf(p.t), y = yShr(p.shr);
        idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.strokeStyle = "rgba(244, 244, 237, 0.5)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Surface Temperature curve
    ctx.beginPath();
    denseARC.forEach((p, idx) => {
      const x = xOf(p.t), y = yT(p.T);
      idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = "#e5a93b";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Valid Voltage curve (< 26.62 h)
    ctx.beginPath();
    let started = false;
    denseARC.forEach((p) => {
      if (p.t > 26.62) return;
      const x = xOf(p.t), y = yV(p.v);
      if (!started) { ctx.moveTo(x, y); started = true; } else { ctx.lineTo(x, y); }
    });
    ctx.strokeStyle = "#d2ff00";
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Post-overload qualitative tail
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(xOf(26.62), yV(3.35));
    ctx.lineTo(xOf(26.72), yV(0.16));
    ctx.lineTo(xOf(27.5), yV(0.15));
    ctx.strokeStyle = "#889182";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // Current scrubber cursor
    const cur = interpolateARC(currentTime);
    const cx = xOf(cur.t);
    ctx.strokeStyle = "rgba(244, 244, 237, 0.55)";
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(cx, pad.t); ctx.lineTo(cx, pad.t + ph); ctx.stroke();

    // Active points
    const drawPt = (x, y, fill) => {
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = "#111513"; ctx.lineWidth = 2; ctx.stroke();
    };
    drawPt(cx, yT(cur.T), "#e5a93b");
    if (cur.t <= 26.62) drawPt(cx, yV(cur.v), "#d2ff00");

    // X-axis labels
    ctx.fillStyle = "#a6aea0";
    ctx.font = "11px ui-monospace, monospace";
    [0, 4, 8, 12, 16, 20, 24, 27].forEach((hr) => {
      ctx.fillText(`${hr}h`, xOf(hr) - 9, H - 12);
    });
  }

  // Interactive hover/click scrubbing on simulator canvas
  const simCanvas = document.getElementById("arcSimCanvas");
  const arcTooltip = document.getElementById("arcTooltip");
  simCanvas.addEventListener("mousemove", (e) => {
    const rect = simCanvas.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * 760;
    const t = Math.max(0, Math.min(27.5, ((relX - 50) / (760 - 108)) * 27.5));
    const p = interpolateARC(t);
    arcTooltip.classList.remove("hidden");
    arcTooltip.style.left = `${Math.min(rect.width - 175, Math.max(10, e.clientX - rect.left + 12))}px`;
    arcTooltip.style.top = `${Math.max(10, e.clientY - rect.top - 52)}px`;
    arcTooltip.innerHTML = `t = ${p.t.toFixed(2)} h<br>V = ${p.t >= 26.62 ? "ADC Overload" : p.v.toFixed(2) + " V"}<br>T = ${p.T.toFixed(1)} °C · dT/dt = ${p.shr < 1 ? p.shr.toFixed(3) : p.shr.toFixed(1)}`;
  });
  simCanvas.addEventListener("mouseleave", () => arcTooltip.classList.add("hidden"));
  simCanvas.addEventListener("click", (e) => {
    const rect = simCanvas.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * 760;
    currentTime = Math.max(0, Math.min(27.5, ((relX - 50) / (760 - 108)) * 27.5));
    timeSlider.value = currentTime.toFixed(2);
    renderSimulator();
  });

  timeSlider.addEventListener("input", () => {
    currentTime = parseFloat(timeSlider.value);
    renderSimulator();
  });
  [dvSlider, tMaxSlider, shrSlider, showShrToggle].forEach((el) => el.addEventListener("input", renderSimulator));

  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentTime = parseFloat(btn.getAttribute("data-jump"));
      timeSlider.value = currentTime;
      renderSimulator();
    });
  });

  document.getElementById("playBtn").addEventListener("click", () => {
    playing = !playing;
    document.getElementById("playBtn").textContent = playing ? i18n[currentLang].btnPause : i18n[currentLang].btnPlay;
    if (playing) {
      if (currentTime >= 27.4) currentTime = 0;
      playTimer = setInterval(() => {
        currentTime = Math.min(27.5, currentTime + 0.12);
        timeSlider.value = currentTime.toFixed(2);
        renderSimulator();
        if (currentTime >= 27.5) {
          playing = false;
          clearInterval(playTimer);
          document.getElementById("playBtn").textContent = i18n[currentLang].btnPlay;
        }
      }, 65);
    } else {
      clearInterval(playTimer);
    }
  });

  // =========================================================================
  // 4. MULTI-TECHNIQUE TABBED EVIDENCE (CT / XRD / DSC / TGA / V-T)
  // =========================================================================
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`tab-${btn.getAttribute("data-tab")}`).classList.add("active");
    });
  });

  function updateCtInfo(part) {
    activeCtPart = part;
    document.querySelectorAll(".ct-part").forEach((el) => el.classList.toggle("active", el.getAttribute("data-part") === part));
    document.querySelectorAll("#ctButtons .mini-pill").forEach((b) => b.classList.toggle("active", b.getAttribute("data-part") === part));
    const entry = ctPartsInfo[part] || ctPartsInfo.cid;
    const [title, desc] = entry[currentLang];
    document.getElementById("ctPartTitle").textContent = title;
    document.getElementById("ctPartDesc").textContent = desc;
  }
  document.querySelectorAll(".ct-part, #ctButtons .mini-pill").forEach((el) => {
    el.addEventListener("click", () => updateCtInfo(el.getAttribute("data-part")));
  });

  // XRD interactive chart (Faithful to Thesis Fig 4.2-4.5)
  const lmfpPeaks = [
    [17.1, 20], [20.7, 45], [22.6, 18], [25.6, 68], [29.6, 74], [32.2, 27],
    [35.6, 100], [36.5, 36], [39.7, 20], [42.1, 21], [44.7, 76], [49.1, 20],
    [52.4, 46], [56.2, 24], [61.5, 22], [65.1, 21],
  ];
  const nmcPeaks = [
    [18.7, 36], [36.7, 35], [38.2, 16], [44.5, 72], [48.6, 18], [58.7, 19],
    [64.5, 20], [65.2, 18], [68.4, 15], [77.6, 10],
  ];

  function drawXRD() {
    const canvas = document.getElementById("xrdCanvas");
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 600, H = 300;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const subBg = document.getElementById("xrdBgToggle").checked;
    const showLmfp = document.getElementById("xrdLmfpToggle").checked;
    const showNmc = document.getElementById("xrdNmcToggle").checked;

    const pad = { l: 44, r: 16, t: 18, b: 44 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;
    const xOf = (deg) => pad.l + ((deg - 5) / 75) * pw;
    const yOf = (val) => pad.t + ph - (val / 120) * ph;

    ctx.fillStyle = "#111513"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(244,244,237,0.1)";
    [0, 25, 50, 75, 100].forEach((v) => {
      ctx.beginPath(); ctx.moveTo(pad.l, yOf(v)); ctx.lineTo(W - pad.r, yOf(v)); ctx.stroke();
      ctx.fillStyle = "#a6aea0"; ctx.font = "10px monospace";
      ctx.fillText(`${v}`, 14, yOf(v) + 3);
    });

    // Synthesize pattern
    ctx.beginPath();
    for (let deg = 5; deg <= 80; deg += 0.25) {
      const bg = 6 + ((deg - 5) / 75) * 44;
      let sig = 0;
      lmfpPeaks.forEach(([p, a]) => { sig += a * Math.exp(-Math.pow((deg - p) / 0.38, 2)); });
      nmcPeaks.forEach(([p, a]) => { sig += a * 0.72 * Math.exp(-Math.pow((deg - p) / 0.42, 2)); });
      const val = Math.min(118, (subBg ? sig : Math.min(115, sig * 0.72 + bg)));
      const x = xOf(deg), y = yOf(val);
      deg === 5 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "#f4f4ed"; ctx.lineWidth = 1.6; ctx.stroke();

    if (!subBg) {
      ctx.save(); ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(xOf(5), yOf(6)); ctx.lineTo(xOf(80), yOf(50));
      ctx.strokeStyle = "#e5a93b"; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
    }

    // Reference sticks
    if (showLmfp) {
      ctx.strokeStyle = "#d2ff00"; ctx.lineWidth = 1.5;
      lmfpPeaks.forEach(([p]) => {
        ctx.beginPath(); ctx.moveTo(xOf(p), H - 28); ctx.lineTo(xOf(p), H - 19); ctx.stroke();
      });
    }
    if (showNmc) {
      ctx.strokeStyle = "#e05a3a"; ctx.lineWidth = 1.5;
      nmcPeaks.forEach(([p]) => {
        ctx.beginPath(); ctx.moveTo(xOf(p), H - 16); ctx.lineTo(xOf(p), H - 7); ctx.stroke();
      });
    }

    ctx.fillStyle = "#a6aea0"; ctx.font = "10px monospace";
    [10, 20, 30, 40, 50, 60, 70, 80].forEach((d) => ctx.fillText(`${d}°`, xOf(d) - 7, H - 31));
    ctx.fillStyle = "#d2ff00"; ctx.fillText("35.6° max", xOf(35.6) + 5, yOf(subBg ? 100 : 88));
  }
  ["xrdBgToggle", "xrdLmfpToggle", "xrdNmcToggle"].forEach((id) => document.getElementById(id).addEventListener("change", drawXRD));

  // DSC Interactive Chart (Faithful to Thesis Fig 4.7 & Fig 4.8)
  function drawDSC() {
    const canvas = document.getElementById("dscCanvas");
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 600, H = 300;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const pad = { l: 50, r: 22, t: 22, b: 36 };
    const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
    ctx.fillStyle = "#111513"; ctx.fillRect(0, 0, W, H);
    ctx.font = "10px monospace";

    if (dscMode === "hold") {
      // Late-hold differential heat flow: 95->120 °C, 4.95 -> 6.09 mW
      const pts = [[95, 4.95], [100, 5.33], [105, 5.69], [110, 5.72], [115, 5.93], [120, 6.09]];
      const xOf = (t) => pad.l + ((t - 93) / 29) * pw;
      const yOf = (q) => pad.t + ph - ((q - 4.7) / 1.6) * ph;

      [4.8, 5.2, 5.6, 6.0].forEach((q) => {
        ctx.strokeStyle = "rgba(244,244,237,0.1)";
        ctx.beginPath(); ctx.moveTo(pad.l, yOf(q)); ctx.lineTo(W - pad.r, yOf(q)); ctx.stroke();
        ctx.fillStyle = "#a6aea0"; ctx.fillText(`${q.toFixed(1)} mW`, 4, yOf(q) + 3);
      });

      ctx.beginPath();
      pts.forEach(([t, q], i) => (i === 0 ? ctx.moveTo(xOf(t), yOf(q)) : ctx.lineTo(xOf(t), yOf(q))));
      ctx.strokeStyle = "#d2ff00"; ctx.lineWidth = 2.4; ctx.stroke();

      pts.forEach(([t, q]) => {
        ctx.beginPath(); ctx.arc(xOf(t), yOf(q), 5, 0, Math.PI * 2);
        ctx.fillStyle = "#d2ff00"; ctx.fill();
        ctx.fillStyle = "#f4f4ed"; ctx.fillText(`${q.toFixed(2)}`, xOf(t) - 12, yOf(q) - 10);
        ctx.fillStyle = "#a6aea0"; ctx.fillText(`${t}°C`, xOf(t) - 12, H - 12);
      });
    } else {
      // Cooling 120 -> 29.3 °C (Fig 4.8: crosses 0 at ~82°C and ~45°C, min ~-2.2 mW at 62°C)
      const pts = [[120, 6.8], [115, 1.4], [108, 1.7], [95, 0.9], [82, 0.0], [62, -2.2], [45, 0.0], [29.3, 4.5]];
      const xOf = (t) => pad.l + ((125 - t) / 100) * pw;
      const yOf = (q) => pad.t + ph - ((q + 3.5) / 11.5) * ph;

      [-2, 0, 2, 4, 6].forEach((q) => {
        ctx.strokeStyle = q === 0 ? "rgba(210,255,0,0.45)" : "rgba(244,244,237,0.1)";
        ctx.beginPath(); ctx.moveTo(pad.l, yOf(q)); ctx.lineTo(W - pad.r, yOf(q)); ctx.stroke();
        ctx.fillStyle = "#a6aea0"; ctx.fillText(`${q} mW`, 8, yOf(q) + 3);
      });

      ctx.beginPath();
      pts.forEach(([t, q], i) => (i === 0 ? ctx.moveTo(xOf(t), yOf(q)) : ctx.lineTo(xOf(t), yOf(q))));
      ctx.strokeStyle = "#f4f4ed"; ctx.lineWidth = 2.4; ctx.stroke();

      [120, 100, 80, 60, 40].forEach((t) => {
        ctx.fillStyle = "#a6aea0"; ctx.fillText(`${t}°C`, xOf(t) - 12, H - 12);
      });
      ctx.fillStyle = "#d2ff00";
      ctx.fillText("Zero crossing (~82°C)", xOf(82) - 20, yOf(0) - 10);
      ctx.fillText("Zero crossing (~45°C)", xOf(45) - 48, yOf(0) + 16);
    }
  }
  document.querySelectorAll("[data-dsc-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-dsc-mode]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      dscMode = btn.getAttribute("data-dsc-mode");
      drawDSC();
    });
  });

  // TGA Interactive Chart (Faithful to Thesis Fig 4.10: 8.47 -> 8.235 mg over 100 min, steps at 36 & 68 min)
  function drawTGA() {
    const canvas = document.getElementById("tgaCanvas");
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 600, H = 300;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const pad = { l: 54, r: 20, t: 22, b: 36 };
    const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
    const xOf = (min) => pad.l + (min / 100) * pw;
    const yOf = (mg) => pad.t + ph - ((mg - 8.20) / 0.32) * ph;

    ctx.fillStyle = "#111513"; ctx.fillRect(0, 0, W, H);
    ctx.font = "10px monospace";
    [8.20, 8.28, 8.36, 8.44, 8.50].forEach((mg) => {
      ctx.strokeStyle = "rgba(244,244,237,0.1)";
      ctx.beginPath(); ctx.moveTo(pad.l, yOf(mg)); ctx.lineTo(W - pad.r, yOf(mg)); ctx.stroke();
      ctx.fillStyle = "#a6aea0"; ctx.fillText(`${mg.toFixed(2)}mg`, 4, yOf(mg) + 3);
    });

    const pts = [
      [0, 8.47], [8, 8.44], [18, 8.405], [30, 8.375], [35.5, 8.365],
      [36.5, 8.342], [50, 8.322], [67, 8.301], [69, 8.275], [82, 8.260], [100, 8.235]
    ];
    ctx.beginPath();
    pts.forEach(([t, m], i) => (i === 0 ? ctx.moveTo(xOf(t), yOf(m)) : ctx.lineTo(xOf(t), yOf(m))));
    ctx.strokeStyle = "#f4f4ed"; ctx.lineWidth = 2.4; ctx.stroke();

    // Highlight 36 min and 68 min steps
    [[36, 8.342, "Step ~36 min"], [68, 8.275, "Step ~68 min (106→111°C)"]].forEach(([t, m, lbl]) => {
      ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = "#d2ff00";
      ctx.beginPath(); ctx.moveTo(xOf(t), pad.t); ctx.lineTo(xOf(t), pad.t + ph); ctx.stroke();
      ctx.restore();
      ctx.beginPath(); ctx.arc(xOf(t), yOf(m), 4.5, 0, Math.PI * 2); ctx.fillStyle = "#d2ff00"; ctx.fill();
      ctx.fillStyle = "#d2ff00"; ctx.fillText(lbl, xOf(t) + 6, yOf(m) - 8);
    });

    [0, 20, 40, 60, 80, 100].forEach((m) => {
      ctx.fillStyle = "#a6aea0"; ctx.fillText(`${m}m`, xOf(m) - 8, H - 12);
    });
  }

  // ARC V-T & Self-Heating Rate Chart (Fig 4.15 & Fig 4.16)
  function drawVT() {
    const canvas = document.getElementById("vtCanvas");
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 600, H = 300;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const pad = { l: 54, r: 20, t: 22, b: 36 };
    const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
    ctx.fillStyle = "#111513"; ctx.fillRect(0, 0, W, H);
    ctx.font = "10px monospace";

    if (vtMode === "vt") {
      // V vs T (30 -> 190 °C, Fig 4.16)
      const pts = [[30, 4.17], [70, 4.09], [109, 3.98], [110, 2.48], [128, 2.25], [125, 0.20], [130, 0.65], [133, 1.80], [136, 1.62], [146, 3.38], [156, 3.48], [176, 3.38], [181, 1.75]];
      const xOf = (T) => pad.l + ((T - 30) / 160) * pw;
      const yOf = (v) => pad.t + ph - (v / 4.5) * ph;
      [0, 1, 2, 3, 4].forEach((v) => {
        ctx.strokeStyle = "rgba(244,244,237,0.1)";
        ctx.beginPath(); ctx.moveTo(pad.l, yOf(v)); ctx.lineTo(W - pad.r, yOf(v)); ctx.stroke();
        ctx.fillStyle = "#a6aea0"; ctx.fillText(`${v} V`, 14, yOf(v) + 3);
      });
      ctx.beginPath();
      pts.forEach(([T, v], i) => (i === 0 ? ctx.moveTo(xOf(T), yOf(v)) : ctx.lineTo(xOf(T), yOf(v))));
      ctx.strokeStyle = "#d2ff00"; ctx.lineWidth = 2.4; ctx.stroke();

      ctx.fillStyle = "#e5a93b"; ctx.fillText("Drop 1 (~110°C)", xOf(110) - 85, yOf(2.6));
      ctx.fillStyle = "#e05a3a"; ctx.fillText("Drop 2 (~128°C)", xOf(128) + 8, yOf(0.32));
      ctx.fillStyle = "#f4f4ed"; ctx.fillText("Recovery (~150°C)", xOf(148) - 24, yOf(3.7));
      [30, 50, 70, 90, 110, 130, 150, 170, 190].forEach((T) => {
        ctx.fillStyle = "#a6aea0"; ctx.fillText(`${T}°`, xOf(T) - 9, H - 12);
      });
    } else {
      // Log dT/dt vs T (90 -> 450 °C, Fig 4.15)
      const pts = [[92, 0.024], [110, 0.05], [130, 0.14], [160, 0.55], [190, 2.8], [215, 19], [225, 950], [238, 220], [250, 820], [320, 1500], [370, 620], [410, 1850], [450, 55]];
      const xOf = (T) => pad.l + ((T - 90) / 370) * pw;
      const yOf = (r) => pad.t + ph - ((Math.log10(r) + 2) / 5.5) * ph;
      [0.01, 0.1, 1, 10, 100, 1000].forEach((r) => {
        ctx.strokeStyle = "rgba(244,244,237,0.1)";
        ctx.beginPath(); ctx.moveTo(pad.l, yOf(r)); ctx.lineTo(W - pad.r, yOf(r)); ctx.stroke();
        ctx.fillStyle = "#a6aea0"; ctx.fillText(`${r}`, 10, yOf(r) + 3);
      });
      ctx.beginPath();
      pts.forEach(([T, r], i) => (i === 0 ? ctx.moveTo(xOf(T), yOf(r)) : ctx.lineTo(xOf(T), yOf(r))));
      ctx.strokeStyle = "#e05a3a"; ctx.lineWidth = 2.4; ctx.stroke();

      [90, 150, 210, 270, 330, 390, 450].forEach((T) => {
        ctx.fillStyle = "#a6aea0"; ctx.fillText(`${T}°C`, xOf(T) - 12, H - 12);
      });
      ctx.fillStyle = "#e05a3a"; ctx.fillText(">1000 °C/min (Runaway)", xOf(255), yOf(1800) + 12);
    }
  }
  document.querySelectorAll("[data-vt-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-vt-mode]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      vtMode = btn.getAttribute("data-vt-mode");
      drawVT();
    });
  });

  // =========================================================================
  // 5. FREE CLIENT-SIDE ARC / BATTERY CSV ANOMALY DETECTOR (Side-Hustle Tool)
  // =========================================================================
  function parseCsvText(text) {
    const lines = text.trim().split(/\r?\n/).filter((l) => l.trim().length > 0);
    const rows = [];
    for (const line of lines) {
      const parts = line.split(/[,\t;]+/).map((s) => parseFloat(s.trim()));
      if (parts.length >= 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
        rows.push({ t: parts[0], v: parts[1], T: parts[2] });
      }
    }
    return rows.sort((a, b) => a.t - b.t);
  }

  function runCsvAnalysis(rows) {
    if (!rows || rows.length < 5) return;
    currentCsvData = rows;
    const dvTh = parseFloat(document.getElementById("toolDvInput").value) || 0.35;
    const shrTh = parseFloat(document.getElementById("toolShrInput").value) || 0.02;
    const minPts = Math.max(1, parseInt(document.getElementById("toolPtsInput").value, 10) || 3);

    // Compute derivatives dV/dt (V/h) and dT/dt (°C/min)
    const enriched = rows.map((r, i) => {
      if (i === 0) return { ...r, dvdt: 0, dTdt: 0 };
      const dtH = Math.max(1e-5, r.t - rows[i - 1].t);
      return {
        ...r,
        dvdt: (r.v - rows[i - 1].v) / dtH,
        dTdt: (r.T - rows[i - 1].T) / (dtH * 60),
      };
    });

    // Baseline noise band from initial 20% of data
    const baseLen = Math.max(4, Math.floor(enriched.length * 0.2));
    const baseMeanV = enriched.slice(0, baseLen).reduce((a, b) => a + b.v, 0) / baseLen;
    const baseStdV = Math.sqrt(enriched.slice(0, baseLen).reduce((a, b) => a + Math.pow(b.v - baseMeanV, 2), 0) / baseLen);

    // Detect discrete voltage drop / recovery events & thermal onset
    const events = [];
    let thermalOnset = null;
    for (let i = 1; i < enriched.length - minPts; i++) {
      const prev = enriched[i - 1], cur = enriched[i];
      if (!thermalOnset && cur.T >= 88 && cur.dTdt >= shrTh) {
        let ok = true;
        for (let k = 0; k < Math.min(minPts, enriched.length - i); k++) {
          if (enriched[i + k].dTdt < shrTh * 0.85) ok = false;
        }
        if (ok) thermalOnset = cur;
      }

      const dV = cur.v - prev.v;
      if (dV <= -dvTh) {
        // Confirm persistence over minPts
        const sustained = enriched.slice(i, i + minPts).every((p) => p.v <= prev.v - dvTh * 0.65);
        if (sustained && (!events.length || cur.t - events[events.length - 1].t > 0.4)) {
          events.push({ type: "drop", t: cur.t, preV: prev.v, postV: cur.v, deltaV: dV, T: cur.T, dTdt: cur.dTdt });
        }
      }
    }

    // Check recovery after last drop before peak T
    const peakTpt = enriched.reduce((best, p) => (p.T > best.T ? p : best), enriched[0]);
    const dropsBeforePeak = events.filter((e) => e.type === "drop" && e.t < peakTpt.t - 0.15);
    if (dropsBeforePeak.length) {
      const lastDrop = dropsBeforePeak[dropsBeforePeak.length - 1];
      const windowAfter = enriched.filter((p) => p.t > lastDrop.t && p.t < peakTpt.t - 0.08);
      if (windowAfter.length) {
        const maxRec = windowAfter.reduce((best, p) => (p.v > best.v ? p : best), windowAfter[0]);
        if (maxRec.v - lastDrop.postV >= dvTh) {
          events.push({ type: "recovery", t: maxRec.t, preV: lastDrop.postV, postV: maxRec.v, deltaV: maxRec.v - lastDrop.postV, T: maxRec.T, dTdt: maxRec.dTdt });
        }
      }
    }
    if (thermalOnset) {
      events.push({ type: "thermal", t: thermalOnset.t, preV: thermalOnset.v, postV: thermalOnset.v, deltaV: 0, T: thermalOnset.T, dTdt: thermalOnset.dTdt });
    }
    events.sort((a, b) => a.t - b.t);

    lastCsvReport = {
      generatedAt: new Date().toISOString(),
      points: enriched.length,
      baselineNoiseV: Number(baseStdV.toFixed(4)),
      peakTemperatureC: Number(peakTpt.T.toFixed(2)),
      peakTempTimeH: Number(peakTpt.t.toFixed(2)),
      firstDropLeadTimeH: dropsBeforePeak.length ? Number((peakTpt.t - dropsBeforePeak[0].t).toFixed(2)) : null,
      events,
      series: enriched,
    };

    // Update stats UI
    const zh = currentLang === "zh";
    document.getElementById("csvStats").innerHTML = `
      <div class="stat-pill"><small>${zh ? "数据点数" : "Samples"}</small><strong>${enriched.length}</strong></div>
      <div class="stat-pill"><small>${zh ? "峰值温度" : "Peak Temp"}</small><strong>${peakTpt.T.toFixed(1)} °C @ ${peakTpt.t.toFixed(1)}h</strong></div>
      <div class="stat-pill"><small>${zh ? "基线噪声 σ" : "Baseline σ"}</small><strong>${(baseStdV * 1000).toFixed(1)} mV</strong></div>
      <div class="stat-pill"><small>${zh ? "首压降提前量" : "1st Drop Lead"}</small><strong>${lastCsvReport.firstDropLeadTimeH !== null ? lastCsvReport.firstDropLeadTimeH + " h" : "—"}</strong></div>
    `;

    const evList = document.getElementById("csvEventsList");
    if (!events.length) {
      evList.innerHTML = `<div class="ev-item">${zh ? "当前阈值下未检测到显著离散事件，可调低 |ΔV| 重试。" : "No discrete events detected at current threshold."}</div>`;
    } else {
      evList.innerHTML = events.map((ev) => {
        if (ev.type === "drop") {
          const severe = Math.abs(ev.deltaV) >= 1.8;
          return `<div class="ev-item ${severe ? "severe" : ""}"><strong>${zh ? "离散压降" : "Voltage Drop"} @ ${ev.t.toFixed(2)} h</strong><br>${ev.preV.toFixed(2)} → ${ev.postV.toFixed(2)} V (ΔV=${ev.deltaV.toFixed(2)} V) · T=${ev.T.toFixed(1)} °C</div>`;
        }
        if (ev.type === "recovery") {
          return `<div class="ev-item recovery"><strong>${zh ? "异常电压回升" : "Anomalous Recovery"} @ ${ev.t.toFixed(2)} h</strong><br>${ev.preV.toFixed(2)} → ${ev.postV.toFixed(2)} V (+${ev.deltaV.toFixed(2)} V) · T=${ev.T.toFixed(1)} °C</div>`;
        }
        return `<div class="ev-item thermal"><strong>${zh ? "自放热起始" : "Self-Heating Onset"} @ ${ev.t.toFixed(2)} h</strong><br>T=${ev.T.toFixed(1)} °C · dT/dt=${ev.dTdt.toFixed(3)} °C/min</div>`;
      }).join("");
    }

    drawCsvResultCanvas(enriched, events);
  }

  function drawCsvResultCanvas(rows, events) {
    const canvas = document.getElementById("csvResultCanvas");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 700, H = 270;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const pad = { l: 48, r: 52, t: 18, b: 30 };
    const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
    const tMin = rows[0].t, tMax = Math.max(tMin + 0.1, rows[rows.length - 1].t);
    const vMax = Math.max(4.5, ...rows.map((r) => r.v));
    const Tmax = Math.max(100, ...rows.map((r) => r.T)) * 1.05;

    const xOf = (t) => pad.l + ((t - tMin) / (tMax - tMin)) * pw;
    const yV = (v) => pad.t + ph - (Math.max(0, v) / vMax) * ph;
    const yT = (T) => pad.t + ph - (Math.max(0, T) / Tmax) * ph;

    ctx.fillStyle = "#111513"; ctx.fillRect(0, 0, W, H);
    ctx.font = "10px monospace";
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + (ph / 4) * i;
      ctx.strokeStyle = "rgba(244,244,237,0.1)";
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
      ctx.fillStyle = "#d2ff00"; ctx.fillText(`${(vMax * (1 - i / 4)).toFixed(1)}V`, 6, y + 3);
      ctx.fillStyle = "#e5a93b"; ctx.fillText(`${(Tmax * (1 - i / 4)).toFixed(0)}°C`, W - pad.r + 6, y + 3);
    }

    // Event verticals
    events.forEach((ev) => {
      const col = ev.type === "drop" ? "#e05a3a" : ev.type === "recovery" ? "#f4f4ed" : "#d2ff00";
      ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = col;
      ctx.beginPath(); ctx.moveTo(xOf(ev.t), pad.t); ctx.lineTo(xOf(ev.t), pad.t + ph); ctx.stroke();
      ctx.restore();
    });

    // Temp
    ctx.beginPath();
    rows.forEach((r, i) => (i === 0 ? ctx.moveTo(xOf(r.t), yT(r.T)) : ctx.lineTo(xOf(r.t), yT(r.T))));
    ctx.strokeStyle = "#e5a93b"; ctx.lineWidth = 1.8; ctx.stroke();

    // Voltage
    ctx.beginPath();
    rows.forEach((r, i) => (i === 0 ? ctx.moveTo(xOf(r.t), yV(r.v)) : ctx.lineTo(xOf(r.t), yV(r.v))));
    ctx.strokeStyle = "#d2ff00"; ctx.lineWidth = 2.2; ctx.stroke();

    // Event dots
    events.forEach((ev) => {
      if (ev.type === "thermal") return;
      ctx.beginPath(); ctx.arc(xOf(ev.t), yV(ev.postV), 4.5, 0, Math.PI * 2);
      ctx.fillStyle = ev.type === "drop" ? "#e05a3a" : "#f4f4ed"; ctx.fill();
    });

    // X ticks
    for (let i = 0; i <= 5; i++) {
      const tv = tMin + ((tMax - tMin) / 5) * i;
      ctx.fillStyle = "#a6aea0"; ctx.fillText(`${tv.toFixed(1)}h`, xOf(tv) - 10, H - 10);
    }
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  const csvFileInput = document.getElementById("csvFileInput");
  const dropZone = document.getElementById("csvDropZone");
  document.getElementById("browseCsvBtn").addEventListener("click", () => csvFileInput.click());
  csvFileInput.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => runCsvAnalysis(parseCsvText(String(reader.result || "")));
    reader.readAsText(file);
  });
  dropZone.addEventListener("dragover", (e) => { e.preventDefault(); dropZone.classList.add("dragover"); });
  dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault(); dropZone.classList.remove("dragover");
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => runCsvAnalysis(parseCsvText(String(reader.result || "")));
    reader.readAsText(file);
  });

  document.getElementById("loadDemoCsvBtn").addEventListener("click", () => {
    runCsvAnalysis(denseARC.map((p) => ({ t: p.t, v: p.v, T: p.T })));
  });

  document.getElementById("downloadTplBtn").addEventListener("click", () => {
    const csv = ["time_h,voltage_V,temp_C", ...denseARC.filter((_, i) => i % 2 === 0).map((p) => `${p.t},${p.v.toFixed(3)},${p.T.toFixed(2)}`)].join("\n");
    downloadFile("BAK_B18650CX20M_ARC_template.csv", csv, "text/csv;charset=utf-8");
  });

  ["toolDvInput", "toolShrInput", "toolPtsInput"].forEach((id) => {
    document.getElementById(id).addEventListener("input", () => {
      if (currentCsvData) runCsvAnalysis(currentCsvData);
    });
  });

  document.getElementById("exportJsonBtn").addEventListener("click", () => {
    if (!lastCsvReport) return;
    const { series, ...summary } = lastCsvReport;
    downloadFile("arc_diagnostic_report.json", JSON.stringify(summary, null, 2), "application/json");
  });

  document.getElementById("exportCsvBtn").addEventListener("click", () => {
    if (!lastCsvReport) return;
    const header = "time_h,voltage_V,temp_C,dV_dt_V_per_h,dT_dt_C_per_min";
    const body = lastCsvReport.series.map((r) => `${r.t},${r.v.toFixed(4)},${r.T.toFixed(2)},${r.dvdt.toFixed(4)},${r.dTdt.toFixed(4)}`);
    downloadFile("arc_processed_derivatives.csv", [header, ...body].join("\n"), "text/csv;charset=utf-8");
  });

  // Initial Boot
  applyLang(currentLang);
  runCsvAnalysis(denseARC.map((p) => ({ t: p.t, v: p.v, T: p.T })));

  // Unified Kinetic Editorial Interaction Layer (Scroll Progress, Wipe Reveals, Precision Reticle, Magnetic CTAs)
  (function initKineticLayer() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bar = document.createElement("div");
    bar.className = "scroll-progress-bar";
    document.body.appendChild(bar);
    const updateBar = () => {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      bar.style.width = `${Math.min(100, Math.max(0, (window.scrollY / maxS) * 100)).toFixed(1)}%`;
    };
    window.addEventListener("scroll", updateBar, { passive: true });
    updateBar();

    if (reduced) return;
    const targets = document.querySelectorAll(".section-kicker, .kpi-card, .mech-card, .boundary-card, .tool-shell, .service-banner");
    targets.forEach((el) => {
      if (!el.classList.contains("section-kicker")) el.classList.add("kinetic-reveal");
    });
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add("in-view"); obs.unobserve(en.target); }
        });
      },
      { threshold: 0.12 }
    );
    targets.forEach((el) => obs.observe(el));

    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const dot = document.createElement("div"); dot.className = "sub-cursor-dot";
      const ring = document.createElement("div"); ring.className = "sub-cursor-ring";
      document.body.append(dot, ring);
      let mx = -100, my = -100, rx = -100, ry = -100;
      window.addEventListener("mousemove", (e) => {
        mx = e.clientX; my = e.clientY;
        dot.style.transform = `translate3d(${mx - 3.5}px, ${my - 3.5}px, 0)`;
        const overDark = e.target.closest(".section-alt, .boundary-card, .sim-chart-col, .tool-chart-box, .service-banner, .footer");
        dot.classList.toggle("on-dark", Boolean(overDark));
        ring.classList.toggle("on-dark", Boolean(overDark));
        ring.classList.toggle("is-hover", Boolean(e.target.closest("a, button, .ct-part")));
      });
      (function loop() {
        rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
        const hw = ring.offsetWidth / 2;
        ring.style.transform = `translate3d(${(rx - hw).toFixed(1)}px, ${(ry - hw).toFixed(1)}px, 0)`;
        requestAnimationFrame(loop);
      })();

      document.querySelectorAll(".btn-primary, .back-hub").forEach((btn) => {
        btn.addEventListener("mousemove", (e) => {
          const r = btn.getBoundingClientRect();
          btn.style.transform = `translate3d(${(((e.clientX - r.left) / r.width - 0.5) * 7).toFixed(1)}px, ${(((e.clientY - r.top) / r.height - 0.5) * 5).toFixed(1)}px, 0)`;
        });
        btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
      });
    }
  })();
})();
