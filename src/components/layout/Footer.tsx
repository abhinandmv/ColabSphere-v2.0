import { Link } from "react-router-dom";
import Logo from "@/components/ui/Logo";

const Footer = () => {
  return (
    <footer className="border-t-[2px] border-foreground bg-background pt-10 sm:pt-16 pb-6 sm:pb-8">
      <div className="container">
        <div className="flex flex-col lg:flex-row justify-between gap-10 sm:gap-16 lg:gap-8 mb-10 sm:mb-16">
          
          {/* Brand Column */}
          <div className="lg:w-1/3">
            <div className="mb-6">
              <Logo size="xl" showTagline={true} linkTo="/" />
            </div>
            <p className="text-base text-muted-foreground font-serif leading-relaxed max-w-sm">
              Connecting builders worldwide to ship projects that matter.
            </p>
          </div>

          {/* Links Columns */}
          <div className="lg:w-2/3 grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <h4 className="meta-label mb-6">Platform</h4>
              <ul className="space-y-4">
                <li>
                  <Link to="/projects" className="text-sm text-foreground hover-underline">
                    Projects
                  </Link>
                </li>
                <li>
                  <Link to="/how-it-works" className="text-sm text-foreground hover-underline">
                    Process
                  </Link>
                </li>
                <li>
                  <Link to="/pricing" className="text-sm text-foreground hover-underline">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link to="/success-stories" className="text-sm text-foreground hover-underline">
                    Stories
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="meta-label mb-6">Resources</h4>
              <ul className="space-y-4">
                <li>
                  <Link to="/blog" className="text-sm text-foreground hover-underline">
                    Journal
                  </Link>
                </li>
                <li>
                  <Link to="/guides" className="text-sm text-foreground hover-underline">
                    Guides
                  </Link>
                </li>
                <li>
                  <Link to="/community" className="text-sm text-foreground hover-underline">
                    Community
                  </Link>
                </li>
                <li>
                  <Link to="/help" className="text-sm text-foreground hover-underline">
                    Support
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="meta-label mb-6">Company</h4>
              <ul className="space-y-4">
                <li>
                  <Link to="/about" className="text-sm text-foreground hover-underline">
                    About
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="text-sm text-foreground hover-underline">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="meta-label mb-6">Legal</h4>
              <ul className="space-y-4">
                <li>
                  <Link to="/privacy" className="text-sm text-foreground hover-underline">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="text-sm text-foreground hover-underline">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground font-mono">
            &copy; {new Date().getFullYear()} ColabSphere. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground font-mono">
            Designed for builders.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
