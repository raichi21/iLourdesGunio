// iLourSari - Storage Utilities

function getData() {
  const data = localStorage.getItem('ilousari-data');
  return data ? JSON.parse(data) : null;
}

function saveData(data) {
  localStorage.setItem('ilousari-data', JSON.stringify(data));
}

// Product functions
function getProducts() {
  const data = getData();
  return data ? data.products : [];
}

function getProductByBarcode(barcode) {
  const products = getProducts();
  return products.find(p => p.barcode === barcode);
}

function getProductById(productId) {
  const products = getProducts();
  return products.find(p => p.id === productId);
}

// Inventory functions
function getInventoryByBranch(branchId) {
  const data = getData();
  if (!data) return [];
  
  return data.inventory.filter(inv => inv.branchId === branchId);
}

function getInventoryItem(branchId, productId) {
  const data = getData();
  if (!data) return null;
  
  return data.inventory.find(inv => inv.branchId === branchId && inv.productId === productId);
}

function updateInventory(branchId, productId, quantity) {
  const data = getData();
  if (!data) return false;

  const invItem = data.inventory.find(inv => inv.branchId === branchId && inv.productId === productId);
  if (invItem) {
    invItem.quantity = Math.max(0, quantity);
    saveData(data);
    return true;
  }
  return false;
}

function getProductQuantityInBranch(branchId, productId) {
  const invItem = getInventoryItem(branchId, productId);
  return invItem ? invItem.quantity : 0;
}

// Branch functions
function getBranches() {
  const data = getData();
  return data ? data.branches : [];
}

function getBranchById(branchId) {
  const branches = getBranches();
  return branches.find(b => b.id === branchId);
}

function getAllBranchInventoryStatus() {
  const data = getData();
  if (!data) return [];

  return data.products.map(product => {
    const branches = data.branches.map(branch => {
      const invItem = data.inventory.find(inv => inv.branchId === branch.id && inv.productId === product.id);
      return {
        branchId: branch.id,
        branchName: branch.name,
        quantity: invItem ? invItem.quantity : 0
      };
    });

    return {
      productId: product.id,
      productName: product.name,
      branches: branches
    };
  });
}

// Sales functions
function addSale(sale) {
  const data = getData();
  if (!data) return false;

  const newSale = {
    id: `sale-${Date.now()}`,
    ...sale,
    date: new Date().toISOString()
  };

  data.sales.push(newSale);
  
  // Update inventory
  sale.items.forEach(item => {
    updateInventory(sale.branchId, item.productId, getProductQuantityInBranch(sale.branchId, item.productId) - item.quantity);
  });

  saveData(data);
  return newSale;
}

function getSalesByBranch(branchId) {
  const data = getData();
  if (!data) return [];

  return data.sales.filter(sale => sale.branchId === branchId);
}

function getDailySales(branchId) {
  const today = new Date().toDateString();
  const sales = getSalesByBranch(branchId);

  return sales.filter(sale => new Date(sale.date).toDateString() === today);
}

function getDailySalesTotal(branchId) {
  const sales = getDailySales(branchId);
  return sales.reduce((total, sale) => total + sale.total, 0);
}

function getAllDailySalesTotal() {
  const data = getData();
  if (!data) return 0;

  const today = new Date().toDateString();
  const todaysSales = data.sales.filter(sale => new Date(sale.date).toDateString() === today);

  return todaysSales.reduce((total, sale) => total + sale.total, 0);
}

// Orders functions
function addOrder(order) {
  const data = getData();
  if (!data) return false;

  const newOrder = {
    id: `order-${Date.now()}`,
    ...order,
    date: new Date().toISOString()
  };

  data.orders.push(newOrder);
  saveData(data);
  return newOrder;
}

function getOrderById(orderId) {
  const data = getData();
  if (!data) return null;

  return data.orders.find(o => o.id === orderId);
}

function getOrdersByCustomer(customerId) {
  const data = getData();
  if (!data) return [];

  return data.orders.filter(o => o.customerId === customerId);
}

function updateOrder(orderId, updates) {
  const data = getData();
  if (!data) return false;

  const order = data.orders.find(o => o.id === orderId);
  if (order) {
    Object.assign(order, updates);
    saveData(data);
    return true;
  }
  return false;
}

// Stats functions
function getTotalInventoryValue() {
  const data = getData();
  if (!data) return 0;

  let total = 0;
  data.inventory.forEach(inv => {
    const product = data.products.find(p => p.id === inv.productId);
    if (product) {
      total += product.price * inv.quantity;
    }
  });

  return total;
}

function getLowStockProducts(threshold = 50) {
  const data = getData();
  if (!data) return [];

  return data.products.filter(product => {
    const totalQuantity = data.inventory
      .filter(inv => inv.productId === product.id)
      .reduce((sum, inv) => sum + inv.quantity, 0);
    
    return totalQuantity < threshold;
  });
}

function getBranchTotalSales(branchId) {
  const sales = getSalesByBranch(branchId);
  return sales.reduce((total, sale) => total + sale.total, 0);
}

function getBranchInventoryValue(branchId) {
  const data = getData();
  if (!data) return 0;

  let total = 0;
  data.inventory.forEach(inv => {
    if (inv.branchId === branchId) {
      const product = data.products.find(p => p.id === inv.productId);
      if (product) {
        total += product.price * inv.quantity;
      }
    }
  });

  return total;
}
