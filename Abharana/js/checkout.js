/* ==========================================================================
   Abharana by Lakshmi - Checkout Flow & Order Booking Simulation (checkout.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  renderCheckoutSummary();

  // Handle Event Dates Input Restrictions
  const eventDateInput = document.getElementById('event-date');
  const returnDateInput = document.getElementById('return-date');
  if (eventDateInput && returnDateInput) {
    // Prevent selecting past dates
    const today = new Date().toISOString().split('T')[0];
    eventDateInput.min = today;
    
    eventDateInput.addEventListener('change', () => {
      // Auto-set return date to minimum 3 days later
      const eventDate = new Date(eventDateInput.value);
      if (!isNaN(eventDate.getTime())) {
        eventDate.setDate(eventDate.getDate() + 3);
        returnDateInput.min = eventDate.toISOString().split('T')[0];
        returnDateInput.value = eventDate.toISOString().split('T')[0];
      }
    });
  }

  // Pre-fill fields if customer is logged in
  const currentUser = JSON.parse(localStorage.getItem('abharana_current_user')) || null;
  if (currentUser) {
    const nameInput = document.getElementById('cust-name');
    const emailInput = document.getElementById('cust-email');
    const phoneInput = document.getElementById('cust-phone');
    if (nameInput) nameInput.value = currentUser.name;
    if (emailInput) emailInput.value = currentUser.email;
    if (phoneInput) phoneInput.value = currentUser.phone;
  }

  // Checkout Form Submission
  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      processCheckoutOrder();
    });
  }
});

// Render Sidebar Order Summary inside Checkout View
function renderCheckoutSummary() {
  const container = document.getElementById('checkout-summary-items');
  if (!container) return;

  const cart = JSON.parse(localStorage.getItem('abharana_cart')) || [];
  if (cart.length === 0) {
    container.innerHTML = `<p style="opacity: 0.6; text-align: center;">No items to display.</p>`;
    return;
  }

  let rentalSubtotal = 0;
  let depositSubtotal = 0;

  container.innerHTML = cart.map(item => {
    const itemTotal = item.rental_price * item.rental_days * item.quantity;
    rentalSubtotal += itemTotal;
    depositSubtotal += item.security_deposit * item.quantity;

    return `
      <div style="display: flex; justify-content: space-between; align-items: center; padding-bottom: 0.8rem; margin-bottom: 0.8rem; border-bottom: 1px solid rgba(0,0,0,0.05);">
        <div style="max-width: 70%;">
          <h5 style="font-family: var(--font-body); font-size: 0.85rem; font-weight: 600;">${item.name}</h5>
          <span style="font-size: 0.75rem; opacity: 0.6; display: block;">${item.rental_days} Days x Qty ${item.quantity}</span>
        </div>
        <div style="font-size: 0.9rem; font-weight: 700;">${formatCurrency(itemTotal)}</div>
      </div>
    `;
  }).join('');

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

  // Render summaries
  const sumRent = document.getElementById('checkout-rental-subtotal');
  const sumDeposit = document.getElementById('checkout-deposit-subtotal');
  const sumDiscountRow = document.getElementById('checkout-discount-row');
  const sumDiscountVal = document.getElementById('checkout-discount-val');
  const sumTotal = document.getElementById('checkout-total-payable');

  if (sumRent) sumRent.textContent = formatCurrency(rentalSubtotal);
  if (sumDeposit) sumDeposit.textContent = formatCurrency(depositSubtotal);

  if (sumDiscountRow && sumDiscountVal) {
    if (discount > 0) {
      sumDiscountRow.style.display = 'flex';
      sumDiscountVal.textContent = `-${formatCurrency(discount)}`;
    } else {
      sumDiscountRow.style.display = 'none';
    }
  }

  if (sumTotal) sumTotal.textContent = formatCurrency(totalPayable);
}

// Form Validation and Order Submission
function processCheckoutOrder() {
  const cart = JSON.parse(localStorage.getItem('abharana_cart')) || [];
  if (cart.length === 0) {
    showToast('Your cart is empty. Cannot place an order.', 'danger');
    return;
  }

  // Gather Fields
  const name = document.getElementById('cust-name').value.trim();
  const email = document.getElementById('cust-email').value.trim();
  const phone = document.getElementById('cust-phone').value.trim();
  const address = document.getElementById('cust-address').value.trim();
  const city = document.getElementById('cust-city').value.trim();
  const pin = document.getElementById('cust-pin').value.trim();
  const eventDateStr = document.getElementById('event-date').value;
  const returnDateStr = document.getElementById('return-date').value;

  if (!name || !email || !phone || !address || !city || !pin || !eventDateStr || !returnDateStr) {
    showToast('Please fill in all required customer details.', 'danger');
    return;
  }

  // Check Dates Math
  const eventDate = new Date(eventDateStr);
  const returnDate = new Date(returnDateStr);
  const diffTime = Math.abs(returnDate - eventDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (returnDate <= eventDate) {
    showToast('Return date must be after the Event date.', 'danger');
    return;
  }

  if (diffDays < 3) {
    showToast('Minimum rental booking period is 3 days.', 'danger');
    return;
  }

  // Determine delivery option and payment method
  const deliveryOption = document.querySelector('input[name="delivery-option"]:checked')?.value || 'Home Delivery';
  const paymentMethod = document.querySelector('input[name="payment-method"]:checked')?.value || 'UPI';

  // Math totals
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
  const uniqueOrderCode = `ABH-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  // Form Order Object
  const newOrder = {
    id: uniqueOrderCode,
    customer_name: name,
    customer_email: email,
    customer_phone: phone,
    items: cart,
    subtotal: rentalSubtotal,
    security_deposit_total: depositSubtotal,
    discount: discount,
    coupon_code: appliedCoupon ? appliedCoupon.code : "",
    total_payable: totalPayable,
    event_date: eventDateStr,
    return_date: returnDateStr,
    delivery_option: deliveryOption,
    payment_method: paymentMethod,
    status: 'Pending',
    order_date: new Date().toISOString(),
    shipping_address: `${address}, ${city} - ${pin}`
  };

  // Save to database simulated lists
  saveOrder(newOrder);

  // Cache order details for success screen
  localStorage.setItem('abharana_last_order', JSON.stringify(newOrder));

  // Flush Cart
  localStorage.removeItem('abharana_cart');
  localStorage.removeItem('abharana_applied_coupon');
  updateBadgeCounts();

  showToast('Booking submitted successfully! Redirecting to confirmation page...', 'success');

  setTimeout(() => {
    window.location.href = '/success.html';
  }, 1500);
}
