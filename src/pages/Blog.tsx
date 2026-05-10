import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";

const posts = [
  {
    category: "Tips",
    title: "How to Find the Perfect Collaboration Partner",
    date: "March 2025",
    excerpt:
      "Finding the right teammate can make or break a project. Learn how to evaluate skills, communication styles, and commitment levels before you commit to building together.",
  },
  {
    category: "Story",
    title: "5 Lessons from Building a Project with Strangers",
    date: "February 2025",
    excerpt:
      "We sat down with a team who met on ColabSphere and shipped a real product in 6 weeks. Here are the five collaboration lessons they learned along the way.",
  },
  {
    category: "Career",
    title: "Why Side Projects Are the Best Resume Builders",
    date: "January 2025",
    excerpt:
      "Recruiters consistently rank real project experience above certifications. Discover how contributing to collaborative side projects can supercharge your portfolio.",
  },
];

const categoryColors: Record<string, string> = {
  Tips: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  Story: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  Career: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

const Blog = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl font-display font-bold mb-4">Blog</h1>
            <p className="text-xl text-muted-foreground">
              Tips, stories, and insights from the ColabSphere community
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {posts.map((post) => (
              <Card key={post.title} className="flex flex-col">
                <CardContent className="pt-6 flex flex-col flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${categoryColors[post.category]}`}
                    >
                      {post.category}
                    </span>
                    <span className="text-xs text-muted-foreground">{post.date}</span>
                  </div>
                  <h3 className="font-semibold text-lg mb-2 leading-snug">{post.title}</h3>
                  <p className="text-muted-foreground text-sm flex-1 mb-4">{post.excerpt}</p>
                  <a
                    href="#"
                    className="text-sm font-medium text-violet-400 hover:text-violet-300 self-start"
                  >
                    Read More →
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Blog;
