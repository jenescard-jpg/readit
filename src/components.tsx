// Reusable UI components for Reddit Clone

import { Post, Comment, Subreddit, User, formatNumber, timeAgo, awardIcons } from './data'

// ─── Award Badges ─────────────────────────────────────────────────────────────
export function AwardBadges({ awards }: { awards: string[] }) {
  if (!awards || awards.length === 0) return null
  const counts: Record<string, number> = {}
  awards.forEach(a => { counts[a] = (counts[a] || 0) + 1 })
  return (
    <span class="awards">
      {Object.entries(counts).map(([award, count]) => {
        const info = awardIcons[award] || { emoji: '🏆', color: '#ff4500' }
        return (
          <span class="award-badge" title={award} style={`color:${info.color}`}>
            {info.emoji}{count > 1 ? <span class="award-count">{count}</span> : null}
          </span>
        )
      })}
    </span>
  )
}

// ─── Vote Component ───────────────────────────────────────────────────────────
export function VoteButtons({ id, upvotes, downvotes, type }: { id: string; upvotes: number; downvotes: number; type: 'post' | 'comment' }) {
  const score = upvotes - downvotes
  return (
    <div class="vote-buttons">
      <button class="vote-btn upvote" data-id={id} data-type={type} data-action="up" title="Upvote">
        <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path d="M10 3l7 7H3l7-7z"/></svg>
      </button>
      <span class="vote-score">{formatNumber(score)}</span>
      <button class="vote-btn downvote" data-id={id} data-type={type} data-action="down" title="Downvote">
        <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path d="M10 17l-7-7h14l-7 7z"/></svg>
      </button>
    </div>
  )
}

// ─── Post Card ────────────────────────────────────────────────────────────────
export function PostCard({ post, compact = false }: { post: Post; compact?: boolean }) {
  const score = post.upvotes - post.downvotes
  const ratio = Math.round((post.upvotes / (post.upvotes + post.downvotes)) * 100)

  return (
    <article class={`post-card${compact ? ' compact' : ''}`} id={`post-${post.id}`}>
      {/* Vote Column */}
      <div class="vote-col">
        <button class="vote-btn upvote" data-id={post.id} data-type="post" data-action="up" title="Upvote">
          <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor"><path d="M10 3l7 7H3l7-7z"/></svg>
        </button>
        <span class="vote-score post-score">{formatNumber(score)}</span>
        <button class="vote-btn downvote" data-id={post.id} data-type="post" data-action="down" title="Downvote">
          <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor"><path d="M10 17l-7-7h14l-7 7z"/></svg>
        </button>
      </div>

      {/* Content Column */}
      <div class="post-content">
        {/* Type indicator for image/link posts */}
        {post.type === 'image' && post.imageUrl && (
          <a href={`/post/${post.id}`} class="post-thumbnail-link">
            <div class="post-thumbnail">
              <img src={post.imageUrl} alt={post.title} loading="lazy" />
            </div>
          </a>
        )}
        {post.type === 'link' && (
          <div class="post-link-badge">
            <svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor"><path d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z"/></svg>
            link
          </div>
        )}

        <div class="post-main">
          {/* Meta */}
          <div class="post-meta">
            <a href={`/r/${post.subreddit}`} class="subreddit-link">r/{post.subreddit}</a>
            <span class="meta-separator">•</span>
            <span class="posted-by">Posted by <a href={`/u/${post.author}`} class="user-link">u/{post.author}</a></span>
            <span class="meta-separator">•</span>
            <span class="post-time">{timeAgo(post.createdAt)}</span>
            {post.awards && post.awards.length > 0 && (
              <span class="meta-separator">•</span>
            )}
            <AwardBadges awards={post.awards} />
          </div>

          {/* Title */}
          <h2 class="post-title">
            {post.isNSFW && <span class="badge nsfw">NSFW</span>}
            {post.isSpoiler && <span class="badge spoiler">Spoiler</span>}
            {post.flair && (
              <span class="post-flair" style={`background:${post.flairColor || '#ff4500'}22;color:${post.flairColor || '#ff4500'};border:1px solid ${post.flairColor || '#ff4500'}44`}>
                {post.flair}
              </span>
            )}
            <a href={`/post/${post.id}`} class="post-title-link">{post.title}</a>
          </h2>

          {/* Preview text */}
          {post.type === 'text' && post.content && !compact && (
            <p class="post-preview">{post.content.slice(0, 200)}{post.content.length > 200 ? '...' : ''}</p>
          )}

          {/* Image */}
          {post.type === 'image' && post.imageUrl && !compact && (
            <a href={`/post/${post.id}`} class="post-image-link">
              <img src={post.imageUrl} alt={post.title} class="post-image" loading="lazy" />
            </a>
          )}

          {/* Link URL */}
          {post.type === 'link' && post.url && (
            <a href={post.url} class="post-external-link" target="_blank" rel="noopener noreferrer">
              {post.url.replace(/^https?:\/\//, '').slice(0, 60)}
              <svg viewBox="0 0 20 20" width="12" height="12" fill="currentColor" style="margin-left:4px"><path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z"/><path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z"/></svg>
            </a>
          )}

          {/* Action Bar */}
          <div class="post-actions">
            <a href={`/post/${post.id}`} class="action-btn comments-btn">
              <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path fill-rule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clip-rule="evenodd"/></svg>
              {formatNumber(post.commentCount)} Comments
            </a>
            <button class="action-btn share-btn" data-post-id={post.id} onclick="sharePost(this)">
              <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z"/></svg>
              Share
            </button>
            <button class="action-btn save-btn" data-post-id={post.id} onclick="savePost(this)">
              <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z"/></svg>
              Save
            </button>
            <button class="action-btn more-btn" onclick="showPostMenu(this)">
              <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z"/></svg>
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

// ─── Comment Tree ─────────────────────────────────────────────────────────────
export function CommentItem({ comment, depth = 0 }: { comment: Comment & { replies?: Comment[] }; depth?: number }) {
  const score = comment.upvotes - comment.downvotes
  return (
    <div class={`comment depth-${Math.min(depth, 6)}`} id={`comment-${comment.id}`}>
      <div class="comment-thread-line" />
      <div class="comment-body">
        <div class="comment-header">
          <a href={`/u/${comment.author}`} class="comment-author">{comment.author}</a>
          {depth === 0 && <span class="comment-op-badge" title="Original Poster"> OP</span>}
          <span class="comment-score">{formatNumber(score)} points</span>
          <span class="comment-time">{timeAgo(comment.createdAt)}</span>
          <AwardBadges awards={comment.awards} />
        </div>
        <div class="comment-text">{comment.content}</div>
        <div class="comment-actions">
          <button class="comment-vote up" data-id={comment.id} data-action="up">
            <svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor"><path d="M10 3l7 7H3l7-7z"/></svg>
          </button>
          <button class="comment-vote down" data-id={comment.id} data-action="down">
            <svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor"><path d="M10 17l-7-7h14l-7 7z"/></svg>
          </button>
          <button class="cmt-action-btn" onclick={`replyToComment('${comment.id}')`}>Reply</button>
          <button class="cmt-action-btn">Share</button>
          <button class="cmt-action-btn">Report</button>
          <button class="cmt-action-btn collapse-btn" onclick="collapseComment(this)">−</button>
        </div>
        {/* Reply form placeholder */}
        <div class="reply-form-container" id={`reply-form-${comment.id}`} style="display:none">
          <div class="reply-form">
            <textarea placeholder="What are your thoughts?" rows={3} class="reply-textarea" />
            <div class="reply-form-actions">
              <button class="btn-cancel" onclick={`cancelReply('${comment.id}')`}>Cancel</button>
              <button class="btn-submit-reply btn-primary" onclick={`submitReply('${comment.id}')`}>Reply</button>
            </div>
          </div>
        </div>
      </div>
      {/* Nested replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div class="comment-replies">
          {comment.replies.map(r => <CommentItem comment={r as any} depth={depth + 1} />)}
        </div>
      )}
    </div>
  )
}

// ─── Subreddit Sidebar Card ───────────────────────────────────────────────────
export function SubredditSideCard({ sub }: { sub: Subreddit }) {
  return (
    <div class="sidebar-card subreddit-about">
      <div class="sidebar-banner" style={`background:${sub.banner};`}>
        <div class="sidebar-banner-content">
          <div class="sidebar-sub-icon">{sub.icon}</div>
        </div>
      </div>
      <div class="sidebar-card-body">
        <h3 class="sidebar-sub-name">r/{sub.name}</h3>
        <p class="sidebar-sub-desc">{sub.description}</p>
        <div class="sidebar-stats">
          <div class="stat-item">
            <span class="stat-value">{formatNumber(sub.members)}</span>
            <span class="stat-label">Members</span>
          </div>
          <div class="stat-item">
            <span class="stat-value online">{formatNumber(sub.online)}</span>
            <span class="stat-label">Online</span>
          </div>
        </div>
        <div class="sidebar-divider" />
        <div class="sidebar-created">
          <svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor"><path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"/></svg>
          Created {new Date(sub.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </div>
        <button class="btn-primary join-btn" onclick="toggleJoin(this)">Join</button>
        <button class="btn-secondary create-post-btn" onclick="openCreatePost()">Create Post</button>
      </div>
    </div>
  )
}

// ─── Popular Communities Sidebar ──────────────────────────────────────────────
export function PopularCommunitiesSidebar({ subs }: { subs: Subreddit[] }) {
  return (
    <div class="sidebar-card">
      <div class="sidebar-card-header">Top Communities</div>
      <div class="sidebar-card-body communities-list">
        {subs.slice(0, 8).map((sub, i) => (
          <a href={`/r/${sub.name}`} class="community-item">
            <span class="community-rank">{i + 1}</span>
            <span class="community-icon-small">{sub.icon}</span>
            <div class="community-info">
              <span class="community-name">r/{sub.name}</span>
              <span class="community-members">{formatNumber(sub.members)} members</span>
            </div>
            <button class="btn-join-small" onclick="event.preventDefault(); toggleJoin(this)">Join</button>
          </a>
        ))}
      </div>
      <a href="/communities" class="sidebar-view-all">View All Communities →</a>
    </div>
  )
}

// ─── Home Sidebar ─────────────────────────────────────────────────────────────
export function HomeSidebar({ subs }: { subs: Subreddit[] }) {
  return (
    <aside class="sidebar">
      {/* Premium Card */}
      <div class="sidebar-card premium-card">
        <div class="premium-header">
          <span class="premium-icon">🏆</span>
          <div>
            <div class="premium-title">Reddit Premium</div>
            <div class="premium-desc">The best Reddit experience, with monthly Coins</div>
          </div>
        </div>
        <button class="btn-premium" onclick="alert('Reddit Premium is not available in this demo')">Try Now</button>
      </div>

      {/* Create Post */}
      <div class="sidebar-card create-post-card">
        <div class="create-post-inner" onclick="openCreatePost()">
          <div class="create-avatar-placeholder">
            <svg viewBox="0 0 20 20" width="24" height="24" fill="currentColor"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/></svg>
          </div>
          <input type="text" placeholder="Create Post" class="create-post-input" readonly onclick="openCreatePost()" />
          <div class="create-post-icons">
            <button class="create-icon-btn" title="Image/Video">
              <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor"><path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"/></svg>
            </button>
            <button class="create-icon-btn" title="Link">
              <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor"><path d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z"/></svg>
            </button>
          </div>
        </div>
      </div>

      {/* Popular Communities */}
      <PopularCommunitiesSidebar subs={subs} />

      {/* Reddit Info */}
      <div class="sidebar-card">
        <div class="sidebar-card-body reddit-info">
          <p>Use of this site constitutes acceptance of our User Agreement and Privacy Policy.</p>
          <div class="info-links">
            <a href="#">Help</a>
            <a href="#">About</a>
            <a href="#">Careers</a>
            <a href="#">Press</a>
            <a href="#">Blog</a>
            <a href="#">Rules</a>
            <a href="#">Privacy Policy</a>
            <a href="#">User Agreement</a>
          </div>
          <p class="reddit-copyright">Reddit Inc © 2024. All rights reserved.</p>
        </div>
      </div>
    </aside>
  )
}
