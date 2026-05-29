import { Hono } from 'hono'
import { serveStatic } from 'hono/cloudflare-workers'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import { Layout, FeedSort } from './layout'
import { PostCard, HomeSidebar, SubredditSideCard, PopularCommunitiesSidebar, CommentItem } from './components'
import {
  posts, subreddits, comments, users, votes,
  getPostById, getPostsBySubreddit, getCommentsByPostId,
  getSubredditByName, getUserByUsername,
  formatNumber, timeAgo, awardIcons, Vote
} from './data'

const app = new Hono()

// Static files
app.use('/static/*', serveStatic({ root: './' }))

// ─── Helper: get logged-in user ───────────────────────────────────────────────
function getUser(c: any): string | null {
  return getCookie(c, 'reddit_user') || null
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
app.get('/', (c) => {
  const user = getUser(c)
  const sort = c.req.query('sort') || 'hot'
  let feed = [...posts]
  if (sort === 'new') feed.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  else if (sort === 'top') feed.sort((a, b) => (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes))
  else if (sort === 'rising') feed.sort((a, b) => b.commentCount - a.commentCount)
  else feed.sort((a, b) => (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes)) // hot

  return c.html(
    <Layout title="Readit – The Front Page of the Internet" user={user}>
      <div class="page-content">
        <main class="main-content">
          {/* Hero banner for guests */}
          {!user && (
            <div class="home-hero">
              <div class="home-hero-inner">
                <svg viewBox="0 0 20 20" fill="#ff4500" width="40" height="40">
                  <circle cx="10" cy="10" r="10" fill="#ff4500"/>
                  <path d="M16.67 10a1.46 1.46 0 00-2.47-1 7.12 7.12 0 00-3.85-1.23l.65-3.08 2.13.45a1 1 0 101.07-.99 1 1 0 00-.96.68l-2.38-.5a.27.27 0 00-.32.2l-.73 3.44a7.14 7.14 0 00-3.89 1.23 1.46 1.46 0 10-1.61 2.39 2.87 2.87 0 000 .44c0 2.24 2.61 4.06 5.83 4.06s5.83-1.82 5.83-4.06a2.87 2.87 0 000-.44 1.46 1.46 0 00.61-1.59zM7.27 11a1 1 0 111 1 1 1 0 01-1-1zm5.58 2.71a3.58 3.58 0 01-2.85.79 3.58 3.58 0 01-2.85-.79.28.28 0 01.38-.38 3.27 3.27 0 002.47.58 3.27 3.27 0 002.47-.58.28.28 0 01.38.38zm-.19-1.71a1 1 0 111-1 1 1 0 01-1 1z" fill="white"/>
                </svg>
                <div>
                  <strong>The front page of the internet</strong>
                  <span>Become a Readit member and join one of thousands of communities.</span>
                </div>
                <div class="hero-btns">
                  <button class="btn-primary" onclick="openAuthModal('signup')">Sign Up</button>
                  <button class="btn-login" onclick="openAuthModal('login')">Log In</button>
                </div>
              </div>
            </div>
          )}

          <FeedSort active={sort} />

          <div class="posts-feed">
            {feed.map(post => <PostCard post={post} />)}
          </div>
        </main>
        <HomeSidebar subs={subreddits} />
      </div>
    </Layout>
  )
})

// ─── POPULAR PAGE ─────────────────────────────────────────────────────────────
app.get('/popular', (c) => {
  const user = getUser(c)
  const feed = [...posts].sort((a, b) => (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes))
  return c.html(
    <Layout title="Popular – Readit" user={user}>
      <div class="page-content">
        <main class="main-content">
          <FeedSort active="top" />
          <div class="posts-feed">
            {feed.map(post => <PostCard post={post} />)}
          </div>
        </main>
        <HomeSidebar subs={subreddits} />
      </div>
    </Layout>
  )
})

// ─── ALL PAGE ─────────────────────────────────────────────────────────────────
app.get('/all', (c) => {
  const user = getUser(c)
  const sort = c.req.query('sort') || 'hot'
  let feed = [...posts]
  if (sort === 'new') feed.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  else feed.sort((a, b) => b.upvotes - a.upvotes)
  return c.html(
    <Layout title="All – Readit" user={user}>
      <div class="page-content">
        <main class="main-content">
          <FeedSort active={sort} />
          <div class="posts-feed">
            {feed.map(post => <PostCard post={post} />)}
          </div>
        </main>
        <HomeSidebar subs={subreddits} />
      </div>
    </Layout>
  )
})

// ─── SUBREDDIT PAGE ───────────────────────────────────────────────────────────
app.get('/r/:name', (c) => {
  const user = getUser(c)
  const name = c.req.param('name')
  const sub = getSubredditByName(name)
  if (!sub) return c.html(<Layout title="Not Found – Readit" user={user}><div class="not-found"><h1>Sorry, there aren't any communities on Readit with that name.</h1><p>This community may have been banned or the community name is incorrect.</p><a href="/" class="btn-primary">Go Home</a></div></Layout>, 404)

  const sort = c.req.query('sort') || 'hot'
  let feed = getPostsBySubreddit(name)
  if (sort === 'new') feed.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  else if (sort === 'top') feed.sort((a, b) => (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes))

  return c.html(
    <Layout title={`r/${sub.name} – Readit`} user={user}>
      {/* Subreddit Banner */}
      <div class="subreddit-banner" style={`background:${sub.banner}`}>
        <div class="subreddit-banner-content">
          <div class="subreddit-icon-large">{sub.icon}</div>
          <div class="subreddit-header-info">
            <h1 class="subreddit-title">{sub.displayName}</h1>
            <span class="subreddit-name-tag">r/{sub.name}</span>
          </div>
          <button class="btn-join-hero" onclick="toggleJoin(this)">Join</button>
        </div>
      </div>

      <div class="page-content">
        <main class="main-content">
          <FeedSort active={sort} />
          {feed.length > 0
            ? <div class="posts-feed">{feed.map(post => <PostCard post={post} />)}</div>
            : (
              <div class="empty-feed">
                <div class="empty-icon">{sub.icon}</div>
                <h3>No posts yet in r/{sub.name}</h3>
                <p>Be the first to share something!</p>
                <button class="btn-primary" onclick="openCreatePost()">Create Post</button>
              </div>
            )
          }
        </main>

        <aside class="sidebar">
          <SubredditSideCard sub={sub} />

          {/* Rules */}
          {sub.rules.length > 0 && (
            <div class="sidebar-card">
              <div class="sidebar-card-header">r/{sub.name} Rules</div>
              <div class="sidebar-card-body">
                <ol class="rules-list">
                  {sub.rules.map((rule, i) => (
                    <li class="rule-item">
                      <span class="rule-num">{i + 1}</span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}

          {/* Moderators */}
          <div class="sidebar-card">
            <div class="sidebar-card-header">Moderators</div>
            <div class="sidebar-card-body">
              {sub.moderators.map(mod => (
                <a href={`/u/${mod}`} class="moderator-item">
                  <svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/></svg>
                  u/{mod}
                </a>
              ))}
              <a href="#" class="view-all-mods">View all moderators</a>
            </div>
          </div>
        </aside>
      </div>
    </Layout>
  )
})

// ─── POST DETAIL PAGE ─────────────────────────────────────────────────────────
app.get('/post/:id', (c) => {
  const user = getUser(c)
  const id = c.req.param('id')
  const post = getPostById(id)
  if (!post) return c.html(
    <Layout title="Not Found – Readit" user={user}>
      <div class="not-found">
        <h1>Post not found</h1>
        <a href="/" class="btn-primary">Go Home</a>
      </div>
    </Layout>, 404
  )

  const sub = getSubredditByName(post.subreddit)
  const allComments = getCommentsByPostId(id)
  const topLevel = allComments.filter(c => c.parentId === null)
  const replies = allComments.filter(c => c.parentId !== null)
  const commentTree = topLevel.map(c => ({
    ...c,
    replies: replies.filter(r => r.parentId === c.id)
  }))

  const score = post.upvotes - post.downvotes

  return c.html(
    <Layout title={`${post.title} – r/${post.subreddit} – Readit`} user={user}>
      <div class="page-content post-detail-page">
        <main class="main-content">
          {/* Post Detail Card */}
          <article class="post-detail-card">
            {/* Vote sidebar */}
            <div class="vote-col">
              <button class="vote-btn upvote" data-id={post.id} data-type="post" data-action="up">
                <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor"><path d="M10 3l7 7H3l7-7z"/></svg>
              </button>
              <span class="vote-score post-score" id={`score-${post.id}`}>{formatNumber(score)}</span>
              <button class="vote-btn downvote" data-id={post.id} data-type="post" data-action="down">
                <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor"><path d="M10 17l-7-7h14l-7 7z"/></svg>
              </button>
            </div>

            <div class="post-detail-body">
              {/* Meta */}
              <div class="post-meta">
                <a href={`/r/${post.subreddit}`} class="subreddit-link">r/{post.subreddit}</a>
                <span class="meta-separator">•</span>
                <span class="posted-by">Posted by <a href={`/u/${post.author}`} class="user-link">u/{post.author}</a></span>
                <span class="meta-separator">•</span>
                <span class="post-time">{timeAgo(post.createdAt)}</span>
              </div>

              {/* Title */}
              <h1 class="post-detail-title">
                {post.isNSFW && <span class="badge nsfw">NSFW</span>}
                {post.flair && (
                  <span class="post-flair" style={`background:${post.flairColor || '#ff4500'}22;color:${post.flairColor || '#ff4500'}`}>
                    {post.flair}
                  </span>
                )}
                {post.title}
              </h1>

              {/* Content */}
              {post.type === 'text' && post.content && (
                <div class="post-detail-text">{post.content}</div>
              )}
              {post.type === 'image' && post.imageUrl && (
                <div class="post-detail-image">
                  <img src={post.imageUrl} alt={post.title} />
                </div>
              )}
              {post.type === 'link' && post.url && (
                <a href={post.url} class="post-external-link" target="_blank" rel="noopener">
                  {post.url}
                </a>
              )}

              {/* Awards row */}
              {post.awards.length > 0 && (
                <div class="detail-awards">
                  {Object.entries(post.awards.reduce((acc: Record<string, number>, a) => ({ ...acc, [a]: (acc[a] || 0) + 1 }), {})).map(([award, count]) => {
                    const info = awardIcons[award] || { emoji: '🏆', color: '#ff4500' }
                    return (
                      <span class="award-item" style={`color:${info.color}`}>
                        {info.emoji} <span>{award}</span> {count > 1 ? `× ${count}` : ''}
                      </span>
                    )
                  })}
                </div>
              )}

              {/* Action bar */}
              <div class="post-actions">
                <span class="action-btn">
                  <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path fill-rule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clip-rule="evenodd"/></svg>
                  {formatNumber(post.commentCount)} Comments
                </span>
                <button class="action-btn share-btn" onclick="sharePost(this)" data-post-id={post.id}>
                  <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z"/></svg>
                  Share
                </button>
                <button class="action-btn save-btn" onclick="savePost(this)">
                  <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z"/></svg>
                  Save
                </button>
                <button class="action-btn" onclick="giveAward()">
                  <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                  Award
                </button>
              </div>
            </div>
          </article>

          {/* Comment Form */}
          <div class="comment-form-card">
            <p class="comment-as">
              Comment as <a href={user ? `/u/${user}` : '#'} onclick={!user ? "openAuthModal('login'); return false;" : ''} class="user-link">{user || 'Guest'}</a>
            </p>
            <textarea id="mainCommentBox" placeholder={user ? "What are your thoughts?" : "Log in to comment"} rows={4} class="main-comment-textarea" disabled={!user} />
            <div class="comment-form-footer">
              <div class="comment-formatting-btns">
                <button class="fmt-btn" title="Bold" onclick="formatText('**','**')"><b>B</b></button>
                <button class="fmt-btn" title="Italic" onclick="formatText('*','*')"><i>I</i></button>
                <button class="fmt-btn" title="Link" onclick="formatText('[','](url)')">🔗</button>
                <button class="fmt-btn" title="Quote" onclick="formatText('> ','')">❝</button>
                <button class="fmt-btn" title="Code" onclick="formatText('`','`')">⌨</button>
              </div>
              <button class="btn-primary" onclick={`submitMainComment('${post.id}')`} disabled={!user}>Comment</button>
            </div>
          </div>

          {/* Sort comments */}
          <div class="comment-sort-bar">
            <span class="comment-sort-label">Sort by:</span>
            <select class="comment-sort-select" onchange="sortComments(this.value)">
              <option value="top">Top</option>
              <option value="new">New</option>
              <option value="controversial">Controversial</option>
              <option value="old">Old</option>
            </select>
          </div>

          {/* Comments */}
          <div class="comments-section" id="commentsSection">
            {commentTree.length > 0
              ? commentTree.map(comment => <CommentItem comment={comment as any} depth={0} />)
              : (
                <div class="no-comments">
                  <p>No comments yet. Be the first to share your thoughts!</p>
                </div>
              )
            }
          </div>
        </main>

        {/* Sidebar */}
        <aside class="sidebar">
          {sub && <SubredditSideCard sub={sub} />}
          <div class="sidebar-card">
            <div class="sidebar-card-header">Posting to r/{post.subreddit}</div>
            <div class="sidebar-card-body">
              <ul class="posting-rules">
                <li>Remember the human</li>
                <li>Behave like you would in real life</li>
                <li>Look for the original source of content</li>
                <li>Search for duplicates before posting</li>
                <li>Read the community's rules</li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </Layout>
  )
})

// ─── USER PROFILE PAGE ────────────────────────────────────────────────────────
app.get('/u/:username', (c) => {
  const loggedUser = getUser(c)
  const username = c.req.param('username')
  const profile = getUserByUsername(username)
  if (!profile) return c.html(
    <Layout title="User Not Found – Readit" user={loggedUser}>
      <div class="not-found"><h1>Sorry, nobody on Readit goes by that name.</h1><a href="/" class="btn-primary">Go Home</a></div>
    </Layout>, 404
  )

  const userPosts = posts.filter(p => p.author === username)
  const userComments = comments.filter(c => c.author === username)

  return c.html(
    <Layout title={`u/${profile.username} – Readit`} user={loggedUser}>
      <div class="profile-banner">
        <div class="profile-banner-inner">
          <div class="profile-avatar-wrap">
            <img src={profile.avatar} alt={profile.username} class="profile-avatar" />
          </div>
          <div class="profile-info">
            <h1 class="profile-username">u/{profile.username}</h1>
            <p class="profile-bio">{profile.bio}</p>
            <div class="profile-stats">
              <div class="profile-stat">
                <span class="stat-num">{formatNumber(profile.karma)}</span>
                <span class="stat-lbl">Post Karma</span>
              </div>
              <div class="profile-stat">
                <span class="stat-num">{userComments.length * 100}</span>
                <span class="stat-lbl">Comment Karma</span>
              </div>
              <div class="profile-stat">
                <span class="stat-num">{new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                <span class="stat-lbl">Cake Day</span>
              </div>
            </div>
          </div>
          {loggedUser !== username && (
            <button class="btn-primary">Follow</button>
          )}
        </div>
      </div>

      <div class="page-content">
        <main class="main-content">
          <div class="profile-tabs">
            <button class="profile-tab active" onclick="switchProfileTab('posts', this)">Posts</button>
            <button class="profile-tab" onclick="switchProfileTab('comments', this)">Comments</button>
            <button class="profile-tab" onclick="switchProfileTab('saved', this)">Saved</button>
          </div>

          <div id="tab-posts">
            {userPosts.length > 0
              ? <div class="posts-feed">{userPosts.map(post => <PostCard post={post} />)}</div>
              : <div class="empty-feed"><p>u/{username} hasn't posted anything yet.</p></div>
            }
          </div>

          <div id="tab-comments" style="display:none">
            {userComments.length > 0
              ? <div class="user-comments-list">
                  {userComments.map(cmt => (
                    <div class="user-comment-item">
                      <div class="comment-context">
                        <a href={`/post/${cmt.postId}`} class="comment-post-link">
                          {posts.find(p => p.id === cmt.postId)?.title || 'Post'}
                        </a>
                        <span> • r/{posts.find(p => p.id === cmt.postId)?.subreddit}</span>
                      </div>
                      <div class="user-comment-body">{cmt.content}</div>
                      <div class="user-comment-meta">
                        <span>👍 {formatNumber(cmt.upvotes)}</span>
                        <span>• {timeAgo(cmt.createdAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              : <div class="empty-feed"><p>No comments yet.</p></div>
            }
          </div>

          <div id="tab-saved" style="display:none">
            <div class="empty-feed">
              {loggedUser === username ? <p>You haven't saved anything yet.</p> : <p>Saved posts are private.</p>}
            </div>
          </div>
        </main>

        <aside class="sidebar">
          <div class="sidebar-card profile-card-sidebar">
            <div class="sidebar-card-body">
              <img src={profile.avatar} alt={profile.username} style="width:80px;border-radius:50%;margin-bottom:8px" />
              <h3 style="margin:0;font-size:16px">u/{profile.username}</h3>
              <p style="font-size:13px;color:#878a8c;margin:4px 0 12px">{profile.bio}</p>
              <div class="sidebar-stats">
                <div class="stat-item"><span class="stat-value">{formatNumber(profile.karma)}</span><span class="stat-label">Karma</span></div>
                <div class="stat-item"><span class="stat-value">{userPosts.length}</span><span class="stat-label">Posts</span></div>
              </div>
              <div class="sidebar-divider" />
              <div style="font-size:12px;color:#878a8c">Cake day: {new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</div>
              {loggedUser === username && <button class="btn-secondary" style="width:100%;margin-top:12px">Edit Profile</button>}
            </div>
          </div>
        </aside>
      </div>
    </Layout>
  )
})

// ─── SEARCH PAGE ──────────────────────────────────────────────────────────────
app.get('/search', (c) => {
  const user = getUser(c)
  const query = c.req.query('q') || ''
  const type = c.req.query('type') || 'posts'
  const q = query.toLowerCase()

  const matchPosts = posts.filter(p =>
    p.title.toLowerCase().includes(q) ||
    p.content.toLowerCase().includes(q) ||
    p.subreddit.toLowerCase().includes(q) ||
    p.author.toLowerCase().includes(q)
  )
  const matchSubs = subreddits.filter(s =>
    s.name.toLowerCase().includes(q) ||
    s.displayName.toLowerCase().includes(q) ||
    s.description.toLowerCase().includes(q)
  )

  return c.html(
    <Layout title={`Search results for "${query}" – Readit`} user={user}>
      <div class="page-content">
        <main class="main-content">
          <div class="search-header">
            <h2 class="search-title">Search results for "<strong>{query}</strong>"</h2>
            <div class="search-tabs">
              <a href={`/search?q=${query}&type=posts`} class={`search-tab${type === 'posts' ? ' active' : ''}`}>
                Posts ({matchPosts.length})
              </a>
              <a href={`/search?q=${query}&type=communities`} class={`search-tab${type === 'communities' ? ' active' : ''}`}>
                Communities ({matchSubs.length})
              </a>
            </div>
          </div>

          {type === 'posts' && (
            matchPosts.length > 0
              ? <div class="posts-feed">{matchPosts.map(post => <PostCard post={post} />)}</div>
              : <div class="empty-feed"><p>No posts found for "{query}"</p></div>
          )}

          {type === 'communities' && (
            matchSubs.length > 0
              ? (
                <div class="communities-grid">
                  {matchSubs.map(sub => (
                    <a href={`/r/${sub.name}`} class="community-search-card">
                      <div class="cs-icon">{sub.icon}</div>
                      <div class="cs-info">
                        <div class="cs-name">r/{sub.name}</div>
                        <div class="cs-desc">{sub.description.slice(0, 80)}...</div>
                        <div class="cs-members">{formatNumber(sub.members)} members</div>
                      </div>
                      <button class="btn-join-small" onclick="event.preventDefault(); toggleJoin(this)">Join</button>
                    </a>
                  ))}
                </div>
              )
              : <div class="empty-feed"><p>No communities found for "{query}"</p></div>
          )}
        </main>

        <aside class="sidebar">
          <PopularCommunitiesSidebar subs={subreddits} />
        </aside>
      </div>
    </Layout>
  )
})

// ─── COMMUNITIES PAGE ─────────────────────────────────────────────────────────
app.get('/communities', (c) => {
  const user = getUser(c)
  const sortedSubs = [...subreddits].sort((a, b) => b.members - a.members)
  return c.html(
    <Layout title="Communities – Readit" user={user}>
      <div class="page-content">
        <main class="main-content wide">
          <div class="communities-page-header">
            <h1>Explore Communities</h1>
            <p>Find communities about topics you love</p>
          </div>
          <div class="communities-grid-page">
            {sortedSubs.map((sub, i) => (
              <div class="community-page-card">
                <div class="cpc-rank">#{i + 1}</div>
                <div class="cpc-banner" style={`background:${sub.banner}`}>
                  <div class="cpc-icon">{sub.icon}</div>
                </div>
                <div class="cpc-body">
                  <a href={`/r/${sub.name}`} class="cpc-name">r/{sub.name}</a>
                  <p class="cpc-desc">{sub.description.slice(0, 100)}{sub.description.length > 100 ? '...' : ''}</p>
                  <div class="cpc-stats">
                    <span>{formatNumber(sub.members)} members</span>
                    <span class="online-dot">● {formatNumber(sub.online)} online</span>
                  </div>
                  <button class="btn-primary cpc-join" onclick="toggleJoin(this)">Join</button>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </Layout>
  )
})

// ─── API ROUTES ───────────────────────────────────────────────────────────────

// Auth: Login
app.post('/api/auth/login', async (c) => {
  const { username, password } = await c.req.json()
  const user = users.find(u => u.username === username && u.password === password)
  if (!user) return c.json({ error: 'Invalid credentials' }, 401)
  setCookie(c, 'reddit_user', user.username, { path: '/', maxAge: 86400 * 30, httpOnly: false, sameSite: 'Lax' })
  return c.json({ success: true, username: user.username, karma: user.karma })
})

// Auth: Signup
app.post('/api/auth/signup', async (c) => {
  const { username, email, password } = await c.req.json()
  if (users.find(u => u.username === username)) return c.json({ error: 'Username taken' }, 409)
  if (users.find(u => u.email === email)) return c.json({ error: 'Email already in use' }, 409)
  const newUser = {
    id: `u${users.length + 1}`, username, email, password,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
    karma: 1, createdAt: new Date().toISOString().split('T')[0], bio: ''
  }
  users.push(newUser)
  setCookie(c, 'reddit_user', newUser.username, { path: '/', maxAge: 86400 * 30, httpOnly: false, sameSite: 'Lax' })
  return c.json({ success: true, username: newUser.username })
})

// Auth: Logout
app.post('/api/auth/logout', (c) => {
  deleteCookie(c, 'reddit_user', { path: '/' })
  return c.json({ success: true })
})

// Vote on post or comment
app.post('/api/vote', async (c) => {
  const { id, type, action } = await c.req.json()
  const value = action === 'up' ? 1 : -1
  if (type === 'post') {
    const post = posts.find(p => p.id === id)
    if (post) {
      if (value === 1) post.upvotes += 1
      else post.downvotes += 1
      return c.json({ score: post.upvotes - post.downvotes, upvotes: post.upvotes, downvotes: post.downvotes })
    }
  } else if (type === 'comment') {
    const comment = comments.find(cm => cm.id === id)
    if (comment) {
      if (value === 1) comment.upvotes += 1
      else comment.downvotes += 1
      return c.json({ score: comment.upvotes - comment.downvotes })
    }
  }
  return c.json({ error: 'Not found' }, 404)
})

// Create post
app.post('/api/posts', async (c) => {
  const user = getUser(c)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const { title, content, type, url, imageUrl, subreddit: subName } = await c.req.json()
  const sub = getSubredditByName(subName)
  if (!sub) return c.json({ error: 'Subreddit not found' }, 404)
  const newPost = {
    id: `p${posts.length + 1}`, title, content: content || '', type: type || 'text',
    url, imageUrl, author: user, subreddit: subName,
    upvotes: 1, downvotes: 0, commentCount: 0,
    createdAt: new Date().toISOString(), awards: [],
    isPinned: false, isNSFW: false, isSpoiler: false, isLocked: false
  }
  posts.unshift(newPost as any)
  return c.json({ success: true, postId: newPost.id })
})

// Add comment
app.post('/api/comments', async (c) => {
  const user = getUser(c)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const { postId, parentId, content } = await c.req.json()
  const post = posts.find(p => p.id === postId)
  if (!post) return c.json({ error: 'Post not found' }, 404)
  const newComment = {
    id: `c${comments.length + 1}`, postId, parentId: parentId || null, author: user, content,
    upvotes: 1, downvotes: 0, createdAt: new Date().toISOString(), awards: [], isDeleted: false
  }
  comments.push(newComment as any)
  post.commentCount += 1
  return c.json({ success: true, comment: newComment })
})

// Get subreddits (for autocomplete)
app.get('/api/subreddits', (c) => {
  const q = c.req.query('q') || ''
  const matches = subreddits.filter(s => s.name.toLowerCase().includes(q.toLowerCase())).slice(0, 10)
  return c.json(matches.map(s => ({ name: s.name, icon: s.icon, members: s.members })))
})

// Health check
app.get('/api/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }))

export default app
