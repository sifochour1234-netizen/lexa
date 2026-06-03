// ----------------------------------------------------
// Lexa Silent Luxury - Interaction Module (Global Script)
// ----------------------------------------------------

// State Variables
let cart = JSON.parse(localStorage.getItem('lexa_cart')) || [];
let activeFilter = 'all';

// DOM Element Selections
const mainHeader = document.getElementById('main-header');
const productGrid = document.getElementById('product-grid-target');
const filterBtns = document.querySelectorAll('.filter-btn');

// Cart Drawer Elements
const cartOverlay = document.getElementById('cart-overlay');
const cartDrawer = document.getElementById('cart-drawer-container');
const openCartBtn = document.getElementById('open-cart-btn');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartEmptyView = document.getElementById('cart-empty-view');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartFooterView = document.getElementById('cart-footer-view');
const cartSubtotalPrice = document.getElementById('cart-subtotal-price');
const cartBadgeCount = document.getElementById('cart-badge-count');
const continueShoppingBtn = document.getElementById('continue-shopping-btn');
const checkoutBtn = document.getElementById('checkout-btn');

// Detail Modal Elements
const detailModal = document.getElementById('detail-modal');
const closeModalBtn = document.getElementById('close-modal-btn');
const modalProductImage = document.getElementById('modal-product-image');
const modalProductBadge = document.getElementById('modal-product-badge');
const modalProductName = document.getElementById('modal-product-name');
const modalProductCategory = document.getElementById('modal-product-category');
const modalProductPrice = document.getElementById('modal-product-price');
const modalProductDesc = document.getElementById('modal-product-desc');
const modalAddToCartBtn = document.getElementById('modal-add-to-cart-btn');
let currentModalProductId = null;

// Mobile Navigation Elements
const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
const mobileNavigation = document.getElementById('mobile-navigation');
const mobileLinks = document.querySelectorAll('.mobile-link');

// Toast Element
const toastNotify = document.getElementById('toast-notify');

// ----------------------------------------------------
// 1. Initializations
// ----------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  renderProducts(activeFilter);
  updateCartUI();
  setupEventListeners();
  setupScrollReveal();
  setupNavbarFilterHooks();
});

// ----------------------------------------------------
// 2. Product Rendering & Filtering
// ----------------------------------------------------
function renderProducts(categoryFilter) {
  if (!productGrid) return;
  
  // Access global product list
  const catalog = window.products || [];
  
  // Transition out grid content
  productGrid.style.opacity = '0';
  productGrid.style.transform = 'translateY(10px)';
  
  setTimeout(() => {
    productGrid.innerHTML = '';
    
    const filtered = catalog.filter(product => {
      if (categoryFilter === 'all') return true;
      return product.category.toLowerCase() === categoryFilter.toLowerCase();
    });

    if (filtered.length === 0) {
      productGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary); padding: 4rem 0;">No items available in this category.</p>`;
    } else {
      filtered.forEach(product => {
        const hasBadge = product.badge && product.badge.trim() !== '';
        const badgeHTML = hasBadge ? `<span class="product-badge">${product.badge}</span>` : '';
        
        const card = document.createElement('article');
        card.className = 'product-card reveal active'; // Force active to ensure immediate visibility on render
        card.setAttribute('data-id', product.id);
        card.innerHTML = `
          <div class="product-image-wrap">
            ${badgeHTML}
            <img src="${product.image}" alt="${product.name}" loading="lazy">
            <div class="product-action-overlay">
              <div class="product-action-btns">
                <button class="btn-luxury btn-luxury-gold quick-view-btn" data-id="${product.id}" style="background: var(--bg-primary);">Quick View</button>
              </div>
            </div>
          </div>
          <div class="product-info">
            <span class="product-card-category" style="font-size: 0.7rem; text-transform: uppercase; color: var(--accent-gold); letter-spacing: 0.15em; margin-bottom: 0.2rem; display: block;">${product.category}</span>
            <div class="product-meta">
              <h3 class="product-name">${product.name}</h3>
              <span class="product-price">$${product.price}</span>
            </div>
            <p class="product-description">${product.description}</p>
            <button class="product-card-btn add-to-bag-btn" data-id="${product.id}">Add to Bag</button>
          </div>
        `;
        
        // Open Modal on Card Click (except when clicking add-to-bag button)
        card.addEventListener('click', (e) => {
          if (!e.target.classList.contains('add-to-bag-btn')) {
            openQuickView(product.id);
          }
        });
        
        productGrid.appendChild(card);
      });
    }
    
    // Transition in grid content
    setTimeout(() => {
      productGrid.style.opacity = '1';
      productGrid.style.transform = 'translateY(0)';
    }, 50);

  }, 300);
}

// ----------------------------------------------------
// 3. Cart Logic & UI Operations
// ----------------------------------------------------
function updateCartUI() {
  const catalog = window.products || [];
  
  // Update Badge Count
  const totalQty = cart.reduce((acc, item) => acc + item.quantity, 0);
  cartBadgeCount.textContent = totalQty;
  
  if (cart.length === 0) {
    cartEmptyView.style.display = 'block';
    cartItemsContainer.style.display = 'none';
    cartFooterView.style.display = 'none';
  } else {
    cartEmptyView.style.display = 'none';
    cartItemsContainer.style.display = 'flex';
    cartFooterView.style.display = 'block';
    
    cartItemsContainer.innerHTML = '';
    
    let subtotal = 0;
    
    cart.forEach(item => {
      const product = catalog.find(p => p.id === item.id);
      if (!product) return;
      
      const itemSubtotal = product.price * item.quantity;
      subtotal += itemSubtotal;
      
      const itemHTML = `
        <div class="cart-item" data-id="${item.id}">
          <div class="cart-item-img">
            <img src="${product.image}" alt="${product.name}">
          </div>
          <div class="cart-item-details">
            <div class="cart-item-meta">
              <div>
                <h4 class="cart-item-name">${product.name}</h4>
                <span style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-secondary);">${product.category}</span>
              </div>
              <span class="cart-item-price">$${product.price}</span>
            </div>
            
            <div class="cart-item-qty-actions">
              <div class="cart-qty-selector">
                <button class="cart-qty-btn decrease-qty" data-id="${item.id}">−</button>
                <span class="cart-qty-val">${item.quantity}</span>
                <button class="cart-qty-btn increase-qty" data-id="${item.id}">+</button>
              </div>
              <button class="cart-item-remove remove-from-cart-btn" data-id="${item.id}">Remove</button>
            </div>
          </div>
        </div>
      `;
      cartItemsContainer.insertAdjacentHTML('beforeend', itemHTML);
    });
    
    cartSubtotalPrice.textContent = `$${subtotal.toFixed(2)}`;
  }
  
  // Save to LocalStorage
  localStorage.setItem('lexa_cart', JSON.stringify(cart));
}

function addToCart(productId, quantity = 1) {
  const existingItemIndex = cart.findIndex(item => item.id === productId);
  if (existingItemIndex > -1) {
    cart[existingItemIndex].quantity += quantity;
  } else {
    cart.push({ id: productId, quantity: quantity });
  }
  
  updateCartUI();
  showToastNotification();
  openCartDrawer();
}

function updateCartQty(productId, adjustment) {
  const itemIndex = cart.findIndex(item => item.id === productId);
  if (itemIndex > -1) {
    cart[itemIndex].quantity += adjustment;
    if (cart[itemIndex].quantity <= 0) {
      cart.splice(itemIndex, 1);
    }
    updateCartUI();
  }
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  updateCartUI();
}

// ----------------------------------------------------
// 4. Cart Drawer Navigation & Toggles
// ----------------------------------------------------
function openCartDrawer() {
  cartOverlay.classList.add('open');
  cartDrawer.classList.add('open');
  document.body.style.overflow = 'hidden'; // Stop background scrolling
}

function closeCartDrawer() {
  cartOverlay.classList.remove('open');
  cartDrawer.classList.remove('open');
  document.body.style.overflow = ''; // Resume background scrolling
}

// ----------------------------------------------------
// 5. Quick View Modal Operations
// ----------------------------------------------------
function openQuickView(productId) {
  const catalog = window.products || [];
  const product = catalog.find(p => p.id === productId);
  if (!product) return;
  
  currentModalProductId = productId;
  
  modalProductImage.src = product.image;
  modalProductImage.alt = product.name;
  
  if (product.badge && product.badge.trim() !== '') {
    modalProductBadge.textContent = product.badge;
    modalProductBadge.style.display = 'block';
  } else {
    modalProductBadge.style.display = 'none';
  }
  
  modalProductName.textContent = product.name;
  modalProductCategory.textContent = product.category;
  modalProductPrice.textContent = `$${product.price}`;
  modalProductDesc.textContent = product.description;
  
  detailModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeQuickView() {
  detailModal.classList.remove('open');
  document.body.style.overflow = '';
  currentModalProductId = null;
}

// ----------------------------------------------------
// 6. Navigation Hooks for Product Filtering
// ----------------------------------------------------
function setupNavbarFilterHooks() {
  const menuFilterLinks = document.querySelectorAll('[data-filter]');
  
  menuFilterLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetCategory = link.getAttribute('data-filter');
      
      // Close mobile navigation overlay if open
      closeMobileMenu();
      
      // Activate respective filter tab in the products section
      filterBtns.forEach(btn => {
        if (btn.getAttribute('data-group') === targetCategory) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
      
      // Perform product filtering
      activeFilter = targetCategory;
      renderProducts(activeFilter);
      
      // Smooth scroll to the target products container
      const targetSection = document.getElementById('products');
      if (targetSection) {
        const offset = 80; // height of header
        const bodyRect = document.body.getBoundingClientRect().top;
        const elementRect = targetSection.getBoundingClientRect().top;
        const elementPosition = elementRect - bodyRect;
        const offsetPosition = elementPosition - offset;
        
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
  
  // Category Showcase Card clicks
  const categoryCards = document.querySelectorAll('.category-card');
  categoryCards.forEach(card => {
    card.addEventListener('click', () => {
      const filterGroup = card.getAttribute('data-filter');
      filterBtns.forEach(btn => {
        if (btn.getAttribute('data-group') === filterGroup) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
      activeFilter = filterGroup;
      renderProducts(activeFilter);
      
      const targetSection = document.getElementById('products');
      if (targetSection) {
        const offset = 80;
        const bodyRect = document.body.getBoundingClientRect().top;
        const elementRect = targetSection.getBoundingClientRect().top;
        const elementPosition = elementRect - bodyRect;
        const offsetPosition = elementPosition - offset;
        
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

// ----------------------------------------------------
// 7. Event Listeners Setup
// ----------------------------------------------------
function setupEventListeners() {
  
  // Sticky header transition on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      mainHeader.classList.add('scrolled');
    } else {
      mainHeader.classList.remove('scrolled');
    }
  });

  // Toggle Cart Drawer
  openCartBtn.addEventListener('click', openCartDrawer);
  closeCartBtn.addEventListener('click', closeCartDrawer);
  cartOverlay.addEventListener('click', closeCartDrawer);
  continueShoppingBtn.addEventListener('click', closeCartDrawer);
  
  // Cart Actions (Delegated event handling for items inside list)
  cartItemsContainer.addEventListener('click', (e) => {
    const target = e.target;
    
    // Increase quantity
    if (target.classList.contains('increase-qty')) {
      const id = parseInt(target.getAttribute('data-id'));
      updateCartQty(id, 1);
    }
    
    // Decrease quantity
    if (target.classList.contains('decrease-qty')) {
      const id = parseInt(target.getAttribute('data-id'));
      updateCartQty(id, -1);
    }
    
    // Remove completely
    if (target.classList.contains('remove-from-cart-btn')) {
      const id = parseInt(target.getAttribute('data-id'));
      removeFromCart(id);
    }
  });
  
  // Checkout action
  checkoutBtn.addEventListener('click', () => {
    alert("Thank you. Our luxury concierge will process your checkout shortly.");
    cart = [];
    updateCartUI();
    closeCartDrawer();
  });

  // Dynamic Product Grid Buttons
  productGrid.addEventListener('click', (e) => {
    const target = e.target;
    
    // Add to Bag directly from grid
    if (target.classList.contains('add-to-bag-btn')) {
      e.stopPropagation();
      const id = parseInt(target.getAttribute('data-id'));
      addToCart(id, 1);
    }
    
    // Quick view from hover overlay
    if (target.classList.contains('quick-view-btn')) {
      e.stopPropagation();
      const id = parseInt(target.getAttribute('data-id'));
      openQuickView(id);
    }
  });
  
  // Product Filters Grid Trigger
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.getAttribute('data-group');
      renderProducts(activeFilter);
    });
  });

  // Modal Actions
  closeModalBtn.addEventListener('click', closeQuickView);
  detailModal.addEventListener('click', (e) => {
    if (e.target === detailModal) closeQuickView();
  });
  
  modalAddToCartBtn.addEventListener('click', () => {
    if (currentModalProductId !== null) {
      addToCart(currentModalProductId, 1);
      closeQuickView();
    }
  });

  // Mobile Menu Operations
  mobileMenuToggle.addEventListener('click', () => {
    const isOpen = mobileNavigation.classList.contains('open');
    if (isOpen) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  });

  // Close mobile navigation overlay when clicking any link
  mobileLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      if (!link.hasAttribute('data-filter')) {
        closeMobileMenu();
      }
    });
  });
  
  // Newsletter Form Submit
  const newsletterForm = document.getElementById('newsletter-form-element');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = newsletterForm.querySelector('.newsletter-input');
      alert(`Thank you. We have registered ${emailInput.value} into our updates loop.`);
      newsletterForm.reset();
    });
  }
  
  // General campaign block CTAs
  const signatureExploreBtn = document.getElementById('signature-explore-btn');
  if (signatureExploreBtn) {
    signatureExploreBtn.addEventListener('click', () => {
      alert("Opening Campaign N°4: The Signature Edit portfolio.");
    });
  }
}

function openMobileMenu() {
  mobileNavigation.classList.add('open');
  mobileMenuToggle.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
  mobileNavigation.classList.remove('open');
  mobileMenuToggle.classList.remove('active');
  document.body.style.overflow = '';
}

// ----------------------------------------------------
// 8. Custom Toast Notification
// ----------------------------------------------------
function showToastNotification() {
  toastNotify.classList.add('show');
  setTimeout(() => {
    toastNotify.classList.remove('show');
  }, 2500);
}

// ----------------------------------------------------
// 9. Robust Scroll Reveal Animations
// ----------------------------------------------------
function setupScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');
  
  function checkReveal() {
    const triggerBottom = window.innerHeight * 0.95;
    revealElements.forEach(el => {
      const elTop = el.getBoundingClientRect().top;
      if (elTop < triggerBottom) {
        el.classList.add('active');
      }
    });
  }
  
  // Register listeners
  window.addEventListener('scroll', checkReveal);
  window.addEventListener('resize', checkReveal);
  
  // Execute immediately
  checkReveal();
}
