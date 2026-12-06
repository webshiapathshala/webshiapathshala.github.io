document.addEventListener("DOMContentLoaded", function () {
  // 1. Progress Bar
  if (!document.getElementById("reading-progress-bar")) {
    document.body.insertAdjacentHTML("afterbegin", '<div class="reading-progress-container"><div class="reading-progress-bar" id="reading-progress-bar"></div></div>');
  }

  // 2. Font Adjuster & Search Bar
  var container = document.querySelector(".container") || document.querySelector("main") || document.querySelector("section") || document.body;
  if (container && !document.querySelector(".font-adjuster")) {
    container.insertAdjacentHTML("afterbegin",
      '<div class="chapter-tools-bar" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:15px;">' +
        '<div class="font-adjuster"><span class="font-label">Text Size:</span>' +
          '<button type="button" id="font-decrease">A-</button><button type="button" id="font-reset">A</button><button type="button" id="font-increase">A+</button>' +
        '</div>' +
        '<div class="chapter-search"><span class="search-icon">🔍</span>' +
          '<input type="text" id="page-search-input" placeholder="Search in chapter..."><span id="search-count" class="search-count"></span>' +
          '<button type="button" id="search-prev" disabled>↑</button><button type="button" id="search-next" disabled>↓</button><button type="button" id="search-clear" style="display:none;">✕</button>' +
        '</div>' +
      '</div>'
    );
  }

  // 3. Theme Sync
  var adjusterBox = document.querySelector(".font-adjuster");
  var searchBox = document.querySelector(".chapter-search");
  function syncTheme() {
    var isDark = document.body.classList.contains("dark-mode") || document.body.classList.contains("dark") || document.documentElement.getAttribute("data-theme") === "dark";
    if (adjusterBox) adjusterBox.classList.toggle("is-dark", isDark);
    if (searchBox) searchBox.classList.toggle("is-dark", isDark);
  }
  syncTheme();
  new MutationObserver(syncTheme).observe(document.body, { attributes: true, attributeFilter: ["class", "data-theme"] });

  // 4. Font Size Logic
  var btnDec = document.getElementById("font-decrease"), btnRes = document.getElementById("font-reset"), btnInc = document.getElementById("font-increase");
  if (btnDec && btnRes && btnInc && container) {
    var textEls = container.querySelectorAll("p, h1, h2, h3, h4, td, th, li");
    textEls.forEach(function (el) {
      var s = parseFloat(window.getComputedStyle(el).fontSize);
      if (s) el.dataset.baseSize = s;
    });
    var scale = parseFloat(localStorage.getItem("userFontScale")) || 1;
    function setFont(val) {
      scale = Math.round(val * 100) / 100;
      textEls.forEach(function (el) {
        var b = parseFloat(el.dataset.baseSize);
        if (b) el.style.setProperty("font-size", (b * scale) + "px", "important");
      });
      localStorage.setItem("userFontScale", scale);
      btnDec.disabled = scale <= 0.85;
      btnInc.disabled = scale >= 1.4;
    }
    setFont(scale);
    btnDec.onclick = function () { if (scale > 0.85) setFont(scale - 0.1); };
    btnRes.onclick = function () { setFont(1); };
    btnInc.onclick = function () { if (scale < 1.4) setFont(scale + 0.1); };
  }

  // 5. Search Logic
  var sInput = document.getElementById("page-search-input"), sCount = document.getElementById("search-count");
  var bPrev = document.getElementById("search-prev"), bNext = document.getElementById("search-next"), bClear = document.getElementById("search-clear");
  if (sInput && container) {
    var matches = [], idx = -1;
    function clearMarks() {
      container.querySelectorAll("mark.search-highlight").forEach(function (m) {
        var p = m.parentNode; p.replaceChild(document.createTextNode(m.textContent), m); p.normalize();
      });
      matches = []; idx = -1; if (sCount) sCount.textContent = ""; if (bPrev) bPrev.disabled = true; if (bNext) bNext.disabled = true;
    }
    function showMatch() {
      matches.forEach(function (m) { m.classList.remove("active-match"); });
      if (matches[idx]) {
        matches[idx].classList.add("active-match");
        matches[idx].scrollIntoView({ behavior: "smooth", block: "center" });
        if (sCount) sCount.textContent = (idx + 1) + "/" + matches.length;
      }
    }
    sInput.oninput = function () {
      clearMarks();
      var q = sInput.value.trim();
      if (bClear) bClear.style.display = q ? "flex" : "none";
      if (q.length < 2) return;
      var rx = new RegExp("(" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi");
      var w = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null, false), nodes = [];
      while (w.nextNode()) {
        var t = w.currentNode.parentNode.nodeName;
        if (t !== "SCRIPT" && t !== "STYLE" && t !== "INPUT" && t !== "BUTTON") nodes.push(w.currentNode);
      }
      nodes.forEach(function (n) {
        if (rx.test(n.nodeValue)) {
          var sp = document.createElement("span");
          sp.innerHTML = n.nodeValue.replace(rx, '<mark class="search-highlight">$1</mark>');
          var p = n.parentNode;
          while (sp.firstChild) p.insertBefore(sp.firstChild, n);
          p.removeChild(n);
        }
      });
      matches = Array.from(container.querySelectorAll("mark.search-highlight"));
      if (matches.length > 0) { idx = 0; bPrev.disabled = false; bNext.disabled = false; showMatch(); }
      else if (sCount) sCount.textContent = "0/0";
    };
    if (bNext) bNext.onclick = function () { if (matches.length) { idx = (idx + 1) % matches.length; showMatch(); } };
    if (bPrev) bPrev.onclick = function () { if (matches.length) { idx = (idx - 1 + matches.length) % matches.length; showMatch(); } };
    if (bClear) bClear.onclick = function () { sInput.value = ""; clearMarks(); bClear.style.display = "none"; };
  }

  // 6. Menu & Dark Mode Toggle
  var menuBtn = document.getElementById("menuBtn"), navLinks = document.getElementById("navLinks"), themeToggle = document.getElementById("themeToggle");
  if (menuBtn && navLinks) menuBtn.onclick = function () { navLinks.classList.toggle("active"); };
  if (themeToggle) {
    if (localStorage.getItem("theme") === "dark") { document.body.classList.add("dark-mode"); themeToggle.textContent = "☀️"; syncTheme(); }
    themeToggle.onclick = function () {
      document.body.classList.toggle("dark-mode");
      var d = document.body.classList.contains("dark-mode");
      themeToggle.textContent = d ? "☀️" : "🌙";
      localStorage.setItem("theme", d ? "dark" : "light");
      syncTheme();
    };
  }

  // 7. WEBSHIA AI Widget
  if (!document.getElementById("ai-btn")) {
    document.body.insertAdjacentHTML("beforeend",
      '<button id="ai-btn" onclick="toggleAI()">✨ Ask WEBSHIA AI</button>' +
      '<div id="ai-box">' +
        '<div id="ai-header"><span>🤖 WEBSHIA Study Helper</span><span style="cursor:pointer;" onclick="toggleAI()">✖</span></div>' +
        '<div id="ai-messages"><div class="msg-bot">Namaste! 👋 Neeche diye gaye buttons par click karein ya apna sawal type karein:</div>' +
          '<div class="ai-chips">' +
            '<button class="chip" onclick="quickAsk(\'Chapter 1 Summary\')">📘 Ch 1 Summary</button>' +
            '<button class="chip" onclick="quickAsk(\'Bharat Our Land\')">🇮🇳 Bharat Our Land</button>' +
            '<button class="chip" onclick="quickAsk(\'The Poet Maker\')">✍️ Poet Maker</button>' +
            '<button class="chip" onclick="quickAsk(\'Gifts Of Grace\')">🎁 Gifts of Grace</button>' +
            '<button class="chip" onclick="quickAsk(\'Poetic Devices\')">✨ Poetic Devices</button>' +
            '<button class="chip" onclick="quickAsk(\'Symbolism\')">🏔️ Symbolism</button>' +
            '<button class="chip" onclick="quickAsk(\'Winds Of Change\')">🪭 Winds Of Change</button>' +
          '</div>' +
        '</div>' +
        '<div id="ai-input-area"><input type="text" id="ai-input" placeholder="Apna sawal likhein..." onkeypress="if(event.key===\'Enter\') askAI()"><button id="ai-send" onclick="askAI()">Send</button></div>' +
      '</div>'
    );
  }
});

// 8. WEBSHIA AI Database & Functions
var notesDatabase = [
  { keywords: ["grandmother", "taught", "chapter 1", "sudha murty", "kashi"], answer: "📘 <b>Chapter 1: How I Taught My Grandmother To Read</b><br>Is kahani mein Sudha Murty apni 62 saal ki dadi (Krishtakka) ko Kannada padhna sikhati hain taaki woh 'Kashi Yatre' khud padh sakein." },
  { keywords: ["bharat", "land", "poem 1", "subramania", "bharati"], answer: "📜 <b>Poem 1: Bharat Our Land</b><br>Is kavita mein kavi Subramania Bharati Bharat ki mahaan sanskriti, Himalaya, Ganga aur veeron ki tareef karte hain." },
  { keywords: ["poet maker", "chapter 2"], answer: "📘 <b>Chapter 2: The Poet Maker</b><br>Is chapter ke complete Question & Answers aap homepage ke Chapter 2 link par click karke padh sakte hain!" },
  { keywords: ["gifts of grace", "vocations", "poem 2"], answer: "📜 <b>Poem 2: Gifts Of Grace</b><br>Yeh kavita har kaam aur peshe (vocation) ka samman karne ka sandesh deti hai." },
  { keywords: ["rhyme", "scheme", "ode", "structure"], answer: "🎵 <b>Rhyme Scheme & Form (Bharat Our Land):</b><br>• <b>Rhyme Scheme:</b> Har 4-line stanza mein <b>AABB</b> pattern hai.<br>• <b>Form:</b> Yeh ek <b>Ode</b> hai, jo Bharat ki tareef aur samman mein likhi gayi hai." },
  { keywords: ["symbol", "symbolism", "himavant", "ganga", "upanishads", "golden"], answer: "🏔️ <b>Symbolism in Bharat Our Land:</b><br>• <b>Himavant:</b> Strength aur permanence<br>• <b>Ganga:</b> Purity aur generosity<br>• <b>Upanishads:</b> Spiritual wisdom<br>• <b>Sunny Golden Land:</b> Richness aur cultural glory" },
  { keywords: ["poetic", "literary", "device", "personification", "refrain", "imagery", "allusion", "metaphor"], answer: "✨ <b>Key Poetic Devices (Bharat Our Land):</b><br>• <b>Refrain:</b> <i>\"She's peerless, let's praise her!\"</i><br>• <b>Personification:</b> <i>\"Generous Ganga\"</i> aur Bharat ko <i>\"She/Her\"</i> kehna<br>• <b>Imagery:</b> <i>\"This sunny golden land\"</i><br>• <b>Allusion:</b> Upanishads, Brahma-knowledge aur Buddha's Dhamma" },
  { keywords: ["winds", "change", "chapter 3", "pankha", "fan", "handicraft"], answer: "🪭 <b>Chapter 3: Winds Of Change</b><br>Yeh chapter Bharat ke traditional hand fans (<b>Pankhas</b>) ke itihas aur kala ke baare mein hai—Ajanta caves se lekar Rajasthan, Gujarat, Bengal (Tal Patar Pankha), UP aur Bihar ki regional craftsmanship tak." }
];

function toggleAI() {
  var b = document.getElementById("ai-box");
  if (b) b.style.display = b.style.display === "block" ? "none" : "block";
}
function quickAsk(t) {
  var i = document.getElementById("ai-input");
  if (i) { i.value = t; askAI(); }
}
function askAI() {
  var i = document.getElementById("ai-input"), m = document.getElementById("ai-messages");
  if (!i || !m) return;
  var txt = i.value.trim();
  if (!txt) return;
  m.innerHTML += '<div class="msg-user">' + txt + '</div>';
  i.value = ""; m.scrollTop = m.scrollHeight;
  var q = txt.toLowerCase(), rep = "Maaf kijiye, is topic par abhi notes nahi mile. Kripya upar diye gaye buttons try karein ya chapter ka naam likhein.";
  for (var k = 0; k < notesDatabase.length; k++) {
    if (notesDatabase[k].keywords.some(function (w) { return q.includes(w); })) { rep = notesDatabase[k].answer; break; }
  }
  setTimeout(function () { m.innerHTML += '<div class="msg-bot">' + rep + '</div>'; m.scrollTop = m.scrollHeight; }, 250);
}

// 9. Universal Reading Progress Bar
window.addEventListener("scroll", function (e) {
  var bar = document.getElementById("reading-progress-bar");
  if (!bar) return;
  var t = e.target, top = 0, h = 0, ch = 0;
  if (t && t !== document && t !== window && t.scrollHeight > t.clientHeight) {
    top = t.scrollTop; h = t.scrollHeight; ch = t.clientHeight;
  } else {
    top = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    h = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
    ch = document.documentElement.clientHeight || window.innerHeight;
  }
  if (h - ch > 0) bar.style.width = Math.min(100, Math.max(0, (top / (h - ch)) * 100)) + "%";
}, true);
let score = 0;
const total = Object.keys(answers).length;

