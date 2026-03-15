// iLourSari - Notifications Module

class NotificationManager {
  constructor() {
    this.notifications = [];
    this.maxNotifications = 10;
    this.loadNotifications();
  }

  addNotification(type, title, message, icon = 'fas fa-info-circle') {
    const notification = {
      id: Date.now(),
      type: type, // 'info', 'success', 'warning', 'danger'
      title: title,
      message: message,
      icon: icon,
      timestamp: new Date(),
      read: false
    };

    this.notifications.unshift(notification);

    // Keep only recent notifications
    if (this.notifications.length > this.maxNotifications) {
      this.notifications = this.notifications.slice(0, this.maxNotifications);
    }

    this.saveNotifications();
    this.updateNotificationBell();
    return notification;
  }

  getUnreadCount() {
    return this.notifications.filter(n => !n.read).length;
  }

  markAsRead(id) {
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
      this.saveNotifications();
      this.updateNotificationBell();
    }
  }

  markAllAsRead() {
    this.notifications.forEach(n => n.read = true);
    this.saveNotifications();
    this.updateNotificationBell();
  }

  clearAll() {
    this.notifications = [];
    this.saveNotifications();
    this.updateNotificationBell();
  }

  getNotifications() {
    return this.notifications;
  }

  saveNotifications() {
    localStorage.setItem('ilousari-notifications', JSON.stringify(this.notifications));
  }

  loadNotifications() {
    const saved = localStorage.getItem('ilousari-notifications');
    if (saved) {
      this.notifications = JSON.parse(saved);
    }
  }

  updateNotificationBell() {
    const unreadCount = this.getUnreadCount();
    const bellBtn = document.getElementById('notificationBtn');
    const badge = bellBtn ? bellBtn.querySelector('.notification-badge') : null;

    if (bellBtn) {
      if (unreadCount > 0) {
        if (!badge) {
          const newBadge = document.createElement('span');
          newBadge.className = 'notification-badge';
          newBadge.textContent = unreadCount;
          bellBtn.appendChild(newBadge);
        } else {
          badge.textContent = unreadCount;
        }
      } else if (badge) {
        badge.remove();
      }
    }
  }
}

let notificationManager = new NotificationManager();

// Initialize notification popup
function initializeNotificationPanel() {
  const notificationBtn = document.getElementById('notificationBtn');
  if (!notificationBtn) return;

  notificationBtn.addEventListener('click', function() {
    const panel = document.getElementById('notificationPanel');
    if (panel) {
      panel.classList.toggle('hidden');
    }
  });

  // Close panel when clicking outside
  document.addEventListener('click', function(e) {
    const panel = document.getElementById('notificationPanel');
    const btn = document.getElementById('notificationBtn');
    if (panel && btn && !panel.contains(e.target) && !btn.contains(e.target)) {
      panel.classList.add('hidden');
    }
  });
}

function renderNotificationPanel() {
  let panelHTML = `
    <div class="notification-header">
      <h3>Notifications</h3>
      <button class="btn-icon" id="clearNotifications" title="Clear All">
        <i class="fas fa-trash"></i>
      </button>
    </div>
    <div class="notification-list">
  `;

  const notifications = notificationManager.getNotifications();

  if (notifications.length === 0) {
    panelHTML += '<div class="notification-empty">No notifications yet</div>';
  } else {
    notifications.forEach(notif => {
      const typeClass = `notification-${notif.type}`;
      const readClass = notif.read ? 'notification-read' : 'notification-unread';
      const timeAgo = getTimeAgo(notif.timestamp);

      panelHTML += `
        <div class="notification-item ${typeClass} ${readClass}" data-id="${notif.id}">
          <div class="notification-icon">
            <i class="${notif.icon}"></i>
          </div>
          <div class="notification-content">
            <div class="notification-title">${notif.title}</div>
            <div class="notification-message">${notif.message}</div>
            <div class="notification-time">${timeAgo}</div>
          </div>
          <button class="notification-close" data-id="${notif.id}">
            <i class="fas fa-times"></i>
          </button>
        </div>
      `;
    });
  }

  panelHTML += `
    </div>
    <div class="notification-footer">
      <button class="btn btn-secondary btn-small" id="markAllRead">Mark all as read</button>
    </div>
  `;

  const panel = document.getElementById('notificationPanel');
  if (panel) {
    panel.innerHTML = panelHTML;

    // Setup event listeners
    document.querySelectorAll('.notification-item').forEach(item => {
      item.addEventListener('click', function() {
        const id = parseInt(this.getAttribute('data-id'));
        notificationManager.markAsRead(id);
        renderNotificationPanel();
      });
    });

    document.querySelectorAll('.notification-close').forEach(btn => {
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        const id = parseInt(this.getAttribute('data-id'));
        notificationManager.notifications = notificationManager.notifications.filter(n => n.id !== id);
        notificationManager.saveNotifications();
        notificationManager.updateNotificationBell();
        renderNotificationPanel();
      });
    });

    const clearBtn = document.getElementById('clearNotifications');
    if (clearBtn) {
      clearBtn.addEventListener('click', function() {
        notificationManager.clearAll();
        renderNotificationPanel();
      });
    }

    const markAllReadBtn = document.getElementById('markAllRead');
    if (markAllReadBtn) {
      markAllReadBtn.addEventListener('click', function() {
        notificationManager.markAllAsRead();
        renderNotificationPanel();
      });
    }
  }
}

function getTimeAgo(date) {
  const now = new Date();
  const diff = now - new Date(date);
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  
  return new Date(date).toLocaleDateString();
}

// Generate sample notifications for demo
function generateSampleNotifications() {
  const existingNotifs = notificationManager.getNotifications();
  if (existingNotifs.length === 0) {
    notificationManager.addNotification('info', 'Welcome', 'You have logged in successfully', 'fas fa-sign-in-alt');
    notificationManager.addNotification('warning', 'Low Stock Alert', '5 products are running low on inventory', 'fas fa-exclamation-triangle');
    notificationManager.addNotification('success', 'Sales Update', 'Daily sales target reached at 12:30 PM', 'fas fa-check-circle');
  }
}
