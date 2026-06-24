
import { Service, Order, Gig, DetailedGig, AppNotification, Conversation, Message, Suggestion, Transaction, SavedTalent } from './types';

export const SUGGESTIONS: Suggestion[] = [
  { text: 'mock.cat.web', category: 'mock.cat.prog', icon: "🌐" },
  { text: 'mock.sug.cyber', category: 'mock.cat.sec', icon: "🔒" },
  { text: 'mock.cat.ai', category: 'mock.cat.ai_short', icon: "🤖" },
  { text: 'mock.sug.cloud', category: 'mock.cat.cloud_short', icon: "☁️" },
  { text: 'mock.cat.design', category: 'mock.cat.design_short', icon: "🎨" },
  { text: 'mock.cat.video', category: 'mock.cat.video_short', icon: "🎬" },
  { text: 'mock.cat.audio', category: 'mock.cat.audio_short', icon: "🎙️" },
  { text: 'mock.cat.data', category: 'mock.cat.data_short', icon: "📊" },
  { text: 'mock.sug.mobile', category: 'mock.cat.prog', icon: "📱" },
  { text: 'mock.sug.seo', category: 'mock.cat.marketing', icon: "🔍" }
];

export const TRENDING_SEARCHES = [
  'mock.trend.react',
  'mock.trend.logo',
  'mock.trend.ai_creator',
  'mock.trend.blockchain'
];

export const CATEGORIES = [
  'mock.cat.web',
  'mock.cat.design',
  'mock.cat.ai',
  'mock.cat.audio',
  'mock.cat.video',
  'mock.cat.cyber',
  'mock.cat.crypto',
  'mock.cat.data'
];

// Map categories to FontAwesome icons for consistent UI branding across search and service views
export const CATEGORY_ICONS: Record<string, string> = {
  'mock.cat.web': "fa-code",
  'mock.cat.design': "fa-paint-brush",
  'mock.cat.ai': "fa-robot",
  'mock.cat.audio': "fa-microphone",
  'mock.cat.video': "fa-video",
  'mock.cat.cyber': "fa-shield-alt",
  'mock.cat.crypto': "fa-link",
  'mock.cat.data': "fa-chart-bar"
};

export const POPULAR_SERVICES: Service[] = [
  { id: '1', title: 'mock.cat.web', image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=400&h=500&q=80', color: 'bg-orange-600' },
  { id: '2', title: 'Graphic Design', image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=400&h=500&q=80', color: 'bg-orange-500' },
  { id: '3', title: 'AI Consulting', image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=400&h=500&q=80', color: 'bg-amber-500' },
  { id: '4', title: 'Voice Over', image: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=400&h=500&q=80', color: 'bg-yellow-500' },
  { id: '5', title: 'Video Editing', image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=400&h=500&q=80', color: 'bg-orange-700' },
  { id: '6', title: 'Cyber Security', image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=400&h=500&q=80', color: 'bg-orange-600' },
  { id: '7', title: 'Crypto & Blockchain', image: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=400&h=500&q=80', color: 'bg-amber-600' },
  { id: '8', title: 'Data Science', image: 'https://images.unsplash.com/photo-1551288049-bbbda536639a?auto=format&fit=crop&w=400&h=500&q=80', color: 'bg-yellow-600' },
];

export const TRUSTED_COMPANIES = ["إينوفيت كورب", "ديزاين هاب", "تيك فلو", "إيكو ستايل", "نكست جين", "بيكسل فورج"];

export const SEARCH_RESULT_GIGS: Gig[] = [
  {
    id: 'G-1',
    creatorId: 'usr-123', // Matches current user login mock
    title: 'mock.gigs.1.title',
    priceUSD: 250,
    priceDZD: 50000,
    views: 1240,
    orders: 42,
    category: 'mock.cat.web',
    deliveryTime: 3,
    image: 'https://images.unsplash.com/photo-1618477247222-acbdb0e159b3?auto=format&fit=crop&w=400&q=80',
    seller: { name: 'mock.users.julian.name', avatar: 'https://i.pravatar.cc/150?u=julian', rating: 4.9, level: 'Pro', reviewsCount: 124 }
  },
  {
    id: 'G-2',
    creatorId: 'usr-999', // Different user
    title: 'mock.gigs.2.title',
    priceUSD: 850,
    priceDZD: 170000,
    views: 890,
    orders: 15,
    category: 'mock.cat.ai',
    deliveryTime: 7,
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=400&q=80',
    seller: { name: 'mock.users.sophia.name', avatar: 'https://i.pravatar.cc/150?u=sophia', rating: 5.0, level: 'Top Rated', reviewsCount: 89 }
  },
  {
    id: 'G-3',
    creatorId: 'usr-888', // Different user
    title: 'mock.gigs.3.title',
    priceUSD: 495,
    priceDZD: 99000,
    views: 2100,
    orders: 67,
    category: 'mock.cat.design',
    deliveryTime: 5,
    image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=400&q=80',
    seller: { name: 'mock.users.forge.name', avatar: 'https://i.pravatar.cc/150?u=forge', rating: 4.8, level: 'Level 2', reviewsCount: 215 }
  }
];

export const MOCK_NOTIFICATIONS: AppNotification[] = [
  { id: 'n-1', type: 'order', title: 'mock.notif.1.title', message: 'mock.notif.1.message', timestamp: 'mock.notif.1.time', read: false },
  { id: 'n-2', type: 'message', title: 'mock.notif.2.title', message: 'mock.notif.2.message', timestamp: 'mock.notif.2.time', read: false },
];

export const CLIENT_MOCK_ORDERS: Order[] = [
  {
    id: 'ORD-001',
    title: 'mock.cat.web',
    partnerName: 'mock.users.julian.name',
    partnerId: 'usr-j',
    buyerId: 'usr-123',
    sellerId: 'usr-j',
    price: 1200,
    currency: 'USD',
    status: 'In Progress',
    progress: 30
  },
  {
    id: 'ORD-002',
    title: 'mock.orders.2.title',
    partnerName: 'mock.users.sophia.name',
    partnerId: 'usr-s',
    buyerId: 'usr-123',
    sellerId: 'usr-s',
    price: 170000,
    currency: 'DZD',
    status: 'Completed',
    progress: 65
  },
];

export const FREELANCER_MOCK_ORDERS: Order[] = [
  {
    id: 'ORD-901',
    title: 'mock.orders.3.title',
    partnerName: 'mock.users.bluesky.name',
    partnerId: 'usr-555',
    buyerId: 'usr-555',
    sellerId: 'usr-123',
    price: 450,
    currency: 'USD',
    status: 'In Progress',
    dueDate: 'mock.date.oct24',
    progress: 15
  },
  {
    id: 'ORD-902',
    title: 'mock.orders.4.title',
    partnerName: 'mock.users.ecostream.name',
    partnerId: 'usr-444',
    buyerId: 'usr-444',
    sellerId: 'usr-123',
    price: 180000,
    currency: 'DZD',
    status: 'Delivered',
    dueDate: 'mock.date.oct20',
    progress: 100
  },
];

export const FREELANCER_MOCK_GIGS: Gig[] = [
  {
    id: 'GIG-1',
    creatorId: 'usr-123',
    title: 'mock.gigs.4.title',
    priceUSD: 250,
    priceDZD: 50000,
    views: 1240,
    orders: 42,
    category: 'mock.cat.web',
    deliveryTime: 3,
    image: 'https://images.unsplash.com/photo-1618477247222-acbdb0e159b3?auto=format&fit=crop&w=300&q=80',
    seller: { name: 'mock.users.julian.name', avatar: 'https://i.pravatar.cc/150?u=julian', rating: 4.8, level: 'Pro', reviewsCount: 124 }
  },
];

export const MOCK_SAVED_TALENT: SavedTalent[] = [
  { id: '1', name: 'mock.users.sophia.name', avatar: 'https://i.pravatar.cc/150?u=sophia', title: 'mock.talent.1.title', rating: 5.0, skills: ['Python', 'TensorFlow', 'NLP'] },
  { id: '2', name: 'mock.users.forge.name', avatar: 'https://i.pravatar.cc/150?u=forge', title: 'mock.talent.2.title', rating: 4.8, skills: ['Photoshop', 'Illustrator', 'Branding'] },
  { id: '3', name: 'mock.users.devguru.name', avatar: 'https://i.pravatar.cc/150?u=dev', title: 'mock.talent.3.title', rating: 4.9, skills: ['React', 'Node.js', 'AWS'] }
];

export const MOCK_DETAILED_GIG: DetailedGig = {
  id: 'GIG-WEB-001',
  creatorId: 'usr-123',
  title: 'mock.gigs.detailed.title',
  priceUSD: 495,
  priceDZD: 99000,
  views: 3421,
  orders: 128,
  category: 'mock.cat.web',
  deliveryTime: 3,
  image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
  seller: {
    name: 'mock.users.julian.name',
    avatar: 'https://i.pravatar.cc/150?u=julian',
    rating: 4.8,
    level: 'Pro',
    reviewsCount: 1242
  },
  images: [
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80'
  ],
  description: `<p>Developing elegant and professional React applications with unique Horr aesthetics.</p>`,
  packages: [
    { type: 'Basic', name: 'mock.pkg.basic.name', priceUSD: 495, priceDZD: 99000, description: 'mock.pkg.basic.desc', deliveryTime: 'mock.pkg.basic.delivery', revisions: 'mock.pkg.basic.revisions', features: ['Single Page', 'Responsive Design'] }
  ],
  faqs: [{ question: "What technologies are used?", answer: "React, Tailwind CSS, and Gemini AI." }],
  ratingStats: { average: 4.8, total: 1242, distribution: { 5: 1050, 4: 120, 3: 50, 2: 15, 1: 7 } },
  reviews: [{ id: 'rev-1', author: 'mock.users.elena.name', avatar: 'https://i.pravatar.cc/150?u=elena', rating: 5, comment: 'mock.review.1.comment', date: 'mock.review.1.date', helpfulCount: 12 }]
};

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    participant: { id: 'usr-s', name: 'mock.users.sophia.name', avatar: 'https://i.pravatar.cc/150?u=sophia', role: 'freelancer', isOnline: true, level: 'mock.users.sophia.level', location: 'mock.users.sophia.location', rating: 5.0, memberSince: '2023' },
    lastMessage: "لقد راجعت المتطلبات. متى يمكننا البدء في مرحلة تدريب النموذج؟",
    lastMessageTime: 'mock.time.1045',
    unreadCount: 2,
    status: 'active',
    activeOrderId: 'ORD-002'
  },
  {
    id: 'conv-2',
    participant: { id: 'usr-j', name: 'mock.users.julian.name', avatar: 'https://i.pravatar.cc/150?u=julian', role: 'freelancer', isOnline: false, level: 'mock.users.julian.level', location: 'mock.users.julian.location', rating: 4.9, memberSince: '2022' },
    lastMessage: "تخطيط واجهة المستخدم الجديد جاهز لملاحظاتك.",
    lastMessageTime: 'mock.time.yesterday',
    unreadCount: 0,
    status: 'active',
    activeOrderId: 'ORD-001'
  }
];

export const MOCK_MESSAGES: Record<string, Message[]> = {
  'conv-1': [
    { id: 'm-1', conversationId: 'conv-1', senderId: 'usr-s', text: "مرحباً! شكراً لتواصلك بخصوص مشروع الذكاء الاصطناعي الخاص بك.", timestamp: 'mock.time.1000', isRead: true },
    { id: 'm-2', conversationId: 'conv-1', senderId: 'me', text: "بالتأكيد! نحن بحاجة إلى متخصص يفهم النماذج اللغوية الكبيرة.", timestamp: 'mock.time.1015', isRead: true },
    { id: 'm-3', conversationId: 'conv-1', senderId: 'usr-s', text: "لقد راجعت المتطلبات. متى يمكننا البدء في مرحلة تدريب النموذج؟", timestamp: 'mock.time.1045', isRead: false },
  ],
  'conv-2': [
    { id: 'm-4', conversationId: 'conv-2', senderId: 'usr-j', text: "مرحباً! لقد انتهيت للتو من المفاهيم الأولية.", timestamp: 'mock.time.yesterday', isRead: true }
  ]
};

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 'TX-1001', type: 'deposit', amount: 500, currency: 'USD', status: 'completed', date: '2023-10-25T14:30:00Z', description: 'mock.tx.1.desc', method: 'mock.tx.1.method' },
  { id: 'TX-1002', type: 'purchase', amount: 250, currency: 'USD', status: 'completed', date: '2023-10-26T09:15:00Z', description: 'mock.tx.2.desc', referenceId: 'ORD-001' },
  { id: 'TX-1003', type: 'fee', amount: 12.50, currency: 'USD', status: 'completed', date: '2023-10-26T09:15:01Z', description: 'mock.tx.3.desc' },
  { id: 'TX-1004', type: 'sale', amount: 450, currency: 'USD', status: 'pending', date: '2023-10-27T16:20:00Z', description: 'mock.tx.4.desc', referenceId: 'ORD-901' },
  { id: 'TX-1005', type: 'withdrawal', amount: 100, currency: 'USD', status: 'completed', date: '2023-10-28T10:00:00Z', description: 'mock.tx.5.desc', method: 'mock.tx.5.method' },
  { id: 'TX-1006', type: 'refund', amount: 85, currency: 'USD', status: 'completed', date: '2023-10-29T11:45:00Z', description: 'mock.tx.6.desc', referenceId: 'ORD-888' },
];
