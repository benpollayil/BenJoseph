/* ============================================
   BEN JOSEPH POLLAYIL — PORTFOLIO SCRIPT
============================================ */

document.addEventListener('DOMContentLoaded', () => {
  gsap.registerPlugin(ScrollTrigger);
  document.body.style.overflow = 'hidden';

  /* ---------------- Loader ---------------- */
  const loader = document.getElementById('loader');
  const loaderFill = document.getElementById('loaderFill');
  const loaderPct = document.getElementById('loaderPct');
  let progress = { val: 0 };

  gsap.to(progress, {
    val: 100,
    duration: 1.6,
    ease: 'power2.inOut',
    onUpdate: () => {
      const v = Math.round(progress.val);
      loaderFill.style.width = v + '%';
      loaderPct.textContent = v + '%';
    },
    onComplete: () => {
      gsap.to(loader, {
        yPercent: -100,
        duration: 0.9,
        ease: 'power3.inOut',
        delay: 0.15,
        onComplete: () => {
          loader.style.display = 'none';
          document.body.style.overflow = '';
          initHeroReveal();
        }
      });
    }
  });

  /* ---------------- Lenis smooth scroll ---------------- */
  let lenis;
  if (window.Lenis) {
    lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------------- Grain canvas ---------------- */
  const canvas = document.getElementById('grain');
  const ctx = canvas.getContext('2d');
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function drawGrain() {
    const w = canvas.width, h = canvas.height;
    const imageData = ctx.createImageData(w, h);
    const buffer = new Uint32Array(imageData.data.buffer);
    for (let i = 0; i < buffer.length; i++) {
      if (Math.random() < 0.5) {
        const shade = Math.random() * 255 | 0;
        buffer[i] = (255 << 24) | (shade << 16) | (shade << 8) | shade;
      }
    }
    ctx.putImageData(imageData, 0, 0);
  }
  let grainFrame = 0;
  function grainLoop() {
    grainFrame++;
    if (grainFrame % 3 === 0) drawGrain();
    requestAnimationFrame(grainLoop);
  }
  grainLoop();

  /* ---------------- Custom cursor ---------------- */
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');
  let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%,-50%)`;
  });

  function animateCursorRing() {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%,-50%)`;
    requestAnimationFrame(animateCursorRing);
  }
  animateCursorRing();

  document.querySelectorAll('a, button, [data-magnetic]').forEach(el => {
    el.addEventListener('mouseenter', () => cursorRing.classList.add('hover'));
    el.addEventListener('mouseleave', () => cursorRing.classList.remove('hover'));
  });

  /* ---------------- Magnetic buttons ---------------- */
  document.querySelectorAll('[data-magnetic]').forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      gsap.to(el, { x: x * 0.3, y: y * 0.3, duration: 0.4, ease: 'power3.out' });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
    });
  });

  /* ---------------- Navbar scroll state + active indicator ---------------- */
  const navbar = document.getElementById('navbar');
  ScrollTrigger.create({
    start: 50,
    end: 99999,
    onUpdate: (self) => {
      if (self.scroll() > 50) navbar.classList.add('scrolled');
      else navbar.classList.remove('scrolled');
    }
  });

  /* ---------------- Mobile menu ---------------- */
  const burger = document.getElementById('navBurger');
  const mobileMenu = document.getElementById('mobileMenu');
  burger.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
  });
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => mobileMenu.classList.remove('open'));
  });

  /* ---------------- Hero text split + reveal ---------------- */
  function splitLines(el) {
    const text = el.textContent;
    el.innerHTML = `<span style="display:block;transform:translateY(110%);" class="split-inner">${text}</span>`;
    return el.querySelector('.split-inner');
  }

  document.querySelectorAll('[data-split]').forEach(splitLines);
  document.querySelectorAll('[data-split-line]').forEach(splitLines);

  function initHeroReveal() {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to('.hero-title [data-split] .split-inner', {
      y: '0%', duration: 1.1, stagger: 0.12
    })
    .to('.hero-top [data-reveal], .hero-roles[data-reveal], .hero-sub[data-reveal], .hero-scroll[data-reveal]', {
      opacity: 1, y: 0, duration: 0.9, stagger: 0.12
    }, '-=0.6');
  }

  /* ---------------- Scroll reveals ---------------- */
  gsap.utils.toArray('[data-reveal]').forEach(el => {
    if (el.closest('.hero')) return; // handled by hero timeline
    gsap.to(el, {
      opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' }
    });
  });

  gsap.utils.toArray('[data-split-line] .split-inner').forEach((el, i) => {
    gsap.to(el, {
      y: '0%', duration: 1, ease: 'power4.out',
      scrollTrigger: { trigger: el, start: 'top 90%' },
      delay: (i % 4) * 0.08
    });
  });

  // Contact title lines
  gsap.utils.toArray('.contact-title [data-split] .split-inner').forEach((el, i) => {
    gsap.to(el, {
      y: '0%', duration: 1.1, ease: 'power4.out',
      scrollTrigger: { trigger: '.contact', start: 'top 70%' },
      delay: i * 0.1
    });
  });

  /* ---------------- Stat counters ---------------- */
  document.querySelectorAll('.stat-card[data-stat]').forEach(card => {
    const target = parseInt(card.dataset.stat, 10);
    const numEl = card.querySelector('.num');
    const counter = { val: 0 };
    ScrollTrigger.create({
      trigger: card,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(counter, {
          val: target,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate: () => { numEl.textContent = Math.round(counter.val); }
        });
      }
    });
  });

  /* ---------------- Hero mouse parallax glow ---------------- */
  const heroGlow = document.querySelector('.hero-glow');
  if (heroGlow) {
    document.querySelector('.hero').addEventListener('mousemove', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      gsap.to(heroGlow, { x: x * 60, y: y * 60, duration: 0.6, ease: 'power2.out' });
    });
  }

  /* ---------------- Project card parallax ---------------- */
  gsap.utils.toArray('.project-placeholder').forEach(el => {
    gsap.fromTo(el, { yPercent: -6 }, {
      yPercent: 6,
      ease: 'none',
      scrollTrigger: {
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  });

  /* ---------------- Skill card stagger ---------------- */
  gsap.utils.toArray('.skill-card').forEach((el, i) => {
    gsap.fromTo(el, { opacity: 0, y: 20 }, {
      opacity: 1, y: 0, duration: 0.6, ease: 'power3.out',
      delay: (i % 4) * 0.05,
      scrollTrigger: { trigger: el, start: 'top 92%' }
    });
  });
});
