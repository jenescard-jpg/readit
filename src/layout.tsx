// Main layout wrapper for all pages

export function Layout({ children, title = 'Readit - The Front Page of the Internet', user = null }: {
  children: any;
  title?: string;
  user?: string | null;
}) {
  return (
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{title}</title>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🔴</text></svg>" />
        <link href="/static/style.css" rel="stylesheet" />
      </head>
      <body>
        <Navbar user={user} />
        <div class="page-wrapper">
          {children}
        </div>
        {/* Create Post Modal */}
        <CreatePostModal />
        {/* Auth Modal */}
        <AuthModal />
        {/* Toast notifications */}
        <div id="toast-container" />
        <script src="/static/app.js" />
      </body>
    </html>
  )
}

export function Navbar({ user }: { user?: string | null }) {
  return (
    <nav class="navbar" id="navbar">
      <div class="navbar-inner">
        {/* Logo */}
        <a href="/" class="nav-logo">
          <svg class="logo-icon" viewBox="0 0 20 20" fill="#ff4500" width="32" height="32">
            <circle cx="10" cy="10" r="10" fill="#ff4500"/>
            <path d="M16.67 10a1.46 1.46 0 00-2.47-1 7.12 7.12 0 00-3.85-1.23l.65-3.08 2.13.45a1 1 0 101.07-.99 1 1 0 00-.96.68l-2.38-.5a.27.27 0 00-.32.2l-.73 3.44a7.14 7.14 0 00-3.89 1.23 1.46 1.46 0 10-1.61 2.39 2.87 2.87 0 000 .44c0 2.24 2.61 4.06 5.83 4.06s5.83-1.82 5.83-4.06a2.87 2.87 0 000-.44 1.46 1.46 0 00.61-1.59zM7.27 11a1 1 0 111 1 1 1 0 01-1-1zm5.58 2.71a3.58 3.58 0 01-2.85.79 3.58 3.58 0 01-2.85-.79.28.28 0 01.38-.38 3.27 3.27 0 002.47.58 3.27 3.27 0 002.47-.58.28.28 0 01.38.38zm-.19-1.71a1 1 0 111-1 1 1 0 01-1 1z" fill="white"/>
          </svg>
          <span class="logo-text">readit</span>
        </a>

        {/* Community Dropdown */}
        <div class="nav-community-dropdown" id="communityDropdown" onclick="toggleCommunityDropdown()">
          <span class="nav-dropdown-placeholder">Home</span>
          <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
          <div class="community-dropdown-menu" id="communityMenu">
            <div class="dropdown-section-label">Your Communities</div>
            <a href="/r/programming" class="dropdown-item"><span>💻</span> r/programming</a>
            <a href="/r/gaming" class="dropdown-item"><span>🎮</span> r/gaming</a>
            <a href="/r/science" class="dropdown-item"><span>🔬</span> r/science</a>
            <a href="/r/worldnews" class="dropdown-item"><span>🌍</span> r/worldnews</a>
            <a href="/r/funny" class="dropdown-item"><span>😂</span> r/funny</a>
            <div class="dropdown-divider" />
            <div class="dropdown-section-label">Feeds</div>
            <a href="/" class="dropdown-item"><span>🏠</span> Home</a>
            <a href="/popular" class="dropdown-item"><span>🔥</span> Popular</a>
            <a href="/all" class="dropdown-item"><span>🌐</span> All</a>
            <div class="dropdown-divider" />
            <div class="dropdown-section-label">Other</div>
            <a href="/communities" class="dropdown-item"><span>🔍</span> Explore Communities</a>
            <a href="#" class="dropdown-item" onclick="openCreatePost()"><span>✏️</span> Create Post</a>
          </div>
        </div>

        {/* Search */}
        <div class="nav-search">
          <form action="/search" method="get" class="search-form">
            <div class="search-icon">
              <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd"/></svg>
            </div>
            <input type="text" name="q" placeholder="Search Readit" class="search-input" id="searchInput" autocomplete="off" />
          </form>
        </div>

        {/* Right Side */}
        <div class="nav-right">
          {user ? (
            <div class="nav-user-menu" id="userMenu">
              <button class="nav-user-btn" onclick="toggleUserMenu()">
                <div class="user-avatar-nav">
                  <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/></svg>
                </div>
                <span class="nav-username">{user}</span>
                <svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
              </button>
              <div class="user-dropdown" id="userDropdown">
                <a href={`/u/${user}`} class="dropdown-item"><svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/></svg> Profile</a>
                <a href="/settings" class="dropdown-item"><svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path fill-rule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clip-rule="evenodd"/></svg> Settings</a>
                <div class="dropdown-divider" />
                <button class="dropdown-item logout-btn" onclick="logout()"><svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path fill-rule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clip-rule="evenodd"/></svg> Log Out</button>
              </div>
            </div>
          ) : (
            <div class="nav-auth-btns">
              <button class="btn-login" onclick="openAuthModal('login')">Log In</button>
              <button class="btn-signup" onclick="openAuthModal('signup')">Sign Up</button>
            </div>
          )}

          {/* Create Post button */}
          <button class="nav-create-btn" onclick="openCreatePost()" title="Create Post">
            <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor"><path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/></svg>
            <span>Create</span>
          </button>

          {/* Notifications */}
          <button class="nav-icon-btn" title="Notifications" onclick="toggleNotifications()">
            <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor"><path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"/></svg>
            <span class="notif-badge">3</span>
          </button>
        </div>
      </div>
    </nav>
  )
}

export function CreatePostModal() {
  return (
    <div id="createPostModal" class="modal-overlay" style="display:none" onclick="closeModalOnOverlay(event,'createPostModal')">
      <div class="modal-container create-post-modal">
        <div class="modal-header">
          <h2>Create a Post</h2>
          <button class="modal-close" onclick="closeModal('createPostModal')">✕</button>
        </div>
        <div class="modal-body">
          {/* Subreddit selector */}
          <div class="cp-subreddit-selector" onclick="toggleSubSelect()">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clip-rule="evenodd"/></svg>
            <span id="selectedSubreddit">Choose a community</span>
            <svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor" style="margin-left:auto"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
          </div>
          <div id="subSelectList" class="sub-select-list" style="display:none">
            {['programming', 'gaming', 'science', 'worldnews', 'funny', 'aww', 'technology', 'movies', 'food', 'askreddit'].map(s => (
              <div class="sub-select-item" onclick={`selectSubreddit('${s}')`}>r/{s}</div>
            ))}
          </div>

          {/* Post type tabs */}
          <div class="cp-tabs">
            <button class="cp-tab active" onclick="switchPostType('text', this)">
              <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clip-rule="evenodd"/></svg>
              Post
            </button>
            <button class="cp-tab" onclick="switchPostType('image', this)">
              <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"/></svg>
              Image
            </button>
            <button class="cp-tab" onclick="switchPostType('link', this)">
              <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z"/></svg>
              Link
            </button>
          </div>

          <input type="text" id="postTitle" placeholder="Title" maxlength={300} class="cp-input cp-title" />
          <div class="cp-char-count"><span id="titleCharCount">0</span>/300</div>

          {/* Text post */}
          <div id="textPostArea">
            <textarea id="postContent" placeholder="Text (optional)" rows={6} class="cp-input cp-textarea" />
          </div>

          {/* Image post */}
          <div id="imagePostArea" style="display:none">
            <div class="cp-image-drop" onclick="document.getElementById('imageFileInput').click()">
              <svg viewBox="0 0 20 20" width="32" height="32" fill="currentColor" style="color:#878a8c"><path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"/></svg>
              <p>Drag and drop images or <span class="cp-upload-link">upload</span></p>
              <input type="file" id="imageFileInput" accept="image/*" style="display:none" />
            </div>
            <input type="text" id="postImageUrl" placeholder="Or paste image URL" class="cp-input" />
          </div>

          {/* Link post */}
          <div id="linkPostArea" style="display:none">
            <input type="text" id="postUrl" placeholder="URL" class="cp-input" />
          </div>

          {/* Options */}
          <div class="cp-options">
            <label class="cp-option"><input type="checkbox" id="postNSFW" /> NSFW</label>
            <label class="cp-option"><input type="checkbox" id="postSpoiler" /> Spoiler</label>
          </div>

          <div class="cp-footer">
            <button class="btn-secondary" onclick="closeModal('createPostModal')">Cancel</button>
            <button class="btn-primary" onclick="submitPost()">Post</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function AuthModal() {
  return (
    <div id="authModal" class="modal-overlay" style="display:none" onclick="closeModalOnOverlay(event,'authModal')">
      <div class="modal-container auth-modal">
        <button class="modal-close" onclick="closeModal('authModal')">✕</button>
        <div class="auth-layout">
          <div class="auth-art">
            <svg viewBox="0 0 200 400" width="200" style="opacity:0.12">
              <circle cx="100" cy="200" r="180" fill="#ff4500"/>
            </svg>
            <div class="auth-art-overlay">
              <svg class="logo-icon" viewBox="0 0 20 20" fill="#ff4500" width="80" height="80">
                <circle cx="10" cy="10" r="10" fill="#ff4500"/>
                <path d="M16.67 10a1.46 1.46 0 00-2.47-1 7.12 7.12 0 00-3.85-1.23l.65-3.08 2.13.45a1 1 0 101.07-.99 1 1 0 00-.96.68l-2.38-.5a.27.27 0 00-.32.2l-.73 3.44a7.14 7.14 0 00-3.89 1.23 1.46 1.46 0 10-1.61 2.39 2.87 2.87 0 000 .44c0 2.24 2.61 4.06 5.83 4.06s5.83-1.82 5.83-4.06a2.87 2.87 0 000-.44 1.46 1.46 0 00.61-1.59zM7.27 11a1 1 0 111 1 1 1 0 01-1-1zm5.58 2.71a3.58 3.58 0 01-2.85.79 3.58 3.58 0 01-2.85-.79.28.28 0 01.38-.38 3.27 3.27 0 002.47.58 3.27 3.27 0 002.47-.58.28.28 0 01.38.38zm-.19-1.71a1 1 0 111-1 1 1 0 01-1 1z" fill="white"/>
              </svg>
              <p>Welcome to Readit</p>
              <p>The front page of the internet</p>
            </div>
          </div>
          <div class="auth-form-area">
            {/* Login Form */}
            <div id="loginForm">
              <h2 class="auth-title">Log In</h2>
              <p class="auth-subtitle">By continuing, you agree to our <a href="#">User Agreement</a> and <a href="#">Privacy Policy</a>.</p>
              <div class="auth-social-btns">
                <button class="auth-social-btn google-btn" onclick="socialLogin('Google')">
                  <svg viewBox="0 0 24 24" width="18" height="18"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                  Continue with Google
                </button>
                <button class="auth-social-btn apple-btn" onclick="socialLogin('Apple')">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
                  Continue with Apple
                </button>
              </div>
              <div class="auth-divider"><span>OR</span></div>
              <input type="text" id="loginUsername" placeholder="Username" class="auth-input" />
              <input type="password" id="loginPassword" placeholder="Password" class="auth-input" />
              <div class="auth-forgot"><a href="#">Forgot your username or password?</a></div>
              <button class="btn-primary auth-submit" onclick="submitLogin()">Log In</button>
              <p class="auth-switch">New to Readit? <button onclick="switchAuth('signup')" class="auth-switch-btn">Sign Up</button></p>
            </div>

            {/* Signup Form */}
            <div id="signupForm" style="display:none">
              <h2 class="auth-title">Sign Up</h2>
              <p class="auth-subtitle">By continuing, you agree to our <a href="#">User Agreement</a> and <a href="#">Privacy Policy</a>.</p>
              <div class="auth-social-btns">
                <button class="auth-social-btn google-btn" onclick="socialLogin('Google')">
                  <svg viewBox="0 0 24 24" width="18" height="18"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                  Sign up with Google
                </button>
              </div>
              <div class="auth-divider"><span>OR</span></div>
              <input type="email" id="signupEmail" placeholder="Email" class="auth-input" />
              <input type="text" id="signupUsername" placeholder="Username" class="auth-input" />
              <input type="password" id="signupPassword" placeholder="Password" class="auth-input" />
              <button class="btn-primary auth-submit" onclick="submitSignup()">Sign Up</button>
              <p class="auth-switch">Already have an account? <button onclick="switchAuth('login')" class="auth-switch-btn">Log In</button></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function FeedSort({ active = 'hot' }: { active?: string }) {
  const sorts = [
    { key: 'hot', label: 'Hot', icon: '🔥' },
    { key: 'new', label: 'New', icon: '✨' },
    { key: 'top', label: 'Top', icon: '📈' },
    { key: 'rising', label: 'Rising', icon: '🚀' },
  ]
  return (
    <div class="feed-sort">
      {sorts.map(s => (
        <a href={`?sort=${s.key}`} class={`sort-btn${active === s.key ? ' active' : ''}`}>
          <span class="sort-icon">{s.icon}</span>
          {s.label}
        </a>
      ))}
    </div>
  )
}
