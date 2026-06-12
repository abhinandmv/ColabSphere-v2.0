import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Logo from "@/components/ui/Logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  Trophy,
  Settings,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { NotificationDropdown } from "@/components/notifications/NotificationDropdown";
import { ThemeToggle } from "@/components/ThemeToggle";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-foreground bg-background">
      <div className="container flex h-20 md:h-32 items-center justify-between py-3 md:py-4">
        {/* Logo */}
        <Logo size="lg" linkTo="/" />

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center">
          <div className="flex items-center px-6 border-r border-border h-8">
            <Link
              to="/projects"
              className="meta-label hover-underline"
            >
              Projects
            </Link>
          </div>

          {user && (
            <>
              <div className="flex items-center px-6 border-r border-border h-8">
                <Link
                  to="/dashboard"
                  className="meta-label hover-underline"
                >
                  Dashboard
                </Link>
              </div>
              <div className="flex items-center px-6 border-r border-border h-8">
                <Link
                  to="/my-projects"
                  className="meta-label hover-underline"
                >
                  My Work
                </Link>
              </div>
            </>
          )}

          {!user && (
            <>
              <div className="flex items-center px-6 border-r border-border h-8">
                <Link
                  to="/how-it-works"
                  className="meta-label hover-underline"
                >
                  How It Works
                </Link>
              </div>
              <div className="flex items-center px-6 border-r border-border h-8">
                <Link
                  to="/about"
                  className="meta-label hover-underline"
                >
                  About
                </Link>
              </div>
            </>
          )}
        </nav>

        {/* Desktop Auth Section */}
        <div className="hidden md:flex items-center gap-4 pl-6">
          <ThemeToggle />
          {user && <NotificationDropdown />}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 rounded-sm h-8 px-2">
                  <Avatar className="h-6 w-6 rounded-sm">
                    <AvatarFallback className="bg-primary/10 text-primary text-xs rounded-sm">
                      {user.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-sans text-sm font-medium">{user.name.split(" ")[0]}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 panel rounded-sm">
                <DropdownMenuItem asChild className="rounded-sm">
                  <Link to="/dashboard" className="flex items-center gap-2">
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild className="rounded-sm">
                  <Link to="/my-projects" className="flex items-center gap-2">
                    <LayoutDashboard className="h-4 w-4" />
                    My Projects
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild className="rounded-sm">
                  <Link to="/leaderboard" className="flex items-center gap-2">
                    <Trophy className="h-4 w-4" />
                    Leaderboard
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild className="rounded-sm">
                  <Link to="/profile" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild className="rounded-sm">
                  <Link to="/settings" className="flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="bg-border" />

                <DropdownMenuItem
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-destructive focus:bg-destructive/10 rounded-sm cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login">
                <Button variant="ghost" size="sm" className="font-sans text-sm font-semibold rounded-sm h-9">
                  Log In
                </Button>
              </Link>
              <Link to="/signup">
                <Button variant="editorial" size="sm" className="h-9">
                  Get Started
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center gap-2">
          <ThemeToggle />
          <button
            className="p-2 text-foreground"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-foreground bg-background animate-fade-in-down absolute w-full left-0 z-40">
          <nav className="flex flex-col">
            <Link
              to="/projects"
              className="ruled-item px-6 py-4 min-h-[48px] flex items-center meta-label"
              onClick={() => setIsMenuOpen(false)}
            >
              Projects
            </Link>

            {user && (
              <>
                <Link
                  to="/dashboard"
                  className="ruled-item px-6 py-4 min-h-[48px] flex items-center meta-label"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  to="/my-projects"
                  className="ruled-item px-6 py-4 min-h-[48px] flex items-center meta-label"
                  onClick={() => setIsMenuOpen(false)}
                >
                  My Work
                </Link>
                <Link
                  to="/saved-projects"
                  className="ruled-item px-6 py-4 min-h-[48px] flex items-center meta-label"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Saved Projects
                </Link>
                <Link
                  to="/profile"
                  className="ruled-item px-6 py-4 min-h-[48px] flex items-center meta-label"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Profile
                </Link>
                <Link
                  to="/settings"
                  className="ruled-item px-6 py-4 min-h-[48px] flex items-center meta-label"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Settings
                </Link>
                <button
                  className="ruled-item px-6 py-4 min-h-[48px] flex items-center meta-label text-left text-terracotta"
                  onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
                  }}
                >
                  Log Out
                </button>
              </>
            )}

            {!user && (
              <>
                <Link
                  to="/how-it-works"
                  className="ruled-item px-6 py-4 min-h-[48px] flex items-center meta-label"
                  onClick={() => setIsMenuOpen(false)}
                >
                  How It Works
                </Link>
                <Link
                  to="/about"
                  className="ruled-item px-6 py-4 min-h-[48px] flex items-center meta-label"
                  onClick={() => setIsMenuOpen(false)}
                >
                  About
                </Link>
                <Link
                  to="/login"
                  className="ruled-item px-6 py-4 min-h-[48px] flex items-center meta-label"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Log In
                </Link>
                <div className="p-6">
                  <Link
                    to="/signup"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Button variant="editorial" className="w-full">
                      Get Started
                    </Button>
                  </Link>
                </div>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
