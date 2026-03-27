// ============================================================
// admin.js — Admin Panel JavaScript
// ============================================================
// Handles:
//   1. Login form submission → stores JWT token
//   2. Loading & displaying messages from the API
//   3. Marking messages as read
//   4. Deleting messages (with confirmation modal)
//   5. Live search filtering
//   6. Session persistence (stays logged in on refresh)

// ─── API BASE URL ─────────────────────────────────────────────
// Since admin.js is served from /admin/, the API is at /api/
const API = '/api';

// ─── DOM Elements ────────────────────────────────────────────
// Login screen elements
const loginScreen   = document.getElementById('loginScreen');
const loginForm     = document.getElementById('loginForm');
const adminUsername = document.getElementById('adminUsername');
const adminPassword = document.getElementById('adminPassword');
const loginError    = document.getElementById('loginError');
const loginBtn      = document.getElementById('loginBtn');
const loginBtnText  = document.getElementById('loginBtnText');
const loginBtnLoader= document.getElementById('loginBtnLoader');
const togglePass    = document.getElementById('togglePassword');

// Dashboard elements
const dashboard     = document.getElementById('dashboard');
const logoutBtn     = document.getElementById('logoutBtn');
const refreshBtn    = document.getElementById('refreshBtn');
const searchInput   = document.getElementById('searchInput');
const messagesGrid  = document.getElementById('messagesGrid');
const loadingState  = document.getElementById('loadingState');
const emptyState    = document.getElementById('emptyState');
const noResultsState= document.getElementById('noResultsState');
const msgBadge      = document.getElementById('msgBadge');
const totalMsgCount = document.getElementById('totalMsgCount');
const unreadMsgCount= document.getElementById('unreadMsgCount');

// Delete modal elements
const deleteModal   = document.getElementById('deleteModal');
const modalCancel   = document.getElementById('modalCancel');
const modalConfirm  = document.getElementById('modalConfirm');

// ─── State ───────────────────────────────────────────────────
let allMessages    = []; // All messages from the server
let deleteTargetId = null; // ID of message being deleted

// ─── UTILITIES ───────────────────────────────────────────────

// Get the stored auth token from localStorage
function getToken() {
  return localStorage.getItem('admin_token');
}

// Save token to localStorage (persists across page refreshes)
function saveToken(token) {
  localStorage.setItem('admin_token', token);
}

// Remove token (logout)
function removeToken() {
  localStorage.removeItem('admin_token');
}

// Format a date string nicely
function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Get initials from a name (e.g. "John Doe" → "JD")
function getInitials(name) {
  return name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
}

// Show/hide the login screen vs dashboard
function showDashboard() {
  loginScreen.classList.add('hidden');
  dashboard.classList.remove('hidden');
}

function showLogin() {
  loginScreen.classList.remove('hidden');
  dashboard.classList.add('hidden');
}

// ─── ON PAGE LOAD: Check if already logged in ─────────────────
window.addEventListener('DOMContentLoaded', () => {
  const token = getToken();
  if (token) {
    // Token exists — try to load messages (token will be validated by server)
    showDashboard();
    loadMessages();
  } else {
    showLogin();
  }
});

// ─── PASSWORD VISIBILITY TOGGLE ───────────────────────────────
togglePass && togglePass.addEventListener('click', () => {
  const type = adminPassword.type === 'password' ? 'text' : 'password';
  adminPassword.type = type;
  togglePass.textContent = type === 'password' ? '👁️' : '🙈';
});

// ─── LOGIN FORM ───────────────────────────────────────────────
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const username = adminUsername.value.trim();
  const password = adminPassword.value.trim();

  if (!username || !password) {
    showLoginError('Please enter both username and password.');
    return;
  }

  // Show loading state
  loginBtn.disabled    = true;
  loginBtnText.classList.add('hidden');
  loginBtnLoader.classList.remove('hidden');
  loginError.classList.add('hidden');

  try {
    const response = await fetch(`${API}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (data.success && data.token) {
      saveToken(data.token); // Store token
      showDashboard();
      loadMessages();
    } else {
      showLoginError(data.message || 'Login failed. Check your credentials.');
    }
  } catch (err) {
    showLoginError('Cannot connect to server. Make sure it is running.');
  } finally {
    loginBtn.disabled = false;
    loginBtnText.classList.remove('hidden');
    loginBtnLoader.classList.add('hidden');
  }
});

function showLoginError(msg) {
  loginError.textContent = msg;
  loginError.classList.remove('hidden');
}

// ─── LOGOUT ──────────────────────────────────────────────────
logoutBtn.addEventListener('click', () => {
  removeToken();
  showLogin();
  loginForm.reset();
  loginError.classList.add('hidden');
});

// ─── LOAD MESSAGES ────────────────────────────────────────────
async function loadMessages() {
  const token = getToken();
  if (!token) { showLogin(); return; }

  // Show loading
  loadingState.classList.remove('hidden');
  emptyState.classList.add('hidden');
  noResultsState.classList.add('hidden');
  messagesGrid.innerHTML = '';

  try {
    const response = await fetch(`${API}/admin/messages`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.status === 401) {
      // Token expired or invalid
      removeToken();
      showLogin();
      return;
    }

    const data = await response.json();

    if (data.success) {
      allMessages = data.messages;
      updateStats();
      renderMessages(allMessages);
    } else {
      showError('Failed to load messages: ' + data.message);
    }
  } catch (err) {
    showError('Cannot connect to server. Is the backend running?');
  } finally {
    loadingState.classList.add('hidden');
  }
}

// Update stat counts in header
function updateStats() {
  const total  = allMessages.length;
  const unread = allMessages.filter(m => !m.isRead).length;

  totalMsgCount.textContent  = total;
  unreadMsgCount.textContent = unread;
  msgBadge.textContent       = total;
}

function showError(msg) {
  messagesGrid.innerHTML = `
    <div style="grid-column:1/-1; text-align:center; padding:3rem; color:#f87171;">
      ⚠️ ${msg}
    </div>`;
}

// Render message cards to the DOM
function renderMessages(messages) {
  messagesGrid.innerHTML = '';

  if (messages.length === 0) {
    if (searchInput.value.trim()) {
      noResultsState.classList.remove('hidden');
    } else {
      emptyState.classList.remove('hidden');
    }
    return;
  }

  emptyState.classList.add('hidden');
  noResultsState.classList.add('hidden');

  messages.forEach(msg => {
    const card = createMessageCard(msg);
    messagesGrid.appendChild(card);
  });
}

// Create a single message card element
function createMessageCard(msg) {
  const card = document.createElement('div');
  card.classList.add('msg-card');
  if (!msg.isRead) card.classList.add('unread');

  card.setAttribute('data-id', msg._id);

  card.innerHTML = `
    <div class="msg-card-header">
      <div class="msg-avatar">${getInitials(msg.username)}</div>
      <div class="msg-user-info">
        <div class="msg-username">${escapeHtml(msg.username)}</div>
        <div class="msg-email">${escapeHtml(msg.email)}</div>
      </div>
      <div class="msg-badges">
        ${!msg.isRead ? '<span class="badge-unread">New</span>' : ''}
        <span class="msg-date">${formatDate(msg.createdAt)}</span>
      </div>
    </div>
    <div class="msg-body">${escapeHtml(msg.message)}</div>
    <div class="msg-actions">
      <button class="btn-read" data-id="${msg._id}" ${msg.isRead ? 'disabled title="Already read"' : 'title="Mark as read"'}>
        ✅ ${msg.isRead ? 'Read' : 'Mark Read'}
      </button>
      <button class="btn-delete" data-id="${msg._id}" title="Delete this message">
        🗑️ Delete
      </button>
    </div>
  `;

  // Mark as read button
  const readBtn = card.querySelector('.btn-read');
  readBtn.addEventListener('click', () => markAsRead(msg._id, card, readBtn));

  // Delete button
  const delBtn = card.querySelector('.btn-delete');
  delBtn.addEventListener('click', () => openDeleteModal(msg._id));

  return card;
}

// Escape HTML to prevent XSS injection from user messages
function escapeHtml(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// ─── MARK AS READ ─────────────────────────────────────────────
async function markAsRead(id, card, btn) {
  const token = getToken();
  btn.disabled = true;
  btn.textContent = '...';

  try {
    const response = await fetch(`${API}/admin/messages/${id}/read`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.ok) {
      // Update local state
      const msg = allMessages.find(m => m._id === id);
      if (msg) msg.isRead = true;

      // Update the card visually
      card.classList.remove('unread');
      const badge = card.querySelector('.badge-unread');
      if (badge) badge.remove();
      btn.textContent = '✅ Read';
      btn.disabled    = true;

      updateStats();
    }
  } catch (err) {
    btn.textContent = '✅ Mark Read';
    btn.disabled    = false;
  }
}

// ─── DELETE MESSAGE ───────────────────────────────────────────
function openDeleteModal(id) {
  deleteTargetId = id;
  deleteModal.classList.remove('hidden');
}

function closeDeleteModal() {
  deleteTargetId = null;
  deleteModal.classList.add('hidden');
}

modalCancel.addEventListener('click', closeDeleteModal);

// Close modal if clicking outside it
deleteModal.addEventListener('click', (e) => {
  if (e.target === deleteModal) closeDeleteModal();
});

modalConfirm.addEventListener('click', async () => {
  if (!deleteTargetId) return;

  const token = getToken();
  modalConfirm.textContent = 'Deleting...';
  modalConfirm.disabled    = true;

  try {
    const response = await fetch(`${API}/admin/messages/${deleteTargetId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.ok) {
      // Remove from local state
      allMessages = allMessages.filter(m => m._id !== deleteTargetId);
      updateStats();

      // Remove the card from DOM with animation
      const card = document.querySelector(`[data-id="${deleteTargetId}"]`);
      if (card) {
        card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        card.style.opacity    = '0';
        card.style.transform  = 'scale(0.9)';
        setTimeout(() => {
          card.remove();
          // Check if grid is now empty
          if (allMessages.length === 0) {
            emptyState.classList.remove('hidden');
          }
        }, 300);
      }

      // Apply current search filter to re-render
      const query = searchInput.value.trim().toLowerCase();
      if (query) filterMessages(query);
    }
  } catch (err) {
    alert('Failed to delete. Please try again.');
  } finally {
    closeDeleteModal();
    modalConfirm.textContent = 'Delete';
    modalConfirm.disabled    = false;
  }
});

// ─── REFRESH ─────────────────────────────────────────────────
refreshBtn.addEventListener('click', () => {
  searchInput.value = '';
  loadMessages();
});

// ─── LIVE SEARCH ─────────────────────────────────────────────
searchInput.addEventListener('input', () => {
  const query = searchInput.value.trim().toLowerCase();
  filterMessages(query);
});

function filterMessages(query) {
  noResultsState.classList.add('hidden');
  emptyState.classList.add('hidden');

  if (!query) {
    renderMessages(allMessages);
    return;
  }

  const filtered = allMessages.filter(msg =>
    msg.username.toLowerCase().includes(query) ||
    msg.email.toLowerCase().includes(query) ||
    msg.message.toLowerCase().includes(query)
  );

  renderMessages(filtered);
}
