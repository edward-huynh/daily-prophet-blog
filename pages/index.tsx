import { Link } from "@void/react";
import type { PostProps } from "./index.server";
import { func } from "@/lib/func";
import { PostItem } from "@/components/Post/post-item";
import { PostStory } from "@/components/Post/post-story";

export default function HomePage({ posts, categories }: PostProps) {
  const featured = posts[0];
  const secondary = posts.slice(1, 4);
  const rest = posts.slice(4);

  return (
    <>
      {/* Category navigation — house sorting */}
      <nav className="flex flex-wrap gap-4 mb-10 pb-4" style={{ borderBottom: "1px solid var(--color-rule-gold)" }}>
        <Link
          href="/"
          className="no-underline font-accent text-[0.7rem] uppercase tracking-[0.18em] italic transition-colors"
          style={{ color: "var(--color-gold)" }}
        >
          All Entries
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/?category=${cat.slug}`}
            className="no-underline font-accent text-[0.7rem] uppercase tracking-[0.15em] italic transition-colors"
            style={{ color: "var(--color-label)" }}
          >
            {cat.name}
          </Link>
        ))}
      </nav>

      {posts.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state-icon">🪶</p>
          <p className="font-display text-2xl italic" style={{ color: "var(--color-ink-faint)" }}>
            The pages are yet unwritten.
          </p>
          <p className="dateline mt-2">Check back when the owls arrive.</p>
        </div>
      ) : (
        <>
          {/* Featured story — lead article */}
          {featured && (
            <PostStory featured={featured} />
          )}

          {/* Ornamental divider */}
          <div className="ornament">✦ ✦ ✦</div>

          {/* Secondary stories — 3 column grid */}
          {secondary.length > 0 && (
            <section className="mb-10 pb-10" style={{ borderBottom: "1px solid var(--color-rule)" }}>
              <div className="section-header">Latest Dispatches</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {secondary.map((post) => (
                  <PostItem post={post} key={post.id} />
                ))}
              </div>
            </section>
          )}

          {/* Remaining stories — list */}
          {rest.length > 0 && (
            <section>
              <div className="section-header">From the Archives</div>
              <div className="space-y-0">
                {rest.map((post) => (
                  <article
                    key={post.id}
                    className="py-4 group"
                    style={{ borderBottom: "1px solid var(--color-rule)" }}
                  >
                    <Link
                      href={`/blog/${post.slug}`}
                      className="block no-underline"
                    >
                      <div className="flex items-center gap-5">
                        {(post.thumbnailUrl || post.bannerUrl) && (
                          <div
                            className="shrink-0 w-28 h-20 p-0.5"
                            style={{ border: "1px solid var(--color-rule-gold)", background: "var(--color-parchment-light)" }}
                          >
                            <img
                              src={post.thumbnailUrl || post.bannerUrl || ""}
                              alt={post.title}
                              className="w-full h-full object-cover"
                              style={{ filter: "contrast(1.05) saturate(0.85) sepia(0.1)" }}
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          {post.category && (
                            <span className="category-label mb-1 block">
                              {post.category.name}
                            </span>
                          )}
                          <h3
                            className="headline-sm transition-colors"
                            style={{ color: "var(--color-ink)" }}
                          >
                            {post.title}
                          </h3>
                        </div>
                        <time className="dateline shrink-0 hidden sm:block">
                          {func.formatDate(post.createdAt)}
                        </time>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}
