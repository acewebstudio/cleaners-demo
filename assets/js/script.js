// Cleaners Demo â€” Premium Static Mockup v3

const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelectorAll('.main-nav a');
const mobileCta = document.querySelector('.mobile-cta');
const revealItems = document.querySelectorAll('[data-reveal]');

const replaySectionReveal = (hash) => {
  if (!hash || hash === '#') return;

  const target = document.getElementById(hash.slice(1));
  if (!target) return;

  const sectionRevealItems = [
    ...(target.matches('[data-reveal]') ? [target] : []),
    ...target.querySelectorAll('[data-reveal]')
  ];

  if (!sectionRevealItems.length) return;

  sectionRevealItems.forEach(item => item.classList.remove('is-visible'));

  window.setTimeout(() => {
    sectionRevealItems.forEach((item, index) => {
      window.setTimeout(() => {
        item.classList.add('is-visible');
      }, index * 70);
    });
  }, 280);
};

if (menuToggle) {
  menuToggle.addEventListener('click', () => {
    const isOpen = document.body.classList.toggle('menu-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });
}

navLinks.forEach(link => {
  link.addEventListener('click', () => {
    document.body.classList.remove('menu-open');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');

    replaySectionReveal(link.hash);
  });
});

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });

  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('is-visible'));
}

window.addEventListener('scroll', () => {
  if (!mobileCta) return;
  mobileCta.classList.toggle('is-visible', window.scrollY > 650);
}, { passive: true });

const form = document.querySelector('.form-card');

if (form) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const button = event.currentTarget.querySelector('button[type="submit"]');
    if (!button) return;

    const original = button.textContent;
    button.textContent = 'Enquiry prepared';

    setTimeout(() => {
      button.textContent = original;
    }, 2200);
  });
}
