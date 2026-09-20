import type { Project, JoinRequest, TeamMember, ChatMessage, ChatUser, User } from './types';

/**
 * Transform project data from backend (snake_case) to frontend (camelCase)
 */
export function transformProjectFromBackend(backendProject: any): Project {
  return {
    id: backendProject.id,
    title: backendProject.title,
    description: backendProject.description,
    techStack: backendProject.tech_stack || [],
    rolesNeeded: backendProject.roles_needed || [],
    difficulty: backendProject.difficulty,
    duration: backendProject.duration,
    teamSize: backendProject.team_size || 0,
    maxTeamSize: backendProject.max_team_size,
    isBeginnerFriendly: backendProject.is_beginner_friendly || false,
    isSeed: backendProject.is_seed || false,
    openToAdopt: backendProject.open_to_adopt || false,
    status: backendProject.status,
    externalLinks: {
      github: backendProject.github_url || undefined,
      figma: backendProject.figma_url || undefined,
      docs: backendProject.docs_url || undefined,
      notion: backendProject.notion_url || undefined,
      linear: backendProject.linear_url || undefined,
      vercel: backendProject.vercel_url || undefined,
      trello: backendProject.trello_url || undefined,
      slack: backendProject.slack_url || undefined,
      discord: backendProject.discord_url || undefined,
      jira: backendProject.jira_url || undefined,
    },
    customLinks: backendProject.custom_links || [],
    ownerId: backendProject.owner_id,
    owner: {
      id: backendProject.owner?.id || backendProject.owner_id,
      name: backendProject.owner?.name || "Unknown",
      avatar: backendProject.owner?.avatar || undefined,
      country: backendProject.owner?.country || "",
    },
    createdAt: backendProject.created_at,
  };
}

/**
 * Transform project data from frontend (camelCase) to backend (snake_case)
 */
export function transformProjectToBackend(frontendProject: any) {
  return {
    title: frontendProject.title,
    description: frontendProject.description,
    tech_stack: frontendProject.techStack || [],
    roles_needed: frontendProject.rolesNeeded || [],
    difficulty: frontendProject.difficulty,
    duration: frontendProject.duration,
    max_team_size: frontendProject.maxTeamSize,
    is_beginner_friendly: frontendProject.isBeginnerFriendly || false,
    github_url: frontendProject.githubUrl || frontendProject.externalLinks?.github || null,
    figma_url: frontendProject.figmaUrl || frontendProject.externalLinks?.figma || null,
    docs_url: frontendProject.docsUrl || frontendProject.externalLinks?.docs || null,
    notion_url: frontendProject.notionUrl || frontendProject.externalLinks?.notion || null,
    linear_url: frontendProject.linearUrl || frontendProject.externalLinks?.linear || null,
    vercel_url: frontendProject.vercelUrl || frontendProject.externalLinks?.vercel || null,
    trello_url: frontendProject.trelloUrl || frontendProject.externalLinks?.trello || null,
    slack_url: frontendProject.slackUrl || frontendProject.externalLinks?.slack || null,
    discord_url: frontendProject.discordUrl || frontendProject.externalLinks?.discord || null,
    jira_url: frontendProject.jiraUrl || frontendProject.externalLinks?.jira || null,
    custom_links: frontendProject.customLinks || [],
  };
}

/**
 * Transform user data from backend (snake_case) to frontend (camelCase)
 */
function transformUserFromBackend(backendUser: any): User {
  return {
    id: backendUser.id,
    email: backendUser.email || '',
    name: backendUser.name,
    avatar: backendUser.avatar || undefined,
    country: backendUser.country || '',
    timezone: backendUser.timezone || '',
    skills: backendUser.skills || [],
    interests: backendUser.interests || [],
    bio: backendUser.bio || '',
    github: backendUser.github || undefined,
    linkedin: backendUser.linkedin || undefined,
    onboarding_completed: backendUser.onboarding_completed ?? false,
    xp_points: backendUser.xp_points ?? 0,
    level: backendUser.level || 'Rookie',
    createdAt: backendUser.created_at || new Date().toISOString(),
  };
}

/**
 * Transform join request data from backend (snake_case) to frontend (camelCase)
 */
export function transformJoinRequestFromBackend(backendRequest: any): JoinRequest {
  return {
    id: backendRequest.id,
    projectId: backendRequest.project_id,
    userId: backendRequest.user_id,
    user: transformUserFromBackend(backendRequest.user),
    role: backendRequest.role,
    message: backendRequest.message || '',
    status: backendRequest.status,
    createdAt: backendRequest.created_at,
  };
}

/**
 * Transform team member data from backend (snake_case) to frontend (camelCase)
 */
export function transformTeamMemberFromBackend(backendMember: any): TeamMember {
  return {
    userId: backendMember.user_id,
    projectId: backendMember.project_id,
    role: backendMember.role,
    joinedAt: backendMember.joined_at,
    user: transformUserFromBackend(backendMember.user),
  };
}

/**
 * Transform chat message data from backend (snake_case) to frontend (camelCase)
 */
export function transformChatMessageFromBackend(backendMessage: any): ChatMessage {
  return {
    id: backendMessage.id,
    projectId: backendMessage.project_id,
    userId: backendMessage.user_id,
    user: {
      id: backendMessage.user.id,
      name: backendMessage.user.name || 'Unknown',
      avatar: backendMessage.user.avatar || undefined,
    } satisfies ChatUser,
    content: backendMessage.content,
    createdAt: backendMessage.created_at,
  };
}
