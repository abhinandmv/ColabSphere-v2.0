import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Link } from "react-router-dom";
import { blogPosts } from "@/data/blogPosts";

const Blog = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-10 sm:py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="editorial-heading text-4xl sm:text-5xl mb-4">Blog</h1>
            <p className="text-xl text-muted-foreground">
              Tips, stories, and insights from the ColabSphere community
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {blogPosts.map((post) => (
              <div key={post.slug} className="panel p-6 flex flex-col">
                <div className="flex items-center gap-3 mb-3">
                  <span className="meta-label">
                    {post.category}
                  </span>
                  <span className="text-xs text-muted-foreground">•</span>
                  <span className="text-xs text-muted-foreground">{post.date}</span>
                  {post.readTime && (
                    <>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs text-muted-foreground">{post.readTime}</span>
                    </>
                  )}
                </div>
                <h3 className="editorial-heading text-2xl mb-2 leading-snug">{post.title}</h3>
                <p className="text-muted-foreground text-sm flex-1 mb-4">{post.excerpt}</p>
                <Link
                  to={`/blog/${post.slug}`}
                  className="hover-underline-accent self-start text-sm font-medium text-foreground"
                >
                  Read More →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Blog;
