/* ==========================================================================
   ScamShield — Interactive Script
   Pure vanilla JS · Zero dependencies · Accessible · Reduced-motion aware
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Sticky Header & Mobile Navigation
     ------------------------------------------------------------------------ */
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.getElementById("primaryNav");

  function syncHeaderState() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 18);
  }

  window.addEventListener("scroll", syncHeaderState, { passive: true });
  syncHeaderState();

  function setMenuOpen(isOpen) {
    if (!navToggle || !navLinks) return;
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navLinks.classList.toggle("is-open", isOpen);
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const next = navToggle.getAttribute("aria-expanded") !== "true";
      setMenuOpen(next);
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    });

    document.addEventListener("click", (event) => {
      if (
        navLinks.classList.contains("is-open") &&
        !navLinks.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Centerpiece Hero Phone Mockup Loop (SCAM <-> SAFE)
     ------------------------------------------------------------------------ */
  const phoneStage = document.getElementById("heroPhoneStage");
  const heroSenderName = document.getElementById("heroSenderName");
  const heroSenderSub = document.getElementById("heroSenderSub");
  const heroChatTime = document.getElementById("heroChatTime");
  const heroPauseBtn = document.getElementById("heroPauseBtn");
  const heroCtrlBtns = Array.from(document.querySelectorAll(".phone-ctrl-btn[data-preview]"));
  const heroScenarios = {
    scam: document.querySelector('.hero-scenario[data-scenario="scam"]'),
    safe: document.querySelector('.hero-scenario[data-scenario="safe"]'),
  };

  const heroMeta = {
    scam: {
      name: "Unknown Sender",
      sub: "SMS · Just now",
      time: "Today · 9:41 AM",
    },
    safe: {
      name: "Your Bank",
      sub: "Verified alert · SMS",
      time: "Today · 9:42 AM",
    },
  };

  let heroCurrent = "scam";
  let heroPaused = prefersReducedMotion;
  let heroTimers = [];

  function clearHeroTimers() {
    heroTimers.forEach((id) => window.clearTimeout(id));
    heroTimers = [];
  }

  function queueHeroTimer(fn, delay) {
    const id = window.setTimeout(fn, delay);
    heroTimers.push(id);
  }

  function updateHeroButtons(key) {
    heroCtrlBtns.forEach((btn) => {
      const active = btn.dataset.preview === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function showHeroScenario(key, { instant = false, scheduleNext = true } = {}) {
    if (!phoneStage || !heroScenarios[key]) return;
    clearHeroTimers();
    heroCurrent = key;

    const meta = heroMeta[key];
    phoneStage.dataset.state = key;
    if (heroSenderName) heroSenderName.textContent = meta.name;
    if (heroSenderSub) heroSenderSub.textContent = meta.sub;
    if (heroChatTime) heroChatTime.textContent = meta.time;
    updateHeroButtons(key);

    Object.entries(heroScenarios).forEach(([name, el]) => {
      if (!el) return;
      el.classList.remove("is-active", "is-sms-in", "is-scanning", "is-alert-in");
      el.setAttribute("aria-hidden", String(name !== key));
    });

    const activeEl = heroScenarios[key];
    activeEl.classList.add("is-active");

    if (instant || prefersReducedMotion) {
      activeEl.classList.add("is-sms-in", "is-alert-in");
      return;
    }

    // Sequence: SMS slides in -> analyzing pulse -> 1 second later alert pops up
    queueHeroTimer(() => {
      activeEl.classList.add("is-sms-in");
    }, 120);

    queueHeroTimer(() => {
      activeEl.classList.add("is-scanning");
    }, 420);

    queueHeroTimer(() => {
      activeEl.classList.remove("is-scanning");
      activeEl.classList.add("is-alert-in");
    }, 1200);

    if (scheduleNext && !heroPaused) {
      const holdMs = key === "scam" ? 5600 : 4800;
      const nextKey = key === "scam" ? "safe" : "scam";
      queueHeroTimer(() => {
        showHeroScenario(nextKey);
      }, holdMs);
    }
  }

  if (heroPauseBtn) {
    heroPauseBtn.setAttribute("aria-pressed", String(heroPaused));
    heroPauseBtn.setAttribute(
      "aria-label",
      heroPaused ? "Resume phone animation" : "Pause phone animation"
    );

    heroPauseBtn.addEventListener("click", () => {
      heroPaused = !heroPaused;
      heroPauseBtn.setAttribute("aria-pressed", String(heroPaused));
      heroPauseBtn.setAttribute(
        "aria-label",
        heroPaused ? "Resume phone animation" : "Pause phone animation"
      );

      if (heroPaused) {
        clearHeroTimers();
        const el = heroScenarios[heroCurrent];
        if (el) {
          el.classList.remove("is-scanning");
          el.classList.add("is-sms-in", "is-alert-in");
        }
      } else {
        const nextKey = heroCurrent === "scam" ? "safe" : "scam";
        showHeroScenario(nextKey, { scheduleNext: true });
      }
    });
  }

  heroCtrlBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.preview;
      if (!key) return;
      showHeroScenario(key, {
        instant: prefersReducedMotion,
        scheduleNext: !heroPaused,
      });
    });
  });

  // Start centerpiece animation
  showHeroScenario("scam", {
    instant: prefersReducedMotion,
    scheduleNext: !heroPaused,
  });

  /* ------------------------------------------------------------------------
     3. Interactive Demo ("Try a message")
     ------------------------------------------------------------------------ */
  const demoExamples = {
    "digital-arrest": {
      langLabel: "Hinglish",
      sender: "Unknown caller / SMS",
      message:
        "Aapke naam pe ek parcel Mumbai customs me pakda gaya hai jisme drugs mile hain. CBI officer se baat karne ke liye abhi 9 dabaye.",
      level: "scam",
      verdict: "⚠️ SCAM",
      risk: 96,
      responseLang: "Hinglish",
      htmlLang: "hi-Latn",
      original: {
        scamType: "Digital arrest",
        redFlags: [
          "Arrest ki dhamki de raha hai",
          "Police / CBI officer ban kar dara raha hai",
          "Jaldi \"9 dabaye\" bol kar panic bana raha hai",
        ],
        whatToDo:
          "Call turant kaat dein. Police kabhi phone par arrest nahi karti. Cybercrime helpline 1930 par call karein.",
      },
      english: {
        scamType: "Digital arrest",
        redFlags: [
          "Threatens arrest over a fake customs parcel",
          "Impersonates police / CBI officers",
          "Creates panic to push you to press 9 immediately",
        ],
        whatToDo:
          "Hang up immediately. Police never arrest people over the phone. Call 1930 to report.",
      },
    },
    "tamil-kyc": {
      langLabel: "Romanized Tamil",
      sender: "Unknown Sender · SMS",
      message:
        "Unga account inniku block aagum. KYC update panna udane intha link click pannunga bit.ly/kyc-upd8",
      level: "scam",
      verdict: "⚠️ SCAM",
      risk: 92,
      responseLang: "Romanized Tamil",
      htmlLang: "ta-Latn",
      original: {
        scamType: "Fake KYC",
        redFlags: [
          "\"Account block aagum\" nu bayamuruthuthu",
          "Theriyatha short link (bit.ly) anupirukku",
          "Udane click panna avasarappaduthuthu",
        ],
        whatToDo:
          "Intha link-a click pannadheenga. Bank eppovum SMS link vazhiya KYC ketkaadhu. Unga bank-a direct-a contact pannunga alladhu 1930-ku call pannunga.",
      },
      english: {
        scamType: "Fake KYC",
        redFlags: [
          "Threatens your account will be blocked today",
          "Uses a suspicious shortened link (bit.ly)",
          "Pressures you to click right away",
        ],
        whatToDo:
          "Do not click this link. Banks never ask for KYC through SMS links. Contact your bank directly or call 1930.",
      },
    },
    "qr-trick": {
      langLabel: "English",
      sender: "Online buyer · Chat",
      message:
        "Hi I am buying ur sofa from OLX. Pls scan this QR code to RECEIVE ₹15,000 advance 👍",
      level: "scam",
      verdict: "⚠️ SCAM",
      risk: 90,
      responseLang: "English",
      htmlLang: "en",
      original: {
        scamType: "QR 'receive money' trick",
        redFlags: [
          "Claims you must scan a QR code to receive money",
          "Rushes an advance payment from a buyer you haven't met",
          "Scanning a QR and entering your UPI PIN sends money out",
        ],
        whatToDo:
          "Never scan a QR code or enter your UPI PIN to receive money. Stop replying and block the sender. If you lost money, call 1930 immediately.",
      },
      english: null,
    },
    "family-impersonation": {
      langLabel: "Hinglish",
      sender: "New unknown number",
      message:
        "Hi Maa, mera phone kharab ho gaya, ye mera naya number hai. Urgent ₹20,000 chahiye",
      level: "scam",
      verdict: "⚠️ SCAM",
      risk: 85,
      responseLang: "Hinglish",
      htmlLang: "hi-Latn",
      original: {
        scamType: "Family impersonation",
        redFlags: [
          "Anjaan naye number se \"Maa\" bol kar bharosa jeet raha hai",
          "Phone kharab hone ka bahana bana raha hai",
          "Turant ₹20,000 maang kar check karne ka time nahi de raha",
        ],
        whatToDo:
          "Paise bilkul na bhejein. Pehle unke purane number par call karke ya kisi aur family member se confirm karein. Scam lage toh 1930 par report karein.",
      },
      english: {
        scamType: "Family impersonation",
        redFlags: [
          "Claims to be family from an unknown new number",
          "Uses a broken phone excuse so you don't call the real number",
          "Asks for ₹20,000 urgently before you can verify",
        ],
        whatToDo:
          "Do not send money. Call their original saved number or check with another family member first. Call 1930 if unsure.",
      },
    },
    "bank-alert": {
      langLabel: "English",
      sender: "Your Bank · Transaction alert",
      message:
        "A/c XX4521 debited by Rs 2,500.00 on 17-Dec via UPI to SWIGGY. Avl Bal Rs 18,240.",
      level: "safe",
      verdict: "✅ SAFE",
      risk: 5,
      responseLang: "English",
      htmlLang: "en",
      original: {
        scamType: "None, genuine transaction alert",
        redFlags: [
          "No suspicious links, phone numbers, or APK downloads",
          "No request for OTP, PIN, or urgent action",
          "Standard debit summary with masked account number and balance",
        ],
        whatToDo:
          "No action needed if you made this payment. If you did not make it, contact your bank directly using the number on your card or official app.",
      },
      english: null,
    },
    "hindi-otp": {
      langLabel: "Hindi",
      sender: "Service alert · SMS",
      message:
        "आपका OTP 482913 है। यह 10 मिनट के लिए मान्य है। इसे किसी के साथ साझा न करें।",
      level: "safe",
      verdict: "✅ SAFE",
      risk: 10,
      responseLang: "Hindi",
      htmlLang: "hi",
      original: {
        scamType: "कोई धोखाधड़ी नहीं, सामान्य OTP संदेश",
        redFlags: [
          "कोई संदिग्ध लिंक या फर्जी नंबर नहीं है",
          "संदेश खुद चेतावनी देता है कि OTP किसी से साझा न करें",
          "पैसे मांगने या डराने की कोई बात नहीं है",
        ],
        whatToDo:
          "अगर आपने अभी यह OTP खुद मंगाया है, तो इसका सुरक्षित उपयोग करें और किसी को न बताएं। अगर आपने अनुरोध नहीं किया था, तो इसे अनदेखा करें।",
      },
      english: {
        scamType: "None, genuine requested OTP",
        redFlags: [
          "No suspicious links or unknown phone numbers",
          "Explicitly warns you not to share the OTP",
          "No threats, urgency traps, or money requests",
        ],
        whatToDo:
          "If you just requested this OTP yourself, use it safely and never share it. If you did not request it, ignore this message.",
      },
    },
    "job-offer": {
      langLabel: "English",
      sender: "Unknown number · SMS",
      message:
        "Hi, saw your profile. Are you interested in a work from home opportunity? Reply YES for details",
      level: "suspicious",
      verdict: "SUSPICIOUS",
      risk: 55,
      responseLang: "English",
      htmlLang: "en",
      original: {
        scamType: "Possible job scam",
        redFlags: [
          "Unknown sender",
          "Vague offer with no company name",
        ],
        whatToDo:
          "Don't reply or share details yet; check the company on its official website first.",
      },
      english: null,
    },
  };

  const demoConsole = document.getElementById("demoConsole");
  const demoChips = Array.from(document.querySelectorAll(".demo-chip[data-demo-id]"));
  const demoLangBadge = document.getElementById("demoLangBadge");
  const demoOutputLangBadge = document.getElementById("demoOutputLangBadge");
  const demoSenderMeta = document.getElementById("demoSenderMeta");
  const demoMessageText = document.getElementById("demoMessageText");
  const demoInputCaret = document.getElementById("demoInputCaret");
  const demoStatusRow = document.getElementById("demoStatusRow");
  const demoStatusText = document.getElementById("demoStatusText");
  const demoVerdictPill = document.getElementById("demoVerdictPill");
  const demoRiskNum = document.getElementById("demoRiskNum");
  const demoRiskFill = document.getElementById("demoRiskFill");
  const demoRiskBarWrap = document.getElementById("demoRiskBarWrap");
  const demoScamType = document.getElementById("demoScamType");
  const demoRedFlags = document.getElementById("demoRedFlags");
  const demoWhatToDo = document.getElementById("demoWhatToDo");
  const demoReplayBtn = document.getElementById("demoReplayBtn");
  const demoTranslateBtn = document.getElementById("demoTranslateBtn");

  let activeDemoId = "digital-arrest";
  let showEnglish = false;
  let demoRunToken = 0;

  function sleep(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  function isCurrentRun(token) {
    return token === demoRunToken;
  }

  function getActiveCopy(example) {
    if (showEnglish && example.english) return example.english;
    return example.original;
  }

  function syncTranslateButton(example) {
    if (!demoTranslateBtn) return;
    if (!example.english) {
      demoTranslateBtn.hidden = true;
      showEnglish = false;
      demoTranslateBtn.setAttribute("aria-pressed", "false");
      return;
    }
    demoTranslateBtn.hidden = false;
    demoTranslateBtn.setAttribute("aria-pressed", String(showEnglish));
    demoTranslateBtn.textContent = showEnglish
      ? `Show in ${example.responseLang}`
      : "Show in English";
  }

  function applyOutputTextImmediate(example) {
    const copy = getActiveCopy(example);
    const langAttr = showEnglish && example.english ? "en" : example.htmlLang;

    if (demoOutputLangBadge) {
      demoOutputLangBadge.textContent =
        showEnglish && example.english
          ? "English translation"
          : `Response in ${example.responseLang}`;
    }

    if (demoScamType) {
      demoScamType.lang = langAttr;
      demoScamType.textContent = copy.scamType;
    }

    if (demoRedFlags) {
      demoRedFlags.lang = langAttr;
      demoRedFlags.innerHTML = "";
      copy.redFlags.forEach((flag) => {
        const li = document.createElement("li");
        li.textContent = flag;
        demoRedFlags.appendChild(li);
      });
    }

    if (demoWhatToDo) {
      demoWhatToDo.lang = langAttr;
      demoWhatToDo.textContent = copy.whatToDo;
    }
  }

  function animateRiskMeter(target, token) {
    return new Promise((resolve) => {
      if (prefersReducedMotion) {
        if (demoRiskNum) demoRiskNum.textContent = String(target);
        if (demoRiskFill) demoRiskFill.style.width = `${target}%`;
        if (demoRiskBarWrap) demoRiskBarWrap.setAttribute("aria-valuenow", String(target));
        resolve();
        return;
      }

      const duration = 680;
      const start = performance.now();

      function tick(now) {
        if (!isCurrentRun(token)) {
          resolve();
          return;
        }
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.round(eased * target);
        if (demoRiskNum) demoRiskNum.textContent = String(val);
        if (demoRiskFill) demoRiskFill.style.width = `${(eased * target).toFixed(1)}%`;
        if (demoRiskBarWrap) demoRiskBarWrap.setAttribute("aria-valuenow", String(val));

        if (t < 1) {
          requestAnimationFrame(tick);
        } else {
          resolve();
        }
      }

      requestAnimationFrame(tick);
    });
  }

  async function typeText(el, text, charDelay, token) {
    if (!el) return;
    el.textContent = "";
    const chars = Array.from(text); // Properly handles Devanagari & emoji codepoints
    const step = chars.length > 90 ? 2 : 1;
    for (let i = 0; i < chars.length; i += step) {
      if (!isCurrentRun(token)) return;
      el.textContent += chars.slice(i, i + step).join("");
      await sleep(charDelay);
    }
  }

  function setActiveChip(id) {
    demoChips.forEach((chip) => {
      const active = chip.dataset.demoId === id;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
  }

  async function runDemo(id, { instant = false } = {}) {
    const example = demoExamples[id];
    if (!example || !demoConsole) return;

    const token = ++demoRunToken;
    activeDemoId = id;
    if (!example.english) showEnglish = false;

    setActiveChip(id);
    syncTranslateButton(example);

    const copy = getActiveCopy(example);
    const langAttr = showEnglish && example.english ? "en" : example.htmlLang;

    if (demoLangBadge) demoLangBadge.textContent = example.langLabel;
    if (demoSenderMeta) demoSenderMeta.textContent = example.sender;
    if (demoOutputLangBadge) {
      demoOutputLangBadge.textContent =
        showEnglish && example.english
          ? "English translation"
          : `Response in ${example.responseLang}`;
    }

    demoConsole.dataset.level = example.level;

    if (instant || prefersReducedMotion) {
      if (demoMessageText) {
        demoMessageText.lang = example.htmlLang;
        demoMessageText.textContent = example.message;
      }
      if (demoInputCaret) demoInputCaret.classList.add("is-hidden");
      if (demoStatusRow) demoStatusRow.classList.remove("is-busy");
      if (demoStatusText) demoStatusText.textContent = "Analysis complete (example output)";
      if (demoVerdictPill) demoVerdictPill.textContent = example.verdict;
      if (demoRiskNum) demoRiskNum.textContent = String(example.risk);
      if (demoRiskFill) demoRiskFill.style.width = `${example.risk}%`;
      if (demoRiskBarWrap) demoRiskBarWrap.setAttribute("aria-valuenow", String(example.risk));
      applyOutputTextImmediate(example);
      return;
    }

    // Reset state cleanly before typing animation
    if (demoMessageText) {
      demoMessageText.lang = example.htmlLang;
      demoMessageText.textContent = "";
    }
    if (demoInputCaret) demoInputCaret.classList.remove("is-hidden");
    if (demoStatusRow) demoStatusRow.classList.add("is-busy");
    if (demoStatusText) demoStatusText.textContent = "Typing incoming message…";
    if (demoVerdictPill) demoVerdictPill.textContent = "Checking…";
    if (demoRiskNum) demoRiskNum.textContent = "0";
    if (demoRiskFill) demoRiskFill.style.width = "0%";
    if (demoRiskBarWrap) demoRiskBarWrap.setAttribute("aria-valuenow", "0");
    if (demoScamType) demoScamType.textContent = "";
    if (demoRedFlags) demoRedFlags.innerHTML = "";
    if (demoWhatToDo) demoWhatToDo.textContent = "";

    // 1. Type incoming message
    await typeText(demoMessageText, example.message, 15, token);
    if (!isCurrentRun(token)) return;
    if (demoInputCaret) demoInputCaret.classList.add("is-hidden");

    // 2. Brief analyzing pause
    if (demoStatusText) demoStatusText.textContent = "ScamShield analyzing…";
    await sleep(360);
    if (!isCurrentRun(token)) return;

    // 3. Reveal verdict & animate risk meter
    if (demoVerdictPill) demoVerdictPill.textContent = example.verdict;
    const meterPromise = animateRiskMeter(example.risk, token);

    // 4. Type structured fields in sequence
    if (demoScamType) {
      demoScamType.lang = langAttr;
      await typeText(demoScamType, copy.scamType, 14, token);
    }
    if (!isCurrentRun(token)) return;

    if (demoRedFlags) {
      demoRedFlags.lang = langAttr;
      for (const flag of copy.redFlags) {
        if (!isCurrentRun(token)) return;
        const li = document.createElement("li");
        demoRedFlags.appendChild(li);
        await typeText(li, flag, 12, token);
      }
    }
    if (!isCurrentRun(token)) return;

    if (demoWhatToDo) {
      demoWhatToDo.lang = langAttr;
      await typeText(demoWhatToDo, copy.whatToDo, 11, token);
    }
    await meterPromise;
    if (!isCurrentRun(token)) return;

    if (demoStatusRow) demoStatusRow.classList.remove("is-busy");
    if (demoStatusText) demoStatusText.textContent = "Analysis complete (example output)";
  }

  demoChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const id = chip.dataset.demoId;
      if (!id) return;
      showEnglish = false;
      runDemo(id);
    });
  });

  if (demoReplayBtn) {
    demoReplayBtn.addEventListener("click", () => {
      runDemo(activeDemoId);
    });
  }

  if (demoTranslateBtn) {
    demoTranslateBtn.addEventListener("click", () => {
      const example = demoExamples[activeDemoId];
      if (!example || !example.english) return;
      showEnglish = !showEnglish;
      // Cancel any active typewriter so toggle updates immediately and cleanly
      demoRunToken++;
      syncTranslateButton(example);
      if (demoMessageText) {
        demoMessageText.lang = example.htmlLang;
        demoMessageText.textContent = example.message;
      }
      if (demoInputCaret) demoInputCaret.classList.add("is-hidden");
      if (demoStatusRow) demoStatusRow.classList.remove("is-busy");
      if (demoStatusText) demoStatusText.textContent = "Analysis complete (example output)";
      if (demoVerdictPill) demoVerdictPill.textContent = example.verdict;
      if (demoRiskNum) demoRiskNum.textContent = String(example.risk);
      if (demoRiskFill) demoRiskFill.style.width = `${example.risk}%`;
      if (demoRiskBarWrap) demoRiskBarWrap.setAttribute("aria-valuenow", String(example.risk));
      applyOutputTextImmediate(example);
    });
  }

  // Render first example immediately so judges never see an empty demo box
  runDemo("digital-arrest", { instant: true });

  /* ------------------------------------------------------------------------
     4. Scroll-Reveal Animations
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll(".reveal"));

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -36px 0px" }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     5. Animated Count-Up Stats (real numbers only; placeholders stay literal)
     ------------------------------------------------------------------------ */
  const countEls = Array.from(document.querySelectorAll("[data-count-to]"));

  function animateCount(el) {
    const target = Number(el.dataset.countTo);
    const suffix = el.dataset.countSuffix || "";
    if (!Number.isFinite(target)) return;

    if (prefersReducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 1100;
    const start = performance.now();

    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${Math.round(eased * target)}${suffix}`;
      if (t < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  if (countEls.length > 0) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      countEls.forEach(animateCount);
    } else {
      const countObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCount(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.45 }
      );
      countEls.forEach((el) => countObserver.observe(el));
    }
  }

  /* ------------------------------------------------------------------------
     6. Friendly Notice for Unreplaced Placeholder Links ([HF_LINK], [KAGGLE_LINK])
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("siteToast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 3600);
  }

  document.querySelectorAll("a[href]").forEach((link) => {
    const rawHref = link.getAttribute("href") || "";
    if (rawHref.startsWith("[") && rawHref.endsWith("]")) {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        showToast(`Placeholder link. Replace ${rawHref} in docs/index.html before publishing.`);
      });
    }
  });
})();
