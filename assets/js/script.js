// Cleaners Demo - static preview interactions

let revealObserver;
const previewConfigKey = 'cleaners-preview-config';
const componentUrlKeys = {
  'hero-slot': 'hero',
  'services-slot': 'clean',
  'approach-slot': 'why',
  'process-slot': 'steps',
  'reviews-slot': 'reviews',
  'faqs-slot': 'faq',
};

const componentSources = {
  hero: {
    1: 'sections/hero/hero-01.html',
    2: 'sections/hero/hero-02.html',
  },
  clean: {
    1: 'sections/services/services-01.html',
    2: 'sections/services/services-02.html',
  },
  why: {
    1: 'sections/approach/approach-01.html',
    2: 'sections/approach/approach-02.html',
  },
  steps: {
    1: 'sections/process/process-01.html',
    2: 'sections/process/process-02.html',
    3: 'sections/process/process-03.html',
  },
  reviews: {
    1: 'sections/reviews/reviews-01.html',
    2: 'sections/reviews/reviews-02.html',
  },
  faq: {
    1: 'sections/faqs/faqs-01.html',
    2: 'sections/faqs/faqs-02.html',
  },
};

const sectionVisibilityTargets = {
  'faqs-slot': {
    urlKey: 'faq',
    navIds: ['faqs'],
  },
  'service-area': {
    urlKey: 'area',
    navIds: ['service-area'],
  },
  'work-slot': {
    urlKey: 'work',
    navIds: ['work'],
  },
  blog: {
    urlKey: 'blog',
    navIds: ['blog'],
  },
};

const getSavedConfig = () => {
  try {
    return JSON.parse(localStorage.getItem(previewConfigKey)) || {};
  } catch {
    return {};
  }
};

const getUrlConfig = () => {
  const params = new URLSearchParams(window.location.search);
  const components = {};
  const hiddenSections = params.get('hide')
    ?.split(',')
    .filter(sectionId => sectionVisibilityTargets[sectionId]);

  Object.entries(componentUrlKeys).forEach(([slotId, urlKey]) => {
    const value = params.get(urlKey);
    const source = componentSources[urlKey]?.[value];
    if (source) components[slotId] = source;
  });

  return {
    theme: params.get('theme') || undefined,
    headingFont: params.get('font') || undefined,
    dockCollapsed: params.has('dock') ? params.get('dock') === 'closed' : undefined,
    components,
    hiddenSections,
  };
};

const getActiveConfig = () => {
  const savedConfig = getSavedConfig();
  const urlConfig = getUrlConfig();

  return {
    ...savedConfig,
    ...urlConfig,
    components: {
      ...(savedConfig.components || {}),
      ...(urlConfig.components || {}),
    },
    hiddenSections: urlConfig.hiddenSections || savedConfig.hiddenSections || [],
  };
};

const getComponentVariantNumber = (slotId, source) => {
  const urlKey = componentUrlKeys[slotId];
  const entries = Object.entries(componentSources[urlKey] || {});
  return entries.find(([, optionSource]) => optionSource === source)?.[0];
};

const updateShareUrl = (config) => {
  const params = new URLSearchParams();

  params.set('theme', config.theme || 'fresh');
  params.set('font', config.headingFont || 'classic');
  params.set('dock', config.dockCollapsed ? 'closed' : 'open');

  Object.entries(config.components || {}).forEach(([slotId, source]) => {
    const urlKey = componentUrlKeys[slotId];
    const variantNumber = getComponentVariantNumber(slotId, source);
    if (urlKey && variantNumber) params.set(urlKey, variantNumber);
  });

  if (config.hiddenSections?.length) {
    params.set('hide', config.hiddenSections.join(','));
  }

  const url = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
  window.history.replaceState({}, '', url);
};

const loadInclude = async (slot, source = slot.dataset.include) => {
  if (!source) return;

  const response = await fetch(source, { cache: 'no-store' });

  if (!response.ok) {
    slot.innerHTML = `<p style="padding: 24px;">Could not load ${source}</p>`;
    return;
  }

  slot.innerHTML = await response.text();
  slot.dataset.currentInclude = source;
  revealWithin(slot, true);
  setupFaqs(slot);
  setupWorkCarousels(slot);
};

const loadIncludes = async () => {
  const slots = [...document.querySelectorAll('[data-include]')];
  const savedConfig = getActiveConfig();

  await Promise.all(slots.map(slot => {
    const savedSource = savedConfig.components?.[slot.id];
    return loadInclude(slot, savedSource || slot.dataset.include);
  }));
};

const syncSectionBackgrounds = () => {
  const sections = [...document.querySelectorAll('[data-alt-section]')]
    .filter(section => !section.hidden);

  sections.forEach((section, index) => {
    const isWarm = index % 2 === 0;
    section.classList.toggle('section-bg-warm', isWarm);
    section.classList.toggle('section-bg-base', !isWarm);
  });
};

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

const revealWithin = (root = document, forceVisible = false) => {
  const revealItems = [
    ...(root.matches?.('[data-reveal]') ? [root] : []),
    ...root.querySelectorAll('[data-reveal]')
  ];

  if (forceVisible) {
    window.requestAnimationFrame(() => {
      revealItems.forEach((item, index) => {
        window.setTimeout(() => item.classList.add('is-visible'), index * 70);
      });
    });
    return;
  }

  if ('IntersectionObserver' in window) {
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.14 });
    }

    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }
};

const setupMenu = () => {
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelectorAll('.main-nav a');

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
};

const setupComponentSwitchers = () => {
  document.querySelectorAll('[data-component-src]').forEach(button => {
    const slot = document.getElementById(button.dataset.componentTarget);
    if (slot) {
      button.setAttribute(
        'aria-pressed',
        String(slot.dataset.currentInclude === button.dataset.componentSrc)
      );
    }

    button.addEventListener('click', async () => {
      const slot = document.getElementById(button.dataset.componentTarget);
      if (!slot) return;

      await loadInclude(slot, button.dataset.componentSrc);

      document
        .querySelectorAll(`[data-component-target="${button.dataset.componentTarget}"]`)
        .forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    });
  });
};

const setupThemeSwitcher = () => {
  const themeButtons = document.querySelectorAll('[data-theme-option]');
  const savedConfig = getActiveConfig();
  const savedTheme = savedConfig.theme || localStorage.getItem('preview-theme') || 'fresh';

  document.body.dataset.theme = savedTheme;
  themeButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.themeOption === savedTheme));

    button.addEventListener('click', () => {
      const theme = button.dataset.themeOption || 'fresh';
      document.body.dataset.theme = theme;
      localStorage.setItem('preview-theme', theme);

      themeButtons.forEach(option => {
        option.setAttribute('aria-pressed', String(option === button));
      });
    });
  });
};

const setupHeadingFontSwitcher = () => {
  const fontButtons = document.querySelectorAll('[data-heading-font-option]');
  const savedConfig = getActiveConfig();
  const savedFont = savedConfig.headingFont || localStorage.getItem('preview-heading-font') || 'classic';

  document.body.dataset.headingFont = savedFont;
  fontButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.headingFontOption === savedFont));

    button.addEventListener('click', () => {
      const font = button.dataset.headingFontOption || 'classic';
      document.body.dataset.headingFont = font;
      localStorage.setItem('preview-heading-font', font);

      fontButtons.forEach(option => {
        option.setAttribute('aria-pressed', String(option === button));
      });
    });
  });
};

const setupDockToggle = () => {
  const dock = document.querySelector('.component-preview-switcher');
  const toggle = document.querySelector('.component-preview-toggle');
  const savedConfig = getActiveConfig();
  const isCollapsed = typeof savedConfig.dockCollapsed === 'boolean'
    ? savedConfig.dockCollapsed
    : localStorage.getItem('preview-dock-collapsed') === 'true';

  if (!dock || !toggle) return;

  dock.classList.toggle('is-collapsed', isCollapsed);
  toggle.setAttribute('aria-expanded', String(!isCollapsed));
  toggle.setAttribute(
    'aria-label',
    isCollapsed ? 'Expand component controls' : 'Collapse component controls'
  );

  toggle.addEventListener('click', () => {
    const collapsed = dock.classList.toggle('is-collapsed');
    localStorage.setItem('preview-dock-collapsed', String(collapsed));
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.setAttribute(
      'aria-label',
      collapsed ? 'Expand component controls' : 'Collapse component controls'
    );
  });
};

const getHiddenSections = () => (
  [...document.querySelectorAll('[data-section-toggle][aria-pressed="false"]')]
    .map(button => button.dataset.sectionToggle)
    .filter(Boolean)
);

const setSectionVisibility = (sectionId, visible) => {
  const target = document.getElementById(sectionId);
  if (target) target.hidden = !visible;

  const navIds = sectionVisibilityTargets[sectionId]?.navIds || [sectionId];
  navIds.forEach(navId => {
    document
      .querySelectorAll(`.main-nav a[href="#${navId}"]`)
      .forEach(link => {
        link.hidden = !visible;
      });
  });

  syncSectionBackgrounds();
};

const setupSectionVisibilityToggles = () => {
  const savedConfig = getActiveConfig();
  const hiddenSections = new Set(savedConfig.hiddenSections || []);

  document.querySelectorAll('[data-section-toggle]').forEach(button => {
    const sectionId = button.dataset.sectionToggle;
    if (!sectionVisibilityTargets[sectionId]) return;

    const isVisible = !hiddenSections.has(sectionId);
    button.setAttribute('aria-pressed', String(isVisible));
    button.setAttribute(
      'aria-label',
      `${isVisible ? 'Hide' : 'Show'} ${button.textContent.trim()} section`
    );
    setSectionVisibility(sectionId, isVisible);

    button.addEventListener('click', () => {
      const nextVisible = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(nextVisible));
      button.setAttribute(
        'aria-label',
        `${nextVisible ? 'Hide' : 'Show'} ${button.textContent.trim()} section`
      );
      setSectionVisibility(sectionId, nextVisible);
    });
  });
};

const savePreviewConfig = () => {
  const components = {};

  document.querySelectorAll('[data-include][id]').forEach(slot => {
    components[slot.id] = slot.dataset.currentInclude || slot.dataset.include;
  });

  const config = {
    theme: document.body.dataset.theme || 'fresh',
    headingFont: document.body.dataset.headingFont || 'classic',
    dockCollapsed: document.querySelector('.component-preview-switcher')?.classList.contains('is-collapsed') || false,
    hiddenSections: getHiddenSections(),
    components,
    savedAt: new Date().toISOString(),
  };

  syncSectionBackgrounds();

  localStorage.setItem(previewConfigKey, JSON.stringify(config));
  localStorage.setItem('preview-theme', config.theme);
  localStorage.setItem('preview-heading-font', config.headingFont);
  localStorage.setItem('preview-dock-collapsed', String(config.dockCollapsed));
  updateShareUrl(config);

  return config;
};

const setupSaveConfig = () => {
  const saveButton = document.querySelector('[data-save-config]');
  if (!saveButton) return;

  saveButton.addEventListener('click', () => {
    savePreviewConfig();

    const originalText = saveButton.textContent;
    saveButton.textContent = 'Saved';
    saveButton.classList.add('is-saved');

    navigator.clipboard?.writeText(window.location.href).catch(() => {});

    window.setTimeout(() => {
      saveButton.textContent = originalText;
      saveButton.classList.remove('is-saved');
    }, 1600);
  });
};

const setupMobileCta = () => {
  const mobileCta = document.querySelector('.mobile-cta');

  window.addEventListener('scroll', () => {
    if (!mobileCta) return;
    mobileCta.classList.toggle('is-visible', window.scrollY > 650);
  }, { passive: true });
};

const setupForm = () => {
  const form = document.querySelector('.form-card');

  if (!form) return;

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
};

const setupFaqs = (root = document) => {
  root.querySelectorAll('.faq-item button').forEach(button => {
    if (button.dataset.faqReady === 'true') return;

    button.dataset.faqReady = 'true';
    button.closest('.faq-item')?.classList.toggle(
      'is-open',
      button.getAttribute('aria-expanded') === 'true'
    );

    button.addEventListener('click', () => {
      const isExpanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!isExpanded));
      button.closest('.faq-item')?.classList.toggle('is-open', !isExpanded);
    });
  });
};

const setupWorkCarousels = (root = document) => {
  root.querySelectorAll('[data-work-carousel]').forEach(carousel => {
    if (carousel.dataset.carouselReady === 'true') return;

    const track = carousel.querySelector('.work-carousel-track');
    const previousButton = carousel.querySelector('[data-work-carousel-prev]');
    const nextButton = carousel.querySelector('[data-work-carousel-next]');
    if (!track || !previousButton || !nextButton) return;

    carousel.dataset.carouselReady = 'true';

    const scrollByCard = (direction) => {
      const card = track.querySelector('.work-card');
      if (!card) return;

      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap || '0') || 0;
      track.scrollBy({
        left: direction * (card.getBoundingClientRect().width + gap),
        behavior: 'smooth',
      });
    };

    previousButton.addEventListener('click', () => scrollByCard(-1));
    nextButton.addEventListener('click', () => scrollByCard(1));
  });
};

const init = async () => {
  await loadIncludes();
  setupMenu();
  setupComponentSwitchers();
  setupThemeSwitcher();
  setupHeadingFontSwitcher();
  setupDockToggle();
  setupSectionVisibilityToggles();
  setupSaveConfig();
  setupMobileCta();
  setupForm();
  setupFaqs();
  setupWorkCarousels();
  syncSectionBackgrounds();
  revealWithin(document);
};

init();
