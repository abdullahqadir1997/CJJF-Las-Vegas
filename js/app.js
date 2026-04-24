/* ============================================================================
   CJJF Las Vegas — Homepage JS
   Requires: GSAP 3 + ScrollTrigger (loaded via CDN in HTML)
   ============================================================================ */

(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Wait for GSAP to be ready
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    const hasGSAP = typeof window.gsap !== 'undefined';
    if (hasGSAP && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    initNav();
    initHeroSplit();
    if (hasGSAP) initGSAPAnimations();
    else initFallbackAnimations();
    initCounters();
    initPillarsNav();
    initScheduleFilter();
    initFreeClassModal();
    initYear();
  });

  // --------------------------------------------------------------------------
  // NAV — scroll state, mobile toggle
  // --------------------------------------------------------------------------
  function initNav() {
    const nav = document.querySelector('.nav');
    const toggle = document.querySelector('.nav-toggle');
    if (!nav) return;

    const updateState = () => {
      if (window.scrollY > 40) nav.classList.add('is-scrolled');
      else nav.classList.remove('is-scrolled');
    };
    updateState();
    window.addEventListener('scroll', updateState, { passive: true });

    if (toggle) {
      toggle.addEventListener('click', () => {
        const open = nav.classList.toggle('is-open');
        toggle.classList.toggle('is-open', open);
        document.body.style.overflow = open ? 'hidden' : '';
        // Always collapse any open dropdown when the hamburger toggles,
        // so Programs starts closed each time the mobile nav opens.
        nav.querySelectorAll('.nav-dropdown.is-open').forEach((dd) => {
          dd.classList.remove('is-open');
          const t = dd.querySelector(':scope > a');
          if (t) t.setAttribute('aria-expanded', 'false');
        });
      });
      // Close on link click (mobile) — but NOT on the Programs dropdown trigger itself
      nav.querySelectorAll('.nav-menu a').forEach(a => {
        const isDropdownTrigger = a.parentElement && a.parentElement.classList.contains('nav-dropdown');
        if (isDropdownTrigger) return;
        a.addEventListener('click', () => {
          nav.classList.remove('is-open');
          toggle.classList.remove('is-open');
          document.body.style.overflow = '';
        });
      });
    }

    // Dropdown trigger (Programs) — toggle-on-click for touch/hybrid devices
    // and don't let href="#" hijack the page (scrolling to top).
    const dropdowns = nav.querySelectorAll('.nav-dropdown');
    dropdowns.forEach((dd) => {
      const trigger = dd.querySelector(':scope > a');
      if (!trigger) return;

      trigger.setAttribute('aria-expanded', 'false');

      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        const opened = dd.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', opened ? 'true' : 'false');
        // Close any sibling dropdowns
        dropdowns.forEach((other) => {
          if (other !== dd) {
            other.classList.remove('is-open');
            const otherTrig = other.querySelector(':scope > a');
            if (otherTrig) otherTrig.setAttribute('aria-expanded', 'false');
          }
        });
      });

      // Keyboard: Enter/Space toggles; Escape closes
      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          trigger.click();
        } else if (e.key === 'Escape') {
          dd.classList.remove('is-open');
          trigger.setAttribute('aria-expanded', 'false');
          trigger.focus();
        }
      });

      // Close when a submenu link is clicked (so user can navigate away cleanly)
      dd.querySelectorAll('.nav-submenu a').forEach((a) => {
        a.addEventListener('click', () => {
          dd.classList.remove('is-open');
          trigger.setAttribute('aria-expanded', 'false');
        });
      });
    });

    // Close any open dropdown when clicking outside the nav
    document.addEventListener('click', (e) => {
      if (!e.target.closest || e.target.closest('.nav-dropdown')) return;
      dropdowns.forEach((dd) => {
        if (dd.classList.contains('is-open')) {
          dd.classList.remove('is-open');
          const t = dd.querySelector(':scope > a');
          if (t) t.setAttribute('aria-expanded', 'false');
        }
      });
    });

    // Close any open dropdown when user resizes across the mobile breakpoint
    let lastW = window.innerWidth;
    window.addEventListener('resize', () => {
      if ((lastW > 900) !== (window.innerWidth > 900)) {
        dropdowns.forEach((dd) => {
          dd.classList.remove('is-open');
          const t = dd.querySelector(':scope > a');
          if (t) t.setAttribute('aria-expanded', 'false');
        });
      }
      lastW = window.innerWidth;
    }, { passive: true });
  }

  // --------------------------------------------------------------------------
  // HERO SPLIT-TEXT — split H1 into lines with overflow-hidden wrappers so
  //   each line can slide up independently. No external lib required.
  // --------------------------------------------------------------------------
  function initHeroSplit() {
    const h1 = document.querySelector('.hero-h1');
    if (!h1) return;

    // Source: a single H1 with <span class="sl"> wrappers for each logical line.
    // We convert each <span class="sl"> into <span class="split-line"><span>…</span></span>
    h1.querySelectorAll('.sl').forEach(el => {
      el.classList.add('split-line');
      const inner = document.createElement('span');
      while (el.firstChild) inner.appendChild(el.firstChild);
      el.appendChild(inner);
    });
  }

  // --------------------------------------------------------------------------
  // GSAP — all scroll-linked and sequenced animations
  // --------------------------------------------------------------------------
  function initGSAPAnimations() {
    if (prefersReduced) {
      document.querySelectorAll('.reveal, .split-line, .img-reveal').forEach(el => {
        el.classList.add('is-in');
      });
      return;
    }

    // ---- Hero sequenced entrance ----
    const heroTL = gsap.timeline({
      defaults: { ease: 'power3.out' }
    });

    heroTL
      .from('.hero-location, .hero-established', {
        y: 16, opacity: 0, duration: 0.8, stagger: 0.1
      }, 0.1)
      .to('.hero-h1 .split-line', {
        onStart: () => document.querySelectorAll('.hero-h1 .split-line').forEach(el => el.classList.add('is-in'))
      }, 0.3)
      .from('.hero-sub', { y: 20, opacity: 0, duration: 0.9 }, 0.9)
      .from('.hero-actions > *', { y: 14, opacity: 0, duration: 0.7, stagger: 0.08 }, 1.1)
      .from('.hero-stat', { y: 24, opacity: 0, duration: 0.7, stagger: 0.06 }, 1.3)
      .from('.hero-scroll-hint', { opacity: 0, duration: 0.8 }, 1.5);

    // ---- Hero image parallax ----
    gsap.to('.hero-media img', {
      yPercent: 20,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });

    // ---- Interior page-hero parallax ----
    if (document.querySelector('.page-hero-media img')) {
      gsap.to('.page-hero-media img', {
        yPercent: 15,
        ease: 'none',
        scrollTrigger: {
          trigger: '.page-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });
    }

    // ---- Generic reveals ----
    document.querySelectorAll('.reveal').forEach(el => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () => el.classList.add('is-in')
      });
    });

    // ---- Split-line reveals (section titles) ----
    document.querySelectorAll('.split-line').forEach(line => {
      if (line.closest('.hero-h1')) return; // handled by hero TL
      ScrollTrigger.create({
        trigger: line,
        start: 'top 88%',
        once: true,
        onEnter: () => line.classList.add('is-in')
      });
    });

    // ---- Image-reveal curtain effect ----
    document.querySelectorAll('.img-reveal').forEach(el => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 82%',
        once: true,
        onEnter: () => el.classList.add('is-in')
      });
    });

    // ---- Coach-section image parallax ----
    gsap.to('.coach-media img', {
      yPercent: -8,
      ease: 'none',
      scrollTrigger: {
        trigger: '.coach',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.8
      }
    });

    // ---- Program cards cascade reveal ----
    gsap.from('.program-card', {
      y: 40,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      stagger: 0.08,
      scrollTrigger: {
        trigger: '.programs-grid',
        start: 'top 78%',
        once: true
      }
    });

    // ---- Gallery preview stagger ----
    gsap.from('.gallery-preview-grid .gpi', {
      y: 60,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      stagger: 0.1,
      scrollTrigger: {
        trigger: '.gallery-preview-grid',
        start: 'top 75%',
        once: true
      }
    });

    // ---- Gallery preview parallax on individual images ----
    document.querySelectorAll('.gpi img').forEach((img, i) => {
      gsap.to(img, {
        yPercent: -8 - (i % 3) * 3,
        ease: 'none',
        scrollTrigger: {
          trigger: img.closest('.gpi'),
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.7
        }
      });
    });

    // ---- Testimonial cascade ----
    gsap.from('.testimonial', {
      y: 40,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.12,
      scrollTrigger: {
        trigger: '.testimonial-grid',
        start: 'top 78%',
        once: true
      }
    });

    // ---- Manifesto quote scale-in ----
    gsap.from('.manifesto-quote', {
      scale: 0.96,
      opacity: 0,
      duration: 1.4,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.manifesto',
        start: 'top 70%',
        once: true
      }
    });

    // ---- PINNED HORIZONTAL SCROLL — pillars ----
    setupPillars();

    // ---- CTA title reveal ----
    gsap.from('.cta-title', {
      y: 40,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.cta',
        start: 'top 80%',
        once: true
      }
    });

    // Recalc scrolltrigger after images load
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  // --------------------------------------------------------------------------
  // Pillars now run as a pure-CSS auto marquee — no JS needed.
  // This stub is kept so existing call sites don't error.
  // --------------------------------------------------------------------------
  function setupPillars() { /* no-op: CSS-driven marquee */ }

  // --------------------------------------------------------------------------
  // Fallback reveals (when GSAP not available)
  // --------------------------------------------------------------------------
  function initFallbackAnimations() {
    const targets = document.querySelectorAll('.reveal, .split-line, .img-reveal');
    if (!('IntersectionObserver' in window)) {
      targets.forEach(t => t.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -80px 0px' });
    targets.forEach(t => io.observe(t));

    // Trigger hero split immediately
    document.querySelectorAll('.hero-h1 .split-line').forEach(el => {
      setTimeout(() => el.classList.add('is-in'), 200);
    });
  }

  // --------------------------------------------------------------------------
  // Counter animations (hero stats)
  // --------------------------------------------------------------------------
  function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const animate = (el) => {
      const target = parseFloat(el.dataset.count);
      const duration = 1800;
      const start = performance.now();
      const decimals = (el.dataset.count.split('.')[1] || '').length;
      const suffix = el.dataset.suffix || '';
      const step = (now) => {
        const elapsed = now - start;
        const t = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - t, 4);
        const val = target * eased;
        el.textContent = val.toFixed(decimals) + suffix;
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = target.toFixed(decimals) + suffix;
      };
      requestAnimationFrame(step);
    };

    if (prefersReduced) {
      counters.forEach(c => {
        const d = parseFloat(c.dataset.count);
        const dec = (c.dataset.count.split('.')[1] || '').length;
        c.textContent = d.toFixed(dec) + (c.dataset.suffix || '');
      });
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          animate(e.target);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => io.observe(c));
  }

  // --------------------------------------------------------------------------
  // Pillars marquee — manual prev/next + swipe (auto-scroll pauses on interaction)
  // --------------------------------------------------------------------------
  function initPillarsNav() {
    const marquee = document.querySelector('.pillars-marquee');
    if (!marquee) return;
    const track = marquee.querySelector('.pillars-track');
    const prev = marquee.querySelector('.pillars-nav--prev');
    const next = marquee.querySelector('.pillars-nav--next');
    if (!track) return;

    // Unique pillar count = half of total (duplicate set is appended for seamless loop).
    const pillars = Array.from(track.querySelectorAll('.pillar'));
    if (!pillars.length) return;
    const count = pillars.length / 2;
    let index = 0;
    let resumeTimer = null;

    function pillarStep() {
      // Each pillar's outer width = clientWidth + computed margin-right
      const first = pillars[0];
      if (!first) return 0;
      const style = window.getComputedStyle(first);
      const mr = parseFloat(style.marginRight) || 0;
      return first.getBoundingClientRect().width + mr;
    }

    function applyOffset() {
      const step = pillarStep();
      track.style.transform = `translate3d(${-(index * step)}px, 0, 0)`;
    }

    function goManual(dir) {
      marquee.classList.add('is-manual');
      // Normalize index within the real (non-duplicated) set
      index = (index + dir + count) % count;
      applyOffset();
      scheduleResume();
    }

    function scheduleResume() {
      // Don't auto-resume if user prefers reduced motion
      if (prefersReduced) return;
      if (resumeTimer) clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        marquee.classList.remove('is-manual');
        track.style.transform = '';
        index = 0;
      }, 9000);
    }

    if (prev) prev.addEventListener('click', () => goManual(-1));
    if (next) next.addEventListener('click', () => goManual(1));

    // Recompute position on resize while in manual mode
    window.addEventListener('resize', () => {
      if (marquee.classList.contains('is-manual')) applyOffset();
    }, { passive: true });

    // Touch swipe support
    let startX = 0, startY = 0, tracking = false;
    track.addEventListener('touchstart', (e) => {
      if (!e.touches[0]) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      tracking = true;
    }, { passive: true });
    track.addEventListener('touchend', (e) => {
      if (!tracking || !e.changedTouches[0]) return;
      tracking = false;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        goManual(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  // --------------------------------------------------------------------------
  // SCHEDULE — filter pills (adult / women / teens / kids / little / all)
  // --------------------------------------------------------------------------
  function initScheduleFilter() {
    const filter = document.querySelector('.sched-filter');
    const grid = document.querySelector('.sched-grid');
    if (!filter || !grid) return;

    const pills = filter.querySelectorAll('.sched-pill');
    if (!pills.length) return;

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const value = pill.getAttribute('data-filter') || 'all';
        pills.forEach((p) => {
          const active = p === pill;
          p.classList.toggle('is-active', active);
          p.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        grid.setAttribute('data-active-filter', value);
      });
    });
  }

  // --------------------------------------------------------------------------
  // FREE-CLASS MODAL — intercepts any link pointing to #trial or
  // contact.html#trial, plus anything with data-open-modal="free-class".
  // Opens on load if the URL hash is #trial (e.g. direct link from other
  // pages before JS was ready).
  // --------------------------------------------------------------------------
  function initFreeClassModal() {
    const modal = document.getElementById('free-class-modal');
    if (!modal) return;

    let lastTrigger = null;

    const open = (trigger) => {
      lastTrigger = trigger || null;
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      // Focus first focusable field shortly after paint
      const firstInput = modal.querySelector('input, select, textarea, button');
      if (firstInput) setTimeout(() => firstInput.focus(), 50);
    };

    const close = () => {
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      // Restore focus to whatever opened the modal
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
      // Clean the #trial hash so reloading doesn't reopen unexpectedly
      if (window.location.hash === '#trial') {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    };

    // Click triggers — any anchor pointing at #trial on any page, or
    // any element with data-open-modal="free-class"
    const triggerSelector = 'a[href$="#trial"], a[href*="contact.html#trial"], [data-open-modal="free-class"]';
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest(triggerSelector);
      if (trigger) {
        e.preventDefault();
        open(trigger);
        return;
      }
      // Close when clicking the backdrop or any [data-modal-close] button
      const closer = e.target.closest('[data-modal-close]');
      if (closer && modal.contains(closer)) {
        e.preventDefault();
        close();
      }
    });

    // Escape key closes
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') {
        close();
      }
    });

    // Open on load if URL hash is #trial (fallback from another page)
    if (window.location.hash === '#trial') {
      // small delay so the reveal animations etc. don't clobber focus
      setTimeout(() => open(null), 150);
    }
  }

  // --------------------------------------------------------------------------
  // Year in footer
  // --------------------------------------------------------------------------
  function initYear() {
    const y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  }

})();

/* ============================================================================
   TESTIMONIAL CAROUSEL — Student Voices
   ============================================================================ */
(function () {
  const REVIEWS = [
    {
      quote: "To say that my son loves jiu-jitsu sometimes feels like an understatement. Over the last three months he's acquired an unwavering confidence, great discipline and is always asking for more! As a whole this gym doesn't just provide an outlet for kids to build confidence, respect and technique, but an incredible community that is uplifted by the professors. If you were questioning whether or not to give jiu-jitsu a chance, this is your sign!",
      author: "Natividad L.",
      program: "Kids BJJ",
      rating: 5
    },
    {
      quote: "The Professors are incredibly patient, kind, and truly understand how to work with young kids. They make the classes fun, engaging, and age-appropriate, while still teaching important skills like discipline, focus, and respect. Since joining, my son's confidence has grown so much. He always looks forward to class and loves showing us the moves he learned. It's been amazing to see how much he's learning — not just in terms of jiu-jitsu, but also in character.",
      author: "Inbum B.",
      program: "Kids BJJ",
      rating: 5
    },
    {
      quote: "I've been training at CJJF for about a month now and I can't say enough good things about it. From day one, the atmosphere has been incredibly welcoming and friendly. The instructor is highly knowledgeable, and great at breaking things down in a way that makes sense. Every class is fun, challenging, and well-structured — there's always something new to learn. Whether you're training to compete, get in shape, or just learn a new skill, there's a spot for you here.",
      author: "Edgar M.",
      program: "Adult Jiu-Jitsu",
      rating: 5
    },
    {
      quote: "I had no idea what jiujitsu would be like until my first day. Although it felt awkward at first, the more I came to train, the more I felt comfortable. The people training with you eventually become your friends and you end up falling in love with the sport! Also, I got into amazing shape. I recommend training with CJJF, Vegas!",
      author: "Joleen S.",
      program: "Adult Jiu-Jitsu",
      rating: 5
    },
    {
      quote: "The owner of CJJF Vegas truly goes above and beyond to make everyone feel welcome and cared for. You can tell they are passionate about creating a supportive and safe environment for all students. They take the time to connect with everyone personally and ensure the gym feels like a community, not just a training space. It's rare to find someone who genuinely cares about their student's progress and well-being as much as they do.",
      author: "Rocio S.",
      program: "Adult Jiu-Jitsu",
      rating: 5
    },
    {
      quote: "I wanted to try some jiu jitsu for the first time during some downtime here in Vegas. I've heard through friends about CJJF Vegas and decided to try it out. Was a super positive experience. From the moment I was greeted by the owner Mana to getting trained by the instructors, they made me feel so welcome. If I was living in Vegas I would definitely make this my second home. Don't miss out on an awesome experience.",
      author: "Jericho L.",
      program: "Adult Jiu-Jitsu",
      rating: 5
    },
    {
      quote: "My boys really enjoy it here. The coaches are great. I love that they offer a homeschool class during the day — or you could have your kids come to the evening classes, if you prefer.",
      author: "Deanna B.",
      program: "Kids BJJ",
      rating: 5
    },
    {
      quote: "Everyone is super friendly and welcoming. The owners and instructors took the time to answer my questions about the classes and made me feel more confident to get into the sport. I highly recommend going!",
      author: "Theresa",
      program: "",
      rating: 5
    },
    {
      quote: "CJJF is a family friendly environment. The gym is welcoming and provides activities for all members of the family. Once becoming a member, you'll enter a community that feels like family. You'll meet different people from different backgrounds that help support you in and out of the gym.",
      author: "Bernadette T.",
      program: "",
      rating: 5
    }
  ];

  const carousel = document.querySelector('[data-testimonial-carousel]');
  if (!carousel || !REVIEWS.length) return;

  const track       = carousel.querySelector('[data-testimonial-track]');
  const dotsWrap    = carousel.querySelector('[data-testimonial-dots]');
  const prevBtn     = carousel.querySelector('[data-testimonial-prev]');
  const nextBtn     = carousel.querySelector('[data-testimonial-next]');

  // Render cards
  track.innerHTML = REVIEWS.map((r, i) => {
    const stars   = '\u2605'.repeat(r.rating || 5);
    const program = r.program ? `<span class="testimonial-program">${r.program}</span>` : '';
    return `<article class="testimonial-card" data-index="${i}" aria-roledescription="testimonial">
        <div class="testimonial-stars" aria-label="${r.rating || 5} out of 5 stars">${stars}</div>
        <p class="testimonial-quote">${r.quote}</p>
        <div class="testimonial-attribution">
          <span class="testimonial-author">${r.author}</span>
          ${program}
        </div>
      </article>`;
  }).join('');

  // Render dots
  dotsWrap.innerHTML = REVIEWS.map((_, i) =>
    `<button class="testimonial-dot${i === 0 ? ' is-active' : ''}" data-dot="${i}" role="tab" aria-label="Go to testimonial ${i + 1}"></button>`
  ).join('');

  const cards = track.querySelectorAll('.testimonial-card');
  const dots  = dotsWrap.querySelectorAll('.testimonial-dot');
  let current = 0;

  function scrollToCard(index) {
    const card = cards[index];
    if (!card) return;
    const trackRect = track.getBoundingClientRect();
    const cardRect  = card.getBoundingClientRect();
    const offset    = (cardRect.left - trackRect.left) - (trackRect.width - cardRect.width) / 2;
    track.scrollTo({ left: track.scrollLeft + offset, behavior: 'smooth' });
  }

  function setActive(index) {
    current = Math.max(0, Math.min(REVIEWS.length - 1, index));
    dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === REVIEWS.length - 1;
  }

  prevBtn.addEventListener('click', () => { setActive(current - 1); scrollToCard(current); });
  nextBtn.addEventListener('click', () => { setActive(current + 1); scrollToCard(current); });
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { setActive(i); scrollToCard(i); });
  });

  // Sync dot to scroll position
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && entry.intersectionRatio > 0.6) {
        setActive(parseInt(entry.target.dataset.index, 10));
      }
    });
  }, { root: track, threshold: [0.6] });
  cards.forEach(card => io.observe(card));

  // Auto-advance
  const INTERVAL = 5000;
  let autoTimer = null;

  function startAuto() {
    stopAuto();
    autoTimer = setInterval(() => {
      const next = current < REVIEWS.length - 1 ? current + 1 : 0;
      setActive(next);
      scrollToCard(current);
    }, INTERVAL);
  }

  function stopAuto() {
    clearInterval(autoTimer);
  }

  // Pause on hover or drag, resume after
  carousel.addEventListener('mouseenter', stopAuto);
  carousel.addEventListener('mouseleave', startAuto);

  // Mouse drag-to-scroll
  let isDown = false, startX = 0, scrollStart = 0;
  track.addEventListener('mousedown', (e) => {
    isDown = true;
    stopAuto();
    track.classList.add('is-dragging');
    startX = e.pageX - track.offsetLeft;
    scrollStart = track.scrollLeft;
  });
  ['mouseleave', 'mouseup'].forEach(evt => {
    track.addEventListener(evt, () => {
      if (isDown) { isDown = false; track.classList.remove('is-dragging'); startAuto(); }
    });
  });
  track.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    track.scrollLeft = scrollStart - (e.pageX - track.offsetLeft - startX) * 1.5;
  });

  // Pause auto on manual button/dot interaction, restart after
  [prevBtn, nextBtn].forEach(btn => {
    btn.addEventListener('click', () => { stopAuto(); startAuto(); });
  });
  dots.forEach(dot => {
    dot.addEventListener('click', () => { stopAuto(); startAuto(); });
  });

  // Keyboard navigation
  carousel.setAttribute('tabindex', '0');
  carousel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  { prevBtn.click(); e.preventDefault(); }
    if (e.key === 'ArrowRight') { nextBtn.click(); e.preventDefault(); }
  });

  // Pause when tab is hidden, resume when visible
  document.addEventListener('visibilitychange', () => {
    document.hidden ? stopAuto() : startAuto();
  });

  setActive(0);
  startAuto();
})();
