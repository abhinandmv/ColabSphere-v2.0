import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ArrowLeft,
  Send,
  Users,
  Github,
  Figma,
  FileText,
  ExternalLink,
  Link as LinkIcon,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import {
  transformProjectFromBackend,
  transformTeamMemberFromBackend,
  transformChatMessageFromBackend,
} from "@/lib/transformers";
import { Project, TeamMember, ChatMessage } from "@/lib/types";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

const TeamChat = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const [project, setProject] = useState<Project | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;

      try {
        setIsLoading(true);
        setError(null);

        // Fetch project data
        const projectData = await api.getProjectById(id);
        const transformedProject = transformProjectFromBackend(projectData);
        setProject(transformedProject);

        // Fetch team members
        const teamData = await api.getTeamMembers(id);
        const transformedTeam = teamData.map(transformTeamMemberFromBackend);
        setTeamMembers(transformedTeam);

        // Fetch chat messages
        const messagesData = await api.getChatMessages(id);
        const transformedMessages = messagesData.map(transformChatMessageFromBackend);
        // Sort messages by createdAt timestamp
        const sortedMessages = transformedMessages.sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        setMessages(sortedMessages);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load chat data';
        setError(errorMessage);
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id, toast]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Check access
  if (!user) {
    navigate("/login");
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading chat...</p>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">{error || "Project not found"}</p>
      </div>
    );
  }

  // Check if user is a team member
  const isTeamMember = teamMembers.some(member => member.userId === user.id);
  if (!isTeamMember) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">You're not a member of this team.</p>
          <Link to={`/projects/${project.id}`}>
            <Button>View Project</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !project || !user) return;

    const messageContent = newMessage.trim();
    
    // Create optimistic message
    const optimisticMessage: ChatMessage = {
      id: `temp-${Date.now()}`,
      projectId: project.id,
      userId: user.id,
      user: {
        id: user.id,
        name: user.name,
        avatar: user.avatar,
      },
      content: messageContent,
      createdAt: new Date().toISOString(),
    };

    try {
      setIsSending(true);
      
      // Add optimistic message immediately
      setMessages(prev => [...prev, optimisticMessage]);
      
      // Clear input immediately for better UX
      setNewMessage("");
      
      // Send message to backend
      await api.sendChatMessage(project.id, messageContent);
      
      // Refresh message list after successful send to get the real message with server ID
      const messagesData = await api.getChatMessages(project.id);
      const transformedMessages = messagesData.map(transformChatMessageFromBackend);
      const sortedMessages = transformedMessages.sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      setMessages(sortedMessages);
    } catch (err) {
      // Remove optimistic message on error
      setMessages(prev => prev.filter(msg => msg.id !== optimisticMessage.id));
      
      // Restore the message content to the input
      setNewMessage(messageContent);
      
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  const formatMessageTime = (date: string) => {
    return format(new Date(date), "MMM d, h:mm a");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container py-6 flex gap-6 max-w-6xl">
        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-card rounded-xl border border-border overflow-hidden">
          {/* Chat Header */}
          <div className="p-4 border-b border-border flex items-center gap-4">
            <Link
              to={`/projects/${project.id}`}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="font-semibold text-foreground">{project.title}</h1>
              <p className="text-sm text-muted-foreground">
                {teamMembers.length} team members
              </p>
            </div>
          </div>

          {/* Messages */}
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <p>No messages yet. Start the conversation!</p>
                </div>
              ) : (
                messages.map((message) => {
                  const isOwnMessage = message.userId === user.id;
                  const isSendingMessage = message.id.startsWith('temp-');
                  return (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${isOwnMessage ? "flex-row-reverse" : ""}`}
                    >
                      <Avatar className="h-8 w-8 flex-shrink-0">
                        <AvatarFallback className="bg-primary/10 text-primary text-xs">
                          {message.user.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div
                        className={`max-w-[70%] ${isOwnMessage ? "items-end" : "items-start"}`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          {!isOwnMessage && (
                            <span className="text-sm font-medium">{message.user.name}</span>
                          )}
                          <span className="text-xs text-muted-foreground">
                            {isSendingMessage ? "Sending..." : formatMessageTime(message.createdAt)}
                          </span>
                        </div>
                        <div
                          className={`rounded-2xl px-4 py-2 ${
                            isOwnMessage
                              ? "bg-primary text-primary-foreground rounded-br-md"
                              : "bg-muted rounded-bl-md"
                          } ${isSendingMessage ? "opacity-60" : ""}`}
                        >
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Message Input */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-border">
            <div className="flex gap-2">
              <Input
                placeholder="Type a message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1"
                disabled={isSending}
              />
              <Button type="submit" disabled={!newMessage.trim() || isSending}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </div>

        {/* Sidebar */}
        <div className="hidden lg:flex flex-col gap-4 w-72">
          {/* Team Members */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Users className="h-4 w-4" />
                Team Members
              </CardTitle>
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

          {/* Pinned Links */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <LinkIcon className="h-4 w-4" />
                Pinned Links
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {project.externalLinks.github && (
                <a
                  href={project.externalLinks.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors p-2 rounded-lg hover:bg-muted"
                >
                  <Github className="h-4 w-4" />
                  GitHub Repository
                  <ExternalLink className="h-3 w-3 ml-auto" />
                </a>
              )}
              {project.externalLinks.figma && (
                <a
                  href={project.externalLinks.figma}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors p-2 rounded-lg hover:bg-muted"
                >
                  <Figma className="h-4 w-4" />
                  Figma Designs
                  <ExternalLink className="h-3 w-3 ml-auto" />
                </a>
              )}
              {project.externalLinks.docs && (
                <a
                  href={project.externalLinks.docs}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors p-2 rounded-lg hover:bg-muted"
                >
                  <FileText className="h-4 w-4" />
                  Documentation
                  <ExternalLink className="h-3 w-3 ml-auto" />
                </a>
              )}
              {!project.externalLinks.github && !project.externalLinks.figma && !project.externalLinks.docs && (
                <p className="text-sm text-muted-foreground text-center py-2">
                  No links added yet
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default TeamChat;
