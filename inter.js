/* =============================================
   FRINZ CYRIL TAYROS — inter.js v4
   Neobrutalist — GSAP + Draggable + All Animations
   ============================================= */

window.addEventListener('load', () => {

  // ============================================
  // 1. GSAP SETUP
  // ============================================
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    initGSAP();
  } else {
    // Fallback: show all elements without GSAP
    document.querySelectorAll('.gsap-title, .gsap-fade, .gsap-card').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }

  // ============================================
  // 2. CUSTOM CURSOR
  // ============================================
  const dot    = document.getElementById('cursor');
  const follow = document.getElementById('cursor-follow');
  let mx = 0, my = 0, fx = 0, fy = 0;

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  ;(function moveCursor() {
    if (dot)    { dot.style.left = mx + 'px'; dot.style.top = my + 'px'; }
    fx += (mx - fx) * 0.12;
    fy += (my - fy) * 0.12;
    if (follow) { follow.style.left = fx + 'px'; follow.style.top = fy + 'px'; }
    requestAnimationFrame(moveCursor);
  })();

  document.querySelectorAll('a, button, .draggable, .drag-handle').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });

  // ============================================
  // 3. SCROLL PROGRESS BAR
  // ============================================
  const bar = document.getElementById('progress-bar');
  window.addEventListener('scroll', () => {
    if (!bar) return;
    const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100;
    bar.style.width = pct + '%';
  });

  // ============================================
  // 4. HERO TEXT REVEAL
  // ============================================
  ['tl1','tl2','tl3'].forEach((id, i) => {
    const el = document.getElementById(id);
    if (!el) return;
    setTimeout(() => el.classList.add('in'), 300 + i * 160);
  });

  // ============================================
  // 5. NAV ACTIVE LINK + SCROLL
  // ============================================
  const nav      = document.getElementById('nav');
  const navLinks = document.querySelectorAll('.nav-links a');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    let cur = '';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 130) cur = s.id; });
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
  });

  // ============================================
  // 6. GSAP SCROLL ANIMATIONS
  // ============================================
  function initGSAP() {

    // Section titles
    document.querySelectorAll('.gsap-title').forEach(el => {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });

    // Fade elements
    document.querySelectorAll('.gsap-fade').forEach(el => {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });

    // Cards stagger
    document.querySelectorAll('.gsap-card').forEach(el => {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 0.7,
        ease: 'back.out(1.4)',
        scrollTrigger: {
          trigger: el, start: 'top 90%',
          onEnter: () => gsap.to(el, { opacity:1, y:0, duration:0.7, ease:'back.out(1.4)' })
        }
      });
    });

    // Skill bars fill on scroll
    ScrollTrigger.create({
      trigger: '#skills',
      start: 'top 70%',
      onEnter: () => {
        document.querySelectorAll('.sk-fill').forEach((fill, i) => {
          setTimeout(() => { fill.style.width = fill.dataset.w + '%'; }, 200 + i * 150);
        });
      }
    });

    // Bento cards stagger in about
    gsap.utils.toArray('.bento-card').forEach((card, i) => {
      gsap.to(card, {
        opacity: 1, y: 0, duration: 0.6,
        delay: i * 0.1,
        ease: 'back.out(1.4)',
        scrollTrigger: { trigger: card, start: 'top 90%' }
      });
    });

    // Project cards entrance
    gsap.utils.toArray('.proj-card').forEach((card, i) => {
      gsap.fromTo(card,
        { opacity: 0, y: 40, rotation: i % 2 === 0 ? -2 : 2 },
        {
          opacity: 1, y: 0, rotation: 0, duration: 0.8,
          delay: i * 0.12, ease: 'back.out(1.2)',
          scrollTrigger: { trigger: '#projects', start: 'top 75%' }
        }
      );
    });

    // Hero photo float
    const photoEl = document.querySelector('.photo-brutalist');
    if (photoEl) {
      gsap.to(photoEl, {
        y: -12, duration: 2.5, ease: 'power1.inOut',
        yoyo: true, repeat: -1
      });
    }

    // Floating stats bob
    ['#fs1','#fs2'].forEach((id, i) => {
      const el = document.querySelector(id);
      if (el) {
        gsap.to(el, {
          y: i === 0 ? -8 : 8, duration: 2 + i * 0.5,
          ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.5
        });
      }
    });

  }

  // ============================================
  // 7. DRAGGABLE PROJECT CARDS
  // ============================================
  document.querySelectorAll('.draggable').forEach(card => {
    let dragging = false;
    let startX, startY, origX, origY;
    const arena = document.getElementById('projArena');

    const onStart = (e) => {
      if (e.target.closest('a')) return; // allow link clicks
      e.preventDefault();
      dragging = true;
      card.classList.add('dragging');
      card.style.zIndex = 50;

      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      startX = clientX;
      startY = clientY;
      origX  = card.offsetLeft;
      origY  = card.offsetTop;
    };

    const onMove = (e) => {
      if (!dragging) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const dx = clientX - startX;
      const dy = clientY - startY;

      // Constrain inside arena
      const arenaRect = arena.getBoundingClientRect();
      const newX = Math.max(0, Math.min(origX + dx, arenaRect.width  - card.offsetWidth));
      const newY = Math.max(0, Math.min(origY + dy, arenaRect.height - card.offsetHeight));

      card.style.left = newX + 'px';
      card.style.top  = newY + 'px';
    };

    const onEnd = () => {
      if (!dragging) return;
      dragging = false;
      card.classList.remove('dragging');
      card.style.zIndex = '';
      // Bounce back animation with GSAP if available
      if (typeof gsap !== 'undefined') {
        gsap.to(card, { scale: 1, rotation: 0, duration: 0.3, ease: 'back.out(2)' });
      }
    };

    // Mouse events
    card.addEventListener('mousedown',  onStart);
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup',   onEnd);

    // Touch events
    card.addEventListener('touchstart', onStart, { passive: false });
    document.addEventListener('touchmove',  onMove, { passive: false });
    document.addEventListener('touchend',   onEnd);
  });

  // ============================================
  // 8. THEME TOGGLE (Dark / Light)
  // ============================================
  const themeBtn = document.getElementById('themeToggle');
  const html     = document.documentElement;
  let isDark     = false;

  // Load saved preference
  const savedTheme = localStorage.getItem('fnt-theme');
  if (savedTheme === 'dark') { isDark = true; html.setAttribute('data-theme','dark'); themeBtn.textContent = '◑'; }

  themeBtn.addEventListener('click', () => {
    isDark = !isDark;
    html.setAttribute('data-theme', isDark ? 'dark' : 'light');
    themeBtn.textContent = isDark ? '◑' : '◐';
    localStorage.setItem('fnt-theme', isDark ? 'dark' : 'light');

    if (typeof gsap !== 'undefined') {
      gsap.fromTo('body', { opacity: 0.7 }, { opacity: 1, duration: 0.4 });
    }
  });

  // ============================================
  // 9. BUTTON CLICK RIPPLE
  // ============================================
  document.querySelectorAll('.btn-primary, .btn-outline').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const ripple = document.createElement('span');
      const rect   = this.getBoundingClientRect();
      ripple.style.cssText = `
        position:absolute; border-radius:50%; background:rgba(0,0,0,0.15);
        width:10px; height:10px; pointer-events:none;
        left:${e.clientX - rect.left - 5}px;
        top:${e.clientY - rect.top - 5}px;
        animation: rippleAnim 0.5s ease-out forwards;
      `;
      this.style.position = 'relative'; this.style.overflow = 'hidden';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });

  // Inject ripple keyframes
  const rippleStyle = document.createElement('style');
  rippleStyle.textContent = `@keyframes rippleAnim { to { transform:scale(30); opacity:0; } }`;
  document.head.appendChild(rippleStyle);

  // ============================================
  // 10. SMOOTH SCROLL
  // ============================================
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ============================================
  // 11. CONTACT FORM
  // ============================================
  const submitBtn = document.getElementById('submitBtn');
  const successMsg = document.getElementById('successMsg');

  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const name  = document.getElementById('cName').value.trim();
      const email = document.getElementById('cEmail').value.trim();
      const msg   = document.getElementById('cMsg').value.trim();

      if (!name || !email || !msg) {
        submitBtn.textContent = '⚠ FILL ALL FIELDS';
        submitBtn.style.background = '#ef4444';
        submitBtn.style.color = '#fff';
        setTimeout(() => {
          submitBtn.textContent = 'SEND MESSAGE ↗';
          submitBtn.style.background = '';
          submitBtn.style.color = '';
        }, 2200);
        return;
      }

      submitBtn.textContent = 'SENDING...';
      submitBtn.disabled = true;

      setTimeout(() => {
        submitBtn.style.display = 'none';
        successMsg.style.display = 'block';
        document.getElementById('cName').value  = '';
        document.getElementById('cEmail').value = '';
        document.getElementById('cMsg').value   = '';
      }, 1400);
    });
  }

  // ============================================
  // 12. SKILL BARS (fallback without GSAP)
  // ============================================
  if (typeof ScrollTrigger === 'undefined') {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll('.sk-fill').forEach((f, i) => {
          setTimeout(() => { f.style.width = f.dataset.w + '%'; }, 200 + i * 150);
        });
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.3 });
    const sk = document.getElementById('skills');
    if (sk) obs.observe(sk);
  }

});