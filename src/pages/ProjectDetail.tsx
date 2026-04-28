import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  beginner: "bg-success/10 text-success border-success/20",
  intermediate: "bg-warning/10 text-warning border-warning/20",
  advanced: "bg-destructive/10 text-destructive border-destructive/20",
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
          <div className="text-center">
            <p className="text-muted-foreground mb-4">
              {error || "Project not found"}
            </p>
            <Link to="/projects">
              <Button variant="outline">Back to Projects</Button>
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
      await api.submitJoinRequest(project.id, {
        role: selectedRole,
        message: joinMessage,
      });

      toast({
        title: "Request sent!",
        description: "The project owner will review your request.",
      });

      setIsJoinDialogOpen(false);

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
              <div className="flex gap-2 shrink-0">
                {isOwner ? (
                  <Button size="sm" variant="outline" onClick={handleCancelDeletion}>
                    Cancel Request
                  </Button>
                ) : user && !deletionVotes.includes(user.id) ? (
                  <>
                    <Button size="sm" variant="outline" onClick={() => handleDeletionVote(false)}>
                      Reject
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDeletionVote(true)}>
                      Approve
                    </Button>
                  </>
                ) : (
                  <span className="text-sm text-muted-foreground italic">You voted to approve</span>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {project.isBeginnerFriendly && (
                        <Badge className="bg-success text-success-foreground">
                          ✨ Beginner Friendly
                        </Badge>
                      )}
                      <Badge variant="outline" className={difficultyColors[project.difficulty] || ""}>
                        {project.difficulty}
                      </Badge>
                      <Badge variant={project.status === "open" ? "default" : "secondary"}>
                        {project.status}
                      </Badge>
                    </div>
                    <CardTitle className="text-2xl">{project.title}</CardTitle>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={project.owner.avatar} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {project.owner.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{project.owner.name}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {project.owner.country}
                    </p>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {project.description}
                </p>

                <div className="mt-6">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-2">
                    Tech Stack
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <Badge key={tech} variant="secondary">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-2">
                    Looking For
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {project.rolesNeeded.map((role) => (
                      <Badge key={role} className="bg-primary/10 text-primary border-0">
                        {role}
                      </Badge>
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
                    <div className="mt-6 pt-6 border-t border-border">
                      <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
                        Project Links
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {links.map((link) => (
                          <a
                            key={link.label}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-muted/40 hover:bg-muted text-sm font-medium transition-colors"
                          >
                            <span>{link.icon}</span>
                            {link.label}
                            <ExternalLink className="h-3 w-3 text-muted-foreground" />
                          </a>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>

            {/* Join Requests (Owner View) */}
            {isOwner && joinRequests.filter((r) => r.status === "pending").length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Pending Requests</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {joinRequests
                    .filter((r) => r.status === "pending")
                    .map((request) => (
                      <div
                        key={request.id}
                        className="flex items-start gap-4 p-4 rounded-lg bg-muted/50"
                      >
                        <Avatar>
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {request.user.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{request.user.name}</p>
                            <Badge variant="outline" className="text-xs">
                              {request.role}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {request.message || "No message provided."}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRequestAction(request.id, "rejected")}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleRequestAction(request.id, "accepted")}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Team Size
                    </span>
                    <span className="font-medium">
                      {project.teamSize}/{project.maxTeamSize}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Duration
                    </span>
                    <span className="font-medium">{project.duration}</span>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  {!user ? (
                    <Link to="/login" className="block">
                      <Button className="w-full">Log in to Join</Button>
                    </Link>
                  ) : isMember ? (
                    <Link to={`/projects/${project.id}/chat`}>
                      <Button className="w-full gap-2">
                        <MessageSquare className="h-4 w-4" />
                        Team Chat
                      </Button>
                    </Link>
                  ) : userPendingRequest ? (
                    <Button className="w-full" disabled>
                      Request Pending
                    </Button>
                  ) : project.status === "open" && project.teamSize < project.maxTeamSize ? (
                    <Dialog open={isJoinDialogOpen} onOpenChange={setIsJoinDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="w-full">Request to Join</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Join {project.title}</DialogTitle>
                          <DialogDescription>
                            Send a request to join this project. The owner will review your application.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 mt-4">
                          <div className="space-y-2">
                            <Label>Role you're applying for</Label>
                            <Select value={selectedRole} onValueChange={setSelectedRole}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a role" />
                              </SelectTrigger>
                              <SelectContent>
                                {project.rolesNeeded.map((role) => (
                                  <SelectItem key={role} value={role}>
                                    {role}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Message (optional)</Label>
                            <Textarea
                              placeholder="Tell the owner why you'd be a great fit..."
                              value={joinMessage}
                              onChange={(e) => setJoinMessage(e.target.value)}
                              rows={4}
                            />
                          </div>
                          <Button
                            className="w-full"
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
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  ) : (
                    <Button className="w-full" disabled>
                      {project.status === "closed" ? "Project Closed" : "Team Full"}
                    </Button>
                  )}
                </div>

                {isOwner && !deletionRequestedBy && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm" className="w-full text-destructive border-destructive/30 hover:bg-destructive/5">
                          Request Project Deletion
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Request project deletion?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will notify all team members. The project will only be deleted if every member approves. Any member can reject to cancel the request.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={handleRequestDeletion} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Send Request
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Team</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {teamMembers.map((member) => (
                  <div key={member.userId} className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary/10 text-primary text-xs">
                        {member.user.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{member.user.name}</p>
                      <p className="text-xs text-muted-foreground">{member.role}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProjectDetail;
