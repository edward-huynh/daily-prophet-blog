import { func } from "@/lib/func";
import { Link } from "@void/react";
import type { PostProps } from "pages/index.server";

export const PostStory = ({ featured }: { featured: PostProps["posts"][0] }) => {
  return (
    <article
      className="mb-10 pb-10"
      style={{ borderBottom: "2px solid var(--color-gold-dim)" }}
    >
      <Link href={`/blog/${featured.slug}`} className="block no-underline group">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
          <div
            className="md:col-span-8 md:pr-8"
            style={{ borderRight: "1px solid var(--color-rule)" }}
          >
            {featured.category && (
              <span className="category-label mb-2 block">{featured.category.name}</span>
            )}
            <h2
              className="headline-xl mb-4 transition-colors"
              style={{ color: "var(--color-ink)" }}
            >
              {featured.title}
            </h2>
            {featured.excerpt && (
              <p className="body-text text-lg mb-4 line-clamp-3">{featured.excerpt}</p>
            )}
            <time className="dateline">{func.formatDate(featured.createdAt)}</time>
          </div>
          <div className="md:col-span-4 mt-6 md:mt-0">
            <div
              className="p-1"
              style={{ border: "1px solid var(--color-rule-gold)", background: "var(--color-parchment-light)" }}
            >
              {featured.thumbnailUrl ? (
                <img
                  src={featured.thumbnailUrl}
                  alt={featured.title}
                  className="w-full aspect-4/3 object-cover"
                  style={{ filter: "contrast(1.05) saturate(0.85) sepia(0.1)" }}
                />
              ) : featured.bannerUrl ? (
                <img
                  src={featured.bannerUrl}
                  alt={featured.title}
                  className="w-full aspect-4/3 object-cover"
                  style={{ filter: "contrast(1.05) saturate(0.85) sepia(0.1)" }}
                />
              ) : (
                <div
                  className="aspect-4/3 flex items-center justify-center"
                  style={{ background: "var(--color-parchment-elevated)" }}
                >
                  <span
                    className="font-accent text-[0.65rem] uppercase tracking-wider italic"
                    style={{ color: "var(--color-ink-faint)" }}
                  >
                    ✦ Featured
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
};
