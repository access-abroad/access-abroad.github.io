/* ==========================================================================
   Access Abroad — site behaviour
   No dependencies, no build step for this file. Works on GitHub Pages.
   ========================================================================== */

/* --------------------------------------------------------------------------
   CONFIG — the only place you need to edit after deploying.
   Contact numbers and email live in templates/footer.html.
   -------------------------------------------------------------------------- */
window.AA_CONFIG = {
  // Free Formspree form endpoint, e.g. "https://formspree.io/f/abcdwxyz".
  // Leave "" to fall back to a pre-filled email draft (works with zero setup).
  formEndpoint: "",
  whatsapp: "8618621870767",     // digits only, country code first
  // Replace these with your real profile URLs. They are shown as icons in the footer.
  facebook: "https://www.facebook.com/accessabroad11",
  instagram: "https://www.instagram.com/accessabroad11",
  tiktok: "https://www.tiktok.com/@accessabroad11",
  linkedin: "https://www.linkedin.com/company/accessabroad11",
  reddit: "https://www.reddit.com/user/accessabroad11",
  youtube: "https://www.youtube.com/@accessabroad11",
  x: "https://x.com/accessabroad11"
};

(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ------------------------------------------------------------------
     1. Header shadow
     ------------------------------------------------------------------ */
  const header = $(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("is-stuck", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ------------------------------------------------------------------
     2. Mobile menu
     ------------------------------------------------------------------ */
  const toggle = $(".nav__toggle");
  const links = $(".nav__links");

  function closeNav() {
    if (!links || !toggle) return;
    links.classList.remove("is-open");
    $$(".has-drop").forEach((d) => d.classList.remove("is-open"));
    $$(".nav__drop-toggle").forEach((b) => b.setAttribute("aria-expanded", "false"));
    toggle.setAttribute("aria-expanded", "false");
    document.body.style.removeProperty("overflow");
  }

  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeNav();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 1100) closeNav();
    });
  }

  /* ------------------------------------------------------------------
     3. Dropdown menus
     ------------------------------------------------------------------ */
  $$(".has-drop").forEach((drop) => {
    const btn = $(".nav__drop-toggle", drop);
    if (!btn) return;
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const open = drop.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
      $$(".has-drop").forEach((other) => {
        if (other !== drop) {
          other.classList.remove("is-open");
          const b = $(".nav__drop-toggle", other);
          if (b) b.setAttribute("aria-expanded", "false");
        }
      });
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".has-drop")) {
      $$(".has-drop").forEach((d) => d.classList.remove("is-open"));
      $$(".nav__drop-toggle").forEach((b) => b.setAttribute("aria-expanded", "false"));
    }
  });

  // close the mobile menu after tapping a link
  if (links) {
    links.addEventListener("click", (e) => {
      if (e.target.closest("a") && window.innerWidth <= 1100) closeNav();
    });
  }

  /* ------------------------------------------------------------------
     4. Scroll reveal
     ------------------------------------------------------------------ */
  const revealEls = $$("[data-reveal]");
  if (revealEls.length) {
    if (!("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -60px 0px", threshold: 0.08 });
      revealEls.forEach((el, i) => {
        el.style.transitionDelay = Math.min(i % 6, 5) * 50 + "ms";
        io.observe(el);
      });
    }
  }

  /* ------------------------------------------------------------------
     5. FAQ accordion
     ------------------------------------------------------------------ */
  $$(".faq__q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      btn.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.style.maxHeight = expanded ? "0px" : panel.scrollHeight + "px";
    });
  });

  /* ------------------------------------------------------------------
     6. Filter the country lists (universities, scholarships)
     Chips are AND across different fields, OR within the same field.
     ------------------------------------------------------------------ */
  function initFilters(root) {
    const chips = $$(".chip", root);
    const search = $("[data-list-search]", root);
    const cards = $$(".row-card", root);
    const groups = $$(".country-group", root);
    const empty = $("[data-filter-empty]", root);
    const count = $("[data-filter-count]", root);
    if (!cards.length) return;

    function apply() {
      const q = (search && search.value ? search.value : "").toLowerCase().trim();
      const active = chips.filter((c) => c.getAttribute("aria-pressed") === "true");
      const wanted = {};
      active.forEach((c) => {
        (wanted[c.dataset.filter] = wanted[c.dataset.filter] || []).push(c.dataset.value.toLowerCase());
      });

      let shown = 0;
      cards.forEach((card) => {
        let ok = true;
        if (q && !card.textContent.toLowerCase().includes(q)) ok = false;
        for (const key of Object.keys(wanted)) {
          const value = (card.dataset[key] || "").toLowerCase();
          if (!wanted[key].some((v) => value.includes(v))) ok = false;
        }
        card.hidden = !ok;
        if (ok) shown++;
      });

      groups.forEach((g) => {
        const any = Array.from(g.querySelectorAll(".row-card")).some((c) => !c.hidden);
        g.hidden = !any;
      });

      if (empty) empty.classList.toggle("is-visible", shown === 0);
      if (count) count.textContent = shown + (shown === 1 ? " result" : " results");
    }

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        if (chip.hasAttribute("data-reset")) {
          chips.forEach((c) => c.setAttribute("aria-pressed", "false"));
        } else {
          chip.setAttribute("aria-pressed", chip.getAttribute("aria-pressed") === "true" ? "false" : "true");
        }
        apply();
      });
    });
    if (search) search.addEventListener("input", apply);
    apply();
  }

  $$("[data-filters]").forEach(initFilters);

  /* ------------------------------------------------------------------
     7. Inquiry form
     ------------------------------------------------------------------ */
  const form = $("[data-inquiry-form]");
  if (form) {
    const status = $(".form-status", form);

    const showStatus = (msg, isError) => {
      if (!status) return;
      status.textContent = msg;
      status.classList.add("is-visible");
      status.classList.toggle("is-error", !!isError);
    };

    const validate = () => {
      let ok = true;
      $$("[required]", form).forEach((field) => {
        const wrap = field.closest(".field") || field.closest(".checkbox");
        const valid = field.type === "checkbox" ? field.checked : String(field.value || "").trim().length > 0;
        if (wrap) wrap.classList.toggle("field--error", !valid);
        if (!valid && ok) { ok = false; field.focus(); }
      });
      const email = $('input[type="email"]', form);
      if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value)) {
        const wrap = email.closest(".field");
        if (wrap) wrap.classList.add("field--error");
        ok = false;
      }
      return ok;
    };

    form.addEventListener("input", (e) => {
      const wrap = e.target.closest(".field") || e.target.closest(".checkbox");
      if (wrap) wrap.classList.remove("field--error");
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!validate()) {
        showStatus("Please fill in the highlighted fields.", true);
        return;
      }
      const btn = $('button[type="submit"]', form);
      const original = btn ? btn.textContent : "";
      if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }

      const data = Object.fromEntries(new FormData(form).entries());

      try {
        if (window.AA_CONFIG.formEndpoint) {
          const res = await fetch(window.AA_CONFIG.formEndpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(data)
          });
          if (!res.ok) throw new Error("bad response");
          form.reset();
          showStatus("Thank you. Your request is in, and we reply within three working days.");
        } else {
          throw new Error("no-endpoint");
        }
      } catch (err) {
        const lines = Object.entries(data)
          .map(([k, v]) => k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()) + ": " + v)
          .join("\n");
        const subject = encodeURIComponent("Study abroad enquiry — " + (data.fullName || "new student"));
        window.location.href = "mailto:accessabroad11@gmail.com?subject=" + subject + "&body=" + encodeURIComponent(lines);
        showStatus("Your email app should open with the details filled in. If nothing opened, message us on WhatsApp instead.", false);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = original; }
      }
    });
  }


  /* ------------------------------------------------------------------
     7b. Floating "ask anything" widget
     ------------------------------------------------------------------ */
  const ask = $("[data-ask]");
  if (ask) {
    const fab = $(".ask__fab", ask);
    const panel = $(".ask__panel", ask);
    const closeBtn = $(".ask__close", ask);

    const setOpen = (open) => {
      panel.hidden = !open;
      fab.setAttribute("aria-expanded", String(open));
    };

    fab.addEventListener("click", () => setOpen(panel.hidden));
    if (closeBtn) closeBtn.addEventListener("click", () => { setOpen(false); fab.focus(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !panel.hidden) { setOpen(false); fab.focus(); }
    });
    document.addEventListener("click", (e) => {
      if (!panel.hidden && !e.target.closest("[data-ask]")) setOpen(false);
    });

    const wechat = $("[data-wechat]", ask);
    if (wechat) {
      wechat.addEventListener("click", async () => {
        const id = "Eduhelpltd";
        try {
          await navigator.clipboard.writeText(id);
          wechat.textContent = "Copied: " + id;
          setTimeout(() => (wechat.textContent = "WeChat: copy " + id), 2000);
        } catch (err) {
          wechat.textContent = "WeChat ID: " + id;
        }
      });
    }
  }

  /* ------------------------------------------------------------------
     8. Small niceties
     ------------------------------------------------------------------ */
  const year = $("[data-year]");
  if (year) year.textContent = new Date().getFullYear();

  $$("[data-wa]").forEach((a) => (a.href = "https://wa.me/" + window.AA_CONFIG.whatsapp));
  const socials = { fb: "facebook", ig: "instagram", tt: "tiktok", li: "linkedin", rd: "reddit", yt: "youtube", x: "x" };
  Object.entries(socials).forEach(([key, cfg]) => {
    const url = window.AA_CONFIG[cfg];
    if (!url || !/^https?:/.test(url)) return;
    $$("[data-" + key + "]").forEach((a) => {
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
    });
  });
})();
