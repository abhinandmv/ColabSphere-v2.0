// User types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  country: string;
  timezone: string;
  skills: string[];
  interests: string[];
  bio: string;
  github?: string;
  linkedin?: string;
  onboarding_completed: boolean;
  terms_accepted_at?: string | null;
  privacy_accepted_at?: string | null;
  xp_points: number;
  level: string;
  createdAt: string;
}

// Project types
export interface Project {
  id: string;
  title: string;
  description: string;
  ownerId: string;
  owner: {
    id: string;
    name: string;
    avatar?: string;
    country: string;
  };
  techStack: string[];
  rolesNeeded: string[];
  difficulty: "beginner" | "intermediate" | "advanced";
  duration: string;
  teamSize: number;
  maxTeamSize: number;
  isBeginnerFriendly?: boolean;
  /** Community starter project — first person to join becomes the owner */
  isSeed?: boolean;
  /** Seed project still owned by the community (nobody has adopted it yet) */
  openToAdopt?: boolean;
  status: "open" | "closed";
  createdAt: string;
  externalLinks: {
    github?: string;
    figma?: string;
    docs?: string;
    notion?: string;
    linear?: string;
    vercel?: string;
    trello?: string;
    slack?: string;
    discord?: string;
    jira?: string;
  };
  customLinks: Array<{ name: string; url: string }>;
}

// Project File
export interface ProjectFile {
  id: string;
  filename: string;
  file_size: number;
  mime_type: string;
  created_at: string;
  uploader_name: string;
}

// Team member
export interface TeamMember {
  userId: string;
  projectId: string;
  role: string;
  joinedAt: string;
  user: User;
}

// Join request
export interface JoinRequest {
  id: string;
  projectId: string;
  userId: string;
  user: User;
  role: string;
  message: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
}

// Chat message
/** Minimal sender info the chat API returns ({ id, name, avatar }). */
export interface ChatUser {
  id: string;
  name: string;
  avatar?: string;
}

export interface ChatMessage {
  id: string;
  projectId: string;
  userId: string;
  user: ChatUser;
  content: string;
  createdAt: string;
}

// Activity
export type ActivityType = "project_created" | "user_joined" | "project_permission" | "file_uploaded" | "general";

export interface ActivityItem {
  id: string;
  projectId?: string;
  projectTitle?: string;
  user_id: string;
  user_name: string;
  type: ActivityType;
  title: string;
  description: string;
  created_at: string;
}

// Notifications
export interface Notification {
  id: string;
  type:
    | "join_request_received"
    | "join_request_accepted"
    | "join_request_rejected"
    | "removed_from_team"
    | "project_closed"
    | "deletion_requested"
    | "deletion_rejected";
  title: string;
  body: string;
  is_read: boolean;
  related_id?: string;
  created_at: string;
}

// Leaderboard
export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  name: string;
  avatar?: string;
  country: string;
  xp_points: number;
  level: string;
}

export type LeaderboardPeriod = "all" | "weekly" | "monthly";

// XP level tiers (used in Leaderboard + Profile badges)
export const LEVEL_TIERS = [
  { label: "Legend",       min: 1000, color: "text-yellow-400",  bg: "bg-yellow-400/10"  },
  { label: "Architect",    min: 600,  color: "text-purple-400",  bg: "bg-purple-400/10"  },
  { label: "Collaborator", min: 300,  color: "text-blue-400",    bg: "bg-blue-400/10"    },
  { label: "Builder",      min: 100,  color: "text-green-400",   bg: "bg-green-400/10"   },
  { label: "Rookie",       min: 0,    color: "text-gray-400",    bg: "bg-gray-400/10"    },
] as const;
