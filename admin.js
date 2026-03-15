// iLourSari - Admin Dashboard Script

let currentPage = 'dashboard';
let currentChartFilter = 'week';

document.addEventListener('DOMContentLoaded', function() {
  // Check authentication
  if (!checkAuth()) return;

  // Initialize dashboard
  initializeHeader();
  setupNavigation();
  setupLogout();
  initializeNotificationPanel();
  generateSampleNotifications();
  renderNotificationPanel();
  notificationManager.updateNotificationBell();
  loadDashboardPage();
});

function initializeHeader() {
  const session = getCurrentSession();
  document.getElementById('userName').textContent = session.name;
  document.getElementById('userAvatar').textContent = session.name.charAt(0).toUpperCase();
}

function setupNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', function() {
      const page = this.getAttribute('data-page');
      navigateToPage(page);

      // Update active nav
      navItems.forEach(n => n.classList.remove('active'));
      this.classList.add('active');
    });
  });
}

function navigateToPage(page) {
  currentPage = page;
  
  // Hide all pages
  document.querySelectorAll('.page-content').forEach(p => p.classList.add('hidden'));
  
  // Show selected page
  const pageElement = document.getElementById(`${page}-page`);
  if (pageElement) {
    pageElement.classList.remove('hidden');
  }

  // Update page title
  const titles = {
    dashboard: 'Welcome Back',
    inventory: 'Inventory Management',
    sales: 'Sales Transactions',
    products: 'Product Catalog'
  };
  document.getElementById('pageTitle').textContent = titles[page] || 'Dashboard';

  // Load page-specific data
  if (page === 'dashboard') {
    loadDashboardPage();
  } else if (page === 'inventory') {
    loadInventoryPage();
  } else if (page === 'sales') {
    loadSalesPage();
  } else if (page === 'products') {
    loadProductsPage();
  }
}

function loadDashboardPage() {
  // Load KPI data
  updateKPIs();
  
  // Draw sales chart
  const canvas = document.getElementById('salesChart');
  if (canvas) {
    canvas.width = canvas.parentElement.offsetWidth - 40;
    canvas.height = 300;
    
    let chartData;
    if (currentChartFilter === 'week') {
      chartData = generateWeeklyData();
    } else if (currentChartFilter === 'month') {
      chartData = generateMonthlyData();
    } else {
      chartData = generateYearlyData();
    }
    
    drawLineChart(canvas, chartData);
  }

  // Load branch table
  loadBranchTable();

  // Setup chart filter buttons
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.classList.remove('active');
    btn.addEventListener('click', function() {
      filterBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      
      currentChartFilter = this.getAttribute('data-filter');
      loadDashboardPage();
    });
  });

  // Set active filter button
  document.querySelector(`[data-filter="${currentChartFilter}"]`).classList.add('active');
}

function updateKPIs() {
  const data = getData();
  
  // Daily Sales
  const allDailySales = getAllDailySalesTotal();
  document.getElementById('dailySales').textContent = `₱${allDailySales.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`;

  // Inventory Value
  const inventoryValue = getTotalInventoryValue();
  document.getElementById('inventoryValue').textContent = `₱${inventoryValue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`;

  // Today's Transactions
  let totalTransactions = 0;
  data.branches.forEach(branch => {
    totalTransactions += getDailySales(branch.id).length;
  });
  document.getElementById('todayTransactions').textContent = totalTransactions.toString();

  // Low Stock Items
  const lowStock = getLowStockProducts();
  document.getElementById('lowStockCount').textContent = lowStock.length.toString();
}

function loadBranchTable() {
  const branches = getBranches();
  const tbody = document.getElementById('branchTable');
  tbody.innerHTML = '';

  branches.forEach(branch => {
    const totalSales = getBranchTotalSales(branch.id);
    const invValue = getBranchInventoryValue(branch.id);
    const orders = getDailySales(branch.id).length;

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${branch.name}</td>
      <td class="table-cell-currency">₱${totalSales.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
      <td class="table-cell-currency">₱${invValue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
      <td>${orders}</td>
      <td><span class="badge badge-success">Active</span></td>
    `;
    tbody.appendChild(row);
  });
}

function loadInventoryPage() {
  const data = getData();
  const tbody = document.getElementById('inventoryTable');
  tbody.innerHTML = '';

  const searchInput = document.getElementById('inventorySearch');
  const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';

  data.products.forEach(product => {
    if (searchTerm && !product.name.toLowerCase().includes(searchTerm)) {
      return;
    }

    const branch1Qty = getProductQuantityInBranch('branch-1', product.id);
    const branch2Qty = getProductQuantityInBranch('branch-2', product.id);
    const branch3Qty = getProductQuantityInBranch('branch-3', product.id);
    const totalQty = branch1Qty + branch2Qty + branch3Qty;

    const status = totalQty < 50 ? 'Low Stock' : 'In Stock';
    const statusBadge = totalQty < 50 ? 'badge-warning' : 'badge-success';

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${product.name}</td>
      <td>${branch1Qty}</td>
      <td>${branch2Qty}</td>
      <td>${branch3Qty}</td>
      <td><strong>${totalQty}</strong></td>
      <td><span class="badge ${statusBadge}">${status}</span></td>
    `;
    tbody.appendChild(row);
  });

  // Setup search filter
  if (searchInput) {
    searchInput.addEventListener('keyup', loadInventoryPage);
  }
}

function loadSalesPage() {
  const data = getData();
  const tbody = document.getElementById('salesTable');
  tbody.innerHTML = '';

  const branchFilter = document.getElementById('branchFilter');
  const paymentFilter = document.getElementById('paymentFilter');

  // Populate branch filter
  if (branchFilter.children.length === 1) {
    const branches = getBranches();
    branches.forEach(branch => {
      const option = document.createElement('option');
      option.value = branch.id;
      option.textContent = branch.name;
      branchFilter.appendChild(option);
    });

    branchFilter.addEventListener('change', loadSalesPage);
    paymentFilter.addEventListener('change', loadSalesPage);
  }

  const selectedBranch = branchFilter.value;
  const selectedPayment = paymentFilter.value;

  let filteredSales = data.sales;

  if (selectedBranch) {
    filteredSales = filteredSales.filter(s => s.branchId === selectedBranch);
  }

  if (selectedPayment) {
    filteredSales = filteredSales.filter(s => s.paymentMethod === selectedPayment);
  }

  // Sort by date descending
  filteredSales.sort((a, b) => new Date(b.date) - new Date(a.date));

  filteredSales.forEach(sale => {
    const date = new Date(sale.date);
    const itemCount = sale.items.length;
    const branchName = getBranchById(sale.branchId).name;
    const paymentMethod = sale.paymentMethod === 'cash' ? 'Cash' : 'GCash';

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${date.toLocaleDateString()} ${date.toLocaleTimeString()}</td>
      <td>${branchName}</td>
      <td>${itemCount} item${itemCount !== 1 ? 's' : ''}</td>
      <td class="table-cell-currency">₱${sale.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
      <td>${paymentMethod}</td>
      <td><span class="badge badge-success">${sale.status}</span></td>
    `;
    tbody.appendChild(row);
  });
}

function loadProductsPage() {
  const products = getProducts();
  const tbody = document.getElementById('productsTable');
  tbody.innerHTML = '';

  products.forEach(product => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><strong>${product.barcode}</strong></td>
      <td>${product.name}</td>
      <td class="table-cell-currency">₱${product.price.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
      <td>${product.category}</td>
      <td>
        <button class="btn btn-secondary btn-small">Edit</button>
        <button class="btn btn-danger btn-small">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function setupLogout() {
  const logoutBtn = document.getElementById('logoutBtn');
  logoutBtn.addEventListener('click', logout);
}

// Handle responsive canvas resizing
window.addEventListener('resize', function() {
  if (currentPage === 'dashboard') {
    const canvas = document.getElementById('salesChart');
    if (canvas) {
      canvas.width = canvas.parentElement.offsetWidth - 40;
      canvas.height = 300;
      loadDashboardPage();
    }
  }
});
