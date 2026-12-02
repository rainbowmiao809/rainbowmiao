(() => {
  if (
    sessionStorage.getItem("faxEmployee") !== "1" ||
    sessionStorage.getItem("faxOfficial") !== "1"
  ) {
    window.location.replace("../");
    return;
  }

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  document.body.classList.add("is-ready");

  const docId = $("#doc-id");
  const docClass = $("#doc-class");
  const docTitle = $("#doc-title");
  const docSub = $("#doc-sub");
  const docBody = $("#doc-body");
  const docPane = $("#doc-pane");
  const metaList = $("#meta-list");
  const treeItems = $$(".tree__item");
  const officialForm = $("#official-form");
  const officialInput = $("#official-input");
  const feedback = $("#command-feedback");
  const closeButton = $("#win-close");

  const armoryWeapons = (window.FAX_ARMORY && window.FAX_ARMORY.weapons) || [];
  const armoryBody = armoryWeapons.length
    ? armoryWeapons
        .map(
          (weapon) => `<h2>${weapon.model} / ${weapon.name}</h2>
            <p>${weapon.summary}</p>
            ${weapon.body}`
        )
        .join("")
    : "<p>军械档案数据未载入。</p>";

  const docs = {
    "b-site": {
      id: "FAX-BS-001",
      title: "4D809b / B-SITE",
      sub: "PLANETARY FILE / 行星档案",
      classification: "OFFICIAL / EYES ONLY",
      meta: [
        ["FILE", "FAX-BS-001"],
        ["ARCHIVED", "2083.09.14"],
        ["OWNER", "B-SITE CONTROL"],
        ["STATUS", "ACTIVE / CONTINUOUS UPDATE"]
      ],
      body: `
        <p><strong>4D809b</strong> 位于泰勒斯威夫特恒星系统宜居带，质量约为地球的 6 倍。卫星 <strong>4D809b-45A「白垩」</strong> 直径略大于月球，轨道更近，潮汐力约为地月系的 2.8 倍。</p>
        <h2>行星参数</h2>
        <table class="doc-table">
          <tr><th>项目</th><th>读数</th><th>备注</th></tr>
          <tr><td>自转周期</td><td>约 38 地球小时</td><td>潮汐制动</td></tr>
          <tr><td>地表形态</td><td>纵向裂谷网络</td><td>95% 水域为裂谷积水</td></tr>
          <tr><td>灾变前氧含量</td><td>38%</td><td>巨型生物演化基础</td></tr>
          <tr><td>当前大气</td><td>接近地球水平</td><td>非密闭环境需低气压适应</td></tr>
          <tr><td>FAX 控制区</td><td>地表与浅层裂谷</td><td>以 734 号综合体为核心</td></tr>
        </table>
        <h2>殖民与灾变</h2>
        <p>殖民时代持续约 200 年，浅层中转站、中层工业基地、深层水下都市连成体系。基因改造普及，殖民者适配高压高氧环境，部分人群终生不具备返回低氧低压环境的能力。</p>
        <p>深层资源开采惊扰本土巨型生物。殖民政府向裂谷核心投放深海核弹，引燃空腔内沉积的油气与可燃冰，造成全球燃烧、海水蒸发与大气逃逸。</p>
        <div class="doc-callout doc-callout--danger">
          <strong>官方记录：</strong>殖民文明全员覆灭。实际仍有密封建筑内的幸存者：深层水下城市保留了完整科技体系；中浅层聚落出现文明断层，但保留了基础基因改造体质。
        </div>
        <h2>当前状态</h2>
        <p>FAX 以 734 号综合体为节点，维持地表与浅层裂谷的殖民网络。深层裂谷仍存在未登记的人类聚落与本土生物活动。相关接触记录不对外公开。</p>
        <p class="doc-note">本文件为官员级档案。访客访问已被记录。</p>
      `
    },

    clones: {
      id: "FAX-CL-002",
      title: "CLONE PROGRAM / E-O-M",
      sub: "PROGRAM FILE / 克隆计划",
      classification: "OFFICIAL / EYES ONLY",
      meta: [
        ["FILE", "FAX-CL-002"],
        ["ARCHIVED", "2083.09.10"],
        ["OWNER", "B-SITE CONTROL / PROJECTION"],
        ["STATUS", "ACTIVE / BLACK"]
      ],
      body: `
        <p>公开产品线使用「外勤克隆单位」命名。内部按 <strong>E / O / M</strong> 系列管理，分别对应勘探、轨道支援与战斗用途。</p>
        <table class="doc-table">
          <tr><th>系列</th><th>用途</th><th>部署方式</th><th>回收状态</th></tr>
          <tr><td>E 系列</td><td>地表与浅层勘探</td><td>单程深冷投射</td><td>不回收</td></tr>
          <tr><td>O 系列</td><td>轨道助理 / 战术调度</td><td>弦轨道群常驻</td><td>有限回收</td></tr>
          <tr><td>M 系列</td><td>消耗型步兵</td><td>批量投射</td><td>不回收</td></tr>
          <tr><td>MA 系列</td><td>雇佣特工</td><td>M 系列选拔</td><td>任务后评估</td></tr>
          <tr><td>MO 系列</td><td>电子战 / 调度</td><td>轨道支援</td><td>高成本资产</td></tr>
        </table>
        <h2>投送与处置</h2>
        <p>所有单位植入神经芯片，并灌输「拯救母星资源危机」的任务叙事。单程投射至目标区域，任务失败即死亡；任务完成后没有回收计划。低价值个体由芯片处决或遗弃荒野。</p>
        <p>活体深冷投射技术违反创始人「禁止活体载荷」的公开准则。该准则仍是 FAX 对外的企业信条。</p>
        <div class="doc-callout doc-callout--danger">
          <strong>处置规则：</strong>叛逃或失效克隆体按故障耗材处理。被捕获时触发芯片处决或就地销毁，不留俘虏。
        </div>
        <p class="doc-note">M / MA / MO 的实战数据由 B 星低烈度行动持续回收。</p>
      `
    },

    incident: {
      id: "FAX-IN-003",
      title: "INCIDENT / 裂隙事变",
      sub: "INCIDENT FILE / 管控真空",
      classification: "OFFICIAL / EYES ONLY",
      meta: [
        ["FILE", "FAX-IN-003"],
        ["ARCHIVED", "2083.08.28"],
        ["OWNER", "B-SITE CONTROL / SECURITY"],
        ["STATUS", "CLOSED / NARRATIVE ACTIVE"]
      ],
      body: `
        <p><strong>RUN 实验项目</strong>失控，叠加内部高层泄密。活体克隆实验、垃圾投放与非人道人体试验的绝密影像回传 4D809a 公网，全球舆论爆发。</p>
        <p>为应对母星舆论危机并清洗内部异见者，FAX 对 B 星的管控出现约四个月真空期。未登记武装在此期间夺取电站、武器库与防御据点，形成有组织的抵抗网络。</p>
        <p>FAX 最初尝试怀柔招降，向本土族群提供资源、医疗与基建援助。此前数十年的垃圾投放与活体实验使信任无法建立。对方表面接收补给，暗中整合力量，在真空期发动全线突袭。</p>
        <div class="doc-callout doc-callout--danger">
          <strong>对外口径：</strong>B 星为「深空作业区」，不存在本土文明；相关影像为伪造或误读。
        </div>
        <p>怀柔失败后，FAX 确认裂谷势力构成威胁，但全面战争将损毁自建综合体与本土科技资源。决策层选择低烈度地面清剿，并将整颗星球转入实战实验状态。</p>
        <p class="doc-note">未登记武装的组织结构与自称不在本档案记录范围内。</p>
      `
    },

    war: {
      id: "FAX-WR-004",
      title: "CONTROLLED WAR / 低烈度战争",
      sub: "STRATEGIC FILE / 实战实验",
      classification: "OFFICIAL / EYES ONLY",
      meta: [
        ["FILE", "FAX-WR-004"],
        ["ARCHIVED", "2083.09.01"],
        ["OWNER", "B-SITE CONTROL / DOCTRINE"],
        ["STATUS", "ONGOING"]
      ],
      body: `
        <p>FAX 具备通过轨道轰炸与批量克隆部队碾压未登记武装的能力。但全面战争会损毁自建综合体设施，并破坏星球特有的生物与地质资源，成本高于收益。</p>
        <p>因此确立「可控持久战」：刻意控制战争烈度，不追求快速胜利，把整颗星球作为开放的实战测试场。</p>
        <ul>
          <li>故意放弃非核心前沿据点，停止增援守军。</li>
          <li>故意留下部分装备与物资，维持对方战果与资源补充。</li>
          <li>将对方战术、本土天赋与抵抗强度拆解为数据，用于技术迭代。</li>
        </ul>
        <h2>三类实验场景</h2>
        <table class="doc-table">
          <tr><th>场景</th><th>测试目标</th><th>回收数据</th></tr>
          <tr><td>建筑战</td><td>室内攻坚、潜行破译、门禁与炮塔效能</td><td>M / MA 战术评分</td></tr>
          <tr><td>行星地表战</td><td>高温、辐射、低气压下的生存与奔袭</td><td>基因损伤 / 装备损耗</td></tr>
          <tr><td>无重力空间站战</td><td>零重力精度、惯性控制、电子战</td><td>MO 调度数据</td></tr>
        </table>
        <div class="doc-callout doc-callout--danger">
          数据采集完备、技术迭代完成后，FAX 将终止实验，发动全面清剿，完整接管星球资源与设施。
        </div>
        <p class="doc-note">当前拉锯态势为受控结果，不是战场僵持。</p>
      `
    },

    prisoners: {
      id: "FAX-PR-005",
      title: "PRISONERS / 分级处置",
      sub: "SECURITY FILE / 战俘政策",
      classification: "OFFICIAL / EYES ONLY",
      meta: [
        ["FILE", "FAX-PR-005"],
        ["ARCHIVED", "2083.09.06"],
        ["OWNER", "B-SITE CONTROL / ENFORCEMENT"],
        ["STATUS", "ACTIVE"]
      ],
      body: `
        <p>FAX 执律团在 B 星没有统一优待战俘政策，按身份区别处置。</p>
        <table class="doc-table">
          <tr><th>类别</th><th>处置方式</th><th>用途</th></tr>
          <tr><td>原住民 / 深海移民</td><td>关押于综合体羁押区；基本生存保障，但不优待</td><td>基因样本、环境耐受测试、招降筹码</td></tr>
          <tr><td>叛逃克隆体</td><td>故障失效耗材；芯片处决或就地销毁</td><td>不留俘虏</td></tr>
          <tr><td>关键情报人员</td><td>临时羁押逼供</td><td>榨取情报后处置</td></tr>
        </table>
        <p>原住民与深海移民具备基因研究与劝降价值，因此不直接处决。其生存条件仅维持基础水平，且会被强制参与环境耐受与基因实验。</p>
        <div class="doc-callout doc-callout--danger">
          <strong>结论：</strong>战俘处置以情报价值与实验价值为唯一标准。生存保障不等于人道待遇。
        </div>
        <p class="doc-note">相关实验记录归入 B 星生物与基因档案。</p>
      `
    },

    media: {
      id: "FAX-MD-006",
      title: "MEDIA CONTROL / 叙事控制",
      sub: "INFLUENCE FILE / 母星舆论",
      classification: "OFFICIAL / EYES ONLY",
      meta: [
        ["FILE", "FAX-MD-006"],
        ["ARCHIVED", "2083.08.30"],
        ["OWNER", "FAX COMMUNICATIONS"],
        ["STATUS", "ACTIVE"]
      ],
      body: `
        <p>母星公开叙事以「科技进步与文明未来」为核心：基因修复、寿命延长、自动化生产与环星轨道文明持续繁荣。FAX 被塑造为结束旧时代混战、推动和平整合的力量。</p>
        <p>延寿与高端基因修复定价极高，底层无法负担。科技越进步，生命鸿沟越宽。底层不满持续存在，但被媒体叙事分散为对「暴力反抗者」的恐惧。</p>
        <h2>叙事工具</h2>
        <ul>
          <li>控股媒体放大极端组织暴行，模糊不同反抗组织的诉求差异。</li>
          <li>将暴力袭击与所有反对者绑定，使中立民众倒向「秩序维护」。</li>
          <li>推动解散原人道主义委员会，重组为星际人道事务署，官员由大国与亲 FAX 小国指派。</li>
          <li>行星联合作为大国协商平台，已丧失实质制约能力，但仍是 FAX 合法性的背书工具。</li>
        </ul>
        <div class="doc-callout">
          对外：FAX 是秩序与未来。对内：舆论是可持续管理的战略资源。
        </div>
        <p class="doc-note">本文件不包含具体媒体机构名单。</p>
      `
    },

    "ground-base": window.FAX_GROUND_ARCHIVE || {
      id: "FAX-GB-010",
      title: "GROUND BASE / PERSONNEL",
      sub: "CLASSIFIED FILE / 地面基地人员体系",
      classification: "OFFICIAL / EYES ONLY",
      meta: [
        ["FILE", "FAX-GB-010"],
        ["STATUS", "DATA NOT LOADED"]
      ],
      body: "<p>地面基地人员档案数据未载入。</p>"
    },

    homeworld: {
      id: "FAX-HW-007",
      title: "4D809a / HOMEWORLD",
      sub: "CORPORATE FILE / 母星档案",
      classification: "OFFICIAL / EYES ONLY",
      meta: [
        ["FILE", "FAX-HW-007"],
        ["ARCHIVED", "2083.08.18"],
        ["OWNER", "FAX CORPORATE"],
        ["STATUS", "ACTIVE"]
      ],
      body: `
        <p>FAX 起家于 4D809a 的一间废弃仓库。创始人带领十人团队研发第一代阵列式电磁投射技术，以「仅耗电能、成本为传统火箭百分之一」的优势垄断全球航天物流。</p>
        <p>液氦深冷强化技术使精密设备与全品类物资能够承受万级米每秒的加速过载。环星大建设期间，FAX 承建近地轨道九成以上的巨型空间站群，掌控轨道文明的物资命脉，在三十年内成长为「无冕之国」。</p>
        <h2>公开信条</h2>
        <p>创始人立下铁律：电磁投射系统严禁运载任何活体生物。这条准则曾是 FAX 的道德底线与公众信任基石。创始人去世后，高层为维持垄断地位背弃遗训。</p>
        <h2>维稳策略</h2>
        <ul>
          <li>民生收买：压低基础医疗与延寿技术价格，消解反抗土壤。</li>
          <li>有限武力：人类安保部队应对暴力袭击；公众视野内不投入克隆体。</li>
          <li>怀柔战俘：人类反抗者给予医疗与基本待遇，劝说后释放。</li>
          <li>长期布局：等待舆论冷却与克隆体概念被接受，再推进克隆部队部署。</li>
        </ul>
        <p class="doc-note">以上为内部评估，不对公众发布。</p>
      `
    },

    weapons: {
      id: "FAX-WP-008",
      title: "WEAPONS / ARMORY",
      sub: "ARMAMENT FILE / 军械档案",
      classification: "OFFICIAL / EYES ONLY",
      meta: [
        ["FILE", "FAX-WP-008"],
        ["ARCHIVED", "2083.09.12"],
        ["OWNER", "FAX ARMAMENT"],
        ["STATUS", "ACTIVE / FULL TECHNICAL"]
      ],
      body: `
        <p>FAX 军械与外部装备的完整技术档案。公开站仅展示制式型号的摘要，本档案保留结构、操作、弹药、故障与限制。</p>
        ${armoryBody}
        <div class="doc-callout">
          官员档案包含完整实弹测试、故障率、维护周期与实战回收数据。
        </div>
        <p class="doc-note">外购与第三方装备保留原始厂商标注。</p>
      `
    },

    audit: {
      id: "FAX-AU-009",
      title: "AUDIT / VISITOR LOG",
      sub: "SESSION FILE / 访客访问记录",
      classification: "OFFICIAL / EYES ONLY",
      meta: [
        ["FILE", "FAX-AU-009"],
        ["ARCHIVED", "2083.09.14"],
        ["OWNER", "INTERNAL AUDIT"],
        ["STATUS", "LIVE / LOGGING"]
      ],
      body: `
        <p>当前会话由员工门户转入。系统检测到访客身份，未绑定员工编号，未验证官员许可。</p>
        <table class="doc-table">
          <tr><th>时间</th><th>事件</th><th>结果</th></tr>
          <tr><td>00:00:00</td><td>EMPLOYEE PORTAL / GUEST SESSION</td><td>访客进入</td></tr>
          <tr><td>00:00:31</td><td>CLEARANCE COMMAND</td><td>许可密钥通过</td></tr>
          <tr><td>00:00:42</td><td>ACCESS WARNING</td><td>访客继续</td></tr>
          <tr><td>00:00:48</td><td>OFFICIAL ARCHIVE</td><td>临时访问 / 记录中</td></tr>
        </table>
        <div class="doc-callout doc-callout--danger">
          检测到访客身份。你尚未获得官员许可。继续访问可能触发内部审计；FAX 无法保障你的安全。
        </div>
        <p>本次访问不授予官员身份。所有打开的文件、停留时间与指令输入均会写入审计日志。</p>
        <p class="doc-note">AUDIT STATUS: LOGGING / SESSION: VISITOR / CLEARANCE: TEMPORARY</p>
      `
    },

    help: {
      id: "FAX-SYS-000",
      title: "HELP / COMMAND REFERENCE",
      sub: "SYSTEM FILE / 指令参考",
      classification: "SYSTEM",
      meta: [
        ["FILE", "FAX-SYS-000"],
        ["OWNER", "OFFICIAL ARCHIVE"],
        ["STATUS", "AVAILABLE"]
      ],
      body: `
        <p>可用指令：</p>
        <ul>
          <li><strong>OPEN B-SITE</strong> — 行星档案</li>
          <li><strong>OPEN CLONES</strong> — 克隆计划</li>
          <li><strong>OPEN INCIDENT</strong> — 裂隙事变</li>
          <li><strong>OPEN WAR</strong> — 低烈度战争</li>
          <li><strong>OPEN PRISONERS</strong> — 战俘处置</li>
          <li><strong>OPEN MEDIA</strong> — 叙事控制</li>
          <li><strong>OPEN GROUND BASE</strong> — 地面基地人员体系</li>
          <li><strong>OPEN HOMEWORLD</strong> — 母星档案</li>
          <li><strong>OPEN WEAPONS</strong> — 军械档案</li>
          <li><strong>OPEN AUDIT</strong> — 访问日志</li>
          <li><strong>EMPLOYEE</strong> — 返回员工门户</li>
          <li><strong>PUBLIC</strong> / <strong>EXIT</strong> — 退出到公开站</li>
          <li><strong>HELP</strong> — 本页</li>
        </ul>
        <p class="doc-note">访问级别：访客 / 临时。所有操作均被记录。</p>
      `
    }
  };

  const keyAliases = {
    "B-SITE": "b-site",
    "B SITE": "b-site",
    CLONES: "clones",
    INCIDENT: "incident",
    WAR: "war",
    PRISONERS: "prisoners",
    MEDIA: "media",
    "GROUND BASE": "ground-base",
    PERSONNEL: "ground-base",
    HOMEWORLD: "homeworld",
    "HOME": "homeworld",
    WEAPONS: "weapons",
    AUDIT: "audit",
    HELP: "help"
  };

  function setFeedback(text, isError = false) {
    feedback.textContent = text;
    feedback.classList.toggle("is-error", isError);
  }

  function openDoc(key) {
    const doc = docs[key];
    if (!doc) return false;

    docId.textContent = doc.id;
    docClass.textContent = doc.classification;
    docTitle.textContent = doc.title;
    docSub.textContent = doc.sub;
    docBody.innerHTML = doc.body;
    docPane.scrollTop = 0;

    metaList.innerHTML = doc.meta
      .map(([label, value]) => `<dt>${label}</dt><dd>${value}</dd>`)
      .join("");

    treeItems.forEach((item) => {
      item.classList.toggle("is-active", item.dataset.doc === key);
    });

    return true;
  }

  treeItems.forEach((item) => {
    item.addEventListener("click", () => {
      const key = item.dataset.doc;
      if (openDoc(key)) setFeedback(`OPEN / ${key.toUpperCase()}`);
    });
  });

  if (officialForm) {
    officialForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const raw = officialInput.value.trim();
      officialInput.value = "";
      if (!raw) return;

      const input = raw.toUpperCase();
      setFeedback(`> ${input}`);

      if (input === "HELP") {
        openDoc("help");
        return;
      }

      if (input.startsWith("OPEN ")) {
        const requested = input.slice(5).trim();
        const key = keyAliases[requested] || requested.toLowerCase();
        if (openDoc(key)) {
          setFeedback(`OPEN / ${key.toUpperCase()}`);
        } else {
          setFeedback("FILE NOT FOUND", true);
        }
        return;
      }

      if (keyAliases[input]) {
        openDoc(keyAliases[input]);
        return;
      }

      if (input === "EMPLOYEE") {
        sessionStorage.removeItem("faxOfficial");
        window.location.href = "../";
        return;
      }

      if (input === "PUBLIC" || input === "EXIT") {
        sessionStorage.removeItem("faxOfficial");
        sessionStorage.removeItem("faxEmployee");
        window.location.href = "../../";
        return;
      }

      setFeedback("UNKNOWN COMMAND / TYPE HELP", true);
    });
  }

  if (closeButton) {
    closeButton.addEventListener("click", () => {
      sessionStorage.removeItem("faxOfficial");
      window.location.href = "../";
    });
  }

  openDoc("b-site");
  setFeedback("TYPE HELP");
})();
