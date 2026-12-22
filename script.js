document.addEventListener("DOMContentLoaded", () => {
  // Metrics Counter Animation
  const animateCounters = () => {
    const counters = document.querySelectorAll(".cm-metric-number");
    const speed = 200;

    counters.forEach((counter) => {
      const target = parseInt(counter.innerText.replace(/\D/g, ""));
      const updateCount = () => {
        const count = parseInt(counter.innerText.replace(/\D/g, "") || "0");
        const inc = target / speed;

        if (count < target) {
          counter.innerText = (counter.innerText.includes("+") ? "+" : "") + Math.ceil(count + inc) + (counter.innerText.includes("°") ? "°" : "");
          setTimeout(updateCount, 1);
        } else {
          counter.innerText = (counter.innerText.includes("+") ? "+" : "") + target + (counter.innerText.includes("°") ? "°" : "");
        }
      };
      updateCount();
    });
  };

  // Intersection Observer for Counters
  const metricsSection = document.querySelector(".cm-hero-metrics");
  if (metricsSection) {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        animateCounters();
        observer.unobserve(entries[0].target);
      }
    }, { threshold: 0.5 });
    observer.observe(metricsSection);
  }

  // Preloader Logic
  const preloader = document.getElementById("preloader");
  const preloaderLogo = document.getElementById("preloader-logo");
  const preloaderLogoStage = document.getElementById("preloader-logo-stage");
  const preloaderName = document.getElementById("preloader-name");
  const preloaderTagline = document.getElementById("preloader-tagline");

  // Original sound effects synthesized locally; no external files or downloads.
  // Try audible autoplay without any prompt; browser policy can block first-load audio.
  const introSounds = (() => {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    let context = null;
    let output = null;
    let enabled = false;
    let resumeOnInteraction = null;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ready = () => enabled && context && context.state === "running";

    // Short filtered noise sounds like a shutter click, soft mechanical
    // movement, or a key stroke (rather than an intrusive electronic beep).
    const noise = (delay, length, filterFreq, volume, shape = "bandpass") => {
      if (!ready()) return;
      const start = context.currentTime + delay;
      const samples = Math.ceil(context.sampleRate * (length + .008));
      const buffer = context.createBuffer(1, samples, context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < samples; i++) data[i] = Math.random() * 2 - 1;
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      source.buffer = buffer;
      filter.type = shape;
      filter.frequency.value = filterFreq;
      filter.Q.value = .65;
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(.001, volume), start + .003);
      gain.gain.exponentialRampToValueAtTime(.0001, start + length);
      source.connect(filter).connect(gain).connect(output);
      source.start(start);
      source.stop(start + length + .008);
    };
    const tone = (delay, length, startHz, endHz, volume, shape = "sine") => {
      if (!ready()) return;
      const start = context.currentTime + delay;
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = shape;
      osc.frequency.setValueAtTime(startHz, start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endHz), start + length);
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(.001, volume), start + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, start + length);
      osc.connect(gain).connect(output);
      osc.start(start);
      osc.stop(start + length + .008);
    };
    return {
      start() {
        // Try immediately on page load. Some browsers allow audible autoplay;
        // others suspend Web Audio until a real visitor interaction.
        if (!AudioEngine || reducedMotion.matches) return;
        try {
          context = new AudioEngine();
          output = context.createGain();
          output.gain.value = .43;
          output.connect(context.destination);
          enabled = true;
          // Do not wait for resume() (it can remain pending on mobile).
          context.resume().catch(() => {});
          // No prompt: if visitor happens to tap during the animation,
          // resume normally via that gesture, otherwise continue silently.
          resumeOnInteraction = () => {
            if (context && context.state === "suspended") context.resume().catch(() => {});
          };
          window.addEventListener("pointerdown", resumeOnInteraction, { passive: true });
          window.addEventListener("touchstart", resumeOnInteraction, { passive: true });
          window.addEventListener("keydown", resumeOnInteraction);
        } catch (_) { enabled = false; }
      },
      focus() {
        tone(0, .32, 145, 215, .11, "triangle");
        noise(.02, .25, 620, .18, "lowpass");
      },
      shutter() {
        tone(0, .085, 165, 75, .17);
        noise(0, .075, 1500, .38);
        noise(.075, .046, 2600, .18);
      },
      flash() {
        noise(0, .12, 3500, .23, "highpass");
        tone(0, .11, 520, 980, .035);
      },
      typing(char, index) {
        if (!char || /\s/.test(char)) return;
        // Subtle per-letter taps at the existing typewriter timing.
        noise(0, .024, 1150 + (index % 4) * 160, .12);
        tone(0, .023, 420 + (index % 3) * 45, 315, .017, "triangle");
      },
      transition() {
        noise(0, .48, 1050, .24, "lowpass");
        tone(0, .38, 270, 120, .055);
      },
      stop() {
        enabled = false;
        if (resumeOnInteraction) {
          window.removeEventListener("pointerdown", resumeOnInteraction);
          window.removeEventListener("touchstart", resumeOnInteraction);
          window.removeEventListener("keydown", resumeOnInteraction);
          resumeOnInteraction = null;
        }
        if (context) context.close().catch(() => {});
        context = null;
        output = null;
      }
    };
  })();


  // A camera, not a decorative circle: the original glass and bezel are separate image layers.
  // Only the shutter blades are generated in SVG, perfectly clipped inside the real lens rim.
  const playCoreLensV3 = () => {
    const blades = document.getElementById("cm-lens-shutter-blades");
    const glass = document.querySelector(".cm-lens-glass");
    const glow = document.querySelector(".cm-lens-capture-glow");
    if (!blades || !glass || !glow) return;
    introSounds.focus();
    setTimeout(() => introSounds.shutter(), 380);
    setTimeout(() => introSounds.shutter(), 940);
    setTimeout(() => introSounds.flash(), 1350);
    const NS = "http://www.w3.org/2000/svg";
    const leaves = Array.from({ length: 7 }, (_, i) => {
      const path = document.createElementNS(NS, "path");
      path.setAttribute("fill", ["#081019", "#0d1721", "#111d28", "#0a1420"][i % 4]);
      path.setAttribute("stroke", "#344456");
      path.setAttribute("stroke-width", "1.5");
      path.setAttribute("stroke-linejoin", "round");
      blades.appendChild(path);
      return path;
    });
    const ease = (n) => { const t = Math.max(0, Math.min(1, n)); return t * t * (3 - 2 * t); };
    const pt = (r, angle) => [195 + r * Math.cos(angle), 195 + r * Math.sin(angle)];
    const xy = (p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
    // Exposed to local preview/test harnesses, no external libraries or image sprites required.
    const render = (t) => {
      let amount = 0;
      if (t >= .31 && t < .75) amount = ease((t - .31) / .44);
      else if (t >= .75 && t < .86) amount = 1;
      else if (t >= .86 && t < 1.30) amount = 1 - ease((t - .86) / .44);
      const radius = 140 - amount * 126;
      const twist = amount * .25;
      leaves.forEach((leaf, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 7;
        const b = -Math.PI / 2 + ((i + 1) * Math.PI * 2) / 7;
        const p0 = pt(154, a);
        const p1 = pt(154, b);
        const q0 = pt(radius, a + twist);
        const q1 = pt(radius, b + twist);
        leaf.setAttribute("d", `M ${xy(p0)} L ${xy(p1)} L ${xy(q1)} L ${xy(q0)} Z`);
      });
      blades.style.opacity = amount < .001 ? "0" : "1";
      const focus = Math.sin(Math.PI * ease(Math.min(1, t / .53)));
      glass.style.transform = `rotate(${(2.2 * focus).toFixed(3)}deg) scale(${(1 + .043 * focus).toFixed(4)})`;
      const flash = t >= 1.23 && t <= 1.58 ? Math.pow(Math.sin(Math.PI * (t - 1.23) / .35), 2) : 0;
      glow.style.opacity = (flash * .85).toFixed(3);
    };
    window.__coreLensV3Frame = render;
    let start;
    const frame = (now) => {
      if (start === undefined) start = now;
      const t = Math.min(1.7, (now - start) / 1000);
      render(t);
      if (t < 1.7 && !document.getElementById("preloader")?.classList.contains("is-hidden")) requestAnimationFrame(frame);
      else { render(1.7); delete window.__coreLensV3Frame; }
    };
    requestAnimationFrame(frame);
  };

  const typeWriter = (text, element, speed = 100) => {
    return new Promise((resolve) => {
      let i = 0;
      element.innerHTML = "";
      const timer = setInterval(() => {
        if (i < text.length) {
          element.innerHTML += text.charAt(i);
          introSounds.typing(text.charAt(i), i);
          i++;
        } else {
          clearInterval(timer);
          resolve();
        }
      }, speed);
    });
  };

  const introPlayed = document.documentElement.classList.contains("cm-skip-intro");
  let skipIntro = null;

  const startPreloader = async () => {
    if (!preloader) return;
    if (introPlayed) {
      preloader.classList.add("is-hidden");
      return;
    }
    try { localStorage.setItem("cmIntroSeen", "1"); } catch (_) {}
    const skipped = new Promise((resolve) => { skipIntro = resolve; });
    document.getElementById("preloader-skip")?.addEventListener("click", () => skipIntro());
    await Promise.race([playIntro(), skipped]);
    preloader.classList.add("is-hidden");
    introSounds.stop();
    document.body.style.overflow = "";
  };

  const playIntro = async () => {
    // Prevent scrolling while preloading
    document.body.style.overflow = "hidden";
    introSounds.start();

    // Show Logo
    setTimeout(() => {
      preloaderLogo.classList.add("is-visible");
    }, 300);

    // True layered optical assembly: mechanical 7-leaf SVG shutter, optical focus and exposure flash.
    if (preloaderLogoStage && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTimeout(playCoreLensV3, 660);
    }

    // Type "Core Media"
    await new Promise((r) => setTimeout(r, 1000));
    await typeWriter("Core Media", preloaderName, 80);

    // Type "استوديو تسويق متكامل"
    await new Promise((r) => setTimeout(r, 200));
    await typeWriter("MEDIA & PRODUCTION", preloaderTagline, 55);

    // Wait and then hide preloader
    await new Promise((r) => setTimeout(r, 1000));
    
    // Fly toward the brand logo on the full-screen category guide (not the old home page).
    const headerLogo = document.querySelector(".cm-gateway-logo-img") || document.querySelector(".cm-logo-mark");
    if (headerLogo) {
      const headerRect = headerLogo.getBoundingClientRect();
      const preloaderRect = (preloaderLogoStage || preloaderLogo).getBoundingClientRect();
      
      const deltaX = headerRect.left + headerRect.width / 2 - (preloaderRect.left + preloaderRect.width / 2);
      const deltaY = headerRect.top + headerRect.height / 2 - (preloaderRect.top + preloaderRect.height / 2);
      const scale = headerRect.width / preloaderRect.width;

      preloaderName.style.opacity = "0";
      preloaderTagline.style.opacity = "0";
      preloaderName.style.transition = "opacity 0.3s ease";
      preloaderTagline.style.transition = "opacity 0.3s ease";
      
      const flyingLogo = preloaderLogoStage || preloaderLogo;
      introSounds.transition();
      flyingLogo.style.transition = "transform 0.8s cubic-bezier(0.77, 0, 0.175, 1)";
      flyingLogo.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(${scale})`;
    }

    preloader.style.backgroundColor = "transparent";
    preloader.style.backdropFilter = "blur(0px)";
    preloader.classList.add("is-closing");
    
    await new Promise((r) => setTimeout(r, 800));
  };

  const preloaderPromise = startPreloader();

  // Fade sections in as they are reached. Content stays visible if this never runs.
  const revealObserver = "IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.remove("cm-reveal");
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -40px 0px" })
    : null;
  const revealOnScroll = () => {
    if (!revealObserver) return;
    document.querySelectorAll("[data-aos]:not([data-revealed])").forEach((element) => {
      element.setAttribute("data-revealed", "");
      element.classList.add("cm-reveal");
      revealObserver.observe(element);
    });
  };

  // Scroll Progress Bar & Header Background
  const progressBar = document.querySelector(".cm-scroll-progress");
  const header = document.querySelector(".cm-header");
  if (progressBar || header) {
    window.addEventListener("scroll", () => {
      const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = (winScroll / height) * 100;
      
      if (progressBar) progressBar.style.width = scrolled + "%";
      
      if (header) {
        header.classList.toggle("is-past-intro", winScroll > 320);
        if (winScroll > 50) {
          header.classList.add("scrolled");
        } else {
          header.classList.remove("scrolled");
        }
      }
    });
  }

  // Back to Top Button
  const backToTopBtn = document.querySelector(".cm-back-to-top");
  if (backToTopBtn) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 500) {
        backToTopBtn.classList.add("is-visible");
      } else {
        backToTopBtn.classList.remove("is-visible");
      }
    });

    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  }

  const INTRO_VIDEO_DISMISSED_KEY = "cmIntroVideoDismissedV1";
  let WHATSAPP_E164 = "201043957385";
  // English subtitles are configurable from the Admin Panel; defaults cover old saved categories.
  const DEFAULT_EN_CATEGORY_LABELS = {
    restaurants: "Restaurants",
    cafes: "Cafés",
    medical: "Medical",
    education: "Education",
    other: "Other Projects",
  };
  const DEFAULT_EGYPT_CATEGORIES = [
    { id: "restaurants", label: "مطاعم", enLabel: "Restaurants" },
    { id: "cafes", label: "كافيهات", enLabel: "Cafés" },
    { id: "medical", label: "طبي", enLabel: "Medical" },
    { id: "education", label: "تعليم ومدرسين", enLabel: "Education" },
    { id: "other", label: "مشاريع أخرى", enLabel: "Other Projects" },
  ];
  const DEFAULT_MARKETS = [
    { id: "saudi", label: "القطاع السعودي" },
    { id: "egypt", label: "القطاع المصري" },
  ];
  let EGYPT_CATEGORIES = [...DEFAULT_EGYPT_CATEGORIES];
  let projectCategories = {}; // Saved multi-category memberships keyed by existing project ID.
  let MARKET_LABELS = {
    saudi: "القطاع السعودي",
    egypt: "القطاع المصري",
  };

  // GitHub-backed static CMS snapshot, published by Vercel on every saved commit.
  // This response must be authoritative, including when brands is [].
  const loadPublicCms = async () => {
    const response = await fetch("/data/cms.json", { cache: "no-store" });
    if (!response.ok) throw new Error("تعذر تحميل بيانات الموقع.");
    const document = await response.json();
    if (!document?.site || !Array.isArray(document.site.galleryItems)) {
      throw new Error("بيانات معرض الأعمال غير صالحة.");
    }
    return document;
  };

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear().toString();

  const nav = document.querySelector(".cm-nav");
  const toggle = document.querySelector(".cm-nav-toggle");
  if (nav && toggle) {
    toggle.addEventListener("click", () => nav.classList.toggle("is-open"));
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => nav.classList.remove("is-open"));
    });
  }

  const escAttr = (s) =>
    String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/'/g, "&#39;");


  const isVideoPath = (path) =>
    Boolean(window.cmYouTube?.parse(path)) || /\.(mp4|mov|avi|webm)(?:[?#].*)?$/i.test(String(path || "").trim());

  const inferMediaType = (path, fallback = "design") =>
    isVideoPath(path) ? "video" : fallback;

  const normalizeMediaItem = (m) => ({
    type: m?.type === "video" || isVideoPath(m?.file) ? "video" : "design",
    file: String(m?.file || "").trim(),
    title: String(m?.title || "").trim(),
    orientation: ["portrait", "landscape"].includes(m?.orientation) ? m.orientation : "auto",
  });

  const normalizeBrand = (row) => ({
    id: row.id,
    name: row.name,
    market: row.market,
    egyptCategory: row.egypt_category ?? row.egyptCategory ?? null,
    media: (Array.isArray(row.media) ? row.media : []).map(normalizeMediaItem).filter((m) => m.file),
    coverUrl: row.cover_url ?? row.coverUrl ?? "",
    sortOrder: typeof row.sort_order === "number" ? row.sort_order : 0,
  });

  const setText = (selector, value) => {
    if (value == null || value === "") return;
    const el = document.querySelector(selector);
    if (el) el.textContent = value;
  };

  // Never resurrect the deleted, Git LFS-hosted default company video.
  // This only filters that exact legacy filename; YouTube and other uploads still work.
  const cleanIntroVideoUrl = (value) => {
    const url = String(value || "").trim();
    let decoded = url;
    try { decoded = decodeURIComponent(url); } catch (_) {}
    const baseName = decoded.split(/[?#]/)[0].split(/[\\/]/).pop()
      .replace(/\s+/g, "").toLocaleLowerCase();
    return baseName === "فيديوالشركة.mp4" ? "" : url;
  };

  const applySiteContent = (content) => {
    if (!content || typeof content !== "object") return;
    const hero = content.hero || {};
    setText('[data-cm="hero-badge"]', hero.badge);
    setText('[data-cm="hero-highlight"]', hero.highlight);
    setText('[data-cm="hero-subtitle"]', hero.subtitle);
    setText('[data-cm="hero-cta-primary"]', hero.ctaPrimary);
    setText('[data-cm="hero-cta-secondary"]', hero.ctaSecondary);
    setText('[data-cm="hero-quote"]', hero.quote);
    setText('[data-cm="hero-quote-caption"]', hero.quoteCaption);
    if (Array.isArray(hero.metrics)) {
      hero.metrics.forEach((metric, i) => {
        setText(`[data-cm="metric-${i}-number"]`, metric.number);
        setText(`[data-cm="metric-${i}-label"]`, metric.label);
      });
    }
    const introTrigger = document.getElementById("cm-intro-video-trigger");
    if (introTrigger) {
      const videoUrl = cleanIntroVideoUrl(hero.introVideoUrl);
      introTrigger.hidden = !videoUrl;
      if (videoUrl) introTrigger.setAttribute("data-file", videoUrl);
      else introTrigger.removeAttribute("data-file");
      if (hero.introVideoLabel) introTrigger.textContent = hero.introVideoLabel;
    }

    const about = content.about || {};
    setText('[data-cm="about-title"]', about.title);
    setText('[data-cm="about-text"]', about.text);
    setText('[data-cm="about-philosophy-title"]', about.philosophyTitle);
    setText('[data-cm="about-philosophy-text"]', about.philosophyText);
    setText('[data-cm="about-who-title"]', about.whoTitle);
    setText('[data-cm="about-who-text"]', about.whoText);
    if (Array.isArray(about.pills)) {
      const pillsRoot = document.querySelector('[data-cm="about-pills"]');
      if (pillsRoot) {
        pillsRoot.innerHTML = about.pills
          .map(
            (pill, i) =>
              `<span data-aos="zoom-in" data-aos-delay="${(i + 1) * 100}">${escAttr(pill)}</span>`
          )
          .join("");
      }
    }

    setText('[data-cm="portfolio-title"]', content.portfolio?.title);
    setText('[data-cm="portfolio-subtitle"]', content.portfolio?.subtitle);

    const sectors = content.sectors || {};
    const guide = sectors.guide || {};
    setText('[data-cm="guide-eyebrow"]', guide.eyebrow);
    setText('[data-cm="guide-heading"]', guide.heading);
    setText('[data-cm="guide-highlight"]', guide.highlight);
    setText('[data-cm="guide-description"]', guide.description);
    setText('[data-cm="guide-links-label"]', guide.linksLabel);
    if (/^#[0-9a-f]{6}$/i.test(guide.accentColor || "")) {
      document.documentElement.style.setProperty("--cm-guide-accent", guide.accentColor);
    }
    if (/^#[0-9a-f]{6}$/i.test(guide.backgroundColor || "")) {
      document.documentElement.style.setProperty("--cm-guide-bg", guide.backgroundColor);
    }
    projectCategories = sectors.projectCategories && typeof sectors.projectCategories === "object" && !Array.isArray(sectors.projectCategories)
      ? sectors.projectCategories : {};
    if (Array.isArray(sectors.egyptCategories) && sectors.egyptCategories.length) {
      EGYPT_CATEGORIES = sectors.egyptCategories
        .map((c) => ({
          id: String(c.id || "").trim(),
          label: (String(c.id || "").trim() === "medical" && ["ميديكل", "ميديكال"].includes(String(c.label || "").trim()))
            ? "طبي" : String(c.label || "").trim(),
          // Old site settings have no enLabel; use safe defaults without changing the database.
          enLabel: String(c.enLabel ?? DEFAULT_EN_CATEGORY_LABELS[c.id] ?? "").trim(),
          icon: String(c.icon || c.id || "other"),
          visible: c.visible !== false,
          description: String(c.description || ""),
          tagline: String(c.tagline || ""),
          coverUrl: String(c.coverUrl || ""),
        }))
        .filter((c) => c.id && c.label);
    } else {
      EGYPT_CATEGORIES = [...DEFAULT_EGYPT_CATEGORIES];
    }
    // Upgrade older default sets to show the Education category without overriding customized lists.
    if (EGYPT_CATEGORIES.map((c) => c.id).join(",") === "restaurants,cafes,medical,other") {
      EGYPT_CATEGORIES.splice(3, 0, { id: "education", label: "تعليم ومدرسين", enLabel: "Education" });
    }
    if (Array.isArray(sectors.markets) && sectors.markets.length) {
      sectors.markets.forEach((m) => {
        if (m?.id && m?.label) MARKET_LABELS[m.id] = m.label;
      });
    } else {
      MARKET_LABELS = {
        saudi: DEFAULT_MARKETS[0].label,
        egypt: DEFAULT_MARKETS[1].label,
      };
    }
    setText('[data-cm="market-saudi"]', MARKET_LABELS.saudi);
    setText('[data-cm="market-egypt"]', MARKET_LABELS.egypt);

    const services = content.services || {};
    setText('[data-cm="services-title"]', services.title);
    setText('[data-cm="services-subtitle"]', services.subtitle);
    // Service cards keep the wording from the admin panel and lead to the matching service page.
    const servicePages = {
      "الاستراتيجية التسويقية": "marketing-strategy", "صناعة المحتوى": "social-media-content", "الهوية البصرية": "branding-design",
      "تخطيط الحملات": "marketing-strategy", "التصميم والفيديو": "video-production", "شراء الإعلانات": "paid-ads",
    };
    const serviceTitle = (title) => servicePages[title]
      ? `<a href="/services/${servicePages[title]}">${escAttr(title)}</a>` : escAttr(title || "");
    const servicesGrid = document.querySelector('[data-cm="services-grid"]');
    if (servicesGrid && Array.isArray(services.items) && services.items.length) {
      servicesGrid.innerHTML = services.items
        .map(
          (item, i) => `
        <article class="cm-card" data-aos="fade-up" data-aos-delay="${(i + 1) * 100}">
          <h3 class="cm-gradient-text">${serviceTitle(item.title)}</h3>
          <p>${escAttr(item.text || "")}</p>
          <ul>${(item.bullets || []).map((b) => `<li>${escAttr(b)}</li>`).join("")}</ul>
        </article>`
        )
        .join("");
    }

    const contact = content.contact || {};
    setText('[data-cm="contact-title"]', contact.title);
    setText('[data-cm="contact-text"]', contact.text);
    setText('[data-cm="contact-email"]', contact.email);
    setText('[data-cm="contact-whatsapp"]', contact.whatsappDisplay);
    if (contact.whatsappE164) WHATSAPP_E164 = String(contact.whatsappE164).replace(/\D/g, "");
    const fb = document.querySelector('[data-cm="contact-facebook"]');
    if (fb && contact.facebookUrl) fb.setAttribute("href", contact.facebookUrl);
    const waBtn = document.querySelector('[data-cm="contact-whatsapp-btn"]');
    if (waBtn && WHATSAPP_E164) waBtn.setAttribute("href", `https://wa.me/${WHATSAPP_E164}`);
    document.getElementById("whatsapp-float")?.setAttribute("href", `https://wa.me/${WHATSAPP_E164}`);
    document.querySelector('[data-cm="contact-whatsapp"]')?.setAttribute("href", `tel:+${WHATSAPP_E164}`);
    if (contact.email) document.querySelector('[data-cm="contact-email"]')?.setAttribute("href", `mailto:${contact.email}`);
  };

  // Some videos have no full-height cover. YouTube answers with a grey 120px
  // placeholder instead of an error, so check the size and use the standard cover.
  document.addEventListener("load", (event) => {
    const image = event.target;
    if (image instanceof HTMLImageElement && image.naturalWidth === 120 && image.src.endsWith("/oardefault.jpg")) {
      image.src = image.src.replace("oardefault", "hqdefault");
    }
  }, true);

  const sortBrands = (brands) =>
    [...brands].sort((a, b) => {
      const ao = typeof a.sortOrder === "number" ? a.sortOrder : 0;
      const bo = typeof b.sortOrder === "number" ? b.sortOrder : 0;
      if (ao !== bo) return ao - bo;
      return String(a.name || "").localeCompare(String(b.name || ""), "ar");
    });

  const mediaByType = (brand, type) =>
    (brand.media || []).filter((m) => (m.type || "design") === type && m.file);

  const renderTags = (items, prefix) =>
    items
      .map((m, i) => {
        const label = m.title || `${prefix} ${i + 1}`;
        const orientation = m.orientation || "auto";
        return `<span class="cm-tag" data-file="${escAttr(m.file)}" data-orientation="${escAttr(orientation)}">${escAttr(label)}</span>`;
      })
      .join("");

  const buildCardHtml = (brand) => {
    const designs = mediaByType(brand, "design");
    const videos = mediaByType(brand, "video");
    const dataImages = designs.map((m) => m.file).join("|");
    const dataVideos = videos.map((m) => m.file).join("|");
    const dataVideoOrientations = videos.map((m) => m.orientation || "auto").join("|");
    const hasDesign = designs.length > 0;
    const hasVideo = videos.length > 0;
    const category = [hasDesign ? "design" : "", hasVideo ? "video" : ""]
      .filter(Boolean)
      .join(" ");

    const cover = safeImageUrl(brand.coverUrl) || safeImageUrl(designs[0]?.file);
    const fallbackThumbnail = videos.map((m) => {
      const url = window.cmYouTube?.thumbnail(m.file) || "";
      return window.cmYouTube?.parse(m.file)?.short ? url.replace("hqdefault", "oardefault") : url;
    }).find(Boolean) || "";
    const thumbnail = cover || fallbackThumbnail;
    const hasPlaylist = videos.some((m) => window.cmYouTube?.parse(m.file)?.kind === "playlist");
    const thumbHtml = thumbnail
      ? `<img src="${escAttr(thumbnail)}" alt="${escAttr(brand.name)}" loading="lazy" />`
      : hasPlaylist
        ? `<span class="cm-playlist-card-cover"><span class="cm-playlist-card-icon" aria-hidden="true">▶</span><span>${escAttr(brand.name)}</span><small>PLAYLIST · YOUTUBE</small></span>`
        : `<span>${escAttr(brand.name)}</span>`;

    const isPortrait = videos.length > 0 && videos.every((m) => m.orientation === "portrait" ||
      (m.orientation !== "landscape" && window.cmYouTube?.parse(m.file)?.short));

    const work = window.cmClients.parse(brand.name);

    return `<article class="cm-portfolio-card${isPortrait ? " is-portrait" : ""}" data-category="${category}" data-market="${brand.market}" data-images="${escAttr(dataImages)}" data-videos="${escAttr(dataVideos)}" data-video-orientations="${escAttr(dataVideoOrientations)}" tabindex="0" role="button" aria-label="${escAttr(`عرض ${hasVideo ? "فيديو" : "تصميم"}: ${brand.name}`)}">
      <div class="cm-portfolio-thumb ${thumbnail ? "has-cover" : hasPlaylist ? "placeholder-video cm-playlist-cover" : "placeholder-video"}">
        ${thumbHtml}
        ${hasVideo ? '<span class="cm-media-play-indicator" aria-hidden="true">▶</span>' : ""}
      </div>
      <div class="cm-portfolio-info">
        <h3 class="cm-gradient-text">${escAttr(brand.clientLabel || brand.name)}</h3>
        ${brand.clientLabel && work.title ? `<p class="cm-portfolio-work-title">${escAttr(work.title)}</p>` : ""}
        <div class="cm-portfolio-tags">
          <div class="cm-portfolio-tags-row cm-portfolio-tags-designs">${renderTags(designs, "تصميم")}</div>
          <div class="cm-portfolio-tags-row cm-portfolio-tags-videos">${renderTags(videos, "فيديو")}</div>
        </div>
      </div>
    </article>`;
  };

  // The portfolio is a dedicated category experience, never an "all projects" page.
  // The existing egyptCategory property is retained for compatibility with migrated projects;
  // it now represents the business category for BOTH Egyptian and Saudi brands.
  const categoryIdFor = (brand) => {
    const id = brand.egyptCategory || "other";
    return EGYPT_CATEGORIES.some((category) => category.id === id) ? id : "other";
  };
  const categoryIcons = {
    medical: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v5a6 6 0 0 0 12 0V3M6 3H4m14 0h2M12 14v2a4 4 0 0 0 8 0v-1"/><circle cx="20" cy="13" r="2"/></svg>',
    restaurants: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3v8a3 3 0 0 0 6 0V3M7 3v18M17 21V3c-3 2-4 6-4 10h4"/></svg>',
    cafes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h14v5a7 7 0 0 1-14 0V9ZM17 10h2a3 3 0 0 1 0 6h-3M3 21h16M8 3v3m4-3v3"/></svg>',
    education: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 9 10-5 10 5-10 5-10-5Zm4 3v5c4 3 8 3 12 0v-5M22 9v7"/></svg>',
    other: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2ZM19 18l.8 1.2L21 20l-1.2.8L19 22l-.8-1.2L17 20l1.2-.8L19 18Z"/></svg>',
    beauty: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 9 9l-6 3 6 3 3 6 3-6 6-3-6-3-3-6Z"/></svg>',
    retail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h16l-1 11H5L4 10Zm0 0 2-7h12l2 7M9 10V7m6 3V7"/></svg>',
    realestate: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 11 9-8 9 8v10H3V11Zm6 10v-7h6v7"/></svg>',
    fitness: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8v8M2 9v6m6-9v12m8-12v12m3-10v8m3-7v6M8 12h8"/></svg>',
    tech: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6v6H9V9Zm3-8v3m0 16v3M1 12h3m16 0h3"/></svg>',
    cars: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 16-1-5 3-6h10l3 6-1 5H5Zm-1-5h16M7 16v3m10-3v3M7 14h.01M17 14h.01"/></svg>',
    law: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M5 6h14M4 6l-3 6h6L4 6Zm16 0-3 6h6l-3-6ZM6 21h12"/></svg>',
    events: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 11h18m-10 4 1 2 3 .3-2 2 .5 3-2.5-1.5L8 22l.5-3-2-2 3-.3 1.5-2Z"/></svg>',
    hotel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21V6h18v15M8 6V3h8v3M2 21h20M8 10h2m4 0h2m-8 4h2m4 0h2m-6 7v-4h4v4"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11Z"/></svg>',
    playlists: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16M4 9h16M4 13h7m2 2 7 4-7 4v-8Z"/></svg>',
  };
  const categoryArrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>';
  const categoryIconFor = (category) => categoryIcons[category?.icon] || categoryIcons[category?.id] || categoryIcons.other;
  const safeImageUrl = (url) => {
    const value = String(url || "").trim();
    if (!value || /[\x00-\x1f]/.test(value) || /^(javascript|data|vbscript):/i.test(value)) return "";
    return /^(https?:\/\/|\/|[\w.\u0600-\u06ff#%-])/i.test(value) ? value : "";
  };
  const brandInCategory = (brand, categoryId) => {
    if (Object.prototype.hasOwnProperty.call(projectCategories, brand.id) && Array.isArray(projectCategories[brand.id])) {
      return projectCategories[brand.id].includes(categoryId);
    }
    return categoryIdFor(brand) === categoryId;
  };
  // A section with nothing in it stays hidden until work is added to it from the dashboard.
  const hasWork = (category) => portfolioData.some((brand) => brandInCategory(brand, category.id)) ||
    (pendingPlaylistsByCategory.get(category.id) || 0) > 0 || failedPlaylistsByCategory.has(category.id);
  const visibleCategories = () => EGYPT_CATEGORIES.filter((item) => item.visible !== false && hasWork(item));
  const slugFor = (category) => String(category.enLabel || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || category.id;
  let activeClient = null;
  const gridEl = document.getElementById("category-grid");
  const screenEl = document.getElementById("category-screen");
  const backButton = document.getElementById("back-to-guide");
  let portfolioData = [];
  let activeCategory = null;
  const pendingPlaylistsByCategory = new Map();
  const failedPlaylistsByCategory = new Map();
  const refreshVisibleCategory = () => {
    renderCategoryGuide();
    if (activeCategory) {
      const category = visibleCategories().find(entry => entry.id === activeCategory);
      if (category) renderSelectedCategory(category);
    }
  };
  const discoverPlaylistVideos = async (brand, item, alreadyPending = false) => {
    const cat = categoryIdFor(brand);
    if (!alreadyPending) pendingPlaylistsByCategory.set(cat, (pendingPlaylistsByCategory.get(cat) || 0) + 1);
    refreshVisibleCategory();
    try {
      const videos = await window.cmPlaylistLoader.getVideos(item.file);
      // A video can be listed on its own and inside a playlist of the same section: show it once.
      const listed = new Set(portfolioData.filter((other) => categoryIdFor(other) === cat)
        .flatMap((other) => (other.media || []).map((media) => window.cmYouTube?.parse(media.file)?.id)));
      const cards = window.cmPlaylistLoader.asPortfolioBrands(brand, item, videos.filter((video) => !listed.has(video.id)));
      portfolioData = sortBrands([...portfolioData, ...cards]);
    } catch (error) {
      console.error('Unable to expand YouTube playlist:', item.file, error);
      const errors = failedPlaylistsByCategory.get(cat) || [];
      errors.push({ name: brand.name, url: item.file });
      failedPlaylistsByCategory.set(cat, errors);
    } finally {
      pendingPlaylistsByCategory.set(cat, Math.max(0, (pendingPlaylistsByCategory.get(cat) || 1) - 1));
      refreshVisibleCategory();
    }
  };

  // Landing page strip: one video per client, taking turns between the sections.
  const featuredRoot = document.getElementById("featured-works");
  let featuredIds = "";
  // One slow playlist must not keep the whole strip hidden.
  let featuredOverdue = false;
  window.setTimeout(() => { featuredOverdue = true; if (!featuredIds) renderFeatured(); }, 4000);
  const renderFeatured = () => {
    const waiting = [...pendingPlaylistsByCategory.values()].some(Boolean);
    if (!featuredRoot || (waiting && !featuredOverdue)) return;
    // The strip shows client work, so the company's own reels stay in their section.
    const queues = visibleCategories().filter((category) => category.id !== "core-reels").map((category) => window.cmClients
      .group(portfolioData.filter((brand) => brandInCategory(brand, category.id) && mediaByType(brand, "video").length), (brand) => brand.name)
      .map((client) => ({ ...client.items[0], clientLabel: client.label })));
    const picks = [];
    for (let turn = 0; picks.length < 8 && queues.some((queue) => queue[turn]); turn += 1) {
      for (const queue of queues) if (queue[turn] && picks.length < 8) picks.push(queue[turn]);
    }
    const ids = picks.map((brand) => brand.id).join();
    if (ids === featuredIds) return;
    featuredIds = ids;
    featuredRoot.innerHTML = picks.length ? carouselMarkup(picks, "video") : "";
    document.getElementById("featured").hidden = !picks.length;
    if (!activeCategory) window.cmPortfolioCarousel?.mount(featuredRoot);
  };

  // Never show more than two endlessly looping strips for any media type.
  // Up to 8 works use one strip. For 9+ works use two balanced strips;
  // above 16 works, each strip can contain more than 8 to preserve the
  // two-strip limit (e.g., 17 => 9+8, 20 => 10+10).
  const splitIntoStrips = items => {
    if (items.length <= 8) return items.length ? [items] : [];
    const firstSize = Math.ceil(items.length / 2);
    return [items.slice(0, firstSize), items.slice(firstSize)];
  };
  const carouselMarkup = (list, type) => {
    const noun = type === "video" ? "الفيديوهات" : "التصميمات";
    const strips = splitIntoStrips(list);
    return '<div class="cm-work-carousel-strips" data-media-strips="' + type + '">' +
      strips.map((strip, index) =>
        '<div class="cm-work-carousel" data-work-carousel="' + type + '" data-strip-number="' + (index + 1) + '">' +
          '<div class="cm-work-carousel-viewport" role="region" aria-roledescription="شريط متحرك" aria-label="شريط ' + noun + ' ' + (index + 1) + ' من ' + strips.length + ' - اسحب للعرض" tabindex="0">' +
            '<div class="cm-work-carousel-track">' + strip.map(buildCardHtml).join("") + '</div>' +
          '</div>' +
        '</div>'
      ).join("") +
    '</div>';
  };

  const renderCategoryGuide = () => {
    renderFeatured();
    if (!gridEl) return;
    if (!visibleCategories().length) {
      gridEl.innerHTML = `<p class="cm-category-loading">الأعمال مش بتحمّل دلوقتي. <a href="https://wa.me/${escAttr(WHATSAPP_E164)}" target="_blank" rel="noopener">كلمنا على واتساب</a> ونبعتلك شغلنا.</p>`;
      return;
    }
    gridEl.innerHTML = visibleCategories().map((category, index) => {
      const count = portfolioData.filter((brand) => brandInCategory(brand, category.id)).length;
      const cover = safeImageUrl(category.coverUrl);
      return `<a href="/works/${escAttr(encodeURIComponent(slugFor(category)))}" class="cm-category-choice ${cover ? "cm-category-has-cover" : ""}" data-select-category="${escAttr(category.id)}" style="--choice-index:${index}">
        ${cover ? `<img class="cm-category-choice-cover" src="${escAttr(cover)}" alt="" loading="lazy" />` : ""}
        <span class="cm-category-choice-top"><span class="cm-category-choice-icon">${categoryIconFor(category)}</span><span class="cm-category-choice-num">${String(index+1).padStart(2, "0")}</span></span>
        <span class="cm-category-choice-title"><span class="cm-category-choice-name" lang="ar">${escAttr(category.label)}</span>${category.enLabel ? `<span class="cm-category-choice-english" lang="en" dir="ltr">${escAttr(category.enLabel)}</span>` : ""}</span>
        <span class="cm-category-choice-bottom"><span>${escAttr(category.tagline || (count > 2 ? `${count} ${count > 10 ? "عمل" : "أعمال"}` : "استكشف القسم"))}</span><span class="cm-category-choice-arrow">${categoryArrow}</span></span>
      </a>`;
    }).join("");
  };

  const renderSelectedCategory = (category) => {
    const groupsRoot = document.getElementById("portfolio-groups");
    if (!groupsRoot) return;
    const categoryItems = portfolioData.filter(brand => brandInCategory(brand, category.id));
    // These are individual media items in the new CMS. Keep legacy brands
    // compatible by showing only the relevant media inside each gallery.
    const designs = categoryItems.filter(brand => mediaByType(brand, "design").length)
      .map(brand => ({ ...brand, media: mediaByType(brand, "design"), clientLabel: window.cmClients.clientOf(brand.name) }));
    const videos = categoryItems.filter(brand => mediaByType(brand, "video").length)
      .map(brand => ({ ...brand, media: mediaByType(brand, "video") }));
    const waiting = (pendingPlaylistsByCategory.get(category.id) || 0) > 0;
    const failures = failedPlaylistsByCategory.get(category.id) || [];
    const loadingMarkup = waiting
      ? '<p class="cm-playlist-status" role="status">جاري تحميل فيديوهات القسم من يوتيوب...</p>'
      : '';
    const errorMarkup = failures.length
      ? '<p class="cm-playlist-status cm-playlist-warning" role="status">تعذر تحميل بعض فيديوهات يوتيوب. ' +
          failures.map(f => '<a href="' + escAttr(f.url) + '" target="_blank" rel="noopener noreferrer">' + escAttr(f.name) + ' ↗</a>').join(' · ') +
        '</p>'
      : '';
    // Keep each client's videos next to each other, and offer the clients as filters.
    const clients = window.cmClients.group(videos, brand => brand.name);
    const filterClients = clients.length > 1 ? clients.filter(client => client.items.length > 1) : [];
    if (!filterClients.some(client => client.key === activeClient)) activeClient = null;
    const shownVideos = clients.filter(client => !activeClient || client.key === activeClient)
      .flatMap(client => client.items.map(brand => ({ ...brand, clientLabel: client.label })));
    const filterButton = (key, label, count) =>
      '<button type="button" class="cm-client-filter" data-client="' + escAttr(key) + '" aria-pressed="' + ((activeClient || "") === key) + '">' +
        escAttr(label) + ' <span>' + count + '</span></button>';
    const filterMarkup = filterClients.length && !waiting
      ? '<div class="cm-client-filters" role="group" aria-label="اختار العميل">' + filterButton("", "الكل", videos.length) +
          filterClients.map(client => filterButton(client.key, client.label, client.items.length)).join("") + '</div>'
      : '';
    const section = (type, title, noun, list, count, extra) =>
      '<section class="cm-media-section cm-media-' + type + '" aria-labelledby="cm-' + type + '-heading">' +
        '<div class="cm-media-section-heading"><h3 id="cm-' + type + '-heading">' + title + '</h3>' +
        (count > 2 ? '<span class="cm-media-section-count">' + count + ' ' + (count > 10 ? noun : noun + (type === "videos" ? "هات" : "ات")) + '</span>' : '') + '</div>' +
        list + extra +
      '</section>';
    groupsRoot.innerHTML =
      '<div class="cm-media-category-layout">' +
        (videos.length || waiting || failures.length
          ? section("videos", "الفيديوهات", "فيديو", filterMarkup + (videos.length ? carouselMarkup(shownVideos, "video") : ""), videos.length, loadingMarkup + errorMarkup) : "") +
        (designs.length ? section("designs", "التصميمات", "تصميم", carouselMarkup(designs, "design"), designs.length, "") : "") +
      '</div>';
    // Match the bilingual names and color pairing on the category-selection cards.
    // Names always come from the editable section configuration (not hardcoded).
    const categoryHeading = document.querySelector('[data-cm="portfolio-title"]');
    if (categoryHeading) {
      categoryHeading.classList.remove("cm-gradient-text");
      categoryHeading.classList.add("cm-category-display-title");
      const englishName = category.enLabel || DEFAULT_EN_CATEGORY_LABELS[category.id] || "";
      categoryHeading.innerHTML =
        '<span class="cm-category-name-ar" lang="ar">' + escAttr(category.label) + '</span>' +
        (englishName ? '<span class="cm-category-name-en" lang="en" dir="ltr">' + escAttr(englishName) + '</span>' : "");
    }
    const categorySubtitle = document.querySelector('[data-cm="portfolio-subtitle"]');
    if (categorySubtitle) {
      categorySubtitle.textContent = "";
      categorySubtitle.hidden = true;
    }
    const sectionCta = document.getElementById("section-cta");
    if (sectionCta) {
      sectionCta.hidden = false;
      sectionCta.querySelector("[data-section-text]").textContent = category.description;
      sectionCta.querySelector("[data-section-whatsapp]").href =
        `https://wa.me/${WHATSAPP_E164}?text=${encodeURIComponent(`أهلًا كور ميديا، شفت شغلكم في قسم ${category.label} ومحتاج عرض سعر`)}`;
    }
    window.cmPortfolioCarousel?.mount(groupsRoot);
  };

  // Single-view navigation: a business portfolio OR a dedicated company page.
  // We keep all existing CMS-managed sections, but only show the requested view.
  const informationalViews = new Set(["about", "contact"]);
  const pageTitles = {
    about: "من نحن",
    contact: "تواصل معنا",
  };
  const setUrl = (view, id, changeHistory) => {
    if (!changeHistory) return;
    const category = view === "category" && EGYPT_CATEGORIES.find((item) => item.id === id);
    const newUrl = category ? `/works/${slugFor(category)}` : view === "guide" ? "/" : `/${view}`;
    if (`${window.location.pathname}${window.location.search}` !== newUrl) {
      // Some browsers restrict history changes when previewing via file://.
      // Navigation must still work locally even when pushState is blocked.
      try { window.history.pushState({ view, category: id || null }, "", newUrl); } catch (_) {}
    }
  };
  const guideTitle = "كور ميديا Core Media | تصوير ريلز ومونتاج وتسويق في مصر";
  // The server already gave the opened address its own title; later moves inside the site set theirs.
  let keepServerTitle = !window.location.search;
  const setCurrentView = (view) => {
    document.body.classList.remove("cm-gateway-mode", "cm-category-mode", "cm-page-mode");
    document.body.removeAttribute("data-current-view");
    document.documentElement.classList.remove("cm-route-pending");
    if (view === "guide") document.body.classList.add("cm-gateway-mode");
    else if (view === "category") document.body.classList.add("cm-category-mode");
    else {
      document.body.classList.add("cm-page-mode");
      document.body.setAttribute("data-current-view", view);
    }
    if (view === "guide") screenEl?.removeAttribute("aria-hidden");
    else screenEl?.setAttribute("aria-hidden", "true");
    document.querySelector(".cm-nav")?.classList.remove("is-open");
    document.querySelectorAll(".cm-nav [data-cm-view]").forEach((link) => {
      const selected = link.getAttribute("data-cm-view") === view;
      if (selected) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    const currentCategory = EGYPT_CATEGORIES.find(entry => entry.id === activeCategory);
    const label = view === "category" ? (currentCategory?.label || "القسم") : pageTitles[view];
    if (!keepServerTitle) document.title = view === "guide" ? guideTitle : `${label} | كور ميديا Core Media`;
    keepServerTitle = false;
    revealOnScroll();
    window.scrollTo(0, 0);
  };

  const showCategory = (id, changeHistory = true) => {
    const category = visibleCategories().find((item) => item.id === id);
    if (!category) return showCategoryGuide(changeHistory);
    activeCategory = category.id;
    activeClient = null;
    renderSelectedCategory(category);
    setCurrentView("category");
    setUrl("category", category.id, changeHistory);
  };

  const showCategoryGuide = (changeHistory = true) => {
    activeCategory = null;
    setCurrentView("guide");
    setUrl("guide", null, changeHistory);
    if (featuredRoot) window.cmPortfolioCarousel?.mount(featuredRoot);
  };

  const showInfoPage = (view, changeHistory = true) => {
    if (!informationalViews.has(view)) return showCategoryGuide(changeHistory);
    activeCategory = null;
    setCurrentView(view);
    setUrl(view, null, changeHistory);
  };

  // Reads /works/<section>, /about and /contact, plus the older ?category= and ?view= links.
  const routeFromUrl = () => {
    const url = new URL(window.location.href);
    const path = decodeURIComponent(url.pathname).replace(/^\/+|\/+$/g, "");
    const work = path.startsWith("works/") ? path.slice(6) : "";
    const category = EGYPT_CATEGORIES.find((item) => work ? slugFor(item) === work : item.id === url.searchParams.get("category"));
    if (category) return { view: "category", id: category.id };
    const view = informationalViews.has(path) ? path : url.searchParams.get("view");
    return { view: informationalViews.has(view) ? view : "guide", id: null };
  };
  const restoreViewFromUrl = () => {
    const { view, id } = routeFromUrl();
    if (view === "category") showCategory(id, false);
    else if (view === "guide") showCategoryGuide(false);
    else showInfoPage(view, false);
    if (view === "guide" && window.location.hash === "#services") document.getElementById("services")?.scrollIntoView();
  };

  gridEl?.addEventListener("click", (event) => {
    const choice = event.target.closest("[data-select-category]");
    if (!choice || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    showCategory(choice.getAttribute("data-select-category"));
  });
  backButton?.addEventListener("click", () => showCategoryGuide());
  document.getElementById("portfolio-groups")?.addEventListener("click", (event) => {
    if (event.target.closest("#category-empty-back")) showCategoryGuide();
  });
  document.getElementById("portfolio-groups")?.addEventListener("click", (event) => {
    const filter = event.target.closest("[data-client]");
    if (!filter) return;
    activeClient = filter.getAttribute("data-client") || null;
    renderSelectedCategory(EGYPT_CATEGORIES.find((item) => item.id === activeCategory));
    document.querySelector(`[data-client="${CSS.escape(activeClient || "")}"]`)?.focus({ preventScroll: true });
  });
  document.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    const routeLink = event.target.closest("a[data-cm-view]");
    if (routeLink) {
      event.preventDefault();
      const view = routeLink.getAttribute("data-cm-view");
      if (view === "guide") showCategoryGuide();
      else if (view === "category" && activeCategory) showCategory(activeCategory);
      else showInfoPage(view);
      return;
    }
    // Legacy CTA anchors still route to a single page instead of jumping to hidden content.
    const hashLink = event.target.closest('a[href*="#"]');
    const hash = hashLink?.getAttribute("href").replace(/^\/?/, "");
    if (!["#home", "#about", "#contact", "#portfolio", "#services"].includes(hash)) return;
    event.preventDefault();
    if (hash === "#about" || hash === "#contact") return showInfoPage(hash.slice(1));
    if (!document.body.classList.contains("cm-gateway-mode")) showCategoryGuide();
    const target = document.getElementById(hash === "#portfolio" ? "category-screen" : hash.slice(1));
    requestAnimationFrame(() => target?.scrollIntoView({ behavior: "smooth" }));
  });
  // A fullscreen media viewer is a history entry of its own: mobile back
  // gestures dismiss it before they can navigate away from the category.
  let pendingLightboxHistoryBack = false;
  const routeMatchesCurrentView = () => {
    const { view, id } = routeFromUrl();
    if (view === "category") return activeCategory === id && document.body.classList.contains("cm-category-mode");
    if (view === "guide") return document.body.classList.contains("cm-gateway-mode");
    return document.body.getAttribute("data-current-view") === view;
  };
  window.addEventListener("popstate", event => {
    const savedMedia = event.state?.cmMediaOverlay;
    if (savedMedia?.mediaHtml && !document.getElementById("cm-lightbox")?.classList.contains("is-open")) {
      // Forward returns to the same video / design, without creating another history entry.
      pendingLightboxHistoryBack = false;
      openLightbox(savedMedia.title, savedMedia.mediaHtml, {
        lightboxClass: savedMedia.lightboxClass,
        description: savedMedia.description,
        fromHistory: true,
      });
      return;
    }
    const wasOpen = document.getElementById("cm-lightbox")?.classList.contains("is-open");
    if (wasOpen) closeLightbox("history");
    const dismissedMedia = wasOpen || pendingLightboxHistoryBack;
    pendingLightboxHistoryBack = false;
    // The modal and the underlying category share a URL. Don't re-render or
    // reset the visitor's scroll position when only dismissing the modal.
    if (dismissedMedia && routeMatchesCurrentView()) return;
    restoreViewFromUrl();
  });

  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("name")?.value.trim() || "";
      const brand = document.getElementById("brand")?.value.trim() || "";
      const message = document.getElementById("message")?.value.trim() || "";
      const lines = [
        "مرحباً Core Media،",
        "",
        `الاسم: ${name}`,
        brand ? `البراند / الشركة: ${brand}` : "",
        message ? "" : "",
        message ? "تفاصيل المشروع:" : "",
        message || "",
      ].filter(Boolean);
      window.open(
        `https://wa.me/${WHATSAPP_E164}?text=${encodeURIComponent(lines.join("\n"))}`,
        "_blank",
        "noopener,noreferrer"
      );
    });
  }

  const lightbox = document.getElementById("cm-lightbox");
  const lightboxTitle = lightbox?.querySelector(".cm-lightbox-title");
  const lightboxText = lightbox?.querySelector(".cm-lightbox-text");
  const closeBtn = lightbox?.querySelector(".cm-lightbox-close");
  const backdrop = lightbox?.querySelector(".cm-lightbox-backdrop");
  const introVideoTrigger = document.getElementById("cm-intro-video-trigger");
  const getIntroVideoPath = () => cleanIntroVideoUrl(introVideoTrigger?.getAttribute("data-file"));
  let introVideoOpen = false;
  let mediaHistoryEntryActive = false;
  const videoProtectionAttrs =
    'preload="auto" playsinline webkit-playsinline controls controlslist="nodownload noplaybackrate" disablepictureinpicture disableremoteplayback';

  const videoFallbackHtml =
    '<p class="cm-lightbox-video-fallback">الصوت شغال والصورة مش ظاهرة — غالبًا الملف نفسه بصيغة HEVC (حتى لو اترفح من اللاب). من لوحة الإدارة: راجع الفيديو واستبدله برابط أو ملف بصيغة مناسبة واستنى رسالة التحويل لـ H.264.</p>';

  const buildVideoHtml = (src, extraAttrs = "", orientation = "auto") => {
    const youtube = window.cmYouTube?.parse(src);
    if (youtube) {
      const isPortrait = orientation === "portrait" || (orientation !== "landscape" && youtube.short);
      const autoplay = /\bautoplay\b/.test(extraAttrs);
      const muted = /\bmuted\b/.test(extraAttrs);
      const embed = window.cmYouTube.embed(src, { autoplay, mute: muted });
      const isPlaylist = youtube.kind === "playlist";
      const originalUrl = window.cmYouTube.canonical(src);
      return `<div class="cm-lightbox-media-frame cm-lightbox-media-frame-video cm-youtube-frame ${isPortrait ? "is-portrait" : "is-landscape"} ${isPlaylist ? "cm-youtube-playlist-frame" : ""}">
        <iframe class="cm-youtube-player" src="${escAttr(embed)}" title="${isPlaylist ? "قائمة فيديوهات Core Media على يوتيوب" : "فيديو من قناة Core Media على يوتيوب"}" loading="lazy"
          referrerpolicy="strict-origin-when-cross-origin"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
        ${isPlaylist ? `<a class="cm-playlist-open-youtube" href="${escAttr(originalUrl)}" rel="noopener noreferrer" target="_blank">لو القائمة مش بتشتغل هنا، افتحها على يوتيوب ↗</a>` : ""}
      </div>`;
    }
    return `<div class="cm-lightbox-media-frame cm-lightbox-media-frame-video">
      <video class="cm-lightbox-media cm-lightbox-video" ${videoProtectionAttrs} ${extraAttrs}>
        <source src="${escAttr(src)}" type="video/mp4" />
      </video>
      ${videoFallbackHtml}
    </div>`;
  };

  const enhanceLightboxVideos = () => {
    if (!lightbox) return;
    lightbox.querySelectorAll("video.cm-lightbox-video").forEach((video) => {
      const frame = video.closest(".cm-lightbox-media-frame-video");
      const fallback = frame?.querySelector(".cm-lightbox-video-fallback");
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");

      const showFallback = () => {
        if (fallback) fallback.classList.add("is-visible");
      };

      const applySize = () => {
        if (video.videoWidth > 0 && video.videoHeight > 0) {
          video.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
          video.style.minHeight = "0";
          if (fallback) fallback.classList.remove("is-visible");
        }
      };

      const checkTrack = () => {
        // Desktop often plays audio-only for HEVC; videoWidth stays 0.
        // Wait a tick so late metadata isn't treated as failure.
        window.setTimeout(() => {
          if (!video.isConnected) return;
          if (video.readyState >= 2 && (!video.videoWidth || !video.videoHeight)) {
            showFallback();
          } else if (video.videoWidth > 0) {
            applySize();
            if (fallback) fallback.classList.remove("is-visible");
          }
        }, 400);
      };

      video.addEventListener("loadedmetadata", applySize);
      video.addEventListener("loadeddata", checkTrack);
      video.addEventListener("playing", checkTrack);
      video.addEventListener("error", showFallback);

      // Nudge Chrome to decode/paint the first frame on desktop
      const kick = () => {
        try {
          const t = video.currentTime;
          if (t === 0 && video.readyState >= 1) {
            video.currentTime = 0.001;
          }
        } catch (_) {}
      };
      video.addEventListener("loadedmetadata", kick, { once: true });

      if (video.readyState >= 1) {
        applySize();
        checkTrack();
      }
    });
  };

  const buildMediaContent = (card) => {
    const images = (card.getAttribute("data-images") || "").split("|").filter(Boolean);
    const videos = (card.getAttribute("data-videos") || "").split("|").filter(Boolean);
    const orientations = (card.getAttribute("data-video-orientations") || "").split("|");
    const parts = [];
    images.forEach((src) => {
      parts.push(
        `<img src="${escAttr(src)}" alt="" class="cm-lightbox-media cm-lightbox-image" decoding="async" draggable="false" loading="eager" />`
      );
    });
    videos.forEach((src, i) => {
      parts.push(buildVideoHtml(src, i === 0 ? "autoplay" : "", orientations[i] || "auto"));
    });
    return parts.length ? `<div class="cm-lightbox-gallery">${parts.join("")}</div>` : "";
  };

  const openLightbox = (title, mediaHtml, options = {}) => {
    if (!(lightbox && lightboxTitle && lightboxText)) return;
    const description =
      options.description || "استعرض الوسائط الخاصة بهذا البراند.";
    lightbox.classList.remove("is-intro-open", "is-media-fullscreen");
    if (options.lightboxClass) {
      lightbox.classList.add(options.lightboxClass);
    }
    lightboxTitle.textContent = title || "عمل من أعمالنا";
    lightboxText.innerHTML = `${mediaHtml}${options.lightboxClass === "is-media-fullscreen" ? "" : `<span class="cm-lightbox-desc">${description}</span>`}`;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (options.fromHistory) {
      mediaHistoryEntryActive = true;
    } else {
      mediaHistoryEntryActive = false;
      try {
        const baseState = window.history.state && typeof window.history.state === "object"
          ? window.history.state : {};
        // The same URL is deliberate: browser back goes to the current section,
        // not the previous page. Small media markup also supports Forward.
        window.history.pushState({
          ...baseState,
          cmMediaOverlay: {
            title: lightboxTitle.textContent,
            mediaHtml: mediaHtml.length <= 16000 ? mediaHtml : "",
            lightboxClass: options.lightboxClass || "",
            description,
          },
        }, "", window.location.href);
        mediaHistoryEntryActive = true;
      } catch (error) {
        console.warn("Media viewer history could not be added:", error);
      }
    }
    closeBtn?.focus({preventScroll:true});
    enhanceLightboxVideos();
  };

  const openSingleMedia = (filePath, title, orientation = "auto", fullscreen = false) => {
    const mediaHtml = isVideoPath(filePath)
      ? buildVideoHtml(filePath, "autoplay", orientation)
      : `<img src="${escAttr(filePath)}" alt="" class="cm-lightbox-media cm-lightbox-image" decoding="async" draggable="false" loading="eager" />`;
    openLightbox(title, mediaHtml, fullscreen ? { lightboxClass: "is-media-fullscreen" } : {});
  };

  const closeLightbox = (reason = "manual") => {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    const goBackToCategory = !["history", "pagehide"].includes(reason) &&
      mediaHistoryEntryActive && Boolean(window.history.state?.cmMediaOverlay);
    mediaHistoryEntryActive = false;

    // Pause native video and physically remove YouTube iframes. Hiding the
    // overlay without removing its iframe would keep playing audio on mobile.
    lightbox.querySelectorAll("video").forEach(video => {
      video.pause();
      video.removeAttribute("autoplay");
    });
    lightbox.querySelectorAll("iframe").forEach(frame => {
      frame.src = "about:blank";
      frame.remove();
    });
    if (lightboxText) lightboxText.replaceChildren();
    lightbox.classList.remove("is-open", "is-intro-open", "is-media-fullscreen");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    introVideoOpen = false;

    // Closing via X / overlay / Escape uses the same history action as a
    // back gesture, but stops playback immediately (before popstate fires).
    if (goBackToCategory) {
      pendingLightboxHistoryBack = true;
      try {
        window.history.back();
      } catch (_) {
        pendingLightboxHistoryBack = false;
      }
    }
  };

  const openCompanyIntro = ({ autoOpen = false } = {}) => {
    const introVideoPath = getIntroVideoPath();
    if (!introVideoPath) return;

    const isYouTubeIntro = Boolean(window.cmYouTube?.parse(introVideoPath));
    let introHtml = buildVideoHtml(introVideoPath, autoOpen ? "autoplay muted" : "autoplay");
    if (isYouTubeIntro) {
      introHtml = introHtml.replace('cm-youtube-frame ', 'cm-youtube-frame cm-intro-video-frame ');
    } else {
      introHtml = introHtml.replace(
        'cm-lightbox-media-frame-video"',
        'cm-lightbox-media-frame-video cm-intro-video-frame"'
      ).replace(
        'cm-lightbox-video"',
        'cm-lightbox-video cm-intro-video"'
      );
    }
    openLightbox(
      introVideoTrigger?.textContent?.trim() || "Video.Core",
      introHtml,
      { description: autoOpen ? "فيديو تعريفي لشركة Core Media." : "فيديو تعريفي لشركة Core Media." }
    );
    
    lightbox?.classList.add("is-intro-open");
    introVideoOpen = true;
    
    const introVideoEl = lightbox?.querySelector(".cm-intro-video");
    if (introVideoEl) {
      introVideoEl.addEventListener(
        "ended",
        () => {
          closeLightbox("ended");
        },
        { once: true }
      );

      // Try to play
      const playPromise = introVideoEl.play();
      
      if (playPromise !== undefined) {
        playPromise.then(() => {
          if (autoOpen) {
            // Success! Try to unmute after a short delay
            setTimeout(() => {
              introVideoEl.muted = false;
              introVideoEl.volume = 1;
            }, 100);
          }
        }).catch((error) => {
          console.log("Autoplay blocked or failed:", error);
          if (autoOpen) {
            // If autoplay fails, we keep the lightbox open but maybe show a play button overlay or update text
            const desc = lightbox.querySelector(".cm-lightbox-desc");
            if (desc) desc.textContent = "انقر لتشغيل الفيديو التعريفي.";
          }
        });
      }
    }
  };

  if (lightbox) {
    lightbox.addEventListener("contextmenu", (e) => {
      if (e.target?.closest(".cm-lightbox-media")) e.preventDefault();
    });
    lightbox.addEventListener(
      "dragstart",
      (e) => {
        if (e.target?.closest(".cm-lightbox-media")) e.preventDefault();
      },
      true
    );
  }
  window.addEventListener("pagehide", () => closeLightbox("pagehide"));
  if (closeBtn) closeBtn.addEventListener("click", () => closeLightbox("manual"));
  if (backdrop) backdrop.addEventListener("click", () => closeLightbox("manual"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox?.classList.contains("is-open")) closeLightbox("manual");
  });

  if (introVideoTrigger) {
    introVideoTrigger.addEventListener("click", () => openCompanyIntro({ autoOpen: false }));
  }

  for (const portfolioRoot of [document.getElementById("portfolio-groups"), featuredRoot].filter(Boolean)) {
    const activateMedia = target => {
      const tag = target.closest(".cm-tag");
      if (tag) {
        const filePath = tag.getAttribute("data-file");
        if (!filePath) return;
        const card = tag.closest(".cm-portfolio-card");
        const title = card?.querySelector(".cm-portfolio-info h3")?.textContent || "عمل من أعمالنا";
        openSingleMedia(filePath, title, tag.getAttribute("data-orientation") || "auto", Boolean(card?.closest(".cm-work-carousel")));
        return;
      }
      const card = target.closest(".cm-portfolio-card");
      if (!card) return;
      const title = card.querySelector(".cm-portfolio-info h3")?.textContent || "عمل من أعمالنا";
      if (card.closest(".cm-work-carousel")) {
        const videos = (card.getAttribute("data-videos") || "").split("|").filter(Boolean);
        const designs = (card.getAttribute("data-images") || "").split("|").filter(Boolean);
        const orientations = (card.getAttribute("data-video-orientations") || "").split("|");
        const filePath = videos[0] || designs[0];
        if (filePath) openSingleMedia(filePath, title, videos.length ? orientations[0] || "auto" : "auto", true);
      } else {
        openLightbox(title, buildMediaContent(card));
      }
    };
    portfolioRoot.addEventListener("click", event => {
      const control = event.target.closest("[data-work-control]");
      if (control) return; // Handled by the carousel module.
      activateMedia(event.target);
    });
    portfolioRoot.addEventListener("keydown", event => {
      if (event.target.closest('.cm-portfolio-card') && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        activateMedia(event.target);
      }
    });
  }

  (async () => {
    try {
      const cms = await loadPublicCms();
      if (cms.site && typeof cms.site === "object") applySiteContent(cms.site);
      // CMS state is authoritative. Keep normal portfolio items as-is.
      // Each playlist is expanded asynchronously into one card per real YouTube video.
      const gallery = cms.site.galleryItems;
      const brands = gallery
        .filter(entry => entry && entry.visible !== false && entry.file)
        .map((entry, index) => normalizeBrand({
          id: entry.id || "gallery-" + index,
          name: entry.title || (entry.type === "video" ? "فيديو" : "تصميم"),
          market: entry.market || "egypt",
          egyptCategory: entry.category || "other",
          media: [{ file: entry.file, type: entry.type, title: entry.title || "", orientation: entry.orientation || "auto" }],
          sortOrder: Number.isFinite(entry.sortOrder) ? entry.sortOrder : index,
          coverUrl: entry.coverUrl || ""
        }));
      const playlistJobs = [];
      const regularBrands = [];
      for (const brand of brands) {
        const playlistItems = (brand.media || []).filter(item => window.cmYouTube?.parse(item.file)?.kind === 'playlist');
        for (const item of playlistItems) playlistJobs.push({ brand, item });
        const ordinaryMedia = (brand.media || []).filter(item => window.cmYouTube?.parse(item.file)?.kind !== 'playlist');
        if (ordinaryMedia.length || !playlistItems.length) regularBrands.push({ ...brand, media: ordinaryMedia });
      }
      portfolioData = sortBrands(regularBrands);
      // Establish loading state before showing any category; no misleading empty section.
      for (const { brand } of playlistJobs) {
        const cat = categoryIdFor(brand);
        pendingPlaylistsByCategory.set(cat, (pendingPlaylistsByCategory.get(cat) || 0) + 1);
      }
      renderCategoryGuide();
      document.getElementById("portfolio-groups")?.replaceChildren();
      preloaderPromise.then(restoreViewFromUrl);
      for (const { brand, item } of playlistJobs) {
        // Separate requests: discovering one playlist cannot hide another category.
        discoverPlaylistVideos(brand, item, true);
      }
    } catch (error) {
      console.error("Unable to load the published CMS snapshot", error);
      portfolioData = [];
      renderCategoryGuide();
      document.getElementById("portfolio-groups")?.replaceChildren();
      preloaderPromise.then(restoreViewFromUrl);
    }
  })();
});
