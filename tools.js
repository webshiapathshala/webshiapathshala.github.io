document.addEventListener("DOMContentLoaded", function () {
  var container = document.querySelector(".container") || document.body;
  var adjusterBox = document.querySelector(".font-adjuster");
  var searchBox = document.querySelector(".chapter-search");

  // ==========================================
  // 1. AUTO LIGHT / DARK MODE SYNC
  // ==========================================
  function syncTheme() {
    var bgColor = window.getComputedStyle(document.body).backgroundColor;
    var rgb = bgColor.match(/\d+/g);
    if (rgb && rgb.length >= 3) {
      var r = parseInt(rgb[0], 10);
      var g = parseInt(rgb[1], 10);
      var b = parseInt(rgb[2], 10);

      if (rgb.length === 4 && parseInt(rgb[3], 10) === 0) return;

      var brightness = (r * 299 + g * 587 + b * 114) / 1000;
      var isDark = brightness < 128;

      if (adjusterBox) adjusterBox.classList.toggle("is-dark", isDark);
      if (searchBox) searchBox.classList.toggle("is-dark", isDark);
    }
  }

  syncTheme();
  var observer = new MutationObserver(syncTheme);
  observer.observe(document.body, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });

  // ==========================================
  // 2. FONT SIZE ADJUSTER
  // ==========================================
  var btnDecrease = document.getElementById("font-decrease");
  var btnReset = document.getElementById("font-reset");
  var btnIncrease = document.getElementById("font-increase");

  if (btnDecrease && btnReset && btnIncrease && container) {
    var textElements = container.querySelectorAll("p, h1, h2, h3, h4, td, th, li");

    textElements.forEach(function (el) {
      var computedSize = parseFloat(window.getComputedStyle(el).fontSize);
      if (computedSize) {
        el.dataset.baseSize = computedSize;
      }
    });

    var DEFAULT_SCALE = 1;
    var MIN_SCALE = 0.85;
    var MAX_SCALE = 1.4;
    var STEP = 0.1;

    var currentScale = parseFloat(localStorage.getItem("userFontScale")) || DEFAULT_SCALE;

    function updateFontSize(scale) {
      scale = Math.round(scale * 100) / 100;
      textElements.forEach(function (el) {
        var baseSize = parseFloat(el.dataset.baseSize);
        if (baseSize) {
          el.style.setProperty("font-size", (baseSize * scale) + "px", "important");
        }
      });
      localStorage.setItem("userFontScale", scale);
      btnDecrease.disabled = scale <= MIN_SCALE;
      btnIncrease.disabled = scale >= MAX_SCALE;
    }

    updateFontSize(currentScale);

    btnDecrease.addEventListener("click", function () {
      if (currentScale > MIN_SCALE) {
        currentScale -= STEP;
        updateFontSize(currentScale);
      }
    });

    btnReset.addEventListener("click", function () {
      currentScale = DEFAULT_SCALE;
      updateFontSize(currentScale);
    });

    btnIncrease.addEventListener("click", function () {
      if (currentScale < MAX_SCALE) {
        currentScale += STEP;
        updateFontSize(currentScale);
      }
    });
  }

  // ==========================================
  // 3. CHAPTER SEARCH BAR
  // ==========================================
  var searchInput = document.getElementById("page-search-input");
  var searchCount = document.getElementById("search-count");
  var btnPrev = document.getElementById("search-prev");
  var btnNext = document.getElementById("search-next");
  var btnClear = document.getElementById("search-clear");

  if (searchInput && container) {
    var matches = [];
    var currentIndex = -1;

    function clearHighlights() {
      var marks = container.querySelectorAll("mark.search-highlight");
      marks.forEach(function (mark) {
        var parent = mark.parentNode;
        parent.replaceChild(document.createTextNode(mark.textContent), mark);
        parent.normalize();
      });
      matches = [];
      currentIndex = -1;
      if (searchCount) searchCount.textContent = "";
      if (btnPrev) btnPrev.disabled = true;
      if (btnNext) btnNext.disabled = true;
    }

    function performSearch() {
      clearHighlights();
      var query = searchInput.value.trim();
      if (btnClear) btnClear.style.display = query ? "flex" : "none";

      if (query.length < 2) return;

      var escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      var regex = new RegExp("(" + escapedQuery + ")", "gi");
      var walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null, false);
      var textNodes = [];

      while (walker.nextNode()) {
        var tag = walker.currentNode.parentNode.nodeName;
        if (tag !== "SCRIPT" && tag !== "STYLE" && tag !== "INPUT" && tag !== "BUTTON") {
          textNodes.push(walker.currentNode);
        }
      }

      textNodes.forEach(function (node) {
        if (regex.test(node.nodeValue)) {
          var tempSpan = document.createElement("span");
          tempSpan.innerHTML = node.nodeValue.replace(regex, '<mark class="search-highlight">$1</mark>');
          var parent = node.parentNode;
          while (tempSpan.firstChild) {
            parent.insertBefore(tempSpan.firstChild, node);
          }
          parent.removeChild(node);
        }
      });

      matches = Array.from(container.querySelectorAll("mark.search-highlight"));

      if (matches.length > 0) {
        currentIndex = 0;
        if (btnPrev) btnPrev.disabled = false;
        if (btnNext) btnNext.disabled = false;
        highlightActiveMatch();
      } else if (searchCount) {
        searchCount.textContent = "0/0";
      }
    }

    function highlightActiveMatch() {
      matches.forEach(function (m) {
        m.classList.remove("active-match");
      });
      if (matches[currentIndex]) {
        var active = matches[currentIndex];
        active.classList.add("active-match");
        active.scrollIntoView({ behavior: "smooth", block: "center" });
        if (searchCount) searchCount.textContent = (currentIndex + 1) + "/" + matches.length;
      }
    }

    searchInput.addEventListener("input", performSearch);

    if (btnNext) {
      btnNext.addEventListener("click", function () {
        if (matches.length > 0) {
          currentIndex = (currentIndex + 1) % matches.length;
          highlightActiveMatch();
        }
      });
    }

    if (btnPrev) {
      btnPrev.addEventListener("click", function () {
        if (matches.length > 0) {
          currentIndex = (currentIndex - 1 + matches.length) % matches.length;
          highlightActiveMatch();
        }
      });
    }

    if (btnClear) {
      btnClear.addEventListener("click", function () {
        searchInput.value = "";
        clearHighlights();
        btnClear.style.display = "none";
        searchInput.focus();
      });
    }
  }
});
  
  
    const menuBtn = document.getElementById("menuBtn");
    const navLinks = document.getElementById("navLinks");
    const themeToggle = document.getElementById("themeToggle");

    if (menuBtn && navLinks) {
      menuBtn.addEventListener("click", () => {
        navLinks.classList.toggle("active");
      });
    }

    if (themeToggle) {
      if (localStorage.getItem("theme") === "dark") {
        document.body.classList.add("dark-mode");
        themeToggle.textContent = "☀️";
      }

      themeToggle.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");
        const isDark = document.body.classList.contains("dark-mode");
        themeToggle.textContent = isDark ? "☀️" : "🌙";
        localStorage.setItem("theme", isDark ? "dark" : "light");
      });
    }
document.body.insertAdjacentHTML("beforeend", `
  <button id="ai-btn" onclick="toggleAI()">✨ Ask WEBSHIA AI</button>
  <div id="ai-box">
    <div id="ai-header">
      <span>🤖 WEBSHIA Study Helper</span>
      <span style="cursor:pointer;" onclick="toggleAI()">✖</span>
    </div>
    <div id="ai-messages">
      <div class="msg-bot">Namaste! 👋 Neeche diye gaye buttons par click karein ya apna sawal type karein:</div>
      <div class="ai-chips">
        <button class="chip" onclick="quickAsk('Chapter 1 Summary')">📘 Ch 1 Summary</button>
        <button class="chip" onclick="quickAsk('Bharat Our Land')">🇮🇳 Bharat Our Land</button>
        <button class="chip" onclick="quickAsk('The Poet Maker')">✍️ Poet Maker</button>
        <button class="chip" onclick="quickAsk('Gifts Of Grace')">🎁 Gifts of Grace</button>
      </div>
    </div>
    <div id="ai-input-area">
      <input type="text" id="ai-input" placeholder="Apna sawal likhein..." onkeypress="if(event.key==='Enter') askAI()">
      <button id="ai-send" onclick="askAI()">Send</button>
    </div>
  </div>
`);



  const notesDatabase = [
    {
      keywords: ["grandmother", "taught", "chapter 1", "sudha murty", "kashi"],
      answer: "📘 <b>Chapter 1: How I Taught My Grandmother To Read</b><br>Is kahani mein Sudha Murty apni 62 saal ki dadi (Krishtakka) ko Kannada padhna sikhati hain taaki woh 'Kashi Yatre' khud padh sakein."
    },
    {
      keywords: ["bharat", "land", "poem 1", "subramania", "bharati"],
      answer: "📜 <b>Poem 1: Bharat Our Land</b><br>Is kavita mein kavi Subramania Bharati Bharat ki mahaan sanskriti, Himalaya, Ganga aur veeron ki tareef karte hain."
    },
    {
      keywords: ["poet maker", "chapter 2"],
      answer: "📘 <b>Chapter 2: The Poet Maker</b><br>Is chapter ke complete Question & Answers aap homepage ke Chapter 2 link par click karke padh sakte hain!"
    },
    {
      keywords: ["gifts of grace", "vocations", "poem 2"],
      answer: "📜 <b>Poem 2: Gifts Of Grace</b><br>Yeh kavita har kaam aur peshe (vocation) ka samman karne ka sandesh deti hai."
    }
  ];

  function toggleAI() {
    const box = document.getElementById("ai-box");
    box.style.display = box.style.display === "block" ? "none" : "block";
  }

  function quickAsk(topic) {
    document.getElementById("ai-input").value = topic;
    askAI();
  }

  function askAI() {
    const input = document.getElementById("ai-input");
    const msgBox = document.getElementById("ai-messages");
    const userText = input.value.trim();
    if (!userText) return;

    msgBox.innerHTML += `<div class="msg-user">${userText}</div>`;
    input.value = "";
    msgBox.scrollTop = msgBox.scrollHeight;

    const query = userText.toLowerCase();
    let reply = "Maaf kijiye, is topic par abhi notes nahi mile. Kripya upar diye gaye buttons try karein ya chapter ka naam likhein.";

    for (let item of notesDatabase) {
      if (item.keywords.some(key => query.includes(key))) {
        reply = item.answer;
        break;
      }
    }

    setTimeout(() => {
      msgBox.innerHTML += `<div class="msg-bot">${reply}</div>`;
      msgBox.scrollTop = msgBox.scrollHeight;
    }, 250);
  }


  
  const suggestionsBox = document.getElementById("ai-suggestions");
  if (suggestionsBox) {
    suggestionsBox.innerHTML += `
      <button class="chip" onclick="quickAsk('Poetic Devices')">✨ Poetic Devices</button>
      <button class="chip" onclick="quickAsk('Symbolism')">🏔️ Symbolism</button>
      <button class="chip" onclick="quickAsk('Winds Of Change')">🪭 Winds Of Change</button>
    `;
  }

  // 2. Purane AI Database mein naye topics add karne ke liye
  notesDatabase.push(
    {
      keywords: ["rhyme", "scheme", "ode", "structure"],
      answer: "🎵 <b>Rhyme Scheme & Form (Bharat Our Land):</b><br>• <b>Rhyme Scheme:</b> Har 4-line stanza mein <b>AABB</b> pattern hai.<br>• <b>Form:</b> Yeh ek <b>Ode</b> hai, jo Bharat ki tareef aur samman mein likhi gayi hai."
    },
    {
      keywords: ["symbol", "symbolism", "himavant", "ganga", "upanishads", "golden"],
      answer: "🏔️ <b>Symbolism in Bharat Our Land:</b><br>• <b>Himavant:</b> Strength aur permanence<br>• <b>Ganga:</b> Purity aur generosity<br>• <b>Upanishads:</b> Spiritual wisdom<br>• <b>Sunny Golden Land:</b> Richness aur cultural glory"
    },
    {
      keywords: ["poetic", "literary", "device", "personification", "refrain", "imagery", "allusion", "metaphor"],
      answer: "✨ <b>Key Poetic Devices (Bharat Our Land):</b><br>• <b>Refrain:</b> <i>\"She's peerless, let's praise her!\"</i> (har stanza ke end mein)<br>• <b>Personification:</b> <i>\"Generous Ganga\"</i> aur Bharat ko <i>\"She/Her\"</i> kehna<br>• <b>Imagery & Metaphor:</b> <i>\"This sunny golden land\"</i><br>• <b>Allusion:</b> Upanishads, Brahma-knowledge aur Buddha's Dhamma ka zikr"
    },
    {
      keywords: ["winds", "change", "chapter 3", "pankha", "fan", "handicraft"],
      answer: "🪭 <b>Chapter 3: Winds Of Change</b><br>Yeh chapter Bharat ke traditional hand fans (<b>Pankhas</b>) ke itihas aur kala ke baare mein hai—Ajanta caves se lekar Rajasthan, Gujarat, Bengal (Tal Patar Pankha), UP aur Bihar ki regional craftsmanship tak, aur modern technology ke daur mein inhe bachane ka sandesh deta hai."
    }
  );