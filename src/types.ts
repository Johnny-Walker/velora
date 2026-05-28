/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum AppScreen {
  WELCOME = "WELCOME",
  SIGNUP = "SIGNUP",
  ONBOARDING = "ONBOARDING",
  HOME = "HOME",
  TRACKER = "TRACKER",
  COMMUNITY = "COMMUNITY",
  SANCTUARY = "SANCTUARY",
  PREMIUM = "PREMIUM",
}

export interface BabyInfo {
  name: string;
  birthDate: string;
  weight: string;
}

export interface ActivityLog {
  id: string;
  time: string; // e.g. "08:30 AM" or "Just now"
  title: string;
  description: string;
  type: "sleep" | "feeding" | "diaper" | "weight" | "notes";
}

export interface CommunityPost {
  id: string;
  author: string;
  avatarUrl: string;
  timeAgo: string;
  title: string;
  content: string;
  imageUrl?: string;
  category: "New Moms" | "Support Groups" | "Feeding" | "Mindfulness";
  likes: number;
  commentsCount: number;
  tags: string[];
  isLikedByUser?: boolean;
  isBookmarkedByUser?: boolean;
}

export interface SanctuarySettings {
  gentleMode: boolean;
  alertLevel: "Whisper" | "Soft Glow" | "Standard";
  sanctuaryTime: boolean;
  fromTime: string;
  toTime: string;
  hideAdvancedMetrics: boolean;
  simplifyInterface: boolean;
}
