/* =========================================================
   Aurevia Consultancy Services — Interactions
   ========================================================= */
(function () {
  "use strict";

  /* ---- Always open at the top on load/refresh (prevents reveal animations
          from being caught mid-flight when the browser restores scroll) ---- */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("beforeunload", function () { window.scrollTo(0, 0); });

  /* ---- Sticky nav shadow on scroll ---- */
  var nav = document.getElementById("nav");
  var onScroll = function () {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Mobile menu ---- */
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    // close on link click (mobile)
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---- Scroll reveal ---- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if (revealEls.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          // small stagger for siblings in the same grid
          var delay = el.classList.contains("card") ? (Array.prototype.indexOf.call(el.parentNode.children, el) % 3) * 90 : 0;
          setTimeout(function () { el.classList.add("is-visible"); }, delay);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    var revealStarted = false;
    function startReveal() {
      if (revealStarted) return;
      revealStarted = true;
      var vh = window.innerHeight || document.documentElement.clientHeight;
      revealEls.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) {
          // already in view on load/refresh -> show instantly, no fade-in flash
          el.style.transition = "none";
          el.classList.add("is-visible");
        } else {
          io.observe(el); // below the fold -> animate on scroll
        }
      });
      // restore transitions on the next frame so scroll-in animation still works
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          revealEls.forEach(function (el) { el.style.transition = ""; });
        });
      });
    }

    // run only after the browser has restored scroll position (which happens after load)
    requestAnimationFrame(function () { requestAnimationFrame(startReveal); });
    window.addEventListener("load", startReveal);
    // safety net: never leave anything hidden
    setTimeout(function () {
      revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    }, 1600);
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---- Back to top ---- */
  var top = document.getElementById("backToTop");
  if (top) {
    top.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---- Carousel ---- */
  document.querySelectorAll("[data-carousel]").forEach(function (root) {
    var track = root.querySelector(".carousel__track");
    var slides = root.querySelectorAll(".slide");
    var prev = root.querySelector("[data-carousel-prev]");
    var next = root.querySelector("[data-carousel-next]");
    var i = 0;
    var go = function (n) {
      i = (n + slides.length) % slides.length;
      track.style.transform = "translateX(" + (-i * 100) + "%)";
    };
    if (prev) prev.addEventListener("click", function () { go(i - 1); });
    if (next) next.addEventListener("click", function () { go(i + 1); });
    go(0);
  });

  /* ---- 3 Core Stages: sequential reveal on scroll into view ---- */
  document.querySelectorAll("[data-stages]").forEach(function (el) {
    if (!("IntersectionObserver" in window)) { el.classList.add("is-playing"); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-playing"); io.unobserve(e.target); }
      });
    }, { threshold: 0.3 });
    io.observe(el);
  });

  /* ---- FAQ accordion ---- */
  document.querySelectorAll(".faq__q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq__item");
      var panel = item.querySelector(".faq__a");
      var open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      panel.style.maxHeight = open ? panel.scrollHeight + "px" : null;
    });
  });

  /* ---- Let's Talk popup (modal) ---- */
  var modal = document.getElementById("letsTalk");
  if (modal) {
    var openModal = function (e) {
      if (e) e.preventDefault();
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("modal-open");
      var first = modal.querySelector("input, select, textarea");
      if (first) setTimeout(function () { first.focus(); }, 120);
    };
    var closeModal = function () {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("modal-open");
    };
    document.querySelectorAll("[data-popup-open]").forEach(function (o) { o.addEventListener("click", openModal); });
    modal.querySelectorAll("[data-popup-close]").forEach(function (c) { c.addEventListener("click", closeModal); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal(); });

    var form = document.getElementById("letsTalkForm");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!form.checkValidity()) { form.reportValidity(); return; }
        var d = new FormData(form);
        var subject = encodeURIComponent("Enquiry: " + (d.get("interest") || "General"));
        var body = encodeURIComponent(
          "Name: " + (d.get("name") || "") +
          "\nEmail: " + (d.get("email") || "") +
          "\nArea of interest: " + (d.get("interest") || "") +
          "\n\nRequirement details:\n" + (d.get("details") || "")
        );
        var note = document.getElementById("letsTalkNote");
        window.location.href = "mailto:info@aureviacs.com?subject=" + subject + "&body=" + body;
        if (note) { note.hidden = false; note.textContent = "Opening your email app to send to info@aureviacs.com…"; }
      });
    }
  }

  /* ---- Implementation framework: sequential step animation ---- */
  var fwFlow = document.querySelector(".fw-flow");
  if (fwFlow && "IntersectionObserver" in window) {
    fwFlow.classList.add("fw-ready");
    var fwObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("fw-in"); fwObs.unobserve(e.target); }
      });
    }, { threshold: 0.25 });
    fwObs.observe(fwFlow);
  }

  /* ---- Contact page form (standalone, no modal) ---- */
  var contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!contactForm.checkValidity()) { contactForm.reportValidity(); return; }
      var d = new FormData(contactForm);
      var subject = encodeURIComponent("Enquiry: " + (d.get("interest") || "General"));
      var body = encodeURIComponent(
        "Name: " + (d.get("name") || "") +
        "\nEmail: " + (d.get("email") || "") +
        "\nArea of interest: " + (d.get("interest") || "") +
        "\n\nRequirement details:\n" + (d.get("details") || "")
      );
      var note = document.getElementById("contactNote");
      window.location.href = "mailto:info@aureviacs.com?subject=" + subject + "&body=" + body;
      if (note) { note.hidden = false; note.textContent = "Opening your email app to send to info@aureviacs.com…"; }
    });
  }

  /* ---- Focus cards: touch devices reveal the #20586C panel on tap
          (desktop/pointer devices use the CSS :hover rule instead) ---- */
  var focusCards = Array.prototype.slice.call(document.querySelectorAll(".focus .card"));
  var isTouch = !(window.matchMedia && window.matchMedia("(hover: hover)").matches);
  if (focusCards.length && isTouch) {
    focusCards.forEach(function (card) {
      card.setAttribute("aria-expanded", "false");
      card.addEventListener("click", function (e) {
        if (!card.classList.contains("is-open")) {
          e.preventDefault(); // first click reveals the panel instead of navigating
          focusCards.forEach(function (c) {
            if (c !== card) { c.classList.remove("is-open"); c.setAttribute("aria-expanded", "false"); }
          });
          card.classList.add("is-open");
          card.setAttribute("aria-expanded", "true");
        }
        // if already open, let the click follow the link to the service page
      });
    });
    // clicking anywhere outside the cards closes the open panel
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".focus .card")) {
        focusCards.forEach(function (c) { c.classList.remove("is-open"); c.setAttribute("aria-expanded", "false"); });
      }
    });
  }

  /* ---- Hero title: colour by visual line
          line 1 = #ffffff, line 2 = #b7f3e6, line 3 = #ffffff, ... ---- */
  (function heroLineColours() {
    var titles = document.querySelectorAll(".hero__title, .shero__title");
    if (!titles.length) return;
    var WHITE = "#ffffff", MINT = "#b7f3e6";
    titles.forEach(function (el) {
      if (!el.hasAttribute("data-title-raw")) {
        el.setAttribute("data-title-raw", el.innerHTML);
      }
    });
    function colour(el) {
      var raw = el.getAttribute("data-title-raw");
      if (raw == null) return;
      // Keep hard <br> breaks; strip any other tags to plain text per segment.
      var segs = raw.split(/<br\s*\/?>/i).map(function (s) {
        var tmp = document.createElement("div");
        tmp.innerHTML = s;
        return (tmp.textContent || "").replace(/\s+/g, " ").trim();
      });
      el.textContent = "";
      var spans = [];
      segs.forEach(function (seg, si) {
        var words = seg ? seg.split(" ") : [];
        words.forEach(function (w, i) {
          var s = document.createElement("span");
          s.textContent = w;
          el.appendChild(s);
          spans.push(s);
          if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
        });
        if (si < segs.length - 1) el.appendChild(document.createElement("br"));
      });
      var top = null, line = 0;
      spans.forEach(function (s) {
        var ot = s.offsetTop;
        if (top === null || Math.abs(ot - top) > 4) { top = ot; line++; }
        s.style.color = (line % 2 === 1) ? WHITE : MINT;
      });
    }
    function run() { titles.forEach(colour); }
    run();
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(run); }
    window.addEventListener("load", run);
    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(run, 150); });
  })();

  /* ---- Mark the current page's nav link as active (aria-current="page").
          Works with clean URLs (/pages/bpc) and .html URLs alike. ---- */
  (function navActive() {
    var links = document.querySelectorAll(".nav__links > a:not(.btn)");
    if (!links.length) return;
    function norm(s) {
      s = (s || "").split("?")[0].split("#")[0].split("/").pop().toLowerCase();
      s = s.replace(/\.html$/, "");
      return (s === "" || s === "index") ? "index" : s;
    }
    var path = norm(location.pathname);
    var expertise = ["our-expertise", "bpc", "sac", "group-reporting", "datasphere", "sap-bw", "sap-papm"];
    links.forEach(function (a) {
      a.removeAttribute("aria-current");
      var href = norm(a.getAttribute("href"));
      var match = (href === path) || (href === "our-expertise" && expertise.indexOf(path) >= 0);
      if (match) a.setAttribute("aria-current", "page");
    });
  })();

  /* ---- Footer email/phone: always fire mailto:/tel: directly, never scroll.
          Guards against any stale markup or handler causing a jump to top. ---- */
  (function footerContactLinks() {
    var links = document.querySelectorAll(".footer__social a, .footer__contact a");
    links.forEach(function (a) {
      var href = a.getAttribute("href") || "";
      if (href.indexOf("mailto:") === 0 || href.indexOf("tel:") === 0) {
        a.addEventListener("click", function (e) {
          e.preventDefault();
          window.location.href = href;
        });
      }
    });
  })();
})();
