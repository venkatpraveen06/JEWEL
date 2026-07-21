/* ==========================================================================
   Abharana by Lakshmi - Shop Catalog Filtering & Sorting (shop.js)
   ========================================================================== */

let currentProducts = [];
let filteredProducts = [];
let currentPage = 1;
const itemsPerPage = 6;
let currentView = 'grid'; // grid or list

document.addEventListener('DOMContentLoaded', () => {
  // Sync DB and load lists
  currentProducts = getAllProducts();
  filteredProducts = [...currentProducts];

  // 1. Initial URL Params search checks
  const urlParams = new URLSearchParams(window.location.search);
  const searchParam = urlParams.get('search');
  const catParam = urlParams.get('category');
  const occParam = urlParams.get('occasion');

  if (searchParam) {
    const searchInput = document.getElementById('shop-search');
    if (searchInput) searchInput.value = searchParam;
  }

  if (catParam) {
    const catFilter = document.getElementById('filter-category');
    if (catFilter) catFilter.value = catParam;
  }

  if (occParam) {
    const occFilter = document.getElementById('filter-occasion');
    if (occFilter) occFilter.value = occParam;
  }

  // 2. Event Listeners for Filters/Search
  const applyFiltersBtn = document.getElementById('apply-filters');
  if (applyFiltersBtn) {
    applyFiltersBtn.addEventListener('click', () => {
      currentPage = 1;
      applyFilters();
    });
  }

  const searchInput = document.getElementById('shop-search');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      currentPage = 1;
      applyFilters();
    });
  }

  // Price range slider sync
  const priceRange = document.getElementById('price-range');
  const priceVal = document.getElementById('price-val-label');
  if (priceRange && priceVal) {
    priceRange.addEventListener('input', (e) => {
      priceVal.textContent = formatCurrency(e.target.value);
    });
  }

  // Layout View Switchers
  const gridViewBtn = document.getElementById('grid-view-btn');
  const listViewBtn = document.getElementById('list-view-btn');
  if (gridViewBtn && listViewBtn) {
    gridViewBtn.addEventListener('click', () => {
      currentView = 'grid';
      gridViewBtn.classList.add('active');
      listViewBtn.classList.remove('active');
      renderCatalog();
    });
    listViewBtn.addEventListener('click', () => {
      currentView = 'list';
      listViewBtn.classList.add('active');
      gridViewBtn.classList.remove('active');
      renderCatalog();
    });
  }

  // Apply filters initially
  applyFilters();
});

// Primary Filter Application Logic
function applyFilters() {
  let list = [...currentProducts];

  // 1. Keyword search
  const searchInput = document.getElementById('shop-search');
  if (searchInput) {
    const term = searchInput.value.toLowerCase().trim();
    if (term) {
      list = list.filter(p => 
        p.name.toLowerCase().includes(term) || 
        p.description.toLowerCase().includes(term) || 
        p.sku.toLowerCase().includes(term) ||
        p.style.toLowerCase().includes(term)
      );
    }
  }

  // 2. Dropdown Category
  const catSelect = document.getElementById('filter-category');
  if (catSelect) {
    const cat = catSelect.value;
    if (cat) {
      list = list.filter(p => p.category === cat);
    }
  }

  // 3. Dropdown Occasion
  const occSelect = document.getElementById('filter-occasion');
  if (occSelect) {
    const occ = occSelect.value;
    if (occ) {
      list = list.filter(p => p.occasion === occ);
    }
  }

  // 4. Dropdown Color
  const colorSelect = document.getElementById('filter-color');
  if (colorSelect) {
    const col = colorSelect.value;
    if (col) {
      list = list.filter(p => p.color === col);
    }
  }

  // 5. Price Slider (Rental Cost limit)
  const priceRange = document.getElementById('price-range');
  if (priceRange) {
    const maxPrice = parseInt(priceRange.value);
    list = list.filter(p => p.rental_price <= maxPrice);
  }

  // 6. Availability Checkbox
  const availCheck = document.getElementById('filter-avail');
  if (availCheck && availCheck.checked) {
    list = list.filter(p => p.availability === true);
  }

  // 7. Apply Sorting
  const sortSelect = document.getElementById('shop-sort');
  if (sortSelect) {
    const sortVal = sortSelect.value;
    if (sortVal === 'price-low') {
      list.sort((a, b) => a.rental_price - b.rental_price);
    } else if (sortVal === 'price-high') {
      list.sort((a, b) => b.rental_price - a.rental_price);
    } else if (sortVal === 'trending') {
      list.sort((a, b) => (b.trending === true ? 1 : 0) - (a.trending === true ? 1 : 0));
    }
  }

  filteredProducts = list;
  renderCatalog();
}

// Render dynamic catalog items onto Grid / List Layout
function renderCatalog() {
  const container = document.getElementById('shop-products-grid');
  if (!container) return;

  if (filteredProducts.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 5rem 0;">
        <i class="fas fa-search" style="font-size: 4rem; color: var(--primary-gold); margin-bottom: 1.5rem; opacity: 0.5;"></i>
        <h3 style="font-family: var(--font-heading); font-size: 1.5rem; margin-bottom: 0.5rem;">No Jewellery Matches</h3>
        <p style="opacity: 0.7;">Try clearing filters or search terms for another combination.</p>
      </div>
    `;
    renderPagination(0);
    return;
  }

  // Math indices
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const pagedList = filteredProducts.slice(startIndex, endIndex);

  // Set grid list container classes
  if (currentView === 'list') {
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.gap = '1.5rem';
  } else {
    container.style.display = 'grid';
    container.style.gridTemplateColumns = 'repeat(auto-fill, minmax(300px, 1fr))';
    container.style.gap = '2rem';
  }

  container.innerHTML = pagedList.map(p => {
    // Check if in wishlist
    const wishlist = JSON.parse(localStorage.getItem('abharana_wishlist')) || [];
    const isWishlisted = wishlist.includes(p.id);
    const heartIcon = isWishlisted ? 'fas fa-heart text-gold' : 'far fa-heart';

    if (currentView === 'list') {
      return `
        <div class="jewellery-card flex-row" style="flex-direction: row; height: auto;">
          <div class="card-img-container" style="width: 250px; padding-bottom: 0; height: 250px; flex-shrink: 0;">
            <img src="${p.images[0]}" class="card-img" alt="${p.name}">
          </div>
          <div class="card-body" style="padding: 1.8rem;">
            <span class="card-category">${p.category}</span>
            <h3 class="card-title" onclick="window.location.href='/product.html?id=${p.id}'" style="cursor: pointer;">${p.name}</h3>
            <p style="font-size: 0.85rem; opacity: 0.75; margin-bottom: 1rem;">${p.description.slice(0, 120)}...</p>
            <div class="card-prices" style="border: none; padding: 0; margin-bottom: 1rem;">
              <div class="price-item">
                <span class="price-label">Rental (3 Days)</span>
                <span class="price-val" style="color: var(--primary-maroon-dark); font-size: 1.2rem;">${formatCurrency(p.rental_price)}</span>
              </div>
              <div class="price-item" style="margin-left: 20px;">
                <span class="price-label">Refundable Deposit</span>
                <span class="price-val" style="opacity: 0.8;">${formatCurrency(p.security_deposit)}</span>
              </div>
            </div>
            <div class="card-footer" style="margin-top: auto; max-width: 400px;">
              <button class="btn btn-primary" onclick="window.location.href='/product.html?id=${p.id}'">Book Now</button>
              <button class="btn btn-outline-white" style="border: 1px solid var(--primary-gold); color: var(--primary-gold);" onclick="quickViewProduct(${p.id})">Quick View</button>
              <button class="overlay-btn" onclick="toggleWishlistItem(${p.id})"><i class="${heartIcon}"></i></button>
            </div>
          </div>
        </div>
      `;
    } else {
      return `
        <div class="jewellery-card">
          <div class="card-img-container">
            <img src="${p.images[0]}" class="card-img" alt="${p.name}">
            <div class="card-actions-overlay">
              <button class="overlay-btn" onclick="toggleWishlistItem(${p.id})"><i class="${heartIcon}"></i></button>
              <button class="overlay-btn" onclick="quickViewProduct(${p.id})"><i class="fas fa-eye"></i></button>
            </div>
          </div>
          <div class="card-body">
            <span class="card-category">${p.category}</span>
            <h3 class="card-title" onclick="window.location.href='/product.html?id=${p.id}'" style="cursor: pointer;">${p.name}</h3>
            
            <div class="card-prices">
              <div class="price-item">
                <span class="price-label">Rental (3 Days)</span>
                <span class="price-val" style="color: var(--primary-maroon-dark);">${formatCurrency(p.rental_price)}</span>
              </div>
              <div class="price-item" style="text-align: right;">
                <span class="price-label">Refundable Deposit</span>
                <span class="price-val" style="opacity: 0.7; font-size: 0.95rem;">${formatCurrency(p.security_deposit)}</span>
              </div>
            </div>
            
            <div class="card-footer">
              <button class="btn btn-primary" onclick="window.location.href='/product.html?id=${p.id}'">Book Now</button>
              <button class="btn btn-gold" onclick="addDirectToCart(${p.id})"><i class="fas fa-shopping-bag"></i></button>
            </div>
          </div>
        </div>
      `;
    }
  }).join('');

  renderPagination(filteredProducts.length);
}

// Render dynamic pagination triggers
function renderPagination(totalItems) {
  const container = document.getElementById('shop-pagination');
  if (!container) return;

  const totalPages = Math.ceil(totalItems / itemsPerPage);
  if (totalPages <= 1) {
    container.innerHTML = '';
    return;
  }

  let html = `<button class="pag-btn" onclick="changeShopPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}><i class="fas fa-chevron-left"></i></button>`;

  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="pag-btn ${currentPage === i ? 'active' : ''}" onclick="changeShopPage(${i})">${i}</button>`;
  }

  html += `<button class="pag-btn" onclick="changeShopPage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}><i class="fas fa-chevron-right"></i></button>`;

  container.innerHTML = html;
}

window.changeShopPage = function(page) {
  currentPage = page;
  renderCatalog();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// Wishlist Toggles Function
window.toggleWishlistItem = function(id) {
  let wishlist = JSON.parse(localStorage.getItem('abharana_wishlist')) || [];
  const index = wishlist.indexOf(parseInt(id));
  
  if (index !== -1) {
    wishlist.splice(index, 1);
    showToast('Removed from wishlist', 'warning');
  } else {
    wishlist.push(parseInt(id));
    showToast('Saved to Wishlist!', 'success');
  }
  
  localStorage.setItem('abharana_wishlist', JSON.stringify(wishlist));
  updateBadgeCounts();
  renderCatalog(); // Rerender cards to show updated hearts
};

// Add product directly to cart from catalogue cards
window.addDirectToCart = function(id) {
  const p = getProductById(id);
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
      rental_days: 3
    });
  }

  localStorage.setItem('abharana_cart', JSON.stringify(cart));
  showToast('Added to Cart Drawer!', 'success');
  updateBadgeCounts();
};

// Quick View Modal Renderer
window.quickViewProduct = function(id) {
  const p = getProductById(id);
  if (!p) return;

  const quickModal = document.getElementById('quickview-modal');
  const container = document.getElementById('quickview-modal-content');
  
  if (!quickModal || !container) return;

  container.innerHTML = `
    <div class="quickview-grid" style="display: grid; grid-template-columns: 1.1fr 1.2fr; gap: 2rem;">
      <div class="qv-images">
        <img src="${p.images[0]}" style="width: 100%; border-radius: var(--border-radius-sm); border: 1px solid rgba(214,175,55,0.2);" alt="${p.name}">
      </div>
      <div class="qv-details">
        <span class="card-category" style="margin-bottom: 10px; display: block;">${p.category}</span>
        <h2 style="font-family: var(--font-heading); font-size: 1.8rem; margin-bottom: 15px; color: var(--primary-maroon-dark);">${p.name}</h2>
        <p style="font-size: 0.9rem; opacity: 0.8; margin-bottom: 1.5rem;">${p.description}</p>
        
        <div style="background-color: var(--primary-ivory-dark); padding: 1.2rem; border-radius: var(--border-radius-sm); display: flex; justify-content: space-between; margin-bottom: 1.5rem;">
          <div>
            <div style="font-size: 0.7rem; text-transform: uppercase; opacity: 0.5;">Rental Price</div>
            <div style="font-size: 1.3rem; font-weight: 700; color: var(--primary-maroon-dark);">${formatCurrency(p.rental_price)} / 3 Days</div>
          </div>
          <div>
            <div style="font-size: 0.7rem; text-transform: uppercase; opacity: 0.5;">Refundable Deposit</div>
            <div style="font-size: 1.3rem; font-weight: 700;">${formatCurrency(p.security_deposit)}</div>
          </div>
        </div>
        
        <div style="display: flex; gap: 10px; align-items: center;">
          <button class="btn btn-primary" onclick="window.location.href='/product.html?id=${p.id}'" style="flex-grow: 1;">View Full Specs</button>
          <button class="btn btn-gold" onclick="addDirectToCart(${p.id}); document.getElementById('quickview-modal').classList.remove('active');">Add to Cart</button>
        </div>
      </div>
    </div>
  `;

  quickModal.classList.add('active');
};
