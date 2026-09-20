/**
 * API client.
 * Token is sourced from Clerk via a getter injected at app startup.
 * Call setTokenGetter(fn) once inside the ClerkProvider tree.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

// ── Token injection ────────────────────────────────────────────────────────────

type TokenGetter = () => Promise<string | null>;

let _tokenGetter: TokenGetter = () => Promise.resolve(null);

export function setTokenGetter(fn: TokenGetter) {
  _tokenGetter = fn;
}

// ── API Client ─────────────────────────────────────────────────────────────────

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = await _tokenGetter();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        ...options,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        let errorMessage = "An error occurred";
        try {
          const errorData = await response.json();
          if (errorData.error?.message) {
            errorMessage = errorData.error.message;
          } else if (typeof errorData.detail === "string") {
            errorMessage = errorData.detail;
          } else if (Array.isArray(errorData.detail)) {
            errorMessage = errorData.detail.map((e: { msg: string }) => e.msg).join(", ");
          }
        } catch {
          // ignore JSON parse errors
        }
        throw new Error(errorMessage || `HTTP ${response.status}`);
      }

      return response.json();
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error) {
        if (error.name === "AbortError") throw new Error("Request timed out. Please try again.");
        throw error;
      }
      throw new Error("An unexpected error occurred.");
    }
  }

  // ── Users ──────────────────────────────────────────────────────────────────

  async getCurrentUser() {
    return this.request<any>("/users/me");
  }

  async acceptConsent(terms: boolean, privacy: boolean) {
    return this.request<any>("/users/me/consent", {
      method: "POST",
      body: JSON.stringify({ terms, privacy }),
    });
  }

  async updateProfile(updates: any) {
    return this.request<any>("/users/me", { method: "PUT", body: JSON.stringify(updates) });
  }

  async getUserById(userId: string) {
    return this.request<any>(`/users/${userId}`);
  }

  async exportMyData() {
    return this.request<any>("/users/me/export");
  }

  async requestAccountDeletion() {
    return this.request<any>("/users/me/request-deletion", {
      method: "POST",
    });
  }

  // ── Projects ───────────────────────────────────────────────────────────────

  async getProjects(params?: {
    page?: number;
    limit?: number;
    difficulty?: string;
    status?: string;
    search?: string;
    tech_stack?: string[];
    is_seed?: boolean;
  }) {
    const q = new URLSearchParams();
    if (params?.page) q.append("page", String(params.page));
    if (params?.limit) q.append("limit", String(params.limit));
    if (params?.difficulty) q.append("difficulty", params.difficulty);
    if (params?.status) q.append("status", params.status);
    if (params?.search) q.append("search", params.search);
    params?.tech_stack?.forEach((t) => q.append("tech_stack", t));
    if (params?.is_seed !== undefined) q.append("is_seed", String(params.is_seed));
    return this.request<{ projects: any[]; total: number; page: number; total_pages: number }>(
      `/projects${q.toString() ? `?${q}` : ""}`
    );
  }

  async getProjectById(projectId: string) {
    return this.request<any>(`/projects/${projectId}`);
  }

  async createProject(data: any) {
    return this.request<any>("/projects", { method: "POST", body: JSON.stringify(data) });
  }

  async updateProject(projectId: string, updates: any) {
    return this.request<any>(`/projects/${projectId}`, { method: "PUT", body: JSON.stringify(updates) });
  }

  async deleteProject(projectId: string) {
    return this.request<{ message: string }>(`/projects/${projectId}`, { method: "DELETE" });
  }

  async requestProjectDeletion(projectId: string) {
    return this.request<{ message: string; deleted?: boolean }>(`/projects/${projectId}/deletion-request`, { method: "POST" });
  }

  async voteOnDeletion(projectId: string, approve: boolean) {
    return this.request<{ message: string; deleted: boolean; approved_count?: number; total_members?: number }>(
      `/projects/${projectId}/deletion-vote?approve=${approve}`,
      { method: "POST" }
    );
  }

  async cancelDeletionRequest(projectId: string) {
    return this.request<{ message: string }>(`/projects/${projectId}/deletion-request`, { method: "DELETE" });
  }

  // ── Join Requests ──────────────────────────────────────────────────────────

  async getMyJoinRequests() {
    return this.request<any[]>("/join-requests/my-requests");
  }

  async getProjectJoinRequests(projectId: string) {
    return this.request<any[]>(`/projects/${projectId}/join-requests`);
  }

  async submitJoinRequest(projectId: string, data: { role: string; message: string }) {
    return this.request<any>(`/projects/${projectId}/join-requests`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async acceptJoinRequest(requestId: string) {
    return this.request<any>(`/join-requests/${requestId}/accept`, { method: "PUT" });
  }

  async rejectJoinRequest(requestId: string) {
    return this.request<any>(`/join-requests/${requestId}/reject`, { method: "PUT" });
  }

  // ── Team ───────────────────────────────────────────────────────────────────

  async getTeamMembers(projectId: string) {
    return this.request<any[]>(`/projects/${projectId}/team`);
  }

  async removeTeamMember(projectId: string, userId: string) {
    return this.request<{ message: string }>(`/projects/${projectId}/team/${userId}`, { method: "DELETE" });
  }

  // ── Chat ───────────────────────────────────────────────────────────────────

  async getChatMessages(projectId: string, limit = 50, before?: string) {
    const q = new URLSearchParams({ limit: String(limit) });
    if (before) q.append("before", before);
    return this.request<any[]>(`/projects/${projectId}/chat?${q}`);
  }

  async sendChatMessage(projectId: string, content: string) {
    return this.request<any>(`/projects/${projectId}/chat`, {
      method: "POST",
      body: JSON.stringify({ content }),
    });
  }

  // ── Dashboard ──────────────────────────────────────────────────────────────

  async getOwnedProjects() {
    return this.request<any[]>("/dashboard/owned-projects");
  }

  async getJoinedProjects() {
    return this.request<any[]>("/dashboard/joined-projects");
  }

  async getPendingCounts() {
    return this.request<{ counts: Record<string, number> }>("/dashboard/pending-counts");
  }

  // ── Activity ───────────────────────────────────────────────────────────────

  async getActivityFeed(limit = 20, offset = 0) {
    return this.request<any[]>(`/activity?limit=${limit}&offset=${offset}`);
  }

  // ── Bookmarks ──────────────────────────────────────────────────────────────

  async bookmarkProject(projectId: string) {
    return this.request<any>(`/bookmarks/${projectId}`, { method: "POST" });
  }

  async unbookmarkProject(projectId: string) {
    return this.request<any>(`/bookmarks/${projectId}`, { method: "DELETE" });
  }

  async getBookmarkedProjects() {
    return this.request<any[]>("/bookmarks");
  }

  async checkBookmarkStatus(projectId: string) {
    return this.request<{ is_bookmarked: boolean }>(`/bookmarks/check/${projectId}`);
  }

  // ── Notifications ──────────────────────────────────────────────────────────

  async getNotifications(limit = 50) {
    return this.request<any[]>(`/notifications?limit=${limit}`);
  }

  async getUnreadNotificationCount() {
    return this.request<{ count: number }>("/notifications/unread-count");
  }

  async markNotificationRead(notificationId: string) {
    return this.request<{ message: string }>(`/notifications/${notificationId}/read`, { method: "PUT" });
  }

  async markAllNotificationsRead() {
    return this.request<{ message: string }>("/notifications/read-all", { method: "PUT" });
  }

  // ── Leaderboard ────────────────────────────────────────────────────────────

  async getLeaderboard(period: "all" | "weekly" | "monthly" = "all", limit = 50) {
    return this.request<any[]>(`/leaderboard?period=${period}&limit=${limit}`);
  }
}

export const api = new ApiClient(API_BASE_URL);
