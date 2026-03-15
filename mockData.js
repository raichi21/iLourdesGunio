// iLourSari - Mock Data Initialization

const MOCK_DATA = {
  users: [
    {
      id: 'admin-1',
      email: 'admin@isari.com',
      password: 'admin123',
      name: 'John Admin',
      role: 'admin',
      branch: 'Main Branch'
    },
    {
      id: 'cashier-1',
      email: 'cashier@isari.com',
      password: 'cashier123',
      name: 'Maria Cashier',
      role: 'cashier',
      branch: 'Main Branch'
    },
    {
      id: 'cashier-2',
      email: 'cashier2@isari.com',
      password: 'cashier123',
      name: 'Juan Cashier',
      role: 'cashier',
      branch: '2nd Branch'
    },
    {
      id: 'staff-1',
      email: 'staff@isari.com',
      password: 'staff123',
      name: 'Rosa Staff',
      role: 'staff',
      branch: 'Main Branch'
    },
    {
      id: 'customer-1',
      email: 'customer@isari.com',
      password: 'customer123',
      name: 'Ana Customer',
      role: 'customer'
    }
  ],

  branches: [
    {
      id: 'branch-1',
      name: 'Main Branch',
      address: '123 Main Street, City',
      contact: '555-0001'
    },
    {
      id: 'branch-2',
      name: '2nd Branch',
      address: '456 Second Ave, City',
      contact: '555-0002'
    },
    {
      id: 'branch-3',
      name: '3rd Branch',
      address: '789 Third Road, City',
      contact: '555-0003'
    }
  ],

  products: [
    {
      id: 'prod-1',
      barcode: '001',
      name: 'Rice (1kg)',
      price: 45.00,
      category: 'Grains',
      image: '🌾'
    },
    {
      id: 'prod-2',
      barcode: '002',
      name: 'Cooking Oil (500ml)',
      price: 120.00,
      category: 'Oils',
      image: '🍶'
    },
    {
      id: 'prod-3',
      barcode: '003',
      name: 'Sugar (1kg)',
      price: 55.00,
      category: 'Sweeteners',
      image: '🍯'
    },
    {
      id: 'prod-4',
      barcode: '004',
      name: 'Flour (1kg)',
      price: 40.00,
      category: 'Grains',
      image: '🌾'
    },
    {
      id: 'prod-5',
      barcode: '005',
      name: 'Salt (500g)',
      price: 15.00,
      category: 'Seasonings',
      image: '🧂'
    },
    {
      id: 'prod-6',
      barcode: '006',
      name: 'Canned Milk (400g)',
      price: 35.00,
      category: 'Dairy',
      image: '🥛'
    },
    {
      id: 'prod-7',
      barcode: '007',
      name: 'Instant Noodles (pack of 5)',
      price: 30.00,
      category: 'Noodles',
      image: '🍜'
    },
    {
      id: 'prod-8',
      barcode: '008',
      name: 'Coffee (100g)',
      price: 80.00,
      category: 'Beverages',
      image: '☕'
    },
    {
      id: 'prod-9',
      barcode: '009',
      name: 'Soap Bar (pack of 3)',
      price: 45.00,
      category: 'Personal Care',
      image: '🧼'
    },
    {
      id: 'prod-10',
      barcode: '010',
      name: 'Shampoo (500ml)',
      price: 60.00,
      category: 'Personal Care',
      image: '🧴'
    }
  ],

  inventory: [
    // Main Branch
    { branchId: 'branch-1', productId: 'prod-1', quantity: 150 },
    { branchId: 'branch-1', productId: 'prod-2', quantity: 80 },
    { branchId: 'branch-1', productId: 'prod-3', quantity: 120 },
    { branchId: 'branch-1', productId: 'prod-4', quantity: 100 },
    { branchId: 'branch-1', productId: 'prod-5', quantity: 200 },
    { branchId: 'branch-1', productId: 'prod-6', quantity: 90 },
    { branchId: 'branch-1', productId: 'prod-7', quantity: 110 },
    { branchId: 'branch-1', productId: 'prod-8', quantity: 60 },
    { branchId: 'branch-1', productId: 'prod-9', quantity: 140 },
    { branchId: 'branch-1', productId: 'prod-10', quantity: 75 },

    // 2nd Branch
    { branchId: 'branch-2', productId: 'prod-1', quantity: 120 },
    { branchId: 'branch-2', productId: 'prod-2', quantity: 70 },
    { branchId: 'branch-2', productId: 'prod-3', quantity: 100 },
    { branchId: 'branch-2', productId: 'prod-4', quantity: 80 },
    { branchId: 'branch-2', productId: 'prod-5', quantity: 180 },
    { branchId: 'branch-2', productId: 'prod-6', quantity: 85 },
    { branchId: 'branch-2', productId: 'prod-7', quantity: 95 },
    { branchId: 'branch-2', productId: 'prod-8', quantity: 50 },
    { branchId: 'branch-2', productId: 'prod-9', quantity: 120 },
    { branchId: 'branch-2', productId: 'prod-10', quantity: 65 },

    // 3rd Branch
    { branchId: 'branch-3', productId: 'prod-1', quantity: 130 },
    { branchId: 'branch-3', productId: 'prod-2', quantity: 75 },
    { branchId: 'branch-3', productId: 'prod-3', quantity: 110 },
    { branchId: 'branch-3', productId: 'prod-4', quantity: 90 },
    { branchId: 'branch-3', productId: 'prod-5', quantity: 190 },
    { branchId: 'branch-3', productId: 'prod-6', quantity: 80 },
    { branchId: 'branch-3', productId: 'prod-7', quantity: 100 },
    { branchId: 'branch-3', productId: 'prod-8', quantity: 55 },
    { branchId: 'branch-3', productId: 'prod-9', quantity: 130 },
    { branchId: 'branch-3', productId: 'prod-10', quantity: 70 }
  ],

  sales: [
    {
      id: 'sale-1',
      date: new Date().toISOString(),
      branchId: 'branch-1',
      cashierId: 'cashier-1',
      items: [
        { productId: 'prod-1', quantity: 2, price: 45.00, subtotal: 90.00 },
        { productId: 'prod-2', quantity: 1, price: 120.00, subtotal: 120.00 }
      ],
      total: 210.00,
      paymentMethod: 'cash',
      status: 'completed'
    },
    {
      id: 'sale-2',
      date: new Date().toISOString(),
      branchId: 'branch-1',
      cashierId: 'cashier-1',
      items: [
        { productId: 'prod-3', quantity: 1, price: 55.00, subtotal: 55.00 },
        { productId: 'prod-6', quantity: 2, price: 35.00, subtotal: 70.00 }
      ],
      total: 125.00,
      paymentMethod: 'gcash',
      status: 'completed'
    }
  ],

  orders: [
    {
      id: 'order-1',
      customerId: 'customer-1',
      date: new Date().toISOString(),
      branchId: 'branch-1',
      items: [
        { productId: 'prod-1', quantity: 3 },
        { productId: 'prod-6', quantity: 2 }
      ],
      total: 205.00,
      status: 'pending',
      paymentMethod: 'cash',
      pickupDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
    }
  ]
};

function initializeData() {
  const existingData = localStorage.getItem('ilousari-data');
  if (!existingData) {
    localStorage.setItem('ilousari-data', JSON.stringify(MOCK_DATA));
    console.log('[v0] Data initialized in localStorage');
  }
}

function getData() {
  const data = localStorage.getItem('ilousari-data');
  return data ? JSON.parse(data) : null;
}

function saveData(data) {
  localStorage.setItem('ilousari-data', JSON.stringify(data));
}

// Initialize on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeData);
} else {
  initializeData();
}
