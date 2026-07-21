/* ==========================================================================
   Abharana by Lakshmi - Wishlist Page Manager (wishlist.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  renderWishlistPage();
});

// Render Wishlist Page items in Grid
function renderWishlistPage() {
  const container = document.getElementById('wishlist-products-grid');
  if (!container) return;

  const wishlist = JSON.parse(localStorage.getItem('abharana_wishlist')) || [];

  if (wishlist.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 5rem 0; opacity: 0.5;">
        <i class="far fa-heart" style="font-size: 5rem; color: var(--primary-gold-dark); margin-bottom: 1.5rem;"></i>
        <h3 style="font-family: var(--font-heading); font-size: 1.6rem; margin-bottom: 0.5rem;">Your Wishlist is Empty</h3>
        <p style="margin-bottom: 1.5rem;">Save your favorite premium bridal sets and pieces here to review later.</p>
        <button class="btn btn-gold" onclick="window.location.href='/shop.html'">Explore Collection</button>
      </div>
    `;
    return;
  }

  const products = getAllProducts();

  container.innerHTML = wishlist.map(productId => {
    const p = products.find(prod => prod.id === parseInt(productId));
    if (!p) return '';

    return `
      <div class="jewellery-card">
        <div class="card-img-container">
          <img src="${p.images[0]}" class="card-img" alt="${p.name}">
          <div class="card-actions-overlay" style="right: 15px;">
            <button class="overlay-btn" onclick="removeGlobalWishlist(${p.id})"><i class="fas fa-heart text-gold" style="color: var(--primary-gold);"></i></button>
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
            <button class="btn btn-primary" onclick="moveWishlistToCart(${p.id})">Move to Cart</button>
            <button class="btn btn-outline-white" style="border: 1px solid rgba(0,0,0,0.1); color: var(--primary-maroon);" onclick="removeGlobalWishlist(${p.id})">Remove</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}
