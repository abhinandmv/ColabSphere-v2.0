import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Users,
  Clock,
  MapPin,
  FileText,
  ArrowLeft,
  MessageSquare,
  Check,
  X,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import {
  transformProjectFromBackend,
  transformJoinRequestFromBackend,
  transformTeamMemberFromBackend,
} from "@/lib/transformers";
import { Project, TeamMember, JoinRequest } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";

const difficultyColors: Record<string, string> = {
  beginner: "text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  intermediate: "text-amber-700 dark:text-amber-400 border-amber-500/30",
  advanced: "text-red-700 dark:text-red-400 border-red-500/30",
};

const ProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [project, setProject] = useState<Project | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [isJoinDialogOpen, setIsJoinDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState("");
  const [joinMessage, setJoinMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userPendingRequest, setUserPendingRequest] = useState<JoinRequest | null>(null);
  const [deletionVotes, setDeletionVotes] = useState<string[]>([]);
  const [deletionRequestedBy, setDeletionRequestedBy] = useState<string | null>(null);

  useEffect(() => {
    const fetchProjectData = async () => {
      if (!id) return;

      try {
        setIsLoading(true);
        setError(null);

        // Fetch project data
        const projectData = await api.getProjectById(id);
        const transformedProject = transformProjectFromBackend(projectData);
        setProject(transformedProject);
        setDeletionRequestedBy(projectData.deletion_requested_by || null);
        setDeletionVotes(projectData.deletion_votes || []);

        // Fetch team members
        const teamData = await api.getTeamMembers(id);
        const transformedTeam = teamData.map(transformTeamMemberFromBackend);
        setTeamMembers(transformedTeam);

        // Check if user is member or owner
        const currentUserId = user?.id;
        const isOwner = projectData.owner_id === currentUserId;
        const isMember = transformedTeam.some(m => m.userId === currentUserId);

        // Fetch join requests if user is owner
        if (isOwner) {
          const requestsData = await api.getProjectJoinRequests(id);
          const transformedRequests = requestsData.map(transformJoinRequestFromBackend);
          setJoinRequests(transformedRequests);
        }

        // Fetch user's pending request if user is logged in
        if (user) {
          const myRequests = await api.getMyJoinRequests();
          const transformedMyRequests = myRequests.map(transformJoinRequestFromBackend);
          const pendingRequest = transformedMyRequests.find(
            (r) => r.projectId === id && r.status === "pending"
          );
          setUserPendingRequest(pendingRequest || null);
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load project';
        setError(errorMessage);

        if (errorMessage.includes('not found')) {
          toast({
            title: "Project not found",
            description: "The project you're looking for doesn't exist.",
            variant: "destructive",
          });
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjectData();
  }, [id, user]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="panel p-10 text-center animate-fade-in">
            <p className="text-muted-foreground mb-6 font-serif text-lg">
              {error || "Project not found"}
            </p>
            <Link to="/projects">
              <button className="btn-outline-editorial">Back to Projects</button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const isOwner = user?.id === project.ownerId;
  const isMember = user ? teamMembers.some(member => member.userId === user.id) : false;

  const handleJoinRequest = async () => {
    if (!user || !selectedRole) return;

    setIsSubmitting(true);
    try {
      const result = await api.submitJoinRequest(project.id, {
        role: selectedRole,
        message: joinMessage,
      });

      // Starter projects auto-accept: the first joiner instantly becomes the owner
      const autoAccepted = Boolean((result as Record<string, unknown>)?.auto_accepted);
      const becameOwner = Boolean((result as Record<string, unknown>)?.became_owner);

      toast({
        title: becameOwner
          ? "You're now the owner! 🎉"
          : autoAccepted
            ? "Welcome to the team! 🎉"
            : "Request sent!",
        description: becameOwner
          ? "You adopted this starter project — it's yours to lead."
          : autoAccepted
            ? "This is a starter project, so you're in instantly."
            : "The project owner will review your request.",
      });

      setIsJoinDialogOpen(false);

      if (autoAccepted) {
        // Refresh everything so the UI flips to member state immediately
        const [projectData, teamData, requestsData] = await Promise.all([
          api.getProjectById(project.id),
          api.getTeamMembers(project.id),
          api.getMyJoinRequests(),
        ]);
        setProject(transformProjectFromBackend(projectData));
        setTeamMembers(teamData.map(transformTeamMemberFromBackend));
        const transformedMine = requestsData.map(transformJoinRequestFromBackend);
        setUserPendingRequest(
          transformedMine.find((r) => r.projectId === project.id && r.status === "pending") || null
        );
      } else {
        // Refresh user's pending requests
        const myRequests = await api.getMyJoinRequests();
        const transformedMyRequests = myRequests.map(transformJoinRequestFromBackend);
        const pendingRequest = transformedMyRequests.find(
          (r) => r.projectId === project.id && r.status === "pending"
        );
        setUserPendingRequest(pendingRequest || null);

        if (isOwner) {
          const requestsData = await api.getProjectJoinRequests(project.id);
          const transformedRequests = requestsData.map(transformJoinRequestFromBackend);
          setJoinRequests(transformedRequests);
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to send request';
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestAction = async (requestId: string, action: "accepted" | "rejected") => {
    try {
      if (action === "accepted") {
        await api.acceptJoinRequest(requestId);
      } else {
        await api.rejectJoinRequest(requestId);
      }

      toast({
        title: action === "accepted" ? "Request accepted" : "Request rejected",
        description: action === "accepted"
          ? "The user has been added to your team."
          : "The request has been declined.",
      });

      const requestsData = await api.getProjectJoinRequests(project.id);
      const transformedRequests = requestsData.map(transformJoinRequestFromBackend);
      setJoinRequests(transformedRequests);

      const teamData = await api.getTeamMembers(project.id);
      const transformedTeam = teamData.map(transformTeamMemberFromBackend);
      setTeamMembers(transformedTeam);

      const projectData = await api.getProjectById(project.id);
      const transformedProject = transformProjectFromBackend(projectData);
      setProject(transformedProject);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to process request';
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleRequestDeletion = async () => {
    try {
      const result = await api.requestProjectDeletion(project.id);
      if (result.deleted) {
        toast({ title: "Project deleted", description: "You were the only member — project has been deleted." });
        navigate("/projects");
      } else {
        setDeletionRequestedBy(user!.id);
        setDeletionVotes([user!.id]);
        toast({ title: "Deletion requested", description: "All team members have been notified to vote." });
      }
    } catch (error) {
      toast({ title: "Error", description: error instanceof Error ? error.message : "Failed to request deletion", variant: "destructive" });
    }
  };

  const handleCancelDeletion = async () => {
    try {
      await api.cancelDeletionRequest(project.id);
      setDeletionRequestedBy(null);
      setDeletionVotes([]);
      toast({ title: "Cancelled", description: "Deletion request has been cancelled." });
    } catch (error) {
      toast({ title: "Error", description: error instanceof Error ? error.message : "Failed to cancel", variant: "destructive" });
    }
  };

  const handleDeletionVote = async (approve: boolean) => {
    try {
      const result = await api.voteOnDeletion(project.id, approve);
      if (result.deleted) {
        toast({ title: "Project deleted", description: "All members approved. The project has been deleted." });
        navigate("/projects");
      } else if (!approve) {
        setDeletionRequestedBy(null);
        setDeletionVotes([]);
        toast({ title: "Deletion rejected", description: "The deletion request has been cancelled." });
      } else {
        setDeletionVotes(prev => [...prev, user!.id]);
        toast({ title: "Vote recorded", description: `${result.approved_count}/${result.total_members} members approved.` });
      }
    } catch (error) {
      toast({ title: "Error", description: error instanceof Error ? error.message : "Failed to vote", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container py-8 max-w-5xl">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to projects
        </Link>

        {deletionRequestedBy && (
          <div className="mb-6 rounded-lg border border-destructive/50 bg-destructive/5 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-destructive">⚠️ Deletion Requested</p>
                <p className="text-sm text-muted-foreground mt-1">
                  The project owner has requested to delete this project.
                  {teamMembers.length > 0 && ` ${deletionVotes.length}/${teamMembers.length} members have approved.`}
                </p>
              </div>
              <div className="flex gap-3 shrink-0 mt-4 sm:mt-0">
                {isOwner ? (
                  <button className="btn-outline-editorial px-4 py-2 text-xs" onClick={handleCancelDeletion}>
                    Cancel Request
                  </button>
                ) : user && !deletionVotes.includes(user.id) ? (
                  <>
                    <button className="btn-outline-editorial px-4 py-2 text-xs" onClick={() => handleDeletionVote(false)}>
                      Reject
                    </button>
                    <button className="btn-editorial bg-destructive text-destructive-foreground px-4 py-2 text-xs hover:bg-destructive/90 hover:text-destructive-foreground hover:border-destructive" onClick={() => handleDeletionVote(true)}>
                      Approve
                    </button>
                  </>
                ) : (
                  <span className="text-sm text-muted-foreground italic font-serif">You voted to approve</span>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="panel p-8">
              <div className="mb-8">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                      {project.isSeed && project.openToAdopt !== false && (
                        <span className="meta-label bg-terracotta/10 text-terracotta border border-terracotta/40 px-2 py-1">
                          🌱 Open to adopt
                        </span>
                      )}
                      {project.isBeginnerFriendly && (
                        <span className="meta-label bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 px-2 py-1">
                          ✨ Beginner Friendly
                        </span>
                      )}
                      <span className={`meta-label border px-2 py-1 ${difficultyColors[project.difficulty] || ""}`}>
                        {project.difficulty}
                      </span>
                      <span className={`meta-label border px-2 py-1 ${project.status === "open" ? "border-foreground text-foreground" : "border-border text-muted-foreground"}`}>
                        {project.status}
                      </span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-serif mb-2">{project.title}</h1>
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-6">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={project.owner.avatar} />
                    <AvatarFallback className="bg-muted text-muted-foreground">
                      {project.owner.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium font-sans">{project.owner.name}</p>
                    {project.owner.country && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1 font-sans">
                        <MapPin className="h-3.5 w-3.5" />
                        {project.owner.country}
                      </p>
                    )}
                  </div>
                </div>

                {project.isSeed && project.openToAdopt !== false && !isOwner && !isMember && project.status === "open" && (
                  <div className="mt-6 border border-terracotta/40 bg-terracotta/5 p-4 flex items-start gap-3">
                    <span className="text-xl leading-none mt-0.5">🌱</span>
                    <div>
                      <p className="font-medium font-sans text-sm text-foreground">
                        Community starter project — open to adopt
                      </p>
                      <p className="text-sm text-muted-foreground font-sans mt-0.5">
                        Nobody owns this project yet. The first person to join becomes
                        its owner (+20 XP bonus) and leads the team from here.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <p className="text-muted-foreground leading-relaxed font-sans text-lg">
                  {project.description}
                </p>

                <div className="mt-10">
                  <p className="meta-label mb-3">Tech Stack</p>
                  <div className="flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <span key={tech} className="tag-inline border border-border px-3 py-1.5">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-10">
                  <p className="meta-label mb-3">Looking For</p>
                  <div className="flex flex-wrap gap-2">
                    {project.rolesNeeded.map((role) => (
                      <span key={role} className="tag-inline bg-secondary/50 px-3 py-1.5">
                        {role}
                      </span>
                    ))}
                  </div>
                </div>

                {(() => {
                  const links = [
                    { url: project.externalLinks.github, label: "GitHub", icon: "🐙" },
                    { url: project.externalLinks.figma, label: "Figma", icon: "🎨" },
                    { url: project.externalLinks.docs, label: "Docs", icon: "📄" },
                    { url: project.externalLinks.notion, label: "Notion", icon: "📝" },
                    { url: project.externalLinks.linear, label: "Linear", icon: "📐" },
                    { url: project.externalLinks.vercel, label: "Vercel", icon: "▲" },
                    { url: project.externalLinks.trello, label: "Trello", icon: "📋" },
                    { url: project.externalLinks.slack, label: "Slack", icon: "💬" },
                    { url: project.externalLinks.discord, label: "Discord", icon: "🎮" },
                    { url: project.externalLinks.jira, label: "Jira", icon: "🔷" },
                    ...(project.customLinks || []).map((cl) => ({ url: cl.url, label: cl.name, icon: "🔗" })),
                  ].filter((l) => l.url);

                  if (links.length === 0) return null;

                  return (
                    <div className="mt-10 pt-10 border-t border-border">
                      <p className="meta-label mb-4">Project Links</p>
                      <div className="flex flex-wrap gap-3">
                        {links.map((link) => (
                          <a
                            key={link.label}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 border border-border bg-card hover:bg-muted font-sans text-sm font-medium transition-colors hover:border-foreground/20"
                          >
                            <span>{link.icon}</span>
                            {link.label}
                            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                          </a>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Join Requests (Owner View) */}
            {isOwner && joinRequests.filter((r) => r.status === "pending").length > 0 && (
              <div className="panel p-8">
                <div className="mb-6">
                  <h2 className="font-serif text-2xl">Pending Requests</h2>
                  <hr className="divider-rule mt-4" />
                </div>
                <div className="space-y-4">
                  {joinRequests
                    .filter((r) => r.status === "pending")
                    .map((request) => (
                      <div
                        key={request.id}
                        className="flex items-start gap-4 p-5 border border-border bg-card"
                      >
                        <Avatar>
                          <AvatarFallback className="bg-muted text-muted-foreground">
                            {request.user.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 font-sans">
                          <div className="flex items-center gap-3 mb-1">
                            <p className="font-semibold">{request.user.name}</p>
                            <span className="meta-label border px-2 py-0.5">
                              {request.role}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {request.message || "No message provided."}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            className="btn-outline-editorial px-3 py-2"
                            onClick={() => handleRequestAction(request.id, "rejected")}
                          >
                            <X className="h-4 w-4" />
                          </button>
                          <button
                            className="btn-editorial px-3 py-2"
                            onClick={() => handleRequestAction(request.id, "accepted")}
                          >
                            <Check className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="panel p-6">
              <div>
                <div className="space-y-5 font-sans">
                  <div className="flex items-center justify-between pb-4 border-b border-border">
                    <span className="text-sm text-muted-foreground flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Team Size
                    </span>
                    <span className="font-semibold text-lg">
                      {project.teamSize}/{project.maxTeamSize}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pb-4 border-b border-border">
                    <span className="text-sm text-muted-foreground flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Duration
                    </span>
                    <span className="font-semibold">{project.duration}</span>
                  </div>
                </div>

                <div className="mt-8 space-y-4">
                  {!user ? (
                    <Link to="/login" className="block">
                      <button className="btn-editorial w-full">Log in to Join</button>
                    </Link>
                  ) : isMember ? (
                    <Link to={`/projects/${project.id}/chat`}>
                      <button className="btn-editorial w-full flex items-center justify-center gap-2">
                        <MessageSquare className="h-4 w-4" />
                        Team Chat
                      </button>
                    </Link>
                  ) : userPendingRequest ? (
                    <button className="btn-outline-editorial w-full opacity-70 cursor-not-allowed" disabled>
                      Request Pending
                    </button>
                  ) : project.status === "open" && project.teamSize < project.maxTeamSize ? (
                    <Dialog open={isJoinDialogOpen} onOpenChange={setIsJoinDialogOpen}>
                      <DialogTrigger asChild>
                        <button className="btn-editorial w-full">Request to Join</button>
                      </DialogTrigger>
                      <DialogContent className="panel p-8 border-none bg-background">
                        <DialogHeader>
                          <DialogTitle className="font-serif text-2xl">Join {project.title}</DialogTitle>
                          <DialogDescription className="font-sans text-muted-foreground">
                            {project.isSeed
                              ? "Starter projects accept members instantly — and the first person to join becomes the owner."
                              : "Send a request to join this project. The owner will review your application."}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-6 mt-6 font-sans">
                          <div className="space-y-3">
                            <Label className="meta-label text-foreground">Role you're applying for</Label>
                            <Select value={selectedRole} onValueChange={setSelectedRole}>
                              <SelectTrigger className="panel">
                                <SelectValue placeholder="Select a role" />
                              </SelectTrigger>
                              <SelectContent className="panel">
                                {project.rolesNeeded.map((role) => (
                                  <SelectItem key={role} value={role}>
                                    {role}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-3">
                            <Label className="meta-label text-foreground">Message (optional)</Label>
                            <Textarea
                              className="panel min-h-[120px] resize-none"
                              placeholder="Tell the owner why you'd be a great fit..."
                              value={joinMessage}
                              onChange={(e) => setJoinMessage(e.target.value)}
                              rows={4}
                            />
                          </div>
                          <button
                            className="btn-editorial w-full flex justify-center"
                            onClick={handleJoinRequest}
                            disabled={!selectedRole || isSubmitting}
                          >
                            {isSubmitting ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Sending...
                              </>
                            ) : (
                              "Send Request"
                            )}
                          </button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  ) : (
                    <button className="btn-outline-editorial w-full opacity-70 cursor-not-allowed" disabled>
                      {project.status === "closed" ? "Project Closed" : "Team Full"}
                    </button>
                  )}
                </div>

                {isOwner && !deletionRequestedBy && (
                  <div className="mt-6 pt-6 border-t border-border">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <button className="btn-outline-editorial w-full text-destructive hover:border-destructive hover:bg-destructive/5">
                          Request Project Deletion
                        </button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="panel p-8 border-none bg-background">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="font-serif text-2xl">Request project deletion?</AlertDialogTitle>
                          <AlertDialogDescription className="font-sans text-muted-foreground">
                            This will notify all team members. The project will only be deleted if every member approves. Any member can reject to cancel the request.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="mt-8 font-sans gap-3">
                          <AlertDialogCancel className="btn-outline-editorial m-0">Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={handleRequestDeletion} className="btn-editorial bg-destructive text-destructive-foreground hover:bg-destructive/90 m-0">
                            Send Request
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                )}
              </div>
            </div>

            <div className="panel p-6">
              <h3 className="font-serif text-xl mb-4">Team</h3>
              <hr className="divider-rule mb-4" />
              <div className="space-y-4 font-sans">
                {teamMembers.map((member) => (
                  <div key={member.userId} className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-muted text-muted-foreground text-sm">
                        {member.user.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{member.user.name}</p>
                      <p className="text-sm text-muted-foreground">{member.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProjectDetail;
