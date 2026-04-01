import { Button } from "@/components/ui/button";
import { ArrowRight, Heart, Rocket } from "lucide-react";
import { Link } from "react-router-dom";


const CTASection = () => {
  return (
    <section className="py-24 md:py-32 relative overflow-hidden">
      {/* Gradient Background */}
      <div className="absolute inset-0 bg-gradient-primary opacity-95" />

      {/* Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMzLjMxNCAwIDYgMi42ODYgNiA2cy0yLjY4NiA2LTYgNi02LTIuNjg2LTYtNiAyLjY4Ni02IDYtNiIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMSkiLz48L2c+PC9zdmc+')] opacity-30" />
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-white/10 blur-3xl" />
      </div>

      <div className="container relative">
        <div className="mx-auto max-w-3xl text-center">
          {/* Badge */}
          <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-white/20 backdrop-blur-sm px-5 py-2.5 text-sm font-medium text-white">
            <Heart className="h-4 w-4" />
            <span>Join 10,000+ developers worldwide</span>
          </div>

          <h2 className="mb-6 font-display text-4xl font-bold text-white md:text-5xl lg:text-6xl">
            Ready to find your
            <br />
            dream team?
          </h2>

          <p className="mb-12 text-lg text-white/85 md:text-xl max-w-2xl mx-auto">
            Stop building alone. Join ColabSphere today and start collaborating
            with passionate developers from around the world.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" className="bg-white text-primary hover:bg-white/95 shadow-xl px-8 py-6 text-lg font-semibold" asChild>
              <Link to="/signup" className="flex items-center gap-2">
                <Rocket className="h-5 w-5" />
                Start Building Today
              </Link>
            </Button>
            <Button variant="outline" size="lg" className="border-2 border-white/40 bg-white/10 text-white hover:bg-white/20 px-8 py-6 text-lg" asChild>
              <Link to="/projects" className="flex items-center gap-2">
                Explore Projects
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
          </div>

          <p className="mt-8 text-sm text-white/60">
            Free forever • No credit card required • Join in 30 seconds
          </p>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
