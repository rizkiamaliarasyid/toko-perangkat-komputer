// Authentication utilities

function requireAuth() {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = '/login.html';
    return false;
  }
  return true;
}

function initNav() {
  requireAuth();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Username display
  const nameEl = document.getElementById('username-display');
  if (nameEl) nameEl.textContent = user.username || 'User';

  // Avatar initial
  const avatarEl = document.getElementById('user-avatar');
  if (avatarEl) avatarEl.textContent = (user.username || 'U')[0].toUpperCase();

  // Logout
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login.html';
    });
  }

  updateCartCount();
}

async function updateCartCount() {
  const cartCountEl = document.getElementById('cart-count');
  if (!cartCountEl) return;
  try {
    const { data } = await apiRequest('GET', '/cart', null, true);
    if (data.success) {
      const count = data.data.items ? data.data.items.length : 0;
      cartCountEl.textContent = count;
    }
  } catch (_) {}
}

document.addEventListener('DOMContentLoaded', initNav);
