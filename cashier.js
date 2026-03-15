// iLourSari - Cashier POS Dashboard Script

let cart = [];
let currentPage = 'pos';
let selectedPaymentMethod = 'cash';
let userBranch = '';

document.addEventListener('DOMContentLoaded', function() {
  // Check authentication
  if (!checkAuth()) return;

  // Initialize dashboard
  const session = getCurrentSession();
  userBranch = session.branch;

  initializeHeader();
  setupNavigation();
  setupLogout();
  setupPOS();
  setupBarcodeInput();
  setupProductDropdown();
  setupPaymentMethods();
  setupActionButtons();
  loadPOSPage();
});

function initializeHeader() {
  const session = getCurrentSession();
  document.getElementById('userName').textContent = session.name;
  document.getElementById('branchName').textContent = session.branch;
  document.getElementById('userAvatar').textContent = session.name.charAt(0).toUpperCase();
}

function setupNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', function() {
      const page = this.getAttribute('data-page');
      navigateToPage(page);

      navItems.forEach(n => n.classList.remove('active'));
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

  const titles = {
    pos: 'Point of Sale',
    inventory: 'Stock Check',
    history: 'Transaction History'
  };
  document.getElementById('pageTitle').textContent = titles[page] || 'Dashboard';

  if (page === 'pos') {
    loadPOSPage();
  } else if (page === 'inventory') {
    loadInventoryPage();
  } else if (page === 'history') {
    loadHistoryPage();
  }
}

function setupPOS() {
  // Load products grid
  const productsGrid = document.getElementById('productsGrid');
  const products = getProducts();

  products.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-icon">${product.image}</div>
      <div class="product-name">${product.name}</div>
      <div class="product-price">₱${product.price.toFixed(2)}</div>
    `;
    card.addEventListener('click', () => {
      const qty = prompt('Quantity:', '1');
      if (qty && !isNaN(qty) && parseInt(qty) > 0) {
        addToCart(product, parseInt(qty));
      }
    });
    productsGrid.appendChild(card);
  });
}

function setupBarcodeInput() {
  const barcodeInput = document.getElementById('barcodeInput');
  const barcodeBtn = document.getElementById('barcodeBtn');
  const methodBtns = document.querySelectorAll('.method-btn');

  // Toggle between input and dropdown methods
  methodBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      methodBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');

      const method = this.getAttribute('data-method');
      const inputMethod = document.getElementById('barcodeInputMethod');
      const dropdownMethod = document.getElementById('productDropdownMethod');

      if (method === 'input') {
        inputMethod.classList.remove('hidden');
        dropdownMethod.classList.add('hidden');
        barcodeInput.focus();
      } else {
        inputMethod.classList.add('hidden');
        dropdownMethod.classList.remove('hidden');
      }
    });
  });

  barcodeBtn.addEventListener('click', () => {
    const barcode = barcodeInput.value.trim();
    if (!barcode) {
      alert('Please enter a barcode');
      return;
    }

    const product = getProductByBarcode(barcode);
    if (!product) {
      alert('Product not found');
      barcodeInput.value = '';
      barcodeInput.focus();
      return;
    }

    const qty = prompt('Quantity:', '1');
    if (qty && !isNaN(qty) && parseInt(qty) > 0) {
      addToCart(product, parseInt(qty));
      barcodeInput.value = '';
      barcodeInput.focus();
    }
  });

  barcodeInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      barcodeBtn.click();
    }
  });
}

function setupProductDropdown() {
  const productSelect = document.getElementById('productSelect');
  const selectBtn = document.getElementById('selectProductBtn');
  const products = getProducts();

  products.forEach(product => {
    const option = document.createElement('option');
    option.value = product.id;
    option.textContent = `${product.barcode} - ${product.name} (₱${product.price})`;
    productSelect.appendChild(option);
  });

  selectBtn.addEventListener('click', () => {
    const productId = productSelect.value;
    if (!productId) {
      alert('Please select a product');
      return;
    }

    const product = getProductById(productId);
    const qty = prompt('Quantity:', '1');
    if (qty && !isNaN(qty) && parseInt(qty) > 0) {
      addToCart(product, parseInt(qty));
      productSelect.value = '';
    }
  });
}

function setupPaymentMethods() {
  const paymentOptions = document.querySelectorAll('.payment-option');
  paymentOptions.forEach(option => {
    option.addEventListener('click', function() {
      paymentOptions.forEach(o => o.classList.remove('selected'));
      this.classList.add('selected');
      this.querySelector('input').checked = true;
      selectedPaymentMethod = this.querySelector('input').value;
    });
  });

  paymentOptions[0].classList.add('selected');
}

function setupActionButtons() {
  document.getElementById('clearCartBtn').addEventListener('click', clearCart);
  document.getElementById('completeBtn').addEventListener('click', completeSale);
}

function addToCart(product, quantity) {
  const existingItem = cart.find(item => item.id === product.id);
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: quantity
    });
  }

  updateCartDisplay();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  updateCartDisplay();
}

function updateQuantity(productId, newQuantity) {
  const item = cart.find(item => item.id === productId);
  if (item) {
    if (newQuantity <= 0) {
      removeFromCart(productId);
    } else {
      item.quantity = newQuantity;
      updateCartDisplay();
    }
  }
}

function updateCartDisplay() {
  const cartItems = document.getElementById('cartItems');
  const subtotal = document.getElementById('subtotal');
  const cartTotal = document.getElementById('cartTotal');

  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="empty-cart">
        <i class="fas fa-shopping-bag"></i>
        <p>Cart is empty</p>
      </div>
    `;
    subtotal.textContent = '₱0.00';
    cartTotal.textContent = '₱0.00';
    return;
  }

  cartItems.innerHTML = '';
  let total = 0;

  cart.forEach(item => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;

    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    cartItem.innerHTML = `
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">₱${item.price.toFixed(2)}</div>
      </div>
      <div class="cart-item-qty">
        <button type="button" class="qty-btn qty-decrease" data-id="${item.id}">−</button>
        <div class="qty-display">${item.quantity}</div>
        <button type="button" class="qty-btn qty-increase" data-id="${item.id}">+</button>
      </div>
      <button type="button" class="cart-item-remove" data-id="${item.id}">
        <i class="fas fa-trash"></i>
      </button>
    `;

    const decreaseBtn = cartItem.querySelector('.qty-decrease');
    const increaseBtn = cartItem.querySelector('.qty-increase');
    const removeBtn = cartItem.querySelector('.cart-item-remove');

    decreaseBtn.addEventListener('click', () => updateQuantity(item.id, item.quantity - 1));
    increaseBtn.addEventListener('click', () => updateQuantity(item.id, item.quantity + 1));
    removeBtn.addEventListener('click', () => removeFromCart(item.id));

    cartItems.appendChild(cartItem);
  });

  subtotal.textContent = `₱${total.toFixed(2)}`;
  cartTotal.textContent = `₱${total.toFixed(2)}`;

  // Update inventory check section
  updateInventoryCheck();
}

function updateInventoryCheck() {
  if (cart.length === 0) {
    document.getElementById('inventoryCheckSection').classList.add('hidden');
    return;
  }

  document.getElementById('inventoryCheckSection').classList.remove('hidden');
  const content = document.getElementById('inventoryCheckContent');
  content.innerHTML = '';

  const data = getData();

  cart.forEach(item => {
    const branches = data.branches.map(branch => {
      const qty = getProductQuantityInBranch(branch.id, item.id);
      return { name: branch.name, qty: qty };
    });

    const row = document.createElement('div');
    const currentBranchQty = getProductQuantityInBranch('branch-1', item.id); // Assuming main branch = branch-1

    row.innerHTML = `
      <strong>${item.name}:</strong>
      ${branches.map(b => `${b.name}: ${b.qty}`).join(' | ')}
    `;
    row.style.marginBottom = 'var(--spacing-sm)';
    content.appendChild(row);
  });
}

function clearCart() {
  if (confirm('Clear cart?')) {
    cart = [];
    updateCartDisplay();
  }
}

function completeSale() {
  if (cart.length === 0) {
    alert('Cart is empty');
    return;
  }

  // Create sale object
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  const sale = {
    branchId: userBranch === 'Main Branch' ? 'branch-1' : userBranch === '2nd Branch' ? 'branch-2' : 'branch-3',
    cashierId: getCurrentSession().userId,
    items: cart.map(item => ({
      productId: item.id,
      quantity: item.quantity,
      price: item.price,
      subtotal: item.price * item.quantity
    })),
    total: total,
    paymentMethod: selectedPaymentMethod,
    status: 'completed'
  };

  // Add to storage
  const newSale = addSale(sale);

  // Show success modal
  showSuccessModal(newSale, total);

  // Clear cart
  cart = [];
  updateCartDisplay();
}

function showSuccessModal(sale, total) {
  const modal = document.getElementById('successModal');
  document.getElementById('transactionId').textContent = sale.id;
  document.getElementById('transactionTotal').textContent = `₱${total.toFixed(2)}`;
  document.getElementById('transactionPayment').textContent = selectedPaymentMethod === 'cash' ? 'Cash' : 'GCash';

  modal.classList.remove('hidden');

  const closeModal = document.getElementById('closeModal');
  const newTransactionBtn = document.getElementById('newTransactionBtn');

  closeModal.addEventListener('click', () => modal.classList.add('hidden'));
  newTransactionBtn.addEventListener('click', () => {
    modal.classList.add('hidden');
    loadPOSPage();
  });
}

function loadPOSPage() {
  // Already handled by setupPOS
  cart = [];
  updateCartDisplay();
}

function loadInventoryPage() {
  const tbody = document.getElementById('inventoryPageTable');
  tbody.innerHTML = '';

  const data = getData();
  const userBranchId = userBranch === 'Main Branch' ? 'branch-1' : userBranch === '2nd Branch' ? 'branch-2' : 'branch-3';

  const searchInput = document.getElementById('inventorySearch');
  const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';

  data.products.forEach(product => {
    if (searchTerm && !product.name.toLowerCase().includes(searchTerm)) {
      return;
    }

    const thisBranchQty = getProductQuantityInBranch(userBranchId, product.id);
    const otherBranchesQty = data.branches
      .filter(b => b.id !== userBranchId)
      .reduce((sum, branch) => sum + getProductQuantityInBranch(branch.id, product.id), 0);
    
    const totalQty = thisBranchQty + otherBranchesQty;
    const status = totalQty < 50 ? 'Low' : 'OK';
    const statusBadge = totalQty < 50 ? 'badge-warning' : 'badge-success';

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${product.name}</td>
      <td><strong>${thisBranchQty}</strong></td>
      <td>${otherBranchesQty}</td>
      <td>${totalQty}</td>
      <td><span class="badge ${statusBadge}">${status}</span></td>
    `;
    tbody.appendChild(row);
  });

  if (searchInput) {
    searchInput.addEventListener('keyup', loadInventoryPage);
  }
}

function loadHistoryPage() {
  const tbody = document.getElementById('historyTable');
  tbody.innerHTML = '';

  const data = getData();
  const userBranchId = userBranch === 'Main Branch' ? 'branch-1' : userBranch === '2nd Branch' ? 'branch-2' : 'branch-3';

  const filterSelect = document.getElementById('paymentFilterHistory');
  const selectedPayment = filterSelect.value;

  let sales = data.sales.filter(s => s.branchId === userBranchId);

  if (selectedPayment) {
    sales = sales.filter(s => s.paymentMethod === selectedPayment);
  }

  // Sort by date descending
  sales.sort((a, b) => new Date(b.date) - new Date(a.date));

  sales.forEach(sale => {
    const date = new Date(sale.date);
    const itemCount = sale.items.length;
    const paymentMethod = sale.paymentMethod === 'cash' ? 'Cash' : 'GCash';

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${date.toLocaleTimeString()}</td>
      <td>${itemCount}</td>
      <td class="table-cell-currency">₱${sale.total.toFixed(2)}</td>
      <td>${paymentMethod}</td>
      <td><span class="badge badge-success">${sale.status}</span></td>
    `;
    tbody.appendChild(row);
  });

  filterSelect.addEventListener('change', loadHistoryPage);
}

function setupLogout() {
  const logoutBtn = document.getElementById('logoutBtn');
  logoutBtn.addEventListener('click', logout);
}
