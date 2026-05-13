'use strict';

// Initialize AOS (Animate on Scroll)
document.addEventListener('DOMContentLoaded', () => {
  AOS.init({
    duration: 800,
    easing: 'ease-in-out',
    once: false,
    mirror: true,
    offset: 50,
    delay: 100,
  });
});

(function () {
  // Helpers
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // Enhance nav toggle with ARIA (attributes only; interaction handled elsewhere)
  const navToggle = $('#nav-toggle');
  const navMenu = $('#nav-menu');
  if (navToggle && navMenu) {
    navToggle.setAttribute('role', 'button');
    navToggle.setAttribute('tabindex', '0');
    navToggle.setAttribute('aria-controls', 'nav-menu');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  // Enhanced sticky navbar with smooth animations
  const navbar = $('.navbar');
  const onScrollNav = () => {
    if (!navbar) return;
    const scrolled = window.scrollY > 20;
    
    if (scrolled) {
      navbar.classList.add('navbar-scrolled');
      // Add subtle animation to navbar links when scrolled
      $$('.nav-link').forEach((link, index) => {
        link.style.transitionDelay = `${index * 0.05}s`;
      });
    } else {
      navbar.classList.remove('navbar-scrolled');
      // Reset transition delays
      $$('.nav-link').forEach(link => {
        link.style.transitionDelay = '0s';
      });
    }
  };
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  // Smooth scroll for anchor links
  $$('.nav-link').forEach((link) => {
    const href = link.getAttribute('href') || '';
    if (href.startsWith('#')) {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = $(href);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  });

  // Scroll animations (AOS-like) using IntersectionObserver
  const aosElements = $$('[data-aos]');
  if ('IntersectionObserver' in window && aosElements.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('aos-animate');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
    );
    aosElements.forEach((el) => observer.observe(el));
  } else {
    // Fallback
    aosElements.forEach((el) => el.classList.add('aos-animate'));
  }

  // Testimonials slider: guard against missing dots length
  const slider = $('#testimonials-slider');
  const slides = slider ? $$('.testimonial', slider) : [];
  const dots = $$('.dot');
  let current = slides.findIndex((s) => s.classList.contains('active'));
  if (current < 0) current = 0;

  const goTo = (index) => {
    if (!slides.length) return;
    
    // Get the current and next slide
    const currentSlide = slides[current];
    current = (index + slides.length) % slides.length;
    const nextSlide = slides[current];
    
    // Add transition classes
    if (currentSlide) {
      currentSlide.classList.add('slide-exit');
      setTimeout(() => {
        currentSlide.classList.remove('active', 'slide-exit');
      }, 300);
    }
    
    if (nextSlide) {
      nextSlide.classList.add('slide-enter');
      nextSlide.classList.add('active');
      setTimeout(() => {
        nextSlide.classList.remove('slide-enter');
      }, 300);
    }
    
    // Update dots
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  };

  dots.forEach((d, i) => {
    d.setAttribute('role', 'button');
    d.setAttribute('tabindex', '0');
    d.setAttribute('aria-label', `Go to slide ${i + 1}`);
    d.addEventListener('click', () => goTo(i));
    d.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        goTo(i);
      }
    });
  });

  let sliderTimer = null;
  const startAuto = () => {
    if (sliderTimer) clearInterval(sliderTimer);
    sliderTimer = setInterval(() => goTo(current + 1), 6000);
  };
  if (slides.length) startAuto();

  if (slider) {
    slider.addEventListener('mouseenter', () => sliderTimer && clearInterval(sliderTimer));
    slider.addEventListener('mouseleave', startAuto);
  }

  // Contact form handler (demo)
  const form = $('#contact-form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      console.log('Form submitted:', data);
      // Placeholder: integrate with your backend or service (e.g., Formspree)
      form.reset();
      const btn = form.querySelector('button[type="submit"]');
      const original = btn ? btn.textContent : '';
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Sent!';
        setTimeout(() => {
          btn.disabled = false;
          btn.textContent = original || 'Send Message';
        }, 1800);
      }
    });
  }

  // Click-to-call functionality for contact items
  const clickablePhoneItems = $$('.clickable-phone');
  clickablePhoneItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const phoneNumber = item.getAttribute('data-phone');
      if (phoneNumber) {
        // Open phone dialer with the number
        window.location.href = `tel:${phoneNumber}`;
      }
    });

    // Add keyboard support for accessibility
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const phoneNumber = item.getAttribute('data-phone');
        if (phoneNumber) {
          window.location.href = `tel:${phoneNumber}`;
        }
      }
    });

    // Make items focusable for keyboard navigation
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.setAttribute('aria-label', `Call ${item.querySelector('h4').textContent} at ${item.getAttribute('data-phone')}`);
  });
})();

(function enhanceMenu() {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const navToggle = $('#nav-toggle');
  const navMenu = $('#nav-menu');
  const overlay = $('#nav-overlay');

  if (!navToggle || !navMenu || !overlay) return;

  const openMenu = () => {
    navMenu.classList.add('show');
    overlay.classList.add('show');
    navToggle.classList.add('active');
    document.body.classList.add('menu-open');
    navToggle.setAttribute('aria-expanded', 'true');
  };
  const closeMenu = () => {
    navMenu.classList.remove('show');
    overlay.classList.remove('show');
    navToggle.classList.remove('active');
    document.body.classList.remove('menu-open');
    navToggle.setAttribute('aria-expanded', 'false');
  };
  const toggleMenu = () => (navMenu.classList.contains('show') ? closeMenu() : openMenu());

  navToggle.addEventListener('click', toggleMenu);
  overlay.addEventListener('click', closeMenu);

  // Close on nav link click
  $$('.nav-link', navMenu).forEach((link) => link.addEventListener('click', closeMenu));

  // Escape to close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
})();

(function theme() {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  const root = document.documentElement;
  const STORAGE_KEY = 'autonexis-theme';
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved);

  // Create theme transition overlay
  const createThemeOverlay = () => {
    const overlay = document.createElement('div');
    overlay.id = 'theme-transition-overlay';
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: var(--bg);
      z-index: 9999;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.3s ease;
    `;
    document.body.appendChild(overlay);
    return overlay;
  };

  let themeOverlay = createThemeOverlay();

  const applyState = () => {
    const isDark = root.getAttribute('data-theme') === 'dark';
    toggle.setAttribute('aria-pressed', String(isDark));
  };
  applyState();

  const switchTheme = async (nextTheme) => {
    // Show overlay with fade in
    themeOverlay.style.opacity = '1';
    themeOverlay.style.pointerEvents = 'auto';
    
    // Add ripple effect to the theme toggle
    const ripple = document.createElement('div');
    ripple.className = 'theme-ripple';
    ripple.style.cssText = `
      position: fixed;
      top: ${toggle.getBoundingClientRect().top + toggle.offsetHeight/2}px;
      left: ${toggle.getBoundingClientRect().left + toggle.offsetWidth/2}px;
      width: 0;
      height: 0;
      background: ${nextTheme === 'dark' ? '#121212' : '#ffffff'};
      border-radius: 50%;
      transform: translate(-50%, -50%);
      z-index: 9998;
      opacity: 0.5;
      transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
    `;
    document.body.appendChild(ripple);
    
    // Wait for fade in
    await new Promise(resolve => setTimeout(resolve, 50));
    
    // Expand ripple
    ripple.style.width = '300vw';
    ripple.style.height = '300vw';
    
    // Wait for ripple to expand
    await new Promise(resolve => setTimeout(resolve, 200));
    
    // Change theme
    root.setAttribute('data-theme', nextTheme);
    localStorage.setItem(STORAGE_KEY, nextTheme);
    applyState();
    
    // Wait for theme to apply
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Fade out overlay and remove ripple
    themeOverlay.style.opacity = '0';
    themeOverlay.style.pointerEvents = 'none';
    ripple.style.opacity = '0';
    
    // Clean up ripple element after animation
    setTimeout(() => {
      if (ripple.parentNode) {
        ripple.parentNode.removeChild(ripple);
      }
    }, 800);
  };

  toggle.addEventListener('click', async () => {
    const current = root.getAttribute('data-theme') || 'light';
    const next = current === 'light' ? 'dark' : 'light';
    
    // Add enhanced click animation with bounce
    toggle.style.transform = 'scale(0.92)';
    toggle.style.transition = 'transform 0.15s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    
    setTimeout(() => {
      toggle.style.transform = 'scale(1.05)';
      toggle.style.transition = 'transform 0.2s cubic-bezier(0.55, 0.055, 0.675, 0.19)';
    }, 150);
    
    setTimeout(() => {
      toggle.style.transform = '';
      toggle.style.transition = 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    }, 350);
    
    await switchTheme(next);
  });

  // Handle system theme preference changes
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', (e) => {
    const newTheme = e.matches ? 'dark' : 'light';
    if (root.getAttribute('data-theme') !== newTheme) {
      switchTheme(newTheme);
    }
  });
})();
