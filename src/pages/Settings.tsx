import { useState } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { useUser, useClerk } from "@clerk/react";
import { Loader2, Shield, Trash2, User, Lock, HeadphonesIcon, Mail, BookOpen } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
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

const Settings = () => {
  const { user, isLoading } = useAuth();
  const { user: clerkUser } = useUser();
  const { signOut } = useClerk();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Delete account state
  const [deleteLoading, setDeleteLoading] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  const avatarInitial = user.name ? user.name.charAt(0).toUpperCase() : "U";

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword.length < 8) {
      toast({
        title: "Password too short",
        description: "New password must be at least 8 characters.",
        variant: "destructive",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: "Passwords do not match",
        description: "New password and confirmation do not match.",
        variant: "destructive",
      });
      return;
    }

    setPasswordLoading(true);
    try {
      await clerkUser?.updatePassword({ currentPassword, newPassword });
      toast({
        title: "Password updated",
        description: "Your password has been changed successfully.",
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      toast({
        title: "Failed to update password",
        description: err?.errors?.[0]?.message || err?.message || "An error occurred.",
        variant: "destructive",
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    try {
      await clerkUser?.delete();
      await signOut();
      navigate("/");
    } catch (err: any) {
      toast({
        title: "Failed to delete account",
        description: err?.errors?.[0]?.message || err?.message || "An error occurred.",
        variant: "destructive",
      });
      setDeleteLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-16">
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Page heading */}
          <div>
            <h1 className="text-3xl font-display font-bold">Settings</h1>
            <p className="text-muted-foreground mt-1">
              Manage your account preferences and security.
            </p>
          </div>

          {/* Account card */}
          <div className="panel p-6 md:p-8">
            <div className="mb-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center bg-muted text-foreground rounded-sm">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-serif">Account</h2>
                  <p className="text-sm text-muted-foreground">Your profile information</p>
                </div>
              </div>
              <hr className="divider-rule mt-6" />
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold select-none">
                  {avatarInitial}
                </div>
                <div>
                  <p className="font-semibold text-lg">{user.name}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <label className="meta-label">
                  Name
                </label>
                <p className="text-sm">{user.name}</p>
              </div>
              <div className="space-y-2">
                <label className="meta-label">
                  Email
                </label>
                <p className="text-sm">{user.email}</p>
              </div>
              <button
                className="btn-outline-editorial px-4 py-2 mt-2"
                onClick={() => navigate("/profile")}
              >
                Edit profile details
              </button>
            </div>
          </div>

          {/* Security card */}
          <div className="panel p-6 md:p-8">
            <div className="mb-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center bg-muted text-foreground rounded-sm">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-serif">Security</h2>
                  <p className="text-sm text-muted-foreground">Update your password</p>
                </div>
              </div>
              <hr className="divider-rule mt-6" />
            </div>
            <div>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="currentPassword" className="meta-label flex items-center">
                    <Lock className="inline h-3 w-3 mr-1" />
                    Current Password
                  </label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="newPassword" className="meta-label flex items-center">
                    <Lock className="inline h-3 w-3 mr-1" />
                    New Password
                  </label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="confirmPassword" className="meta-label flex items-center">
                    <Lock className="inline h-3 w-3 mr-1" />
                    Confirm New Password
                  </label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    required
                  />
                </div>
                <button type="submit" disabled={passwordLoading} className="btn-editorial mt-2">
                  {passwordLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Change Password
                </button>
              </form>
            </div>
          </div>

          {/* Support card */}
          <div className="panel p-6 md:p-8">
            <div className="mb-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center bg-muted text-foreground rounded-sm">
                  <HeadphonesIcon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-serif">Support</h2>
                  <p className="text-sm text-muted-foreground">Get help or report an issue</p>
                </div>
              </div>
              <hr className="divider-rule mt-6" />
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email Support
                </span>
                <a
                  href="mailto:support@colabsphere.com"
                  className="text-sm text-violet-400 hover:text-violet-300"
                >
                  support@colabsphere.com
                </a>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Help Center
                </span>
                <Link to="/help">
                  <button className="btn-outline-editorial px-3 py-1 text-xs">
                    Visit Help Center
                  </button>
                </Link>
              </div>
              <p className="text-xs text-muted-foreground pt-1">
                Response time is typically within 24 hours.
              </p>
            </div>
          </div>

          {/* Danger Zone card */}
          <div className="panel p-6 md:p-8 border-destructive">
            <div className="mb-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center bg-destructive/10 text-destructive rounded-sm">
                  <Trash2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-serif text-destructive">Danger Zone</h2>
                  <p className="text-sm text-muted-foreground">Irreversible account actions</p>
                </div>
              </div>
              <hr className="divider-rule mt-6" />
            </div>
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <p className="font-medium">Delete Account</p>
                  <p className="text-sm text-muted-foreground">
                    Permanently delete your account and all data. This action cannot be undone.
                  </p>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button className="btn-editorial bg-destructive border-destructive text-destructive-foreground shrink-0 hover:bg-destructive hover:border-destructive">
                      Delete Account
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete your account and remove all associated
                        data from our servers. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel disabled={deleteLoading}>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDeleteAccount}
                        disabled={deleteLoading}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        {deleteLoading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Deleting…
                          </>
                        ) : (
                          "Yes, delete my account"
                        )}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Settings;
