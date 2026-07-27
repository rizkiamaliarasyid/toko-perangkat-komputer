// Checkout page JavaScript

async function loadOrderSummary() {
  const summaryEl = document.getElementById('order-summary');
  try {
    const { data } = await apiRequest('GET', '/cart', null, true);
    if (data.success) {
      if (!data.data.items || data.data.items.length === 0) {
        summaryEl.innerHTML = `
          <div class="empty-state" style="padding:2rem 1rem;">
            <div class="empty-state-icon" style="width:56px;height:56px;font-size:1.25rem;margin-bottom:.75rem;">
              <i class="fa-solid fa-cart-shopping"></i>
            </div>
            <h5 style="font-size:.95rem;">Keranjang kosong</h5>
            <p style="font-size:.8rem;">Tambahkan produk terlebih dahulu</p>
            <a href="/products.html" class="btn btn-primary btn-sm">Belanja Sekarang</a>
          </div>`;
        document.getElementById('checkout-btn').disabled = true;
        return;
      }
      renderSummary(data.data);
    }
  } catch {
    summaryEl.innerHTML = `<div class="alert alert-danger" style="font-size:.85rem;">Gagal memuat ringkasan.</div>`;
  }
}

function renderSummary(cart) {
  const total    = cart.items.reduce((s, i) => s + i.price * i.quantity, 0);
  const totalQty = cart.items.reduce((s, i) => s + i.quantity, 0);
  const summaryEl = document.getElementById('order-summary');

  summaryEl.innerHTML = `
    <div style="margin-bottom:1rem;">
      ${cart.items.map(item => `
        <div class="summary-row">
          <div style="max-width:55%;">
            <div style="font-weight:600;font-size:.84rem;line-height:1.3;">${escapeHtml(item.name)}</div>
            <div style="font-size:.75rem;color:var(--c-muted);">x${item.quantity} unit</div>
          </div>
          <div style="font-size:.875rem;font-weight:700;">${formatPrice(item.price * item.quantity)}</div>
        </div>
      `).join('')}
    </div>
    <div class="summary-row"><span>Total unit</span><strong>${totalQty} unit</strong></div>
    <div class="summary-row"><span>Ongkos kirim</span><strong style="color:var(--c-success);">Gratis</strong></div>
    <div class="summary-total">
      <span>Total Bayar</span>
      <span>${formatPrice(total)}</span>
    </div>`;
}

document.addEventListener('DOMContentLoaded', () => {
  loadOrderSummary();

  const form = document.getElementById('checkout-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert('alert-container');

    const recipientName   = document.getElementById('recipient-name').value.trim();
    const phoneNumber     = document.getElementById('phone-number').value.trim();
    const shippingAddress = document.getElementById('shipping-address').value.trim();
    const notes           = document.getElementById('notes').value.trim();

    let hasError = false;
    [['recipient-name', recipientName], ['phone-number', phoneNumber], ['shipping-address', shippingAddress]].forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (!val) { el.classList.add('is-invalid'); hasError = true; }
      else el.classList.remove('is-invalid');
    });
    if (hasError) return;

    const btn = document.getElementById('checkout-btn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-sm"></span>&nbsp; Memproses pesanan...';

    try {
      const { data } = await apiRequest('POST', '/orders', { recipientName, phoneNumber, shippingAddress, notes }, true);
      if (data.success) {
        document.getElementById('alert-container').innerHTML = `
          <div class="alert alert-success">
            <i class="fa-solid fa-circle-check"></i>
            <div>
              <strong>Pesanan berhasil dibuat!</strong><br>
              <span style="font-size:.8rem;">No. Pesanan: <code>${data.data.id.substring(0,8).toUpperCase()}</code> · Mengalihkan ke halaman pesanan...</span>
            </div>
          </div>`;
        setTimeout(() => window.location.href = '/orders.html', 2500);
      } else {
        showAlert('alert-container', data.message, 'danger');
      }
    } catch {
      showAlert('alert-container', 'Terjadi kesalahan. Coba lagi.', 'danger');
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-circle-check me-2"></i>Buat Pesanan Sekarang';
    }
  });
});
