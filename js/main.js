/* ==========================================================================
   Logic Tech - Main JavaScript File
   Interactive features, GSAP ScrollTrigger animations, Lenis smooth scrolling,
   custom cursor inertia, canvas particles, and component triggers.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  
  // Register GSAP Plugins
  gsap.registerPlugin(ScrollTrigger);

  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Check for reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    document.body.classList.add('reduce-motion');
  }

  /* ==========================================================================
     1. Preloader Animation
     ========================================================================== */
  const preloader = document.querySelector('.preloader');
  const loaderPercentage = document.querySelector('.loader-percentage');
  
  if (preloader && loaderPercentage) {
    let count = 0;
    const interval = setInterval(() => {
      count += Math.floor(Math.random() * 15) + 5;
      if (count >= 100) {
        count = 100;
        clearInterval(interval);
        
        // GSAP transition on completion
        const tl = gsap.timeline({
          onComplete: () => {
            preloader.classList.add('fade-out');
            document.body.style.overflow = 'initial';
            // Trigger initial page reveal
            triggerPageReveal();
          }
        });
        
        tl.to('.loader-ring', { scale: 0, opacity: 0, duration: 0.4, ease: 'power2.in' })
          .to('.loader-logo', { y: -50, opacity: 0, duration: 0.5, ease: 'power2.in' }, "-=0.2")
          .to('.loader-percentage', { opacity: 0, duration: 0.3 }, "-=0.3");
      }
      loaderPercentage.textContent = `${count}%`;
    }, 80);
  } else {
    // If no preloader, trigger page reveals directly
    triggerPageReveal();
  }

  /* ==========================================================================
     2. Custom Cursor (Disabled for default browser cursor support)
     ========================================================================== */

  /* ==========================================================================
     3. Lenis Smooth Scrolling
     ========================================================================== */
  let lenis;
  if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // standard easing
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    // Update ScrollTrigger on Lenis scroll
    lenis.on('scroll', ScrollTrigger.update);

    // Sync GSAP ticker with Lenis frame
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    // Disable GSAP lag smoothing to keep scrolling synchronized
    gsap.ticker.lagSmoothing(0);

    // Normalize scroll for GSAP + Lenis compatibility
    ScrollTrigger.normalizeScroll(true);

    // Force refresh ScrollTrigger after Lenis establishes to recalculate positions
    ScrollTrigger.refresh(true);
  }

  /* ==========================================================================
     4. Navigation Bar Sticky & Mobile Toggle
     ========================================================================== */
  const header = document.querySelector('header');
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  const navBackdrop = document.querySelector('.nav-backdrop');

  if (header) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        header.classList.add('sticky');
      } else {
        header.classList.remove('sticky');
      }
    });
  }

  function setMobileMenuOpen(isOpen) {
    if (!hamburger || !navLinks) return;

    hamburger.classList.toggle('active', isOpen);
    navLinks.classList.toggle('active', isOpen);
    if (navBackdrop) navBackdrop.classList.toggle('active', isOpen);
    document.body.classList.toggle('nav-open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      setMobileMenuOpen(!navLinks.classList.contains('active'));
    });

    if (navBackdrop) {
      navBackdrop.addEventListener('click', () => setMobileMenuOpen(false));
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navLinks.classList.contains('active')) {
        setMobileMenuOpen(false);
      }
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => setMobileMenuOpen(false));
    });
  }

  // Scrollspy for active menu items (Home page only)
  const sections = document.querySelectorAll('main > section[id]');
  const navItems = document.querySelectorAll('.nav-links-list li');

  if (sections.length > 0 && navItems.length > 0) {
    const observerOptions = {
      root: null,
      rootMargin: '-40% 0px -40% 0px', // Trigger when section occupies the middle of viewport
      threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navItems.forEach(item => {
            const link = item.querySelector('a');
            if (link) {
              const href = link.getAttribute('href');
              if (href === `#${id}` || (id === 'home' && (href === 'index.html' || href === '#home' || href === './' || href === '/'))) {
                item.classList.add('active');
              } else {
                item.classList.remove('active');
              }
            }
          });
        }
      });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));
  }

  /* ==========================================================================
     5. Scroll Progress Bar & Back to Top
     ========================================================================== */
  const scrollProgressBar = document.getElementById('scroll-progress');
  const backToTopBtn = document.querySelector('.back-to-top');

  window.addEventListener('scroll', () => {
    const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (totalScroll > 0) {
      const percentage = (window.scrollY / totalScroll) * 100;
      if (scrollProgressBar) scrollProgressBar.style.width = `${percentage}%`;
    }

    if (backToTopBtn) {
      if (window.scrollY > 300) {
        backToTopBtn.classList.add('active');
      } else {
        backToTopBtn.classList.remove('active');
      }
    }
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.5 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  /* ==========================================================================
     6. Page Entrance Reveals (GSAP)
     ========================================================================== */
  function triggerPageReveal() {
    // Hero Text Stagger
    if (document.querySelector('.hero-title')) {
      gsap.from('.hero-title .hero-title-sub', {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out'
      });

      gsap.from('.hero-title .gradient-text-alt', {
        y: 80,
        opacity: 0,
        duration: 1.2,
        ease: 'power4.out',
        delay: 0.15
      });

      gsap.from('.hero-desc', {
        y: 30,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        delay: 0.5
      });

      gsap.from('.hero-badge', {
        y: 20,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        delay: 0.2
      });

      gsap.from('.hero-btns', {
        y: 30,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        delay: 0.7
      });

      gsap.from('.hero-cta-note', {
        y: 15,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        delay: 0.85
      });

      gsap.from('.hero-trust', {
        y: 20,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        delay: 0.95,
        stagger: 0.08
      });

      gsap.from('.hero-graphic-wrapper', {
        scale: 0.9,
        opacity: 0,
        duration: 1.4,
        ease: 'power4.out',
        delay: 0.5
      });
    }

    // About Us image scroll animation (premium clip-path inset & scale reveal)
    if (document.querySelector('#about-team-img')) {
      gsap.fromTo('#about-team-img', 
        { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.15, opacity: 0 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          opacity: 1,
          duration: 1.8,
          ease: 'power4.inOut',
          scrollTrigger: {
            trigger: '#about-team-img',
            start: 'top 90%',
            toggleActions: 'play none none none'
          }
        }
      );
    }

    // About stats cards stagger
    if (document.querySelector('.about-stats-grid')) {
      gsap.from('.about-stat-card', {
        scrollTrigger: {
          trigger: '.about-stats-grid',
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        y: 30,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        stagger: 0.1
      });
    }

    // About feature cards stagger (about page)
    if (document.querySelector('.about-features-grid')) {
      gsap.from('.about-feature-card', {
        scrollTrigger: {
          trigger: '.about-features-grid',
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        y: 30,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        stagger: 0.12
      });
    }

    // Scroll Reveal trigger configurations for cards and general content
    gsap.utils.toArray('.reveal-up').forEach((elem) => {
      gsap.from(elem, {
        scrollTrigger: {
          trigger: elem,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        y: 50,
        opacity: 0,
        duration: 1,
        ease: 'power3.out'
      });
    });

    gsap.utils.toArray('.reveal-stagger-parent').forEach((parent) => {
      const children = parent.querySelectorAll('.reveal-stagger-item');
      gsap.from(children, {
        scrollTrigger: {
          trigger: parent,
          start: 'top 80%',
          toggleActions: 'play none none none'
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.15
      });
    });

    // Refresh ScrollTrigger to recalculate trigger positions accurately
    setTimeout(() => {
      ScrollTrigger.refresh(true);
    }, 300);

    // Defensive: ensure reveal elements are visible after animations complete
    setTimeout(() => {
      document.querySelectorAll('.reveal-up, .reveal-stagger-item, .reveal-stagger-parent').forEach(el => {
        el.style.opacity = '1';
        el.style.transform = 'none';
        el.style.visibility = 'visible';
      });
    }, 3000);

    // Re-calc ScrollTrigger on resize
    window.addEventListener('resize', () => {
      ScrollTrigger.refresh(true);
    });
  }

  /* ==========================================================================
     7. Floating Canvas Particles
     ========================================================================== */
  const canvas = document.getElementById('particles-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    const colors = ['#3B82F6', '#22D3EE', '#60A5FA'];

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement.offsetWidth;
      canvas.height = canvas.parentElement.offsetHeight;
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 1;
        this.speedX = Math.random() * 0.4 - 0.2;
        this.speedY = Math.random() * 0.4 - 0.2;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.alpha = Math.random() * 0.5 + 0.1;
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        
        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
          this.reset();
        }
      }
      draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = this.size * 2;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.restore();
      }
    }

    const initParticles = () => {
      particles = [];
      const count = Math.min(60, Math.floor(canvas.width / 20));
      for (let i = 0; i < count; i++) {
        particles.push(new Particle());
      }
    };
    initParticles();

    const animateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      requestAnimationFrame(animateParticles);
    };
    animateParticles();
  }

  /* ==========================================================================
     8. Card Cursor Glow Effect (Disabled)
     ========================================================================== */

  /* ==========================================================================
     9. Statistics Counters (GSAP Count-Up)
     ========================================================================== */
  const statNumbers = document.querySelectorAll('.stat-number');
  if (statNumbers.length > 0) {
    statNumbers.forEach(stat => {
      const targetVal = parseInt(stat.getAttribute('data-target'));
      const obj = { val: 0 };
      
      gsap.to(obj, {
        val: targetVal,
        duration: 2.5,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: stat,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        onUpdate: () => {
          // If 24/7 or has suffix, handle gracefully
          if (stat.getAttribute('data-suffix')) {
            stat.textContent = Math.floor(obj.val) + stat.getAttribute('data-suffix');
          } else {
            stat.textContent = Math.floor(obj.val);
          }
        }
      });
    });
  }

  /* ==========================================================================
     10. About Page Timeline (GSAP ScrollTrigger Draw)
     ========================================================================== */
  const timelineProgressLine = document.querySelector('.timeline-progress-line-fill');
  const timelineItems = document.querySelectorAll('.timeline-item');
  if (timelineProgressLine && timelineItems.length > 0) {
    gsap.fromTo(timelineProgressLine, 
      { height: '0%' }, 
      {
        height: '100%',
        ease: 'none',
        scrollTrigger: {
          trigger: '.timeline-container',
          start: 'top 40%',
          end: 'bottom 60%',
          scrub: true
        }
      }
    );

    timelineItems.forEach((item, index) => {
      const dot = item.querySelector('.timeline-dot');
      const content = item.querySelector('.timeline-content');
      
      gsap.from(dot, {
        scale: 0,
        backgroundColor: '#1e293b',
        duration: 0.5,
        scrollTrigger: {
          trigger: item,
          start: 'top 60%',
          toggleActions: 'play none none reverse'
        }
      });

      gsap.from(content, {
        x: index % 2 === 0 ? -50 : 50,
        opacity: 0,
        duration: 0.8,
        scrollTrigger: {
          trigger: item,
          start: 'top 65%',
          toggleActions: 'play none none reverse'
        }
      });
    });
  }

  /* ==========================================================================
     11. Multi-Currency Converter
     ========================================================================== */
  const CURRENCY_STORAGE_KEY = 'logictech-currency';
  const EXCHANGE_RATES = {
    PKR: 299.9,
    USD: 1,
    CAD: 1.36,
    GBP: 0.79,
    AED: 3.67,
    EUR: 0.92
  };
  const CURRENCY_SYMBOLS = {
    PKR: '\u20A8',
    USD: '$',
    CAD: 'C$',
    GBP: '\u00A3',
    AED: '\u062F.\u0625',
    EUR: '\u20AC'
  };
  let currentCurrency = localStorage.getItem(CURRENCY_STORAGE_KEY) || 'PKR';
  const billingToggle = document.getElementById('billing-toggle');
  const monthlyLabel = document.getElementById('monthly-label');
  const yearlyLabel = document.getElementById('yearly-label');
  const currencyDropdowns = document.querySelectorAll('.currency-dropdown');
  const priceValues = document.querySelectorAll('.price-val');
  const priceCurrencies = document.querySelectorAll('.price-currency');
  const priceSuffixes = document.querySelectorAll('.price-suffix');

  if (!Object.prototype.hasOwnProperty.call(EXCHANGE_RATES, currentCurrency)) {
    currentCurrency = 'PKR';
  }

  function getBillingPeriod() {
    if (!billingToggle) return 'yearly';
    return billingToggle.checked ? 'yearly' : 'monthly';
  }

  function getUsdFromAttr(priceEl, period) {
    const attrKey = period === 'yearly' ? 'data-usd-yearly' : 'data-usd-monthly';
    const raw = priceEl.getAttribute(attrKey);
    const parsed = parseFloat(String(raw).replace(/,/g, ''));
    return isNaN(parsed) ? 0 : parsed;
  }

  function getPkrFromAttr(priceEl, period) {
    const pkrKey = period === 'yearly' ? 'data-pkr-yearly' : 'data-pkr-monthly';
    const stored = priceEl.getAttribute(pkrKey);
    if (stored) {
      const parsed = parseInt(String(stored).replace(/,/g, ''), 10);
      if (!isNaN(parsed)) return parsed;
    }
    return Math.round(getUsdFromAttr(priceEl, period) * EXCHANGE_RATES.PKR);
  }

  function getPriceForElement(priceEl, period) {
    if (currentCurrency === 'PKR') {
      return String(getPkrFromAttr(priceEl, period));
    }
    if (currentCurrency === 'USD') {
      return String(getUsdFromAttr(priceEl, period));
    }
    const usd = getUsdFromAttr(priceEl, period);
    const rate = EXCHANGE_RATES[currentCurrency] || 1;
    return String(Math.round(usd * rate));
  }

  function formatPriceValue(raw) {
    if (raw === '' || raw === null || raw === undefined) return '';
    const numeric = typeof raw === 'number'
      ? raw
      : parseInt(String(raw).replace(/,/g, ''), 10);
    if (isNaN(numeric)) return raw;
    if (currentCurrency === 'USD') {
      return String(numeric);
    }
    return numeric.toLocaleString('en-PK');
  }

  function syncCurrencyDropdowns() {
    currencyDropdowns.forEach(dropdown => {
      dropdown.value = currentCurrency;
    });
  }

  function animatePriceUpdate(callback) {
    priceValues.forEach(price => {
      price.classList.add('price-animate-out');
    });

    setTimeout(() => {
      callback();
      priceValues.forEach(price => {
        price.classList.remove('price-animate-out');
        price.classList.add('price-animate-in');
        setTimeout(() => price.classList.remove('price-animate-in'), 350);
      });
    }, 200);
  }

  function updateAllPrices(animate = true) {
    const period = getBillingPeriod();

    const applyPrices = () => {
      priceValues.forEach(price => {
        const rawValue = getPriceForElement(price, period);
        price.textContent = formatPriceValue(rawValue);
      });

      priceCurrencies.forEach(currencyEl => {
        currencyEl.textContent = CURRENCY_SYMBOLS[currentCurrency] || '₨';
      });

      priceSuffixes.forEach(suffix => {
        suffix.textContent = period === 'yearly' ? '/ Year' : '/ Month';
      });
    };

    if (animate && priceValues.length > 0) {
      animatePriceUpdate(applyPrices);
    } else {
      applyPrices();
    }
  }

  function setCurrency(currency, animate = true) {
    if (!EXCHANGE_RATES[currency]) return;
    currentCurrency = currency;
    localStorage.setItem(CURRENCY_STORAGE_KEY, currentCurrency);
    syncCurrencyDropdowns();
    updateAllPrices(animate);
  }

  if (currencyDropdowns.length > 0) {
    syncCurrencyDropdowns();
    updateAllPrices(false);

    currencyDropdowns.forEach(dropdown => {
      dropdown.addEventListener('change', () => {
        setCurrency(dropdown.value);
      });
    });
  }

  if (billingToggle && priceValues.length > 0) {
    syncBillingLabels();
    billingToggle.addEventListener('change', () => {
      syncBillingLabels();
      updateAllPrices(true);
    });
  }

  function syncBillingLabels() {
    if (!billingToggle || !monthlyLabel || !yearlyLabel) return;
    monthlyLabel.classList.toggle('active', !billingToggle.checked);
    yearlyLabel.classList.toggle('active', billingToggle.checked);
  }

  /* ==========================================================================
     12. Reviews Carousel Slider with Auto-Play
     ========================================================================== */
  const reviewTrack = document.querySelector('.reviews-track');
  const nextBtn = document.querySelector('.carousel-btn-next');
  const prevBtn = document.querySelector('.carousel-btn-prev');
  
  if (reviewTrack) {
    const cards = Array.from(reviewTrack.children);
    let cardWidth = cards[0].getBoundingClientRect().width + 32; // plus margin
    let currentIndex = 0;
    let autoSlideInterval;

    const moveTrack = (index) => {
      gsap.to(reviewTrack, {
        x: -index * cardWidth,
        duration: 0.8,
        ease: 'power3.out'
      });
      currentIndex = index;
    };

    const handleNext = () => {
      const visibleCardsCount = Math.floor(reviewTrack.parentElement.offsetWidth / cardWidth);
      const maxScroll = Math.max(0, cards.length - (visibleCardsCount > 0 ? visibleCardsCount : 1));
      if (maxScroll <= 0) return;
      if (currentIndex < maxScroll) {
        moveTrack(currentIndex + 1);
      } else {
        moveTrack(0); // loop back
      }
    };

    const handlePrev = () => {
      const visibleCardsCount = Math.floor(reviewTrack.parentElement.offsetWidth / cardWidth);
      const maxScroll = Math.max(0, cards.length - (visibleCardsCount > 0 ? visibleCardsCount : 1));
      if (maxScroll <= 0) return;
      if (currentIndex > 0) {
        moveTrack(currentIndex - 1);
      } else {
        moveTrack(maxScroll); // loop to end
      }
    };

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        handleNext();
        resetAutoSlide();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        handlePrev();
        resetAutoSlide();
      });
    }

    const startAutoSlide = () => {
      autoSlideInterval = setInterval(handleNext, 4000);
    };

    const stopAutoSlide = () => {
      clearInterval(autoSlideInterval);
    };

    const resetAutoSlide = () => {
      stopAutoSlide();
      startAutoSlide();
    };

    startAutoSlide();

    // Pause auto slide on hover
    const carouselContainer = reviewTrack.parentElement;
    if (carouselContainer) {
      carouselContainer.addEventListener('mouseenter', stopAutoSlide);
      carouselContainer.addEventListener('mouseleave', startAutoSlide);
    }

    window.addEventListener('resize', () => {
      cardWidth = cards[0].getBoundingClientRect().width + 32;
      moveTrack(currentIndex);
    });
  }

  /* ==========================================================================
     13. Contact Form Validation & Custom Success Alert
     ========================================================================== */
  const contactForm = document.getElementById('logictech-contact-form');
  if (contactForm) {
    const inputs = contactForm.querySelectorAll('input[required], textarea[required], select[required]');
    
    // Animate floating labels & focus effects
    inputs.forEach(input => {
      const wrapper = input.parentElement;
      
      input.addEventListener('focus', () => {
        wrapper.classList.add('focused');
      });
      
      input.addEventListener('blur', () => {
        wrapper.classList.remove('focused');
        if (input.value !== '') {
          wrapper.classList.add('has-value');
        } else {
          wrapper.classList.remove('has-value');
        }
      });
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      // Reset previous error indicators
      inputs.forEach(input => {
        const errorEl = input.parentElement.querySelector('.form-error-msg');
        if (errorEl) errorEl.remove();
        input.parentElement.classList.remove('form-error');
      });

      // Validate empty fields & structural format
      inputs.forEach(input => {
        let fieldValid = true;
        let errorText = 'This field is required';

        if (input.value.trim() === '') {
          fieldValid = false;
        } else if (input.type === 'email') {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(input.value)) {
            fieldValid = false;
            errorText = 'Enter a valid email address';
          }
        } else if (input.id === 'phone' && input.value !== '') {
          const phoneRegex = /^[+]*[(]{0,1}[0-9]{1,4}[)]{0,1}[-\s./0-9]*$/;
          if (!phoneRegex.test(input.value)) {
            fieldValid = false;
            errorText = 'Enter a valid phone number';
          }
        }

        if (!fieldValid) {
          isValid = false;
          input.parentElement.classList.add('form-error');
          
          const errorMsg = document.createElement('span');
          errorMsg.className = 'form-error-msg';
          errorMsg.textContent = errorText;
          input.parentElement.appendChild(errorMsg);
          
          // Animate error bounce
          gsap.from(errorMsg, {
            y: -10,
            opacity: 0,
            duration: 0.3,
            ease: 'back.out'
          });
        }
      });

      if (isValid) {
        // Show premium feedback message
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const origBtnText = submitBtn.innerHTML;
        
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Sending Message <div class="btn-spinner"></div>';
        
        // Mock successful AJAX delivery
        setTimeout(() => {
          // Success alert popup creation
          const alertBox = document.createElement('div');
          alertBox.className = 'form-success-popup glassmorphism';
          alertBox.innerHTML = `
            <div class="success-icon-wrap">
              <i data-lucide="check-circle" class="success-icon"></i>
            </div>
            <h4>Message Sent Successfully!</h4>
            <p>Thank you for reaching out, our specialists will contact you shortly.</p>
            <button class="btn btn-primary btn-alert-close">Awesome</button>
          `;
          document.body.appendChild(alertBox);
          
          if (typeof lucide !== 'undefined') {
            lucide.createIcons();
          }

          // Trigger Success Modal reveal
          gsap.fromTo(alertBox, 
            { scale: 0.8, opacity: 0, x: '-50%', y: '-50%' },
            { scale: 1, opacity: 1, left: '50%', top: '50%', position: 'fixed', zIndex: 10002, duration: 0.6, ease: 'back.out(1.7)' }
          );

          // Dark overlay behind success alert
          const backdrop = document.createElement('div');
          backdrop.className = 'modal-backdrop';
          document.body.appendChild(backdrop);
          gsap.to(backdrop, { opacity: 0.7, duration: 0.4 });

          // Reset Form
          contactForm.reset();
          inputs.forEach(input => input.parentElement.classList.remove('has-value'));

          // Close alert action
          const closeBtn = alertBox.querySelector('.btn-alert-close');
          closeBtn.addEventListener('click', () => {
            gsap.to(alertBox, {
              scale: 0.8,
              opacity: 0,
              duration: 0.4,
              onComplete: () => alertBox.remove()
            });
            gsap.to(backdrop, {
              opacity: 0,
              duration: 0.4,
              onComplete: () => backdrop.remove()
            });
            submitBtn.disabled = false;
            submitBtn.innerHTML = origBtnText;
          });

        }, 2000);
      }
    });
  }

  /* ==========================================================================
     14. Hero Mouse Parallax Effect
     ========================================================================== */
  const heroSection = document.querySelector('.hero');
  const heroImageContainer = document.querySelector('.hero-image-container');
  const heroFloaters = document.querySelectorAll('.floating-card');

  if (heroSection && heroImageContainer) {
    heroSection.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const moveX = (x - rect.width / 2) / (rect.width / 2) * 15;
      const moveY = (y - rect.height / 2) / (rect.height / 2) * 15;

      gsap.to(heroImageContainer, {
        x: moveX,
        y: moveY,
        duration: 0.6,
        ease: 'power2.out'
      });

      heroFloaters.forEach((floater, idx) => {
        const factor = 0.5 + idx * 0.4;
        gsap.to(floater, {
          x: -moveX * factor,
          y: -moveY * factor,
          duration: 0.8 + idx * 0.1,
          ease: 'power2.out'
        });
      });
    });

    heroSection.addEventListener('mouseleave', () => {
      gsap.to(heroImageContainer, { x: 0, y: 0, duration: 1, ease: 'power2.out' });
      heroFloaters.forEach(floater => {
        gsap.to(floater, { x: 0, y: 0, duration: 1, ease: 'power2.out' });
      });
    });
  }

  /* ==========================================================================
     15. Process Section Steps Reveal (Horizontal/Vertical GSAP Line Fill)
     ========================================================================== */
  const devTimelineTrack = document.querySelector('.timeline-track');
  const devTimelineLineFill = document.querySelector('.timeline-line-fill');
  const devTimelineSteps = document.querySelectorAll('.timeline-step');
  
  if (devTimelineTrack && devTimelineLineFill && devTimelineSteps.length > 0) {
    const isDesktop = window.innerWidth > 1024;
    
    gsap.fromTo(devTimelineLineFill,
      { [isDesktop ? 'width' : 'height']: '0%' },
      {
        [isDesktop ? 'width' : 'height']: '100%',
        ease: 'none',
        scrollTrigger: {
          trigger: devTimelineTrack,
          start: isDesktop ? 'top 75%' : 'top 60%',
          end: isDesktop ? 'bottom 60%' : 'bottom 80%',
          scrub: true
        }
      }
    );
    
    devTimelineSteps.forEach((step, idx) => {
      const node = step.querySelector('.timeline-node');
      const content = step.querySelector('.timeline-step-content');
      
      gsap.from(node, {
        scale: 0,
        backgroundColor: '#111827',
        duration: 0.5,
        scrollTrigger: {
          trigger: step,
          start: isDesktop ? 'top 80%' : 'top 75%',
          toggleActions: 'play none none reverse'
        }
      });
      
      gsap.from(content, {
        y: 30,
        opacity: 0,
        duration: 0.6,
        scrollTrigger: {
          trigger: step,
          start: isDesktop ? 'top 80%' : 'top 75%',
          toggleActions: 'play none none reverse'
        }
      });
    });
  }

  /* ==========================================================================
     16. Portfolio Dynamic Modal & Project Previews
     ========================================================================== */
  const projectDetails = {
    'school-mgmt': {
      title: 'School Management System',
      category: 'Custom Software',
      desc: 'A comprehensive educational ERP system that integrates student databases, class schedules, grading metrics, teacher rosters, payroll management, and parent communication channels into a secure unified dashboard.',
      client: 'Oakridge Academic Group',
      date: 'January 2025',
      tech: 'ASP.NET, Microsoft SQL Server, Bootstrap'
    },
    'inventory-mgmt': {
      title: 'Inventory Management System',
      category: 'Custom Software',
      desc: 'A real-time inventory tracking suite designed for logistics and warehousing. Features automated low-stock reordering alerts, sales pipeline analysis, barcode scanning sync, and multi-warehouse dashboard management.',
      client: 'Apex Global Logistics',
      date: 'November 2024',
      tech: 'Laravel, MySQL, JavaScript'
    },
    'blood-donation': {
      title: 'Blood Donation Portal',
      category: 'Website Development',
      desc: 'An interactive healthcare platform linking volunteers with blood banks and emergency dispatch coordinators. Incorporates live donor maps, immediate SMS request broadcasts, and schedule triggers.',
      client: 'Regional Health Council',
      date: 'August 2025',
      tech: 'HTML5, CSS3, JavaScript, PHP, MySQL'
    },
    'vaccination-mgmt': {
      title: 'Vaccination Management System',
      category: 'Custom Software',
      desc: 'A highly secure deployment to register, schedule, and verify immunization entries. Implements cold-chain inventory monitoring alerts, digital QR vaccination passports, and automated email reminders.',
      client: 'National Health Department',
      date: 'March 2025',
      tech: 'ASP.NET Core, Microsoft SQL Server'
    },
    'ecommerce-store': {
      title: 'Futuristic E-Commerce Store',
      category: 'E-Commerce Development',
      desc: 'An ultra-premium apparel retail experience using dynamic animations, rapid product filter indexing, glassmorphic layout wrappers, instant Stripe and Apple Pay integrations, and optimized layouts.',
      client: 'Voltex Streetwear',
      date: 'June 2026',
      tech: 'HTML5, Tailwind CSS, JavaScript ES6'
    },
    'real-estate': {
      title: 'Real Estate Website',
      category: 'Website Development',
      desc: 'A luxury real estate platform featuring high-resolution interactive real estate listings, 3D property virtual walkthrough clips, localized neighborhood price charts, and direct booking triggers.',
      client: 'Summit Estates',
      date: 'October 2025',
      tech: 'JavaScript, PHP, SQL Server, GitHub'
    }
  };

  const projectModalBackdrop = document.querySelector('.project-modal-backdrop');
  const projectModal = document.querySelector('.project-modal');
  const projectModalClose = document.querySelector('.project-modal-close');
  const portfolioGridItems = document.querySelectorAll('.portfolio-item');

  if (projectModalBackdrop && projectModal && projectModalClose) {
    portfolioGridItems.forEach(item => {
      item.addEventListener('click', () => {
        const projectId = item.getAttribute('data-project');
        const data = projectDetails[projectId];
        
        if (data) {
          document.getElementById('modal-tag').textContent = data.category;
          document.getElementById('modal-title').textContent = data.title;
          document.getElementById('modal-desc').textContent = data.desc;
          document.getElementById('modal-client').textContent = data.client;
          document.getElementById('modal-date').textContent = data.date;
          document.getElementById('modal-tech').textContent = data.tech;

          projectModalBackdrop.classList.add('active');
          projectModal.classList.add('active');
          
          if (lenis) lenis.stop();
          document.body.style.overflow = 'hidden';
          
          // Animate content reveal
          gsap.from('.modal-content-anim', {
            y: 30,
            opacity: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power3.out'
          });
        }
      });
    });

    const closeProjectModal = () => {
      projectModalBackdrop.classList.remove('active');
      projectModal.classList.remove('active');
      
      if (lenis) lenis.start();
      document.body.style.overflow = 'initial';
    };

    projectModalClose.addEventListener('click', closeProjectModal);
    projectModalBackdrop.addEventListener('click', (e) => {
      if (e.target === projectModalBackdrop) closeProjectModal();
    });
  }

  /* ==========================================================================
      17. Newsletter Form
      ========================================================================== */
  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('.newsletter-input');
      if (input && input.value.trim() !== '') {
        const btn = newsletterForm.querySelector('.newsletter-btn');
        const origHtml = btn.innerHTML;
        btn.innerHTML = '<div class="btn-spinner"></div>';
        setTimeout(() => {
          btn.innerHTML = '<i data-lucide="check"></i>';
          if (typeof lucide !== 'undefined') lucide.createIcons();
          input.value = '';
          setTimeout(() => {
            btn.innerHTML = origHtml;
            if (typeof lucide !== 'undefined') lucide.createIcons();
          }, 2000);
        }, 1000);
      }
    });
  }

  /* ==========================================================================
      18. FAQ Accordion Animation
      ========================================================================== */
  const faqItems = document.querySelectorAll('.faq-item');
  if (faqItems.length > 0) {
    faqItems.forEach(item => {
      const header = item.querySelector('.faq-header');
      const body = item.querySelector('.faq-body');

      if (header && body) {
        header.addEventListener('click', () => {
          const isOpen = item.classList.contains('active');

          // Close other accordion elements
          faqItems.forEach(otherItem => {
            if (otherItem !== item) {
              otherItem.classList.remove('active');
              const otherBody = otherItem.querySelector('.faq-body');
              gsap.to(otherBody, { height: 0, opacity: 0, duration: 0.4, ease: 'power2.out' });
            }
          });

          // Toggle current
          if (isOpen) {
            item.classList.remove('active');
            gsap.to(body, { height: 0, opacity: 0, duration: 0.4, ease: 'power2.out' });
          } else {
            item.classList.add('active');
            gsap.to(body, {
              height: body.scrollHeight,
              opacity: 1,
              duration: 0.5,
              ease: 'power3.out'
            });
          }
        });
      }
    });
  }

});
