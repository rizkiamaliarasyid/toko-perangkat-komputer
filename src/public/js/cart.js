// Cart page JavaScript

async function loadCart() {
  const container = document.getElementById('cart-container');
  try {
    const { data } = await apiRequest('GET', '/cart', null, true);
    if (data.success) renderCart(data.data);
    else container.innerHTML = `<div class="alert alert-danger"><i class="fa-solid fa-circle-exclamation"></i><span>${escapeHtml(data.message)}</span></div>`;
  } catch {
    container.innerHTML = `<div class="alert alert-danger"><i class="fa-solid fa-wifi"></i><span>Gagal memuat keranjang.</span></div>`;
  }
}

function renderCart(cart) {
  const container   = document.getElementById('cart-container');
  const cartCountEl = document.getElementById('cart-count');

  if (!cart.items || cart.items.length === 0) {
    if (cartCountEl) cartCountEl.textContent = '0';
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon"><i class="fa-solid fa-cart-shopping"></i></div>
        <h5>Keranjang Anda kosong</h5>
        <p>Tambahkan produk dari halaman daftar produk</p>
        <a href="/products.html" class="btn btn-primary mt-2">
          <i class="fa-solid fa-box me-2"></i>Lihat Produk
        </a>
      </div>`;
    return;
  }

  if (cartCountEl) cartCountEl.textContent = cart.items.length;
  const total = cart.items.reduce((s, i) => s + i.price * i.quantity, 0);
  const totalQty = cart.items.reduce((s, i) => s + i.quantity, 0);

  container.innerHTML = `
    <div class="row g-4">
      <!-- Items -->
      <div class="col-lg-8">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <span class="section-title"><i class="fa-solid fa-box me-2" style="color:var(--c-blue);"></i>${cart.items.length} produk</span>
          <button class="btn btn-outline-danger btn-sm" onclick="clearCart()" data-testid="clear-cart-btn">
            <i class="fa-solid fa-trash me-1"></i>Kosongkan
          </button>
        </div>
        <div id="cart-items-list">
          ${cart.items.map(item => renderCartItem(item)).join('')}
        </div>
        <a href="/products.html" class="btn btn-outline-secondary btn-sm mt-2">
          <i class="fa-solid fa-arrow-left me-2"></i>Lanjut Belanja
        </a>
      </div>

      <!-- Summary -->
      <div class="col-lg-4">
        <div class="cart-summary sticky-top" style="top:80px;">
          <div class="cart-summary-header">
            <h6><i class="fa-solid fa-receipt me-2"></i>Ringkasan Belanja</h6>
          </div>
          <div class="cart-summary-body">
            <div class="summary-row">
              <span>Total item</span>
              <strong>${cart.items.length} produk</strong>
            </div>
            <div class="summary-row">
              <span>Total unit</span>
              <strong>${totalQty} unit</strong>
            </div>
            <div class="summary-row">
              <span>Ongkos kirim</span>
              <strong style="color:var(--c-success);">Gratis</strong>
            </div>
            <div class="summary-total">
              <span>Total Pembayaran</span>
              <span data-testid="cart-total">${formatPrice(total)}</span>
            </div>
            <a href="/checkout.html" class="btn btn-primary w-100 mt-3" data-testid="checkout-btn" style="height:46px;display:flex;align-items:center;justify-content:center;gap:.5rem;">
              <i class="fa-solid fa-bag-shopping"></i> Lanjut ke Checkout
            </a>
          </div>
        </div>
      </div>
    </div>`;
}

function renderCartItem(item) {
  const maxQty = Math.min(10, item.stock);
  return `
    <div class="cart-item fade-in-up" data-testid="cart-item" data-product-id="${item.product_id}">
      <img src="${escapeHtml(item.image_url) || 'https://placehold.co/80x80?text=No+Image'}"
           alt="${escapeHtml(item.name)}" class="cart-item-img">
      <div style="flex:1;min-width:0;">
        <div class="d-flex justify-content-between align-items-start mb-1">
          <div class="cart-item-name">${escapeHtml(item.name)}</div>
          <button class="btn btn-sm" onclick="removeItem('${item.product_id}')"
            data-testid="remove-item-btn" title="Hapus"
            style="color:var(--c-danger);padding:.2rem .4rem;margin-left:.5rem;flex-shrink:0;">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
        <div class="cart-item-category">${escapeHtml(item.category) || ''} · Stok ${item.stock} unit</div>
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <!-- Qty control -->
          <div class="qty-control">
            <button class="qty-btn" onclick="changeQty('${item.product_id}', ${item.quantity - 1}, ${item.stock})"
              data-testid="qty-minus" ${item.quantity <= 1 ? 'disabled style="opacity:.4;cursor:not-allowed;"' : ''}>
              <i class="fa-solid fa-minus"></i>
            </button>
            <input type="number" class="qty-input" value="${item.quantity}" min="1" max="${maxQty}"
              onchange="changeQty('${item.product_id}', parseInt(this.value)||1, ${item.stock})"
              data-testid="item-quantity">
            <button class="qty-btn" onclick="changeQty('${item.product_id}', ${item.quantity + 1}, ${item.stock})"
              data-testid="qty-plus" ${item.quantity >= maxQty ? 'disabled style="opacity:.4;cursor:not-allowed;"' : ''}>
              <i class="fa-solid fa-plus"></i>
            </button>
          </div>
          <div class="cart-item-price">${formatPrice(item.price * item.quantity)}</div>
        </div>
      </div>
    </div>`;
}

async function changeQty(productId, newQty, stock) {
  if (!newQty || newQty < 1 || newQty > 10 || newQty > stock) {
    showAlert('alert-container', `Jumlah tidak valid. Minimal 1, maksimal ${Math.min(10, stock)} unit.`, 'warning');
    setTimeout(loadCart, 300);
    return;
  }
  try {
    const { data } = await apiRequest('PUT', `/cart/items/${productId}`, { quantity: newQty }, true);
    if (data.success) { clearAlert('alert-container'); renderCart(data.data); }
    else showAlert('alert-container', data.message, 'danger');
  } catch {
    showAlert('alert-container', 'Gagal memperbarui keranjang.', 'danger');
  }
}

async function removeItem(productId) {
  try {
    const { data } = await apiRequest('DELETE', `/cart/items/${productId}`, null, true);
    if (data.success) { clearAlert('alert-container'); renderCart(data.data); }
    else showAlert('alert-container', data.message, 'danger');
  } catch {
    showAlert('alert-container', 'Gagal menghapus produk.', 'danger');
  }
}

async function clearCart() {
  if (!confirm('Kosongkan seluruh keranjang?')) return;
  try {
    const { data } = await apiRequest('DELETE', '/cart', null, true);
    if (data.success) renderCart(data.data);
  } catch {
    showAlert('alert-container', 'Gagal mengosongkan keranjang.', 'danger');
  }
}

document.addEventListener('DOMContentLoaded', loadCart);
