/* ==========================================================================
   Abharana by Lakshmi - Premium Motion & Scroll Animations (animations.css)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize AOS (Animate On Scroll)
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 1000,
      easing: 'ease-out-cubic',
      once: true,
      offset: 120
    });
  }

  // 2. Initialize GSAP Premium Micro-Effects
  if (typeof gsap !== 'undefined') {
    // Fade in sticky navigation elements on scroll
    gsap.from('header .navbar', {
      y: -20,
      opacity: 0,
      duration: 1,
      ease: 'power2.out'
    });

    // Reveal hero heading text
    gsap.from('.hero-content h1', {
      y: 40,
      opacity: 0,
      duration: 1.2,
      delay: 0.8,
      ease: 'power3.out'
    });

    gsap.from('.hero-content p', {
      y: 20,
      opacity: 0,
      duration: 1,
      delay: 1.2,
      ease: 'power2.out'
    });

    gsap.from('.hero-content .btn-group', {
      scale: 0.9,
      opacity: 0,
      duration: 0.8,
      delay: 1.5,
      ease: 'back.out(1.7)'
    });
  } else {
    // Graceful Fallback: Vanilla CSS reveals
    const revealElements = document.querySelectorAll('.reveal-slide-up, .reveal-fade, .reveal-zoom-in');
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
  }
});
