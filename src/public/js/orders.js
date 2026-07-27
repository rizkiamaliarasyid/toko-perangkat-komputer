// Orders page JavaScript

const STATUS_LABELS = {
  DRAFT:     'Draft',
  CONFIRMED: 'Dikonfirmasi',
  COMPLETED: 'Selesai',
  CANCELLED: 'Dibatalkan'
};

const STATUS_ICONS = {
  DRAFT:     'fa-clock',
  CONFIRMED: 'fa-circle-check',
  COMPLETED: 'fa-badge-check',
  CANCELLED: 'fa-circle-xmark'
};

async function loadOrders() {
  const container = document.getElementById('orders-container');
  try {
    const { data } = await apiRequest('GET', '/orders', null, true);
    if (data.success) renderOrders(data.data);
    else container.innerHTML = `<div class="alert alert-danger"><i class="fa-solid fa-circle-exclamation"></i><span>${escapeHtml(data.message)}</span></div>`;
  } catch {
    container.innerHTML = `<div class="alert alert-danger"><i class="fa-solid fa-wifi"></i><span>Gagal memuat pesanan.</span></div>`;
  }
}

function renderOrders(orders) {
  const container = document.getElementById('orders-container');
  if (!orders || orders.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon"><i class="fa-solid fa-list-check"></i></div>
        <h5>Belum ada pesanan</h5>
        <p>Mulai belanja dan buat pesanan pertama Anda</p>
        <a href="/products.html" class="btn btn-primary mt-2">
          <i class="fa-solid fa-box me-2"></i>Belanja Sekarang
        </a>
      </div>`;
    return;
  }

  container.innerHTML = orders.map((order, i) => `
    <div class="order-card fade-in-up" style="animation-delay:${i * 60}ms" data-testid="order-item">
      <!-- Header -->
      <div class="order-card-header">
        <div>
          <div class="order-id">#${order.id.substring(0, 8).toUpperCase()}</div>
          <div class="order-date">${new Date(order.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
        </div>
        <span class="status-badge status-${order.status}">
          <i class="fa-solid ${STATUS_ICONS[order.status] || 'fa-circle'}" style="font-size:.65rem;margin-right:.2rem;"></i>
          ${STATUS_LABELS[order.status] || order.status}
        </span>
      </div>

      <!-- Body -->
      <div class="order-card-body">
        <div class="row align-items-start g-3">
          <!-- Products -->
          <div class="col-md-5">
            ${order.items.map(item => `
              <div class="order-product-item">
                <div class="order-product-dot"></div>
                <span style="font-size:.84rem;font-weight:600;color:var(--c-text);">${escapeHtml(item.product_name)}</span>
                <span style="font-size:.75rem;color:var(--c-muted);white-space:nowrap;">x${item.quantity}</span>
                <span style="font-size:.8rem;color:var(--c-muted);margin-left:auto;white-space:nowrap;">${formatPrice(item.price_at_order * item.quantity)}</span>
              </div>`).join('')}
          </div>

          <!-- Recipient -->
          <div class="col-md-3">
            <div style="font-size:.72rem;font-weight:700;color:var(--c-muted);text-transform:uppercase;letter-spacing:.04em;margin-bottom:.25rem;">Penerima</div>
            <div style="font-size:.875rem;font-weight:600;">${escapeHtml(order.recipient_name)}</div>
            <div style="font-size:.78rem;color:var(--c-muted);">${escapeHtml(order.phone_number || '')}</div>
          </div>

          <!-- Total -->
          <div class="col-md-4 text-md-end">
            <div style="font-size:.72rem;font-weight:700;color:var(--c-muted);text-transform:uppercase;letter-spacing:.04em;margin-bottom:.25rem;">Total Pembayaran</div>
            <div style="font-size:1.1rem;font-weight:800;color:var(--c-blue);">${formatPrice(order.total_price)}</div>
          </div>
        </div>

        <!-- Action buttons -->
        <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.875rem;padding-top:.875rem;border-top:1px solid var(--c-border);">
          ${getStatusButtons(order)}
        </div>
      </div>
    </div>
  `).join('');
}

function getStatusButtons(order) {
  const btns = [];
  if (order.status === 'DRAFT') {
    btns.push(`<button class="btn btn-primary btn-sm" onclick="updateStatus('${order.id}','CONFIRMED')">
      <i class="fa-solid fa-check me-1"></i>Konfirmasi Pesanan
    </button>`);
    btns.push(`<button class="btn btn-outline-danger btn-sm" onclick="updateStatus('${order.id}','CANCELLED')">
      <i class="fa-solid fa-times me-1"></i>Batalkan
    </button>`);
  } else if (order.status === 'CONFIRMED') {
    btns.push(`<button class="btn btn-success btn-sm" onclick="updateStatus('${order.id}','COMPLETED')">
      <i class="fa-solid fa-circle-check me-1"></i>Tandai Selesai
    </button>`);
    btns.push(`<button class="btn btn-outline-danger btn-sm" onclick="updateStatus('${order.id}','CANCELLED')">
      <i class="fa-solid fa-times me-1"></i>Batalkan
    </button>`);
  } else {
    btns.push(`<span style="font-size:.8rem;color:var(--c-muted);font-style:italic;">Tidak ada aksi yang tersedia</span>`);
  }
  return btns.join('');
}

async function updateStatus(orderId, newStatus) {
  const labels = { CONFIRMED: 'dikonfirmasi', COMPLETED: 'diselesaikan', CANCELLED: 'dibatalkan' };
  if (!confirm(`Pesanan ini akan ${labels[newStatus] || newStatus}. Lanjutkan?`)) return;
  try {
    const { data } = await apiRequest('PATCH', `/orders/${orderId}/status`, { status: newStatus }, true);
    if (data.success) {
      showAlert('alert-container', `Status pesanan berhasil diubah menjadi ${STATUS_LABELS[newStatus]}`, 'success');
      loadOrders();
    } else {
      showAlert('alert-container', data.message, 'danger');
    }
  } catch {
    showAlert('alert-container', 'Gagal mengubah status pesanan.', 'danger');
  }
}

document.addEventListener('DOMContentLoaded', loadOrders);
