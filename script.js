/* ============================================================
   GOKULDASS V — PORTFOLIO JAVASCRIPT
   Particles, Animations, Typewriter, Scroll Effects
   ============================================================ */

"use strict";

/* ────────────────────────────────────────────────────────────
   PRELOADER (defers cleanly when Cinematic AI Intro is active)
   ──────────────────────────────────────────────────────────── */
(function initPreloader() {
  const preloader = document.getElementById("preloader");
  const fill = document.getElementById("preloaderFill");
  if (!preloader || !fill) {
    triggerInitialAnimations();
    return;
  }

  // If the AI intro will run this session, skip the legacy preloader immediately
  let introSeen = false;
  try {
    introSeen = sessionStorage.getItem("gv_mass_intro_seen") === "1";
  } catch {
    introSeen = false;
  }

  if (!introSeen && document.getElementById("aiIntro")) {
    preloader.classList.add("hidden");
    return;
  }

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 22 + 12;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      setTimeout(() => {
        preloader.classList.add("hidden");
        document.body.style.overflow = "";
        triggerInitialAnimations();
      }, 250);
    }
    fill.style.width = progress + "%";
  }, 60);

  document.body.style.overflow = "hidden";
})();

/* ────────────────────────────────────────────────────────────
   CUSTOM CURSOR
   ──────────────────────────────────────────────────────────── */
(function initCursor() {
  const dot = document.getElementById("cursorDot");
  const outline = document.getElementById("cursorOutline");
  if (!dot || !outline) return;

  let outlineX = 0, outlineY = 0;
  let dotX = 0, dotY = 0;

  document.addEventListener("mousemove", (e) => {
    dotX = e.clientX;
    dotY = e.clientY;
    dot.style.left = dotX + "px";
    dot.style.top = dotY + "px";
  });

  function animateOutline() {
    outlineX += (dotX - outlineX) * 0.12;
    outlineY += (dotY - outlineY) * 0.12;
    outline.style.left = outlineX + "px";
    outline.style.top = outlineY + "px";
    requestAnimationFrame(animateOutline);
  }
  animateOutline();

  document.querySelectorAll("a, button, [data-cursor]").forEach((el) => {
    el.addEventListener("mouseenter", () => outline.classList.add("expanded"));
    el.addEventListener("mouseleave", () => outline.classList.remove("expanded"));
  });
})();

/* ────────────────────────────────────────────────────────────
   INTERACTIVE NEURAL NETWORK CANVAS
   Acid Lime (#C8FF3E) nodes, thin animated synaptic links,
   travelling data signals, cursor response & mobile/reduced-motion support
   ──────────────────────────────────────────────────────────── */
(function initParticles() {
  const canvas = document.getElementById("particles-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  let width = 0;
  let height = 0;
  let nodeCount = 68;
  let linkDist = 148;
  let maxSignals = 16;

  function computeConfig() {
    if (window.innerWidth < 640) {
      nodeCount = 28;
      linkDist = 112;
      maxSignals = 7;
    } else if (window.innerWidth < 1024) {
      nodeCount = 44;
      linkDist = 132;
      maxSignals = 11;
    } else {
      nodeCount = 68;
      linkDist = 148;
      maxSignals = 16;
    }
  }

  const nodes = [];
  const signals = [];

  function createNode() {
    const isCyan = Math.random() > 0.22;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.34,
      vy: (Math.random() - 0.5) * 0.34,
      baseSize: isCyan ? Math.random() * 1.4 + 1.15 : Math.random() * 1.2 + 0.9,
      alpha: isCyan ? Math.random() * 0.38 + 0.42 : Math.random() * 0.28 + 0.28,
      pulse: 0, // lights up briefly when a data signal arrives
      phase: Math.random() * Math.PI * 2,
      color: isCyan ? "200, 255, 62" : "229, 231, 235",
    };
  }

  function resize() {
    computeConfig();
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Grow or trim nodes smoothly on resize
    while (nodes.length < nodeCount) nodes.push(createNode());
    if (nodes.length > nodeCount) nodes.length = nodeCount;
    nodes.forEach((n) => {
      if (n.x > width) n.x = Math.random() * width;
      if (n.y > height) n.y = Math.random() * height;
    });
  }
  resize();
  window.addEventListener("resize", resize);

  let mouseX = -9999;
  let mouseY = -9999;
  let mouseActive = false;

  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    mouseActive = true;
  }, { passive: true });

  document.addEventListener("mouseleave", () => {
    mouseActive = false;
  });

  window.addEventListener("touchmove", (e) => {
    if (e.touches && e.touches[0]) {
      mouseX = e.touches[0].clientX;
      mouseY = e.touches[0].clientY;
      mouseActive = true;
    }
  }, { passive: true });

  window.addEventListener("touchend", () => {
    mouseActive = false;
  }, { passive: true });

  // Spawn a travelling data signal pulse between two connected neurons
  function spawnSignal(activeEdges) {
    if (!activeEdges.length || signals.length >= maxSignals) return;
    const edge = activeEdges[Math.floor(Math.random() * activeEdges.length)];
    const reverse = Math.random() > 0.5;
    signals.push({
      from: reverse ? edge.b : edge.a,
      to: reverse ? edge.a : edge.b,
      progress: 0,
      speed: Math.random() * 0.011 + 0.0085,
      color: Math.random() > 0.25 ? "200, 255, 62" : "245, 245, 247",
    });
  }

  let nextSignalTime = performance.now() + 260;

  function renderFrame(now, animate) {
    ctx.clearRect(0, 0, width, height);

    const activeEdges = [];
    const cursorRadius = 175;

    // 1. Update node drift + gentle cursor responsiveness
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (animate) {
        n.x += n.vx;
        n.y += n.vy;
        n.phase += 0.018;

        if (n.x < 0) { n.x = 0; n.vx *= -1; }
        else if (n.x > width) { n.x = width; n.vx *= -1; }
        if (n.y < 0) { n.y = 0; n.vy *= -1; }
        else if (n.y > height) { n.y = height; n.vy *= -1; }

        if (n.pulse > 0) n.pulse = Math.max(0, n.pulse - 0.028);

        if (mouseActive) {
          const dx = mouseX - n.x;
          const dy = mouseY - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < cursorRadius && dist > 18) {
            // Subtle magnetic pull toward cursor without clumping
            const pull = (1 - dist / cursorRadius) * 0.012;
            n.x += dx * pull;
            n.y += dy * pull;
          }
        }
      }
    }

    // 2. Draw thin animated synaptic lines between nearby nodes
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < linkDist) {
          const proximity = 1 - dist / linkDist;
          let boost = 0;
          if (mouseActive) {
            const mx = (a.x + b.x) * 0.5 - mouseX;
            const my = (a.y + b.y) * 0.5 - mouseY;
            const mDist = Math.hypot(mx, my);
            if (mDist < cursorRadius) {
              boost = (1 - mDist / cursorRadius) * 0.28;
            }
          }

          ctx.beginPath();
          ctx.strokeStyle = `rgba(200, 255, 62, ${(proximity * 0.14 + boost * proximity).toFixed(3)})`;
          ctx.lineWidth = boost > 0.05 ? 0.95 : 0.65;
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          if (proximity > 0.18) activeEdges.push({ a, b });
        }
      }
    }

    // 3. Faint interactive cursor-to-node synaptic web
    if (animate && mouseActive) {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const d = Math.hypot(mouseX - n.x, mouseY - n.y);
        if (d < cursorRadius) {
          const strength = 1 - d / cursorRadius;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(200, 255, 62, ${(strength * 0.22).toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.moveTo(mouseX, mouseY);
          ctx.lineTo(n.x, n.y);
          ctx.stroke();
        }
      }
    }

    // 4. Spawn and animate glowing data signals travelling along synaptic lines
    if (animate && now >= nextSignalTime) {
      spawnSignal(activeEdges);
      nextSignalTime = now + (window.innerWidth < 640 ? 620 : 320) + Math.random() * 280;
    }

    for (let s = signals.length - 1; s >= 0; s--) {
      const sig = signals[s];
      sig.progress += sig.speed;
      if (sig.progress >= 1) {
        sig.to.pulse = 1; // fire destination neuron activation halo
        signals.splice(s, 1);
        continue;
      }

      const x = sig.from.x + (sig.to.x - sig.from.x) * sig.progress;
      const y = sig.from.y + (sig.to.y - sig.from.y) * sig.progress;
      const tailT = Math.max(0, sig.progress - 0.18);
      const tx = sig.from.x + (sig.to.x - sig.from.x) * tailT;
      const ty = sig.from.y + (sig.to.y - sig.from.y) * tailT;

      const grad = ctx.createLinearGradient(x, y, tx, ty);
      grad.addColorStop(0, `rgba(${sig.color}, 0.92)`);
      grad.addColorStop(1, "rgba(200, 255, 62, 0)");

      ctx.beginPath();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.9;
      ctx.moveTo(x, y);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      // Signal head packet glow
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(248, 250, 252, 0.95)`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x, y, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200, 255, 62, 0.24)`;
      ctx.fill();
    }

    // 5. Draw neural network nodes & active halo pulses
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const breathe = animate ? Math.sin(n.phase) * 0.12 + 1 : 1;
      const nearMouse =
        mouseActive && Math.hypot(mouseX - n.x, mouseY - n.y) < cursorRadius ? 1 : 0;
      const radius = n.baseSize * breathe + n.pulse * 1.6 + nearMouse * 0.65;

      // Halo glow on activated or hovered neurons
      if (n.pulse > 0.05 || nearMouse) {
        const haloAlpha = Math.min(0.42, n.pulse * 0.36 + nearMouse * 0.16);
        ctx.beginPath();
        ctx.arc(n.x, n.y, radius * 3.4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 255, 62, ${haloAlpha.toFixed(3)})`;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
      ctx.fillStyle =
        n.pulse > 0.25
          ? `rgba(248, 250, 252, ${Math.min(1, n.alpha + n.pulse * 0.5).toFixed(3)})`
          : `rgba(${n.color}, ${Math.min(0.95, n.alpha + nearMouse * 0.22).toFixed(3)})`;
      ctx.fill();
    }

    if (animate) {
      requestAnimationFrame((t) => renderFrame(t, true));
    }
  }

  if (prefersReduced) {
    renderFrame(performance.now(), false);
    window.addEventListener("resize", () => renderFrame(performance.now(), false));
  } else {
    requestAnimationFrame((t) => renderFrame(t, true));
  }
})();

/* ────────────────────────────────────────────────────────────
   TYPEWRITER EFFECT
   ──────────────────────────────────────────────────────────── */
(function initTypewriter() {
  const el = document.getElementById("typewriter");
  if (!el) return;

  const texts = [
    "AI & Data Science Student",
    "Python Developer",
    "Machine Learning Enthusiast",
    "Problem Solver",
    "Future Software Engineer",
  ];

  let textIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let delay = 100;

  function tick() {
    const current = texts[textIdx];
    if (isDeleting) {
      el.textContent = current.substring(0, charIdx - 1);
      charIdx--;
      delay = 50;
    } else {
      el.textContent = current.substring(0, charIdx + 1);
      charIdx++;
      delay = 100;
    }

    if (!isDeleting && charIdx === current.length) {
      delay = 1800;
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      textIdx = (textIdx + 1) % texts.length;
      delay = 400;
    }

    setTimeout(tick, delay);
  }
  tick();
})();

/* ────────────────────────────────────────────────────────────
   NAVBAR — Scroll + Active Link
   ──────────────────────────────────────────────────────────── */
(function initNavbar() {
  const navbar = document.getElementById("navbar");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section[id]");
  const hamburger = document.getElementById("hamburger");
  const navLinksContainer = document.getElementById("navLinks");
  const backToTop = document.getElementById("backToTop");

  window.addEventListener("scroll", () => {
    const scrollY = window.scrollY;

    // Scrolled class
    if (scrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }

    // Back to top
    if (scrollY > 400) {
      backToTop.classList.add("visible");
    } else {
      backToTop.classList.remove("visible");
    }

    // Active section detection
    let currentSection = "";
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 100;
      if (scrollY >= sectionTop) {
        currentSection = section.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("href") === "#" + currentSection) {
        link.classList.add("active");
      }
    });
  });

  // Back to top click
  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Hamburger
  if (hamburger && navLinksContainer) {
    hamburger.addEventListener("click", () => {
      hamburger.classList.toggle("open");
      navLinksContainer.classList.toggle("open");
    });

    // Close on nav link click
    navLinksContainer.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        hamburger.classList.remove("open");
        navLinksContainer.classList.remove("open");
      });
    });
  }
})();

/* ────────────────────────────────────────────────────────────
   SCROLL ANIMATIONS (AOS-like)
   ──────────────────────────────────────────────────────────── */
function triggerInitialAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = parseInt(el.dataset.aosDelay || "0");
          setTimeout(() => {
            el.classList.add("animated");

            // Trigger skill bars if inside skills section
            const fills = el.querySelectorAll(".skill-fill");
            fills.forEach((fill) => {
              fill.style.width = fill.dataset.width + "%";
            });
          }, delay);
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
  );

  document.querySelectorAll("[data-aos]").forEach((el) => observer.observe(el));

  // Also observe skill fills not inside aos elements (direct triggers)
  const skillObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll(".skill-fill").forEach((fill) => {
            fill.style.width = fill.dataset.width + "%";
          });
          skillObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  document.querySelectorAll(".skill-category").forEach((el) => skillObserver.observe(el));
}

/* ────────────────────────────────────────────────────────────
   COUNTER ANIMATION
   ──────────────────────────────────────────────────────────── */
(function initCounters() {
  const counters = document.querySelectorAll(".stat-number[data-target]");
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = +el.dataset.target;
          const duration = 1500;
          const step = target / (duration / 16);
          let current = 0;

          const update = () => {
            current += step;
            if (current < target) {
              el.textContent = Math.floor(current);
              requestAnimationFrame(update);
            } else {
              el.textContent = target;
            }
          };
          update();
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((c) => observer.observe(c));
})();

/* ────────────────────────────────────────────────────────────
   CONTACT FORM
   ──────────────────────────────────────────────────────────── */
(function initContactForm() {
  const form = document.getElementById("contactForm");
  const alert = document.getElementById("formAlert");
  const submitBtn = document.getElementById("contact-submit");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const subject = document.getElementById("contact-subject").value.trim();
    const message = document.getElementById("contact-message").value.trim();

    if (!name || !email || !subject || !message) {
      showAlert("Please fill in all fields.", "error");
      return;
    }

    if (!isValidEmail(email)) {
      showAlert("Please enter a valid email address.", "error");
      return;
    }

    // Simulate sending
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Sending...</span>';
    submitBtn.disabled = true;

    setTimeout(() => {
      submitBtn.innerHTML = '<i class="fas fa-check"></i> <span>Message Sent!</span>';
      showAlert("🎉 Thank you! Your message has been received. I'll get back to you soon.", "success");
      form.reset();

      setTimeout(() => {
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> <span>Send Message</span>';
        submitBtn.disabled = false;
      }, 3000);
    }, 1800);
  });

  function showAlert(msg, type) {
    alert.textContent = msg;
    alert.className = `form-alert show ${type}`;
    setTimeout(() => { alert.className = "form-alert"; }, 6000);
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
})();

/* ────────────────────────────────────────────────────────────
   SKILLS — Observe and animate
   ──────────────────────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  // Tiny fade-in for page elements already in view on load (post-preloader)
  setTimeout(() => {
    triggerInitialAnimations();
  }, 100);
});

/* ────────────────────────────────────────────────────────────
   SMOOTH HOVER GLOW on cards (Project, Skill, Strength, Info)
   ──────────────────────────────────────────────────────────── */
document.querySelectorAll(".project-card, .skill-category, .strength-card, .about-info-card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty("--mouse-x", x + "%");
    card.style.setProperty("--mouse-y", y + "%");
  });
});

/* -- 3D TILT on cards -- */
(function(){
  document.querySelectorAll(".project-card,.strength-card,.skill-category").forEach(function(el){
    var isFeatured = el.classList.contains("fp-featured");
    var isProject = el.classList.contains("fp-card");
    var maxTilt = isFeatured ? 1.8 : (isProject ? 3.2 : 6);
    var lift = isFeatured ? -4 : -6;
    el.addEventListener("mousemove",function(e){
      var r=el.getBoundingClientRect();
      var dx=(e.clientX-r.left-r.width/2)/(r.width/2);
      var dy=(e.clientY-r.top-r.height/2)/(r.height/2);
      el.style.transform="perspective(1000px) rotateX("+(-dy*maxTilt)+"deg) rotateY("+(dx*maxTilt)+"deg) translateY("+lift+"px)";
      el.style.transition="transform 0.12s ease";
    });
    el.addEventListener("mouseleave",function(){
      el.style.transform="";
      el.style.transition="transform 0.45s cubic-bezier(0.22,1,0.36,1)";
    });
  });
})();

/* -- CURSOR MICRO-SPARKS (Matte Carbon & Acid Lime palette) -- */
(function(){
  if(window.innerWidth<768)return;
  var colors=["#C8FF3E","#A3E635","#E8FF9E","#F5F5F7"];
  document.addEventListener("mousemove",function(e){
    if(Math.random()>0.18)return;
    var s=document.createElement("div");
    var sz=(Math.random()*3.5+1.5);
    s.style.cssText="position:fixed;pointer-events:none;border-radius:50%;z-index:9997;left:"+e.clientX+"px;top:"+e.clientY+"px;width:"+sz+"px;height:"+sz+"px;background:"+colors[Math.floor(Math.random()*colors.length)]+";animation:sparkFade 0.7s ease forwards;";
    document.body.appendChild(s);
    setTimeout(function(){s.remove();},700);
  });
})();

/* -- MAGNETIC BUTTONS -- */
(function(){
  if(window.innerWidth<768)return;
  document.querySelectorAll(".btn-primary,.btn-secondary,.nav-cta").forEach(function(btn){
    btn.addEventListener("mousemove",function(e){
      var r=btn.getBoundingClientRect();
      var dx=(e.clientX-r.left-r.width/2)*0.25;
      var dy=(e.clientY-r.top-r.height/2)*0.25;
      btn.style.transform="translate("+dx+"px,"+dy+"px)";
      btn.style.transition="transform 0.1s ease";
    });
    btn.addEventListener("mouseleave",function(){
      btn.style.transform="";
      btn.style.transition="transform 0.5s cubic-bezier(0.23,1,0.32,1)";
    });
  });
})();

/* -- RIPPLE CLICK -- */
(function(){
  document.querySelectorAll(".btn").forEach(function(btn){
    btn.style.overflow="hidden";
    btn.addEventListener("click",function(e){
      var r=btn.getBoundingClientRect();
      var size=Math.max(r.width,r.height)*2;
      var rpl=document.createElement("span");
      rpl.style.cssText="position:absolute;border-radius:50%;pointer-events:none;background:rgba(255,255,255,0.25);transform:scale(0);animation:rippleAnim 0.7s linear;width:"+size+"px;height:"+size+"px;left:"+(e.clientX-r.left-size/2)+"px;top:"+(e.clientY-r.top-size/2)+"px;";
      btn.appendChild(rpl);
      setTimeout(function(){rpl.remove();},700);
    });
  });
})();

/* -- SCROLL PROGRESS BAR -- */
(function(){
  var bar=document.createElement("div");
  bar.style.cssText="position:fixed;top:0;left:0;height:2px;z-index:2000;background:linear-gradient(90deg,#A3E635,#C8FF3E,#F5F5F7);width:0%;transition:width 0.12s linear;box-shadow:0 0 10px rgba(200,255,62,0.48);";
  document.body.appendChild(bar);
  window.addEventListener("scroll",function(){
    var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    var pct = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    bar.style.width = pct + "%";
  });
})();

/* ============================================================
   CINEMATIC JS PACK
   Cursor Spotlight, Hero 3D Parallax & Scroll Zoom-Out,
   Scroll-Lit Timeline Beam, Ambient Click Shockwave
   ============================================================ */
(function initCinematicEffects() {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isDesktop = window.innerWidth >= 768;

  /* -- 1. Smooth Cursor Spotlight Beam -- */
  const spotlight = document.getElementById("cursorSpotlight");
  if (spotlight && isDesktop && !prefersReduced) {
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;

    document.addEventListener("mousemove", (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      spotlight.classList.add("active");
    });

    document.addEventListener("mouseleave", () => {
      spotlight.classList.remove("active");
    });

    function animateSpotlight() {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      spotlight.style.transform = `translate(${currentX}px, ${currentY}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateSpotlight);
    }
    animateSpotlight();
  }

  /* -- 2. Hero 3D Mouse Parallax Depth -- */
  const hero = document.getElementById("home");
  const heroVisual = document.querySelector(".hero-visual");
  const lightBeams = document.querySelector(".hero-light-beams");
  const floatingCards = document.querySelectorAll(".floating-card");

  if (hero && heroVisual && isDesktop && !prefersReduced) {
    let px = 0, py = 0;
    let tx = 0, ty = 0;

    hero.addEventListener("mousemove", (e) => {
      const rect = hero.getBoundingClientRect();
      tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    });

    hero.addEventListener("mouseleave", () => {
      tx = 0;
      ty = 0;
    });

    function animateParallax() {
      px += (tx - px) * 0.06;
      py += (ty - py) * 0.06;

      heroVisual.style.transform = `perspective(1200px) rotateY(${px * 3.2}deg) rotateX(${-py * 2.5}deg) translate3d(${px * 6}px, ${py * 5}px, 0)`;

      if (lightBeams) {
        lightBeams.style.transform = `translate3d(${-px * 18}px, ${-py * 10}px, 0)`;
      }

      floatingCards.forEach((card, idx) => {
        const depth = (idx + 1) * 8;
        card.style.marginLeft = `${px * depth}px`;
        card.style.marginTop = `${py * (depth * 0.7)}px`;
      });

      requestAnimationFrame(animateParallax);
    }
    animateParallax();
  }

  /* -- 3. Hero Scroll Camera Zoom-Out & Scene Fade -- */
  const heroContainer = document.querySelector(".hero-container");
  const timelineItems = document.querySelector(".timeline-items");

  function updateScrollCinema() {
    if (prefersReduced) return;

    // Hero scene depth transition on scroll
    if (hero && heroContainer) {
      const heroHeight = hero.offsetHeight || window.innerHeight;
      const progress = Math.min(Math.max(window.scrollY / heroHeight, 0), 1);
      const scale = 1 - progress * 0.07;
      const translateY = progress * 55;
      const opacity = 1 - progress * 0.85;
      heroContainer.style.transform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
      heroContainer.style.opacity = `${Math.max(opacity, 0.15)}`;
    }

    // Scroll-lit timeline beam
    if (timelineItems) {
      const rect = timelineItems.getBoundingClientRect();
      const triggerStart = window.innerHeight * 0.8;
      const totalDist = rect.height + window.innerHeight * 0.25;
      const raw = (triggerStart - rect.top) / totalDist;
      const pct = Math.min(Math.max(raw * 100, 0), 100);
      timelineItems.style.setProperty("--timeline-progress", `${pct}%`);
    }
  }

  window.addEventListener("scroll", updateScrollCinema, { passive: true });
  updateScrollCinema();

  /* -- 4. Ambient Click Shockwave -- */
  if (!prefersReduced) {
    document.addEventListener("click", (e) => {
      if (e.target.closest("#projectModal, #certificateModal")) return;
      const wave = document.createElement("div");
      wave.className = "cinema-shockwave";
      wave.style.left = `${e.clientX}px`;
      wave.style.top = `${e.clientY}px`;
      document.body.appendChild(wave);
      setTimeout(() => wave.remove(), 750);
    });
  }
})();

/* ============================================================
   FEATURED PROJECTS — Data, Interactive Filters & Details Modal
   NOTE: Add verified repository or live demo URLs to githubUrl /
   liveUrl below whenever available. Leave null to keep hidden.
   ============================================================ */
(function initFeaturedProjects() {
  const PROJECTS_DATA = {
    "learn-hub": {
      title: "Learn Hub – AI-Powered Digital Learning Platform",
      category: "Artificial Intelligence | Full Stack Development",
      status: "Presented & Active",
      statusClass: "status-featured",
      image: "assets/projects/learn-hub.jpg",
      imageAlt: "Learn Hub AI-powered multilingual digital learning platform dashboard concept",
      githubUrl: null,
      liveUrl: null,
      achievement:
        "Presented the Learn Hub research paper at ICSIET 2026 and presented the digital learning platform project at CMR THINKFEST 3.0, a national-level project competition in Hyderabad.",
      notice: null,
      overview:
        "An intelligent multilingual digital learning platform designed to improve educational accessibility for rural students. The platform connects students, teachers and parents through interactive learning tools, AI-assisted tutoring and personalized educational resources.",
      problem:
        "Rural students often face language barriers, limited access to personalized tutoring, and unreliable connectivity — making it difficult to keep up with modern digital education.",
      solution:
        "A unified multilingual platform combining an AI Study Buddy chatbot, RAG-based document interaction, role-specific dashboards for students, teachers and parents, interactive STEM tools, and offline curriculum fallback mechanisms.",
      featuresLabel: "Key Features",
      features: [
        "Multilingual support for six languages",
        "AI-powered Study Buddy chatbot",
        "Student, teacher and parent dashboards",
        "RAG-based document interaction",
        "Interactive quizzes and gamification",
        "AI flashcards and voice-based viva practice",
        "Interactive STEM simulations",
        "Offline curriculum fallback mechanisms",
      ],
      stackLabel: "Technology Stack",
      stack: [
        { name: "Python", icon: "fab fa-python" },
        { name: "Flask", icon: "fas fa-flask" },
        { name: "SQLite", icon: "fas fa-database" },
        { name: "SQLAlchemy", icon: "fas fa-layer-group" },
        { name: "Gemini API", icon: "fas fa-wand-magic-sparkles" },
        { name: "RAG", icon: "fas fa-book-open" },
        { name: "HTML5", icon: "fab fa-html5" },
        { name: "CSS3", icon: "fab fa-css3-alt" },
        { name: "JavaScript", icon: "fab fa-js" },
        { name: "HTML5 Canvas", icon: "fas fa-shapes" },
      ],
      plannedLabel: null,
      plannedStack: [],
      statusDetail:
        "Active project showcased at ICSIET 2026 (research paper presentation) and CMR THINKFEST 3.0 (national-level competition in Hyderabad).",
      enhancements: [
        "Expand offline-first syncing and downloadable lesson packs",
        "Broaden adaptive learning analytics for teachers and parents",
        "Add additional regional language voice-viva models",
      ],
    },
    "real-estate": {
      title: "Real Estate Management System",
      category: "Full Stack Web Development",
      status: "Completed",
      statusClass: "status-complete",
      image: "assets/projects/real-estate.jpg",
      imageAlt: "Real Estate Management System modern property listing and dashboard concept",
      githubUrl: null,
      liveUrl: null,
      achievement: null,
      notice: null,
      overview:
        "A responsive full-stack real estate management platform designed to simplify property listing, property management and customer enquiries through a centralized digital system.",
      problem:
        "Managing property listings, user enquiries and administrative updates manually or across disconnected tools slows down workflows for both buyers and property administrators.",
      solution:
        "A centralized full-stack web application with role-based access control, dedicated admin and user dashboards, search and filtering, REST API integration, and MongoDB persistence backed by an in-memory fallback.",
      featuresLabel: "Key Features",
      features: [
        "User registration and authentication",
        "Admin and user dashboards",
        "Property listing and management",
        "Property search and filtering",
        "Customer enquiry management",
        "Role-based access control",
        "REST API integration",
        "MongoDB storage with in-memory fallback",
      ],
      stackLabel: "Technology Stack",
      stack: [
        { name: "HTML5", icon: "fab fa-html5" },
        { name: "CSS3", icon: "fab fa-css3-alt" },
        { name: "JavaScript", icon: "fab fa-js" },
        { name: "Bootstrap 5", icon: "fab fa-bootstrap" },
        { name: "Node.js", icon: "fab fa-node-js" },
        { name: "Express.js", icon: "fas fa-server" },
        { name: "MongoDB", icon: "fas fa-database" },
        { name: "REST APIs", icon: "fas fa-plug" },
      ],
      plannedLabel: null,
      plannedStack: [],
      statusDetail:
        "Completed full-stack web application with authentication, role-based dashboards, REST API integration, and MongoDB storage with in-memory fallback.",
      enhancements: [
        "Add interactive map-based property discovery",
        "Enable saved favourites and automated enquiry notifications",
        "Expand cloud media storage for multi-image property galleries",
      ],
    },
    "smart-plant-detector": {
      title: "Smart Plant Disease Detector",
      category: "Artificial Intelligence | Agricultural Technology",
      status: "Frontend Prototype",
      statusClass: "status-prototype",
      image: "assets/projects/smart-plant-detector.jpg",
      imageAlt: "Smart Plant Disease Detector leaf scanning and agricultural health dashboard concept",
      githubUrl: null,
      liveUrl: null,
      achievement: null,
      notice:
        "Transparency note: The current implementation is a frontend prototype using simulated AI analysis for demonstration. Live CNN/TensorFlow prediction via a Flask backend is planned for a future phase.",
      overview:
        "A smart agricultural frontend application designed to support plant disease identification through image uploads and an interactive analysis interface. The application is structured for future integration with a machine learning prediction model.",
      problem:
        "Delayed identification of crop diseases can reduce yield and cause avoidable losses, especially when accessible diagnostic tools are not readily available.",
      solution:
        "An intuitive, responsive web interface where users upload leaf images, preview them, view an interactive analysis result dashboard, and read disease information and care recommendations — ready to connect to a trained ML API.",
      featuresLabel: "Key Features",
      features: [
        "Plant leaf image upload",
        "Image preview functionality",
        "Simulated AI analysis (frontend demonstration)",
        "Interactive result dashboard",
        "Plant disease information",
        "Plant care recommendations",
        "Responsive user interface",
      ],
      stackLabel: "Implemented Technologies (Current Frontend)",
      stack: [
        { name: "HTML5", icon: "fab fa-html5" },
        { name: "CSS3", icon: "fab fa-css3-alt" },
        { name: "JavaScript", icon: "fab fa-js" },
      ],
      plannedLabel: "Planned AI Integration",
      plannedStack: [
        { name: "Python", icon: "fab fa-python" },
        { name: "Flask REST API", icon: "fas fa-flask" },
        { name: "TensorFlow", icon: "fas fa-brain" },
        { name: "Keras", icon: "fas fa-network-wired" },
        { name: "CNN", icon: "fas fa-eye" },
        { name: "PlantVillage Dataset", icon: "fas fa-leaf" },
      ],
      statusDetail:
        "Frontend prototype completed with upload, preview, simulated analysis flow, and responsive dashboard. Backend ML inference is not yet implemented and is listed under Planned AI Integration.",
      enhancements: [
        "Train and evaluate a CNN classifier on the PlantVillage dataset",
        "Deploy a Flask REST API to replace simulated frontend analysis",
        "Add multi-language care guidance for local farmers",
      ],
    },
    eventverse: {
      title: "EventVerse – Event Management System",
      category: "Web Application Development",
      status: "Concept & Design",
      statusClass: "status-concept",
      image: "assets/projects/eventverse.jpg",
      imageAlt: "EventVerse centralized event management platform dashboard concept",
      githubUrl: null,
      liveUrl: null,
      achievement: null,
      notice:
        "Status note: EventVerse is currently documented as a system concept and architecture design. Proposed backend and database technologies below should be verified as implemented before being presented as completed functionality.",
      overview:
        "A centralized event management system concept designed to simplify event organization, participant coordination and structured event information management.",
      problem:
        "Coordinating events, participant records and schedules across scattered spreadsheets and messaging threads leads to errors and poor visibility.",
      solution:
        "A structured event management design centering all event details, participant coordination workflows, registration records and dashboard concepts in one unified system.",
      featuresLabel: "Core Features (Concept)",
      features: [
        "Centralized event information",
        "Event organization and coordination",
        "Participant management concept",
        "Structured registration records",
        "Event management dashboard concept",
      ],
      stackLabel: "Current Scope",
      stack: [
        { name: "Application Development", icon: "fas fa-laptop-code" },
        { name: "Information Management", icon: "fas fa-sitemap" },
      ],
      plannedLabel: "Proposed Technology Stack",
      plannedStack: [
        { name: "HTML5", icon: "fab fa-html5" },
        { name: "CSS3", icon: "fab fa-css3-alt" },
        { name: "JavaScript", icon: "fab fa-js" },
        { name: "Bootstrap 5", icon: "fab fa-bootstrap" },
        { name: "Node.js", icon: "fab fa-node-js" },
        { name: "Express.js", icon: "fas fa-server" },
        { name: "MySQL", icon: "fas fa-database" },
        { name: "EJS", icon: "fas fa-file-code" },
      ],
      statusDetail:
        "Concept and design stage. Implementation of the proposed full-stack modules (Node.js, Express.js, MySQL, EJS) is planned/to be verified.",
      enhancements: [
        "Build and verify the core CRUD modules with MySQL and Express.js",
        "Implement role-based organizer and participant views",
        "Add QR check-in and exportable administrative reports",
      ],
    },
    "contactless-doorbell": {
      title: "Contactless Doorbell",
      category: "Embedded Systems | Sensor-Based Technology",
      status: "Hardware Prototype",
      statusClass: "status-prototype",
      image: "assets/projects/contactless-doorbell.jpg",
      imageAlt: "Contactless Doorbell ultrasonic proximity sensor hardware prototype illustration",
      githubUrl: null,
      liveUrl: null,
      achievement: null,
      notice: null,
      overview:
        "A touch-free doorbell prototype that uses ultrasonic distance sensing to detect nearby visitors and automatically activate a doorbell without requiring physical contact.",
      problem:
        "Traditional push-button doorbells require direct physical contact on a frequently touched surface, raising hygiene concerns in homes, clinics and public spaces.",
      solution:
        "A simple ultrasonic sensor-based embedded prototype that measures proximity and triggers hands-free doorbell activation automatically when a visitor approaches.",
      featuresLabel: "Key Features",
      features: [
        "Contactless visitor detection",
        "Ultrasonic distance sensing",
        "Automatic doorbell activation",
        "Hands-free operation",
        "Simple sensor-based automation",
      ],
      stackLabel: "Technology Stack",
      stack: [
        { name: "Ultrasonic Sensor", icon: "fas fa-wave-square" },
        { name: "Embedded Systems", icon: "fas fa-microchip" },
        { name: "Sensor-Based Automation", icon: "fas fa-cogs" },
      ],
      plannedLabel: null,
      plannedStack: [],
      statusDetail:
        "Working hardware prototype demonstrating proximity detection and automatic contactless doorbell activation.",
      enhancements: [
        "Tune detection range and debounce timing to reduce false triggers",
        "Add a compact weather-resistant enclosure for outdoor mounting",
        "Explore low-power battery operation and wireless chime alerts",
      ],
    },
  };

  const filterButtons = document.querySelectorAll(".fp-filter-btn");
  const cards = Array.from(document.querySelectorAll(".fp-card"));
  const emptyState = document.getElementById("fpEmptyState");
  const modal = document.getElementById("projectModal");
  const closeBtn = document.getElementById("pmCloseBtn");
  let lastFocusedTrigger = null;

  // Helper to safely render optional external buttons (GitHub / Live Demo)
  function isValidUrl(url) {
    if (typeof url !== "string" || !url.trim()) return false;
    try {
      const parsed = new URL(url);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }

  function createLinkButton(url, label, iconClass, extraClass) {
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.className = extraClass || "fp-ext-btn";
    a.innerHTML = `<i class="${iconClass}" aria-hidden="true"></i> ${label}`;
    return a;
  }

  // Populate card external links ONLY when valid URLs exist
  Object.entries(PROJECTS_DATA).forEach(([id, project]) => {
    const slot = document.querySelector(`[data-links-for="${id}"]`);
    if (!slot) return;
    if (isValidUrl(project.githubUrl)) {
      slot.appendChild(createLinkButton(project.githubUrl, "GitHub", "fab fa-github"));
    }
    if (isValidUrl(project.liveUrl)) {
      slot.appendChild(createLinkButton(project.liveUrl, "Live Demo", "fas fa-arrow-up-right-from-square"));
    }
  });

  // Update filter counts dynamically
  document.querySelectorAll("[data-count]").forEach((badge) => {
    const key = badge.dataset.count;
    if (key === "all") {
      badge.textContent = cards.length;
    } else {
      badge.textContent = cards.filter((c) =>
        (c.dataset.categories || "").split(",").map((s) => s.trim()).includes(key)
      ).length;
    }
  });

  // Interactive category filtering
  function applyFilter(filterKey) {
    let visibleCount = 0;
    cards.forEach((card, index) => {
      const cats = (card.dataset.categories || "").split(",").map((s) => s.trim());
      const match = filterKey === "all" || cats.includes(filterKey);

      card.classList.remove("is-filtering-in");
      if (match) {
        card.classList.remove("is-hidden");
        card.classList.add("animated");
        void card.offsetWidth; // trigger reflow for smooth re-entry animation
        card.style.animationDelay = `${index * 45}ms`;
        card.classList.add("is-filtering-in");
        visibleCount++;
      } else {
        card.classList.add("is-hidden");
      }
    });

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      applyFilter(btn.dataset.filter || "all");
    });
  });

  // Modal helpers
  function fillTechContainer(container, items, isPlanned) {
    container.innerHTML = "";
    items.forEach((item) => {
      const span = document.createElement("span");
      span.className = isPlanned ? "tech-tag tech-planned" : "tech-tag";
      const icon = document.createElement("i");
      icon.className = item.icon;
      icon.setAttribute("aria-hidden", "true");
      span.appendChild(icon);
      span.appendChild(document.createTextNode(" " + item.name));
      container.appendChild(span);
    });
  }

  function openModal(projectId, triggerEl) {
    const data = PROJECTS_DATA[projectId];
    if (!data || !modal) return;
    lastFocusedTrigger = triggerEl || document.activeElement;

    const img = document.getElementById("pmImage");
    img.src = data.image;
    img.alt = data.imageAlt;

    document.getElementById("pmCategory").textContent = data.category;
    const statusEl = document.getElementById("pmStatus");
    statusEl.className = `fp-status ${data.statusClass}`;
    statusEl.innerHTML = `<span class="status-dot"></span>${data.status}`;

    document.getElementById("pmTitle").textContent = data.title;
    document.getElementById("pmOverview").textContent = data.overview;
    document.getElementById("pmProblem").textContent = data.problem;
    document.getElementById("pmSolution").textContent = data.solution;
    document.getElementById("pmFeaturesLabel").textContent = data.featuresLabel;
    document.getElementById("pmStackLabel").textContent = data.stackLabel;
    document.getElementById("pmStatusDetail").textContent = data.statusDetail;

    const achWrap = document.getElementById("pmAchievement");
    const achText = document.getElementById("pmAchievementText");
    if (data.achievement) {
      achText.textContent = data.achievement;
      achWrap.hidden = false;
    } else {
      achText.textContent = "";
      achWrap.hidden = true;
    }

    const noticeWrap = document.getElementById("pmNotice");
    const noticeText = document.getElementById("pmNoticeText");
    if (data.notice) {
      noticeText.textContent = data.notice;
      noticeWrap.hidden = false;
    } else {
      noticeText.textContent = "";
      noticeWrap.hidden = true;
    }

    const featList = document.getElementById("pmFeatures");
    featList.innerHTML = "";
    data.features.forEach((feat) => {
      const li = document.createElement("li");
      li.innerHTML = '<i class="fas fa-check-circle" aria-hidden="true"></i>';
      const span = document.createElement("span");
      span.textContent = feat;
      li.appendChild(span);
      featList.appendChild(li);
    });

    fillTechContainer(document.getElementById("pmTechStack"), data.stack, false);

    const plannedBlock = document.getElementById("pmPlannedBlock");
    if (data.plannedStack && data.plannedStack.length > 0) {
      document.getElementById("pmPlannedLabel").textContent = data.plannedLabel || "Planned Technologies";
      fillTechContainer(document.getElementById("pmPlannedStack"), data.plannedStack, true);
      plannedBlock.hidden = false;
    } else {
      plannedBlock.hidden = true;
    }

    const enhList = document.getElementById("pmEnhancements");
    enhList.innerHTML = "";
    data.enhancements.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      enhList.appendChild(li);
    });

    const linksWrap = document.getElementById("pmLinks");
    linksWrap.innerHTML = "";
    let hasLinks = false;
    if (isValidUrl(data.githubUrl)) {
      linksWrap.appendChild(createLinkButton(data.githubUrl, "View Repository on GitHub", "fab fa-github", "btn btn-outline"));
      hasLinks = true;
    }
    if (isValidUrl(data.liveUrl)) {
      linksWrap.appendChild(createLinkButton(data.liveUrl, "Open Live Demo", "fas fa-arrow-up-right-from-square", "btn btn-primary"));
      hasLinks = true;
    }
    linksWrap.hidden = !hasLinks;

    // Reset modal scroll and open
    const scrollBox = modal.querySelector(".pm-scroll");
    if (scrollBox) scrollBox.scrollTop = 0;

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal || !modal.classList.contains("open")) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  // Trigger bindings
  document.querySelectorAll("[data-open-project]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.openProject, btn));
  });

  if (modal) {
    modal.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        closeModal();
      });
    });
  }

  // Capturing failsafe so no FX click handler can ever block closing the modal
  document.addEventListener(
    "click",
    (e) => {
      if (!modal || !modal.classList.contains("open")) return;
      if (e.target.closest("#pmCloseBtn, [data-close-modal]")) {
        e.preventDefault();
        closeModal();
      }
    },
    true
  );

  // Keyboard accessibility: Escape to close + focus trap inside modal
  document.addEventListener("keydown", (e) => {
    if (!modal || !modal.classList.contains("open")) return;

    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
      return;
    }

    if (e.key === "Tab") {
      const focusable = modal.querySelectorAll(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();

/* ============================================================
   TECHNICAL SKILLS — Staggered Spring Wave Reveal
   (No percentages / no progress bars)
   ============================================================ */
(function initTechnicalSkills() {
  const skillCards = document.querySelectorAll(".ts-card");
  if (!skillCards.length) return;

  // Assign staggered entrance delays to each tile inside a category card
  skillCards.forEach((card) => {
    card.querySelectorAll(".ts-tile").forEach((tile, index) => {
      tile.style.setProperty("--tile-delay", `${index * 60}ms`);
    });
  });

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    skillCards.forEach((card) => card.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
  );

  skillCards.forEach((card) => observer.observe(card));
})();

/* ============================================================
   EXPERIENCE & CERTIFICATIONS — PDF / Image Preview Modal
   NOTE: Place actual certificate PDF or image files inside
   assets/certificates/ and set fileUrl below to enable the
   "View Certificate" button automatically. Keep null to hide.
   ============================================================ */
(function initCertificatesAndExperience() {
  const CERTIFICATES_DATA = {
    "nextskill-internship": {
      title: "Full Stack Development Internship Certificate",
      issuer: "NextSkill · May 2026 (15 Days)",
      buttonLabel: "View Internship Certificate",
      fileUrl: null, // e.g. "assets/certificates/nextskill-internship.pdf"
      fileType: null, // "pdf" or "image" (auto-detected if null)
    },
    "nptel-hci": {
      title: "Human Computer Interaction (HCI) — 91%",
      issuer: "NPTEL",
      buttonLabel: "View Certificate",
      fileUrl: null, // e.g. "assets/certificates/nptel-hci.pdf"
      fileType: null,
    },
    "nptel-social-networks": {
      title: "Social Networks — 63%",
      issuer: "NPTEL",
      buttonLabel: "View Certificate",
      fileUrl: null, // e.g. "assets/certificates/nptel-social-networks.pdf"
      fileType: null,
    },
    "coursera-excel": {
      title: "Getting Started with Microsoft Excel",
      issuer: "Coursera",
      buttonLabel: "View Certificate",
      fileUrl: null, // e.g. "assets/certificates/coursera-excel.pdf"
      fileType: null,
    },
    "coursera-python": {
      title: "Introduction to Python",
      issuer: "Coursera",
      buttonLabel: "View Certificate",
      fileUrl: null, // e.g. "assets/certificates/coursera-python.pdf"
      fileType: null,
    },
  };

  const modal = document.getElementById("certificateModal");
  const viewer = document.getElementById("cmViewer");
  const titleEl = document.getElementById("cmTitle");
  const issuerEl = document.getElementById("cmIssuer");
  const openExtEl = document.getElementById("cmOpenExternal");
  const closeBtn = document.getElementById("cmCloseBtn");
  let lastTrigger = null;

  function detectType(url, explicitType) {
    if (explicitType === "pdf" || explicitType === "image") return explicitType;
    const clean = url.split("?")[0].split("#")[0].toLowerCase();
    if (clean.endsWith(".pdf")) return "pdf";
    if (/\.(png|jpe?g|webp|gif)$/i.test(clean)) return "image";
    return "pdf";
  }

  function isValidCertPath(url) {
    if (typeof url !== "string") return false;
    const trimmed = url.trim();
    if (!trimmed) return false;
    if (/^(https?:\/\/|\.\/|assets\/|\/)/i.test(trimmed)) return true;
    return /^[a-z0-9._/-]+\.(pdf|png|jpe?g|webp|gif)$/i.test(trimmed);
  }

  // Render View Certificate buttons ONLY when a real fileUrl is configured
  Object.entries(CERTIFICATES_DATA).forEach(([key, cert]) => {
    const slot = document.querySelector(`[data-cert-slot="${key}"]`);
    if (!slot) return;
    if (!isValidCertPath(cert.fileUrl)) {
      slot.hidden = true;
      return;
    }

    slot.hidden = false;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cert-view-btn";
    btn.innerHTML = `<i class="fas fa-file-lines" aria-hidden="true"></i> ${cert.buttonLabel}`;
    btn.addEventListener("click", () => openCertModal(cert, btn));
    slot.appendChild(btn);
  });

  function openCertModal(cert, triggerEl) {
    if (!modal || !viewer || !isValidCertPath(cert.fileUrl)) return;
    lastTrigger = triggerEl || document.activeElement;

    titleEl.textContent = cert.title;
    issuerEl.textContent = cert.issuer;
    openExtEl.href = cert.fileUrl;
    openExtEl.hidden = false;

    viewer.innerHTML = "";
    const type = detectType(cert.fileUrl, cert.fileType);
    if (type === "image") {
      const img = document.createElement("img");
      img.src = cert.fileUrl;
      img.alt = cert.title;
      img.className = "cm-preview-img";
      viewer.appendChild(img);
    } else {
      const frame = document.createElement("iframe");
      frame.src = cert.fileUrl;
      frame.title = cert.title;
      frame.className = "cm-preview-pdf";
      viewer.appendChild(frame);
    }

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (closeBtn) closeBtn.focus();
  }

  function closeCertModal() {
    if (!modal || !modal.classList.contains("open")) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (viewer) viewer.innerHTML = "";
    if (openExtEl) openExtEl.hidden = true;
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  if (modal) {
    modal.querySelectorAll("[data-close-cert-modal]").forEach((el) => {
      el.addEventListener("click", closeCertModal);
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!modal || !modal.classList.contains("open")) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeCertModal();
      return;
    }
    if (e.key === "Tab") {
      const focusable = modal.querySelectorAll(
        'button:not([disabled]), a[href]:not([hidden]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();

/* ============================================================
   MASS CINEMATIC INTRO — Pure Black -> Walking Robot -> Photo + Name ONLY
   Silent (no voice narration) + Persistent Portfolio Guide
   ============================================================ */
(function initCinematicAIIntroAndAssistant() {
  const SESSION_KEY = 'gv_mass_intro_seen';
  const WELCOME_LINE = 'Welcome to Gokuldass Portfolio.';

  const introEl = document.getElementById('aiIntro');
  const flashEl = document.getElementById('aiIntroFlash');
  const stageRobot = document.getElementById('aiStageRobot');
  const stageIdentity = document.getElementById('aiStageIdentity');
  const skipTopBtn = document.getElementById('aiSkipTopBtn');
  const subtitlesEl = document.getElementById('aiSubtitles');
  const subtitleTextEl = document.getElementById('aiSubtitleText');
  const idNameEl = document.getElementById('aiIdName');

  const assistantWrap = document.getElementById('gvAssistant');
  const assistantFab = document.getElementById('gvAiToggle');
  const assistantPanel = document.getElementById('gvAiPanel');
  const assistantClose = document.getElementById('gvAiCloseBtn');
  const assistantMessages = document.getElementById('gvAiMessages');
  const assistantReplay = document.getElementById('gvAiReplayIntro');

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let timers = [];
  let introActive = false;

  function buildMassName() {
    if (!idNameEl) return;
    idNameEl.innerHTML = '';
    [...'GOKULDASS V'].forEach((ch, idx) => {
      const span = document.createElement('span');
      span.className = 'ai-id-char';
      span.style.setProperty('--ci', idx);
      span.innerHTML = ch === ' ' ? '&nbsp;' : ch;
      idNameEl.appendChild(span);
    });
  }
  buildMassName();

  function markSeen() {
    try { sessionStorage.setItem(SESSION_KEY, '1'); } catch {}
  }

  function hasSeen() {
    try { return sessionStorage.getItem(SESSION_KEY) === '1'; } catch { return false; }
  }

  function clearTimers() {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
  }

  function finishIntro(immediate) {
    clearTimers();
    markSeen();
    introActive = false;

    if (subtitlesEl) subtitlesEl.hidden = true;
    if (stageRobot) stageRobot.classList.remove('active', 'is-walking', 'is-stopped');
    if (stageIdentity) stageIdentity.classList.remove('active');
    if (assistantWrap) assistantWrap.classList.add('is-ready');

    const reveal = () => {
      if (introEl) {
        introEl.hidden = true;
        introEl.classList.remove('is-dissolving');
      }
      if (flashEl) flashEl.classList.remove('is-flashing');
      document.body.style.overflow = '';
      if (typeof triggerInitialAnimations === 'function') triggerInitialAnimations();
    };

    if (!introEl || immediate || prefersReduced) {
      reveal();
      return;
    }

    introEl.classList.add('is-dissolving');
    setTimeout(reveal, 760);
  }

  function playMassSequence() {
    if (!introEl) return;
    clearTimers();
    introActive = true;

    introEl.hidden = false;
    introEl.classList.remove('is-dissolving');
    if (flashEl) flashEl.classList.remove('is-flashing');
    if (subtitlesEl) subtitlesEl.hidden = true;
    if (stageIdentity) {
      stageIdentity.classList.remove('active');
      stageIdentity.setAttribute('aria-hidden', 'true');
    }
    if (stageRobot) {
      stageRobot.classList.remove('active', 'is-walking', 'is-stopped');
      stageRobot.setAttribute('aria-hidden', 'true');
    }
    document.body.style.overflow = 'hidden';
    if (assistantWrap) assistantWrap.classList.remove('is-ready');
    if (assistantPanel) {
      assistantPanel.classList.remove('open');
      assistantPanel.setAttribute('aria-hidden', 'true');
      if (assistantFab) assistantFab.setAttribute('aria-expanded', 'false');
    }

    // 0.55s: robot walks forward out of darkness
    timers.push(setTimeout(() => {
      if (!introActive || !stageRobot) return;
      stageRobot.classList.add('active', 'is-walking');
      stageRobot.setAttribute('aria-hidden', 'false');
    }, prefersReduced ? 150 : 550));

    // 3.1s: robot arrives center & displays welcome caption
    timers.push(setTimeout(() => {
      if (!introActive || !stageRobot) return;
      stageRobot.classList.remove('is-walking');
      stageRobot.classList.add('is-stopped');
      if (subtitlesEl && subtitleTextEl) {
        subtitleTextEl.textContent = WELCOME_LINE;
        subtitlesEl.hidden = false;
      }
    }, prefersReduced ? 900 : 3100));

    // 5.65s: energy flash
    timers.push(setTimeout(() => {
      if (!introActive) return;
      if (flashEl) {
        flashEl.classList.remove('is-flashing');
        void flashEl.offsetWidth;
        flashEl.classList.add('is-flashing');
      }
    }, prefersReduced ? 2200 : 5650));

    // 5.85s: MASS ENTRY — Photo + Name ONLY
    timers.push(setTimeout(() => {
      if (!introActive) return;
      if (subtitlesEl) subtitlesEl.hidden = true;
      if (stageRobot) {
        stageRobot.classList.remove('active', 'is-walking', 'is-stopped');
        stageRobot.setAttribute('aria-hidden', 'true');
      }
      buildMassName();
      if (stageIdentity) {
        stageIdentity.classList.add('active');
        stageIdentity.setAttribute('aria-hidden', 'false');
      }
    }, prefersReduced ? 2350 : 5850));

    // 9.35s: smoothly dissolve into portfolio homepage
    timers.push(setTimeout(() => finishIntro(false), prefersReduced ? 4800 : 9350));
  }

  if (skipTopBtn) skipTopBtn.addEventListener('click', () => finishIntro(true));

  document.addEventListener('keydown', (e) => {
    if (introActive && e.key === 'Escape') {
      e.preventDefault();
      finishIntro(true);
    }
  });

  if (introEl && !hasSeen()) {
    playMassSequence();
  } else {
    if (assistantWrap) assistantWrap.classList.add('is-ready');
  }

  /* ============================================================
     PERSISTENT FLOATING PORTFOLIO GUIDE (Silent)
     ============================================================ */
  const GUIDE_RESPONSES = {
    about: {
      section: '#about',
      text: 'Gokuldass V is a 6th-semester B.Tech AI & Data Science student at Dr. N.G.P Institute of Technology (CGPA 8.47, 5th Sem). He transitioned from NEET preparation into software and AI development.',
    },
    projects: {
      section: '#projects',
      text: 'Featured projects include Learn Hub (presented at ICSIET 2026 & CMR THINKFEST 3.0), Real Estate Management System, Smart Plant Disease Detector (frontend prototype), EventVerse (concept & design), and Contactless Doorbell.',
    },
    skills: {
      section: '#skills',
      text: 'Technical skills span Java, Python, C, HTML5, CSS3, JavaScript, Bootstrap 5, Flask, Node.js, Express.js, SQL, MySQL, MongoDB, SQLite, Generative AI, LLMs, RAG, Gemini API, and core CS fundamentals.',
    },
    experience: {
      section: '#experience',
      text: 'Gokuldass completed a 15-day Full Stack Development Internship Training at NextSkill in May 2026, covering responsive frontend interfaces, backend workflows, and web architecture.',
    },
    certifications: {
      section: '#certifications',
      text: 'Certifications include NPTEL Human Computer Interaction (91%), NPTEL Social Networks (63%), and Coursera courses in Microsoft Excel and Introduction to Python.',
    },
    contact: {
      section: '#contact',
      text: 'You can reach Gokuldass via email at gokuldassvgokuldass@gmail.com, on LinkedIn, or through GitHub at github.com/Gokuldass540.',
    },
  };

  function toggleAssistant(forceState) {
    if (!assistantPanel || !assistantFab) return;
    const isOpen = typeof forceState === 'boolean' ? forceState : !assistantPanel.classList.contains('open');
    assistantPanel.classList.toggle('open', isOpen);
    assistantPanel.setAttribute('aria-hidden', String(!isOpen));
    assistantFab.setAttribute('aria-expanded', String(isOpen));
  }

  if (assistantFab) assistantFab.addEventListener('click', () => toggleAssistant());
  if (assistantClose) assistantClose.addEventListener('click', () => toggleAssistant(false));

  document.querySelectorAll('[data-guide-topic]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const entry = GUIDE_RESPONSES[btn.dataset.guideTopic];
      if (!entry) return;
      if (assistantMessages) {
        const bubble = document.createElement('div');
        bubble.className = 'gv-ai-msg';
        bubble.textContent = entry.text;
        assistantMessages.appendChild(bubble);
        assistantMessages.scrollTop = assistantMessages.scrollHeight;
      }
      const target = document.querySelector(entry.section);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  if (assistantReplay) {
    assistantReplay.addEventListener('click', () => {
      playMassSequence();
    });
  }
})();


/* ============================================================
   ULTRA FX PACK — Interactive Effects Engine
   Click Spark Burst, Double-Click Mega Pulse, Scramble Text,
   Floating Section Progress Rail, Ambient Shards,
   Scroll-Velocity Tilt Physics, Cursor Velocity Stretch
   ============================================================ */
(function initUltraFxPack() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktop = window.innerWidth >= 960;

  /* 1. Click Radiating Acid-Lime Spark Burst (Sections 2 -> last only) */
  if (!prefersReduced) {
    document.addEventListener('click', (e) => {
      if (e.target.closest('#home, #projectModal, #certificateModal')) return;
      const palette = ['#C8FF3E', '#A3E635', '#E8FF9E', '#F5F5F7'];
      const count = 9;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const dist = Math.random() * 44 + 24;
        const dot = document.createElement('span');
        dot.className = 'fx-burst-dot';
        dot.style.left = e.clientX + 'px';
        dot.style.top = e.clientY + 'px';
        dot.style.background = palette[i % palette.length];
        dot.style.boxShadow = '0 0 8px ' + palette[i % palette.length];
        dot.style.setProperty('--bx', Math.cos(angle) * dist + 'px');
        dot.style.setProperty('--by', Math.sin(angle) * dist + 'px');
        document.body.appendChild(dot);
        setTimeout(() => dot.remove(), 700);
      }
    });
  }

  /* 2. Double-Click Mega Shockwave Pulse (Sections 2 -> last only) */
  if (!prefersReduced) {
    document.addEventListener('dblclick', (e) => {
      if (e.target.closest('#home, button, a, input, textarea')) return;
      const pulse = document.createElement('div');
      pulse.className = 'fx-pulse-wave';
      pulse.style.left = e.clientX + 'px';
      pulse.style.top = e.clientY + 'px';
      document.body.appendChild(pulse);
      setTimeout(() => pulse.remove(), 980);
    });
  }

  /* 3. Matrix / Cyber Text Scramble on Hover (Nav Links + Logo) */
  if (!prefersReduced && isDesktop) {
    const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/_*';
    document.querySelectorAll('.nav-link').forEach((el) => {
      const original = el.textContent.trim();
      let rafId = null;
      el.addEventListener('mouseenter', () => {
        if (rafId) cancelAnimationFrame(rafId);
        let frame = 0;
        const total = Math.max(12, original.length * 2.2);
        const step = () => {
          frame++;
          el.textContent = original
            .split('')
            .map((ch, idx) => {
              if (ch === ' ') return ' ';
              if (idx < (frame / total) * original.length) return ch;
              return CHARS[Math.floor(Math.random() * CHARS.length)];
            })
            .join('');
          if (frame < total) {
            rafId = requestAnimationFrame(step);
          } else {
            el.textContent = original;
          }
        };
        rafId = requestAnimationFrame(step);
      });
      el.addEventListener('mouseleave', () => {
        if (rafId) cancelAnimationFrame(rafId);
        el.textContent = original;
      });
    });
  }

  /* 4. Floating Right-Edge Section Progress Rail */
  const trackedSections = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'experience', label: 'Experience' },
    { id: 'certifications', label: 'Certifications' },
    { id: 'achievements', label: 'Journey' },
    { id: 'contact', label: 'Contact' },
  ].filter((s) => document.getElementById(s.id));

  if (trackedSections.length) {
    const rail = document.createElement('nav');
    rail.className = 'fx-rail';
    rail.setAttribute('aria-label', 'Section progress');
    const dots = trackedSections.map((sec) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fx-rail-dot';
      btn.dataset.label = sec.label;
      btn.setAttribute('aria-label', 'Jump to ' + sec.label);
      btn.addEventListener('click', () => {
        const target = document.getElementById(sec.id);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      rail.appendChild(btn);
      return { id: sec.id, btn };
    });
    document.body.appendChild(rail);

    const updateRail = () => {
      const heroEl = document.getElementById('home');
      const heroLimit = heroEl ? heroEl.offsetHeight * 0.6 : window.innerHeight * 0.6;
      document.body.classList.toggle('past-hero', window.scrollY > heroLimit);

      let current = trackedSections[0].id;
      const probe = window.scrollY + window.innerHeight * 0.35;
      trackedSections.forEach((sec) => {
        const el = document.getElementById(sec.id);
        if (el && el.offsetTop <= probe) current = sec.id;
      });
      dots.forEach((d) => d.btn.classList.toggle('active', d.id === current));
    };
    window.addEventListener('scroll', updateRail, { passive: true });
    updateRail();
  }

  /* 5. Ambient Drifting Geometric Shards (Desktop only) */
  if (isDesktop && !prefersReduced) {
    const layer = document.createElement('div');
    layer.className = 'fx-shards';
    layer.setAttribute('aria-hidden', 'true');
    const specs = [
      { cls: 'fx-shard-ring', left: '6%', top: '18%', size: 18, dur: '9s' },
      { cls: 'fx-shard-plus', left: '11%', top: '62%', size: 12, dur: '11s' },
      { cls: 'fx-shard-diamond', left: '4%', top: '82%', size: 11, dur: '10s' },
      { cls: 'fx-shard-ring', left: '92%', top: '24%', size: 22, dur: '12s' },
      { cls: 'fx-shard-plus', left: '89%', top: '58%', size: 14, dur: '8.5s' },
      { cls: 'fx-shard-diamond', left: '94%', top: '79%', size: 10, dur: '13s' },
    ];
    specs.forEach((sp, i) => {
      const el = document.createElement('span');
      el.className = 'fx-shard ' + sp.cls;
      el.style.left = sp.left;
      el.style.top = sp.top;
      el.style.width = sp.size + 'px';
      el.style.height = sp.size + 'px';
      el.style.animationDuration = sp.dur;
      el.style.animationDelay = (-i * 1.6) + 's';
      layer.appendChild(el);
    });
    document.body.appendChild(layer);
  }

  /* 6. Kinetic Scroll-Velocity Momentum Skew on Card Grids */
  if (isDesktop && !prefersReduced) {
    const grids = document.querySelectorAll('.about-grid, .ts-grid, .fp-grid, .exp-timeline, .cert-grid, .strengths-grid, .contact-grid');
    grids.forEach((g) => g.classList.add('fx-velocity-target'));
    let lastY = window.scrollY;
    let settleTimer = null;

    window.addEventListener('scroll', () => {
      const currY = window.scrollY;
      const velocity = Math.max(-18, Math.min(18, currY - lastY));
      lastY = currY;
      const skew = (velocity * 0.08).toFixed(2);
      grids.forEach((g) => {
        g.style.transform = 'skewY(' + skew + 'deg)';
      });
      if (settleTimer) clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        grids.forEach((g) => {
          g.style.transform = 'skewY(0deg)';
        });
      }, 95);
    }, { passive: true });
  }

  /* 7. Cursor Outline Velocity Stretch */
  if (isDesktop && !prefersReduced) {
    const outline = document.getElementById('cursorOutline');
    if (outline) {
      let lastX = 0, lastY = 0;
      let idleTimer = null;
      document.addEventListener('mousemove', (e) => {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        const speed = Math.min(Math.hypot(dx, dy), 32);
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        const sx = (1 + speed * 0.016).toFixed(2);
        const sy = Math.max(0.75, 1 - speed * 0.008).toFixed(2);
        outline.style.transform = 'translate(-50%, -50%) rotate(' + angle.toFixed(1) + 'deg) scale(' + sx + ', ' + sy + ')';
        if (idleTimer) clearTimeout(idleTimer);
        idleTimer = setTimeout(() => {
          outline.style.transform = 'translate(-50%, -50%)';
        }, 90);
      }, { passive: true });
    }
  }

  /* 8. Section Tag Cyber Scramble on Hover (Sections 2 -> last) */
  if (!prefersReduced && isDesktop) {
    const HCHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    document.querySelectorAll('.section .section-tag').forEach((tag) => {
      const orig = tag.textContent.trim();
      let rid = null;
      tag.addEventListener('mouseenter', () => {
        if (rid) cancelAnimationFrame(rid);
        let f = 0;
        const tot = Math.max(14, orig.length * 2.5);
        const tick = () => {
          f++;
          tag.textContent = orig.split('').map((ch, idx) => {
            if (ch === ' ') return ' ';
            if (idx < (f / tot) * orig.length) return ch;
            return HCHARS[Math.floor(Math.random() * HCHARS.length)];
          }).join('');
          if (f < tot) rid = requestAnimationFrame(tick);
          else tag.textContent = orig;
        };
        rid = requestAnimationFrame(tick);
      });
      tag.addEventListener('mouseleave', () => {
        if (rid) cancelAnimationFrame(rid);
        tag.textContent = orig;
      });
    });
  }
})();

/* ============================================================
   GTA 6 GAMIFIED EXPLORATION ENGINE (Sections 2 -> Last Only)
   Exploration Stars, XP Bar, 'ZONE UNLOCKED' Toast,
   Target-Lock Card Corners & Floating +XP Popups (100% Silent)
   ============================================================ */
(function initGta6GamifiedMode() {
  const ZONES = [
    { id: 'about', label: 'Origin Story', xp: 100 },
    { id: 'skills', label: 'Tech Arsenal', xp: 150 },
    { id: 'projects', label: 'Projects Vault', xp: 200 },
    { id: 'experience', label: 'Field Experience', xp: 150 },
    { id: 'certifications', label: 'Credentials HQ', xp: 150 },
    { id: 'achievements', label: 'Milestones', xp: 100 },
    { id: 'contact', label: 'Comms Link', xp: 150 },
  ].filter((z) => document.getElementById(z.id));

  if (!ZONES.length) return;
  const maxXP = ZONES.reduce((sum, z) => sum + z.xp, 0);
  const unlocked = new Set();
  let bonusXP = 0;

  // Build bottom-left GTA 6 Exploration HUD (appears only after Hero)
  const hud = document.createElement('aside');
  hud.className = 'gta-hud';
  hud.setAttribute('aria-label', 'Portfolio exploration progress');
  hud.innerHTML =
    '<div class="gta-hud-top">' +
      '<span class="gta-hud-tag">MAP PROGRESS</span>' +
      '<span class="gta-stars" aria-hidden="true">' +
        '<i class="fas fa-star gta-star"></i>' +
        '<i class="fas fa-star gta-star"></i>' +
        '<i class="fas fa-star gta-star"></i>' +
        '<i class="fas fa-star gta-star"></i>' +
        '<i class="fas fa-star gta-star"></i>' +
      '</span>' +
    '</div>' +
    '<div class="gta-zone-name" id="gtaZoneName">EXPLORING...</div>' +
    '<div class="gta-xp-row">' +
      '<span>EXPLORATION XP</span>' +
      '<span class="gta-xp-val" id="gtaXpVal">0 / ' + maxXP + '</span>' +
    '</div>' +
    '<div class="gta-xp-track"><div class="gta-xp-fill" id="gtaXpFill"></div></div>';
  document.body.appendChild(hud);

  const toast = document.createElement('div');
  toast.className = 'gta-toast';
  toast.setAttribute('aria-live', 'polite');
  toast.innerHTML =
    '<div class="gta-toast-kicker" id="gtaToastKicker">ZONE UNLOCKED</div>' +
    '<div class="gta-toast-title" id="gtaToastTitle"></div>' +
    '<div class="gta-toast-xp" id="gtaToastXp"></div>';
  document.body.appendChild(toast);

  const zoneNameEl = document.getElementById('gtaZoneName');
  const xpValEl = document.getElementById('gtaXpVal');
  const xpFillEl = document.getElementById('gtaXpFill');
  const starEls = Array.from(hud.querySelectorAll('.gta-star'));
  const toastKicker = document.getElementById('gtaToastKicker');
  const toastTitle = document.getElementById('gtaToastTitle');
  const toastXp = document.getElementById('gtaToastXp');
  let toastTimer = null;

  function showToast(kicker, title, xpText) {
    toastKicker.textContent = kicker;
    toastTitle.textContent = title;
    toastXp.textContent = xpText;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
  }

  function updateHud(activeLabel) {
    const zoneXP = ZONES.reduce((sum, z) => sum + (unlocked.has(z.id) ? z.xp : 0), 0);
    const total = Math.min(maxXP + 200, zoneXP + bonusXP);
    const pct = Math.min(100, (zoneXP / maxXP) * 100);
    const starsLit = Math.min(5, Math.ceil((unlocked.size / ZONES.length) * 5));

    if (activeLabel && zoneNameEl) zoneNameEl.textContent = activeLabel;
    if (xpValEl) xpValEl.textContent = total + ' XP';
    if (xpFillEl) xpFillEl.style.width = pct + '%';
    starEls.forEach((st, idx) => st.classList.toggle('lit', idx < starsLit));
  }

  // Unlock zones as user scrolls into sections 2 -> last
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const zone = ZONES.find((z) => z.id === entry.target.id);
        if (!zone) return;

        if (!unlocked.has(zone.id)) {
          unlocked.add(zone.id);
          const allDone = unlocked.size === ZONES.length;
          showToast(
            allDone ? 'MISSION PASSED' : 'ZONE UNLOCKED',
            allDone ? 'FULL MAP EXPLORED' : zone.label,
            '+' + zone.xp + ' XP'
          );
        }
        updateHud(zone.label);
      });
    },
    { threshold: 0.25 }
  );

  ZONES.forEach((z) => {
    const el = document.getElementById(z.id);
    if (el) observer.observe(el);
  });

  // Add target-lock corner brackets inside Project, Skill, Experience & Cert cards
  document.querySelectorAll('.fp-card, .ts-card, .exp-card, .cert-card').forEach((card) => {
    if (card.querySelector('.gta-corners')) return;
    const wrap = document.createElement('div');
    wrap.className = 'gta-corners';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML =
      '<span class="gta-c tl"></span>' +
      '<span class="gta-c tr"></span>' +
      '<span class="gta-c bl"></span>' +
      '<span class="gta-c br"></span>';
    card.appendChild(wrap);
  });

  // Spawn floating +XP on meaningful interactions (below Hero only)
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced) {
    document.addEventListener('click', (e) => {
      if (e.target.closest('#home')) return;
      const interactive = e.target.closest('.fp-details-btn, .fp-filter-btn, .contact-channel, .social-icon, .ts-tile, .cert-view-btn');
      if (!interactive) return;
      bonusXP = Math.min(200, bonusXP + 15);
      updateHud();
      const pop = document.createElement('span');
      pop.className = 'gta-xp-pop';
      pop.textContent = '+15 XP';
      pop.style.left = e.clientX + 'px';
      pop.style.top = e.clientY + 'px';
      document.body.appendChild(pop);
      setTimeout(() => pop.remove(), 980);
    });
  }
})();
