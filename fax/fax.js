(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const app = $("#app");
  const entry = $("#entry");
  const entryPanel = $("#entry-panel");
  const entrySkip = $("#entry-skip");
  const entryLogs = $("#entry-logs");
  const consent = $("#consent");
  const consentLabel = $("#consent-label");
  const scanStatus = $("#scan-status");
  const checkItems = $$(".entry__checks li");

  const validViews = ["home", "about", "news", "logistics", "products", "recruitment", "internal"];
  const viewLabels = {
    home: "OVERVIEW",
    about: "ABOUT",
    news: "NEWS",
    logistics: "LOGISTICS",
    products: "PRODUCTS",
    recruitment: "CAREERS",
    internal: "INTERNAL"
  };

  let entryDone = false;
  let entryOpening = false;
  let entryTimers = [];
  const entryStart = performance.now();
  let currentView = "home";
  let employee = false;

  function later(callback, delay) {
    const timer = window.setTimeout(callback, delay);
    entryTimers.push(timer);
    return timer;
  }

  function clearEntryTimers() {
    entryTimers.forEach((timer) => window.clearTimeout(timer));
    entryTimers = [];
  }

  function addLog(text) {
    const elapsed = Math.floor((performance.now() - entryStart) / 1000);
    const line = document.createElement("div");
    line.textContent = `[00:${String(elapsed).padStart(2, "0")}] ${text}`;
    entryLogs.appendChild(line);
    while (entryLogs.children.length > 6) {
      entryLogs.firstElementChild.remove();
    }
  }

  function markCheck(index) {
    const item = checkItems[index];
    if (!item) return;
    item.classList.add("is-ok");
    const status = item.querySelector("em");
    if (status) status.textContent = "OK";
  }

  function startSecurityScan() {
    if (entryDone) return;
    entryPanel.classList.add("is-scanning");
    scanStatus.textContent = "扫描中";
    addLog("SECURITY SCAN / SCRIPT");

    later(() => {
      markCheck(0);
      addLog("SCRIPT SCAN / PASS");
    }, 700);

    later(() => {
      markCheck(1);
      addLog("IDENTITY TOKEN / PASS");
    }, 1300);

    later(() => {
      markCheck(2);
      addLog("LINK INTEGRITY / PASS");
    }, 1900);

    later(() => {
      entryPanel.classList.remove("is-scanning");
      entryPanel.classList.add("is-complete");
      scanStatus.textContent = "校验通过";
      checkItems.forEach((_, index) => markCheck(index));
      consent.disabled = false;
      consentLabel.classList.add("is-ready");
      addLog("SECURITY CHECK COMPLETE");
    }, 2600);
  }

  function startEntry() {
    if (reduceMotion) {
      finishEntry("home");
      return;
    }

    later(() => {
      entry.classList.add("is-scanning");
      addLog("LINK ESTABLISHED");
      addLog("SURFACE SCAN / SEGMENT 0-100");
    }, 250);

    later(() => {
      entry.classList.add("is-scanned");
      addLog("LOGO RENDERED");
    }, 2150);

    later(() => {
      entry.classList.add("is-split");
      entrySkip.hidden = false;
      addLog("SEGMENT SPLIT / SECURITY PANEL");
    }, 2350);

    later(startSecurityScan, 3150);
  }

  function beginOpening() {
    if (entryDone || entryOpening) return;
    entryOpening = true;
    clearEntryTimers();
    entry.classList.add("is-opening");
    addLog("BRAND CHANNEL / OPEN");
    later(() => finishEntry("home"), 2600);
  }

  let carouselTimer = null;
  let carouselIndex = 0;

  function showSlide(index) {
    const slides = $$(".slide");
    const dots = $$(".carousel__dot");
    if (!slides.length) return;

    carouselIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === carouselIndex;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
      slide.inert = !active;
    });

    dots.forEach((dot, dotIndex) => {
      const active = dotIndex === carouselIndex;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-current", active ? "true" : "false");
    });

    const current = $("#slide-current");
    if (current) current.textContent = String(carouselIndex + 1).padStart(2, "0");
  }

  function stopCarousel() {
    if (carouselTimer !== null) {
      window.clearInterval(carouselTimer);
      carouselTimer = null;
    }
  }

  function startCarousel() {
    if (reduceMotion || currentView !== "home" || document.hidden || app.hidden) return;
    if (carouselTimer !== null) return;

    carouselTimer = window.setInterval(() => {
      if (currentView === "home" && !document.hidden) {
        showSlide(carouselIndex + 1);
      }
    }, 7000);
  }

  function showView(name, push = true) {
    if (name === "internal" && !employee) {
      openEmployeeModal();
      return;
    }

    const target = $(`.view[data-view="${name}"]`);
    if (!target) return;

    currentView = name;

    $$(".view").forEach((view) => {
      const active = view === target;
      view.classList.toggle("is-active", active);
      view.setAttribute("aria-hidden", String(!active));
      view.inert = !active;
      if (active) view.scrollTop = 0;
    });

    const viewLabel = $("#view-label");
    if (viewLabel) viewLabel.textContent = viewLabels[name] || "OVERVIEW";

    if (name === "home") {
      startCarousel();
    } else {
      stopCarousel();
    }

    if (push && window.location.hash !== `#${name}`) {
      try {
        window.history.pushState({ view: name }, "", `#${name}`);
      } catch {
        window.location.hash = name;
      }
    }

    window.requestAnimationFrame(() => {
      if (name === "home") {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        return;
      }

      const heading = target.querySelector("h1, h2");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    });
  }

  function finishEntry(viewName = "home") {
    if (entryDone) return;
    entryDone = true;
    clearEntryTimers();

    entry.classList.add("is-done");
    app.hidden = false;
    document.body.classList.remove("is-entry");

    const initial = viewName || "home";
    showView(validViews.includes(initial) ? initial : "home", false);
    startCarousel();

    window.setTimeout(() => {
      entry.hidden = true;
    }, 650);
  }

  function setEmployee(value) {
    employee = value;
    app.classList.toggle("is-employee", value);

    const compliance = $("#compliance");
    const employeeBar = $("#employee-bar");
    if (compliance) compliance.hidden = value;
    if (employeeBar) employeeBar.hidden = !value;

    if (!value && currentView === "internal") {
      showView("home");
    }
  }

  const employeeModal = $("#employee-modal");
  const employeeForm = $("#employee-form");
  const employeePassword = $("#employee-password");
  const employeeError = $("#employee-error");
  const detailModal = $("#detail-modal");
  const detailKicker = $("#detail-kicker");
  const detailTitle = $("#detail-title");
  const detailContent = $("#detail-content");
  const toast = $("#toast");
  let toastTimer = null;

  function openEmployeeModal() {
    if (!employeeModal) return;
    employeeError.textContent = "";
    employeePassword.value = "";
    employeePassword.removeAttribute("aria-invalid");
    if (employeeModal.open) return;
    employeeModal.showModal();
    window.setTimeout(() => employeePassword.focus(), 60);
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
  }

  function openDetail(kicker, title, html) {
    if (!detailModal) return;
    detailKicker.textContent = kicker;
    detailTitle.textContent = title;
    detailContent.innerHTML = html;
    detailModal.showModal();
  }

  const newsItems = [
    {
      id: "n1",
      date: "2083.09.14",
      cat: "safety",
      title: "阵列式投射航线 A-07 完成例行校验",
      body: "本次校验覆盖投射阵列、接收锚点与航线缓冲区。所有指标均在安全阈值内，A-07 航线已恢复常态运力。"
    },
    {
      id: "n2",
      date: "2083.09.02",
      cat: "notice",
      title: "关于星际物流资质年审的公告",
      body: "根据星际物流管理局的最新规范，FAX 已完成年度资质复核。相关证书编号可在页面底部合规信息中查验。"
    },
    {
      id: "n3",
      date: "2083.08.21",
      cat: "project",
      title: "殖民基建事业部开放新一轮外勤岗位",
      body: "殖民基建事业部将开放外勤物流调度、现场工程支持等岗位。岗位详情请前往招聘专区查看。"
    },
    {
      id: "n4",
      date: "2083.08.03",
      cat: "project",
      title: "4D809b 地表中继站完成扩容",
      body: "4D809b 地表中继站完成新一轮扩容，新增两个接收锚点，预计提升外环航线周转效率 18%。"
    }
  ];

  const newsCatNames = {
    notice: "企业通知",
    safety: "安全规范",
    project: "项目动态"
  };

  const productCategories = {
    field: [
      {
        id: "field-01",
        model: "F-01",
        name: "外勤作业平台",
        spec: "标准外勤作业设备，适配长期驻留任务。",
        mass: "82 kg",
        cycle: "12 标准日",
        env: "地面节点 / 殖民地"
      },
      {
        id: "field-02",
        model: "F-02",
        name: "深海作业平台",
        spec: "耐压结构，适配高压与低温环境。",
        mass: "96 kg",
        cycle: "18 标准日",
        env: "深海 / 外环"
      },
      {
        id: "field-03",
        model: "F-03",
        name: "高危作业平台",
        spec: "面向高辐射与高磨损场景的远程作业设备。",
        mass: "104 kg",
        cycle: "20 标准日",
        env: "工业区 / 裂隙带"
      }
    ],
    projection: [
      {
        id: "projection-pod-p01",
        model: "POD-01",
        name: "民用深冷投射仓",
        spec: "标准化人员与精密设备投送舱，适用于短时跨区域投送。",
        description: "POD-01 是 FAX 面向民用物流与外勤作业推出的标准深冷投射仓。舱体采用多层隔热壳、独立温控模块与可更换生命维持组件，能够在发射前完成设备锁定、状态扫描和回收标记写入。舱内不提供长期生活空间，仅用于经过认证的短时投送流程。",
        price: "面议",
        specs: [
          ["舱体型号", "POD-01 / CIVIL"],
          ["标准容积", "18 m³"],
          ["最大载荷", "620 kg"],
          ["标准周转", "36 小时"],
          ["适用范围", "民用节点 / 外勤基地"]
        ],
        limits: [
          "仅限通过认证的地面投送阵列使用",
          "不支持长期驻留和独立航行",
          "精密设备需使用额外缓冲托架",
          "每次任务结束后必须完成温控与密封复检"
        ],
        blueprint: {
          fill: "../assets/blueprints/projection-pod-fill.svg",
          line: "../assets/blueprints/projection-pod-line.svg"
        },
        orderable: false,
        saleNote: "企业级设备 / 需资质审核"
      },
      {
        id: "projection-pod-c02",
        model: "POD-C02",
        name: "重载货运投射仓",
        spec: "可重复使用的模块化货运舱，面向大宗物资和现场设备。",
        description: "POD-C02 用于常规物资、精密设备和现场作业平台的批量投送。舱体内置可调式固定梁、冲击记录器和货物分区标签，能够在投送前完成装载核验，并在抵达后向接收节点回传完整的载荷记录。",
        price: "面议",
        specs: [
          ["舱体型号", "POD-C02 / CARGO"],
          ["标准容积", "42 m³"],
          ["最大载荷", "2.4 t"],
          ["重复使用", "标准维护后可复用"],
          ["适用范围", "仓储节点 / 殖民地"]
        ],
        limits: [
          "不用于活体载荷投送",
          "超规格设备需要单独制定固定方案",
          "冲击记录超限后必须停用并回收检测"
        ],
        blueprint: {
          fill: "../assets/blueprints/projection-cargo-fill.svg",
          line: "../assets/blueprints/projection-cargo-line.svg"
        },
        orderable: false,
        saleNote: "企业级设备 / 需资质审核"
      }
    ],
    medical: [
      {
        id: "medical-m01",
        model: "MED-01",
        name: "全科诊疗舱",
        spec: "模块化全科诊疗设备，支持创伤处理、生命监测和远程会诊。",
        description: "MED-01 是 FAX 基地和外勤节点使用的标准全科诊疗舱。设备集成生命体征监测、创伤清创、基础影像、药物管理和远程诊疗接口，能够在人员有限的外勤环境中完成初步分诊与稳定处理。",
        price: "面议",
        specs: [
          ["设备型号", "MED-01 / GENERAL"],
          ["舱体占地", "12 m²"],
          ["标准配置", "监测 / 影像 / 清创 / 药物"],
          ["运行方式", "单人值守 / 远程会诊"],
          ["适用范围", "地面基地 / 外勤节点"]
        ],
        limits: [
          "不替代专科医院和大型手术中心",
          "高风险手术需转入专科医疗中心",
          "每班结束后必须完成药品和耗材清点"
        ],
        blueprint: {
          fill: "../assets/blueprints/medical-pod-fill.svg",
          line: "../assets/blueprints/medical-pod-line.svg"
        },
        orderable: false,
        saleNote: "医疗设备 / 需医疗资质"
      },
      {
        id: "medical-m02",
        model: "MED-02",
        name: "深冷复苏医疗舱",
        spec: "面向投送后恢复和高风险外勤任务的生命支持设备。",
        description: "MED-02 配置独立温控、循环支持和复苏监测模块，用于投送流程结束后的恢复观察，以及高风险外勤任务中的生命支持。设备通过封闭式数据接口记录每次使用状态，便于医疗团队完成后续评估和维护。",
        price: "面议",
        specs: [
          ["设备型号", "MED-02 / RECOVERY"],
          ["标准容积", "1 人"],
          ["观察周期", "最长 72 小时"],
          ["核心模块", "温控 / 循环 / 复苏监测"],
          ["适用范围", "基地医疗中心 / 投送接收点"]
        ],
        limits: [
          "必须由受训医疗人员操作",
          "不提供长期治疗和独立药物决策",
          "生命支持告警必须在规定时间内人工复核"
        ],
        blueprint: {
          fill: "../assets/blueprints/medical-recovery-fill.svg",
          line: "../assets/blueprints/medical-recovery-line.svg"
        },
        orderable: false,
        saleNote: "医疗设备 / 需医疗资质"
      }
    ],
    survey: [
      {
        id: "survey-01",
        model: "EP-7",
        name: "深层扫描仪",
        spec: "用于地层与冰层结构扫描。",
        mass: "24 kg",
        cycle: "6 标准日",
        env: "行星地表"
      },
      {
        id: "survey-02",
        model: "EP-9",
        name: "裂隙探测阵列",
        spec: "多节点阵列，用于空间裂隙边界测量。",
        mass: "68 kg",
        cycle: "10 标准日",
        env: "裂隙带 / 外勤现场"
      },
      {
        id: "survey-03",
        model: "EP-12",
        name: "便携式地形投射器",
        spec: "快速生成局部地形模型。",
        mass: "18 kg",
        cycle: "4 标准日",
        env: "外勤现场"
      }
    ],
    infra: [
      {
        id: "infra-01",
        model: "IC-1",
        name: "模块化殖民舱",
        spec: "可快速部署的标准居住与工作单元。",
        mass: "1.8 t",
        cycle: "28 标准日",
        env: "殖民地"
      },
      {
        id: "infra-02",
        model: "IR-3",
        name: "地表中继平台",
        spec: "用于航线中继与接收锚点扩展。",
        mass: "4.2 t",
        cycle: "42 标准日",
        env: "地面节点"
      },
      {
        id: "infra-03",
        model: "IA-2",
        name: "地表锚固系统",
        spec: "为临时设施提供地表固定与稳定。",
        mass: "2.4 t",
        cycle: "20 标准日",
        env: "行星地表"
      }
    ],
    armament: [
      {
        id: "arm-fcc172",
        model: "FCC-172",
        name: "终场谢幕",
        spec: "FAX 原创世界观装备 / 基准型号。",
        description: "FAX 原创世界观装备 / 基准型号。",
        price: "面议",
        saleNote: "虚构装备展示 / 不开放购买",
        blueprint: {
          fill: "../assets/blueprints/fcc172-fill.png",
          line: "../assets/blueprints/fcc172-line.png"
        },
        orderable: false
      },
      {
        id: "arm-fcc172s",
        model: "FCC-172S",
        name: "终场谢幕 / 特种型",
        spec: "FAX 原创世界观装备 / 特种衍生型号。",
        description: "FAX 原创世界观装备 / 特种衍生型号。",
        price: "面议",
        saleNote: "虚构装备展示 / 不开放购买",
        blueprint: {
          fill: "../assets/blueprints/fcc172s-fill.png",
          line: "../assets/blueprints/fcc172s-line.png"
        },
        orderable: false
      },
      {
        id: "arm-pkc58m",
        model: "PKC-58M",
        name: "风暴眼",
        spec: "谢尔盖耶夫设计局 / 合作展品。",
        description: "谢尔盖耶夫设计局 / 合作展品。",
        price: "面议",
        saleNote: "虚构装备展示 / 不开放购买",
        blueprint: {
          fill: "../assets/blueprints/pkc58m-fill.png",
          line: "../assets/blueprints/pkc58m-line.png"
        },
        orderable: false
      },
    ]
  };

  const productCatNames = {
    field: "外勤作业装备",
    projection: "投射系统",
    medical: "医疗设备",
    survey: "勘探装备",
    infra: "基建解决方案",
    armament: "军械与防护"
  };

  const products = [];
  Object.entries(productCategories).forEach(([cat, items]) => {
    items.forEach((item) => products.push({ ...item, cat }));
  });
  const productById = new Map(products.map((product) => [product.id, product]));

  const jobs = [
    {
      id: "J-01",
      code: "J-01",
      title: "外勤物流调度员",
      location: "城际物流节点 A-01",
      type: "全职",
      body: "负责外勤航线的任务编排、节点协调与异常处置。需要适应轮班制。"
    },
    {
      id: "J-02",
      code: "J-02",
      title: "投射系统维护工程师",
      location: "白垩地表基地 L-02",
      type: "全职",
      body: "负责投射阵列、接收锚点与相关控制系统的维护。具备电磁系统经验者优先。"
    },
    {
      id: "J-03",
      code: "J-03",
      title: "殖民基建现场专员",
      location: "外环殖民地 C-07",
      type: "全职",
      body: "参与殖民舱部署、现场协调与基础设施验收。需要适应长期外派。"
    },
    {
      id: "J-04",
      code: "J-04",
      title: "地面站点安保专员",
      location: "白垩地表基地 L-02",
      type: "全职 / 轮班",
      body: "负责地面物流节点的访客登记、设施巡检、出入口管理与突发事件响应，协助维护员工、客户和货物的安全秩序。要求完成基础急救与应急疏散培训，具备现场沟通和记录能力。"
    }
  ];

  function productGlyph(cat) {
    if (cat === "field") {
      return `<svg viewBox="0 0 160 60" fill="none" aria-hidden="true">
        <path d="M4 30H156" stroke="currentColor" stroke-opacity=".18"/>
        <circle cx="80" cy="24" r="11" stroke="#2D7DFF" stroke-opacity=".7"/>
        <path d="M68 40H92V52H68V40ZM80 35V40M72 52V58M88 52V58" stroke="currentColor" stroke-opacity=".45"/>
        <path d="M26 26H52M108 26H134M26 34H44M116 34H134" stroke="currentColor" stroke-opacity=".2"/>
      </svg>`;
    }

    if (cat === "survey") {
      return `<svg viewBox="0 0 160 60" fill="none" aria-hidden="true">
        <path d="M4 30H156" stroke="currentColor" stroke-opacity=".18"/>
        <path d="M12 34C30 10 42 50 60 26S90 14 104 34s24-16 38-8" stroke="#2D7DFF" stroke-opacity=".65"/>
        <circle cx="80" cy="30" r="4" fill="#2D7DFF"/>
        <path d="M80 4V18M80 42V56M56 30H72M88 30H104" stroke="currentColor" stroke-opacity=".25"/>
        <circle cx="80" cy="30" r="20" stroke="currentColor" stroke-opacity=".18"/>
      </svg>`;
    }

    return `<svg viewBox="0 0 160 60" fill="none" aria-hidden="true">
      <path d="M4 30H156" stroke="currentColor" stroke-opacity=".18"/>
      <path d="M58 14H72V32H58V14ZM88 28H102V46H88V28ZM72 44H88V58H72V44Z" stroke="#2D7DFF" stroke-opacity=".55"/>
      <path d="M58 32H46V46M102 46H114V32M72 58H88M80 14V28" stroke="currentColor" stroke-opacity=".3"/>
      <path d="M20 20H40M120 20H140M20 46H40M120 46H140" stroke="currentColor" stroke-opacity=".15"/>
    </svg>`;
  }

  function blueprintHTML(product, large = false) {
    const size = large ? " blueprint--large" : "";

    if (!product.blueprint) {
      return `<div class="blueprint blueprint--pending${size}">
        <div class="blueprint__pending">
          <strong>${product.model}</strong>
          <span>BLUEPRINT / PENDING</span>
          <small>图纸未完成</small>
        </div>
      </div>`;
    }

    return `<div class="blueprint${size}" style="--bp-fill:url('${product.blueprint.fill}');--bp-line:url('${product.blueprint.line}')">
      <span class="blueprint__grid" aria-hidden="true"></span>
      <span class="blueprint__fill" aria-hidden="true"></span>
      <span class="blueprint__line" aria-hidden="true"></span>
      <span class="blueprint__tag">SCHEMATIC / ${product.model}</span>
    </div>`;
  }

  const newsList = $("#news-list");
  const newsFilters = $("#news-filters");
  const productGrid = $("#product-grid");
  const productTabs = $("#product-tabs");
  const productIndex = $("#product-index");
  const jobList = $("#job-list");

  function renderNews(category = "all") {
    if (!newsList) return;
    const items = newsItems.filter((item) => category === "all" || item.cat === category);
    newsList.innerHTML = items
      .map(
        (item) => `<button class="news-row" type="button" data-news="${item.id}">
          <span class="news-row__date">${item.date}</span>
          <span class="news-row__cat">${newsCatNames[item.cat]}</span>
          <span class="news-row__title">${item.title}</span>
          <span class="news-row__arrow" aria-hidden="true">→</span>
        </button>`
      )
      .join("");
  }

  function renderProducts(category = "field") {
    if (!productGrid) return;
    productGrid.dataset.category = category;
    const items = productCategories[category] || [];
    productGrid.innerHTML = items
      .map((product) => {
        const visual = product.blueprint || product.pending
          ? `<span class="product-card__blueprint">${blueprintHTML(product)}</span>`
          : `<span class="product-card__glyph">${productGlyph(category)}</span>`;
        const foot = product.price ? `PRICE / ${product.price}` : product.mass;

        return `<button class="product-card" type="button" data-product="${product.id}">
          <span class="product-card__model">${product.model}</span>
          ${visual}
          <span class="product-card__name">${product.name}</span>
          <span class="product-card__spec">${product.spec}</span>
          <span class="product-card__foot"><span>${foot}</span><span>DETAIL / →</span></span>
        </button>`;
      })
      .join("");
  }

  function renderJobs() {
    if (!jobList) return;
    jobList.innerHTML = jobs
      .map(
        (job) => `<button class="job-row" type="button" data-job="${job.id}">
          <span class="job-row__code">${job.code}</span>
          <span>
            <span class="job-row__title">${job.title}</span>
            <span class="job-row__meta">${job.location} · ${job.type}</span>
          </span>
          <span class="job-row__arrow" aria-hidden="true">→</span>
        </button>`
      )
      .join("");
  }

  if (newsFilters) {
    newsFilters.addEventListener("click", (event) => {
      const button = event.target.closest("[data-news-cat]");
      if (!button) return;
      $$(".filter", newsFilters).forEach((filter) => {
        const active = filter === button;
        filter.classList.toggle("is-active", active);
        filter.setAttribute("aria-selected", String(active));
      });
      renderNews(button.dataset.newsCat);
    });
  }

  if (newsList) {
    newsList.addEventListener("click", (event) => {
      const row = event.target.closest("[data-news]");
      if (!row) return;
      const item = newsItems.find((entryItem) => entryItem.id === row.dataset.news);
      if (!item) return;
      openDetail(
        `NEWS / ${newsCatNames[item.cat]}`,
        item.title,
        `<p class="detail-meta">${item.date} · ${newsCatNames[item.cat]}</p><p>${item.body}</p>`
      );
    });
  }

  function setProductCategory(category) {
    if (!category) return;
    if (productTabs) {
      $$('[data-product-cat]', productTabs).forEach((filter) => {
        const active = filter.dataset.productCat === category;
        filter.classList.toggle("is-active", active);
        filter.setAttribute("aria-selected", String(active));
      });
    }
    if (productIndex) {
      $$('[data-product-cat]', productIndex).forEach((item) => {
        item.classList.toggle("is-active", item.dataset.productCat === category);
      });
    }
    renderProducts(category);
  }

  if (productTabs) {
    productTabs.addEventListener("click", (event) => {
      const button = event.target.closest("[data-product-cat]");
      if (!button) return;
      setProductCategory(button.dataset.productCat);
    });
  }

  if (productIndex) {
    productIndex.addEventListener("click", (event) => {
      const button = event.target.closest("[data-product-cat]");
      if (!button) return;
      setProductCategory(button.dataset.productCat);
      productGrid?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  if (productGrid) {
    productGrid.addEventListener("click", (event) => {
      const card = event.target.closest("[data-product]");
      if (!card) return;
      const product = productById.get(card.dataset.product);
      if (!product) return;

      const visual = product.blueprint || product.pending ? blueprintHTML(product, true) : "";
      const specs = product.specs
        ? `<div class="detail-list">${product.specs
            .map(([label, value]) => `<span>${label}</span><span>${value}</span>`)
            .join("")}</div>`
        : `<div class="detail-list">
            <span>投射质量</span><span>${product.mass}</span>
            <span>部署周期</span><span>${product.cycle}</span>
            <span>适用环境</span><span>${product.env}</span>
          </div>`;
      const limits = product.limits
        ? `<h3 class="detail-limit-title">LIMITATIONS / 使用限制</h3>
          <ul class="detail-limits">${product.limits.map((limit) => `<li>${limit}</li>`).join("")}</ul>`
        : "";
      const price = product.price
        ? `<div class="detail-price"><span>公开价格</span><strong>${product.price}</strong></div>`
        : "";
      const action = product.orderable === false
        ? `<p class="detail-meta">${product.saleNote || "定向配发 / 资质审核 / 不开放购买"}</p>
          <button class="btn" type="button" disabled>不开放购买</button>`
        : `<p class="detail-meta">DEMO MODE / NO REAL ORDER</p>
          <button class="btn" type="button" data-order="${product.id}">申请订购 <span>→</span></button>`;

      openDetail(
        `PRODUCT / ${product.model}`,
        product.name,
        `${visual}<p class="detail-meta">${productCatNames[product.cat]} · ${product.model}</p>
        <p>${product.description || product.spec}</p>
        ${specs}${price}${limits}${action}`
      );
    });
  }

  if (jobList) {
    jobList.addEventListener("click", (event) => {
      const row = event.target.closest("[data-job]");
      if (!row) return;
      const job = jobs.find((entryJob) => entryJob.id === row.dataset.job);
      if (!job) return;
      openDetail(
        `CAREERS / ${job.code}`,
        job.title,
        `<p class="detail-meta">${job.location} · ${job.type}</p>
        <p>${job.body}</p>
        <p class="detail-meta">DEMO MODE / NO REAL APPLICATION</p>
        <button class="btn" type="button" data-apply="${job.id}">申请岗位 <span>→</span></button>`
      );
    });
  }

  if (detailContent) {
    detailContent.addEventListener("click", (event) => {
      const order = event.target.closest("[data-order]");
      if (order) {
        const product = productById.get(order.dataset.order);
        if (detailModal) detailModal.close();
        showToast(`需求已登记 / ${product ? product.name : "FAX"} / DEMO`);
        return;
      }

      const apply = event.target.closest("[data-apply]");
      if (apply) {
        const job = jobs.find((entryJob) => entryJob.id === apply.dataset.apply);
        if (detailModal) detailModal.close();
        showToast(`申请已登记 / ${job ? job.title : "FAX"} / DEMO`);
      }
    });
  }

  const logisticsForm = $("#logistics-form");
  const logisticsError = $("#logistics-error");
  const taskResult = $("#task-result");
  const taskId = $("#task-id");
  const taskAgain = $("#task-again");

  if (logisticsForm) {
    logisticsForm.addEventListener("submit", (event) => {
      event.preventDefault();
      logisticsError.textContent = "";

      if (!logisticsForm.checkValidity()) {
        logisticsForm.reportValidity();
        logisticsError.textContent = "请填写完整信息";
        return;
      }

      const data = new FormData(logisticsForm);
      const origin = String(data.get("origin") || "");
      const destination = String(data.get("destination") || "");

      if (origin === destination) {
        logisticsError.textContent = "发件节点与接收节点不能相同";
        return;
      }

      const id = `FAX-2083-${Math.floor(1000 + Math.random() * 9000)}`;

      try {
        const stored = JSON.parse(window.localStorage.getItem("fax.tasks") || "[]");
        stored.push({
          id,
          origin,
          destination,
          cargo: data.get("cargo"),
          mass: data.get("mass"),
          volume: data.get("volume"),
          priority: data.get("priority"),
          note: data.get("note"),
          createdAt: new Date().toISOString()
        });
        window.localStorage.setItem("fax.tasks", JSON.stringify(stored));
      } catch {
        // Local storage is optional for this demo.
      }

      if (taskId) taskId.textContent = id;
      logisticsForm.hidden = true;
      if (taskResult) taskResult.hidden = false;
    });
  }

  if (taskAgain) {
    taskAgain.addEventListener("click", () => {
      if (logisticsForm) {
        logisticsForm.reset();
        logisticsForm.hidden = false;
      }
      if (taskResult) taskResult.hidden = true;
      if (logisticsError) logisticsError.textContent = "";
    });
  }

  if (employeeForm) {
    employeeForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (employeePassword.value.trim() === "12345") {
        employeeModal.close();
        sessionStorage.setItem("faxEmployee", "1");
        window.location.href = "employee/";
      } else {
        employeeError.textContent = "权限校验失败";
        employeePassword.setAttribute("aria-invalid", "true");
        employeePassword.focus();
        employeePassword.select();
      }
    });
  }

  if (employeePassword) {
    employeePassword.addEventListener("input", () => {
      employeeError.textContent = "";
      employeePassword.removeAttribute("aria-invalid");
    });
  }

  if (employeeModal) {
    employeeModal.addEventListener("close", () => {
      employeePassword.value = "";
      employeeError.textContent = "";
      employeePassword.removeAttribute("aria-invalid");
    });
  }

  [employeeModal, detailModal].forEach((dialog) => {
    if (!dialog) return;
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  });

  document.addEventListener("click", (event) => {
    const close = event.target.closest("[data-close]");
    if (close) {
      const dialog = close.closest("dialog");
      if (dialog) dialog.close();
      return;
    }

    const viewLink = event.target.closest("[data-view-link]");
    if (viewLink) {
      event.preventDefault();
      const name = viewLink.dataset.viewLink;
      if (name) showView(name);
      return;
    }

    const actionEl = event.target.closest("[data-action]");
    if (actionEl) {
      const action = actionEl.dataset.action;
      if (action === "employee") {
        if (employee) {
          showView("internal");
        } else {
          openEmployeeModal();
        }
      }

      if (action === "logout") {
        setEmployee(false);
        showView("home");
        showToast("SESSION CLOSED / EMPLOYEE LOGOUT");
      }
    }
  });

  const carousel = $("#carousel");
  if (carousel) {
    carousel.addEventListener("focusin", stopCarousel);
    carousel.addEventListener("focusout", (event) => {
      if (!carousel.contains(event.relatedTarget)) startCarousel();
    });
  }

  $$(".carousel__dot").forEach((dot, index) => {
    dot.addEventListener("click", () => {
      showSlide(index);
      stopCarousel();
      startCarousel();
    });
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopCarousel();
    } else {
      startCarousel();
    }
  });

  window.addEventListener("popstate", () => {
    if (app.hidden) return;
    const name = window.location.hash.replace("#", "") || "home";
    if (name === "internal" && !employee) {
      showView("home", false);
      openEmployeeModal();
      return;
    }
    showView(validViews.includes(name) ? name : "home", false);
  });

  if (consent) {
    consent.addEventListener("change", () => {
      if (consent.checked) beginOpening();
    });
  }

  if (entrySkip) {
    entrySkip.addEventListener("click", () => {
      if (entryDone) return;
      finishEntry(window.location.hash.replace("#", "") || "home");
    });
  }

  renderNews();
  renderProducts();
  renderJobs();
  showSlide(0);

  const hashView = window.location.hash.replace("#", "");
  const skipEntry =
    new URLSearchParams(window.location.search).get("skipEntry") === "1" ||
    reduceMotion;

  if (skipEntry || (hashView && hashView !== "home" && validViews.includes(hashView))) {
    finishEntry(hashView === "internal" ? "home" : hashView || "home");
  } else {
    startEntry();
  }
})();
