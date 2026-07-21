/* ==========================================================================
   Abharana by Lakshmi - Dashboard Operations & CRUD Engines (dashboard.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Determine if Customer or Admin view is active
  const isUserDashboard = document.getElementById('user-dashboard-view');
  const isAdminDashboard = document.getElementById('admin-dashboard-view');

  if (isUserDashboard) {
    initUserDashboard();
  }

  if (isAdminDashboard) {
    initAdminDashboard();
  }
});

// ==========================================================================
// 1. CUSTOMER DASHBOARD CONTROLLER
// ==========================================================================
function initUserDashboard() {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    showToast('Unauthorized access. Please login first.', 'danger');
    setTimeout(() => window.location.href = '/index.html', 1000);
    return;
  }

  // Set Profile labels
  const userGreetingName = document.getElementById('user-greeting-name');
  if (userGreetingName) userGreetingName.textContent = currentUser.name;

  // Render User Subsections
  renderUserOrdersTab(currentUser);
  renderUserProfileTab(currentUser);
  renderUserWishlistTab();
}

// Render current customer's order rows
function renderUserOrdersTab(user) {
  const container = document.getElementById('user-orders-tbody');
  if (!container) return;

  const orders = getOrders().filter(o => o.customer_phone === user.phone || o.customer_email === user.email);

  if (orders.length === 0) {
    container.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; padding: 3rem 0; opacity: 0.5;">
          You haven't placed any jewellery rental orders yet.
        </td>
      </tr>
    `;
    return;
  }

  container.innerHTML = orders.map(o => `
    <tr>
      <td><strong>#${o.id}</strong></td>
      <td>${new Date(o.order_date).toLocaleDateString('en-IN')}</td>
      <td>${o.items.map(item => item.name).join(', ')}</td>
      <td>${o.event_date} to ${o.return_date}</td>
      <td>${formatCurrency(o.total_payable)}</td>
      <td>
        <span class="badge ${o.status === 'Confirmed' || o.status === 'Delivered' ? 'badge-success' : 'badge-danger'}" style="background-color: rgba(74,30,30,0.1); color: var(--primary-maroon-dark);">
          ${o.status}
        </span>
      </td>
    </tr>
  `).join('');
}

// Pre-fill and submit profile edits
function renderUserProfileTab(user) {
  const form = document.getElementById('user-profile-form');
  if (!form) return;

  document.getElementById('prof-name').value = user.name;
  document.getElementById('prof-email').value = user.email;
  document.getElementById('prof-phone').value = user.phone;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const updatedUser = {
      ...user,
      name: document.getElementById('prof-name').value.trim(),
      email: document.getElementById('prof-email').value.trim()
    };

    localStorage.setItem('abharana_current_user', JSON.stringify(updatedUser));
    
    // Update list in users list
    const users = JSON.parse(localStorage.getItem('abharana_users')) || [];
    const index = users.findIndex(u => u.phone === user.phone);
    if (index !== -1) {
      users[index] = updatedUser;
      localStorage.setItem('abharana_users', JSON.stringify(users));
    }

    showToast('Royal Profile updated successfully!', 'success');
    updateAuthHeaderUI();
    const userGreetingName = document.getElementById('user-greeting-name');
    if (userGreetingName) userGreetingName.textContent = updatedUser.name;
  });
}

// Render User's Saved Wishlist inside Dashboard tab
function renderUserWishlistTab() {
  const container = document.getElementById('user-wishlist-grid');
  if (!container) return;

  const wishlist = JSON.parse(localStorage.getItem('abharana_wishlist')) || [];
  if (wishlist.length === 0) {
    container.innerHTML = `<p style="opacity: 0.5; text-align: center; grid-column: 1/-1;">Your saved list is empty.</p>`;
    return;
  }

  const products = getAllProducts();
  container.innerHTML = wishlist.map(id => {
    const p = products.find(prod => prod.id === parseInt(id));
    if (!p) return '';
    return `
      <div class="jewellery-card" style="max-width: 280px; font-size: 0.85rem;">
        <div class="card-img-container" style="padding-bottom: 90%;">
          <img src="${p.images[0]}" class="card-img">
        </div>
        <div class="card-body" style="padding: 1rem;">
          <h4 style="font-family: var(--font-heading); margin-bottom: 5px;">${p.name}</h4>
          <div style="font-weight: 700; color: var(--primary-maroon-dark); margin-bottom: 8px;">${formatCurrency(p.rental_price)}/day</div>
          <button class="btn btn-gold" onclick="moveWishlistToCart(${p.id}); setTimeout(renderUserWishlistTab, 500);" style="padding: 0.4rem; font-size: 0.65rem; width: 100%;">Rent Now</button>
        </div>
      </div>
    `;
  }).join('');
}


// ==========================================================================
// 2. ADMIN DASHBOARD CONTROLLER
// ==========================================================================
function initAdminDashboard() {
  const currentUser = getCurrentUser();
  if (!currentUser || currentUser.role !== 'admin') {
    showToast('Access denied. Admin privileges required.', 'danger');
    setTimeout(() => window.location.href = '/index.html', 1000);
    return;
  }

  // Load Admin Stats Counters
  updateAdminStats();

  // Load Specific Pages Logic dynamically based on active filename
  const pagePath = window.location.pathname;

  if (pagePath.includes('inventory.html')) {
    renderAdminInventory();
    setupInventoryForm();
  } else if (pagePath.includes('orders.html')) {
    renderAdminOrders('all');
  } else if (pagePath.includes('customers.html')) {
    renderAdminCustomers();
  } else if (pagePath.includes('reviews.html')) {
    renderAdminReviews();
  } else if (pagePath.includes('coupons.html')) {
    renderAdminCoupons();
    setupCouponsForm();
  } else if (pagePath.includes('banners.html')) {
    setupBannerManagement();
  } else if (pagePath.includes('reports.html')) {
    renderAdminReports();
  }
}

// Calculate statistical cards
function updateAdminStats() {
  const orders = getOrders();
  const products = getAllProducts();
  const users = JSON.parse(localStorage.getItem('abharana_users')) || [];

  // Revenue = sum of Confirmed or Delivered orders
  const revenue = orders
    .filter(o => o.status === 'Confirmed' || o.status === 'Delivered')
    .reduce((sum, o) => sum + (o.subtotal - o.discount), 0);

  const revenueEl = document.getElementById('stat-revenue');
  const ordersEl = document.getElementById('stat-orders');
  const customersEl = document.getElementById('stat-customers');
  const itemsEl = document.getElementById('stat-items');

  if (revenueEl) revenueEl.textContent = formatCurrency(revenue);
  if (ordersEl) ordersEl.textContent = orders.length;
  if (customersEl) customersEl.textContent = users.filter(u => u.role === 'customer').length + 1; // Add Guest buffer
  if (itemsEl) itemsEl.textContent = products.reduce((sum, p) => sum + p.quantity, 0);
}

// --- ADMIN INVENTORY CRUD PAGE ---
function renderAdminInventory() {
  const container = document.getElementById('admin-inventory-tbody');
  if (!container) return;

  const products = getAllProducts();
  container.innerHTML = products.map(p => `
    <tr id="inv-row-${p.id}">
      <td><img src="${p.images[0]}" class="table-img" alt="${p.name}"></td>
      <td><strong>${p.sku}</strong></td>
      <td>${p.name}</td>
      <td>${p.category}</td>
      <td>${formatCurrency(p.rental_price)}</td>
      <td>${formatCurrency(p.security_deposit)}</td>
      <td>${p.quantity} Units</td>
      <td>
        <span class="badge ${p.availability ? 'badge-success' : 'badge-danger'}">
          ${p.availability ? 'Available' : 'Rented'}
        </span>
      </td>
      <td>
        <div style="display: flex; gap: 8px;">
          <button class="nav-icon-btn" onclick="openEditProductModal(${p.id})" style="color: var(--primary-gold-dark);"><i class="fas fa-edit"></i></button>
          <button class="nav-icon-btn" onclick="triggerDeleteProduct(${p.id})" style="color: var(--color-danger);"><i class="fas fa-trash-alt"></i></button>
        </div>
      </td>
    </tr>
  `).join('');
}

// Add / Edit Modal listeners
function setupInventoryForm() {
  const addModal = document.getElementById('add-product-modal');
  const form = document.getElementById('inventory-form');
  if (!form || !addModal) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const id = document.getElementById('prod-id').value;
    const name = document.getElementById('prod-name').value.trim();
    const category = document.getElementById('prod-cat').value;
    const subcategory = document.getElementById('prod-subcat').value;
    const rental_price = parseInt(document.getElementById('prod-price').value);
    const security_deposit = parseInt(document.getElementById('prod-deposit').value);
    const quantity = parseInt(document.getElementById('prod-qty').value);
    const color = document.getElementById('prod-color').value.trim();
    const occasion = document.getElementById('prod-occasion').value;
    const style = document.getElementById('prod-style').value.trim();
    const collection = document.getElementById('prod-collection').value.trim();
    const description = document.getElementById('prod-desc').value.trim();
    const avail = document.getElementById('prod-avail').checked;
    const featured = document.getElementById('prod-feat').checked;
    const trending = document.getElementById('prod-trend').checked;

    // Hardcode image placeholders for new items
    const images = id ? getProductById(id).images : ['/assets/images/polki_bridal_set.jpg'];

    const data = {
      name, category, sub_category: subcategory, rental_price, security_deposit,
      quantity, color, occasion, style, collection, description, availability: avail,
      featured, trending, images
    };

    if (id) {
      data.id = parseInt(id);
      saveProduct(data);
      showToast('Product updated successfully', 'success');
    } else {
      saveProduct(data);
      showToast('New Product added to Luxury Inventory', 'success');
    }

    addModal.classList.remove('active');
    form.reset();
    renderAdminInventory();
    updateAdminStats();
  });
}

// Launch Modal configured for Editing
window.openEditProductModal = function(id) {
  const p = getProductById(id);
  if (!p) return;

  const addModal = document.getElementById('add-product-modal');
  const form = document.getElementById('inventory-form');
  const title = document.getElementById('modal-form-title');

  if (!addModal || !form || !title) return;

  title.textContent = "Edit Premium Jewellery";
  document.getElementById('prod-id').value = p.id;
  document.getElementById('prod-name').value = p.name;
  document.getElementById('prod-cat').value = p.category;
  document.getElementById('prod-subcat').value = p.sub_category || '';
  document.getElementById('prod-price').value = p.rental_price;
  document.getElementById('prod-deposit').value = p.security_deposit;
  document.getElementById('prod-qty').value = p.quantity;
  document.getElementById('prod-color').value = p.color || '';
  document.getElementById('prod-occasion').value = p.occasion || '';
  document.getElementById('prod-style').value = p.style || '';
  document.getElementById('prod-collection').value = p.collection || '';
  document.getElementById('prod-desc').value = p.description;
  document.getElementById('prod-avail').checked = p.availability;
  document.getElementById('prod-feat').checked = p.featured || false;
  document.getElementById('prod-trend').checked = p.trending || false;

  addModal.classList.add('active');
};

// Delete Product
window.triggerDeleteProduct = function(id) {
  if (confirm('Are you sure you want to remove this exquisite piece from the catalog? This cannot be undone.')) {
    deleteProduct(id);
    showToast('Jewellery deleted successfully', 'warning');
    renderAdminInventory();
    updateAdminStats();
  }
};


// --- ADMIN ORDERS PAGE ---
window.changeAdminOrderTab = function(status, element) {
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  if (element) element.classList.add('active');
  renderAdminOrders(status);
};

function renderAdminOrders(statusFilter) {
  const container = document.getElementById('admin-orders-tbody');
  if (!container) return;

  let orders = getOrders();
  if (statusFilter !== 'all') {
    orders = orders.filter(o => o.status.toLowerCase() === statusFilter.toLowerCase());
  }

  if (orders.length === 0) {
    container.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 3rem 0; opacity: 0.5;">
          No bookings match this filter.
        </td>
      </tr>
    `;
    return;
  }

  container.innerHTML = orders.map(o => `
    <tr>
      <td><strong>#${o.id}</strong></td>
      <td>${o.customer_name}<br><span style="font-size: 0.75rem; opacity: 0.6;">${o.customer_phone}</span></td>
      <td>${o.items.map(item => item.name).join(', ')}</td>
      <td>${o.event_date} to ${o.return_date}</td>
      <td>${formatCurrency(o.total_payable)}</td>
      <td>
        <span class="badge ${o.status === 'Confirmed' || o.status === 'Delivered' ? 'badge-success' : 'badge-danger'}" style="background-color: rgba(74,30,30,0.1); color: var(--primary-maroon-dark);">
          ${o.status}
        </span>
      </td>
      <td>
        <div style="display: flex; gap: 5px;">
          <button class="btn btn-gold" onclick="openOrderDetailsModal('${o.id}')" style="padding: 0.4rem 0.8rem; font-size: 0.65rem;">Details</button>
          <select style="font-size: 0.7rem; padding: 2px;" onchange="changeOrderStatusFromDropdown('${o.id}', this.value)">
            <option value="Pending" ${o.status === 'Pending' ? 'selected' : ''}>Pending</option>
            <option value="Confirmed" ${o.status === 'Confirmed' ? 'selected' : ''}>Confirm</option>
            <option value="Delivered" ${o.status === 'Delivered' ? 'selected' : ''}>Deliver</option>
            <option value="Returned" ${o.status === 'Returned' ? 'selected' : ''}>Returned</option>
            <option value="Cancelled" ${o.status === 'Cancelled' ? 'selected' : ''}>Cancel</option>
          </select>
        </div>
      </td>
    </tr>
  `).join('');
}

window.changeOrderStatusFromDropdown = function(orderId, status) {
  updateOrderStatus(orderId, status);
  showToast(`Order #${orderId} status changed to ${status}`, 'success');
  renderAdminOrders('all');
  updateAdminStats();
};

// Admin order detail views modal
window.openOrderDetailsModal = function(orderId) {
  const orders = getOrders();
  const o = orders.find(ord => ord.id === orderId);
  if (!o) return;

  const modal = document.getElementById('order-details-modal');
  const content = document.getElementById('order-details-modal-content');
  if (!modal || !content) return;

  content.innerHTML = `
    <div style="margin-bottom: 1.5rem;">
      <h3 style="font-family: var(--font-heading); color: var(--primary-maroon-dark); font-size: 1.4rem; margin-bottom: 5px;">Order Details #${o.id}</h3>
      <div style="opacity: 0.6; font-size: 0.8rem;">Placed on: ${new Date(o.order_date).toLocaleString('en-IN')}</div>
    </div>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
      <div>
        <h4 style="font-size: 0.95rem; margin-bottom: 8px; border-bottom: 1px solid rgba(0,0,0,0.05); padding-bottom: 3px;">Customer Information</h4>
        <p><strong>Name:</strong> ${o.customer_name}</p>
        <p><strong>Email:</strong> ${o.customer_email}</p>
        <p><strong>Phone:</strong> ${o.customer_phone}</p>
        <p><strong>Shipping:</strong> ${o.shipping_address}</p>
      </div>
      <div>
        <h4 style="font-size: 0.95rem; margin-bottom: 8px; border-bottom: 1px solid rgba(0,0,0,0.05); padding-bottom: 3px;">Rental Period</h4>
        <p><strong>Event Date:</strong> ${o.event_date}</p>
        <p><strong>Return Date:</strong> ${o.return_date}</p>
        <p><strong>Delivery Method:</strong> ${o.delivery_option || 'Standard'}</p>
        <p><strong>Payment Method:</strong> ${o.payment_method}</p>
      </div>
    </div>
    <div style="margin-bottom: 1.5rem;">
      <h4 style="font-size: 0.95rem; margin-bottom: 10px; border-bottom: 1px solid rgba(0,0,0,0.05); padding-bottom: 3px;">Items Booked</h4>
      ${o.items.map(item => `
        <div style="display: flex; justify-content: space-between; padding: 5px 0;">
          <span>${item.name} (${item.rental_days} Days x ${item.quantity})</span>
          <strong>${formatCurrency(item.rental_price * item.rental_days * item.quantity)}</strong>
        </div>
      `).join('')}
    </div>
    <div style="border-top: 1.5px solid var(--primary-gold); padding-top: 1rem; text-align: right;">
      <p style="font-size: 0.85rem; opacity: 0.7;">Refundable Security Deposit: ${formatCurrency(o.security_deposit_total)}</p>
      ${o.discount > 0 ? `<p style="font-size: 0.85rem; color: var(--color-success);">Coupon Code Discount: -${formatCurrency(o.discount)}</p>` : ''}
      <h3 style="font-size: 1.3rem; color: var(--primary-maroon-dark); margin-top: 5px;">Total Payable: ${formatCurrency(o.total_payable)}</h3>
    </div>
  `;

  modal.classList.add('active');
};


// --- ADMIN CUSTOMERS MANAGER ---
function renderAdminCustomers() {
  const container = document.getElementById('admin-customers-tbody');
  if (!container) return;

  const orders = getOrders();
  const usersList = JSON.parse(localStorage.getItem('abharana_users')) || [];

  // Group stats by client phone
  const clientSummary = {};

  orders.forEach(o => {
    if (!clientSummary[o.customer_phone]) {
      clientSummary[o.customer_phone] = {
        name: o.customer_name,
        email: o.customer_email,
        phone: o.customer_phone,
        order_count: 0,
        total_spent: 0
      };
    }
    clientSummary[o.customer_phone].order_count += 1;
    // Calculate spent excluding security deposit (since deposit is refunded)
    clientSummary[o.customer_phone].total_spent += (o.subtotal - o.discount);
  });

  // Ensure users list accounts also
  usersList.forEach(u => {
    if (u.role === 'customer' && !clientSummary[u.phone]) {
      clientSummary[u.phone] = {
        name: u.name,
        email: u.email,
        phone: u.phone,
        order_count: 0,
        total_spent: 0
      };
    }
  });

  const clients = Object.values(clientSummary);

  container.innerHTML = clients.map((c, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><strong>${c.name}</strong></td>
      <td>${c.phone}</td>
      <td>${c.email}</td>
      <td>${c.order_count} Orders</td>
      <td>${formatCurrency(c.total_spent)}</td>
      <td>
        <span class="badge badge-success">Active</span>
      </td>
    </tr>
  `).join('');
}


// --- ADMIN REVIEWS MODERATOR ---
function renderAdminReviews() {
  const container = document.getElementById('admin-reviews-tbody');
  if (!container) return;

  const reviews = JSON.parse(localStorage.getItem('abharana_testimonials')) || fallbackTestimonials;

  container.innerHTML = reviews.map(r => `
    <tr id="review-row-${r.id}">
      <td><strong>${r.name}</strong></td>
      <td>
        ${'<i class="fas fa-star" style="color:var(--primary-gold);"></i>'.repeat(r.rating)}
        ${'<i class="far fa-star" style="color:var(--primary-gold);"></i>'.repeat(5 - r.rating)}
      </td>
      <td style="max-width: 300px; white-space: normal;">"${r.comment}"</td>
      <td>
        <span class="badge ${r.approved ? 'badge-success' : 'badge-danger'}">
          ${r.approved ? 'Approved' : 'Pending'}
        </span>
      </td>
      <td>
        <div style="display: flex; gap: 5px;">
          ${!r.approved ? `<button class="btn btn-gold" onclick="approveReview(${r.id})" style="padding:0.3rem 0.6rem; font-size:0.6rem;">Approve</button>` : ''}
          <button class="btn btn-outline-white" style="border: 1px solid var(--color-danger); color: var(--color-danger); padding:0.3rem 0.6rem; font-size:0.6rem;" onclick="deleteReview(${r.id})">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
}

window.approveReview = function(id) {
  const reviews = JSON.parse(localStorage.getItem('abharana_testimonials')) || fallbackTestimonials;
  const item = reviews.find(r => r.id === id);
  if (item) {
    item.approved = true;
    localStorage.setItem('abharana_testimonials', JSON.stringify(reviews));
    showToast('Review approved and visible on home site!', 'success');
    renderAdminReviews();
  }
};

window.deleteReview = function(id) {
  if (confirm('Are you sure you want to delete this review?')) {
    let reviews = JSON.parse(localStorage.getItem('abharana_testimonials')) || fallbackTestimonials;
    reviews = reviews.filter(r => r.id !== id);
    localStorage.setItem('abharana_testimonials', JSON.stringify(reviews));
    showToast('Review removed', 'warning');
    renderAdminReviews();
  }
};


// --- ADMIN COUPONS PAGE ---
function renderAdminCoupons() {
  const container = document.getElementById('admin-coupons-tbody');
  if (!container) return;

  const coupons = JSON.parse(localStorage.getItem('abharana_coupons')) || defaultCoupons;

  container.innerHTML = coupons.map(c => `
    <tr>
      <td><strong>${c.code}</strong></td>
      <td style="text-transform: uppercase;">${c.type}</td>
      <td>${c.type === 'percentage' ? `${c.discount_value}%` : formatCurrency(c.discount_value)}</td>
      <td>
        <span class="badge ${c.active ? 'badge-success' : 'badge-danger'}">
          ${c.active ? 'Active' : 'Disabled'}
        </span>
      </td>
      <td>
        <button class="nav-icon-btn" onclick="deleteCoupon('${c.code}')" style="color: var(--color-danger);"><i class="fas fa-trash-alt"></i></button>
      </td>
    </tr>
  `).join('');
}

function setupCouponsForm() {
  const form = document.getElementById('coupon-form-admin');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = document.getElementById('coup-code').value.toUpperCase().trim();
    const type = document.getElementById('coup-type').value;
    const discount_value = parseInt(document.getElementById('coup-val').value);

    if (!code || isNaN(discount_value)) return;

    const coupons = JSON.parse(localStorage.getItem('abharana_coupons')) || defaultCoupons;

    if (coupons.some(c => c.code === code)) {
      showToast('Coupon code already exists', 'danger');
      return;
    }

    coupons.push({ code, type, discount_value, active: true });
    localStorage.setItem('abharana_coupons', JSON.stringify(coupons));
    showToast(`Coupon ${code} created successfully`, 'success');

    form.reset();
    renderAdminCoupons();
  });
}

window.deleteCoupon = function(code) {
  if (confirm(`Remove promo code ${code}?`)) {
    let coupons = JSON.parse(localStorage.getItem('abharana_coupons')) || defaultCoupons;
    coupons = coupons.filter(c => c.code !== code);
    localStorage.setItem('abharana_coupons', JSON.stringify(coupons));
    showToast('Coupon deleted', 'warning');
    renderAdminCoupons();
  }
};


// --- ADMIN BANNERS CONFIG OVERRIDE ---
function setupBannerManagement() {
  const form = document.getElementById('banner-manager-form');
  if (!form) return;

  // Pre-fill active configurations
  const banners = JSON.parse(localStorage.getItem('abharana_banners')) || defaultBanners;
  const hero = banners.find(b => b.key === 'hero_banner') || defaultBanners[0];

  document.getElementById('banner-title').value = hero.title;
  document.getElementById('banner-subtitle').value = hero.subtitle;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const title = document.getElementById('banner-title').value.trim();
    const subtitle = document.getElementById('banner-subtitle').value.trim();

    const bannerList = JSON.parse(localStorage.getItem('abharana_banners')) || defaultBanners;
    const index = bannerList.findIndex(b => b.key === 'hero_banner');

    if (index !== -1) {
      bannerList[index].title = title;
      bannerList[index].subtitle = subtitle;
      // Option to change image
      const imgUpload = document.getElementById('banner-img-url');
      if (imgUpload && imgUpload.value) {
        bannerList[index].image_url = imgUpload.value;
      }
    }

    localStorage.setItem('abharana_banners', JSON.stringify(bannerList));
    showToast('Homepage hero banner overrides updated!', 'success');
  });
}


// --- ADMIN ANALYTICS REPORTS DOWNLOAD MOCKS ---
function renderAdminReports() {
  const csvBtn = document.getElementById('download-csv-btn');
  const excelBtn = document.getElementById('download-excel-btn');

  if (csvBtn) {
    csvBtn.addEventListener('click', () => {
      exportMockReport('CSV');
    });
  }

  if (excelBtn) {
    excelBtn.addEventListener('click', () => {
      exportMockReport('Excel');
    });
  }
}

function exportMockReport(format) {
  const orders = getOrders();
  
  let header = "Order ID,Customer Name,Event Date,Total Value,Status\n";
  let rows = orders.map(o => `${o.id},${o.customer_name},${o.event_date},${o.total_payable},${o.status}`).join('\n');
  
  const blob = new Blob([header + rows], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.setAttribute('download', `Abharana_Sales_Report_${new Date().getFullYear()}.${format === 'CSV' ? 'csv' : 'xlsx'}`);
  a.click();
  
  showToast(`Initiated ${format} download wrapper!`, 'success');
}
