/**
 * Client-Side Wishlist Manager (localStorage — No Login Required)
 */
const WISHLIST_KEY = 'skillbridge_wishlist_v1';

function getWishlist() {
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveWishlist(items) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
  updateWishlistBadge();
  renderWishlistDrawer();
}

function isWishlisted(slug) {
  return getWishlist().some((item) => item.slug === slug);
}

function toggleWishlist(course) {
  const list = getWishlist();
  const exists = list.some((item) => item.slug === course.slug);
  const updated = exists
    ? list.filter((item) => item.slug !== course.slug)
    : [
        ...list,
        {
          slug: course.slug,
          title: course.title,
          price: course.price,
          category: course.category,
          duration: course.duration,
        },
      ];
  saveWishlist(updated);
  return !exists;
}

function updateWishlistBadge() {
  const badge = document.getElementById('wishlistBadge');
  if (!badge) return;
  const count = getWishlist().length;
  badge.textContent = count;
  badge.style.display = count > 0 ? 'flex' : 'none';
}

function renderWishlistDrawer() {
  const container = document.getElementById('wishlistItemsContainer');
  if (!container) return;

  const items = getWishlist();
  if (items.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 48px 16px; color: var(--text-muted);">
        <p style="font-weight:700; color:var(--navy); margin-bottom:6px;">Your wishlist is empty</p>
        <p style="font-size:0.9rem;">Tap the heart icon on any course to save it for later.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = items
    .map(
      (item) => `
      <div class="wishlist-item">
        <div>
          <div style="font-size:0.75rem; font-weight:700; color:var(--blue);">${item.category}</div>
          <a href="course.html?slug=${encodeURIComponent(item.slug)}" style="font-weight:700; color:var(--navy); display:block; margin:2px 0;">
            ${item.title}
          </a>
          <div style="font-size:0.85rem; color:var(--text-muted);">₹${Number(item.price).toLocaleString('en-IN')} • ${item.duration}</div>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <a href="course.html?slug=${encodeURIComponent(item.slug)}" class="btn btn-primary btn-sm">View</a>
          <button class="close-btn" data-remove-slug="${item.slug}" title="Remove">&times;</button>
        </div>
      </div>
    `
    )
    .join('');

  container.querySelectorAll('[data-remove-slug]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slug = btn.getAttribute('data-remove-slug');
      saveWishlist(getWishlist().filter((i) => i.slug !== slug));
      document.dispatchEvent(new CustomEvent('skillbridge:wishlistChanged'));
    });
  });
}

function initWishlistUI() {
  updateWishlistBadge();
  renderWishlistDrawer();

  const openBtn = document.getElementById('openWishlistBtn');
  const closeBtn = document.getElementById('closeWishlistBtn');
  const backdrop = document.getElementById('wishlistDrawerBackdrop');

  if (openBtn && backdrop) {
    openBtn.addEventListener('click', () => {
      renderWishlistDrawer();
      backdrop.classList.add('open');
    });
  }

  if (closeBtn && backdrop) {
    closeBtn.addEventListener('click', () => backdrop.classList.remove('open'));
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.remove('open');
    });
  }
}

window.SkillbridgeWishlist = {
  getWishlist,
  isWishlisted,
  toggleWishlist,
  updateWishlistBadge,
  initWishlistUI,
};
