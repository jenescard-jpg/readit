/* ═══════════════════════════════════════════════════════════════════════════
   READIT – Frontend JavaScript
   ═══════════════════════════════════════════════════════════════════════════ */

'use strict';

// ─── State ────────────────────────────────────────────────────────────────────
const state = {
  user: getCookie('bindas_user') || null,
  votes: JSON.parse(localStorage.getItem('bindas_votes') || '{}'),
  saved: JSON.parse(localStorage.getItem('bindas_saved') || '[]'),
  joined: JSON.parse(localStorage.getItem('bindas_joined') || '[]'),
  darkMode: localStorage.getItem('bindas_dark') === 'true',
  currentPostType: 'text',
  selectedSubreddit: null,
};

// ─── Cookie helpers ───────────────────────────────────────────────────────────
function getCookie(name) {
  const m = document.cookie.match('(?:^|;)\\s*' + name + '=([^;]*)');
  return m ? decodeURIComponent(m[1]) : null;
}

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initDarkMode();
  initVotes();
  initSaved();
  initJoined();
  initDropdownClose();
  initKeyboardShortcuts();
  addDarkToggle();
  updateNavUser();
  animatePosts();
});

// ─── Dark Mode ────────────────────────────────────────────────────────────────
function initDarkMode() {
  if (state.darkMode) document.documentElement.setAttribute('data-theme', 'dark');
}

function toggleDarkMode() {
  state.darkMode = !state.darkMode;
  localStorage.setItem('bindas_dark', state.darkMode);
  document.documentElement.setAttribute('data-theme', state.darkMode ? 'dark' : '');
  const btn = document.getElementById('darkToggle');
  if (btn) btn.textContent = state.darkMode ? '☀️' : '🌙';
  showToast(state.darkMode ? 'Dark mode on' : 'Light mode on');
}

function addDarkToggle() {
  const navRight = document.querySelector('.nav-right');
  if (!navRight) return;
  const btn = document.createElement('button');
  btn.className = 'dark-toggle nav-icon-btn';
  btn.id = 'darkToggle';
  btn.title = 'Toggle dark mode';
  btn.textContent = state.darkMode ? '☀️' : '🌙';
  btn.onclick = toggleDarkMode;
  navRight.insertBefore(btn, navRight.firstChild);
}

// ─── Update Navbar User ───────────────────────────────────────────────────────
function updateNavUser() {
  // Navbar reflects server-rendered state via cookie
}

// ─── Vote System ──────────────────────────────────────────────────────────────
function initVotes() {
  document.querySelectorAll('.vote-btn').forEach(btn => {
    const id = btn.dataset.id;
    const type = btn.dataset.type;
    const key = `${type}_${id}`;
    const action = btn.dataset.action;
    const vote = state.votes[key];
    if (vote === action) {
      btn.classList.add('voted');
      // Color the score
      const scoreEl = btn.closest('.vote-col, .vote-buttons')?.querySelector('.vote-score');
      if (scoreEl) scoreEl.classList.add(action === 'up' ? 'upvoted' : 'downvoted');
    }
    btn.addEventListener('click', () => handleVote(btn, id, type, action));
  });
}

async function handleVote(btn, id, type, action) {
  const key = `${type}_${id}`;
  const prevVote = state.votes[key];
  const col = btn.closest('.vote-col, .vote-buttons');
  const scoreEl = col?.querySelector('.vote-score');
  const upBtn = col?.querySelector('.upvote');
  const downBtn = col?.querySelector('.downvote');

  // Optimistic UI
  let delta = 0;
  if (prevVote === action) {
    // Toggle off
    state.votes[key] = null;
    btn.classList.remove('voted');
    if (scoreEl) scoreEl.classList.remove('upvoted', 'downvoted');
    delta = action === 'up' ? -1 : 1;
  } else {
    // New vote or change
    if (prevVote) {
      // Remove old vote highlight
      const oldBtn = col?.querySelector(`.${prevVote === 'up' ? 'upvote' : 'downvote'}`);
      if (oldBtn) oldBtn.classList.remove('voted');
      delta = action === 'up' ? 2 : -2;
    } else {
      delta = action === 'up' ? 1 : -1;
    }
    state.votes[key] = action;
    btn.classList.add('voted');
    if (scoreEl) {
      scoreEl.classList.remove('upvoted', 'downvoted');
      scoreEl.classList.add(action === 'up' ? 'upvoted' : 'downvoted');
    }
  }

  // Update score display
  if (scoreEl) {
    const current = parseScore(scoreEl.textContent);
    scoreEl.textContent = formatNumber(current + delta);
  }

  localStorage.setItem('bindas_votes', JSON.stringify(state.votes));

  // API call
  try {
    const res = await fetch('/api/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, type, action })
    });
    if (res.ok) {
      const data = await res.json();
      if (scoreEl) scoreEl.textContent = formatNumber(data.score);
    }
  } catch (e) {
    // Silently fail - optimistic UI already applied
  }
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
function openAuthModal(mode = 'login') {
  const modal = document.getElementById('authModal');
  if (!modal) return;
  modal.style.display = 'flex';
  setTimeout(() => modal.style.opacity = '1', 10);
  switchAuth(mode);
  document.body.style.overflow = 'hidden';
}

function switchAuth(mode) {
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  if (!loginForm || !signupForm) return;
  if (mode === 'login') {
    loginForm.style.display = 'block';
    signupForm.style.display = 'none';
  } else {
    loginForm.style.display = 'none';
    signupForm.style.display = 'block';
  }
}

async function submitLogin() {
  const username = document.getElementById('loginUsername')?.value?.trim();
  const password = document.getElementById('loginPassword')?.value;
  if (!username || !password) { showToast('Please fill in all fields', 'error'); return; }
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (res.ok) {
      state.user = data.username;
      showToast(`Welcome back, ${data.username}! 👋`, 'success');
      closeModal('authModal');
      setTimeout(() => location.reload(), 800);
    } else {
      showToast(data.error || 'Login failed', 'error');
    }
  } catch (e) {
    showToast('Network error. Please try again.', 'error');
  }
}

async function submitSignup() {
  const email = document.getElementById('signupEmail')?.value?.trim();
  const username = document.getElementById('signupUsername')?.value?.trim();
  const password = document.getElementById('signupPassword')?.value;
  if (!email || !username || !password) { showToast('Please fill in all fields', 'error'); return; }
  if (username.length < 3) { showToast('Username must be at least 3 characters', 'error'); return; }
  if (password.length < 6) { showToast('Password must be at least 6 characters', 'error'); return; }
  try {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });
    const data = await res.json();
    if (res.ok) {
      state.user = data.username;
      showToast(`Welcome to BINDAS, ${data.username}! 🎉`, 'success');
      closeModal('authModal');
      setTimeout(() => location.reload(), 800);
    } else {
      showToast(data.error || 'Sign up failed', 'error');
    }
  } catch (e) {
    showToast('Network error. Please try again.', 'error');
  }
}

async function logout() {
  await fetch('/api/auth/logout', { method: 'POST' });
  state.user = null;
  showToast('You have been logged out', 'success');
  setTimeout(() => location.reload(), 600);
}

function socialLogin(provider) {
  showToast(`${provider} login is not available in demo mode`, 'error');
}

// ─── Create Post Modal ────────────────────────────────────────────────────────
function openCreatePost() {
  if (!state.user) { openAuthModal('login'); return; }
  const modal = document.getElementById('createPostModal');
  if (!modal) return;
  modal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  // Setup title char counter
  const titleInput = document.getElementById('postTitle');
  if (titleInput) {
    titleInput.addEventListener('input', () => {
      const count = document.getElementById('titleCharCount');
      if (count) count.textContent = titleInput.value.length;
    });
  }
}

function switchPostType(type, btn) {
  state.currentPostType = type;
  document.querySelectorAll('.cp-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('textPostArea').style.display = type === 'text' ? 'block' : 'none';
  document.getElementById('imagePostArea').style.display = type === 'image' ? 'block' : 'none';
  document.getElementById('linkPostArea').style.display = type === 'link' ? 'block' : 'none';
}

function toggleSubSelect() {
  const list = document.getElementById('subSelectList');
  if (list) list.style.display = list.style.display === 'none' ? 'block' : 'none';
}

function selectSubreddit(name) {
  state.selectedSubreddit = name;
  const label = document.getElementById('selectedSubreddit');
  if (label) label.textContent = `r/${name}`;
  const list = document.getElementById('subSelectList');
  if (list) list.style.display = 'none';
}

async function submitPost() {
  const title = document.getElementById('postTitle')?.value?.trim();
  const subreddit = state.selectedSubreddit;
  if (!title) { showToast('Please enter a title', 'error'); return; }
  if (!subreddit) { showToast('Please select a community', 'error'); return; }

  const content = document.getElementById('postContent')?.value?.trim() || '';
  const url = document.getElementById('postUrl')?.value?.trim() || '';
  const imageUrl = document.getElementById('postImageUrl')?.value?.trim() || '';

  try {
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title, content, subreddit, type: state.currentPostType,
        url: url || undefined, imageUrl: imageUrl || undefined
      })
    });
    const data = await res.json();
    if (res.ok) {
      showToast('Post created! 🎉', 'success');
      closeModal('createPostModal');
      setTimeout(() => location.href = `/post/${data.postId}`, 800);
    } else {
      showToast(data.error || 'Failed to create post', 'error');
    }
  } catch (e) {
    showToast('Network error', 'error');
  }
}

// ─── Comments ─────────────────────────────────────────────────────────────────
async function submitMainComment(postId) {
  if (!state.user) { openAuthModal('login'); return; }
  const textarea = document.getElementById('mainCommentBox');
  const content = textarea?.value?.trim();
  if (!content) { showToast('Please write a comment', 'error'); return; }

  try {
    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId, content })
    });
    const data = await res.json();
    if (res.ok) {
      textarea.value = '';
      showToast('Comment posted! 💬', 'success');
      // Add comment to DOM optimistically
      addCommentToDOM(data.comment, null);
    } else {
      showToast(data.error || 'Failed to post comment', 'error');
    }
  } catch (e) {
    showToast('Network error', 'error');
  }
}

function addCommentToDOM(comment, parentId) {
  const section = document.getElementById('commentsSection');
  if (!section) return;
  const div = document.createElement('div');
  div.className = 'comment depth-0';
  div.id = `comment-${comment.id}`;
  div.innerHTML = `
    <div class="comment-thread-line"></div>
    <div class="comment-body">
      <div class="comment-header">
        <a href="/u/${comment.author}" class="comment-author">${comment.author}</a>
        <span class="comment-score">1 point</span>
        <span class="comment-time">just now</span>
      </div>
      <div class="comment-text">${escapeHtml(comment.content)}</div>
      <div class="comment-actions">
        <button class="comment-vote up">▲</button>
        <button class="comment-vote down">▼</button>
        <button class="cmt-action-btn">Reply</button>
        <button class="cmt-action-btn">Share</button>
      </div>
    </div>`;
  section.insertBefore(div, section.firstChild);
}

function replyToComment(commentId) {
  if (!state.user) { openAuthModal('login'); return; }
  const container = document.getElementById(`reply-form-${commentId}`);
  if (!container) return;
  // Hide all other reply forms
  document.querySelectorAll('.reply-form-container').forEach(f => {
    if (f.id !== `reply-form-${commentId}`) f.style.display = 'none';
  });
  container.style.display = container.style.display === 'none' ? 'block' : 'none';
  if (container.style.display === 'block') {
    container.querySelector('textarea')?.focus();
  }
}

function cancelReply(commentId) {
  const container = document.getElementById(`reply-form-${commentId}`);
  if (container) container.style.display = 'none';
}

async function submitReply(commentId) {
  const container = document.getElementById(`reply-form-${commentId}`);
  const textarea = container?.querySelector('textarea');
  const content = textarea?.value?.trim();
  if (!content) return;
  // Get postId from URL
  const postId = location.pathname.split('/post/')[1];
  try {
    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId, parentId: commentId, content })
    });
    if (res.ok) {
      textarea.value = '';
      container.style.display = 'none';
      showToast('Reply posted!', 'success');
    }
  } catch (e) {
    showToast('Failed to post reply', 'error');
  }
}

function collapseComment(btn) {
  const commentBody = btn.closest('.comment-body');
  const comment = btn.closest('.comment');
  const textEl = commentBody?.querySelector('.comment-text');
  const actionsEl = commentBody?.querySelector('.comment-actions');
  const repliesEl = comment?.querySelector('.comment-replies');
  const isCollapsed = btn.textContent === '+';
  if (isCollapsed) {
    btn.textContent = '−';
    if (textEl) textEl.style.display = 'block';
    if (actionsEl) actionsEl.style.display = 'flex';
    if (repliesEl) repliesEl.style.display = 'block';
  } else {
    btn.textContent = '+';
    if (textEl) textEl.style.display = 'none';
    if (actionsEl) actionsEl.style.display = 'none';
    if (repliesEl) repliesEl.style.display = 'none';
  }
}

function sortComments(value) {
  showToast(`Sorted by ${value}`, 'success');
}

// ─── Save Posts ───────────────────────────────────────────────────────────────
function initSaved() {
  document.querySelectorAll('.save-btn').forEach(btn => {
    const id = btn.dataset.postId;
    if (id && state.saved.includes(id)) {
      btn.classList.add('saved-active');
      btn.style.color = 'var(--blue)';
    }
  });
}

function savePost(btn) {
  if (!state.user) { openAuthModal('login'); return; }
  const id = btn.dataset.postId;
  if (!id) return;
  const idx = state.saved.indexOf(id);
  if (idx === -1) {
    state.saved.push(id);
    btn.style.color = 'var(--blue)';
    showToast('Post saved! 🔖', 'success');
  } else {
    state.saved.splice(idx, 1);
    btn.style.color = '';
    showToast('Post unsaved', 'success');
  }
  localStorage.setItem('bindas_saved', JSON.stringify(state.saved));
}

// ─── Join Communities ─────────────────────────────────────────────────────────
function initJoined() {
  document.querySelectorAll('.btn-join-small, .btn-join-hero, .join-btn').forEach(btn => {
    // Detect subreddit from URL
    const pathMatch = location.pathname.match(/\/r\/([^/]+)/);
    if (pathMatch && state.joined.includes(pathMatch[1])) {
      setJoinedState(btn, true);
    }
    // Or from parent community item
    const communityItem = btn.closest('.community-item, .community-search-card');
    if (communityItem) {
      const nameEl = communityItem.querySelector('.community-name, .cs-name');
      const subName = nameEl?.textContent?.replace('r/', '').trim();
      if (subName && state.joined.includes(subName)) setJoinedState(btn, true);
    }
  });
}

function setJoinedState(btn, joined) {
  if (joined) {
    btn.textContent = 'Joined ✓';
    btn.classList.add('joined');
    if (btn.classList.contains('btn-primary') || btn.classList.contains('btn-join-hero')) {
      btn.style.background = 'transparent';
      btn.style.color = 'var(--blue)';
      btn.style.border = '1px solid var(--blue)';
    }
  } else {
    btn.textContent = btn.classList.contains('btn-join-hero') ? 'Join' : 'Join';
    btn.classList.remove('joined');
    btn.style.background = '';
    btn.style.color = '';
    btn.style.border = '';
  }
}

function toggleJoin(btn) {
  if (!state.user) { openAuthModal('login'); return; }
  // Find subreddit name
  const pathMatch = location.pathname.match(/\/r\/([^/]+)/);
  const communityItem = btn.closest('.community-item, .community-search-card, .community-page-card');
  const nameEl = communityItem?.querySelector('.community-name, .cs-name, .cpc-name');
  const subName = pathMatch ? pathMatch[1] : (nameEl?.textContent?.replace('r/', '').trim());
  if (!subName) { showToast('Community not found', 'error'); return; }
  const idx = state.joined.indexOf(subName);
  if (idx === -1) {
    state.joined.push(subName);
    setJoinedState(btn, true);
    showToast(`Joined r/${subName}! 🎉`, 'success');
  } else {
    state.joined.splice(idx, 1);
    setJoinedState(btn, false);
    showToast(`Left r/${subName}`, 'success');
  }
  localStorage.setItem('bindas_joined', JSON.stringify(state.joined));
}

// ─── Share ────────────────────────────────────────────────────────────────────
function sharePost(btn) {
  const id = btn.dataset.postId;
  const url = id ? `${location.origin}/post/${id}` : location.href;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => showToast('Link copied to clipboard! 🔗', 'success'));
  } else {
    showToast('Link: ' + url, 'success');
  }
}

// ─── Award ────────────────────────────────────────────────────────────────────
function giveAward() {
  if (!state.user) { openAuthModal('login'); return; }
  showToast('Awards are not available in demo mode 🏅', 'error');
}

// ─── Dropdowns ────────────────────────────────────────────────────────────────
function toggleCommunityDropdown() {
  const menu = document.getElementById('communityMenu');
  const dropdown = document.getElementById('communityDropdown');
  if (!menu) return;
  const isOpen = menu.style.display === 'block';
  menu.style.display = isOpen ? 'none' : 'block';
  if (dropdown) dropdown.style.borderColor = isOpen ? 'transparent' : 'var(--border-hover)';
}

function toggleUserMenu() {
  const menu = document.getElementById('userDropdown');
  if (!menu) return;
  menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
}

function toggleNotifications() {
  showToast('No new notifications', 'success');
}

function initDropdownClose() {
  document.addEventListener('click', (e) => {
    // Close community dropdown
    const dropdown = document.getElementById('communityDropdown');
    const menu = document.getElementById('communityMenu');
    if (dropdown && menu && !dropdown.contains(e.target)) {
      menu.style.display = 'none';
      dropdown.style.borderColor = 'transparent';
    }
    // Close user dropdown
    const userMenu = document.getElementById('userMenu');
    const userDropdown = document.getElementById('userDropdown');
    if (userMenu && userDropdown && !userMenu.contains(e.target)) {
      userDropdown.style.display = 'none';
    }
  });
}

// ─── Profile Tabs ─────────────────────────────────────────────────────────────
function switchProfileTab(tab, btn) {
  document.querySelectorAll('.profile-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  ['posts', 'comments', 'saved'].forEach(t => {
    const el = document.getElementById(`tab-${t}`);
    if (el) el.style.display = t === tab ? 'block' : 'none';
  });
}

// ─── Post Menu ────────────────────────────────────────────────────────────────
function showPostMenu(btn) {
  // Remove existing menus
  document.querySelectorAll('.post-context-menu').forEach(m => m.remove());
  const menu = document.createElement('div');
  menu.className = 'post-context-menu';
  menu.style.cssText = `
    position:absolute; background:var(--card-bg); border:1px solid var(--border);
    border-radius:8px; box-shadow:0 4px 16px rgba(0,0,0,.15);
    z-index:100; min-width:180px; padding:4px 0;
  `;
  const items = [
    { icon: '🔖', label: 'Save Post', action: () => { const s = btn.closest('.post-card')?.querySelector('.save-btn'); if (s) savePost(s); } },
    { icon: '🚫', label: 'Hide Post', action: () => { btn.closest('.post-card')?.remove(); showToast('Post hidden', 'success'); } },
    { icon: '🏳️', label: 'Report', action: () => showToast('Thank you for your report', 'success') },
    { icon: '📋', label: 'Copy Link', action: () => { const id = btn.closest('.post-card')?.id?.replace('post-', ''); sharePost({ dataset: { postId: id } }); } },
  ];
  items.forEach(item => {
    const el = document.createElement('button');
    el.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;padding:10px 14px;border:none;background:none;cursor:pointer;font-size:14px;color:var(--text-primary);transition:background .1s;';
    el.innerHTML = `<span>${item.icon}</span><span>${item.label}</span>`;
    el.onmouseenter = () => el.style.background = 'var(--bg)';
    el.onmouseleave = () => el.style.background = 'none';
    el.onclick = () => { item.action(); menu.remove(); };
    menu.appendChild(el);
  });
  btn.style.position = 'relative';
  btn.appendChild(menu);
  setTimeout(() => document.addEventListener('click', () => menu.remove(), { once: true }), 0);
}

// ─── Modal Management ─────────────────────────────────────────────────────────
function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = '';
  }
}

function closeModalOnOverlay(event, id) {
  if (event.target === event.currentTarget) closeModal(id);
}

// ─── Text Formatting ──────────────────────────────────────────────────────────
function formatText(before, after) {
  const ta = document.getElementById('mainCommentBox');
  if (!ta) return;
  const start = ta.selectionStart, end = ta.selectionEnd;
  const selected = ta.value.substring(start, end);
  const replacement = before + (selected || 'text') + after;
  ta.value = ta.value.substring(0, start) + replacement + ta.value.substring(end);
  ta.focus();
  ta.selectionStart = start + before.length;
  ta.selectionEnd = start + before.length + (selected || 'text').length;
}

// ─── Keyboard Shortcuts ───────────────────────────────────────────────────────
function initKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    // Escape closes modals
    if (e.key === 'Escape') {
      closeModal('createPostModal');
      closeModal('authModal');
    }
    // / focuses search
    if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      document.getElementById('searchInput')?.focus();
    }
    // ? shows keyboard shortcuts
    if (e.key === '?' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      showKeyboardShortcuts();
    }
  });
}

function showKeyboardShortcuts() {
  showToast('/ = Search  •  ? = Shortcuts  •  Esc = Close modal', 'success');
}

// ─── Animations ───────────────────────────────────────────────────────────────
function animatePosts() {
  const posts = document.querySelectorAll('.post-card');
  posts.forEach((post, i) => {
    post.style.opacity = '0';
    post.style.transform = 'translateY(16px)';
    post.style.transition = `opacity .3s ease ${i * 40}ms, transform .3s ease ${i * 40}ms`;
    setTimeout(() => {
      post.style.opacity = '1';
      post.style.transform = 'translateY(0)';
    }, 50);
  });
}

// ─── Toast Notifications ─────────────────────────────────────────────────────
function showToast(message, type = '') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success: '✅', error: '❌', '': 'ℹ️' };
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'fadeOut .3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ─── Utility ─────────────────────────────────────────────────────────────────
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function formatNumber(n) {
  if (typeof n === 'string') {
    if (n.endsWith('k')) return n;
    if (n.endsWith('M')) return n;
    n = parseFloat(n) || 0;
  }
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return String(Math.round(n));
}

function parseScore(str) {
  if (!str) return 0;
  str = str.trim();
  if (str.endsWith('k')) return parseFloat(str) * 1000;
  if (str.endsWith('M')) return parseFloat(str) * 1000000;
  return parseInt(str) || 0;
}

// ─── Search autocomplete ──────────────────────────────────────────────────────
(function initSearchAutocomplete() {
  document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('searchInput');
    if (!input) return;
    let timer;
    let dropdown;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      const q = input.value.trim();
      if (q.length < 2) { removeDropdown(); return; }
      timer = setTimeout(async () => {
        try {
          const res = await fetch(`/api/subreddits?q=${encodeURIComponent(q)}`);
          const subs = await res.json();
          showAutocomplete(subs, input);
        } catch (e) {}
      }, 200);
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') removeDropdown();
    });
    function showAutocomplete(subs, input) {
      removeDropdown();
      if (!subs.length) return;
      dropdown = document.createElement('div');
      dropdown.style.cssText = `
        position:absolute; top:100%; left:0; right:0; background:var(--card-bg);
        border:1px solid var(--border); border-radius:8px;
        box-shadow:0 4px 16px rgba(0,0,0,.15); z-index:500; overflow:hidden; margin-top:4px;
      `;
      subs.forEach(sub => {
        const item = document.createElement('a');
        item.href = `/r/${sub.name}`;
        item.style.cssText = 'display:flex;align-items:center;gap:10px;padding:10px 14px;font-size:14px;color:var(--text-primary);transition:background .1s;';
        item.innerHTML = `<span style="font-size:18px">${sub.icon}</span><div><div style="font-weight:700">r/${sub.name}</div><div style="font-size:12px;color:var(--text-secondary)">${formatNumber(sub.members)} members</div></div>`;
        item.onmouseenter = () => item.style.background = 'var(--bg)';
        item.onmouseleave = () => item.style.background = '';
        dropdown.appendChild(item);
      });
      const form = input.closest('.search-form');
      if (form) {
        form.style.position = 'relative';
        form.appendChild(dropdown);
      }
    }
    function removeDropdown() {
      if (dropdown) { dropdown.remove(); dropdown = null; }
    }
    document.addEventListener('click', (e) => {
      if (!input.contains(e.target)) removeDropdown();
    });
  });
})();

// ─── Infinite scroll (simulated) ─────────────────────────────────────────────
(function initInfiniteScroll() {
  let loading = false;
  window.addEventListener('scroll', () => {
    if (loading) return;
    const feed = document.querySelector('.posts-feed');
    if (!feed) return;
    const { bottom } = feed.getBoundingClientRect();
    if (bottom < window.innerHeight + 200) {
      loading = true;
      // Simulate loading delay
      setTimeout(() => { loading = false; }, 1000);
    }
  });
})();

// ─── Image lazy loading enhancement ──────────────────────────────────────────
if ('IntersectionObserver' in window) {
  const imgObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
        }
        imgObserver.unobserve(img);
      }
    });
  }, { rootMargin: '200px' });
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('img[data-src]').forEach(img => imgObserver.observe(img));
  });
}
