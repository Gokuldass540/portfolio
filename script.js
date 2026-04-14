/* ============================================================
   GOKULDASS V — PORTFOLIO JAVASCRIPT
   Particles, Animations, Typewriter, Scroll Effects
   ============================================================ */

"use strict";

/* ────────────────────────────────────────────────────────────
   PRELOADER
   ──────────────────────────────────────────────────────────── */
(function initPreloader() {
  const preloader = document.getElementById("preloader");
  const fill = document.getElementById("preloaderFill");
  let progress = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 15 + 5;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      setTimeout(() => {
        preloader.classList.add("hidden");
        document.body.style.overflow = "";
        triggerInitialAnimations();
      }, 400);
    }
    fill.style.width = progress + "%";
  }, 80);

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
   PARTICLE CANVAS
   ──────────────────────────────────────────────────────────── */
(function initParticles() {
  const canvas = document.getElementById("particles-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  const PARTICLE_COUNT = 60;
  const particles = [];

  function createParticle() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 1.5 + 0.5,
      speedX: (Math.random() - 0.5) * 0.4,
      speedY: (Math.random() - 0.5) * 0.4,
      opacity: Math.random() * 0.5 + 0.1,
      color: Math.random() > 0.5 ? "0, 212, 255" : "124, 58, 237",
    };
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(createParticle());

  let mouseX = canvas.width / 2, mouseY = canvas.height / 2;
  window.addEventListener("mousemove", (e) => { mouseX = e.clientX; mouseY = e.clientY; });

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p, i) => {
      p.x += p.speedX;
      p.y += p.speedY;

      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      // Mouse attraction (subtle)
      const dx = mouseX - p.x;
      const dy = mouseY - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        p.x += dx * 0.001;
        p.y += dy * 0.001;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color}, ${p.opacity})`;
      ctx.fill();

      // Connect nearby particles
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const ddx = p.x - p2.x;
        const ddy = p.y - p2.y;
        const d = Math.sqrt(ddx * ddx + ddy * ddy);
        if (d < 100) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(0, 212, 255, ${0.12 * (1 - d / 100)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    });

    requestAnimationFrame(draw);
  }
  draw();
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
   SMOOTH HOVER GLOW on project cards
   ──────────────────────────────────────────────────────────── */
document.querySelectorAll(".project-card").forEach((card) => {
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
    el.addEventListener("mousemove",function(e){
      var r=el.getBoundingClientRect();
      var dx=(e.clientX-r.left-r.width/2)/(r.width/2);
      var dy=(e.clientY-r.top-r.height/2)/(r.height/2);
      el.style.transform="perspective(800px) rotateX("+(-dy*6)+"deg) rotateY("+(dx*6)+"deg) translateY(-6px)";
      el.style.transition="transform 0.1s ease";
    });
    el.addEventListener("mouseleave",function(){
      el.style.transform="";
      el.style.transition="transform 0.5s ease";
    });
  });
})();

/* -- CURSOR SPARKS -- */
(function(){
  if(window.innerWidth<768)return;
  var colors=["#00d4ff","#7c3aed","#f59e0b","#00ff88","#e1306c"];
  document.addEventListener("mousemove",function(e){
    if(Math.random()>0.35)return;
    var s=document.createElement("div");
    var sz=(Math.random()*6+3);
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
  bar.style.cssText="position:fixed;top:0;left:0;height:3px;z-index:2000;background:linear-gradient(90deg,#00d4ff,#7c3aed,#f59e0b);width:0%;transition:width 0.1s linear;box-shadow:0 0 8px rgba(0,212,255,0.6);";
  document.body.appendChild(bar);
  window.addEventListener("scroll",function(){
    var pct=(window.scrollY/(document.documentElement.scrollHeight-window.innerHeight))*100;
    bar.style.width=pct+"%";
  });
})();
