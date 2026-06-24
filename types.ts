
export type UserRole = 'client' | 'freelancer';

export interface BaridimobAccount {
  firstName: string;
  lastName: string;
  phone: string;
  rip: string;
  cle: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  balanceUSD?: number;
  balanceDZD?: number;
  baridimob?: BaridimobAccount;
}

export type ViewType = 'landing' | 'auth-login' | 'auth-register' | 'auth-reset' | 'dashboard' | 'service-detail' | 'search' | 'notifications' | 'checkout';

export interface Service {
  id: string;
  title: string;
  image: string;
  color: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface DashboardStat {
  label: string;
  value: string | number;
  icon: string;
  trend?: string;
}

export type OrderStatus = 'In Progress' | 'Completed' | 'Cancelled' | 'Delivered' | 'Late' | 'Cancellation Requested' | 'Disputed' | 'Refunded';

export interface DeliveryFile {
  name: string;
  size: number;
  type: string;
  url?: string;
}

export interface Delivery {
  id: string;
  deliveredAt: string;
  message: string;
  files: DeliveryFile[];
  status: 'sent' | 'viewed' | 'accepted' | 'revision_requested';
}

export interface Order {
  id: string;
  title: string;
  partnerName: string;
  partnerId?: string; // ID of the other party
  buyerId: string;
  sellerId: string;
  gigId?: string;
  price: number;
  currency: 'USD' | 'DZD';
  status: OrderStatus;
  progress?: number; // Added progress percentage (0-100)
  dueDate?: string;
  delivery?: Delivery;
  deliveryHistory?: Delivery[];
  revisionRequest?: {
    message: string;
    requestedAt: string;
  };
  reviewed?: boolean;
  cancellationDetails?: {
    requestedBy: string;
    requestedAt: string;
    reason: string;
    status: 'pending' | 'accepted' | 'declined';
  };
  disputeDetails?: {
    reason: string;
    files: string[];
    submittedAt: string;
    status: 'open' | 'resolved';
  };
}

export interface Gig {
  id: string;
  creatorId: string; // New property for ownership
  title: string;
  priceUSD: number;
  priceDZD: number;
  views: number;
  orders: number;
  image: string; // Standardized property name
  videoUrl?: string; // New property for promotional video
  category: string;
  deliveryTime: number; // in days
  seller: {
    name: string;
    avatar: string;
    rating: number;
    level: 'New Seller' | 'Level 1' | 'Level 2' | 'Top Rated' | 'Pro';
    reviewsCount: number;
  };
  description?: string;
  gallery?: string[];
  packagesData?: {
    basic: { priceUSD: number; priceDZD: number; deliveryTime: number };
    standard: { priceUSD: number; priceDZD: number; deliveryTime: number };
    premium: { priceUSD: number; priceDZD: number; deliveryTime: number };
  };
}

export interface SavedTalent {
  id: string;
  name: string;
  avatar: string;
  title: string;
  rating: number;
  skills: string[];
}

export interface SearchFilters {
  query: string;
  categories: string[];
  minPrice: number;
  maxPrice: number;
  deliveryTime: number | null;
  sellerLevels: string[];
  rating: number | null;
  sortBy: 'relevance' | 'newest' | 'price_low' | 'price_high';
}

export interface Package {
  type: 'Basic' | 'Standard' | 'Premium';
  name: string;
  priceUSD: number;
  priceDZD: number;
  description: string;
  deliveryTime: string;
  revisions: string;
  features: string[];
}

export interface CartItem {
  id: string; // unique cart item id
  gigId: string;
  title: string;
  priceUSD: number;
  priceDZD: number;
  image: string;
  packageType: 'Basic' | 'Standard' | 'Premium';
  deliveryTime: number;
  sellerName: string;
  sellerId: string;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface Review {
  id: string;
  author: string;
  avatar: string;
  rating: number;
  comment: string;
  date: string;
  helpfulCount: number;
  sellerResponse?: string;
}

export interface DetailedGig extends Gig {
  description: string;
  images: string[];
  packages: Package[];
  faqs: FAQ[];
  reviews: Review[];
  ratingStats: {
    average: number;
    total: number;
    distribution: {
      5: number;
      4: number;
      3: number;
      2: number;
      1: number;
    }
  };
}

export type NotificationType = 'order_placed' | 'order_delivered' | 'order_accepted' | 'order_cancelled' | 'new_message' | 'review_received' | 'payment' | 'revisions_requested' | string;

export interface AppNotification {
  id: string;
  user_id?: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: any;
  read: boolean;
  timestamp: string; // Mapped from created_at
  link?: string;
  orderId?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  timestamp: string;
  isRead: boolean;
  attachment?: {
    name: string;
    type: 'image' | 'file';
    url: string;
    size?: string;
  };
}

export interface Conversation {
  id: string;
  participant: {
    id: string;
    name: string;
    avatar: string;
    role: UserRole;
    isOnline: boolean;
    level?: string;
    location?: string;
    rating?: number;
    memberSince?: string; // Added memberSince
  };
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  status: 'active' | 'archived';
  activeOrderId?: string; // Links to an ongoing order
}

export interface Suggestion {
  text: string;
  category: string;
  icon: string;
}

export interface SupportTicket {
  id: string;
  orderId: string;
  type: 'cancellation-dispute';
  reason: string;
  files: string[];
  submittedBy: string;
  submittedAt: string;
  status: 'open' | 'resolved' | 'closed';
}

export type TransactionType = 'deposit' | 'withdrawal' | 'purchase' | 'sale' | 'refund' | 'fee';
export type TransactionStatus = 'completed' | 'pending' | 'failed' | 'cancelled';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: 'USD' | 'DZD';
  status: TransactionStatus;
  date: string;
  description: string;
  method?: string; // e.g., 'PayPal', 'Visa ending 4242'
  referenceId?: string; // e.g., Order ID
}

export interface FreelancerProfile {
  id: string;
  bio?: string;
  specialty?: string;
  rating: number;
  completed_projects: number;
  on_time_rate: number;
  response_time?: string;
  is_verified: boolean;
  skills: string[];
  created_at: string;
  updated_at: string;
}

export interface ServiceRequest {
  id: string;
  client_id: string;
  freelancer_id: string;
  gig_id?: string;
  requirements?: string;
  budgetUSD?: number;
  budgetDZD?: number;
  deadline?: string;
  status: 'pending' | 'accepted' | 'declined' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
}

export interface PortfolioItem {
  id: string;
  freelancer_id: string;
  title?: string;
  description?: string;
  media_url?: string;
  media_type?: string;
  created_at: string;
}

export type ProjectStatus = 'open' | 'in_progress' | 'completed' | 'cancelled';
export type ProposalStatus = 'pending' | 'accepted' | 'rejected';

export interface ProjectMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  createdAt: string;
}

export interface ProjectProposal {
  id: string;
  projectId: string;
  freelancerId: string;
  freelancerName: string;
  freelancerAvatar: string;
  message: string;
  priceUSD: number;
  priceDZD: number;
  estimatedDays: number;
  status: ProposalStatus;
  createdAt: string;
}

export interface Project {
  id: string;
  clientId: string;
  clientName: string;
  clientAvatar: string;
  title: string;
  description: string;
  budgetUSD: number;
  budgetDZD: number;
  category: string;
  deadline: string;
  status: ProjectStatus;
  createdAt: string;
  proposals: ProjectProposal[];
  assignedFreelancerId?: string;
  messages?: ProjectMessage[];
}
