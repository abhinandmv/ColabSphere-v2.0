import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  FolderKanban,
  Trophy,
  Settings,
  Bookmark,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { NotificationDropdown } from "@/components/notifications/NotificationDropdown";
import { ThemeToggle } from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Close mobile menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navLink = (to: string, label: string) => {
    const active =
      location.pathname === to || (to !== "/" && location.pathname.startsWith(`${to}/`));
    return (
      <Link
        to={to}
        className={cn(
          "meta-label relative py-1 transition-colors hover-underline",
          active && "text-foreground",
          !active && "text-muted-foreground hover:text-foreground",
        )}
      >
        {label}
        {active && (
          <span className="absolute -bottom-[1.45rem] left-0 right-0 h-0.5 bg-terracotta" />
        )}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
      <div className="container flex h-16 items-center justify-between gap-4">
        {/* Logo */}
        <Logo size="lg" linkTo="/" />

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navLink("/projects", "Projects")}
          {user && (
            <>
              {navLink("/dashboard", "Dashboard")}
              {navLink("/my-projects", "My Work")}
              {navLink("/leaderboard", "Leaderboard")}
            </>
          )}
          {!user && (
            <>
              {navLink("/how-it-works", "How It Works")}
              {navLink("/about", "About")}
            </>
          )}
        </nav>

        {/* Desktop Auth Section */}
        <div className="hidden md:flex items-center gap-2">
          <ThemeToggle />
          {user && <NotificationDropdown />}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 h-9 px-2">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={user.avatar} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                      {user.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-sans text-sm font-medium">
                    {user.name.split(" ")[0]}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 panel">
                <DropdownMenuItem asChild>
                  <Link to="/dashboard" className="flex items-center gap-2">
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link to="/my-projects" className="flex items-center gap-2">
                    <FolderKanban className="h-4 w-4" />
                    My Projects
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link to="/saved-projects" className="flex items-center gap-2">
                    <Bookmark className="h-4 w-4" />
                    Saved Projects
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link to="/leaderboard" className="flex items-center gap-2">
                    <Trophy className="h-4 w-4" />
                    Leaderboard
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link to="/profile" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link to="/settings" className="flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="bg-border" />

                <DropdownMenuItem
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-destructive focus:bg-destructive/10 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link to="/login">
                <Button variant="ghost" size="sm" className="font-sans text-sm font-semibold h-9">
                  Log In
                </Button>
              </Link>
              <Link to="/signup">
                <Button variant="terracotta" size="sm" className="h-9">
                  Get Started
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center gap-1">
          <ThemeToggle />
          {user && <NotificationDropdown />}
          <button
            className="p-2 text-foreground"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <>
          {/* Backdrop */}
          <div
            className="md:hidden fixed inset-0 top-16 z-40 bg-background/80 backdrop-blur-sm animate-fade-in"
            onClick={() => setIsMenuOpen(false)}
          />
          {/* Panel */}
          <div className="md:hidden border-t border-border bg-background animate-fade-in-down absolute w-full left-0 z-50">
            <nav className="flex flex-col">
              <Link
                to="/projects"
                className="ruled-item px-6 py-4 meta-label"
                onClick={() => setIsMenuOpen(false)}
              >
                Projects
              </Link>

              {user && (
                <>
                  <Link
                    to="/dashboard"
                    className="ruled-item px-6 py-4 meta-label"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/my-projects"
                    className="ruled-item px-6 py-4 meta-label"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    My Work
                  </Link>
                  <Link
                    to="/leaderboard"
                    className="ruled-item px-6 py-4 meta-label"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Leaderboard
                  </Link>
                  <Link
                    to="/saved-projects"
                    className="ruled-item px-6 py-4 meta-label"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Saved Projects
                  </Link>
                  <Link
                    to="/profile"
                    className="ruled-item px-6 py-4 meta-label"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <Link
                    to="/settings"
                    className="ruled-item px-6 py-4 meta-label"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Settings
                  </Link>
                  <button
                    className="ruled-item px-6 py-4 meta-label text-left text-terracotta"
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
                    className="ruled-item px-6 py-4 meta-label"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    How It Works
                  </Link>
                  <Link
                    to="/about"
                    className="ruled-item px-6 py-4 meta-label"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    About
                  </Link>
                  <Link
                    to="/login"
                    className="ruled-item px-6 py-4 meta-label"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Log In
                  </Link>
                  <div className="p-6">
                    <Link to="/signup" onClick={() => setIsMenuOpen(false)}>
                      <Button variant="terracotta" className="w-full">
                        Get Started
                      </Button>
                    </Link>
                  </div>
                </>
              )}
            </nav>
          </div>
        </>
      )}
    </header>
  );
};

export default Header;
