/* =========================================================================
   Sriyani Clothing Shop — Homepage interactions
   Depends on: Bootstrap 5.3 bundle, products.js, cart.js
   ========================================================================= */

document.addEventListener('DOMContentLoaded', async () => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const header = $('#siteHeader');

  try {
    await loadProducts();
  } catch (err) {
    console.error(err);
  }

  /* ---------------------------------------------------------------
     Product card template (shared by Featured + New Arrivals)
     --------------------------------------------------------------- */
  function priceHTML(p) {
    return p.salePrice
      ? `<span class="price-now is-sale">${formatLKR(p.salePrice)}</span><s class="price-was">${formatLKR(p.price)}</s>`
      : `<span class="price-now">${formatLKR(p.price)}</span>`;
  }

  function badgeHTML(p) {
    if (p.badge === 'sale') {
      const off = Math.round((1 - p.salePrice / p.price) * 100);
      return `<span class="badge-tag badge-sale">Sale −${off}%</span>`;
    }
    return p.badge === 'new' ? '<span class="badge-tag badge-new">New</span>' : '';
  }

  function productCardHTML(p, lazy = true) {
    return `
      <article class="product-card" data-id="${p.id}">
        <div class="product-media">
          ${badgeHTML(p)}
          <img src="${p.image}" alt="${p.alt}" width="800" height="1067" ${lazy ? 'loading="lazy"' : ''}>
          <div class="product-actions">
            <button type="button" class="btn btn-light-brand btn-sm" data-quick-view="${p.id}" aria-label="Quick view ${p.name}">
              <i class="bi bi-eye" aria-hidden="true"></i><span>Quick View</span>
            </button>
            <button type="button" class="btn btn-brand btn-sm" data-add-cart="${p.id}" aria-label="Add ${p.name} to bag">
              <i class="bi bi-bag-plus" aria-hidden="true"></i><span>Add to Cart</span>
            </button>
          </div>
        </div>
        <div class="product-info">
          <p class="product-cat">${CATEGORY_LABELS[p.category]}</p>
          <h3 class="product-name"><button type="button" data-quick-view="${p.id}">${p.name}</button></h3>
          <p class="product-price">${priceHTML(p)}</p>
        </div>
      </article>`;
  }

  /* ---------------------------------------------------------------
     Render grids
     --------------------------------------------------------------- */
  const featuredGrid = $('#featuredGrid');
  const arrivalsGrid = $('#arrivalsGrid');
  const featured = PRODUCTS.filter(p => p.collection === 'featured');

  function renderFeatured(filter = 'all') {
    const list = filter === 'all' ? featured : PRODUCTS.filter(p => p.category === filter);
    featuredGrid.innerHTML = list
      .map(p => `<div class="col-6 col-md-3 product-col">${productCardHTML(p)}</div>`)
      .join('');
  }

  renderFeatured();
  arrivalsGrid.innerHTML = PRODUCTS
    .filter(p => p.collection === 'new')
    .map(p => `<div class="arrival-item">${productCardHTML(p)}</div>`)
    .join('');

  /* ---------------------------------------------------------------
     Category filter tabs
     --------------------------------------------------------------- */
  function setFilter(filter) {
    $$('.filter-tab').forEach(tab => {
      const on = tab.dataset.tab === filter;
      tab.classList.toggle('active', on);
      tab.setAttribute('aria-selected', on);
    });
    featuredGrid.classList.add('is-switching');
    setTimeout(() => {
      renderFeatured(filter);
      featuredGrid.classList.remove('is-switching');
    }, 180);
  }

  $$('.filter-tab').forEach(tab => tab.addEventListener('click', () => setFilter(tab.dataset.tab)));

  /* ---------------------------------------------------------------
     Smooth scrolling (with sticky header offset) + filter links
     --------------------------------------------------------------- */
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function scrollToTarget(selector) {
    const target = selector === '#top' ? document.body : $(selector);
    if (!target) return;
    const offset = header.offsetHeight + 12;
    const y = selector === '#top' ? 0 : target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: y, behavior: prefersReduced ? 'auto' : 'smooth' });
  }

  const navCollapse = $('#mainNav');
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"], [data-scroll-to]');
    if (!link) return;

    if (link.hasAttribute('data-placeholder')) {
      e.preventDefault();
      Cart.notify('This page is coming soon.');
      return;
    }

    const href = link.dataset.scrollTo || link.getAttribute('href');
    if (!href || href === '#') return;
    e.preventDefault();

    if (link.dataset.filter) setFilter(link.dataset.filter);

    // Close mobile menu after choosing a link
    if (navCollapse.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();

    // Highlight active menu item
    if (link.classList.contains('nav-link')) {
      $$('.main-menu .nav-link').forEach(l => { l.classList.remove('active'); l.removeAttribute('aria-current'); });
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }

    scrollToTarget(href);
  });

  /* ---------------------------------------------------------------
     Add to Cart + Quick View (event delegation)
     --------------------------------------------------------------- */
  const qvModalEl = $('#quickView');
  const qvModal = bootstrap.Modal.getOrCreateInstance(qvModalEl);
  let qvState = { id: null, size: null, qty: 1 };

  function openQuickView(id) {
    const p = getProduct(id);
    if (!p) return;
    qvState = { id, size: p.sizes[0], qty: 1 };

    const img = $('#qvImage');
    img.src = p.image;
    img.alt = p.alt;
    $('#qvCategory').textContent = `${CATEGORY_LABELS[p.category]} · ${p.id}`;
    $('#qvTitle').textContent = p.name;
    $('#qvPrice').innerHTML = priceHTML(p);
    $('#qvDesc').textContent = p.description;
    $('#qvQty').textContent = '1';
    $('#qvSizes').innerHTML = p.sizes.map((s, i) => `
      <input type="radio" class="btn-check" name="qvSize" id="qvSize${i}" value="${s}" ${i === 0 ? 'checked' : ''}>
      <label class="size-pill" for="qvSize${i}">${s}</label>`).join('');

    qvModal.show();
  }

  $('#qvSizes').addEventListener('change', e => { qvState.size = e.target.value; });
  $('#qvMinus').addEventListener('click', () => { qvState.qty = Math.max(1, qvState.qty - 1); $('#qvQty').textContent = qvState.qty; });
  $('#qvPlus').addEventListener('click', () => { qvState.qty = Math.min(10, qvState.qty + 1); $('#qvQty').textContent = qvState.qty; });
  $('#qvAdd').addEventListener('click', () => {
    Cart.add(qvState.id, qvState.size, qvState.qty);
    qvModal.hide();
  });

  document.addEventListener('click', e => {
    const add = e.target.closest('[data-add-cart]');
    if (add) {
      Cart.add(add.dataset.addCart);
      add.classList.add('is-added');
      setTimeout(() => add.classList.remove('is-added'), 1200);
      return;
    }
    const qv = e.target.closest('[data-quick-view]');
    if (qv) {
      closeSearch();
      openQuickView(qv.dataset.quickView);
    }
  });

  /* ---------------------------------------------------------------
     Search panel (live filtering of demo products)
     --------------------------------------------------------------- */
  const searchPanel = $('#searchPanel');
  const searchToggle = $('#searchToggle');
  const searchInput = $('#searchInput');
  const searchResults = $('#searchResults');

  function openSearch() {
    searchPanel.hidden = false;
    requestAnimationFrame(() => searchPanel.classList.add('open'));
    searchToggle.setAttribute('aria-expanded', 'true');
    setTimeout(() => searchInput.focus(), 50);
  }

  function closeSearch() {
    if (searchPanel.hidden) return;
    searchPanel.classList.remove('open');
    searchToggle.setAttribute('aria-expanded', 'false');
    setTimeout(() => { searchPanel.hidden = true; }, 220);
  }

  function runSearch(term) {
    const q = term.trim().toLowerCase();
    if (!q) { searchResults.innerHTML = ''; return; }
    const words = q.split(/\s+/);
    const hits = PRODUCTS.filter(p => {
      const hay = `${p.name} ${CATEGORY_LABELS[p.category]}`.toLowerCase();
      return words.every(w => {
        const word = w.replace(/'s$/, '');
        // "men" must not match "women", so category words match the category exactly
        if (word in CATEGORY_LABELS || word === 'kids') return p.category === (word === 'kids' ? 'children' : word);
        return hay.includes(word.replace(/s$/, ''));
      });
    });

    searchResults.innerHTML = hits.length
      ? hits.map(p => `
          <li>
            <button type="button" class="search-hit" data-quick-view="${p.id}">
              <img src="${p.image}" alt="" width="48" height="64">
              <span class="hit-text"><strong>${p.name}</strong><small>${CATEGORY_LABELS[p.category]}</small></span>
              <span class="hit-price">${formatLKR(sellingPrice(p))}</span>
            </button>
          </li>`).join('')
      : `<li class="search-empty">No products found for “${term.replace(/[<>&"]/g, '')}”. Try “dress”, “shirt” or “jacket”.</li>`;
  }

  searchToggle.addEventListener('click', () => (searchPanel.hidden ? openSearch() : closeSearch()));
  $('#searchClose').addEventListener('click', closeSearch);
  searchInput.addEventListener('input', () => runSearch(searchInput.value));
  $('#searchForm').addEventListener('submit', e => { e.preventDefault(); runSearch(searchInput.value); });
  $('#searchSuggest').addEventListener('click', e => {
    const b = e.target.closest('[data-term]');
    if (!b) return;
    searchInput.value = b.dataset.term;
    runSearch(b.dataset.term);
    searchInput.focus();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSearch(); });
  document.addEventListener('click', e => {
    if (!searchPanel.hidden && !header.contains(e.target)) closeSearch();
  });

  /* ---------------------------------------------------------------
     Account: sign in / register / sign out
     --------------------------------------------------------------- */
  await Auth.refresh();

  const adminLink = $('#adminLink');
  function updateAdminLink() {
    adminLink.hidden = !(Auth.user() && Auth.user().role === 'ADMIN');
  }
  updateAdminLink();

  const authModalEl = $('#authModal');
  const authModal = bootstrap.Modal.getOrCreateInstance(authModalEl);
  const loginForm = $('#loginForm');
  const registerForm = $('#registerForm');
  const loginFeedback = $('#loginFeedback');
  const registerFeedback = $('#registerFeedback');

  function setAuthTab(tab) {
    $$('[data-auth-tab]').forEach(btn => {
      const on = btn.dataset.authTab === tab;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on);
    });
    loginForm.hidden = tab !== 'login';
    registerForm.hidden = tab !== 'register';
    $('#authModalTitle').textContent = tab === 'login' ? 'Sign In' : 'Create Account';
  }

  $$('[data-auth-tab]').forEach(btn => btn.addEventListener('click', () => setAuthTab(btn.dataset.authTab)));

  $('#accountBtn').addEventListener('click', async () => {
    if (Auth.user()) {
      await Auth.logout();
      updateAdminLink();
      Cart.notify('You have been signed out.');
    } else {
      setAuthTab('login');
      authModal.show();
    }
  });

  loginForm.addEventListener('submit', async e => {
    e.preventDefault();
    loginFeedback.textContent = '';
    try {
      const user = await Auth.login($('#loginEmail').value.trim(), $('#loginPassword').value);
      authModal.hide();
      loginForm.reset();
      updateAdminLink();
      Cart.notify(`Welcome back, <strong>${user.name}</strong>.`);
    } catch (err) {
      loginFeedback.textContent = err.message;
    }
  });

  registerForm.addEventListener('submit', async e => {
    e.preventDefault();
    registerFeedback.textContent = '';
    const name = $('#registerName').value.trim();
    const email = $('#registerEmail').value.trim();
    const password = $('#registerPassword').value;
    try {
      await Auth.register(name, email, password);
      const user = await Auth.login(email, password);
      authModal.hide();
      registerForm.reset();
      Cart.notify(`Welcome, <strong>${user.name}</strong>. Your account has been created.`);
    } catch (err) {
      registerFeedback.textContent = err.message;
    }
  });

  /* ---------------------------------------------------------------
     Checkout
     --------------------------------------------------------------- */
  $('#checkoutBtn').addEventListener('click', async () => {
    if (!Auth.user()) {
      bootstrap.Offcanvas.getOrCreateInstance($('#miniCart')).hide();
      setAuthTab('login');
      authModal.show();
      Cart.notify('Please sign in to check out.');
      return;
    }
    try {
      await Cart.checkout();
    } catch (err) {
      Cart.notify(err.message);
    }
  });

  /* ---------------------------------------------------------------
     Newsletter validation
     --------------------------------------------------------------- */
  const newsForm = $('#newsletterForm');
  const newsEmail = $('#newsEmail');
  const newsFeedback = $('#newsFeedback');
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  newsForm.addEventListener('submit', e => {
    e.preventDefault();
    const value = newsEmail.value.trim();
    newsFeedback.className = 'newsletter-feedback';

    if (!value) {
      newsEmail.classList.add('is-invalid');
      newsFeedback.classList.add('is-error');
      newsFeedback.textContent = 'Please enter your email address.';
    } else if (!EMAIL_RE.test(value)) {
      newsEmail.classList.add('is-invalid');
      newsFeedback.classList.add('is-error');
      newsFeedback.textContent = 'Please enter a valid email address (e.g. name@example.com).';
    } else {
      newsEmail.classList.remove('is-invalid');
      newsFeedback.classList.add('is-success');
      newsFeedback.innerHTML = '<i class="bi bi-check2-circle" aria-hidden="true"></i> Thank you for subscribing! You’ll be the first to hear about new collections.';
      newsForm.reset();
    }
  });
  newsEmail.addEventListener('input', () => newsEmail.classList.remove('is-invalid'));

  /* ---------------------------------------------------------------
     Scroll effects: header shadow, back-to-top
     --------------------------------------------------------------- */
  const backToTop = $('#backToTop');
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);
    backToTop.classList.toggle('show', y > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' }));

  /* ---------------------------------------------------------------
     Reveal-on-scroll animations
     --------------------------------------------------------------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------------------------------------------------------------
     Misc
     --------------------------------------------------------------- */
  $('#year').textContent = new Date().getFullYear();
  Cart.init();
});
