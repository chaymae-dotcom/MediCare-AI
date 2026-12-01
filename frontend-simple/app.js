const API_BASE_URL = "http://127.0.0.1:8000";

const htmlEl = document.documentElement;
const themeToggleBtn = document.getElementById("themeToggleBtn");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");

const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const messagesList = document.getElementById("messagesList");
const welcomeHero = document.getElementById("welcomeHero");
const chatContainer = document.getElementById("chatContainer");

const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const newChatBtn = document.getElementById("newChatBtn");

const sidebar = document.getElementById("sidebar");
const menuToggleBtn = document.getElementById("menuToggleBtn");
const navItems = document.querySelectorAll(".nav-item");
const chatView = document.getElementById("chatView");
const diagnosisView = document.getElementById("diagnosisView");
const currentModeTag = document.getElementById("currentModeTag");

const langToggleBtn = document.getElementById("langToggleBtn");
const langLabel = document.getElementById("langLabel");
const runDiagnosisBtn = document.getElementById("runDiagnosisBtn");
const customSymptomsInput = document.getElementById("customSymptomsInput");
const diagnosisResult = document.getElementById("diagnosisResult");

const apiStatusDot = document.getElementById("apiStatusDot");
const apiStatusText = document.getElementById("apiStatusText");

const LANG_MODES = [
  {
    code: "fr",
    label: "FR",
    dir: "ltr",
    placeholder: "Décrivez vos symptômes ou posez votre question (FR / EN / KO / العربية)...",
  },
  {
    code: "en",
    label: "EN",
    dir: "ltr",
    placeholder: "Describe your symptoms or ask a medical question...",
  },
  {
    code: "ko",
    label: "한국어 (KO)",
    dir: "ltr",
    placeholder: "증상을 설명하거나 의학 질문을 입력하세요...",
  },
  {
    code: "ar",
    label: "العربية (AR)",
    dir: "rtl",
    placeholder: "اكتب سؤالك الطبي أو صف أعراضك هنا...",
  },
];

let langIndex = 0;
let isSending = false;
const selectedSymptoms = new Set();

/* =========================================================
   1. BARRE LATÉRALE RÉTRACTABLE (COMME GEMINI)
   ========================================================= */
function isMobileScreen() {
  return window.innerWidth <= 860;
}

// Restaure l'état ouvert/fermé de la barre sur ordinateur
if (!isMobileScreen() && localStorage.getItem("medicare_sidebar_collapsed") === "true") {
  sidebar.classList.add("collapsed");
}

menuToggleBtn.addEventListener("click", () => {
  if (isMobileScreen()) {
    sidebar.classList.toggle("open");
  } else {
    sidebar.classList.toggle("collapsed");
    localStorage.setItem(
      "medicare_sidebar_collapsed",
      sidebar.classList.contains("collapsed")
    );
  }
});

/* =========================================================
   2. GESTION DU THÈME (CLAIR / SOMBRE)
   ========================================================= */
function applyTheme(theme) {
  htmlEl.setAttribute("data-theme", theme);
  localStorage.setItem("medicare_theme", theme);

  if (theme === "dark") {
    themeIcon.textContent = "☀️";
    themeLabel.textContent = "Mode clair";
  } else {
    themeIcon.textContent = "🌙";
    themeLabel.textContent = "Mode sombre";
  }
}

applyTheme(localStorage.getItem("medicare_theme") || "light");

themeToggleBtn.addEventListener("click", () => {
  const currentTheme = htmlEl.getAttribute("data-theme");
  applyTheme(currentTheme === "light" ? "dark" : "light");
});

/* =========================================================
   3. VÉRIFICATION ÉTAT API FASTAPI
   ========================================================= */
async function checkApiStatus() {
  try {
    const res = await fetch(`${API_BASE_URL}/`, { method: "GET" });
    if (res.ok) {
      if (apiStatusDot) apiStatusDot.style.background = "var(--accent-mint)";
      if (apiStatusText) apiStatusText.textContent = "API Connectée";
      return;
    }
    throw new Error("HTTP error");
  } catch {
    if (apiStatusDot) apiStatusDot.style.background = "#ef4444";
    if (apiStatusText) apiStatusText.textContent = "API Hors ligne";
  }
}

checkApiStatus();
setInterval(checkApiStatus, 15000);

/* =========================================================
   4. LANGUES (FR / EN / KO / AR), RTL & AUTO-RESIZE
   ========================================================= */
function isArabicText(text) {
  return /[\u0600-\u06FF]/.test(text);
}

function isKoreanText(text) {
  return /[\uAC00-\uD7AF\u1100-\u11FF]/.test(text);
}

function detectLanguageCode(text) {
  if (isKoreanText(text)) return "ko";
  if (isArabicText(text)) return "ar";
  if (/\b(the|what|how|why|fever|pain|cough|headache|symptom|symptoms|dehydration)\b/i.test(text)) {
    return "en";
  }
  if (/\b(bonjour|salut|comment|pourquoi|fièvre|douleur|toux|symptôme|symptômes|mal)\b/i.test(text)) {
    return "fr";
  }
  return LANG_MODES[langIndex].code;
}

function syncLangButtonLabel() {
  const current = LANG_MODES[langIndex];
  if (langLabel) {
    langLabel.textContent = `${current.label} • FR/EN/KO/AR`;
  }
  messageInput.dir = current.dir;
  messageInput.placeholder = current.placeholder;
}

function autoResizeTextarea() {
  messageInput.style.height = "auto";
  messageInput.style.height = `${Math.min(messageInput.scrollHeight, 140)}px`;
  messageInput.dir = isArabicText(messageInput.value) ? "rtl" : "ltr";
}

messageInput.addEventListener("input", autoResizeTextarea);

messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    if (!isSending) {
      chatForm.requestSubmit();
    }
  }
});

langToggleBtn.addEventListener("click", () => {
  langIndex = (langIndex + 1) % LANG_MODES.length;
  syncLangButtonLabel();
});

syncLangButtonLabel();

/* =========================================================
   5. AFFICHAGE DES MESSAGES & HISTORIQUE RÉCENT
   ========================================================= */
function appendMessage(role, text) {
  if (welcomeHero) {
    welcomeHero.style.display = "none";
  }

  const row = document.createElement("div");
  row.className = `message-row ${role}`;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "Vous" : "IA";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.dir = isArabicText(text) ? "rtl" : "ltr";
  bubble.textContent = text;

  row.appendChild(avatar);
  row.appendChild(bubble);
  messagesList.appendChild(row);

  chatContainer.scrollTop = chatContainer.scrollHeight;
  return bubble;
}

function appendTypingIndicator() {
  removeTypingIndicator();

  const row = document.createElement("div");
  row.className = "message-row bot";
  row.id = "typingRow";

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = "IA";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.innerHTML = `<div class="typing-dots"><span></span><span></span><span></span></div>`;

  row.appendChild(avatar);
  row.appendChild(bubble);
  messagesList.appendChild(row);

  chatContainer.scrollTop = chatContainer.scrollHeight;
}

function removeTypingIndicator() {
  const typingRow = document.getElementById("typingRow");
  if (typingRow) {
    typingRow.remove();
  }
}

function saveToLocalHistory(question) {
  const raw = localStorage.getItem("medicare_history") || "[]";
  const items = JSON.parse(raw);
  const filtered = items.filter((item) => item !== question);
  filtered.unshift(question);
  const trimmed = filtered.slice(0, 15);
  localStorage.setItem("medicare_history", JSON.stringify(trimmed));
  renderHistory();
}

function renderHistory() {
  const items = JSON.parse(localStorage.getItem("medicare_history") || "[]");
  historyList.innerHTML = "";

  if (items.length === 0) {
    historyList.innerHTML = `<li class="history-empty">Aucune conversation récente</li>`;
    return;
  }

  items.forEach((question) => {
    const li = document.createElement("li");
    li.className = "history-item";
    li.textContent = question;
    li.title = question;
    li.dir = isArabicText(question) ? "rtl" : "ltr";

    li.addEventListener("click", () => {
      switchToView("chat");
      messageInput.value = question;
      autoResizeTextarea();
      messageInput.focus();
      if (isMobileScreen()) sidebar.classList.remove("open");
    });

    historyList.appendChild(li);
  });
}

clearHistoryBtn.addEventListener("click", () => {
  localStorage.removeItem("medicare_history");
  renderHistory();
});

newChatBtn.addEventListener("click", () => {
  messagesList.innerHTML = "";
  if (welcomeHero) {
    welcomeHero.style.display = "block";
  }
  messageInput.value = "";
  autoResizeTextarea();
  switchToView("chat");
  if (isMobileScreen()) sidebar.classList.remove("open");
});

/* =========================================================
   6. ENVOI DE QUESTION AU BACKEND FASTAPI (POST /chat)
   ========================================================= */
async function sendQuestion(questionText) {
  const trimmed = questionText.trim();
  if (!trimmed || isSending) return;

  isSending = true;
  sendBtn.disabled = true;

  appendMessage("user", trimmed);
  saveToLocalHistory(trimmed);

  messageInput.value = "";
  autoResizeTextarea();
  appendTypingIndicator();

  const targetLang = detectLanguageCode(trimmed);

  try {
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: trimmed,
        language: targetLang,
      }),
    });

    const data = await response.json().catch(() => ({}));
    removeTypingIndicator();

    if (!response.ok) {
      const detail = data.detail ? ` (${JSON.stringify(data.detail)})` : "";
      appendMessage("bot", `⚠️ Erreur serveur (${response.status})${detail}.`);
      return;
    }

    const botReply =
      data.response ||
      data.answer ||
      data.reply ||
      "Aucune réponse reçue du modèle.";
    appendMessage("bot", botReply);
  } catch {
    removeTypingIndicator();
    appendMessage(
      "bot",
      "⚠️ Impossible de joindre le serveur FastAPI. Vérifiez qu'uvicorn est bien lancé sur http://127.0.0.1:8000."
    );
  } finally {
    isSending = false;
    sendBtn.disabled = false;
    messageInput.focus();
  }
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  sendQuestion(messageInput.value);
});

document.querySelectorAll(".suggestion-card").forEach((card) => {
  card.addEventListener("click", () => {
    const prompt = card.getAttribute("data-prompt");
    if (prompt) {
      sendQuestion(prompt);
    }
  });
});

/* =========================================================
   7. NAVIGATION ENTRE VUES & PRÉDICTION (POST /diagnosis)
   ========================================================= */
function switchToView(mode) {
  navItems.forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-mode") === mode);
  });

  if (mode === "diagnosis") {
    chatView.classList.remove("active");
    diagnosisView.classList.add("active");
    currentModeTag.textContent = "Diagnostic Symptômes";
  } else {
    diagnosisView.classList.remove("active");
    chatView.classList.add("active");
    currentModeTag.textContent = "Assistant IA";
  }
}

navItems.forEach((btn) => {
  btn.addEventListener("click", () => {
    const mode = btn.getAttribute("data-mode");
    switchToView(mode);
    if (isMobileScreen()) sidebar.classList.remove("open");
  });
});

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const symptom = chip.getAttribute("data-symptom");
    if (!symptom) return;

    if (selectedSymptoms.has(symptom)) {
      selectedSymptoms.delete(symptom);
      chip.classList.remove("selected");
    } else {
      selectedSymptoms.add(symptom);
      chip.classList.add("selected");
    }
  });
});

runDiagnosisBtn.addEventListener("click", async () => {
  const customValue = customSymptomsInput.value.trim();
  const customSymptoms = customValue
    ? customValue
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const allSymptoms = [...new Set([...selectedSymptoms, ...customSymptoms])];

  diagnosisResult.classList.remove("hidden");

  if (allSymptoms.length === 0) {
    diagnosisResult.textContent =
      "Veuillez sélectionner ou saisir au moins un symptôme.";
    return;
  }

  runDiagnosisBtn.disabled = true;
  diagnosisResult.textContent = "Analyse en cours...";

  try {
    const res = await fetch(`${API_BASE_URL}/diagnosis`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ symptoms: allSymptoms }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const detail = data.detail ? ` (${JSON.stringify(data.detail)})` : "";
      diagnosisResult.innerHTML = `<strong>Erreur (${res.status}) :</strong>${detail || " Requête invalide."}`;
      return;
    }

    const predictedDisease =
      data.prediction || data.disease || "Résultat indisponible";

    diagnosisResult.innerHTML = `
      <strong>Symptômes analysés :</strong> ${allSymptoms.join(", ")}<br><br>
      <strong>Pathologie prédite :</strong> ${predictedDisease}
    `;
  } catch {
    diagnosisResult.textContent =
      "⚠️ Endpoint /diagnosis inaccessible. Vérifiez que le serveur FastAPI est démarré sur http://127.0.0.1:8000.";
  } finally {
    runDiagnosisBtn.disabled = false;
  }
});

renderHistory();