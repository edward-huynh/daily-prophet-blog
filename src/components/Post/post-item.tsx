import { func } from "@/lib/func";
import { Link } from "@void/react";
import { type PostProps } from "pages/index.server";

export const PostItem = ({ post }: { post: PostProps["posts"][0] }) => {
  return (
    <article key={post.id} className="group">
      <Link href={`/blog/${post.slug}`} className="block no-underline">
        <div
          className="p-1 mb-3"
          style={{ border: "1px solid var(--color-rule-gold)", background: "var(--color-parchment-light)" }}
        >
          <div className="w-full aspect-16/10 overflow-hidden">
            {post.thumbnailUrl ? (
              <img
                src={post.thumbnailUrl}
                alt={post.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                style={{ filter: "contrast(1.05) saturate(0.85) sepia(0.1)" }}
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center"
                style={{ background: "var(--color-parchment-elevated)" }}
              >
                <span
                  className="font-accent text-[0.6rem] uppercase tracking-wider italic"
                  style={{ color: "var(--color-ink-faint)" }}
                >
                  ✦
                </span>
              </div>
            )}
          </div>
        </div>

        {post.category && (
          <span className="category-label mb-2 block">{post.category.name}</span>
        )}
        <h3
          className="headline-md mb-3 transition-colors"
          style={{ color: "var(--color-ink)" }}
        >
          {post.title}
        </h3>
        {post.excerpt && (
          <p className="body-text text-sm line-clamp-3 mb-3">{post.excerpt}</p>
        )}
        <time className="dateline">{func.formatDate(post.createdAt)}</time>
      </Link>
    </article>
  );
};
