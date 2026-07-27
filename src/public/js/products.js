// Products page JavaScript

let allProducts = [];
let selectedProduct = null;
let addToCartModal = null;

async function loadProducts() {
  try {
    const { data } = await apiRequest('GET', '/products');
    if (data.success) {
      allProducts = data.data;
      renderProducts(allProducts);
    } else {
      document.getElementById('product-list').innerHTML =
        `<div class="col-12"><div class="alert alert-danger"><i class="fa-solid fa-circle-exclamation"></i><span>Gagal memuat produk: ${escapeHtml(data.message)}</span></div></div>`;
    }
  } catch {
    document.getElementById('product-list').innerHTML =
      `<div class="col-12"><div class="alert alert-danger"><i class="fa-solid fa-wifi"></i><span>Tidak dapat terhubung ke server.</span></div></div>`;
  }
}

function stockClass(stock) {
  if (stock === 0) return 'bg-danger text-white';
  if (stock <= 5) return 'bg-warning text-dark';
  return 'bg-success text-white';
}

function renderProducts(products) {
  const list  = document.getElementById('product-list');
  const label = document.getElementById('product-count-label');
  if (label) label.textContent = `${products.length} produk ditemukan`;

  if (products.length === 0) {
    list.innerHTML = `
      <div class="col-12">
        <div class="empty-state">
          <div class="empty-state-icon"><i class="fa-solid fa-box-open"></i></div>
          <h5>Tidak ada produk ditemukan</h5>
          <p>Coba pilih kategori yang berbeda</p>
        </div>
      </div>`;
    return;
  }

  list.innerHTML = products.map((p, i) => `
    <div class="col-xl-3 col-lg-4 col-md-6 fade-in-up" style="animation-delay:${i * 40}ms"
      data-testid="product-item" data-product-id="${p.id}">
      <div class="product-card">
        <!-- Image -->
        <div class="product-card-img-wrap">
          <img src="${escapeHtml(p.image_url) || 'https://placehold.co/400x300?text=No+Image'}"
               alt="${escapeHtml(p.name)}" loading="lazy">
          <span class="product-card-category">${escapeHtml(p.category) || 'Umum'}</span>
          <span class="product-card-stock ${stockClass(p.stock)}">
            ${p.stock === 0 ? 'Habis' : p.stock <= 5 ? `Sisa ${p.stock}` : `Stok ${p.stock}`}
          </span>
        </div>
        <!-- Body -->
        <div class="product-card-body">
          <div class="product-card-name" data-testid="product-name">${escapeHtml(p.name)}</div>
          <div class="product-card-desc">${escapeHtml(p.description || '')}</div>
          <div class="product-card-price" data-testid="product-price">${formatPrice(p.price)}</div>
        </div>
        <!-- Footer -->
        <div class="product-card-footer">
          <button class="btn btn-primary w-100" ${p.stock === 0 ? 'disabled' : ''}
            onclick="openAddToCartModal('${p.id}')" data-testid="add-to-cart-btn">
            <i class="fa-solid fa-${p.stock === 0 ? 'ban' : 'cart-plus'} me-2"></i>
            ${p.stock === 0 ? 'Stok Habis' : 'Tambah ke Keranjang'}
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

function openAddToCartModal(productId) {
  selectedProduct = allProducts.find(p => p.id === productId);
  if (!selectedProduct) return;

  document.getElementById('modal-product-name').textContent     = selectedProduct.name;
  document.getElementById('modal-product-category').textContent = selectedProduct.category || '';
  document.getElementById('modal-product-price').textContent    = formatPrice(selectedProduct.price);
  document.getElementById('modal-product-stock').textContent    = selectedProduct.stock;
  document.getElementById('modal-product-img').src  = selectedProduct.image_url || 'https://placehold.co/80x80?text=No+Image';
  document.getElementById('modal-product-img').alt  = selectedProduct.name;
  document.getElementById('modal-quantity').value   = 1;
  document.getElementById('modal-quantity').max     = Math.min(10, selectedProduct.stock);
  document.getElementById('modal-alert').innerHTML  = '';

  addToCartModal.show();
}

document.addEventListener('DOMContentLoaded', () => {
  addToCartModal = new bootstrap.Modal(document.getElementById('addToCartModal'));

  const qtyInput = document.getElementById('modal-quantity');

  document.getElementById('qty-minus').addEventListener('click', () => {
    if (+qtyInput.value > 1) qtyInput.value--;
  });
  document.getElementById('qty-plus').addEventListener('click', () => {
    const max = Math.min(10, selectedProduct ? selectedProduct.stock : 10);
    if (+qtyInput.value < max) qtyInput.value++;
  });

  document.getElementById('confirm-add-to-cart').addEventListener('click', async () => {
    if (!selectedProduct) return;
    const qty = parseInt(qtyInput.value);
    const modalAlert = document.getElementById('modal-alert');

    if (!qty || qty < 1 || qty > 10 || qty > selectedProduct.stock) {
      modalAlert.innerHTML = `<div class="alert alert-danger" style="padding:.5rem .75rem;font-size:.8rem;">
        <i class="fa-solid fa-circle-exclamation"></i>
        <span>Jumlah tidak valid (1–${Math.min(10, selectedProduct.stock)} unit)</span>
      </div>`;
      return;
    }

    const btn = document.getElementById('confirm-add-to-cart');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-sm"></span>&nbsp; Menambahkan...';

    try {
      const { data } = await apiRequest('POST', '/cart/items', { productId: selectedProduct.id, quantity: qty }, true);
      if (data.success) {
        addToCartModal.hide();
        showAlert('alert-container', `${selectedProduct.name} berhasil ditambahkan ke keranjang!`, 'success');
        updateCartCount();
      } else {
        modalAlert.innerHTML = `<div class="alert alert-danger" style="padding:.5rem .75rem;font-size:.8rem;">
          <i class="fa-solid fa-circle-exclamation"></i><span>${escapeHtml(data.message)}</span>
        </div>`;
      }
    } catch {
      modalAlert.innerHTML = `<div class="alert alert-danger" style="padding:.5rem .75rem;font-size:.8rem;">Gagal menambahkan. Coba lagi.</div>`;
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-cart-plus me-2"></i>Tambah ke Keranjang';
    }
  });

  // Category chip filter
  document.getElementById('category-chips').addEventListener('click', (e) => {
    const chip = e.target.closest('.filter-chip');
    if (!chip) return;
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const cat = chip.dataset.cat;
    const filtered = cat ? allProducts.filter(p => p.category === cat) : allProducts;
    renderProducts(filtered);
  });

  // Search filter
  document.getElementById('search-input').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    const active = document.querySelector('.filter-chip.active');
    const cat = active ? active.dataset.cat : '';
    let filtered = cat ? allProducts.filter(p => p.category === cat) : allProducts;
    if (q) filtered = filtered.filter(p => p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q));
    renderProducts(filtered);
  });

  loadProducts();
});
