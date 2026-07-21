/* ==========================================================================
   Abharana by Lakshmi - Shopping Cart Page & Math Operations (cart.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  renderCartPage();

  // Coupon Submission Handler
  const couponForm = document.getElementById('coupon-form');
  if (couponForm) {
    couponForm.addEventListener('submit', (e) => {
      e.preventDefault();
      applyCouponCode();
    });
  }
});

// Render Cart Page Items
function renderCartPage() {
  const container = document.getElementById('cart-items-tbody');
  const cartSummary = document.getElementById('cart-summary-card');
  if (!container) return;

  const cart = JSON.parse(localStorage.getItem('abharana_cart')) || [];

  if (cart.length === 0) {
    container.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; padding: 4rem 0; opacity: 0.5;">
          <i class="fas fa-shopping-bag" style="font-size: 4rem; color: var(--primary-maroon-light); margin-bottom: 1.5rem;"></i>
          <h3 style="font-family: var(--font-heading); font-size: 1.5rem; margin-bottom: 0.5rem;">Your cart is empty</h3>
          <p style="margin-bottom: 1.5rem;">Choose from our elite collection to rent for your special occasion.</p>
          <button class="btn btn-gold" onclick="window.location.href='/shop.html'">Go to Shop</button>
        </td>
      </tr>
    `;
    if (cartSummary) cartSummary.style.display = 'none';
    return;
  }

  if (cartSummary) cartSummary.style.display = 'block';

  container.innerHTML = cart.map(item => {
    const itemTotal = item.rental_price * item.rental_days * item.quantity;
    return `
      <tr data-id="${item.id}">
        <td data-label="Product">
          <div class="cart-product-detail" style="display: flex; align-items: center; gap: 1rem;">
            <img src="${item.image}" style="width: 70px; height: 70px; object-fit: cover; border-radius: var(--border-radius-sm); border: 1px solid rgba(214,175,55,0.2);" alt="${item.name}">
            <div style="text-align: left;">
              <h4 style="font-family: var(--font-heading); font-size: 1rem; color: var(--primary-maroon-dark);">${item.name}</h4>
              <span style="font-size: 0.75rem; opacity: 0.6; display: block;">SKU: ABH-PLK-${item.id}0${item.id}</span>
            </div>
          </div>
        </td>
        <td data-label="Rental (3 Days)" style="font-weight: 500;">
          ${formatCurrency(item.rental_price)}
        </td>
        <td data-label="Security Deposit" style="opacity: 0.85;">
          ${formatCurrency(item.security_deposit)}
        </td>
        <td data-label="Duration (Days)">
          <div class="qty-selector" style="display: flex; align-items: center; gap: 5px; justify-content: center;">
            <input type="number" min="3" max="30" value="${item.rental_days}" style="width: 60px; padding: 5px; text-align: center; border: 1px solid rgba(0,0,0,0.1); border-radius: var(--border-radius-sm);" onchange="updateCartItemDuration(${item.id}, this.value)">
            <span style="font-size: 0.75rem; opacity: 0.6;">Days</span>
          </div>
        </td>
        <td data-label="Quantity">
          <div class="qty-selector" style="display: flex; align-items: center; gap: 5px; justify-content: center;">
            <button onclick="changeCartQty(${item.id}, -1)" style="padding: 2px 8px; border: 1px solid rgba(0,0,0,0.1); background: #fff; cursor: pointer;">-</button>
            <span style="min-width: 25px; display: inline-block; font-weight: 600;">${item.quantity}</span>
            <button onclick="changeCartQty(${item.id}, 1)" style="padding: 2px 8px; border: 1px solid rgba(0,0,0,0.1); background: #fff; cursor: pointer;">+</button>
          </div>
        </td>
        <td data-label="Subtotal" style="font-weight: 700; color: var(--primary-maroon-dark);">
          ${formatCurrency(itemTotal)}
        </td>
        <td data-label="Actions">
          <button class="drawer-item-remove" onclick="removeGlobalCart(${item.id})" style="font-size: 1rem;"><i class="fas fa-trash-alt"></i></button>
        </td>
      </tr>
    `;
  }).join('');

  calculateTotals();
}

// Update Cart Quantity triggers
window.changeCartQty = function(id, delta) {
  let cart = JSON.parse(localStorage.getItem('abharana_cart')) || [];
  const item = cart.find(item => item.id === parseInt(id));
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    cart = cart.filter(item => item.id !== parseInt(id));
    showToast('Product removed from cart', 'warning');
  } else {
    showToast('Cart updated', 'success');
  }

  localStorage.setItem('abharana_cart', JSON.stringify(cart));
  updateBadgeCounts();
  renderCartPage();
};

// Update Cart Duration triggers
window.updateCartItemDuration = function(id, days) {
  const parsedDays = parseInt(days);
  if (isNaN(parsedDays) || parsedDays < 3) {
    showToast('Minimum rental duration is 3 days', 'warning');
    renderCartPage();
    return;
  }

  const cart = JSON.parse(localStorage.getItem('abharana_cart')) || [];
  const item = cart.find(item => item.id === parseInt(id));
  if (item) {
    item.rental_days = parsedDays;
    localStorage.setItem('abharana_cart', JSON.stringify(cart));
    showToast(`Duration updated to ${parsedDays} days`, 'success');
  }

  renderCartPage();
};

// Calculate entire Cart totals
function calculateTotals() {
  const cart = JSON.parse(localStorage.getItem('abharana_cart')) || [];
  let rentalSubtotal = 0;
  let depositSubtotal = 0;

  cart.forEach(item => {
    rentalSubtotal += item.rental_price * item.rental_days * item.quantity;
    depositSubtotal += item.security_deposit * item.quantity;
  });

  const appliedCoupon = JSON.parse(localStorage.getItem('abharana_applied_coupon')) || null;
  let discount = 0;

  if (appliedCoupon) {
    if (appliedCoupon.type === 'percentage') {
      discount = (rentalSubtotal * appliedCoupon.discount_value) / 100;
    } else if (appliedCoupon.type === 'flat') {
      discount = appliedCoupon.discount_value;
    }
  }

  const totalPayable = rentalSubtotal + depositSubtotal - discount;

  // Render values to Summary DOM
  const rentSubTotalEl = document.getElementById('summary-rental-subtotal');
  const depositSubTotalEl = document.getElementById('summary-deposit-subtotal');
  const discountRowEl = document.getElementById('summary-discount-row');
  const discountValEl = document.getElementById('summary-discount-val');
  const totalPayableEl = document.getElementById('summary-total-payable');

  if (rentSubTotalEl) rentSubTotalEl.textContent = formatCurrency(rentalSubtotal);
  if (depositSubTotalEl) depositSubTotalEl.textContent = formatCurrency(depositSubtotal);

  if (discountRowEl && discountValEl) {
    if (discount > 0) {
      discountRowEl.style.display = 'flex';
      discountValEl.textContent = `-${formatCurrency(discount)}`;
      // Show code in coupon box
      const couponInput = document.getElementById('coupon-code-input');
      if (couponInput && appliedCoupon) couponInput.value = appliedCoupon.code;
    } else {
      discountRowEl.style.display = 'none';
    }
  }

  if (totalPayableEl) totalPayableEl.textContent = formatCurrency(totalPayable);
}

// Apply Coupon validation code
function applyCouponCode() {
  const couponInput = document.getElementById('coupon-code-input');
  if (!couponInput) return;

  const code = couponInput.value.toUpperCase().trim();
  if (!code) {
    showToast('Please enter a coupon code', 'warning');
    return;
  }

  const coupons = JSON.parse(localStorage.getItem('abharana_coupons')) || defaultCoupons;
  const coupon = coupons.find(c => c.code === code && c.active);

  if (!coupon) {
    showToast('Invalid or expired coupon code', 'danger');
    localStorage.removeItem('abharana_applied_coupon');
    calculateTotals();
    return;
  }

  localStorage.setItem('abharana_applied_coupon', JSON.stringify(coupon));
  showToast(`Coupon ${code} applied successfully!`, 'success');
  calculateTotals();
}
