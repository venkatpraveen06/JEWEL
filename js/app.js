/* ==========================================================================
   Abharana by Lakshmi - Global Application Controller (app.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initial Page Loader Dismissal
  const pageLoader = document.getElementById('page-loader');
  if (pageLoader) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        pageLoader.classList.add('loaded');
      }, 500); // 500ms delay for premium loading experience
    });
    // Fallback: in case window load fires before content load
    setTimeout(() => {
      pageLoader.classList.add('loaded');
    }, 1500);
  }

  // 2. Scroll Progress Bar & Sticky Header
  const scrollProgressBar = document.getElementById('scroll-progress');
  const header = document.querySelector('header');
  const backToTop = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    // Scroll progress math
    const windowScroll = document.documentElement.scrollTop || document.body.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolledVal = (windowScroll / height) * 100;
    if (scrollProgressBar) {
      scrollProgressBar.style.width = scrolledVal + '%';
    }

    // Sticky header toggle
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Back to top button visibility
    if (window.scrollY > 300) {
      if (backToTop) backToTop.classList.add('visible');
    } else {
      if (backToTop) backToTop.classList.remove('visible');
    }
  });

  // Back to top scroll action
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 3. Dark Mode Toggler
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    // Sync UI with current theme state
    if (localStorage.getItem('abharana_theme') === 'dark') {
      document.body.classList.add('dark-mode');
      themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }

    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('dark-mode');
      if (document.body.classList.contains('dark-mode')) {
        localStorage.setItem('abharana_theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        showToast('Royal Dark Mode Activated', 'success');
      } else {
        localStorage.setItem('abharana_theme', 'light');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        showToast('Royal Light Mode Activated', 'success');
      }
    });
  }

  // 4. Mobile Menu Drawer
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const mobileNavDrawer = document.getElementById('mobile-nav-drawer');
  if (hamburgerBtn && mobileNavDrawer) {
    hamburgerBtn.addEventListener('click', () => {
      hamburgerBtn.classList.toggle('active');
      mobileNavDrawer.classList.toggle('active');
    });

    // Close mobile nav when clicking outside or on a link
    document.addEventListener('click', (e) => {
      if (!mobileNavDrawer.contains(e.target) && !hamburgerBtn.contains(e.target)) {
        hamburgerBtn.classList.remove('active');
        mobileNavDrawer.classList.remove('active');
      }
    });
  }

  // 5. Fullscreen Search Popup
  const searchBtn = document.getElementById('search-btn');
  const searchOverlay = document.getElementById('search-overlay');
  const searchClose = document.getElementById('search-close');
  if (searchBtn && searchOverlay && searchClose) {
    searchBtn.addEventListener('click', () => {
      searchOverlay.classList.add('active');
      setTimeout(() => document.getElementById('global-search-input').focus(), 300);
    });
    searchClose.addEventListener('click', () => {
      searchOverlay.classList.remove('active');
    });
    // Global search input handling
    const globalSearchInput = document.getElementById('global-search-input');
    if (globalSearchInput) {
      globalSearchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          const query = globalSearchInput.value.trim();
          if (query) {
            window.location.href = `/shop.html?search=${encodeURIComponent(query)}`;
          }
        }
      });
    }
  }

  // 6. Drawers Toggle (Wishlist and Cart)
  const cartBtn = document.getElementById('cart-btn');
  const wishlistBtn = document.getElementById('wishlist-btn');
  const cartDrawer = document.getElementById('cart-drawer');
  const wishlistDrawer = document.getElementById('wishlist-drawer');
  const drawerBackdrop = document.getElementById('drawer-backdrop');

  function openDrawer(drawer) {
    drawer.classList.add('active');
    drawerBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden'; // Stop scrolling behind drawer
  }

  function closeAllDrawers() {
    if (cartDrawer) cartDrawer.classList.remove('active');
    if (wishlistDrawer) wishlistDrawer.classList.remove('active');
    if (drawerBackdrop) drawerBackdrop.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (cartBtn && cartDrawer) {
    cartBtn.addEventListener('click', () => {
      renderCartDrawer();
      openDrawer(cartDrawer);
    });
  }

  if (wishlistBtn && wishlistDrawer) {
    wishlistBtn.addEventListener('click', () => {
      renderWishlistDrawer();
      openDrawer(wishlistDrawer);
    });
  }

  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', closeAllDrawers);
  }

  const drawerCloses = document.querySelectorAll('.drawer-close');
  drawerCloses.forEach(btn => {
    btn.addEventListener('click', closeAllDrawers);
  });

  // 7. Auth Modal & OTP Flow Simulator
  const profileBtn = document.getElementById('profile-btn');
  const authModal = document.getElementById('auth-modal');
  const authModalClose = document.getElementById('auth-modal-close');
  const loginForm = document.getElementById('login-form');
  const otpSection = document.getElementById('otp-section');
  const otpForm = document.getElementById('otp-form');
  const authTitle = document.getElementById('auth-title');

  if (profileBtn) {
    profileBtn.addEventListener('click', () => {
      const user = getCurrentUser();
      if (user) {
        // Logged in: redirect to dashboard
        if (user.role === 'admin') {
          window.location.href = '/dashboard/inventory.html';
        } else {
          window.location.href = '/dashboard/dashboard.html';
        }
      } else {
        // Show login modal
        if (authModal) {
          authModal.classList.add('active');
          if (loginForm) loginForm.style.display = 'block';
          if (otpSection) otpSection.style.display = 'none';
          if (authTitle) authTitle.textContent = "Login / Register";
        }
      }
    });
  }

  if (authModalClose) {
    authModalClose.addEventListener('click', () => {
      authModal.classList.remove('active');
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const phoneInput = document.getElementById('login-phone').value.trim();
      if (!phoneInput || phoneInput.length < 10) {
        showToast('Please enter a valid 10-digit phone number', 'danger');
        return;
      }
      
      // Simulate sending OTP
      showToast('OTP code 123456 sent successfully via SMS!', 'success');
      localStorage.setItem('abharana_temp_phone', phoneInput);

      // Shift form views
      loginForm.style.display = 'none';
      otpSection.style.display = 'block';
      authTitle.textContent = "Enter OTP Verification";
      document.getElementById('otp-val').focus();
    });
  }

  if (otpForm) {
    otpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const otpVal = document.getElementById('otp-val').value.trim();
      const tempPhone = localStorage.getItem('abharana_temp_phone');
      
      if (otpVal !== '123456') {
        showToast('Invalid verification code. Use 123456.', 'danger');
        return;
      }

      // Log user in
      let loggedUser = {
        name: 'Royal Guest',
        email: `guest-${tempPhone}@abharana.com`,
        phone: tempPhone,
        role: 'customer'
      };

      if (tempPhone === '9876543210') {
        // Seeded Admin
        loggedUser.name = 'Abharana Admin';
        loggedUser.email = 'admin@abharana.com';
        loggedUser.role = 'admin';
      } else if (tempPhone === '9123456789') {
        // Seeded Customer
        loggedUser.name = 'Lakshmi Priya';
        loggedUser.email = 'customer@abharana.com';
        loggedUser.role = 'customer';
      } else {
        // Save new user info
        const users = JSON.parse(localStorage.getItem('abharana_users')) || [];
        const existing = users.find(u => u.phone === tempPhone);
        if (existing) {
          loggedUser = existing;
        } else {
          loggedUser = {
            id: Date.now(),
            name: 'Valued Client',
            email: `client-${tempPhone}@abharana.com`,
            phone: tempPhone,
            role: 'customer'
          };
          users.push(loggedUser);
          localStorage.setItem('abharana_users', JSON.stringify(users));
        }
      }

      localStorage.setItem('abharana_current_user', JSON.stringify(loggedUser));
      localStorage.removeItem('abharana_temp_phone');
      
      showToast(`Welcome back, ${loggedUser.name}!`, 'success');
      if (authModal) authModal.classList.remove('active');
      
      // Update header states
      updateAuthHeaderUI();
      
      // Redirect based on role
      setTimeout(() => {
        if (loggedUser.role === 'admin') {
          window.location.href = '/dashboard/inventory.html';
        } else {
          window.location.href = '/dashboard/dashboard.html';
        }
      }, 1000);
    });
  }

  // 8. Cookie Consent Logic
  const cookieBanner = document.getElementById('cookie-banner');
  const acceptCookies = document.getElementById('accept-cookies');
  if (cookieBanner && acceptCookies) {
    if (!localStorage.getItem('abharana_cookies_accepted')) {
      setTimeout(() => {
        cookieBanner.classList.add('active');
      }, 3000);
    }

    acceptCookies.addEventListener('click', () => {
      localStorage.setItem('abharana_cookies_accepted', 'true');
      cookieBanner.classList.remove('active');
      showToast('Cookies preferences saved.', 'success');
    });
  }

  // Initial header user sync
  updateAuthHeaderUI();
  updateBadgeCounts();
});

// Update profile badge indicator in navbar
function updateAuthHeaderUI() {
  const profileIcon = document.querySelector('#profile-btn i');
  const user = getCurrentUser();
  if (profileIcon) {
    if (user) {
      profileIcon.classList.remove('far', 'fa-user');
      profileIcon.classList.add('fas', 'fa-user-circle');
      profileIcon.style.color = 'var(--primary-gold)';
    } else {
      profileIcon.classList.remove('fas', 'fa-user-circle');
      profileIcon.classList.add('far', 'fa-user');
      profileIcon.style.color = '';
    }
  }
}

// Retrieve currently logged in user
function getCurrentUser() {
  return JSON.parse(localStorage.getItem('abharana_current_user')) || null;
}

// Log out user
function logoutUser() {
  localStorage.removeItem('abharana_current_user');
  showToast('Logged out successfully', 'success');
  setTimeout(() => {
    window.location.href = '/index.html';
  }, 1000);
}

// Custom Toast Message Function
function showToast(message, type = 'success') {
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = `toast-msg toast-${type}`;
  
  let icon = '<i class="fas fa-check-circle" style="color: var(--primary-gold);"></i>';
  if (type === 'danger') {
    icon = '<i class="fas fa-exclamation-circle" style="color: var(--color-danger);"></i>';
  } else if (type === 'warning') {
    icon = '<i class="fas fa-exclamation-triangle" style="color: var(--color-warning);"></i>';
  }

  toast.innerHTML = `${icon} <span>${message}</span>`;
  toastContainer.appendChild(toast);

  // Auto remove toast
  setTimeout(() => {
    toast.style.animation = 'slideOutToast 0.4s ease forwards';
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 4000);
}

// Global keyframe for toast slide-out
const styleSheet = document.createElement("style");
styleSheet.innerText = `
@keyframes slideOutToast {
  to {
    opacity: 0;
    transform: translateX(100%);
  }
}`;
document.head.appendChild(styleSheet);

// Global Badges Counter Sync
function updateBadgeCounts() {
  const cart = JSON.parse(localStorage.getItem('abharana_cart')) || [];
  const wishlist = JSON.parse(localStorage.getItem('abharana_wishlist')) || [];
  
  const cartCounts = document.querySelectorAll('.cart-count');
  const wishlistCounts = document.querySelectorAll('.wishlist-count');

  cartCounts.forEach(el => {
    el.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  });

  wishlistCounts.forEach(el => {
    el.textContent = wishlist.length;
  });
}

// Render Items inside Cart Slide Drawer
function renderCartDrawer() {
  const cartBody = document.querySelector('#cart-drawer .drawer-body');
  const cartFooter = document.querySelector('#cart-drawer .drawer-footer');
  if (!cartBody) return;

  const cart = JSON.parse(localStorage.getItem('abharana_cart')) || [];

  if (cart.length === 0) {
    cartBody.innerHTML = `
      <div style="text-align: center; padding: 3rem 0; opacity: 0.5;">
        <i class="fas fa-shopping-bag" style="font-size: 3rem; margin-bottom: 1rem;"></i>
        <p>Your luxury cart is empty.</p>
      </div>
    `;
    if (cartFooter) cartFooter.style.display = 'none';
    return;
  }

  if (cartFooter) cartFooter.style.display = 'block';

  let totalRental = 0;
  let totalDeposit = 0;

  cartBody.innerHTML = cart.map(item => {
    const itemTotal = item.rental_price * item.rental_days * item.quantity;
    totalRental += itemTotal;
    totalDeposit += item.security_deposit * item.quantity;

    return `
      <div class="drawer-item">
        <img src="${item.image}" class="drawer-item-img" alt="${item.name}">
        <div class="drawer-item-info">
          <div>
            <h4 class="drawer-item-title">${item.name}</h4>
            <div class="drawer-item-meta">Duration: ${item.rental_days} Days | Qty: ${item.quantity}</div>
          </div>
          <div class="drawer-item-prices">
            <div class="drawer-item-price">${formatCurrency(item.rental_price * item.quantity)}/day</div>
            <button class="drawer-item-remove" onclick="removeGlobalCart(${item.id})">Remove</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Update Footer totals in Drawer
  const subtotalVal = document.getElementById('drawer-subtotal-val');
  if (subtotalVal) {
    subtotalVal.textContent = formatCurrency(totalRental + totalDeposit);
  }
}

// Render Items inside Wishlist Slide Drawer
function renderWishlistDrawer() {
  const wishlistBody = document.querySelector('#wishlist-drawer .drawer-body');
  if (!wishlistBody) return;

  const wishlist = JSON.parse(localStorage.getItem('abharana_wishlist')) || [];

  if (wishlist.length === 0) {
    wishlistBody.innerHTML = `
      <div style="text-align: center; padding: 3rem 0; opacity: 0.5;">
        <i class="far fa-heart" style="font-size: 3rem; margin-bottom: 1rem;"></i>
        <p>Your wishlist is currently empty.</p>
      </div>
    `;
    return;
  }

  const products = getAllProducts();

  wishlistBody.innerHTML = wishlist.map(productId => {
    const p = products.find(prod => prod.id === parseInt(productId));
    if (!p) return '';

    return `
      <div class="drawer-item">
        <img src="${p.images[0]}" class="drawer-item-img" alt="${p.name}">
        <div class="drawer-item-info">
          <div>
            <h4 class="drawer-item-title">${p.name}</h4>
            <div class="drawer-item-meta">${p.category}</div>
          </div>
          <div class="drawer-item-prices">
            <div class="drawer-item-price">${formatCurrency(p.rental_price)}/day</div>
            <button class="drawer-item-remove" onclick="removeGlobalWishlist(${p.id})">Remove</button>
          </div>
          <button class="btn btn-gold" onclick="moveWishlistToCart(${p.id})" style="padding: 0.4rem; font-size: 0.65rem; margin-top: 5px;">Move to Cart</button>
        </div>
      </div>
    `;
  }).join('');
}

// Global actions to invoke from drawers directly (attached to window scope)
window.removeGlobalCart = function(id) {
  let cart = JSON.parse(localStorage.getItem('abharana_cart')) || [];
  cart = cart.filter(item => item.id !== parseInt(id));
  localStorage.setItem('abharana_cart', JSON.stringify(cart));
  showToast('Product removed from cart', 'warning');
  renderCartDrawer();
  updateBadgeCounts();
  // If on cart.html page, trigger refresh
  if (typeof renderCartPage === 'function') renderCartPage();
};

window.removeGlobalWishlist = function(id) {
  let wishlist = JSON.parse(localStorage.getItem('abharana_wishlist')) || [];
  wishlist = wishlist.filter(itemId => itemId !== parseInt(id));
  localStorage.setItem('abharana_wishlist', JSON.stringify(wishlist));
  showToast('Item removed from wishlist', 'warning');
  renderWishlistDrawer();
  updateBadgeCounts();
  // If on wishlist.html page, trigger refresh
  if (typeof renderWishlistPage === 'function') renderWishlistPage();
};

window.moveWishlistToCart = function(id) {
  const products = getAllProducts();
  const p = products.find(prod => prod.id === parseInt(id));
  if (!p) return;

  let cart = JSON.parse(localStorage.getItem('abharana_cart')) || [];
  const existing = cart.find(item => item.id === p.id);
  
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: p.id,
      name: p.name,
      rental_price: p.rental_price,
      security_deposit: p.security_deposit,
      image: p.images[0],
      quantity: 1,
      rental_days: 3 // Default duration
    });
  }

  localStorage.setItem('abharana_cart', JSON.stringify(cart));

  // Remove from wishlist
  let wishlist = JSON.parse(localStorage.getItem('abharana_wishlist')) || [];
  wishlist = wishlist.filter(itemId => itemId !== parseInt(id));
  localStorage.setItem('abharana_wishlist', JSON.stringify(wishlist));

  showToast('Moved item to Cart!', 'success');
  renderWishlistDrawer();
  renderCartDrawer();
  updateBadgeCounts();
  if (typeof renderWishlistPage === 'function') renderWishlistPage();
};
