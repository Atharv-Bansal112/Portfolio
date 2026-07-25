/**
 * ATHARV BANSAL PORTFOLIO — "BENTO GLASS EMBER"
 * ─────────────────────────────────────────────────
 * Features:
 * 1. Dual Canvas Background:
 *    - #neural-canvas: Thin precise neural network lines (amber/rust)
 *    - #ember-canvas: Floating soft-glow ember particles drifting upward
 *    - Delta-time based movement, capped particle count (35 max)
 *    - Respects prefers-reduced-motion (accessibility)
 * 2. Theme toggle (Dark warm brown #14100D <-> Light warm cream #FBF6EF)
 * 3. Sticky header with scroll progress bar
 * 4. Mobile navigation drawer
 * 5. Active nav link highlighting (Intersection Observer)
 * 6. Scroll-triggered reveal animations
 * 7. Skill bar fill animations on viewport entrance
 * 8. Contact form validation + Toast notifications
 */

document.addEventListener('DOMContentLoaded', () => {

  // Check prefers-reduced-motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ══════════════════════════════════════════════════════
     1. NEURAL NETWORK CANVAS LAYER (#neural-canvas)
     ══════════════════════════════════════════════════════ */
  const neuralCanvas = document.getElementById('neural-canvas');
  if (neuralCanvas) {
    const ctx = neuralCanvas.getContext('2d');
    let nodes = [];
    const NODE_COUNT = 40;
    const CONNECTION_DIST = 170;
    const NODE_SPEED = 0.25;
    let lastTime = performance.now();

    function resizeNeural() {
      neuralCanvas.width = window.innerWidth;
      neuralCanvas.height = window.innerHeight;
    }

    function initNodes() {
      nodes = [];
      for (let i = 0; i < NODE_COUNT; i++) {
        nodes.push({
          x: Math.random() * neuralCanvas.width,
          y: Math.random() * neuralCanvas.height,
          vx: (Math.random() - 0.5) * NODE_SPEED,
          vy: (Math.random() - 0.5) * NODE_SPEED,
          radius: Math.random() * 1.2 + 0.6,
          pulsePhase: Math.random() * Math.PI * 2
        });
      }
    }

    function getNeuralColors() {
      const styles = getComputedStyle(document.documentElement);
      return {
        line: styles.getPropertyValue('--neural-line-color').trim() || 'rgba(193, 80, 46, 0.08)',
        node: styles.getPropertyValue('--neural-node-color').trim() || 'rgba(245, 166, 35, 0.14)'
      };
    }

    let neuralColors = getNeuralColors();

    function renderNeuralFrame(now) {
      if (prefersReducedMotion) {
        // Render static frame once
        ctx.clearRect(0, 0, neuralCanvas.width, neuralCanvas.height);
        ctx.strokeStyle = neuralColors.line;
        ctx.fillStyle = neuralColors.node;
        ctx.lineWidth = 0.5;
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const dx = nodes[i].x - nodes[j].x;
            const dy = nodes[i].y - nodes[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < CONNECTION_DIST) {
              ctx.globalAlpha = (1 - dist / CONNECTION_DIST) * 0.4;
              ctx.beginPath();
              ctx.moveTo(nodes[i].x, nodes[i].y);
              ctx.lineTo(nodes[j].x, nodes[j].y);
              ctx.stroke();
            }
          }
        }
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.1); // clamp delta
      lastTime = now;

      ctx.clearRect(0, 0, neuralCanvas.width, neuralCanvas.height);

      // Update positions
      nodes.forEach(node => {
        node.x += node.vx * (dt * 60);
        node.y += node.vy * (dt * 60);

        if (node.x < 0) node.x = neuralCanvas.width;
        if (node.x > neuralCanvas.width) node.x = 0;
        if (node.y < 0) node.y = neuralCanvas.height;
        if (node.y > neuralCanvas.height) node.y = 0;
      });

      // Draw lines
      ctx.strokeStyle = neuralColors.line;
      ctx.lineWidth = 0.5;

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < CONNECTION_DIST) {
            const alpha = (1 - dist / CONNECTION_DIST) * 0.45;
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      ctx.fillStyle = neuralColors.node;
      const sec = now * 0.001;
      nodes.forEach(node => {
        const pulse = Math.sin(sec * 1.5 + node.pulsePhase) * 0.3 + 0.7;
        ctx.globalAlpha = pulse * 0.75;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * (0.8 + pulse * 0.3), 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalAlpha = 1;
      requestAnimationFrame(renderNeuralFrame);
    }

    resizeNeural();
    initNodes();
    requestAnimationFrame(renderNeuralFrame);

    window.addEventListener('resize', () => {
      resizeNeural();
      initNodes();
      neuralColors = getNeuralColors();
    });

    const observer = new MutationObserver(() => {
      neuralColors = getNeuralColors();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }


  /* ══════════════════════════════════════════════════════
     2. FLOATING EMBER PARTICLES LAYER (#ember-canvas)
     ══════════════════════════════════════════════════════ */
  const emberCanvas = document.getElementById('ember-canvas');
  if (emberCanvas) {
    const ctx = emberCanvas.getContext('2d');
    let embers = [];
    const EMBER_COUNT = 35; // Capped for performance & subtlety
    let lastEmberTime = performance.now();

    function resizeEmber() {
      emberCanvas.width = window.innerWidth;
      emberCanvas.height = window.innerHeight;
    }

    function initEmbers() {
      embers = [];
      for (let i = 0; i < EMBER_COUNT; i++) {
        embers.push(createEmber(true));
      }
    }

    function createEmber(randomY = false) {
      const size = Math.random() * 2.2 + 1.8; // 2px - 4px
      const depth = Math.random(); // 0 (far/slow) to 1 (near/fast)
      return {
        x: Math.random() * emberCanvas.width,
        y: randomY ? Math.random() * emberCanvas.height : emberCanvas.height + 10,
        size: size,
        speedY: (0.2 + depth * 0.5), // Drifts upward slowly
        driftX: (Math.random() - 0.5) * 0.3, // Soft horizontal sway
        opacity: 0.1 + depth * 0.3, // 0.1 to 0.4
        colorType: Math.random() > 0.5 ? 'amber' : 'rust',
        swayPhase: Math.random() * Math.PI * 2
      };
    }

    function renderEmberFrame(now) {
      if (prefersReducedMotion) return; // Skip embers if user prefers reduced motion

      const dt = Math.min((now - lastEmberTime) / 1000, 0.1);
      lastEmberTime = now;

      ctx.clearRect(0, 0, emberCanvas.width, emberCanvas.height);

      const sec = now * 0.001;

      embers.forEach((ember, idx) => {
        // Move upward & sway gently
        ember.y -= ember.speedY * (dt * 60);
        ember.x += (ember.driftX + Math.sin(sec + ember.swayPhase) * 0.15) * (dt * 60);

        // Respawn if off-screen top or side
        if (ember.y < -10 || ember.x < -20 || ember.x > emberCanvas.width + 20) {
          embers[idx] = createEmber(false);
        }

        // Draw soft glowing dot
        const color = ember.colorType === 'amber'
          ? `rgba(245, 166, 35, ${ember.opacity})`
          : `rgba(193, 80, 46, ${ember.opacity})`;

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(ember.x, ember.y, ember.size / 2, 0, Math.PI * 2);
        ctx.fill();

        // Subtle soft outer glow for larger embers
        if (ember.size > 2.8) {
          ctx.fillStyle = ember.colorType === 'amber'
            ? `rgba(245, 166, 35, ${ember.opacity * 0.3})`
            : `rgba(193, 80, 46, ${ember.opacity * 0.3})`;
          ctx.beginPath();
          ctx.arc(ember.x, ember.y, ember.size * 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      requestAnimationFrame(renderEmberFrame);
    }

    resizeEmber();
    initEmbers();
    requestAnimationFrame(renderEmberFrame);

    window.addEventListener('resize', () => {
      resizeEmber();
      initEmbers();
    });
  }


  /* ══════════════════════════════════════════════════════
     3. THEME TOGGLE
     ══════════════════════════════════════════════════════ */
  const themeToggle = document.getElementById('theme-toggle');
  const htmlEl = document.documentElement;

  const savedTheme = localStorage.getItem('ab-ember-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = savedTheme || (prefersDark ? 'dark' : 'dark');

  htmlEl.setAttribute('data-theme', initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = htmlEl.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      htmlEl.setAttribute('data-theme', next);
      localStorage.setItem('ab-ember-theme', next);
      showToast(`Switched to ${next} mode`, 'info');
    });
  }


  /* ══════════════════════════════════════════════════════
     4. STICKY HEADER & SCROLL PROGRESS
     ══════════════════════════════════════════════════════ */
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress-bar');
  const backToTopBtn = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (progressBar) progressBar.style.width = `${progress}%`;

    if (scrollTop > 30) {
      header?.classList.add('scrolled');
    } else {
      header?.classList.remove('scrolled');
    }

    if (scrollTop > 400) {
      backToTopBtn?.classList.add('visible');
    } else {
      backToTopBtn?.classList.remove('visible');
    }
  });

  backToTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });


  /* ══════════════════════════════════════════════════════
     5. MOBILE NAVIGATION
     ══════════════════════════════════════════════════════ */
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      mobileToggle.classList.toggle('open', isOpen);
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        mobileToggle.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }


  /* ══════════════════════════════════════════════════════
     6. ACTIVE NAV LINK HIGHLIGHT
     ══════════════════════════════════════════════════════ */
  const sections = document.querySelectorAll('section[id]');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, { threshold: 0.25 });

  sections.forEach(section => sectionObserver.observe(section));


  /* ══════════════════════════════════════════════════════
     7. SCROLL REVEAL ANIMATIONS
     ══════════════════════════════════════════════════════ */
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealElements.forEach(el => revealObserver.observe(el));


  /* ══════════════════════════════════════════════════════
     8. SKILL BAR FILL ANIMATION
     ══════════════════════════════════════════════════════ */
  const skillBars = document.querySelectorAll('.skill-bar-fill');

  const skillObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const targetWidth = entry.target.getAttribute('data-width');
        if (targetWidth) {
          entry.target.style.width = `${targetWidth}%`;
        }
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  skillBars.forEach(bar => skillObserver.observe(bar));


  /* ══════════════════════════════════════════════════════
     9. CONTACT FORM VALIDATION
     ══════════════════════════════════════════════════════ */
  const contactForm = document.getElementById('contact-form');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('user-name');
      const emailInput = document.getElementById('user-email');
      const subjectInput = document.getElementById('user-subject');
      const messageInput = document.getElementById('user-message');

      let isValid = true;

      [nameInput, emailInput, subjectInput, messageInput].forEach(input => {
        if (input?.parentElement) {
          input.parentElement.classList.remove('has-error');
        }
      });

      if (!nameInput?.value.trim()) {
        nameInput?.parentElement.classList.add('has-error');
        isValid = false;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailInput?.value.trim() || !emailRegex.test(emailInput.value.trim())) {
        emailInput?.parentElement.classList.add('has-error');
        isValid = false;
      }

      if (!subjectInput?.value.trim()) {
        subjectInput?.parentElement.classList.add('has-error');
        isValid = false;
      }

      if (!messageInput?.value.trim()) {
        messageInput?.parentElement.classList.add('has-error');
        isValid = false;
      }

      if (isValid) {
        const submitBtn = document.getElementById('submit-btn');
        const originalHTML = submitBtn ? submitBtn.innerHTML : '';

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<span>Sending…</span>';
        }

        setTimeout(() => {
          showToast('Message sent! Atharv will get back to you soon.', 'success');
          contactForm.reset();
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalHTML;
          }
        }, 1200);
      } else {
        showToast('Please fix the highlighted fields.', 'error');
      }
    });
  }


  /* ══════════════════════════════════════════════════════
     10. TOAST NOTIFICATIONS
     ══════════════════════════════════════════════════════ */
  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const icons = { success: '✓', error: '✕', info: 'ℹ' };
    toast.innerHTML = `<span>${icons[type] || 'ℹ'}</span> <span>${message}</span>`;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-20px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  window.showToast = showToast;

});
