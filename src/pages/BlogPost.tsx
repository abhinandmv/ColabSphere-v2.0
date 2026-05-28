import { useParams, Link, Navigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getBlogPostBySlug } from "@/data/blogPosts";
import { ArrowLeft } from "lucide-react";

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  
  if (!slug) {
    return <Navigate to="/blog" replace />;
  }

  const post = getBlogPostBySlug(slug);

  if (!post) {
    return <Navigate to="/blog" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-16">
        <div className="max-w-3xl mx-auto">
          {/* Back to Blog */}
          <Link 
            to="/blog" 
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Blog
          </Link>

          {/* Post Header */}
          <article>
            <header className="mb-12">
              <div className="flex items-center gap-3 mb-4">
                <span className="meta-label uppercase">
                  {post.category}
                </span>
                <span className="text-xs text-muted-foreground">•</span>
                <span className="text-sm text-muted-foreground">{post.date}</span>
                {post.readTime && (
                  <>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className="text-sm text-muted-foreground">{post.readTime}</span>
                  </>
                )}
              </div>
              
              <h1 className="editorial-heading text-4xl md:text-5xl mb-4 leading-tight">
                {post.title}
              </h1>
              
              {post.author && (
                <p className="text-muted-foreground">
                  By <span className="text-foreground font-medium">{post.author}</span>
                </p>
              )}
            </header>

            {/* Post Content */}
            <div className="prose prose-lg max-w-none">
              {post.content.map((paragraph, index) => {
                // Check if paragraph is a heading
                if (paragraph.startsWith('## ')) {
                  return (
                    <h2 key={index} className="editorial-heading text-2xl md:text-3xl mt-12 mb-4 text-foreground">
                      {paragraph.replace('## ', '')}
                    </h2>
                  );
                }
                
                // Check if paragraph is a list item
                if (paragraph.startsWith('- ')) {
                  const items = paragraph.split('\n').filter(item => item.startsWith('- '));
                  return (
                    <ul key={index} className="list-disc pl-6 mb-6 space-y-2">
                      {items.map((item, i) => (
                        <li key={i} className="text-muted-foreground leading-relaxed">
                          {item.replace('- ', '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').split('<strong>').map((part, j) => {
                            if (j === 0) return part;
                            const [bold, rest] = part.split('</strong>');
                            return <span key={j}><strong className="text-foreground font-semibold">{bold}</strong>{rest}</span>;
                          })}
                        </li>
                      ))}
                    </ul>
                  );
                }
                
                // Regular paragraph
                return (
                  <p key={index} className="text-muted-foreground leading-relaxed mb-6 font-serif">
                    {paragraph.split(/(\*\*.*?\*\*|".*?")/).map((part, i) => {
                      // Bold text
                      if (part.startsWith('**') && part.endsWith('**')) {
                        return (
                          <strong key={i} className="text-foreground font-semibold">
                            {part.slice(2, -2)}
                          </strong>
                        );
                      }
                      // Quoted text
                      if (part.startsWith('"') && part.endsWith('"')) {
                        return (
                          <span key={i} className="italic">
                            {part}
                          </span>
                        );
                      }
                      return part;
                    })}
                  </p>
                );
              })}
            </div>

            {/* Call to Action */}
            <div className="mt-16 p-8 panel border-l-4 border-terracotta">
              <h3 className="editorial-heading text-2xl mb-3">
                Ready to Start Building?
              </h3>
              <p className="text-muted-foreground mb-6">
                Join ColabSphere to connect with builders worldwide and start your next project today.
              </p>
              <Link 
                to="/signup" 
                className="inline-block px-6 py-3 bg-terracotta text-background font-medium rounded hover:bg-terracotta/90 transition-colors"
              >
                Get Started
              </Link>
            </div>
          </article>

          {/* Related Posts */}
          <div className="mt-16 pt-8 border-t border-border">
            <Link 
              to="/blog" 
              className="inline-flex items-center gap-2 text-foreground hover:text-terracotta transition-colors font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              View All Posts
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default BlogPost;
