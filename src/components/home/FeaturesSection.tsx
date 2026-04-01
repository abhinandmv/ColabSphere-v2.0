import { Search, UserPlus, MessageSquare, Rocket } from "lucide-react";

const features = [
  {
    icon: Search,
    title: "Discover Projects",
    description: "Browse hundreds of projects by skill, technology, or time zone. Find the perfect match for your interests.",
    gradient: "from-violet-500 to-purple-500",
    bgColor: "bg-violet-50",
  },
  {
    icon: UserPlus,
    title: "Request to Join",
    description: "Send a quick request explaining your skills. Project owners review and accept in just a few clicks.",
    gradient: "from-cyan-500 to-teal-500",
    bgColor: "bg-cyan-50",
  },
  {
    icon: MessageSquare,
    title: "Collaborate Easily",
    description: "Join your team's private space with real-time chat, shared resources, and task management.",
    gradient: "from-pink-500 to-rose-500",
    bgColor: "bg-pink-50",
  },
  {
    icon: Rocket,
    title: "Build Your Portfolio",
    description: "Complete projects, earn endorsements, and showcase your work for future opportunities.",
    gradient: "from-amber-500 to-orange-500",
    bgColor: "bg-amber-50",
  },
];

const FeaturesSection = () => {
  return (
    <section className="py-24 md:py-32 bg-white relative">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px] opacity-50" />

      <div className="container relative">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center mb-20">
          <div className="badge-floating text-primary mb-6 mx-auto w-fit">
            <span>Simple Process</span>
          </div>
          <h2 className="font-display text-4xl font-bold text-foreground md:text-5xl mb-6">
            How it works
          </h2>
          <p className="text-lg text-muted-foreground">
            From idea to team in minutes. We've made collaboration simple for developers worldwide.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group relative"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Card */}
              <div className="card-premium p-8 h-full relative overflow-hidden">
                {/* Step Number */}
                <div className={`absolute -top-2 -right-2 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${feature.gradient} text-sm font-bold text-white shadow-lg`}>
                  {index + 1}
                </div>

                {/* Icon */}
                <div className={`mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl ${feature.bgColor}`}>
                  <feature.icon className={`h-7 w-7 bg-gradient-to-br ${feature.gradient} bg-clip-text`} style={{ color: 'transparent', background: `linear-gradient(to bottom right, var(--tw-gradient-stops))`, WebkitBackgroundClip: 'text' }} />
                </div>

                {/* Content */}
                <h3 className="mb-3 font-display text-xl font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
