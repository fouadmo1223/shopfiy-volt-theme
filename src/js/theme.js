/*
 * Volt theme scripts.
 * Source: src/js/theme.js  ->  Output: assets/theme.js (bundled by esbuild).
 * Uses Motion for animation and Swiper for sliders.
 */
import { animate, inView, stagger } from 'motion';
import Swiper from 'swiper';
import { Navigation, Pagination, A11y, Keyboard, FreeMode, Autoplay, Thumbs } from 'swiper/modules';
import { initFx, destroyFx, initSmoothScroll } from './motion-fx.js';

const root = document.documentElement;
const isRTL = () => root.dir === 'rtl';
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const reduceMotion = { get matches() { return motionQuery.matches || root.classList.contains('no-motion'); } };
const strings = window.VoltStrings || {};
const routes = (window.Shopify && window.Shopify.routes) || { root: '/' };

/* ---------- Reveal on scroll (Motion) ---------- */
function initReveal(scope = document) {
  const items = scope.querySelectorAll('[data-reveal]:not([data-revealed])');
  if (reduceMotion.matches) {
    items.forEach((el) => {
      el.style.opacity = 1;
      el.dataset.revealed = '';
    });
    return;
  }
  items.forEach((el) => {
    el.dataset.revealed = '';
    inView(
      el,
      () => {
        const kind = el.dataset.reveal || 'up';
        const children = el.hasAttribute('data-reveal-stagger') ? Array.from(el.children) : null;
        const from = {
          up: { opacity: [0, 1], y: [32, 0] },
          fade: { opacity: [0, 1] },
          scale: { opacity: [0, 1], scale: [0.94, 1] },
          side: { opacity: [0, 1], x: [isRTL() ? -40 : 40, 0] },
        }[kind] || { opacity: [0, 1], y: [32, 0] };
        if (children && children.length) {
          el.style.opacity = 1;
          animate(children, from, { duration: 0.7, delay: stagger(0.08), ease: [0.22, 1, 0.36, 1] });
        } else {
          animate(el, from, { duration: 0.8, ease: [0.22, 1, 0.36, 1] });
        }
      },
      { amount: 0.15 }
    );
  });
}

/* ---------- Sliders (Swiper) ---------- */
function initSliders(scope = document) {
  scope.querySelectorAll('[data-slider]:not(.swiper-initialized)').forEach((el) => {
    const wrap = el.closest('[data-slider-wrap]') || el.parentElement;
    let options = {};
    try {
      options = JSON.parse(el.dataset.slider || '{}');
    } catch (e) {
      options = {};
    }
    const mobileOnly = options.mobileOnly;
    delete options.mobileOnly;

    const build = () =>
      new Swiper(el, {
        modules: [Navigation, Pagination, A11y, Keyboard, FreeMode, Autoplay],
        slidesPerView: 1.15,
        spaceBetween: 12,
        speed: reduceMotion.matches ? 0 : 600,
        watchOverflow: true,
        keyboard: { enabled: true, onlyInViewport: true },
        a11y: {
          prevSlideMessage: strings.prevSlide || 'Previous slide',
          nextSlideMessage: strings.nextSlide || 'Next slide',
        },
        navigation: {
          prevEl: wrap.querySelector('[data-slider-prev]'),
          nextEl: wrap.querySelector('[data-slider-next]'),
        },
        pagination: { el: wrap.querySelector('[data-slider-dots]'), clickable: true },
        breakpoints: {
          640: { slidesPerView: 2.2, spaceBetween: 16 },
          990: { slidesPerView: 3, spaceBetween: 16 },
          1200: { slidesPerView: 4, spaceBetween: 16 },
        },
        ...options,
        autoplay: options.autoplay && !reduceMotion.matches ? options.autoplay : false,
      });

    if (!mobileOnly) {
      el._swiper = build();
      return;
    }
    const mq = window.matchMedia('(max-width: 749px)');
    const sync = () => {
      if (mq.matches && !el._swiper) el._swiper = build();
      if (!mq.matches && el._swiper) {
        el._swiper.destroy(true, true);
        el._swiper = null;
      }
    };
    sync();
    mq.addEventListener('change', sync);
  });
}

/* ---------- Tabs ---------- */
function initTabs(scope = document) {
  scope.querySelectorAll('[data-tabs]').forEach((tabs) => {
    const buttons = tabs.querySelectorAll('[role="tab"]');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => select(btn));
      btn.addEventListener('keydown', (e) => {
        const list = Array.from(buttons);
        let i = list.indexOf(btn);
        const next = isRTL() ? 'ArrowLeft' : 'ArrowRight';
        const prev = isRTL() ? 'ArrowRight' : 'ArrowLeft';
        if (e.key === next) i = (i + 1) % list.length;
        else if (e.key === prev) i = (i - 1 + list.length) % list.length;
        else return;
        e.preventDefault();
        list[i].focus();
        select(list[i]);
      });
    });
    function select(btn) {
      buttons.forEach((b) => {
        const on = b === btn;
        b.setAttribute('aria-selected', on);
        b.tabIndex = on ? 0 : -1;
        const panel = tabs.querySelector('#' + b.getAttribute('aria-controls'));
        if (!panel) return;
        panel.hidden = !on;
        if (on) {
          initSliders(panel);
          if (panel.querySelector('.swiper-initialized')) panel.querySelector('.swiper-initialized').swiper?.update();
          if (!reduceMotion.matches) animate(panel, { opacity: [0, 1], y: [16, 0] }, { duration: 0.45 });
        }
      });
    }
  });
}

/* ---------- Accordion (details) with Motion height animation ---------- */
function initAccordions(scope = document) {
  scope.querySelectorAll('details[data-accordion]').forEach((d) => {
    const summary = d.querySelector('summary');
    const body = d.querySelector('[data-accordion-body]');
    if (!summary || !body) return;
    summary.addEventListener('click', (e) => {
      if (reduceMotion.matches) return;
      e.preventDefault();
      if (d.open) {
        animate(body, { height: [body.offsetHeight + 'px', '0px'], opacity: [1, 0] }, { duration: 0.3 }).then(() => {
          d.open = false;
          body.style.height = '';
        });
      } else {
        const group = d.closest('[data-accordion-group]');
        if (group) group.querySelectorAll('details[open]').forEach((o) => o !== d && (o.open = false));
        d.open = true;
        const h = body.scrollHeight;
        animate(body, { height: ['0px', h + 'px'], opacity: [0, 1] }, { duration: 0.35 }).then(() => {
          body.style.height = '';
        });
      }
    });
  });
}

/* ---------- Drawers (menu, filters, cart, address forms) ---------- */
let lastOpener = null;
function slideFrom(panel) {
  const fromEnd = panel.dataset.drawerSide === 'end';
  return fromEnd !== isRTL() ? '100%' : '-100%';
}
function openDrawer(drawer, opener) {
  if (!drawer || drawer.hasAttribute('data-open')) return;
  const panel = drawer.querySelector('[data-drawer-panel]');
  lastOpener = opener || document.activeElement;
  drawer.setAttribute('data-open', '');
  window.voltLenis?.stop();
  document.body.style.overflow = 'hidden';
  document.querySelectorAll(`[aria-controls="${drawer.id}"]`).forEach((b) => b.setAttribute('aria-expanded', 'true'));
  if (!reduceMotion.matches && panel) {
    animate(panel, { x: [slideFrom(panel), '0%'] }, { duration: 0.5, ease: [0.22, 1, 0.36, 1] });
    const backdrop = drawer.querySelector('[data-drawer-close]:not(button)');
    if (backdrop) animate(backdrop, { opacity: [0, 1] }, { duration: 0.35 });
    const items = panel.querySelectorAll('[data-menu-item]');
    if (items.length) {
      animate(items, { opacity: [0, 1], y: [24, 0] }, { duration: 0.55, delay: stagger(0.05, { startDelay: 0.12 }), ease: [0.22, 1, 0.36, 1] });
    }
  }
  (panel?.querySelector('[data-drawer-close]') || panel?.querySelector('a, button, input, select, textarea'))?.focus({ preventScroll: true });
}
function closeDrawer(drawer) {
  if (!drawer || !drawer.hasAttribute('data-open')) return;
  const panel = drawer.querySelector('[data-drawer-panel]');
  const done = () => {
    drawer.removeAttribute('data-open');
    window.voltLenis?.start();
    if (panel) panel.style.transform = '';
    document.body.style.overflow = '';
    document.querySelectorAll(`[aria-controls="${drawer.id}"]`).forEach((b) => b.setAttribute('aria-expanded', 'false'));
    lastOpener?.focus?.();
  };
  if (reduceMotion.matches || !panel) return done();
  const backdrop = drawer.querySelector('[data-drawer-close]:not(button)');
  if (backdrop) animate(backdrop, { opacity: [1, 0] }, { duration: 0.3 }).then(() => (backdrop.style.opacity = ''));
  animate(panel, { x: ['0%', slideFrom(panel)] }, { duration: 0.35, ease: [0.4, 0, 0.2, 1] }).then(done);
}
function initDrawers() {
  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-drawer-open]');
    if (opener) {
      e.preventDefault();
      return openDrawer(document.getElementById(opener.dataset.drawerOpen), opener);
    }
    const closer = e.target.closest('[data-drawer-close]');
    if (closer) closeDrawer(closer.closest('[data-drawer], [data-open]'));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = Array.from(document.querySelectorAll('[data-drawer][data-open]')).pop();
    if (open) closeDrawer(open);
  });
}

/* ---------- Countdown ---------- */
function initCountdowns() {
  document.querySelectorAll('[data-countdown]').forEach((el) => {
    const end = new Date(el.dataset.countdown).getTime();
    if (isNaN(end)) return;
    const parts = ['days', 'hours', 'minutes', 'seconds'].map((k) => el.querySelector(`[data-${k}]`));
    const tick = () => {
      let diff = Math.max(0, end - Date.now());
      const vals = [86400000, 3600000, 60000, 1000].map((ms) => {
        const v = Math.floor(diff / ms);
        diff -= v * ms;
        return v;
      });
      parts.forEach((p, i) => p && (p.textContent = String(vals[i]).padStart(2, '0')));
    };
    tick();
    setInterval(tick, 1000);
  });
}

/* ---------- Cart: add to cart, count bubble, toast ---------- */
async function addToCart(items) {
  const res = await fetch(routes.root + 'cart/add.js', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ items }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.description || data.message || strings.addError || 'Error');
  const cart = await (await fetch(routes.root + 'cart.js')).json();
  updateCount(cart.item_count);
  return data;
}

function updateCount(count) {
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.textContent = count;
    if (!reduceMotion.matches) animate(el, { scale: [1.4, 1] }, { duration: 0.4 });
  });
}

/* Swap a section's HTML from the Section Rendering API into the page */
function parseSection(html, selector) {
  return new DOMParser().parseFromString(html, 'text/html').querySelector(selector);
}

async function refreshCartDrawer(open = false) {
  const drawer = document.getElementById('CartDrawer');
  if (!drawer) return false;
  const res = await fetch(`${routes.root}?sections=cart-drawer`);
  const json = await res.json();
  applyCartSections(json);
  if (open) openDrawer(drawer);
  return true;
}

function applyCartSections(sections = {}) {
  Object.entries(sections).forEach(([id, html]) => {
    if (!html) return;
    if (id === 'cart-drawer') {
      const drawer = document.getElementById('CartDrawer');
      const fresh = parseSection(html, '#CartDrawer');
      if (drawer && fresh) drawer.innerHTML = fresh.innerHTML;
      return;
    }
    const current = document.querySelector(`[data-cart-section="${id}"]`);
    const fresh = parseSection(html, `[data-cart-section="${id}"]`);
    if (current && fresh) current.replaceWith(fresh);
  });
}

async function afterAdd() {
  if (strings.cartType === 'drawer' && (await refreshCartDrawer(true))) return;
  toast(strings.added || 'Added to cart');
}

function toast(message, isError = false) {
  const el = document.getElementById('v-toast');
  if (!el) return;
  el.textContent = message;
  el.dataset.error = isError ? 'true' : 'false';
  el.hidden = false;
  if (!reduceMotion.matches) animate(el, { opacity: [0, 1], y: [20, 0] }, { duration: 0.3 });
  clearTimeout(el._t);
  el._t = setTimeout(() => (el.hidden = true), 3500);
}

function initCartButtons() {
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-add-to-cart]');
    if (!btn) return;
    e.preventDefault();
    const ids = (btn.dataset.addToCart || '').split(',').filter(Boolean);
    if (!ids.length) return;
    btn.disabled = true;
    try {
      await addToCart(ids.map((id) => ({ id: Number(id), quantity: 1 })));
      await afterAdd();
    } catch (err) {
      toast(err.message, true);
    } finally {
      btn.disabled = false;
    }
  });

  document.querySelectorAll('form[data-product-form]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('[type="submit"]');
      btn.disabled = true;
      try {
        const fd = new FormData(form);
        await addToCart([{ id: Number(fd.get('id')), quantity: Number(fd.get('quantity') || 1) }]);
        await afterAdd();
      } catch (err) {
        toast(err.message, true);
      } finally {
        btn.disabled = form.dataset.soldOut === 'true';
      }
    });
  });
}

/* ---------- Cart page and drawer: quantity, remove, note ---------- */
function cartSectionIds() {
  const ids = Array.from(document.querySelectorAll('[data-cart-section]')).map((el) => el.dataset.cartSection);
  if (document.getElementById('CartDrawer')) ids.push('cart-drawer');
  return ids;
}
async function changeLine(line, quantity, el) {
  const box = el.closest('[data-cart-line]');
  box?.setAttribute('aria-busy', 'true');
  box?.classList.add('opacity-50');
  try {
    const res = await fetch(routes.root + 'cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ line, quantity, sections: cartSectionIds(), sections_url: window.location.pathname }),
    });
    const cart = await res.json();
    if (!res.ok) throw new Error(cart.description || cart.message);
    applyCartSections(cart.sections);
    updateCount(cart.item_count);
  } catch (err) {
    toast(err.message || strings.addError, true);
    box?.classList.remove('opacity-50');
  }
}
function initCartLines() {
  document.addEventListener('click', (e) => {
    const step = e.target.closest('[data-qty-change]');
    const remove = e.target.closest('[data-cart-remove]');
    const target = step || remove;
    if (!target) return;
    const line = target.closest('[data-cart-line]');
    if (!line) return;
    e.preventDefault();
    const input = line.querySelector('[data-qty-input]');
    const qty = remove ? 0 : Math.max(0, Number(input.value) + Number(step.dataset.qtyChange));
    changeLine(Number(line.dataset.cartLine), qty, target);
  });
  document.addEventListener('change', (e) => {
    const input = e.target.closest('[data-qty-input]');
    if (input) changeLine(Number(input.closest('[data-cart-line]').dataset.cartLine), Math.max(0, Number(input.value)), input);
    const note = e.target.closest('[data-cart-note]');
    if (note) {
      fetch(routes.root + 'cart/update.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: note.value }),
      });
    }
  });
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-cart-open]');
    const drawer = document.getElementById('CartDrawer');
    if (!link || !drawer) return;
    e.preventDefault();
    openDrawer(drawer, link);
  });
}

/* ---------- Product gallery ---------- */
function initGallery(scope = document) {
  scope.querySelectorAll('[data-gallery]').forEach((gallery) => {
    const mainEl = gallery.querySelector('[data-gallery-main]');
    if (!mainEl || mainEl.swiper) return;
    const thumbsEl = gallery.querySelector('[data-gallery-thumbs]');
    const thumbs = thumbsEl
      ? new Swiper(thumbsEl, { modules: [FreeMode], slidesPerView: 'auto', spaceBetween: 12, freeMode: true, watchSlidesProgress: true })
      : null;
    new Swiper(mainEl, {
      modules: [Navigation, A11y, Keyboard, Thumbs],
      spaceBetween: 12,
      keyboard: { enabled: true },
      navigation: { prevEl: gallery.querySelector('[data-gallery-prev]'), nextEl: gallery.querySelector('[data-gallery-next]') },
      thumbs: thumbs ? { swiper: thumbs } : undefined,
      a11y: { prevSlideMessage: strings.prevSlide, nextSlideMessage: strings.nextSlide },
    });
  });
}

/* ---------- Sticky add to cart bar ---------- */
function initStickyAtc() {
  const bar = document.querySelector('[data-sticky-atc]');
  const form = document.querySelector('form[data-product-form]');
  const main = form?.querySelector('[type="submit"]');
  if (!bar || !main) return;
  const btn = bar.querySelector('button');
  new IntersectionObserver(([entry]) => {
    const show = !entry.isIntersecting && entry.boundingClientRect.top < 0;
    bar.toggleAttribute('data-show', show);
    bar.setAttribute('aria-hidden', String(!show));
    btn.tabIndex = show ? 0 : -1;
    btn.disabled = main.disabled;
  }).observe(main);
}

/* ---------- Recommendations and recently viewed ---------- */
function initRecommendations() {
  document.querySelectorAll('[data-recommendations]').forEach(async (el) => {
    if (el.dataset.loaded) return;
    el.dataset.loaded = 'true';
    try {
      const html = await (await fetch(el.dataset.recommendations)).text();
      const fresh = parseSection(html, '[data-recommendations]');
      if (!fresh || !fresh.innerHTML.trim()) return el.remove();
      el.innerHTML = fresh.innerHTML;
      init(el);
    } catch (_) {
      el.remove();
    }
  });
}

function initRecentlyViewed() {
  const KEY = 'volt:recent';
  let list = [];
  try { list = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (_) {}
  const page = document.querySelector('[data-product-handle]');
  const current = page?.dataset.productHandle;
  const box = document.querySelector('[data-recently-viewed]');
  if (box) {
    const handles = list.filter((h) => h !== current).slice(0, Number(box.dataset.limit || 6));
    const ul = box.querySelector('[data-recently-viewed-list]');
    const currency = (window.Shopify && window.Shopify.currency && window.Shopify.currency.active) || 'USD';
    const fmt = new Intl.NumberFormat(document.documentElement.lang || undefined, { style: 'currency', currency });
    Promise.all(handles.map((h) => fetch(`${routes.root}products/${h}.js`).then((r) => (r.ok ? r.json() : null)).catch(() => null))).then((items) => {
      items.filter(Boolean).forEach((p) => {
        const li = document.createElement('li');
        const img = p.featured_image ? `<img src="${p.featured_image}&width=400" alt="" loading="lazy" class="absolute inset-0 size-full object-cover">` : '';
        li.innerHTML = `<a href="${p.url}" class="group block"><span class="relative block aspect-[4/5] overflow-hidden rounded-[var(--v-radius)] bg-surface">${img}</span><span class="mt-2 block truncate text-sm font-bold"></span><span class="block text-sm text-muted">${fmt.format(p.price / 100)}</span></a>`;
        li.querySelector('.truncate').textContent = p.title;
        ul.appendChild(li);
      });
      if (ul.children.length) box.hidden = false;
    });
  }
  if (current) {
    list = [current, ...list.filter((h) => h !== current)].slice(0, 13);
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (_) {}
  }
}

/* ---------- Collection and search filters (no page reload) ---------- */
let facetTimer;
async function loadFacets(section, url, { push = true } = {}) {
  const id = section.dataset.facetsSection;
  const target = new URL(url, window.location.origin);
  target.searchParams.set('section_id', id);
  section.setAttribute('aria-busy', 'true');
  section.querySelector('[data-facet-results]')?.classList.add('opacity-50');
  const wasOpen = !!section.querySelector('[data-drawer][data-open]');
  try {
    const html = await (await fetch(target)).text();
    const fresh = parseSection(html, `[data-facets-section="${id}"]`);
    if (!fresh) throw new Error();
    section.innerHTML = fresh.innerHTML;
    if (wasOpen) section.querySelector('[data-drawer]')?.setAttribute('data-open', '');
    target.searchParams.delete('section_id');
    if (push) window.history.replaceState({}, '', target);
    init(section);
  } catch (_) {
    window.location.href = url;
  } finally {
    section.removeAttribute('aria-busy');
  }
}
function facetUrl(form) {
  const params = new URLSearchParams();
  new FormData(form).forEach((v, k) => v !== '' && params.append(k, v));
  return `${window.location.pathname}?${params}`;
}
function initFacets() {
  document.addEventListener('change', (e) => {
    const input = e.target.closest('[data-facet-input]');
    if (!input) return;
    const form = input.closest('form');
    const section = input.closest('[data-facets-section]');
    clearTimeout(facetTimer);
    facetTimer = setTimeout(() => loadFacets(section, facetUrl(form)), input.type === 'number' ? 600 : 50);
  });
  document.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-facets-form]');
    if (!form) return;
    e.preventDefault();
    loadFacets(form.closest('[data-facets-section]'), facetUrl(form));
  });
  document.addEventListener('click', async (e) => {
    const link = e.target.closest('[data-facet-link]');
    if (link) {
      e.preventDefault();
      return loadFacets(link.closest('[data-facets-section]'), link.href);
    }
    const more = e.target.closest('[data-load-more]');
    if (!more) return;
    e.preventDefault();
    const section = more.closest('[data-facets-section]');
    const id = section.dataset.facetsSection;
    const url = new URL(more.href, window.location.origin);
    url.searchParams.set('section_id', id);
    more.setAttribute('aria-busy', 'true');
    const doc = new DOMParser().parseFromString(await (await fetch(url)).text(), 'text/html');
    const grid = section.querySelector('[data-product-grid]');
    const items = Array.from(doc.querySelectorAll('[data-product-grid] > li'));
    items.forEach((li) => grid.appendChild(li));
    const pager = section.querySelector('[data-pagination]');
    const freshPager = doc.querySelector('[data-pagination]');
    if (pager) freshPager ? pager.replaceWith(freshPager) : pager.remove();
    if (!reduceMotion.matches) animate(items, { opacity: [0, 1], y: [24, 0] }, { delay: stagger(0.05) });
  });
}

/* ---------- Predictive search ---------- */
function initPredictiveSearch() {
  document.querySelectorAll('[data-predictive-search]').forEach((form) => {
    const input = form.querySelector('[data-predictive-input]');
    const box = form.querySelector('[data-predictive-results]');
    if (!input || !box) return;
    let timer;
    let controller;
    const close = () => {
      box.hidden = true;
      input.setAttribute('aria-expanded', 'false');
    };
    input.addEventListener('input', () => {
      clearTimeout(timer);
      const q = input.value.trim();
      if (!q) return close();
      timer = setTimeout(async () => {
        controller?.abort();
        controller = new AbortController();
        const params = new URLSearchParams({
          q,
          section_id: 'predictive-search',
          'resources[type]': 'product,collection,page,article,query',
          'resources[limit]': '4',
          'resources[options][unavailable_products]': 'last',
        });
        try {
          const html = await (await fetch(`${routes.root}search/suggest?${params}`, { signal: controller.signal })).text();
          const fresh = parseSection(html, '[data-predictive-results]');
          box.innerHTML = fresh ? fresh.outerHTML : '';
          box.hidden = !fresh;
          input.setAttribute('aria-expanded', String(!!fresh));
          if (fresh && !reduceMotion.matches) animate(box.firstElementChild, { opacity: [0, 1], y: [-8, 0] }, { duration: 0.25 });
        } catch (_) {}
      }, 250);
    });
    input.addEventListener('keydown', (e) => e.key === 'Escape' && (close(), input.blur()));
    document.addEventListener('click', (e) => !form.contains(e.target) && close());
  });
}

/* ---------- Customer accounts ---------- */
function initAccount() {
  const show = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.parentElement.querySelectorAll('[data-account-panel]').forEach((p) => (p.hidden = p !== el));
    el.querySelector('input')?.focus();
  };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-account-toggle]');
    if (!t) return;
    e.preventDefault();
    show(t.dataset.accountToggle);
  });
  if (window.location.hash === '#RecoverBox' || document.querySelector('[data-recover-success]')) show('RecoverBox');

  document.querySelectorAll('[data-address-country]').forEach((country) => {
    const id = country.dataset.addressCountry;
    const province = document.querySelector(`[data-address-province="${id}"]`);
    const wrap = document.querySelector(`[data-address-province-wrap="${id}"]`);
    const fill = () => {
      const opt = country.options[country.selectedIndex];
      let list = [];
      try { list = JSON.parse(opt?.dataset.provinces || '[]'); } catch (_) {}
      province.innerHTML = '';
      list.forEach(([value, label]) => province.add(new Option(label, value)));
      if (province.dataset.default) province.value = province.dataset.default;
      wrap.hidden = list.length === 0;
    };
    if (country.dataset.default) country.value = country.dataset.default;
    country.addEventListener('change', () => {
      province.dataset.default = '';
      fill();
    });
    fill();
  });

  document.addEventListener('submit', (e) => {
    const form = e.target.closest('form[data-confirm]');
    if (form && !window.confirm(form.dataset.confirm)) e.preventDefault();
  });
}

/* ---------- Product variant picker ---------- */
function initVariantPickers() {
  document.querySelectorAll('[data-variant-picker]').forEach((picker) => {
    const form = document.getElementById(picker.dataset.variantPicker);
    const json = picker.querySelector('script[type="application/json"]');
    if (!form || !json) return;
    const variants = JSON.parse(json.textContent);
    const section = picker.closest('section') || document;
    picker.addEventListener('change', () => {
      const selected = Array.from(picker.querySelectorAll('fieldset')).map(
        (fs) => fs.querySelector('input:checked')?.value
      );
      const variant = variants.find((v) => v.options.every((o, i) => o === selected[i]));
      picker.querySelectorAll('fieldset').forEach((fs, i) => {
        const label = fs.querySelector('[data-selected-value]');
        if (label) label.textContent = selected[i] || '';
      });
      const btn = form.querySelector('[type="submit"]');
      const btnText = btn.querySelector('[data-button-text]');
      if (!variant) {
        btn.disabled = true;
        if (btnText) btnText.textContent = strings.unavailable || 'Unavailable';
        return;
      }
      form.querySelector('input[name="id"]').value = variant.id;
      form.dataset.soldOut = String(!variant.available);
      btn.disabled = !variant.available;
      if (btnText) btnText.textContent = variant.available ? strings.addToCart || 'Add to cart' : strings.soldOut || 'Sold out';
      const price = section.querySelector('[data-price]');
      if (price && variant.price_formatted) price.innerHTML = variant.price_formatted;
      if (variant.featured_media_id) {
        const slide = section.querySelector(`[data-media-id="${variant.featured_media_id}"]`);
        const gallery = slide?.closest('.swiper');
        if (slide && gallery?.swiper) gallery.swiper.slideTo(Number(slide.dataset.index || 0));
      }
      if (picker.dataset.updateUrl === 'true') {
        const url = new URL(window.location.href);
        url.searchParams.set('variant', variant.id);
        window.history.replaceState({}, '', url);
      }
    });
  });
}

/* ---------- Hotspots (shop the look) ---------- */
function initHotspots() {
  document.querySelectorAll('[data-hotspot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.hotspot);
      if (!target) return;
      target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'nearest' });
      if (!reduceMotion.matches) animate(target, { scale: [1, 1.04, 1] }, { duration: 0.5 });
      target.focus({ preventScroll: true });
    });
  });
}

/* ---------- Video: play on click ---------- */
function initVideos() {
  document.querySelectorAll('[data-video-play]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wrap = btn.closest('[data-video]');
      const tpl = wrap?.querySelector('template');
      if (!tpl) return;
      const media = wrap.querySelector('[data-video-media]');
      media.innerHTML = '';
      media.appendChild(tpl.content.cloneNode(true));
      media.hidden = false;
      const v = media.querySelector('video');
      if (v) v.play();
      wrap.querySelector('[data-video-cover]')?.remove();
    });
  });
}

/* ---------- Language / country selector auto submit ---------- */
function initLocalization() {
  document.querySelectorAll('[data-localization-select]').forEach((select) => {
    select.addEventListener('change', () => select.form.submit());
  });
}

/* ---------- Header shadow on scroll ---------- */
function initHeader() {
  const header = document.querySelector('[data-sticky-header]');
  if (!header) return;
  const onScroll = () => header.toggleAttribute('data-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---------- Product quantity stepper (+/-, animated number) ---------- */
function initQtySteppers(scope = document) {
  scope.querySelectorAll('[data-qty]:not([data-qty-ready])').forEach((box) => {
    box.dataset.qtyReady = '';
    const field = box.querySelector('[data-qty-field]');
    const minus = box.querySelector('[data-qty-step="-1"]');
    if (!field) return;
    const min = Number(field.min) || 1;
    const max = field.max ? Number(field.max) : Infinity;
    const clamp = (n) => Math.min(max, Math.max(min, Number.isFinite(n) ? Math.round(n) : min));
    const sync = () => {
      if (minus) minus.disabled = Number(field.value) <= min;
    };
    const roll = (dir) => {
      if (reduceMotion.matches) return;
      animate(field, { y: [dir * 16, 0], opacity: [0, 1] }, { duration: 0.28, ease: [0.22, 1, 0.36, 1] });
    };
    box.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-qty-step]');
      if (!btn || btn.disabled) return;
      const dir = Number(btn.dataset.qtyStep);
      const next = clamp(Number(field.value) + dir);
      if (next === Number(field.value)) return;
      field.value = next;
      field.dispatchEvent(new Event('change', { bubbles: true }));
      sync();
      roll(dir);
    });
    field.addEventListener('change', () => {
      field.value = clamp(Number(field.value));
      sync();
    });
    sync();
  });
}

/* ---------- Timeline: staggered entrance + scroll-linked fill line ---------- */
function initTimelines(scope = document) {
  scope.querySelectorAll('[data-timeline]:not([data-tl-ready])').forEach((list) => {
    list.dataset.tlReady = '';
    const items = Array.from(list.querySelectorAll('[data-tl-item]'));
    if (!items.length) return;
    const fills = items.map((li) => li.querySelector('[data-tl-fill]'));
    const dots = items.map((li) => li.querySelector('[data-tl-dot]'));
    const desktop = window.matchMedia('(min-width: 1024px)');
    const clamp01 = (n) => Math.min(1, Math.max(0, n));
    const paint = (i, v) => {
      fills[i].style.transform = `scaleX(${v})`;
      dots[i].toggleAttribute('data-active', v > 0.001);
    };

    if (reduceMotion.matches) {
      items.forEach((_, i) => paint(i, 1));
      return;
    }

    items.forEach((li) => {
      li.style.opacity = 0;
    });
    inView(
      list,
      () => {
        animate(items, { opacity: [0, 1], y: [32, 0] }, { duration: 0.7, delay: stagger(0.15), ease: [0.22, 1, 0.36, 1] });
      },
      { amount: 0.2 }
    );

    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      if (desktop.matches) {
        // One line across the row: segments fill one after another
        const p = clamp01((vh * 0.85 - list.getBoundingClientRect().top) / (vh * 0.45));
        items.forEach((_, i) => paint(i, clamp01(p * items.length - i)));
      } else {
        // Stacked: each segment fills as its own card scrolls into view
        items.forEach((li, i) => paint(i, clamp01((vh * 0.85 - li.getBoundingClientRect().top) / (vh * 0.3))));
      }
    };
    const request = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
  });
}

/* ---------- Custom dropdowns: replaces every native <select> ---------- */
let selectUid = 0;
function closeAllSelects(except) {
  document.querySelectorAll('[data-cs][data-open]').forEach((box) => {
    if (box !== except) box.closeSelect?.();
  });
}
function buildSelect(select) {
  select.dataset.csReady = '';
  const uid = `cs-${++selectUid}`;
  const box = document.createElement('div');
  box.className = 'v-select';
  box.dataset.cs = '';
  if (select.classList.contains('w-full')) box.dataset.block = '';
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = `${select.className.replace(/\bappearance-none\b|\bcursor-pointer\b/g, '')} v-select__trigger`.trim();
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', uid);
  const labelEl = document.createElement('span');
  labelEl.className = 'v-select__label';
  const chev = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  chev.setAttribute('viewBox', '0 0 24 24');
  chev.setAttribute('fill', 'none');
  chev.setAttribute('stroke', 'currentColor');
  chev.setAttribute('stroke-width', '2');
  chev.setAttribute('stroke-linecap', 'round');
  chev.setAttribute('stroke-linejoin', 'round');
  chev.setAttribute('aria-hidden', 'true');
  chev.setAttribute('class', 'v-select__chev');
  chev.innerHTML = '<path d="m6 9 6 6 6-6"/>';
  trigger.append(labelEl, chev);
  const list = document.createElement('ul');
  list.className = 'v-select__list';
  list.id = uid;
  list.setAttribute('role', 'listbox');
  list.tabIndex = -1;
  select.before(box);
  box.append(trigger, select, list);
  select.classList.add('v-select__native');
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');
  // The theme's own chevron (facets sort) would double up with ours
  const sib = box.nextElementSibling;
  if (sib && sib.classList.contains('pointer-events-none') && sib.querySelector('svg')) sib.hidden = true;

  let options = [];
  let active = -1;
  const sync = () => {
    options = Array.from(select.options);
    list.innerHTML = '';
    options.forEach((opt, i) => {
      const li = document.createElement('li');
      li.className = 'v-select__option';
      li.setAttribute('role', 'option');
      li.id = `${uid}-${i}`;
      li.dataset.index = String(i);
      li.setAttribute('aria-selected', String(opt.selected));
      if (opt.disabled) li.setAttribute('aria-disabled', 'true');
      li.innerHTML = '<span class="v-select__text"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="v-select__check"><path d="m5 12 5 5L20 7"/></svg>';
      li.firstChild.textContent = opt.textContent.trim();
      list.append(li);
    });
    const current = select.options[select.selectedIndex];
    labelEl.textContent = current ? current.textContent.trim() : '';
    trigger.disabled = select.disabled;
  };
  const setActive = (i, scroll = true) => {
    const items = list.children;
    if (!items.length) return;
    active = Math.max(0, Math.min(items.length - 1, i));
    Array.from(items).forEach((li, n) => li.toggleAttribute('data-active', n === active));
    trigger.setAttribute('aria-activedescendant', items[active].id);
    if (scroll) items[active].scrollIntoView({ block: 'nearest' });
  };
  const open = () => {
    if (select.disabled || box.hasAttribute('data-open')) return;
    closeAllSelects(box);
    const rect = trigger.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    box.toggleAttribute('data-up', below < 300 && rect.top > below);
    box.setAttribute('data-open', '');
    trigger.setAttribute('aria-expanded', 'true');
    setActive(select.selectedIndex);
  };
  const close = (focus) => {
    if (!box.hasAttribute('data-open')) return;
    box.removeAttribute('data-open');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.removeAttribute('aria-activedescendant');
    if (focus) trigger.focus({ preventScroll: true });
  };
  box.closeSelect = close;
  const choose = (i) => {
    const opt = options[i];
    if (!opt || opt.disabled) return;
    const changed = select.selectedIndex !== i;
    select.selectedIndex = i;
    sync();
    close(true);
    if (changed) {
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };
  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    box.hasAttribute('data-open') ? close() : open();
  });
  list.addEventListener('click', (e) => {
    e.preventDefault(); // stop an enclosing <label> from re-clicking the trigger
    const li = e.target.closest('.v-select__option');
    if (li) choose(Number(li.dataset.index));
  });
  list.addEventListener('mousemove', (e) => {
    const li = e.target.closest('.v-select__option');
    if (li) setActive(Number(li.dataset.index), false);
  });
  trigger.addEventListener('keydown', (e) => {
    const isOpen = box.hasAttribute('data-open');
    const keys = ['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Escape', 'Home', 'End', 'Tab'];
    if (!keys.includes(e.key) && e.key.length !== 1) return;
    if (!isOpen) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        open();
      }
      return;
    }
    if (e.key === 'Tab') return close();
    e.preventDefault();
    if (e.key === 'Escape') {
      e.stopPropagation();
      close(true);
    } else if (e.key === 'ArrowDown') setActive(active + 1);
    else if (e.key === 'ArrowUp') setActive(active - 1);
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(options.length - 1);
    else if (e.key === 'Enter' || e.key === ' ') choose(active);
    else {
      // type-ahead: jump to the next option starting with the typed letter
      const ch = e.key.toLowerCase();
      const hit = options.findIndex((o, n) => n > active && o.textContent.trim().toLowerCase().startsWith(ch));
      const first = hit === -1 ? options.findIndex((o) => o.textContent.trim().toLowerCase().startsWith(ch)) : hit;
      if (first > -1) setActive(first);
    }
  });
  select.addEventListener('change', sync);
  new MutationObserver(sync).observe(select, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'selected'] });
  sync();
}
function initCustomSelects(scope = document) {
  scope.querySelectorAll('select:not([data-cs-ready]):not([multiple]):not([data-native])').forEach(buildSelect);
}
let selectGlobalsBound = false;
function bindSelectGlobals() {
  if (selectGlobalsBound) return;
  selectGlobalsBound = true;
  document.addEventListener('click', (e) => closeAllSelects(e.target.closest('[data-cs]')));
  document.addEventListener('focusin', (e) => closeAllSelects(e.target.closest('[data-cs]')));
}

function init(scope = document) {
  initCustomSelects(scope);
  bindSelectGlobals();
  initQtySteppers(scope);
  initTimelines(scope);
  initReveal(scope);
  initSliders(scope);
  initGallery(scope);
  initFx(scope);
}

root.classList.add('js');
document.addEventListener('DOMContentLoaded', () => {
  initSmoothScroll();
  init();
  initTabs();
  initAccordions();
  initDrawers();
  initCountdowns();
  initCartButtons();
  initVariantPickers();
  initHotspots();
  initVideos();
  initLocalization();
  initHeader();
  initCartLines();
  initStickyAtc();
  initRecommendations();
  initRecentlyViewed();
  initFacets();
  initPredictiveSearch();
  initAccount();
});

/* Re-run when sections change in the theme editor */
document.addEventListener('shopify:section:unload', (e) => destroyFx(e.target));
document.addEventListener('shopify:section:load', (e) => {
  destroyFx(e.target);
  init(e.target);
  initTabs(e.target);
  initAccordions(e.target);
  initCountdowns();
  initVideos();
  initHotspots();
  initRecommendations();
  initPredictiveSearch();
});
