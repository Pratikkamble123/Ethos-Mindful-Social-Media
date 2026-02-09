
export interface User {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  bio?: string;
  followersCount: number;
  followingCount: number;
  isVerified?: boolean;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userHandle: string;
  userAvatar: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  likes: number;
  comments: Comment[];
  shares: number;
  createdAt: string;
  hashtags: string[];
  isBookmarked: boolean;
  algorithmReason?: string;
}

export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'system';
  userId?: string;
  userName?: string;
  text: string;
  createdAt: string;
  isRead: boolean;
}

export type View = 'feed' | 'profile' | 'notifications' | 'bookmarks' | 'search' | 'settings';
