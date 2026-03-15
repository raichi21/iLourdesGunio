// iLourSari - Staff Dashboard Script

let currentPage = 'inventory';
let selectedProductId = null;
let userBranch = '';
let userBranchId = '';
let recentUpdates = [];

document.addEventListener('DOMContentLoaded', function() {
  // Check authentication
  if (!checkAuth()) return;

  // Initialize dashboard
  const session = getCurrentSession();
  userBranch = session.branch;
  userBranchId = userBranch === 'Main Branch' ? 'branch-1' : userBranch === '2nd Branch' ? 'branch-2' : 'branch-3';

  initializeHeader();
  setupNavigation();
  setupLogout();
  setupBarcodeLookup();
  setupProductDropdown();
  setupBarcodeInputMethods();
  loadInventoryPage();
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
    inventory: 'Inventory Update',
    transactions: 'Transaction Log'
  };
  document.getElementById('pageTitle').textContent = titles[page] || 'Dashboard';

  if (page === 'inventory') {
    loadInventoryPage();
  } else if (page === 'transactions') {
    loadTransactionsPage();
  }
}

function setupBarcodeInputMethods() {
  const methodBtns = document.querySelectorAll('.scanner-method-btn');

  methodBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      methodBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');

      const method = this.getAttribute('data-method');
      const inputMethod = document.getElementById('staffBarcodeInputMethod');
      const dropdownMethod = document.getElementById('staffDropdownMethod');

      if (method === 'input') {
        inputMethod.classList.remove('hidden');
        dropdownMethod.classList.add('hidden');
        document.getElementById('staffBarcodeInput').focus();
      } else {
        inputMethod.classList.add('hidden');
        dropdownMethod.classList.remove('hidden');
      }
    });
  });
}

function setupBarcodeLookup() {
  const barcodeInput = document.getElementById('staffBarcodeInput');
  const barcodeBtn = document.getElementById('staffBarcodeBtn');

  barcodeBtn.addEventListener('click', lookupProduct);

  barcodeInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      lookupProduct();
    }
  });
}

function setupProductDropdown() {
  const productSelect = document.getElementById('staffProductSelect');
  const selectBtn = document.getElementById('staffAddProductBtn');
  const products = getProducts();

  products.forEach(product => {
    const option = document.createElement('option');
    option.value = product.id;
    option.textContent = `${product.barcode} - ${product.name}`;
    productSelect.appendChild(option);
  });

  selectBtn.addEventListener('click', () => {
    const productId = productSelect.value;
    if (!productId) {
      alert('Please select a product');
      return;
    }

    displayProductDetails(productId);
  });
}

function lookupProduct() {
  const barcode = document.getElementById('staffBarcodeInput').value.trim();

  if (!barcode) {
    alert('Please enter a barcode');
    return;
  }

  const product = getProductByBarcode(barcode);
  if (!product) {
    alert('Product not found');
    document.getElementById('staffBarcodeInput').value = '';
    document.getElementById('staffBarcodeInput').focus();
    return;
  }

  displayProductDetails(product.id);
  document.getElementById('staffBarcodeInput').value = '';
  document.getElementById('staffBarcodeInput').focus();
}

function displayProductDetails(productId) {
  selectedProductId = productId;
  const product = getProductById(productId);

  if (!product) return;

  const emptyState = document.getElementById('emptyProductDetails');
  const content = document.getElementById('productDetailsContent');

  emptyState.classList.add('hidden');
  content.classList.add('active');

  document.getElementById('detailProductId').textContent = product.id;
  document.getElementById('detailBarcode').textContent = product.barcode;
  document.getElementById('detailName').textContent = product.name;
  document.getElementById('detailCategory').textContent = product.category;
  document.getElementById('detailPrice').textContent = `₱${product.price.toFixed(2)}`;

  const currentStock = getProductQuantityInBranch(userBranchId, product.id);
  document.getElementById('detailStock').textContent = currentStock;

  // Show update section
  document.getElementById('quantityUpdateSection').style.display = 'block';
  document.getElementById('newQuantityInput').value = currentStock;

  // Show inventory status across branches
  showInventoryStatus(product.id);

  setupStockUpdate(product.id);
}

function showInventoryStatus(productId) {
  const data = getData();
  const statusSection = document.getElementById('inventoryStatusSection');
  const content = document.getElementById('inventoryStatusContent');

  statusSection.style.display = 'block';
  content.innerHTML = '';

  data.branches.forEach(branch => {
    const qty = getProductQuantityInBranch(branch.id, productId);
    const row = document.createElement('div');
    row.className = 'inventory-row';
    row.innerHTML = `
      <div>${branch.name}</div>
      <div>${qty}</div>
    `;
    content.appendChild(row);
  });
}

function setupStockUpdate(productId) {
  const updateBtn = document.getElementById('updateStockBtn');
  const newQtyInput = document.getElementById('newQuantityInput');

  updateBtn.onclick = function() {
    const newQuantity = parseInt(newQtyInput.value);

    if (isNaN(newQuantity) || newQuantity < 0) {
      alert('Please enter a valid quantity');
      return;
    }

    const product = getProductById(productId);
    const oldQuantity = getProductQuantityInBranch(userBranchId, productId);

    if (updateInventory(userBranchId, productId, newQuantity)) {
      // Log transaction
      const timestamp = new Date().toLocaleTimeString();
      const change = newQuantity - oldQuantity;
      recentUpdates.unshift({
        time: timestamp,
        product: product.name,
        oldQty: oldQuantity,
        newQty: newQuantity,
        change: change
      });

      alert(`Stock updated successfully!\nOld: ${oldQuantity} → New: ${newQuantity} (Change: ${change > 0 ? '+' : ''}${change})`);
      
      // Refresh display
      displayProductDetails(productId);
      loadInventoryPage();
    }
  };
}

function loadInventoryPage() {
  const tbody = document.getElementById('currentBranchTable');
  tbody.innerHTML = '';

  const data = getData();
  const searchInput = document.getElementById('inventorySearch');
  const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';

  data.products.forEach(product => {
    if (searchTerm && !product.name.toLowerCase().includes(searchTerm)) {
      return;
    }

    const qty = getProductQuantityInBranch(userBranchId, product.id);
    const status = qty < 50 ? 'Low Stock' : 'In Stock';
    const statusClass = qty < 50 ? 'badge-warning' : 'badge-success';
    const qtyClass = qty < 50 ? 'low' : '';

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${product.name}</td>
      <td>₱${product.price.toFixed(2)}</td>
      <td class="quantity-cell ${qtyClass}">${qty}</td>
      <td><span class="badge ${statusClass}">${status}</span></td>
    `;
    row.style.cursor = 'pointer';
    row.addEventListener('click', () => displayProductDetails(product.id));

    tbody.appendChild(row);
  });

  // Load all branches table
  loadAllBranchesInventory();

  // Setup search
  if (searchInput) {
    searchInput.addEventListener('keyup', loadInventoryPage);
  }
}

function loadAllBranchesInventory() {
  const tbody = document.getElementById('allBranchesTable');
  tbody.innerHTML = '';

  const data = getData();

  data.products.forEach(product => {
    const branch1Qty = getProductQuantityInBranch('branch-1', product.id);
    const branch2Qty = getProductQuantityInBranch('branch-2', product.id);
    const branch3Qty = getProductQuantityInBranch('branch-3', product.id);
    const totalQty = branch1Qty + branch2Qty + branch3Qty;

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${product.name}</td>
      <td>${branch1Qty}</td>
      <td>${branch2Qty}</td>
      <td>${branch3Qty}</td>
      <td><strong>${totalQty}</strong></td>
    `;
    tbody.appendChild(row);
  });
}

function loadTransactionsPage() {
  const tbody = document.getElementById('transactionTable');
  tbody.innerHTML = '';

  const data = getData();
  const filterSelect = document.getElementById('transactionTypeFilter');
  const selectedType = filterSelect.value;

  // Combine sales and updates
  const allTransactions = [];

  // Add sales transactions
  data.sales.forEach(sale => {
    if (sale.branchId === userBranchId) {
      sale.items.forEach(item => {
        const product = getProductById(item.productId);
        allTransactions.push({
          date: new Date(sale.date),
          type: 'sale',
          product: product.name,
          quantity: item.quantity,
          details: `Sale - ${sale.paymentMethod}`
        });
      });
    }
  });

  // Add recent updates
  recentUpdates.forEach(update => {
    allTransactions.push({
      date: new Date(),
      type: 'update',
      product: update.product,
      quantity: update.change,
      details: `Inventory update: ${update.oldQty} → ${update.newQty}`
    });
  });

  // Filter
  let filtered = allTransactions;
  if (selectedType) {
    filtered = allTransactions.filter(t => t.type === selectedType);
  }

  // Sort by date descending
  filtered.sort((a, b) => b.date - a.date);

  filtered.forEach(trans => {
    const typeLabel = trans.type === 'sale' ? 'Sale' : 'Update';
    const typeBadge = trans.type === 'sale' ? 'badge-success' : 'badge-info';
    const sign = trans.quantity > 0 ? '+' : '';

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${trans.date.toLocaleString()}</td>
      <td><span class="badge ${typeBadge}">${typeLabel}</span></td>
      <td>${trans.product}</td>
      <td>${sign}${trans.quantity}</td>
      <td>${trans.details}</td>
    `;
    tbody.appendChild(row);
  });

  filterSelect.addEventListener('change', loadTransactionsPage);
}

function setupLogout() {
  const logoutBtn = document.getElementById('logoutBtn');
  logoutBtn.addEventListener('click', logout);
}
