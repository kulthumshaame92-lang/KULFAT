/* ==========================================================================
   NutriCare — Medical Dietetics Website
   script.js — Interactions, Animations & Form Validation
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ─── REFERENCES ──────────────────────────────────────────────────────────────
  const navbar       = document.getElementById('navbar');
  const navToggle    = document.getElementById('navToggle');
  const navLinks     = document.getElementById('navLinks');
  const backToTop    = document.getElementById('backToTop');
  const contactForm  = document.getElementById('contactForm');
  const formSuccess  = document.getElementById('formSuccess');
  const canvas       = document.getElementById('particleCanvas');
  const allNavLinks  = document.querySelectorAll('.nav-link');
  const fadeElements = document.querySelectorAll('.fade-in');
  const statNumbers  = document.querySelectorAll('.stat-number');

  // ─── 1. NAVBAR — Scroll Effect ───────────────────────────────────────────────
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;

    // Add / remove "scrolled" class for glass-morphism blur
    navbar.classList.toggle('scrolled', scrollY > 60);

    // Show / hide back-to-top button
    backToTop.classList.toggle('show', scrollY > 600);

    lastScroll = scrollY;
  }, { passive: true });

  // ─── 2. MOBILE NAV TOGGLE ────────────────────────────────────────────────────
  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('open');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  // Close mobile nav when a link is clicked
  allNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('open');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // ─── 3. ACTIVE NAV LINK ON SCROLL ────────────────────────────────────────────
  const sections = document.querySelectorAll('section[id], header[id]');

  const highlightNav = () => {
    const scrollY = window.scrollY + 200;
    sections.forEach(section => {
      const top    = section.offsetTop;
      const height = section.offsetHeight;
      const id     = section.getAttribute('id');

      if (scrollY >= top && scrollY < top + height) {
        allNavLinks.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-link[href="#${id}"]`);
        if (active) active.classList.add('active');
      }
    });
  };
  window.addEventListener('scroll', highlightNav, { passive: true });

  // ─── 4. BACK TO TOP ──────────────────────────────────────────────────────────
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ─── 5. FADE-IN ON SCROLL (Intersection Observer) ────────────────────────────
  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        fadeObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  fadeElements.forEach(el => fadeObserver.observe(el));

  // ─── 6. ANIMATED STAT COUNTERS ───────────────────────────────────────────────
  let statsCounted = false;

  const countUp = (el) => {
    const target  = +el.getAttribute('data-target');
    const speed   = target > 1000 ? 30 : 60;    // ms per frame
    const steps   = 50;
    const inc     = Math.ceil(target / steps);
    let current   = 0;

    const update = () => {
      current += inc;
      if (current >= target) {
        el.textContent = target.toLocaleString();
        return;
      }
      el.textContent = current.toLocaleString();
      setTimeout(update, speed);
    };
    update();
  };

  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !statsCounted) {
        statsCounted = true;
        statNumbers.forEach(countUp);
      }
    });
  }, { threshold: 0.4 });

  const aboutSection = document.getElementById('about');
  if (aboutSection) statsObserver.observe(aboutSection);

  // ─── 7. ANTI-GRAVITY FLOATING ANIMATION (Service Cards) ─────────────────────
  // Gentle vertical oscillation on elements with [data-float]
  const floatCards = document.querySelectorAll('[data-float]');
  floatCards.forEach((card, i) => {
    const amplitude = 6 + Math.random() * 6;           // px
    const period    = 3000 + Math.random() * 3000;      // ms
    const phase     = Math.random() * Math.PI * 2;

    const animate = (time) => {
      const y = Math.sin((time / period) + phase) * amplitude;
      card.style.transform = `translateY(${y}px)`;
      requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  });

  // ─── 8. HERO PARTICLE CANVAS (Anti-Gravity Effect) ──────────────────────────
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let w, h;

    const resizeCanvas = () => {
      w = canvas.width  = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Particle class
    class Particle {
      constructor() { this.reset(); }
      reset() {
        this.x  = Math.random() * w;
        this.y  = Math.random() * h;
        this.r  = Math.random() * 2 + 0.5;
        this.vx = (Math.random() - 0.5) * 0.3;
        this.vy = (Math.random() - 0.5) * 0.3 - 0.15;  // slight upward drift
        this.alpha = Math.random() * 0.3 + 0.05;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;

        // Wrap around edges
        if (this.x < 0) this.x = w;
        if (this.x > w) this.x = 0;
        if (this.y < 0) this.y = h;
        if (this.y > h) this.y = 0;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
        ctx.fill();
      }
    }

    // Create particles (responsive count)
    const count = Math.min(Math.floor((w * h) / 8000), 120);
    for (let i = 0; i < count; i++) particles.push(new Particle());

    // Draw connecting lines between nearby particles
    const drawLines = () => {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(255,255,255,${0.06 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
    };

    // Animation loop
    const loop = () => {
      ctx.clearRect(0, 0, w, h);
      particles.forEach(p => { p.update(); p.draw(); });
      drawLines();
      requestAnimationFrame(loop);
    };
    loop();
  }

  // ─── 9. CONTACT FORM VALIDATION ──────────────────────────────────────────────
  const showError = (id, msg) => {
    const el    = document.getElementById(id);
    const input = el.previousElementSibling;
    el.textContent = msg;
    if (input) input.classList.add('error');
  };

  const clearErrors = () => {
    document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
    document.querySelectorAll('.form-group input, .form-group textarea')
      .forEach(el => el.classList.remove('error'));
  };

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();

    const name    = document.getElementById('name').value.trim();
    const email   = document.getElementById('email').value.trim();
    const phone   = document.getElementById('phone').value.trim();
    const message = document.getElementById('message').value.trim();
    let valid = true;

    // Name validation
    if (!name) {
      showError('nameError', 'Please enter your full name.');
      valid = false;
    } else if (name.length < 2) {
      showError('nameError', 'Name must be at least 2 characters.');
      valid = false;
    }

    // Email validation
    if (!email) {
      showError('emailError', 'Please enter your email address.');
      valid = false;
    } else if (!validateEmail(email)) {
      showError('emailError', 'Please enter a valid email address.');
      valid = false;
    }

    // Phone validation (optional but check format if entered)
    if (phone && !/^[\d\s\-\+\(\)]{7,20}$/.test(phone)) {
      showError('phoneError', 'Please enter a valid phone number.');
      valid = false;
    }

    // Message validation
    if (!message) {
      showError('messageError', 'Please enter your message.');
      valid = false;
    } else if (message.length < 10) {
      showError('messageError', 'Message should be at least 10 characters.');
      valid = false;
    }

    if (valid) {
      // Simulate submission
      const submitBtn = document.getElementById('submitBtn');
      submitBtn.textContent = 'Sending…';
      submitBtn.disabled = true;

      setTimeout(() => {
        contactForm.reset();
        submitBtn.textContent = 'Send Message';
        submitBtn.disabled = false;
        formSuccess.classList.add('show');

        // Auto-hide success message after 8 seconds
        setTimeout(() => formSuccess.classList.remove('show'), 8000);
      }, 1200);
    }
  });

  // ─── 10. SMOOTH SCROLL POLYFILL (for older browsers) ─────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
});
