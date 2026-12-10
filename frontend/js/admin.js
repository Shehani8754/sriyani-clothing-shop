/* =========================================================================
   Sriyani Clothing Shop — Admin dashboard
   Depends on: Bootstrap 5.3 bundle, auth.js
   ========================================================================= */

document.addEventListener('DOMContentLoaded', async () => {
  const $ = (sel, root = document) => root.querySelector(sel);

  function escapeHtml(str) {
    return String(str ?? '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  }

  function formatLKR(amount) {
    return 'Rs. ' + Number(amount).toLocaleString('en-LK', { maximumFractionDigits: 2 });
  }

  function notify(html, isError = false) {
    const toastEl = $('#adminToast');
    toastEl.classList.toggle('text-bg-danger', isError);
    toastEl.querySelector('.toast-body-text').innerHTML = html;
    bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3200 }).show();
  }

  async function apiFetch(url, opts = {}) {
    const res = await fetch(url, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      ...opts
    });
    if (res.status === 204) return null;
    const body = await res.json().catch(() => null);
    if (!res.ok) throw new Error(body?.message || `Request failed (${res.status})`);
    return body;
  }

  /* ---------------------------------------------------------------
     Access gate
     --------------------------------------------------------------- */
  const authGate = $('#authGate');
  const dashboard = $('#dashboard');
  const adminLoginForm = $('#adminLoginForm');
  const adminLoginFeedback = $('#adminLoginFeedback');
  const adminSignOut = $('#adminSignOut');
  const adminWhoami = $('#adminWhoami');

  async function checkAccess() {
    const user = await Auth.refresh();
    if (user && user.role === 'ADMIN') {
      authGate.hidden = true;
      dashboard.hidden = false;
      adminSignOut.hidden = false;
      adminWhoami.textContent = `Signed in as ${user.name}`;
      await Promise.all([loadCategories(), loadProducts(), loadOrders()]);
      return true;
    }
    authGate.hidden = false;
    dashboard.hidden = true;
    adminSignOut.hidden = true;
    adminWhoami.textContent = '';
    if (user) adminLoginFeedback.textContent = 'This account does not have administrator access.';
    return false;
  }

  adminLoginForm.addEventListener('submit', async e => {
    e.preventDefault();
    adminLoginFeedback.textContent = '';
    try {
      await Auth.login($('#adminEmail').value.trim(), $('#adminPassword').value);
      const ok = await checkAccess();
      if (!ok) await Auth.logout();
    } catch (err) {
      adminLoginFeedback.textContent = err.message;
    }
  });

  adminSignOut.addEventListener('click', async () => {
    await Auth.logout();
    location.reload();
  });

  /* ---------------------------------------------------------------
     Categories
     --------------------------------------------------------------- */
  let categoriesCache = [];

  async function loadCategories() {
    categoriesCache = await apiFetch('/api/categories');
    renderCategories();
    populateCategorySelect();
  }

  function renderCategories() {
    const tbody = $('#categoriesTable');
    tbody.innerHTML = categoriesCache.map(c => `
      <tr>
        <td>${c.categoryId}</td>
        <td>${escapeHtml(c.categoryName)}</td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-sm btn-outline-brand" data-cat-edit="${c.categoryId}">Rename</button>
          <button type="button" class="btn btn-sm btn-outline-danger" data-cat-delete="${c.categoryId}">Delete</button>
        </td>
      </tr>`).join('') || `<tr><td colspan="3" class="text-muted">No categories yet.</td></tr>`;
  }

  function populateCategorySelect() {
    const select = $('#prodCategory');
    const current = select.value;
    select.innerHTML = categoriesCache.map(c => `<option value="${c.categoryId}">${escapeHtml(c.categoryName)}</option>`).join('');
    if (current) select.value = current;
  }

  $('#addCategoryForm').addEventListener('submit', async e => {
    e.preventDefault();
    const input = $('#newCategoryName');
    const name = input.value.trim();
    if (!name) return;
    try {
      await apiFetch('/api/categories', { method: 'POST', body: JSON.stringify({ categoryName: name }) });
      input.value = '';
      notify('Category added.');
      await loadCategories();
    } catch (err) { notify(err.message, true); }
  });

  $('#categoriesTable').addEventListener('click', async e => {
    const editBtn = e.target.closest('[data-cat-edit]');
    const delBtn = e.target.closest('[data-cat-delete]');

    if (editBtn) {
      const id = Number(editBtn.dataset.catEdit);
      const cat = categoriesCache.find(c => c.categoryId === id);
      const name = prompt('Rename category', cat?.categoryName ?? '');
      if (name === null) return;
      const trimmed = name.trim();
      if (!trimmed || trimmed === cat.categoryName) return;
      try {
        await apiFetch(`/api/categories/${id}`, { method: 'PUT', body: JSON.stringify({ categoryName: trimmed }) });
        notify('Category renamed.');
        await loadCategories();
      } catch (err) { notify(err.message, true); }
    }

    if (delBtn) {
      const id = Number(delBtn.dataset.catDelete);
      if (!confirm('Delete this category? This only works if it has no products.')) return;
      try {
        await apiFetch(`/api/categories/${id}`, { method: 'DELETE' });
        notify('Category deleted.');
        await loadCategories();
      } catch (err) { notify(err.message, true); }
    }
  });

  /* ---------------------------------------------------------------
     Products
     --------------------------------------------------------------- */
  let productsCache = [];

  async function loadProducts() {
    productsCache = await apiFetch('/api/products');
    renderProducts();
  }

  function renderProducts() {
    const tbody = $('#productsTable');
    tbody.innerHTML = productsCache.map(p => `
      <tr>
        <td>${escapeHtml(p.productCode || '—')}</td>
        <td>${escapeHtml(p.name)}</td>
        <td>${escapeHtml(p.categoryName)}</td>
        <td>${formatLKR(p.price)}</td>
        <td>${p.salePrice ? formatLKR(p.salePrice) : '—'}</td>
        <td>${p.variants?.length ?? 0}</td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-sm btn-outline-brand" data-prod-variants="${p.productId}">Variants</button>
          <button type="button" class="btn btn-sm btn-outline-brand" data-prod-edit="${p.productId}">Edit</button>
          <button type="button" class="btn btn-sm btn-outline-danger" data-prod-delete="${p.productId}">Delete</button>
        </td>
      </tr>`).join('') || `<tr><td colspan="7" class="text-muted">No products yet.</td></tr>`;
  }

  const productModalEl = $('#productModal');
  const productModal = bootstrap.Modal.getOrCreateInstance(productModalEl);
  const productForm = $('#productForm');
  const productFeedback = $('#productFeedback');

  function openProductModal(product = null) {
    productFeedback.textContent = '';
    productForm.reset();
    populateCategorySelect();
    if (product) {
      $('#productModalTitle').textContent = 'Edit Product';
      $('#prodId').value = product.productId;
      $('#prodCategory').value = product.categoryId;
      $('#prodCode').value = product.productCode || '';
      $('#prodName').value = product.name;
      $('#prodDesc').value = product.description || '';
      $('#prodPrice').value = product.price;
      $('#prodSalePrice').value = product.salePrice || '';
      $('#prodBadge').value = product.badge || '';
      $('#prodCollection').value = product.collection || 'featured';
      $('#prodImage').value = product.imageUrl || '';
      $('#prodImageAlt').value = product.imageAlt || '';
    } else {
      $('#productModalTitle').textContent = 'Add Product';
      $('#prodId').value = '';
      $('#prodCollection').value = 'featured';
    }
    productModal.show();
  }

  $('#addProductBtn').addEventListener('click', () => openProductModal());

  $('#productsTable').addEventListener('click', e => {
    const editBtn = e.target.closest('[data-prod-edit]');
    const delBtn = e.target.closest('[data-prod-delete]');
    const varBtn = e.target.closest('[data-prod-variants]');

    if (editBtn) {
      const product = productsCache.find(p => p.productId === Number(editBtn.dataset.prodEdit));
      if (product) openProductModal(product);
    }
    if (delBtn) deleteProduct(Number(delBtn.dataset.prodDelete));
    if (varBtn) openVariantsModal(Number(varBtn.dataset.prodVariants));
  });

  async function deleteProduct(id) {
    if (!confirm('Delete this product? This also removes its variants and inventory.')) return;
    try {
      await apiFetch(`/api/products/${id}`, { method: 'DELETE' });
      notify('Product deleted.');
      await loadProducts();
    } catch (err) { notify(err.message, true); }
  }

  productForm.addEventListener('submit', async e => {
    e.preventDefault();
    productFeedback.textContent = '';
    const id = $('#prodId').value;
    const payload = {
      categoryId: Number($('#prodCategory').value),
      productCode: $('#prodCode').value.trim() || null,
      name: $('#prodName').value.trim(),
      description: $('#prodDesc').value.trim() || null,
      price: Number($('#prodPrice').value),
      salePrice: $('#prodSalePrice').value ? Number($('#prodSalePrice').value) : null,
      badge: $('#prodBadge').value || null,
      collection: $('#prodCollection').value,
      imageUrl: $('#prodImage').value.trim() || null,
      imageAlt: $('#prodImageAlt').value.trim() || null
    };
    try {
      if (id) {
        await apiFetch(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        notify('Product updated.');
      } else {
        await apiFetch('/api/products', { method: 'POST', body: JSON.stringify(payload) });
        notify('Product created.');
      }
      productModal.hide();
      await loadProducts();
    } catch (err) { productFeedback.textContent = err.message; }
  });

  /* ---------------------------------------------------------------
     Variants (per product, via modal)
     --------------------------------------------------------------- */
  let currentVariantsProductId = null;
  const variantsModal = bootstrap.Modal.getOrCreateInstance($('#variantsModal'));
  const variantFeedback = $('#variantFeedback');
  const addVariantForm = $('#addVariantForm');

  async function openVariantsModal(productId) {
    currentVariantsProductId = productId;
    const product = productsCache.find(p => p.productId === productId);
    $('#variantsProductName').textContent = product?.name || '';
    variantFeedback.textContent = '';
    addVariantForm.reset();
    await renderVariants();
    variantsModal.show();
  }

  async function renderVariants() {
    const product = await apiFetch(`/api/products/${currentVariantsProductId}`);
    const tbody = $('#variantsTable');
    tbody.innerHTML = product.variants.map(v => `
      <tr data-vid="${v.variantId}">
        <td><input class="form-control form-control-sm" data-field="size" value="${escapeHtml(v.size)}"></td>
        <td><input class="form-control form-control-sm" data-field="colour" value="${escapeHtml(v.colour || '')}"></td>
        <td><input class="form-control form-control-sm" data-field="sku" value="${escapeHtml(v.sku)}"></td>
        <td><input type="number" min="0" class="form-control form-control-sm" data-field="quantity" value="${v.quantity}" style="width:5.5rem"></td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-sm btn-outline-brand" data-var-save="${v.variantId}">Save</button>
          <button type="button" class="btn btn-sm btn-outline-danger" data-var-delete="${v.variantId}">Delete</button>
        </td>
      </tr>`).join('') || `<tr><td colspan="5" class="text-muted">No variants yet.</td></tr>`;
  }

  $('#variantsTable').addEventListener('click', async e => {
    const saveBtn = e.target.closest('[data-var-save]');
    const delBtn = e.target.closest('[data-var-delete]');

    if (saveBtn) {
      const id = Number(saveBtn.dataset.varSave);
      const row = saveBtn.closest('tr');
      const payload = {
        size: row.querySelector('[data-field="size"]').value.trim(),
        colour: row.querySelector('[data-field="colour"]').value.trim() || null,
        sku: row.querySelector('[data-field="sku"]').value.trim(),
        quantity: Number(row.querySelector('[data-field="quantity"]').value)
      };
      try {
        await apiFetch(`/api/variants/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        notify('Variant updated.');
        await renderVariants();
        await loadProducts();
      } catch (err) { variantFeedback.textContent = err.message; }
    }

    if (delBtn) {
      if (!confirm('Delete this variant? Its stock record will also be removed.')) return;
      const id = Number(delBtn.dataset.varDelete);
      try {
        await apiFetch(`/api/variants/${id}`, { method: 'DELETE' });
        notify('Variant deleted.');
        await renderVariants();
        await loadProducts();
      } catch (err) { variantFeedback.textContent = err.message; }
    }
  });

  addVariantForm.addEventListener('submit', async e => {
    e.preventDefault();
    variantFeedback.textContent = '';
    const payload = {
      size: $('#varSize').value.trim(),
      colour: $('#varColour').value.trim() || null,
      sku: $('#varSku').value.trim(),
      quantity: Number($('#varQty').value)
    };
    try {
      await apiFetch(`/api/products/${currentVariantsProductId}/variants`, { method: 'POST', body: JSON.stringify(payload) });
      addVariantForm.reset();
      notify('Variant added.');
      await renderVariants();
      await loadProducts();
    } catch (err) { variantFeedback.textContent = err.message; }
  });

  /* ---------------------------------------------------------------
     Orders
     --------------------------------------------------------------- */
  const STATUSES = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  async function loadOrders() {
    const orders = await apiFetch('/api/orders');
    renderOrders(orders);
  }

  function renderOrders(orders) {
    const tbody = $('#ordersTable');
    tbody.innerHTML = orders.map(o => `
      <tr data-order-id="${o.orderId}">
        <td>${o.orderId}</td>
        <td>${escapeHtml(o.userEmail)}</td>
        <td>${new Date(o.orderDate).toLocaleString('en-LK', { dateStyle: 'medium', timeStyle: 'short' })}</td>
        <td><ul class="order-items-mini">${o.items.map(i => `<li>${i.quantity} × ${escapeHtml(i.productName)} (${escapeHtml(i.size)})</li>`).join('')}</ul></td>
        <td>${formatLKR(o.totalAmount)}</td>
        <td>
          <select class="form-select form-select-sm status-select" data-order-status>
            ${STATUSES.map(s => `<option value="${s}" ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </td>
        <td class="text-end">
          <button type="button" class="btn btn-sm btn-brand" data-order-update="${o.orderId}">Update</button>
        </td>
      </tr>`).join('') || `<tr><td colspan="7" class="text-muted">No orders yet.</td></tr>`;
  }

  $('#refreshOrdersBtn').addEventListener('click', () => loadOrders().catch(err => notify(err.message, true)));

  $('#ordersTable').addEventListener('click', async e => {
    const updateBtn = e.target.closest('[data-order-update]');
    if (!updateBtn) return;
    const id = Number(updateBtn.dataset.orderUpdate);
    const row = updateBtn.closest('tr');
    const status = row.querySelector('[data-order-status]').value;
    try {
      await apiFetch(`/api/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) });
      notify(`Order #${id} marked ${status}.`);
      await loadOrders();
    } catch (err) { notify(err.message, true); }
  });

  /* ---------------------------------------------------------------
     Boot
     --------------------------------------------------------------- */
  await checkAccess();
});
