import React from 'react';
import { Post, User, Notification } from './types.ts';

export const CURRENT_USER: User = {
  id: 'u1',
  name: 'Pratik Kamble',
  handle: 'Pratik',
  avatar: 'https://picsum.photos/seed/alex/200/200',
  bio: 'Building things for a better web. Mindfulness enthusiast.',
  followersCount: 1240,
  followingCount: 450,
  isVerified: true
};

export const MOCK_POSTS: Post[] = [
  {
    id: 'p1',
    userId: 'u2',
    userName: 'Siddharth Sarah',
    userHandle: 'sjenks',
    userAvatar: 'https://picsum.photos/seed/sarah/200/200',
    content: 'Just finished a 10km run. Feeling refreshed and grounded. Remember to take breaks from the screen today! 🏃‍♀️✨',
    mediaUrl: 'https://picsum.photos/seed/run/800/600',
    mediaType: 'image',
    likes: 42,
    comments: [],
    shares: 5,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    hashtags: ['mindfulness', 'fitness'],
    isBookmarked: false,
    algorithmReason: 'You follow Sarah and interact with fitness content often.'
  },
  {
    id: 'p2',
    userId: 'u3',
    userName: 'Digital Ethics Group',
    userHandle: 'ethicstech',
    userAvatar: 'https://picsum.photos/seed/ethics/200/200',
    content: 'Our latest study shows that chronological feeds reduce anxiety by 30%. Why do we let algorithms choose our reality?',
    likes: 128,
    comments: [
      { id: 'c1', userId: 'u4', userName: 'Tom', text: 'Totally agree, I feel much better since switching.', createdAt: new Date().toISOString() }
    ],
    shares: 45,
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    hashtags: ['tech', 'wellbeing'],
    isBookmarked: true,
    algorithmReason: 'Based on your recent search for "Digital Ethics".'
  },
  {
    id: 'p3',
    userId: 'u5',
    userName: 'Nature Daily',
    userHandle: 'nature_pics',
    userAvatar: 'https://picsum.photos/seed/nature/200/200',
    content: 'A quiet morning in the Swiss Alps. Silence is a luxury we often forget to afford ourselves.',
    mediaUrl: 'https://picsum.photos/seed/alps/800/1000',
    mediaType: 'image',
    likes: 890,
    comments: [],
    shares: 200,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    hashtags: ['travel', 'nature'],
    isBookmarked: false,
    algorithmReason: 'This post is trending in your geographic area.'
  }
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'n1',
    type: 'like',
    userId: 'u2',
    userName: 'Siddharth Sarah',
    text: 'liked your post',
    createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    isRead: false
  },
  {
    id: 'n2',
    type: 'system',
    text: 'You have been active for 45 minutes today. Consider taking a 5-minute breather.',
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    isRead: true
  }
];