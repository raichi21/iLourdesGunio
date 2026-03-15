// iLourSari - Customer Dashboard Script

let currentPage = 'home';
let selectedProductId = null;
let selectedBranch = null;

document.addEventListener('DOMContentLoaded', function() {
  // Check authentication
  if (!checkAuth()) return;

  initializeHeader();
  setupNavigation();
  setupLogout();
  setupProductModal();
  setupReservationForm();
  loadHomePage();
});

function initializeHeader() {
  const session = getCurrentSession();
  document.getElementById('userName').textContent = session.name;
  document.getElementById('userAvatar').textContent = session.name.charAt(0).toUpperCase();
}

function setupNavigation() {
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const page = this.getAttribute('data-page');
      navigateToPage(page);

      navLinks.forEach(n => n.classList.remove('active'));
      this.classList.add('active');
    });
  });
}

function navigateToPage(page) {
  currentPage = page;
  
  document.querySelectorAll('.page-content').forEach(p => p.classList.add('hidden'));
  
  const pageElement = document.getElementById(`${page}-page`);
  if (pageElement) {
    pageElement.classList.remove('hidden');
  }

  if (page === 'home') {
    loadHomePage();
  } else if (page === 'branches') {
    loadBranchesPage();
  } else if (page === 'orders') {
    loadOrdersPage();
  } else if (page === 'reserve') {
    loadReservePage();
  }
}

function setupProductModal() {
  const modal = document.getElementById('productModal');
  const closeBtn = document.getElementById('closeModal');
  const closeModalBtn = document.getElementById('closeModalBtn');

  closeBtn.addEventListener('click', closeProductModal);
  closeModalBtn.addEventListener('click', closeProductModal);

  modal.addEventListener('click', function(e) {
    if (e.target === modal) {
      closeProductModal();
    }
  });
}

function openProductModal(productId) {
  const product = getProductById(productId);
  if (!product) return;

  selectedProductId = productId;
  
  const data = getData();
  const totalStock = data.inventory
    .filter(inv => inv.productId === productId)
    .reduce((sum, inv) => sum + inv.quantity, 0);

  document.getElementById('modalProductName').textContent = product.name;
  document.getElementById('modalProductImage').textContent = product.image;
  document.getElementById('modalProductPrice').textContent = `₱${product.price.toFixed(2)}`;
  document.getElementById('modalProductStock').textContent = totalStock;
  document.getElementById('modalQuantity').value = 1;

  const modal = document.getElementById('productModal');
  modal.classList.add('show');
}

function closeProductModal() {
  const modal = document.getElementById('productModal');
  modal.classList.remove('show');
  selectedProductId = null;
}

function setupProductModal() {
  const modal = document.getElementById('productModal');
  const closeBtn = document.getElementById('closeModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const addToCartBtn = document.getElementById('addToCartBtn');

  closeBtn.addEventListener('click', closeProductModal);
  closeModalBtn.addEventListener('click', closeProductModal);

  addToCartBtn.addEventListener('click', function() {
    if (!selectedProductId) return;

    const quantity = parseInt(document.getElementById('modalQuantity').value);
    if (!quantity || quantity <= 0) {
      alert('Please enter a valid quantity');
      return;
    }

    const product = getProductById(selectedProductId);
    const session = getCurrentSession();

    const order = {
      customerId: session.userId,
      branchId: selectedBranch || 'branch-1',
      items: [
        {
          productId: product.id,
          quantity: quantity
        }
      ],
      total: product.price * quantity,
      status: 'pending',
      paymentMethod: 'cash',
      pickupDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
    };

    addOrder(order);
    alert(`Reservation created!\nProduct: ${product.name}\nQuantity: ${quantity}\nYou can pickup at your selected branch.`);
    closeProductModal();
    loadOrdersPage();
    navigateToPage('orders');
  });

  modal.addEventListener('click', function(e) {
    if (e.target === modal) {
      closeProductModal();
    }
  });
}

function loadHomePage() {
  const data = getData();
  const grid = document.getElementById('productsGrid');
  const categoryFilter = document.getElementById('categoryFilter');
  const searchInput = document.getElementById('searchInput');

  // Populate categories
  if (categoryFilter.children.length <= 1) {
    const categories = [...new Set(data.products.map(p => p.category))];
    categories.forEach(cat => {
      const option = document.createElement('option');
      option.value = cat;
      option.textContent = cat;
      categoryFilter.appendChild(option);
    });

    categoryFilter.addEventListener('change', loadHomePage);
    searchInput.addEventListener('keyup', loadHomePage);
  }

  // Get filters
  const selectedCategory = categoryFilter.value;
  const searchTerm = searchInput.value.toLowerCase();

  // Filter products
  let filteredProducts = data.products;

  if (selectedCategory) {
    filteredProducts = filteredProducts.filter(p => p.category === selectedCategory);
  }

  if (searchTerm) {
    filteredProducts = filteredProducts.filter(p => 
      p.name.toLowerCase().includes(searchTerm) ||
      p.barcode.includes(searchTerm)
    );
  }

  // Render products
  grid.innerHTML = '';
  filteredProducts.forEach(product => {
    const totalStock = data.inventory
      .filter(inv => inv.productId === product.id)
      .reduce((sum, inv) => sum + inv.quantity, 0);

    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-image">${product.image}</div>
      <div class="product-info">
        <div class="product-category">${product.category}</div>
        <div class="product-name">${product.name}</div>
        <div class="product-footer">
          <div class="product-price">₱${product.price.toFixed(2)}</div>
          <button type="button" class="product-action" ${totalStock === 0 ? 'disabled' : ''}>
            <i class="fas fa-plus"></i>
          </button>
        </div>
      </div>
    `;

    const btn = card.querySelector('.product-action');
    btn.addEventListener('click', () => {
      selectedBranch = 'branch-1';
      openProductModal(product.id);
    });

    grid.appendChild(card);
  });

  if (filteredProducts.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; padding: 60px 20px; text-align: center; color: var(--text-light);">
        <i class="fas fa-search" style="font-size: 2rem; margin-bottom: 20px; opacity: 0.5;"></i>
        <p>No products found. Try adjusting your search.</p>
      </div>
    `;
  }
}

function loadBranchesPage() {
  const grid = document.getElementById('branchesGrid');
  const branches = getBranches();

  grid.innerHTML = '';
  branches.forEach(branch => {
    const card = document.createElement('div');
    card.className = 'branch-card';
    card.innerHTML = `
      <div class="branch-icon">
        <i class="fas fa-store"></i>
      </div>
      <h3 class="branch-name">${branch.name}</h3>
      <div class="branch-info">
        <p><i class="fas fa-map-marker-alt"></i> ${branch.address}</p>
        <p><i class="fas fa-phone"></i> ${branch.contact}</p>
      </div>
    `;
    grid.appendChild(card);
  });
}

function loadOrdersPage() {
  const session = getCurrentSession();
  const container = document.getElementById('ordersContainer');
  const data = getData();

  const orders = data.orders.filter(o => o.customerId === session.userId);

  container.innerHTML = '';

  if (orders.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-box"></i>
        <p>You have no orders yet</p>
        <p style="font-size: 14px; margin-top: 10px;">Start browsing and making reservations!</p>
      </div>
    `;
    return;
  }

  orders.forEach(order => {
    const date = new Date(order.date);
    const pickupDate = new Date(order.pickupDate);
    const branch = getBranchById(order.branchId);
    const statusBadgeClass = order.status === 'pending' ? 'badge-warning' : order.status === 'completed' ? 'badge-success' : 'badge-info';

    const card = document.createElement('div');
    card.className = 'order-card';
    
    const itemsHTML = order.items.map(item => {
      const product = getProductById(item.productId);
      return `
        <div class="order-item">
          <div class="item-info">
            <div class="item-name">${product.name}</div>
            <div class="item-qty">Quantity: ${item.quantity}</div>
          </div>
          <div class="item-price">₱${(product.price * item.quantity).toFixed(2)}</div>
        </div>
      `;
    }).join('');

    card.innerHTML = `
      <div class="order-header">
        <div>
          <div class="order-id">Order #${order.id}</div>
          <div class="order-date">${date.toLocaleDateString()}</div>
        </div>
        <span class="order-status badge ${statusBadgeClass}">${order.status.toUpperCase()}</span>
      </div>
      <div class="order-items">
        ${itemsHTML}
      </div>
      <div>
        <p style="margin: var(--spacing-md) 0; font-size: 14px; color: var(--text-light);">
          <i class="fas fa-map-marker-alt"></i> Pickup at: <strong>${branch.name}</strong>
        </p>
        <p style="margin: 0; font-size: 14px; color: var(--text-light);">
          <i class="fas fa-calendar"></i> Pickup Date: <strong>${pickupDate.toLocaleDateString()}</strong>
        </p>
      </div>
      <div class="order-total">
        <span>Total:</span>
        <span>₱${order.total.toFixed(2)}</span>
      </div>
      <div class="order-actions">
        <button class="btn btn-primary" onclick="completePayment('${order.id}')">
          <i class="fas fa-money-bill"></i> Pay Now
        </button>
        <button class="btn btn-secondary" onclick="markAsPickedUp('${order.id}')">
          <i class="fas fa-check"></i> Mark Picked Up
        </button>
      </div>
    `;

    container.appendChild(card);
  });
}

function completePayment(orderId) {
  const order = getOrderById(orderId);
  if (order.status !== 'pending') {
    alert('Order has already been paid');
    return;
  }

  const paymentMethod = prompt('Payment method:\n1. Cash\n2. GCash\n\nEnter 1 or 2:');

  if (paymentMethod === '1' || paymentMethod === '2') {
    const method = paymentMethod === '1' ? 'cash' : 'gcash';
    updateOrder(orderId, { paymentMethod: method, status: 'ready' });
    alert(`Payment confirmed via ${method === 'cash' ? 'Cash' : 'GCash'}!\nYour order is ready for pickup.`);
    loadOrdersPage();
  }
}

function markAsPickedUp(orderId) {
  const order = getOrderById(orderId);
  if (order.status === 'completed') {
    alert('Order already picked up');
    return;
  }

  updateOrder(orderId, { status: 'completed' });
  alert('Thank you for your purchase!');
  loadOrdersPage();
}

function loadReservePage() {
  const reserveBranch = document.getElementById('reserveBranch');
  const reserveProduct = document.getElementById('reserveProduct');

  if (reserveBranch.children.length <= 1) {
    const branches = getBranches();
    branches.forEach(branch => {
      const option = document.createElement('option');
      option.value = branch.id;
      option.textContent = branch.name;
      reserveBranch.appendChild(option);
    });
  }

  if (reserveProduct.children.length <= 1) {
    const products = getProducts();
    products.forEach(product => {
      const option = document.createElement('option');
      option.value = product.id;
      option.textContent = `${product.name} (₱${product.price})`;
      reserveProduct.appendChild(option);
    });
  }

  // Set minimum date to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  document.getElementById('reserveDate').min = tomorrow.toISOString().split('T')[0];
  document.getElementById('reserveDate').value = tomorrow.toISOString().split('T')[0];
}

function setupReservationForm() {
  const form = document.getElementById('reservationForm');
  form.addEventListener('submit', function(e) {
    e.preventDefault();

    const branch = document.getElementById('reserveBranch').value;
    const product = document.getElementById('reserveProduct').value;
    const quantity = parseInt(document.getElementById('reserveQuantity').value);
    const date = document.getElementById('reserveDate').value;

    if (!branch || !product || !quantity || !date) {
      alert('Please fill in all fields');
      return;
    }

    const productObj = getProductById(product);
    const session = getCurrentSession();

    const order = {
      customerId: session.userId,
      branchId: branch,
      items: [{ productId: product, quantity: quantity }],
      total: productObj.price * quantity,
      status: 'pending',
      paymentMethod: 'cash',
      pickupDate: new Date(date).toISOString()
    };

    addOrder(order);
    alert(`Reservation successful!\nOrder ID: ${order.id}\nYour order is pending. Please complete payment at the store.`);
    form.reset();
    navigateToPage('orders');
    loadOrdersPage();
  });
}

function setupLogout() {
  const logoutBtn = document.getElementById('logoutBtn');
  logoutBtn.addEventListener('click', function(e) {
    e.preventDefault();
    logout();
  });
}
