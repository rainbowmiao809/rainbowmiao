(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const sessionKey = "faxEmployee";
  const officialKey = "faxOfficial";

  const login = $("#emp-login");
  const app = $("#emp-app");
  const loginForm = $("#emp-login-form");
  const loginKey = $("#emp-key");
  const loginError = $("#emp-login-error");

  const commandLayer = $("#command-layer");
  const commandBox = $("#command-box");
  const commandUI = $("#command-ui");
  const commandToggle = $("#command-toggle");
  const commandClose = $("#command-close");
  const commandForm = $("#command-form");
  const commandInput = $("#command-input");
  const commandLog = $("#command-log");
  const commandPassword = $("#command-password");
  const passwordForm = $("#password-form");
  const passwordInput = $("#password-input");
  const passwordError = $("#password-error");
  const warning = $("#warning");
  const warningReturn = $("#warning-return");
  const warningForm = $("#warning-form");
  const warningInput = $("#warning-input");
  const warningError = $("#warning-error");
  const employeeIndex = $("#employee-index");

  const armoryLayer = $("#armory");
  const armoryTabs = $("#armory-tabs");
  const armoryVisual = $("#armory-visual");
  const armoryCode = $("#armory-code");
  const armoryName = $("#armory-name");
  const armorySummary = $("#armory-summary");
  const armoryContent = $("#armory-content");
  const armoryClose = $("#armory-close");
  const armoryWeapons = (window.FAX_ARMORY && window.FAX_ARMORY.weapons) || [];
  const systemTabs = $("#system-tabs");
  const systemPanels = $$("[data-system-content]");

  function showApp() {
    login.hidden = true;
    app.hidden = false;
    document.body.classList.remove("is-locked");
    document.body.classList.remove("has-command");
    document.body.classList.remove("has-armory");
    sessionStorage.removeItem(officialKey);
  }

  function showLogin() {
    app.hidden = true;
    login.hidden = false;
    document.body.classList.add("is-locked");
    loginKey.focus();
  }

  if (sessionStorage.getItem(sessionKey) === "1") {
    showApp();
  } else {
    showLogin();
  }

  if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      loginError.textContent = "";

      if (loginKey.value.trim() === "12345") {
        sessionStorage.setItem(sessionKey, "1");
        showApp();
      } else {
        loginError.textContent = "通行证无效 / ACCESS DENIED";
        loginKey.setAttribute("aria-invalid", "true");
        loginKey.select();
      }
    });
  }

  if (loginKey) {
    loginKey.addEventListener("input", () => {
      loginError.textContent = "";
      loginKey.removeAttribute("aria-invalid");
    });
  }

  function appendLog(text, isError = false) {
    const line = document.createElement("p");
    line.textContent = text;
    if (isError) line.classList.add("is-error");
    commandLog.appendChild(line);
    commandLog.scrollTop = commandLog.scrollHeight;
  }

  function openCommand() {
    if (app.hidden) return;
    commandLayer.hidden = false;
    document.body.classList.add("has-command");
    commandBox.classList.remove("is-expanded");
    commandUI.style.display = "";
    warning.hidden = true;
    commandPassword.hidden = true;
    passwordError.textContent = "";
    warningError.textContent = "";
    commandInput.value = "";
    commandLayer.scrollTop = 0;
    commandBox.scrollTop = 0;
    window.setTimeout(() => commandInput.focus(), 60);
  }

  function closeCommand() {
    commandLayer.hidden = true;
    document.body.classList.remove("has-command");
    commandBox.classList.remove("is-expanded");
    commandUI.style.display = "";
    warning.hidden = true;
    commandPassword.hidden = true;
    passwordError.textContent = "";
    warningError.textContent = "";
    commandInput.value = "";
    warningInput.value = "";
  }

  function returnToEmployee() {
    closeCommand();
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function scrollToSection(id) {
    closeCommand();
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function openSystemPanel(panelId = "overview") {
    const target = systemPanels.find((panel) => panel.dataset.systemContent === panelId) || systemPanels[0];
    if (!target) return;

    systemPanels.forEach((panel) => {
      const active = panel === target;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });

    if (systemTabs) {
      $$("[data-system-panel]", systemTabs).forEach((tab) => {
        const active = tab.dataset.systemPanel === target.dataset.systemContent;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });
    }
  }

  function armoryVisualHTML(weapon) {
    if (!weapon.blueprint) {
      return `<div class="blueprint blueprint--pending">
        <div class="blueprint__pending">
          <strong>${weapon.model}</strong>
          <span>BLUEPRINT / PENDING</span>
          <small>图纸未完成</small>
        </div>
      </div>`;
    }

    const base = `../../assets/blueprints/${weapon.blueprint}`;
    return `<div class="blueprint blueprint--large" style="--bp-fill:url('${base}-fill.png');--bp-line:url('${base}-line.png')">
      <span class="blueprint__grid" aria-hidden="true"></span>
      <span class="blueprint__fill" aria-hidden="true"></span>
      <span class="blueprint__line" aria-hidden="true"></span>
      <span class="blueprint__tag">SCHEMATIC / ${weapon.model}</span>
    </div>`;
  }

  function renderArmory(id) {
    if (!armoryWeapons.length) return;
    const weapon = armoryWeapons.find((item) => item.id === id) || armoryWeapons[0];

    armoryCode.textContent = weapon.code;
    armoryName.textContent = `${weapon.model} / ${weapon.name}`;
    armorySummary.textContent = weapon.summary;
    armoryContent.innerHTML = weapon.body;
    armoryVisual.innerHTML = armoryVisualHTML(weapon);
    armoryLayer.scrollTop = 0;

    $$(".armory__tab", armoryTabs).forEach((tab) => {
      tab.classList.toggle("is-active", tab.dataset.armory === weapon.id);
    });
  }

  function openArmory(id = "fcc172") {
    if (app.hidden || !armoryLayer) return;
    closeCommand();
    armoryLayer.hidden = false;
    document.body.classList.add("has-armory");
    renderArmory(id);
    window.setTimeout(() => armoryClose.focus(), 60);
  }

  if (employeeIndex) {
    employeeIndex.addEventListener("click", (event) => {
      const item = event.target.closest("[data-index-target]");
      if (!item) return;
      if (item.dataset.indexTarget === "armory") {
        openArmory();
        return;
      }
      scrollToSection(item.dataset.indexTarget);
    });
  }

  function closeArmory() {
    if (!armoryLayer) return;
    armoryLayer.hidden = true;
    document.body.classList.remove("has-armory");
    if (commandToggle) commandToggle.focus();
  }

  function showPasswordPrompt() {
    commandPassword.hidden = false;
    passwordError.textContent = "";
    passwordInput.value = "";
    window.setTimeout(() => passwordInput.focus(), 40);
  }

  function expandWarning() {
    commandBox.classList.add("is-expanded");
    commandUI.style.display = "none";
    commandPassword.hidden = true;
    warning.hidden = false;
    warningError.textContent = "";
    warningInput.value = "";
    commandBox.scrollTop = 0;
    window.setTimeout(() => warningInput.focus(), 80);
  }

  function executeCommand(raw) {
    const command = raw.trim().toUpperCase();
    if (!command) return;

    appendLog(`> ${command}`);

    if (command === "HELP") {
      appendLog("AVAILABLE: AWARDS / SYSTEM / SCHEDULE / ARMORY / CLEARANCE / WHOAMI / STATUS / PUBLIC / LOGOUT / HELP");
      return;
    }

    if (command === "AWARDS") {
      appendLog("OPENING / HONORS");
      scrollToSection("awards");
      return;
    }

    if (command === "SYSTEM" || command === "POLICY" || command === "WORK SYSTEM") {
      appendLog("OPENING / HR STANDARD WORK SYSTEM");
      scrollToSection("work-system");
      return;
    }

    if (command === "SCHEDULE") {
      appendLog("OPENING / DAILY SHEET");
      scrollToSection("schedule");
      return;
    }

    if (command === "WHOAMI") {
      appendLog("GUEST / 访客 / 未绑定员工编号 / 734-BSITE");
      return;
    }

    if (command === "STATUS") {
      appendLog("734 ONLINE / LOCAL 38H / TIDE 02:40-04:10 / HABITAT O2 21.0%");
      return;
    }

    if (command === "PUBLIC") {
      window.location.href = "../";
      return;
    }

    if (command === "LOGOUT") {
      sessionStorage.removeItem(sessionKey);
      sessionStorage.removeItem(officialKey);
      window.location.href = "../";
      return;
    }

    if (command === "ARMORY" || command.startsWith("ARMORY ")) {
      const query = command.split(/\s+/)[1] || "";
      const match = armoryWeapons.find(
        (weapon) => weapon.id === query.toLowerCase() || weapon.model.toUpperCase() === query
      );
      openArmory(match ? match.id : "fcc172");
      return;
    }

    if (command === "CLEARANCE") {
      appendLog("RESTRICTED COMMAND / REQUIRES OFFICIAL CREDENTIAL", true);
      showPasswordPrompt();
      return;
    }

    appendLog("UNKNOWN COMMAND / TYPE HELP", true);
  }

  if (commandToggle) {
    commandToggle.addEventListener("click", openCommand);
  }

  if (commandClose) {
    commandClose.addEventListener("click", closeCommand);
  }

  if (commandLayer) {
    commandLayer.addEventListener("click", (event) => {
      if (event.target === commandLayer && !commandBox.classList.contains("is-expanded")) {
        closeCommand();
      }
    });
  }

  if (commandForm) {
    commandForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const value = commandInput.value;
      commandInput.value = "";
      executeCommand(value);
    });
  }

  if (passwordForm) {
    passwordForm.addEventListener("submit", (event) => {
      event.preventDefault();
      passwordError.textContent = "";

      if (passwordInput.value === "12345") {
        expandWarning();
      } else {
        passwordError.textContent = "许可密钥无效 / ACCESS DENIED";
        passwordInput.select();
      }
    });
  }

  if (warningForm) {
    warningForm.addEventListener("submit", (event) => {
      event.preventDefault();
      warningError.textContent = "";

      if (warningInput.value.trim().toUpperCase() === "CLEARANCE") {
        sessionStorage.setItem(officialKey, "1");
        window.location.href = "official/";
      } else {
        warningError.textContent = "COMMAND NOT RECOGNIZED / 访问将保持锁定";
        warningInput.select();
      }
    });
  }

  if (warningReturn) {
    warningReturn.addEventListener("click", returnToEmployee);
  }

  if (armoryTabs && armoryWeapons.length) {
    armoryTabs.innerHTML = armoryWeapons
      .map(
        (weapon) => `<button class="armory__tab" type="button" data-armory="${weapon.id}">
          <strong>${weapon.model}</strong>
          <span>${weapon.name}</span>
        </button>`
      )
      .join("");

    armoryTabs.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-armory]");
      if (tab) renderArmory(tab.dataset.armory);
    });
  }

  if (armoryClose) {
    armoryClose.addEventListener("click", closeArmory);
  }

  if (systemTabs) {
    systemTabs.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-system-panel]");
      if (tab) openSystemPanel(tab.dataset.systemPanel);
    });
    openSystemPanel("overview");
  }

  document.addEventListener("keydown", (event) => {
    if (armoryLayer && !armoryLayer.hidden) {
      if (event.key === "Escape") closeArmory();
      return;
    }

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (commandLayer.hidden) {
        openCommand();
      } else {
        closeCommand();
      }
      return;
    }

    if (event.key === "Escape") {
      if (!commandLayer.hidden) {
        if (!warning.hidden) {
          returnToEmployee();
        } else if (!commandPassword.hidden) {
          commandPassword.hidden = true;
          commandInput.focus();
        } else {
          closeCommand();
        }
      }
    }
  });
})();
