/* ==========================================================================
   InkWriters, Main application script
   --------------------------------------------------------------------------
   Renders the shared header & footer from js/config.js and powers all
   interactive components: navigation, reveal animations, FAQ, the Book
   Growth Assessment, the Reverse Engineering Preview, the reader journey
   visualization, and lead-capture form validation.
   ========================================================================== */

(function () {
  "use strict";

  const cfg = window.INKWRITERS || {};
  const doc = document;
  const $ = (sel, root) => (root || doc).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || doc).querySelectorAll(sel));

  /* ------------------------------------------------------------ Utilities */
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* Site root, worked out from this script's own path ("js/main.js" on root
     pages, "../js/main.js" in sub-folders) so that header and footer links
     also resolve correctly on pages such as /insights/ and /author-resources/. */
  var ROOT = (function () {
    var el = doc.currentScript;
    var src = el ? el.getAttribute("src") || "" : "";
    var m = src.match(/^(.*?)js\/main\.js/);
    return m ? m[1] : "";
  })();
  function link(url) {
    url = String(url == null ? "" : url);
    if (!url || /^(?:[a-z][a-z0-9+.-]*:|#|\/)/i.test(url)) return url;
    return ROOT + url;
  }

  /* Logomark: fountain-pen nib with a gold "growth" spark (nib tinted via currentColor) */
  var LOGOMARK_SVG =
    '<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">' +
    '<path fill="currentColor" fill-rule="evenodd" d="M32 56 C24.5 44 15 30 13.5 18 C13 11.5 17 7.5 22 7.5 C27 7.5 29.5 10.5 30.6 14.5 C31.3 16.3 31.8 17.8 32 19.5 C32.2 17.8 32.7 16.3 33.4 14.5 C34.5 10.5 37 7.5 42 7.5 C47 7.5 51 11.5 50.5 18 C49 30 39.5 44 32 56 Z M30.85 28.5 L33.15 28.5 L33.15 51 L30.85 51 Z M28.4 24 a3.6 3.6 0 1 0 7.2 0 a3.6 3.6 0 1 0 -7.2 0 Z"/>' +
    '<path d="M32 20.4 L32 8.4" stroke="#cfa966" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M32 2.8 L34.2 5.6 L32 8.4 L29.8 5.6 Z" fill="#cfa966"/>' +
    "</svg>";

  /* -------------------------------------------------------------- Header */
  function renderHeader() {
    const mount = $("[data-ink-header]");
    if (!mount) return;

    const contact = cfg.contact || {};
    const topContact = [];
    if (contact.email) {
      topContact.push('<a class="header-top__item" href="mailto:' + esc(contact.email) + '">' + esc(contact.email) + "</a>");
    }
    if (contact.phone) {
      topContact.push(
        '<a class="header-top__item" href="tel:' + esc(String(contact.phone).replace(/[^+\d]/g, "")) + '">' +
        esc(contact.phone) + "</a>"
      );
    }

    const navItems = (cfg.nav || []).map(function (item) {
      if (item.items && item.items.length) {
        const links = item.items.map(function (child) {
          const current = isCurrentPage(child.url) ? ' aria-current="page"' : "";
          return '<a href="' + esc(link(child.url)) + '"' + current + ">" + esc(child.label) + "</a>";
        }).join("");
        return (
          '<div class="nav-item has-dropdown">' +
          '<button class="nav-link" type="button" aria-expanded="false" aria-haspopup="true">' +
          esc(item.label) +
          '<svg class="caret" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          "</button>" +
          '<div class="dropdown">' + links + "</div>" +
          "</div>"
        );
      }
      const current = isCurrentPage(item.url) ? ' aria-current="page"' : "";
      return '<a class="nav-link" href="' + esc(link(item.url)) + '"' + current + ">" + esc(item.label) + "</a>";
    }).join("");

    const cta = cfg.primaryCta
      ? '<a class="btn btn--primary" href="' + esc(link(cfg.primaryCta.url)) + '">' + esc(cfg.primaryCta.label) + "</a>"
      : "";

    mount.innerHTML =
      '<div class="header-top">' +
        '<div class="container header-top__inner">' +
          '<div class="header-top__contact">' + topContact.join("") + "</div>" +
          '<span class="header-top__tagline">' + esc(cfg.trustLine || "") + "</span>" +
        "</div>" +
      "</div>" +
      '<div class="container site-header__inner">' +
        '<a class="brand" href="' + esc(link("index.html")) + '" aria-label="' + esc(cfg.brand.name) + ' home">' +
          '<span class="brand__mark" aria-hidden="true">' + LOGOMARK_SVG + "</span>" +
          '<span class="brand__name">' + esc(cfg.brand.wordmark) + "</span>" +
        "</a>" +
        '<nav class="nav" id="site-nav" aria-label="Primary">' + navItems + "</nav>" +
        '<div class="header-cta">' + cta +
          '<button class="nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="site-nav" aria-label="Toggle navigation">' +
          "<span></span><span></span><span></span></button>" +
        "</div>" +
      "</div>";

    // Mobile nav toggle
    const toggle = $("#nav-toggle");
    const navEl = $("#site-nav");
    if (toggle && navEl) {
      toggle.addEventListener("click", function () {
        const open = navEl.getAttribute("data-open") === "true";
        navEl.setAttribute("data-open", open ? "false" : "true");
        toggle.setAttribute("aria-expanded", open ? "false" : "true");
      });
    }

    // Dropdown toggle (click/tap)
    $$(".has-dropdown > .nav-link", mount).forEach(function (btn) {
      btn.addEventListener("click", function () {
        const parent = btn.parentElement;
        const open = parent.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
  }

  function isCurrentPage(url) {
    if (!url) return false;
    const parts = url.split("#");
    const path = window.location.pathname.split("/").pop() || "index.html";
    if (parts[0] !== path) return false;
    if (parts[1] && window.location.hash !== "#" + parts[1]) return false;
    return true;
  }

  /* -------------------------------------------------------------- Footer */
  function renderFooter() {
    const mount = $("[data-ink-footer]");
    if (!mount) return;

    const year = new Date().getFullYear();
    const contact = cfg.contact || {};

    const listGroup = (items) =>
      (items || []).map((i) => "<li><a href=\"" + esc(link(i.url)) + "\">" + esc(i.label) + "</a></li>").join("");

    const platforms = (cfg.platforms || []).map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("");

    const SOCIAL_ICONS = {
      LinkedIn: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>',
      X: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93zM17.61 20.64h2.04L6.49 3.24H4.3z"/></svg>',
    };
    const socialRow = (cfg.social || []).length
      ? '<div class="footer-social">' + cfg.social.map(function (s) {
          return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener" aria-label="' + esc(cfg.brand.name) + " on " + esc(s.label) + '">' + (SOCIAL_ICONS[s.label] || esc(s.label)) + "</a>";
        }).join("") + "</div>"
      : "";

    const phoneRow = contact.phone
      ? '<a href="tel:' + esc(String(contact.phone).replace(/[^+\d]/g, "")) + '" style="color:var(--gold)">' + esc(contact.phone) + "</a>"
      : "";

    mount.innerHTML =
      '<div class="container">' +
        '<div class="footer-newsletter">' +
          '<div class="footer-newsletter__copy">' +
            "<h4>Insider book marketing tips</h4>" +
            "<p>Practical, no-fluff advice on getting discovered and selling more books. Straight to your inbox.</p>" +
          "</div>" +
          '<form class="footer-newsletter__form" data-form novalidate>' +
            '<input class="input" type="email" name="email" placeholder="Your email address" required aria-label="Email address" />' +
            '<button class="btn btn--gold" type="submit">Subscribe</button>' +
            '<div class="form-success" data-form-success><h3>You\'re in.</h3><p class="small">Check your inbox for the first issue.</p></div>' +
          "</form>" +
        "</div>" +

        '<div class="footer-grid">' +
          '<div class="footer-brand">' +
            '<a class="brand" href="' + esc(link("index.html")) + '" aria-label="' + esc(cfg.brand.name) + ' home">' +
              '<span class="brand__mark" aria-hidden="true">' + LOGOMARK_SVG + "</span>" +
              '<span class="brand__name">' + esc(cfg.brand.wordmark) + "</span>" +
            "</a>" +
            "<p>" + esc(cfg.brand.descriptor) + "</p>" +
            (contact.email ? '<p class="mt-2"><a href="mailto:' + esc(contact.email) + '" style="color:var(--gold)">' + esc(contact.email) + "</a></p>" : "") +
            (phoneRow ? '<p><span style="color:var(--gold)">' + phoneRow + "</span></p>" : "") +
            socialRow +
          "</div>" +
          '<div class="footer-col"><h4>Explore</h4><ul>' + listGroup(cfg.footer.explore) + "</ul></div>" +
          '<div class="footer-col"><h4>Services</h4><ul>' + listGroup(cfg.footer.services) + "</ul></div>" +
          '<div class="footer-col"><h4>Resources</h4><ul>' +
            '<li><a href="' + link("process.html") + '">Our Process</a></li>' +
            '<li><a href="' + link("case-studies.html") + '">Case Studies</a></li>' +
            '<li><a href="' + link("insights.html") + '">Insights</a></li>' +
            '<li><a href="' + link("blog.html") + '">Blog</a></li>' +
            '<li><a href="' + link("insights/book-marketing-questions.html") + '">Author Questions</a></li>' +
            '<li><a href="' + link("for-authors.html") + '">For Authors</a></li>' +
            '<li><a href="' + link("contact.html") + '">Book Growth Assessment</a></li>' +
          "</ul></div>" +
        "</div>" +

        '<div class="footer-platforms">' +
          "<span>We help you sell on</span>" +
          "<ul>" + platforms + "</ul>" +
        "</div>" +

        '<div class="footer-bottom">' +
          "<span>© " + year + " " + esc(cfg.brand.name) + ". All rights reserved.</span>" +
          '<span class="footer-bottom__trust">' + esc(cfg.trustLine || "") + "</span>" +
          "<nav aria-label=\"Legal\">" +
            '<a href="' + link("refund-policy.html") + '">Refund Policy</a>' +
            '<a href="' + link("contact.html#privacy") + '">Privacy</a>' +
            '<a href="#terms">Terms</a>' +
          "</nav>" +
        "</div>" +
      "</div>";
  }

  /* ------------------------------------------------------- Reveal on scroll */
  function initReveal() {
    // Mark the document as JS-enabled so CSS only hides .reveal elements here.
    doc.documentElement.classList.add("js");

    const els = $$(".reveal");
    if (!els.length) return;

    let scheduled = false;

    function check() {
      scheduled = false;
      const vh = window.innerHeight || doc.documentElement.clientHeight;
      let pending = false;
      els.forEach((el) => {
        if (el.classList.contains("is-visible")) return;
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.92 && r.bottom > 0) {
          el.classList.add("is-visible");
        } else {
          pending = true;
        }
      });
      if (!pending) {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      }
    }

    function onScroll() {
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(check);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    check();
  }

  /* ---------------------------------------------------------------- FAQ */
  function initFAQ() {
    $$("[data-faq]").forEach((faq) => {
      $$(".faq-item", faq).forEach((item) => {
        const btn = $(".faq-item__q", item);
        const ans = $(".faq-item__a", item);
        if (!btn || !ans) return;
        btn.setAttribute("aria-expanded", "false");
        btn.addEventListener("click", () => {
          const open = item.getAttribute("data-open") === "true";
          item.setAttribute("data-open", open ? "false" : "true");
          btn.setAttribute("aria-expanded", open ? "false" : "true");
          if (!open) {
            ans.style.maxHeight = ans.scrollHeight + "px";
          } else {
            ans.style.maxHeight = "0px";
          }
        });
      });
    });
  }

  /* ------------------------------------------------------ Journey (Feature 3) */
  const JOURNEY_DATA = [
    { title: "Discovery", desc: "A reader meets your book for the first time.", how: "Research-informed <strong>positioning and creative</strong> put the right book in front of the right reader, on the right channel, with the right hook." },
    { title: "Interest", desc: "They pause and want to know more.", how: "We sharpen the <strong>cover, description and listing</strong> so that first glance turns into genuine curiosity." },
    { title: "Consideration", desc: "They weigh your book against alternatives.", how: "Clear <strong>differentiation, reviews and objection-handling</strong> help a reader see why your book is their book." },
    { title: "Purchase", desc: "They decide to buy.", how: "A <strong>friction-free purchase journey</strong>, strong calls to action, an optimized sales page and simple links." },
    { title: "Reader relationship", desc: "They finish and want more.", how: "We build the <strong>capture moment</strong>: reader magnets, welcome sequences and a reason to stay connected." },
    { title: "Repeat purchase", desc: "They come back for the next book.", how: "<strong>Retention systems and series promotion</strong> turn one reader into a repeat reader, and an advocate." },
  ];

  function initJourney() {
    $$("[data-journey]").forEach((widget) => {
      const steps = $$(".journey__step", widget);
      const detail = $(".journey-detail", widget);
      if (!steps.length) return;

      function activate(idx) {
        steps.forEach((s, i) => {
          const active = i === idx;
          s.setAttribute("aria-current", active ? "true" : "false");
          s.setAttribute("aria-selected", active ? "true" : "false");
        });
        if (detail && JOURNEY_DATA[idx]) {
          const d = JOURNEY_DATA[idx];
          $(".journey-detail__num", detail).textContent = "0" + (idx + 1);
          $(".journey-detail h3", detail).textContent = d.title;
          $(".journey-detail p:not(.how)", detail).textContent = d.desc;
          $(".journey-detail .how", detail).innerHTML =
            "<strong>How InkWriters helps:</strong> " + d.how;
        }
      }

      steps.forEach((s, i) => {
        s.setAttribute("role", "button");
        s.setAttribute("tabindex", "0");
        s.addEventListener("click", () => activate(i));
        s.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(i); }
        });
      });
      activate(0);
    });
  }

  /* --------------------------------------- Reverse Engineering Preview (Feature 2) */
  function initReversePreview() {
    $$("[data-re-preview]").forEach((widget) => {
      const buttons = $$(".re-preview__nav button", widget);
      const panels = $$(".re-preview__panel", widget);
      if (!buttons.length) return;

      function activate(idx) {
        buttons.forEach((b, i) => b.setAttribute("aria-current", i === idx ? "true" : "false"));
        panels.forEach((p, i) => {
          p.setAttribute("data-active", i === idx ? "true" : "false");
        });
        // Animate bars inside the newly active panel
        $$(".bar-row__fill", panels[idx]).forEach((fill, i) => {
          const w = fill.getAttribute("data-width") || "0";
          window.setTimeout(() => { fill.style.width = w; }, i * 80);
        });
      }

      buttons.forEach((b, i) => b.addEventListener("click", () => activate(i)));
      activate(0);
    });
  }

  /* ------------------------------------------ Book Growth Assessment (Feature 1) */
  const ASSESSMENT_STEPS = [
    {
      title: "Where is your book right now?",
      fields: [
        {
          type: "select", name: "status", label: "Publication status", required: true,
          options: [
            { value: "", label: "Select one…" },
            { value: "pre-launch", label: "Not yet published, preparing to launch" },
            { value: "launching", label: "Launching soon (within 90 days)" },
            { value: "published", label: "Published, selling now" },
            { value: "backlist", label: "Published a while ago (backlist)" },
            { value: "multiple", label: "Multiple books published" },
          ],
        },
        {
          type: "select", name: "genre", label: "Genre or category", required: true,
          options: [
            { value: "", label: "Select one…" },
            { value: "fiction-literary", label: "Literary fiction" },
            { value: "fiction-commercial", label: "Commercial fiction" },
            { value: "romance", label: "Romance" },
            { value: "mystery-thriller", label: "Mystery / thriller" },
            { value: "fantasy-scifi", label: "Fantasy / science fiction" },
            { value: "nonfiction-business", label: "Nonfiction, business / self-development" },
            { value: "nonfiction-memoir", label: "Nonfiction, memoir" },
            { value: "nonfiction-other", label: "Nonfiction, other" },
            { value: "children", label: "Children's / young adult" },
            { value: "other", label: "Other" },
          ],
        },
      ],
    },
    {
      title: "Who is the book for?",
      fields: [
        {
          type: "text", name: "audience", label: "Describe your ideal reader in one line",
          placeholder: "e.g. Busy professionals who love pacey thrillers", required: true,
          hint: "A rough idea is fine, a big part of our work is sharpening this.",
        },
        {
          type: "radio", name: "audienceClarity", label: "How confident are you in that reader profile?",
          required: true,
          options: [
            { value: "clear", label: "Very clear, I know exactly who they are" },
            { value: "partial", label: "I have a rough sense" },
            { value: "unclear", label: "Honestly, I'm not sure who they are" },
          ],
        },
      ],
    },
    {
      title: "What are you doing today?",
      fields: [
        {
          type: "checkbox", name: "channels", label: "Which channels do you currently use?",
          options: [
            { value: "social", label: "Social media" },
            { value: "ads", label: "Paid advertising" },
            { value: "email", label: "Email list" },
            { value: "website", label: "Author website" },
            { value: "amazon-ads", label: "Amazon ads" },
            { value: "newsletter-sites", label: "Book promotion sites" },
            { value: "influencers", label: "Influencers / reviewers" },
            { value: "none", label: "Not much yet" },
          ],
        },
        {
          type: "radio", name: "website", label: "Do you have an author website?",
          required: true,
          options: [
            { value: "yes-converting", label: "Yes, and it converts readers" },
            { value: "yes-basic", label: "Yes, but it's basic" },
            { value: "no", label: "No, not yet" },
          ],
        },
      ],
    },
    {
      title: "Where does it hurt most?",
      fields: [
        {
          type: "radio", name: "challenge", label: "Your biggest sales or marketing challenge",
          required: true,
          options: [
            { value: "visibility", label: "People see my book, but they don't buy" },
            { value: "discovery", label: "My book is buried among thousands of competing titles" },
            { value: "unknown-audience", label: "I don't know who my ideal readers are" },
            { value: "no-strategy", label: "I don't know how to market my book" },
            { value: "content", label: "My promotional content isn't generating sales" },
            { value: "positioning", label: "I need a better way to position my book" },
            { value: "launch", label: "I'm preparing a launch and need a plan" },
          ],
        },
        {
          type: "radio", name: "objective", label: "What's your main objective right now?",
          required: true,
          options: [
            { value: "more-sales", label: "Sell more books consistently" },
            { value: "launch-well", label: "Launch a new book well" },
            { value: "build-audience", label: "Build a loyal reader audience" },
            { value: "understand-market", label: "Understand my market and readers" },
            { value: "fix-conversion", label: "Turn existing attention into sales" },
          ],
        },
      ],
    },
    {
      title: "Your details",
      fields: [
        {
          type: "text", name: "name", label: "Your name", required: true,
          placeholder: "Jane Author",
        },
        {
          type: "email", name: "email", label: "Email address", required: true,
          placeholder: "you@example.com",
        },
      ],
    },
  ];

  function initAssessment() {
    const widget = $("[data-assessment]");
    if (!widget) return;

    // Build step markup
    const body = $(".assessment__body", widget);
    const bar = $(".assessment__progress-bar", widget);
    let current = 0;
    const answers = {};

    const stepsHtml = ASSESSMENT_STEPS.map((step, si) => {
      const fields = step.fields.map((f) => fieldHtml(f, si)).join("");
      return (
        '<div class="assessment__step" data-step="' + si + '" data-active="' + (si === 0 ? "true" : "false") + '">' +
          '<div class="assessment__step-head">' +
            '<span class="step-count">0' + (si + 1) + " / 0" + ASSESSMENT_STEPS.length + "</span>" +
            "<h3>" + esc(step.title) + "</h3>" +
          "</div>" +
          fields +
          '<div class="assessment__nav">' +
            (si > 0 ? '<button type="button" class="btn btn--ghost" data-nav="prev">Back</button>' : "<span></span>") +
            (si < ASSESSMENT_STEPS.length - 1
              ? '<button type="button" class="btn btn--primary" data-nav="next">Continue</button>'
              : '<button type="button" class="btn btn--gold" data-nav="finish">Show my results</button>') +
          "</div>" +
        "</div>"
      );
    }).join("");

    body.insertAdjacentHTML("beforeend", stepsHtml);

    const steps = $$(".assessment__step", widget);
    const total = ASSESSMENT_STEPS.length;

    function updateBar() {
      if (bar) bar.style.width = ((current) / (total - 1)) * 100 + "%";
    }

    function showStep(idx) {
      steps.forEach((s, i) => s.setAttribute("data-active", i === idx ? "true" : "false"));
      current = idx;
      updateBar();
    }

    function readField(f) {
      const name = f.name;
      const els = $$('[name="' + name + '"]', widget);
      if (f.type === "checkbox") {
        return els.filter((e) => e.checked).map((e) => e.value);
      }
      const el = els[0];
      return el ? el.value : "";
    }

    function validateStep(si) {
      const step = ASSESSMENT_STEPS[si];
      let valid = true;
      step.fields.forEach((f) => {
        if (!f.required) return;
        const val = readField(f);
        const empty = Array.isArray(val) ? val.length === 0 : !val.trim();
        const wrap = $('[data-field-wrap="' + f.name + '"]', widget);
        if (empty) {
          valid = false;
          if (wrap) wrap.classList.add("field--invalid");
        } else if (wrap) {
          wrap.classList.remove("field--invalid");
        }
      });
      return valid;
    }

    // Wire navigation
    body.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-nav]");
      if (!btn) return;
      const dir = btn.getAttribute("data-nav");

      if (dir === "next") {
        if (!validateStep(current)) return;
        ASSESSMENT_STEPS[current].fields.forEach((f) => (answers[f.name] = readField(f)));
        showStep(current + 1);
      } else if (dir === "prev") {
        showStep(current - 1);
      } else if (dir === "finish") {
        if (!validateStep(current)) return;
        ASSESSMENT_STEPS[current].fields.forEach((f) => (answers[f.name] = readField(f)));
        showResult();
      }
    });

    // Live clear of error state on input
    body.addEventListener("input", (e) => {
      const wrap = e.target.closest(".field");
      if (wrap) wrap.classList.remove("field--invalid");
    });
    body.addEventListener("change", (e) => {
      const wrap = e.target.closest(".field");
      if (wrap) wrap.classList.remove("field--invalid");
    });

    function showResult() {
      const result = $(".assessment__result", widget);
      const summary = $("[data-result-summary]", result);
      const next = $("[data-result-next]", result);
      const recs = $("[data-result-recs]", result);

      const challenge = answers.challenge || "";
      const objective = answers.objective || "";
      const status = answers.status || "";

      const nextArea = recommendArea(challenge, objective, status);

      summary.innerHTML =
        "<strong>Here's what we're seeing:</strong><br>" +
        "Your book is <em>" + labelFor(status, "status") + "</em> and your primary focus is <em>" +
        labelFor(objective, "objective") + "</em>. The challenge you named, <em>" +
        labelFor(challenge, "challenge") + "</em>, points most directly at one area.";

      next.innerHTML =
        '<strong>Recommended next area to investigate:</strong> ' + nextArea.title +
        ": " + nextArea.explanation;

      recs.innerHTML =
        '<p class="mt-3 small muted">This is a directional read based on your answers, not a scientific score. The most reliable next step is a short conversation, we\'ll look at your actual book, market and numbers together.</p>';

      $$(".assessment__step", widget).forEach((s) => s.setAttribute("data-active", "false"));
      result.setAttribute("data-active", "true");
      if (bar) bar.style.width = "100%";
      result.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    // Wire the "start again" reset
    const resetBtn = $("[data-assessment-reset]", widget);
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        $(".assessment__result", widget).setAttribute("data-active", "false");
        showStep(0);
      });
    }

    updateBar();
  }

  function labelFor(value, kind) {
    const map = {
      status: {
        "pre-launch": "not yet published, preparing to launch",
        "launching": "launching soon",
        "published": "published and selling now",
        "backlist": "published for a while (backlist)",
        "multiple": "part of a multi-book catalogue",
      },
      objective: {
        "more-sales": "selling more books consistently",
        "launch-well": "launching a new book well",
        "build-audience": "building a loyal reader audience",
        "understand-market": "understanding your market and readers",
        "fix-conversion": "turning existing attention into sales",
      },
      challenge: {
        visibility: "people see my book, but they don't buy",
        discovery: "my book is buried among competing titles",
        "unknown-audience": "I don't know who my ideal readers are",
        "no-strategy": "I don't know how to market my book",
        content: "my promotional content isn't generating sales",
        positioning: "I need a better way to position my book",
        launch: "I'm preparing a launch and need a plan",
      },
    };
    return (map[kind] && map[kind][value]) || value || ",";
  }

  function recommendArea(challenge, objective, status) {
    const areas = {
      visibility: { title: "Sales Page Optimization", explanation: "When readers already arrive but don't buy, the friction is usually in your description, positioning and purchase journey, not in getting more traffic." },
      discovery: { title: "Author Market Intelligence", explanation: "Being buried is a discoverability problem. We map the market, find where readers actually look, and where the openings are." },
      "unknown-audience": { title: "Author Market Intelligence", explanation: "You can't position a book until you know the reader. Reader demand research gives you a concrete profile to build around." },
      "no-strategy": { title: "The Reverse-Market Method", explanation: "Starting with what's already working in your category reveals the patterns worth borrowing, ethically, and the gaps worth owning." },
      content: { title: "Book Creative Strategy", explanation: "Content that doesn't convert is usually speaking to the wrong insight. We rebuild creative around verified reader motivations." },
      positioning: { title: "The Reverse-Market Method", explanation: "Positioning is a research problem before it's a creative one. We reverse-engineer demand and competitor gaps to find yours." },
      launch: { title: "Book Launch & Reader Acquisition", explanation: "A launch needs a plan that sequences attention → interest → purchase, and captures readers for the next book." },
    };
    if (areas[challenge]) return areas[challenge];
    if (status === "pre-launch" || status === "launching") {
      return { title: "Book Launch & Reader Acquisition", explanation: "Before and around launch, a structured plan beats scattered promotion, and sets up your reader list for the long term." };
    }
    if (objective === "build-audience") {
      return { title: "Reader Retention Systems", explanation: "Audience growth compounds when you keep readers you've already earned. Email systems turn one-time readers into repeat buyers." };
    }
    return { title: "Book Growth Assessment review", explanation: "The clearest next step is a short conversation so we can look at your specific book and market together." };
  }

  function fieldHtml(f, si) {
    let input = "";
    const req = f.required ? ' <span class="req" aria-hidden="true">*</span>' : "";
    const wrapOpen =
      '<div class="field" data-field-wrap="' + esc(f.name) + '">' +
      '<label>' + esc(f.label) + req + "</label>";

    if (f.type === "select") {
      input =
        '<select class="select" name="' + esc(f.name) + '"' + (f.required ? " required" : "") + ">" +
        f.options.map((o) => '<option value="' + esc(o.value) + '">' + esc(o.label) + "</option>").join("") +
        "</select>";
    } else if (f.type === "radio" || f.type === "checkbox") {
      input =
        '<div class="check-row" role="group">' +
        f.options.map((o) =>
          '<label><input type="' + f.type + '" name="' + esc(f.name) + '" value="' + esc(o.value) + '"' +
          (f.required && f.type === "radio" ? " required" : "") + ">" +
          "<span>" + esc(o.label) + "</span></label>"
        ).join("") +
        "</div>";
    } else if (f.type === "textarea") {
      input =
        '<textarea class="textarea" name="' + esc(f.name) + '" placeholder="' + esc(f.placeholder || "") + '"' +
        (f.required ? " required" : "") + "></textarea>";
    } else {
      input =
        '<input class="input" type="' + esc(f.type) + '" name="' + esc(f.name) + '" placeholder="' +
        esc(f.placeholder || "") + '"' + (f.required ? " required" : "") + ">";
    }

    const hint = f.hint ? '<p class="hint">' + esc(f.hint) + "</p>" : "";
    const err = '<p class="field-error">This field is required.</p>';

    return wrapOpen + input + hint + err + "</div>";
  }

  /* ------------------------------------------------- Form validation (Feature 4) */
  function initForms() {
    $$("form[data-form]").forEach((form) => {
      form.setAttribute("novalidate", "novalidate");
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        let valid = true;
        $$("[required]", form).forEach((el) => {
          const wrap = el.closest(".field");
          const isCheck = el.type === "checkbox" || el.type === "radio";
          const groupEmpty = isCheck
            ? !$$('[name="' + el.name + '"]', form).some((x) => x.checked)
            : !el.value.trim();
          if (groupEmpty || (!isCheck && !el.validity.valid)) {
            valid = false;
            if (wrap) wrap.classList.add("field--invalid");
          } else if (wrap) {
            wrap.classList.remove("field--invalid");
          }
        });
        if (!valid) {
          const first = $(".field--invalid", form);
          if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
        // Success state (integration-ready: hook your endpoint here)
        const success = form.querySelector("[data-form-success]");
        if (success) success.setAttribute("data-visible", "true");
        form.reset();
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      form.addEventListener("input", (e) => {
        const wrap = e.target.closest(".field");
        if (wrap) wrap.classList.remove("field--invalid");
      });
      form.addEventListener("change", (e) => {
        const wrap = e.target.closest(".field");
        if (wrap) wrap.classList.remove("field--invalid");
      });
    });
  }

  /* --------------------------------------------- Conditional form fields */
  function initConditionals() {
    const controlled = $$("[data-depends]");
    if (!controlled.length) return;

    function update() {
      controlled.forEach((el) => {
        const fieldName = el.getAttribute("data-depends");
        const vals = (el.getAttribute("data-depends-value") || "").split(",");
        const fields = $$('[name="' + fieldName + '"]');
        let current = "";
        if (fields.length) {
          const f = fields[0];
          if (f.type === "radio" || f.type === "checkbox") {
            const checked = $('[name="' + fieldName + '"]:checked');
            current = checked ? checked.value : "";
          } else {
            current = f.value || "";
          }
        }
        const show = vals.indexOf(current) !== -1;
        el.hidden = !show;
        $$("[required], input, select, textarea", el).forEach((child) => {
          child.disabled = !show;
        });
      });
    }

    doc.addEventListener("change", update);
    update();
  }

  /* ------------------------------------------- Anti-scam notice banner */
  function renderScamNotice() {
    const notice = cfg.scamNotice || {};
    if (notice.enabled === false) return;

    // Remember dismissal in this browser so returning visitors aren't re-annoyed.
    try {
      if (window.localStorage.getItem("inkwriters-scam-dismissed") === "1") return;
    } catch (e) { /* storage unavailable; still show the notice */ }

    const el = doc.createElement("div");
    el.className = "scam-banner";
    el.setAttribute("role", "status");
    el.innerHTML =
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">' +
        '<path d="M12 3.5 21 20H3L12 3.5z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="17" r="1" fill="currentColor" stroke="none"/>' +
      "</svg>" +
      '<div class="scam-banner__body"><strong>' + esc(notice.heading || "Scam alert") + ":</strong> " +
        esc(notice.text || "") + "</div>" +
      '<button class="scam-banner__close" type="button" aria-label="Dismiss scam notice">&times;</button>';

    doc.body.insertBefore(el, doc.body.firstChild);

    const close = el.querySelector(".scam-banner__close");
    if (close) {
      close.addEventListener("click", function () {
        el.remove();
        try { window.localStorage.setItem("inkwriters-scam-dismissed", "1"); } catch (e) { /* noop */ }
      });
    }
  }

  /* ----------------------------------------------- Hero 3D tilt (desktop) */
  function initHeroTilt() {
    const hero = doc.querySelector(".hero__visual");
    const stage = doc.querySelector(".book-stage");
    if (!hero || !stage) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia && !window.matchMedia("(hover: hover)").matches) return;

    hero.addEventListener("pointermove", function (e) {
      const r = hero.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      stage.style.transform =
        "perspective(1000px) rotateY(" + (x * 8).toFixed(2) + "deg) rotateX(" + (-y * 8).toFixed(2) + "deg)";
    });
    hero.addEventListener("pointerleave", function () {
      stage.style.transform = "perspective(1000px) rotateY(0deg) rotateX(0deg)";
    });
  }

  /* ------------------------------------------------------- Testimonials */
  function renderTestimonials() {
    const mount = $("[data-ink-testimonials]");
    if (!mount) return;
    const items = cfg.testimonials || [];
    if (!items.length) return;
    mount.innerHTML = items
      .map(function (t) {
        return (
          '<figure class="testimonial">' +
          '<blockquote class="testimonial__quote">' + esc(t.quote) + "</blockquote>" +
          '<figcaption class="testimonial__meta">' +
          '<span class="testimonial__name">' + esc(t.name) + "</span>" +
          '<span class="testimonial__role">' + esc(t.role) + "</span>" +
          "</figcaption>" +
          "</figure>"
        );
      })
      .join("");
  }

  /* ---------------------------------------------------------------- Init */
  function init() {
    renderScamNotice();
    initHeroTilt();
    renderHeader();
    renderFooter();
    renderTestimonials();
    initReveal();
    initFAQ();
    initJourney();
    initReversePreview();
    initAssessment();
    initForms();
    initConditionals();
  }

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
