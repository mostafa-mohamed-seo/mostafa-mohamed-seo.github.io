/* Premium motion layer — Mostafa Mohamed
   Libraries (downloaded locally in assets/vendor/, no CDN dependency):
   - GSAP 3.15.0 + ScrollTrigger 3.15.0 (gsap.com standard license,
     header preserved in each vendor file)
   - Lucide icons 1.95.0, selected SVGs only (ISC, see vendor/lucide/LICENSE)
   Fallback: content is visible without JS; if GSAP fails to load, a
   small IntersectionObserver reveal is used; if that is unavailable,
   everything simply stays visible. prefers-reduced-motion is respected.
   No tracking and no layout-affecting animation (transform/opacity only). */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var script = document.currentScript;
  var base = script && script.src ? script.src.replace(/premium\.js(?:\?.*)?$/, "") : "assets/";

  /* --- Lucide icons: replace the number only after the SVG loads --- */
  document.querySelectorAll("[data-lucide-icon]").forEach(function (el) {
    var name = el.getAttribute("data-lucide-icon");
    if (!name || !window.fetch) return;
    fetch(base + "vendor/lucide/" + name + ".svg")
      .then(function (r) { return r.ok ? r.text() : Promise.reject(new Error(r.status)); })
      .then(function (svg) {
        if (svg.indexOf("<svg") === -1) return;
        el.innerHTML = svg;
        var node = el.querySelector("svg");
        if (node) {
          node.setAttribute("aria-hidden", "true");
          node.setAttribute("focusable", "false");
          node.removeAttribute("width");
          node.removeAttribute("height");
        }
      })
      .catch(function () { /* keep the visible number as fallback */ });
  });

  /* --- Scroll progress bar --- */
  var bar = document.createElement("div");
  bar.className = "lux-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  function progress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? Math.min(window.scrollY / max, 1) * 100 : 0) + "%";
  }
  progress();
  window.addEventListener("scroll", progress, { passive: true });
  window.addEventListener("resize", progress);

  if (reduce) return;

  var revealTargets = document.querySelectorAll(
    ".lux-service .wrap, .card, .facts li, .steps li, .job, .quote, .contact, .head"
  );

  /* --- GSAP + ScrollTrigger (local vendor copies) --- */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    /* Hero entrance: text rises, portrait settles — transform/opacity only */
    var heroBits = document.querySelectorAll(
      ".hero-grid > div:first-child > *, .service-hero-grid > div:first-child > *"
    );
    if (heroBits.length) {
      gsap.from(heroBits, {
        y: 28, opacity: 0, duration: 0.85, ease: "power3.out",
        stagger: 0.09, clearProps: "transform,opacity"
      });
    }
    var portrait = document.querySelector(".portrait, .service-portrait");
    if (portrait) {
      gsap.from(portrait, {
        y: 36, opacity: 0, scale: 0.97, duration: 1, ease: "power3.out",
        delay: 0.15, clearProps: "opacity,scale"
      });
      /* Gentle parallax while scrolling past the hero */
      gsap.to(portrait, {
        y: -18, ease: "none",
        scrollTrigger: { trigger: portrait, start: "top 70%", end: "bottom top", scrub: 0.6 }
      });
    }

    /* Section / card reveals, batched with a soft stagger */
    gsap.set(revealTargets, { willChange: "transform,opacity" });
    ScrollTrigger.batch(revealTargets, {
      start: "top 88%",
      once: true,
      onEnter: function (batch) {
        gsap.fromTo(batch,
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.08,
            clearProps: "transform,opacity,willChange" });
      }
    });
    /* Anything already in view on load should not stay hidden */
    ScrollTrigger.refresh();

    /* Subtle pointer tilt on cards (fine pointers only) */
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      document.querySelectorAll(".card").forEach(function (card) {
        card.addEventListener("pointermove", function (e) {
          var r = card.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width - 0.5;
          var y = (e.clientY - r.top) / r.height - 0.5;
          gsap.to(card, { rotationY: x * 5, rotationX: y * -5, transformPerspective: 900,
            duration: 0.45, ease: "power2.out" });
        });
        card.addEventListener("pointerleave", function () {
          gsap.to(card, { rotationY: 0, rotationX: 0, duration: 0.6, ease: "power3.out",
            clearProps: "transform" });
        });
      });
    }
    return;
  }

  /* --- Fallback reveal if GSAP did not load --- */
  if (!("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
  revealTargets.forEach(function (el, i) {
    /* Skip elements already visible so nothing flashes hidden */
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add("lux-reveal");
    el.style.transitionDelay = Math.min(i % 3, 2) * 80 + "ms";
    io.observe(el);
  });
})();

/* Premium v10 pointer light — approved direction 1. Transform/opacity
   and CSS variables only; disabled for reduced motion and coarse pointers. */
(function () {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.querySelectorAll(".hero, .service-hero, .card").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
      el.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
    }, { passive: true });
  });
})();
