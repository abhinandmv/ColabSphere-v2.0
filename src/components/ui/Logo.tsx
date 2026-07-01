import { Link } from "react-router-dom";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  showTagline?: boolean;
  className?: string;
  linkTo?: string;
}

const Logo = ({ size = "md", showTagline = false, className = "", linkTo = "/" }: LogoProps) => {
  const sizeClasses = {
    sm: "h-8 md:h-12",
    md: "h-12 md:h-16",
    lg: "h-14 md:h-20",
    xl: "h-16 md:h-24"
  };

  const content = (
    <div className={`flex items-center gap-4 ${className}`}>
      <img 
        src="/logo.png?v=2"
        alt="ColabSphere Logo" 
        className={`${sizeClasses[size]} w-auto`}
      />
      {showTagline && (
        <div className="flex flex-col">
          <span className="text-sm uppercase tracking-widest text-muted-foreground font-semibold">
            Connect • Build • Grow
          </span>
        </div>
      )}
    </div>
  );

  if (linkTo) {
    return (
      <Link to={linkTo} className="inline-flex items-center group">
        {content}
      </Link>
    );
  }

  return content;
};

export default Logo;
