/* ==========================================================================
   Inkwriters — Author Tools Storefront logic
   --------------------------------------------------------------------------
   Renders the product catalog, category filters, search, sort, the guided
   recommendation quiz, and product detail pages from js/products.js.
   ========================================================================== */

(function () {
  "use strict";

  var products = window.INKWRITERS_PRODUCTS || [];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function money(n) {
    return "$" + Number(n).toLocaleString("en-US");
  }

  function byId(id) {
    for (var i = 0; i < products.length; i++) if (products[i].id === id) return products[i];
    return null;
  }

  function productCard(p) {
    var formats = p.formats ? p.formats.slice(0, 2).join(" · ") : "";
    var comingSoon = p.status !== "published"
      ? '<span class="product-card__status">Coming Soon</span>'
      : "";
    return (
      '<a class="product-card" href="author-resources/' + esc(p.slug) + '.html" data-category="' + esc(p.categoryShort) + '" data-price="' + p.price + '" data-name="' + esc(p.name.toLowerCase()) + '">' +
        '<div class="product-card__visual"><span class="product-card__format">' + esc(p.categoryShort) + "</span></div>" +
        '<div class="product-card__body">' +
          '<span class="product-card__category">' + esc(p.category) + "</span>" +
          "<h3>" + esc(p.name) + "</h3>" +
          "<p>" + esc(p.short) + "</p>" +
          '<div class="product-card__meta"><span class="product-card__price">' + money(p.price) + " USD</span><span>" + esc(formats) + "</span></div>" +
          '<span class="product-card__cta">View Details <span class="arrow">→</span></span>' +
          comingSoon +
        "</div>" +
      "</a>"
    );
  }

  function renderCatalog(filter) {
    var mount = $("[data-store-catalog]");
    if (!mount) return;
    filter = filter || {};
    var list = products.slice();

    if (filter.category && filter.category !== "all") {
      list = list.filter(function (p) { return p.categoryShort === filter.category; });
    }
    if (filter.format && filter.format !== "all") {
      list = list.filter(function (p) { return p.formats.indexOf(filter.format) !== -1; });
    }
    if (filter.q) {
      var q = filter.q.toLowerCase();
      list = list.filter(function (p) {
        return (p.name + " " + p.category + " " + p.short + " " + p.headline).toLowerCase().indexOf(q) !== -1;
      });
    }
    if (filter.sort === "price-asc") list.sort(function (a, b) { return a.price - b.price; });
    else if (filter.sort === "price-desc") list.sort(function (a, b) { return b.price - a.price; });
    else if (filter.sort === "featured") list.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
    // default: keep defined order

    mount.innerHTML = list.length
      ? list.map(productCard).join("")
      : '<p class="muted" style="grid-column: 1 / -1; text-align:center;">No resources match your filters. Try clearing the search or category.</p>';
  }

  function initStorefront() {
    var catalog = $("[data-store-catalog]");
    if (!catalog) return;

    var state = { category: "all", format: "all", q: "", sort: "featured" };

    // Category nav
    $$("[data-cat]", document).forEach(function (btn) {
      btn.addEventListener("click", function () {
        $$("[data-cat]", document).forEach(function (b) { b.setAttribute("aria-current", "false"); });
        btn.setAttribute("aria-current", "true");
        state.category = btn.getAttribute("data-cat");
        renderCatalog(state);
      });
    });

    // Search
    var search = $("[data-store-search]");
    if (search) {
      search.addEventListener("input", function () {
        state.q = search.value;
        renderCatalog(state);
      });
    }

    // Sort
    var sort = $("[data-store-sort]");
    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        renderCatalog(state);
      });
    }

    // Format filter
    var format = $("[data-store-format]");
    if (format) {
      format.addEventListener("change", function () {
        state.format = format.value;
        renderCatalog(state);
      });
    }

    renderCatalog(state);
  }

  /* ------------------------------------------------- Recommendation quiz */
  var RECOMMEND_MAP = {
    keywords: "authorkeyword-intelligence-kit",
    listing: "booklisting-conversion-toolkit",
    aplus: "a-plus-author-content-studio",
    competitive: "bookmarket-reverse-engineering-lab",
    promo: "authorpromo-creative-vault",
    audience: "readerreach-audience-navigator",
    launch: "booklaunch-campaign-command-kit",
    broader: "author-growth-suite",
  };

  function initQuiz() {
    var quiz = $("[data-quiz]");
    if (!quiz) return;
    var result = $("[data-quiz-result]");
    var recs = $("[data-quiz-recs]");

    quiz.addEventListener("submit", function (e) {
      e.preventDefault();
      var challenge = ($("[name='quiz-challenge']:checked") || {}).value;
      var primaryId = RECOMMEND_MAP[challenge] || null;
      var primary = byId(primaryId);

      // Secondary recommendation: a related product that isn't the primary.
      var secondary = null;
      if (primary) {
        for (var i = 0; i < primary.related.length; i++) {
          var r = byId(primary.related[i]);
          if (r && r.id !== primary.id) { secondary = r; break; }
        }
      }

      if (!primary) {
        recs.innerHTML = '<p class="muted">Please answer the challenge question so we can match the right resource.</p>';
        return;
      }

      var why = "Based on your answers, " + primary.name + " fits because it directly addresses your current challenge and gives you a structured way to work through it yourself.";
      var html =
        '<div class="quiz-reco quiz-reco--primary">' +
          '<span class="product-card__category">Recommended for you</span>' +
          "<h4>" + esc(primary.name) + " · " + money(primary.price) + " USD</h4>" +
          "<p>" + esc(primary.headline) + "</p>" +
          '<p class="small muted">' + why + "</p>" +
          '<a class="btn btn--primary" href="author-resources/' + esc(primary.slug) + '.html">View details</a>' +
        "</div>";
      if (secondary) {
        html +=
          '<div class="quiz-reco">' +
            '<span class="product-card__category">Also consider</span>' +
            "<h4>" + esc(secondary.name) + " · " + money(secondary.price) + " USD</h4>" +
            '<a class="link-arrow" href="author-resources/' + esc(secondary.slug) + '.html">View details <span>→</span></a>' +
          "</div>";
      }

      recs.innerHTML = html;
      result.setAttribute("data-visible", "true");
      result.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  /* ------------------------------------------------- Product detail page */
  function renderProductDetail() {
    var mount = $("[data-product-detail]");
    if (!mount) return;
    var id = mount.getAttribute("data-product-detail");
    var p = byId(id);
    if (!p) return;

    var contents = (p.contents || []).map(function (c, i) {
      return '<li><span class="pd-num">' + String(i + 1).padStart(2, "0") + "</span><span>" + esc(c) + "</span></li>";
    }).join("");

    var formats = (p.formats || []).map(function (f) { return '<span class="tag">' + esc(f) + "</span>"; }).join("");

    var faq = (p.faq || []).map(function (f) {
      return (
        '<div class="faq-item" data-open="false">' +
          '<button class="faq-item__q" aria-expanded="false">' + esc(f.q) + '<span class="faq-icon"></span></button>' +
          '<div class="faq-item__a"><div class="faq-item__a-inner">' + esc(f.a) + "</div></div>" +
        "</div>"
      );
    }).join("");

    var related = (p.related || []).map(function (rid) {
      var r = byId(rid);
      if (!r) return "";
      return '<a class="related-card" href="' + esc(r.slug) + '.html"><span>' + esc(r.name) + "</span><span class=\"muted\">" + money(r.price) + " USD</span></a>";
    }).join("");

    var purchaseSubject = "Purchase Request: " + p.name;
    var ctaBlock =
      '<div class="pd-cta pd-cta--email">' +
        '<div><span class="pd-cta__price">' + money(p.price) + ' USD</span>' +
        '<p class="muted" style="margin:0;">To purchase, email us with the product name. We\'ll reply with secure payment instructions.</p></div>' +
        '<a class="btn btn--gold btn--lg" href="mailto:info@inkwriters.co?subject=' + encodeURIComponent(purchaseSubject) + '">Purchase via Email</a>' +
      '</div>' +
      '<p class="small muted" style="margin-top:0.85rem;"><strong>Payment protection:</strong> we only process purchases through <a href="mailto:info@inkwriters.co">info@inkwriters.co</a>. We will never ask you to pay through any other email address or account.</p>';

    mount.innerHTML =
      '<div class="pd-hero">' +
        '<div class="pd-hero__copy">' +
          '<span class="eyebrow">' + esc(p.category) + "</span>" +
          '<h1 style="font-size: var(--fs-h2);">' + esc(p.headline) + "</h1>" +
          '<p class="lead" style="color: var(--slate-600);">' + esc(p.short) + "</p>" +
          ctaBlock +
        "</div>" +
        '<div class="pd-hero__meta">' +
          '<div class="pd-fact"><span class="pd-fact__label">Price</span><span class="pd-fact__value">' + money(p.price) + ' USD</span></div>' +
          '<div class="pd-fact"><span class="pd-fact__label">Formats</span><div class="tag-list mt-1">' + formats + '</div></div>' +
          '<div class="pd-fact"><span class="pd-fact__label">Delivery</span><span class="pd-fact__value">Instant digital download</span></div>' +
        "</div>" +
      "</div>" +

      '<div class="pd-section"><h2>What it is</h2><p>' + esc(p.whatItIs) + "</p></div>" +
      '<div class="pd-section"><h2>What it contains</h2><ul class="pd-contents">' + contents + "</ul></div>" +
      '<div class="pd-section"><h2>How it works</h2><p>' + esc(p.howItWorks) + "</p></div>" +
      '<div class="pd-grid">' +
        '<div class="pd-section"><h2>What you receive</h2><p>' + esc(p.whatYouReceive) + "</p></div>" +
        '<div class="pd-section"><h2>Who it&rsquo;s for</h2><p>' + esc(p.whoFor) + "</p></div>" +
      "</div>" +
      '<div class="pd-section"><h2>Technical requirements</h2><p>' + esc(p.techRequirements) + "</p></div>" +
      '<div class="pd-section pd-section--warn"><h2>What it does not include</h2><p>' + esc(p.notIncluded) + "</p></div>" +
      '<div class="pd-grid">' +
        '<div class="pd-section"><h2>License &amp; delivery</h2><p>' + esc(p.license) + "</p><p>" + esc(p.delivery) + "</p></div>" +
        '<div class="pd-section"><h2>Refunds &amp; support</h2><p>' + esc(p.refund) + ' See the <a href="../refund-policy.html">refund policy</a> for details.</p></div>' +
      "</div>" +
      '<div class="pd-section"><h2>Frequently asked questions</h2><div data-faq>' + faq + "</div></div>" +
      '<div class="pd-section"><h2>Related resources</h2><div class="related-grid">' + related + "</div></div>";
  }

  function init() {
    initStorefront();
    initQuiz();
    renderProductDetail();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
