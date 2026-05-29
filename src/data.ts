// In-memory data store for Reddit Clone

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  avatar: string;
  karma: number;
  createdAt: string;
  bio: string;
}

export interface Subreddit {
  id: string;
  name: string;
  displayName: string;
  description: string;
  icon: string;
  banner: string;
  members: number;
  online: number;
  createdAt: string;
  rules: string[];
  moderators: string[];
  isNSFW: boolean;
  category: string;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  type: 'text' | 'image' | 'link' | 'video';
  url?: string;
  imageUrl?: string;
  author: string;
  subreddit: string;
  upvotes: number;
  downvotes: number;
  commentCount: number;
  createdAt: string;
  awards: string[];
  flair?: string;
  flairColor?: string;
  isPinned: boolean;
  isNSFW: boolean;
  isSpoiler: boolean;
  isLocked: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  parentId: string | null;
  author: string;
  content: string;
  upvotes: number;
  downvotes: number;
  createdAt: string;
  awards: string[];
  isDeleted: boolean;
}

export interface Vote {
  userId: string;
  targetId: string;
  targetType: 'post' | 'comment';
  value: 1 | -1;
}

// ─── Seed Data ───────────────────────────────────────────────────────────────

export const users: User[] = [
  {
    id: 'u1', username: 'cosmic_voyager', email: 'cosmic@example.com', password: 'pass123',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=cosmic',
    karma: 45823, createdAt: '2019-03-15', bio: 'Space enthusiast | Amateur astronomer 🚀'
  },
  {
    id: 'u2', username: 'pixel_dreamer', email: 'pixel@example.com', password: 'pass123',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=pixel',
    karma: 12340, createdAt: '2020-07-22', bio: 'Designer by day, gamer by night 🎮'
  },
  {
    id: 'u3', username: 'quantum_coder', email: 'quantum@example.com', password: 'pass123',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=quantum',
    karma: 89201, createdAt: '2018-01-10', bio: 'Software engineer | Open source contributor 💻'
  },
  {
    id: 'u4', username: 'mountain_wanderer', email: 'mountain@example.com', password: 'pass123',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mountain',
    karma: 5432, createdAt: '2021-09-05', bio: 'Hiker | Photographer 📸'
  },
  {
    id: 'u5', username: 'neon_phoenix', email: 'neon@example.com', password: 'pass123',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=neon',
    karma: 33100, createdAt: '2020-02-14', bio: 'Music producer | Sound designer 🎵'
  },
  {
    id: 'u6', username: 'stellar_chef', email: 'stellar@example.com', password: 'pass123',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=stellar',
    karma: 7890, createdAt: '2022-06-30', bio: 'Home cook | Recipe tester 🍕'
  },
];

export const subreddits: Subreddit[] = [
  {
    id: 's1', name: 'programming', displayName: 'Programming',
    description: 'Computer programming news, discussion and more.',
    icon: '💻', banner: '#0079d3',
    members: 6400000, online: 8200, createdAt: '2008-01-25',
    rules: ['Be civil', 'No spam', 'Relevant content only', 'No job postings'],
    moderators: ['quantum_coder', 'pixel_dreamer'], isNSFW: false, category: 'Technology'
  },
  {
    id: 's2', name: 'worldnews', displayName: 'World News',
    description: 'A place for major news from around the world.',
    icon: '🌍', banner: '#ff4500',
    members: 31200000, online: 45000, createdAt: '2008-01-25',
    rules: ['Link to credible sources', 'No editorialized titles', 'Be civil'],
    moderators: ['cosmic_voyager'], isNSFW: false, category: 'News'
  },
  {
    id: 's3', name: 'gaming', displayName: 'Gaming',
    description: 'A subreddit for (almost) anything related to games.',
    icon: '🎮', banner: '#ff6314',
    members: 38500000, online: 62000, createdAt: '2008-01-25',
    rules: ['No spam', 'No toxic behavior', 'Mark spoilers'],
    moderators: ['pixel_dreamer', 'neon_phoenix'], isNSFW: false, category: 'Entertainment'
  },
  {
    id: 's4', name: 'science', displayName: 'Science',
    description: 'The science subreddit. Read about the latest advances in astronomy, biology, medicine, physics, social science, and more.',
    icon: '🔬', banner: '#5f99cf',
    members: 32100000, online: 18500, createdAt: '2008-01-25',
    rules: ['Peer-reviewed sources preferred', 'Be respectful', 'No pseudoscience'],
    moderators: ['cosmic_voyager', 'quantum_coder'], isNSFW: false, category: 'Science'
  },
  {
    id: 's5', name: 'todayilearned', displayName: 'Today I Learned',
    description: 'You learn something new every day; what did you learn today?',
    icon: '📚', banner: '#c18d42',
    members: 40200000, online: 21000, createdAt: '2008-01-25',
    rules: ['Must be verifiable', 'No recent news', 'No personal experiences'],
    moderators: ['mountain_wanderer'], isNSFW: false, category: 'Education'
  },
  {
    id: 's6', name: 'aww', displayName: 'Aww',
    description: 'Things that make you go AWW! -- like puppies, bunnies, babies, and so on...',
    icon: '🐾', banner: '#ff585b',
    members: 35800000, online: 29000, createdAt: '2008-01-25',
    rules: ['No sad content', 'No spam', 'Keep it cute'],
    moderators: ['stellar_chef'], isNSFW: false, category: 'Animals'
  },
  {
    id: 's7', name: 'technology', displayName: 'Technology',
    description: 'Subreddit dedicated to the news and discussions about the creation and use of technology.',
    icon: '⚡', banner: '#46d160',
    members: 14700000, online: 12000, createdAt: '2008-01-25',
    rules: ['No spam', 'No low quality posts', 'Be constructive'],
    moderators: ['quantum_coder'], isNSFW: false, category: 'Technology'
  },
  {
    id: 's8', name: 'movies', displayName: 'Movies',
    description: 'News & Discussion about Major Motion Pictures',
    icon: '🎬', banner: '#7193ff',
    members: 30100000, online: 16800, createdAt: '2008-01-25',
    rules: ['Use spoiler tags', 'No piracy', 'Be civil'],
    moderators: ['neon_phoenix', 'pixel_dreamer'], isNSFW: false, category: 'Entertainment'
  },
  {
    id: 's9', name: 'funny', displayName: 'Funny',
    description: 'Welcome to r/Funny, Reddit\'s largest humour depository.',
    icon: '😂', banner: '#ffd635',
    members: 55600000, online: 78000, createdAt: '2008-01-25',
    rules: ['No repost spam', 'Must be funny', 'No hate speech'],
    moderators: ['stellar_chef', 'mountain_wanderer'], isNSFW: false, category: 'Humor'
  },
  {
    id: 's10', name: 'askreddit', displayName: 'AskReddit',
    description: 'AskReddit is the place to ask and answer thought-provoking questions.',
    icon: '❓', banner: '#ff6314',
    members: 44500000, online: 52000, createdAt: '2008-01-25',
    rules: ['Must be a question', 'No personal attacks', 'No yes/no questions'],
    moderators: ['cosmic_voyager', 'neon_phoenix'], isNSFW: false, category: 'Social'
  },
  {
    id: 's11', name: 'food', displayName: 'Food',
    description: 'The hub for Food Images and more on Reddit',
    icon: '🍔', banner: '#d93900',
    members: 22300000, online: 9800, createdAt: '2008-01-25',
    rules: ['Post your own food', 'No spam', 'Include recipe if asked'],
    moderators: ['stellar_chef'], isNSFW: false, category: 'Food'
  },
  {
    id: 's12', name: 'Showerthoughts', displayName: 'Shower Thoughts',
    description: 'A subreddit for sharing those miniature epiphanies you have that highlight the oddities within the familiar.',
    icon: '🚿', banner: '#a5a4bf',
    members: 26800000, online: 14200, createdAt: '2011-05-21',
    rules: ['Must be an original thought', 'No puns', 'Keep it clean'],
    moderators: ['mountain_wanderer', 'cosmic_voyager'], isNSFW: false, category: 'Casual'
  },
];

export const posts: Post[] = [
  {
    id: 'p1', title: 'After 10 years of programming, I finally understand recursion',
    content: 'It all clicked when I realized recursion is just a function calling a smaller version of the same problem. Here is a simple way to think about it...',
    type: 'text', author: 'quantum_coder', subreddit: 'programming',
    upvotes: 48923, downvotes: 421, commentCount: 1243,
    createdAt: new Date(Date.now() - 3 * 3600000).toISOString(),
    awards: ['gold', 'silver', 'wholesome'], flair: 'Discussion', flairColor: '#0079d3',
    isPinned: false, isNSFW: false, isSpoiler: false, isLocked: false
  },
  {
    id: 'p2', title: 'Scientists discover new species of deep-sea creature that produces its own light',
    content: 'Researchers at the Monterey Bay Aquarium Research Institute have documented a previously unknown bioluminescent species found at depths of over 3,000 meters.',
    type: 'text', author: 'cosmic_voyager', subreddit: 'science',
    upvotes: 92100, downvotes: 820, commentCount: 2830,
    createdAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    awards: ['gold', 'platinum', 'silver'], flair: 'Biology', flairColor: '#5f99cf',
    isPinned: false, isNSFW: false, isSpoiler: false, isLocked: false
  },
  {
    id: 'p3', title: 'My dog learned to open the fridge. This is either adorable or terrifying.',
    content: 'Came home to find him proudly sitting next to an empty cheese plate. I am not even mad, I am impressed.',
    type: 'image',
    imageUrl: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=640&h=400&fit=crop',
    author: 'mountain_wanderer', subreddit: 'aww',
    upvotes: 154200, downvotes: 1100, commentCount: 4510,
    createdAt: new Date(Date.now() - 8 * 3600000).toISOString(),
    awards: ['gold', 'wholesome', 'silver', 'silver'],
    isPinned: false, isNSFW: false, isSpoiler: false, isLocked: false
  },
  {
    id: 'p4', title: 'TIL that honey never spoils. Archaeologists have found 3000-year-old honey in Egyptian tombs that was still edible.',
    content: '',
    type: 'text', author: 'stellar_chef', subreddit: 'todayilearned',
    upvotes: 78400, downvotes: 650, commentCount: 1620,
    createdAt: new Date(Date.now() - 12 * 3600000).toISOString(),
    awards: ['silver', 'wholesome'],
    isPinned: false, isNSFW: false, isSpoiler: false, isLocked: false
  },
  {
    id: 'p5', title: 'The new open-source AI model outperforms GPT-4 on most benchmarks',
    content: 'A newly released open-source language model has achieved remarkable scores across standard AI benchmarks, raising questions about the future of proprietary AI development.',
    type: 'link', url: 'https://example.com/ai-news', author: 'quantum_coder', subreddit: 'technology',
    upvotes: 31500, downvotes: 2100, commentCount: 890,
    createdAt: new Date(Date.now() - 18 * 3600000).toISOString(),
    awards: ['gold'],
    flair: 'AI/ML', flairColor: '#46d160',
    isPinned: false, isNSFW: false, isSpoiler: false, isLocked: false
  },
  {
    id: 'p6', title: 'What is something that was considered rude 20 years ago but is totally normal now?',
    content: '',
    type: 'text', author: 'neon_phoenix', subreddit: 'askreddit',
    upvotes: 43200, downvotes: 890, commentCount: 12400,
    createdAt: new Date(Date.now() - 22 * 3600000).toISOString(),
    awards: ['silver', 'silver', 'wholesome'],
    isPinned: false, isNSFW: false, isSpoiler: false, isLocked: false
  },
  {
    id: 'p7', title: 'Just shipped my first indie game after 3 years of solo development!',
    content: 'I started this as a hobby project and it spiraled into something I am genuinely proud of. It is a puzzle platformer inspired by Celeste and Portal. Link in comments!',
    type: 'image',
    imageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=640&h=400&fit=crop',
    author: 'pixel_dreamer', subreddit: 'gaming',
    upvotes: 62800, downvotes: 430, commentCount: 3210,
    createdAt: new Date(Date.now() - 30 * 3600000).toISOString(),
    awards: ['gold', 'platinum', 'wholesome', 'silver'],
    flair: 'Indie', flairColor: '#ff6314',
    isPinned: false, isNSFW: false, isSpoiler: false, isLocked: false
  },
  {
    id: 'p8', title: 'My attempt at homemade ramen from scratch. 18 hours of effort.',
    content: 'Made the broth from scratch with pork bones, chicken feet, kombu, and dried mushrooms. The noodles are hand-pulled. I think I have a problem.',
    type: 'image',
    imageUrl: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=640&h=400&fit=crop',
    author: 'stellar_chef', subreddit: 'food',
    upvotes: 29800, downvotes: 210, commentCount: 872,
    createdAt: new Date(Date.now() - 36 * 3600000).toISOString(),
    awards: ['gold', 'wholesome'],
    isPinned: false, isNSFW: false, isSpoiler: false, isLocked: false
  },
  {
    id: 'p9', title: 'Every font designer has to make an "I" that looks like a capital "i" and a lowercase "L".',
    content: '',
    type: 'text', author: 'pixel_dreamer', subreddit: 'Showerthoughts',
    upvotes: 18700, downvotes: 320, commentCount: 542,
    createdAt: new Date(Date.now() - 44 * 3600000).toISOString(),
    awards: ['silver'],
    isPinned: false, isNSFW: false, isSpoiler: false, isLocked: false
  },
  {
    id: 'p10', title: 'US Congress passes bipartisan infrastructure bill worth $1.2 trillion',
    content: 'The legislation includes investments in roads, bridges, broadband internet, water systems, and public transit.',
    type: 'text', author: 'cosmic_voyager', subreddit: 'worldnews',
    upvotes: 56700, downvotes: 4100, commentCount: 6800,
    createdAt: new Date(Date.now() - 52 * 3600000).toISOString(),
    awards: ['silver', 'gold'],
    isPinned: false, isNSFW: false, isSpoiler: false, isLocked: false
  },
  {
    id: 'p11', title: 'The new action film "Velocity" is the most fun I have had in a cinema in years [Review]',
    content: 'Non-stop action, surprisingly great writing, and practical effects that make you feel every punch. Go see it while it is in theaters.',
    type: 'text', author: 'neon_phoenix', subreddit: 'movies',
    upvotes: 23100, downvotes: 1800, commentCount: 1120,
    createdAt: new Date(Date.now() - 60 * 3600000).toISOString(),
    awards: ['silver'],
    flair: 'Review', flairColor: '#7193ff',
    isPinned: false, isNSFW: false, isSpoiler: false, isLocked: false
  },
  {
    id: 'p12', title: 'I asked my 5-year-old nephew why the sky is blue. His answer was better than the actual science.',
    content: '"Because God painted it and blue was his favorite color. He must have run out though because at sunset he had to use the leftover orange." Honestly cannot argue.',
    type: 'text', author: 'mountain_wanderer', subreddit: 'funny',
    upvotes: 89300, downvotes: 720, commentCount: 2340,
    createdAt: new Date(Date.now() - 72 * 3600000).toISOString(),
    awards: ['gold', 'wholesome', 'silver', 'silver'],
    isPinned: false, isNSFW: false, isSpoiler: false, isLocked: false
  },
];

export const comments: Comment[] = [
  {
    id: 'c1', postId: 'p1', parentId: null, author: 'pixel_dreamer',
    content: 'The best explanation I have heard is from the book "Gödel, Escher, Bach". It explains how self-reference works in both math and music.',
    upvotes: 4230, downvotes: 45, createdAt: new Date(Date.now() - 2.5 * 3600000).toISOString(),
    awards: ['silver'], isDeleted: false
  },
  {
    id: 'c2', postId: 'p1', parentId: null, author: 'neon_phoenix',
    content: 'To understand recursion, you must first understand recursion.',
    upvotes: 8921, downvotes: 12, createdAt: new Date(Date.now() - 2.8 * 3600000).toISOString(),
    awards: ['gold', 'silver'], isDeleted: false
  },
  {
    id: 'c3', postId: 'p1', parentId: 'c2', author: 'stellar_chef',
    content: 'This made me groan AND laugh at the same time. Take my upvote.',
    upvotes: 2100, downvotes: 8, createdAt: new Date(Date.now() - 2.6 * 3600000).toISOString(),
    awards: [], isDeleted: false
  },
  {
    id: 'c4', postId: 'p1', parentId: 'c2', author: 'quantum_coder',
    content: 'Classic. I have used this in every recursion lecture I have given.',
    upvotes: 1450, downvotes: 5, createdAt: new Date(Date.now() - 2.4 * 3600000).toISOString(),
    awards: [], isDeleted: false
  },
  {
    id: 'c5', postId: 'p1', parentId: null, author: 'mountain_wanderer',
    content: 'What finally clicked for me was thinking of it like Russian nesting dolls. Each doll contains a smaller version of itself, until you hit the smallest one.',
    upvotes: 3450, downvotes: 20, createdAt: new Date(Date.now() - 2.2 * 3600000).toISOString(),
    awards: ['wholesome'], isDeleted: false
  },
  {
    id: 'c6', postId: 'p3', parentId: null, author: 'cosmic_voyager',
    content: 'At this point your dog is not a pet, he is a roommate who pays in emotional support.',
    upvotes: 12400, downvotes: 30, createdAt: new Date(Date.now() - 7.5 * 3600000).toISOString(),
    awards: ['gold', 'wholesome'], isDeleted: false
  },
  {
    id: 'c7', postId: 'p3', parentId: null, author: 'neon_phoenix',
    content: 'He just discovered the greatest invention in human history. He is thriving.',
    upvotes: 8750, downvotes: 18, createdAt: new Date(Date.now() - 7 * 3600000).toISOString(),
    awards: ['silver'], isDeleted: false
  },
  {
    id: 'c8', postId: 'p7', parentId: null, author: 'quantum_coder',
    content: 'This is genuinely impressive. Solo development for 3 years is no small feat. The art style looks beautiful.',
    upvotes: 5670, downvotes: 22, createdAt: new Date(Date.now() - 29 * 3600000).toISOString(),
    awards: ['wholesome'], isDeleted: false
  },
  {
    id: 'c9', postId: 'p7', parentId: null, author: 'cosmic_voyager',
    content: 'The fact that you shipped it is what matters most. Most solo projects die in development hell. Congratulations!',
    upvotes: 4380, downvotes: 10, createdAt: new Date(Date.now() - 28 * 3600000).toISOString(),
    awards: ['silver'], isDeleted: false
  },
  {
    id: 'c10', postId: 'p6', parentId: null, author: 'stellar_chef',
    content: 'Looking at your phone during dinner. Now everyone does it, including the people who used to yell at you for it.',
    upvotes: 34200, downvotes: 450, createdAt: new Date(Date.now() - 21 * 3600000).toISOString(),
    awards: ['gold', 'silver'], isDeleted: false
  },
  {
    id: 'c11', postId: 'p6', parentId: null, author: 'mountain_wanderer',
    content: 'Wearing headphones in public. Used to be seen as antisocial. Now it is universally understood as "do not talk to me."',
    upvotes: 28900, downvotes: 310, createdAt: new Date(Date.now() - 20 * 3600000).toISOString(),
    awards: ['silver', 'wholesome'], isDeleted: false
  },
  {
    id: 'c12', postId: 'p6', parentId: 'c10', author: 'pixel_dreamer',
    content: 'My parents still give me grief for this even though they are also on their phones.',
    upvotes: 9800, downvotes: 40, createdAt: new Date(Date.now() - 19.5 * 3600000).toISOString(),
    awards: [], isDeleted: false
  },
];

export const votes: Vote[] = [];

// ─── Helper functions ─────────────────────────────────────────────────────────

export function getPostById(id: string): Post | undefined {
  return posts.find(p => p.id === id);
}

export function getPostsBySubreddit(name: string): Post[] {
  return posts.filter(p => p.subreddit === name).sort((a, b) =>
    b.upvotes - a.upvotes
  );
}

export function getCommentsByPostId(postId: string): Comment[] {
  return comments.filter(c => c.postId === postId);
}

export function getSubredditByName(name: string): Subreddit | undefined {
  return subreddits.find(s => s.name === name);
}

export function getUserByUsername(username: string): User | undefined {
  return users.find(u => u.username === username);
}

export function formatNumber(n: number): string {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return n.toString();
}

export function timeAgo(dateStr: string): string {
  const now = Date.now();
  const past = new Date(dateStr).getTime();
  const diff = now - past;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  const months = Math.floor(diff / 2592000000);
  const years = Math.floor(diff / 31536000000);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
  if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
  if (days < 30) return `${days} day${days !== 1 ? 's' : ''} ago`;
  if (months < 12) return `${months} month${months !== 1 ? 's' : ''} ago`;
  return `${years} year${years !== 1 ? 's' : ''} ago`;
}

export const awardIcons: Record<string, { emoji: string; color: string }> = {
  gold: { emoji: '🏅', color: '#ffd700' },
  silver: { emoji: '🥈', color: '#c0c0c0' },
  platinum: { emoji: '💎', color: '#e5e4e2' },
  wholesome: { emoji: '🌟', color: '#ff8717' },
};
