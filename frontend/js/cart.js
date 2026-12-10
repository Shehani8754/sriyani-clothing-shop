/* =========================================================================
   Sriyani Clothing Shop — Shopping cart
   Cart contents are kept in localStorage; checkout submits a real order
   to the Spring Boot API.
   Depends on: products.js
   ========================================================================= */

const Cart = (() => {
  const KEY = 'sriyani_demo_cart';
  let items = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      // Drop any entries whose product no longer exists in the demo data
      return Array.isArray(parsed) ? parsed.filter(i => getProduct(i.id)) : [];
    } catch {
      return [];
    }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* storage unavailable */ }
  }

  function add(id, size, qty = 1) {
    const product = getProduct(id);
    if (!product) return;
    const chosenSize = size || product.sizes[0];
    const line = items.find(i => i.id === id && i.size === chosenSize);
    if (line) line.qty += qty;
    else items.push({ id, size: chosenSize, qty });
    save();
    render();
    bump();
    notify(`<strong>${product.name}</strong> (${chosenSize}) added to your bag.`);
  }

  function remove(index) {
    items.splice(index, 1);
    save();
    render();
  }

  function setQty(index, qty) {
    if (!items[index]) return;
    if (qty < 1) return remove(index);
    items[index].qty = Math.min(qty, 10);
    save();
    render();
  }

  const count = () => items.reduce((n, i) => n + i.qty, 0);
  const subtotal = () => items.reduce((s, i) => s + sellingPrice(getProduct(i.id)) * i.qty, 0);

  /* ---------- UI ---------- */
  function updateBadges() {
    const n = count();
    document.querySelectorAll('[data-cart-count]').forEach(el => {
      el.textContent = n;
      el.classList.toggle('is-empty', n === 0);
    });
  }

  function bump() {
    document.querySelectorAll('[data-cart-count]').forEach(el => {
      el.classList.remove('bump');
      void el.offsetWidth; // restart animation
      el.classList.add('bump');
    });
  }

  function render() {
    updateBadges();
    const list = document.getElementById('miniCartItems');
    const footer = document.getElementById('miniCartFooter');
    if (!list) return;

    if (!items.length) {
      list.innerHTML = `
        <div class="mini-cart-empty">
          <i class="bi bi-bag" aria-hidden="true"></i>
          <p>Your bag is empty.</p>
          <button type="button" class="btn btn-brand" data-bs-dismiss="offcanvas" data-scroll-to="#featured">Start Shopping</button>
        </div>`;
      footer.hidden = true;
      return;
    }

    list.innerHTML = items.map((i, idx) => {
      const p = getProduct(i.id);
      return `
        <li class="mini-cart-item">
          <img src="${p.image}" alt="${p.alt}" width="72" height="96">
          <div class="mini-cart-info">
            <h3>${p.name}</h3>
            <p class="meta">Size: ${i.size}</p>
            <div class="qty-control qty-sm" role="group" aria-label="Quantity for ${p.name}">
              <button type="button" data-cart-qty="${idx}" data-delta="-1" aria-label="Decrease quantity"><i class="bi bi-dash"></i></button>
              <span>${i.qty}</span>
              <button type="button" data-cart-qty="${idx}" data-delta="1" aria-label="Increase quantity"><i class="bi bi-plus"></i></button>
            </div>
          </div>
          <div class="mini-cart-side">
            <span class="price">${formatLKR(sellingPrice(p) * i.qty)}</span>
            <button type="button" class="link-remove" data-cart-remove="${idx}">Remove</button>
          </div>
        </li>`;
    }).join('');

    footer.hidden = false;
    document.getElementById('miniCartSubtotal').textContent = formatLKR(subtotal());
  }

  function notify(html) {
    const toastEl = document.getElementById('siteToast');
    if (!toastEl || !window.bootstrap) return;
    toastEl.querySelector('.toast-body-text').innerHTML = html;
    bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2800 }).show();
  }

  async function checkout() {
    if (!items.length) throw new Error('Your bag is empty.');

    const orderItems = items.map(i => {
      const variant = getVariant(i.id, i.size);
      if (!variant) {
        const name = getProduct(i.id)?.name || i.id;
        throw new Error(`Could not find stock info for ${name} (${i.size}).`);
      }
      return { variantId: variant.variantId, quantity: i.qty };
    });

    const res = await fetch('/api/orders', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: orderItems })
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message || 'Checkout failed.');
    }

    const order = await res.json();
    items = [];
    save();
    render();
    notify(`Order placed! Order #${order.orderId} — ${formatLKR(order.totalAmount)}`);
    return order;
  }

  function init() {
    render();
    const list = document.getElementById('miniCartItems');
    list?.addEventListener('click', e => {
      const rm = e.target.closest('[data-cart-remove]');
      if (rm) return remove(Number(rm.dataset.cartRemove));
      const q = e.target.closest('[data-cart-qty]');
      if (q) {
        const idx = Number(q.dataset.cartQty);
        setQty(idx, items[idx].qty + Number(q.dataset.delta));
      }
    });
    // Keep multiple tabs in sync
    window.addEventListener('storage', e => {
      if (e.key === KEY) { items = load(); render(); }
    });
  }

  return { init, add, count, notify, checkout };
})();
