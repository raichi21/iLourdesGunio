// iLourSari - Authentication Module

function login(email, password) {
  try {
    const data = getData();
    if (!data) {
      return { success: false, error: 'System data not initialized' };
    }

    const user = data.users.find(u => u.email === email && u.password === password);

    if (!user) {
      return { success: false, error: 'Invalid email or password' };
    }

    // Store session
    const session = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      branch: user.branch || null,
      loginTime: new Date().toISOString()
    };

    localStorage.setItem('ilousari-session', JSON.stringify(session));
    return { success: true, user: session };
  } catch (error) {
    console.error('[v0] Login error:', error);
    return { success: false, error: 'Login failed' };
  }
}

function logout() {
  localStorage.removeItem('ilousari-session');
  window.location.href = 'login.html';
}

function getCurrentSession() {
  const session = localStorage.getItem('ilousari-session');
  return session ? JSON.parse(session) : null;
}

function isAuthenticated() {
  return getCurrentSession() !== null;
}

function checkAuth() {
  if (!isAuthenticated()) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

function getUserRole() {
  const session = getCurrentSession();
  return session ? session.role : null;
}

function redirectByRole() {
  const role = getUserRole();
  if (!role) {
    window.location.href = 'login.html';
    return;
  }

  switch (role) {
    case 'admin':
      window.location.href = 'dashboard-admin.html';
      break;
    case 'cashier':
      window.location.href = 'dashboard-cashier.html';
      break;
    case 'staff':
      window.location.href = 'dashboard-staff.html';
      break;
    case 'customer':
      window.location.href = 'dashboard-customer.html';
      break;
    default:
      window.location.href = 'login.html';
  }
}

function getUser() {
  const data = getData();
  const session = getCurrentSession();
  
  if (!data || !session) return null;
  
  return data.users.find(u => u.id === session.userId);
}
