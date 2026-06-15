import { Link } from "@void/react";
import { ArrowLeft } from "lucide-react";
import type { Props } from "./[slug].server";
import { func } from "@/lib/func";

function renderContent(content: string): string {
  return content
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<figure class="article-image"><img src="$2" alt="$1" /><figcaption class="image-caption">$1</figcaption></figure>')
    .replace(/^### (.+)$/gm, '<h3 class="font-display text-xl font-bold mt-8 mb-3">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="font-display text-2xl font-bold mt-8 mb-3">$1</h2>')
    .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc" style="color: var(--color-ink-muted)">$1</li>')
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color: var(--color-ink)">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, "<br />");
}

const layoutClasses: Record<string, string> = {
  "default": "columns-1 md:columns-2 gap-8 [column-rule:1px_solid_var(--color-rule)]",
  "full-width": "max-w-none",
  "sidebar-right": "grid grid-cols-1 md:grid-cols-3 gap-8",
  "sidebar-left": "grid grid-cols-1 md:grid-cols-3 gap-8",
};

export default function BlogPostPage({ post }: Props) {
  const layout = post.layout || "default";
  const contentHtml = renderContent(post.content);

  const articleContent = (
    <div
      className={`body-text text-lg leading-relaxed ${layoutClasses[layout] || layoutClasses.default}`}
      dangerouslySetInnerHTML={{ __html: contentHtml }}
    />
  );

  const sidebar = (
    <aside
      className="pl-6 space-y-6"
      style={{ borderLeft: "1px solid var(--color-rule-gold)" }}
    >
      <div>
        <div className="section-header">About This Entry</div>
        <p className="body-text text-sm">
          Scribed on {func.formatDate(post.createdAt)}
          {post.updatedAt !== post.createdAt && (
            <>, revised {func.formatDate(post.updatedAt)}</>
          )}
        </p>
      </div>
      {post.category && (
        <div>
          <div className="section-header">Classification</div>
          <span className="category-label">{post.category.name}</span>
        </div>
      )}
      {post.excerpt && (
        <div>
          <div className="section-header">Synopsis</div>
          <p className="body-text text-sm italic">{post.excerpt}</p>
        </div>
      )}
    </aside>
  );

  return (
    <article className="max-w-5xl mx-auto">
      {/* Back link */}
      <nav className="mb-8 pb-4" style={{ borderBottom: "1px solid var(--color-rule)" }}>
        <Link
          href="/"
          className="news-link no-underline font-accent text-[0.65rem] uppercase tracking-[0.15em] italic"
        >
          <ArrowLeft className="w-3 h-3 inline mr-1" />
          Return to the Front Page
        </Link>
      </nav>

      {/* Hero image — bannerUrl preferred, fallback to thumbnailUrl */}
      {(post.bannerUrl || post.thumbnailUrl) && (
        <figure className="article-image mb-8">
          <img
            src={post.bannerUrl || post.thumbnailUrl || ""}
            alt={post.title}
            className="w-full max-h-125 object-cover"
            style={{ filter: "contrast(1.05) saturate(0.85) sepia(0.1)" }}
          />
        </figure>
      )}

      {/* Article header */}
      <header className="mb-8 pb-6" style={{ borderBottom: "2px solid var(--color-gold-dim)" }}>
        {post.category && (
          <span className="category-label mb-3 block">{post.category.name}</span>
        )}
        <h1 className="headline-xl mb-4">{post.title}</h1>
        <div className="flex items-center gap-3 flex-wrap">
          <time className="dateline">
            {func.formatDate(post.createdAt)}
          </time>
          {post.updatedAt !== post.createdAt && (
            <>
              <span style={{ color: "var(--color-rule)" }}>·</span>
              <span className="dateline">
                Revised {func.formatDate(post.updatedAt)}
              </span>
            </>
          )}
        </div>
      </header>

      {/* Ornamental divider before content */}
      <div className="ornament">❧</div>

      {/* Article body with layout */}
      {layout === "sidebar-right" ? (
        <div className="md:grid md:grid-cols-3 md:gap-8">
          <div className="md:col-span-2">{articleContent}</div>
          {sidebar}
        </div>
      ) : layout === "sidebar-left" ? (
        <div className="md:grid md:grid-cols-3 md:gap-8">
          <div className="md:order-2 md:col-span-2">{articleContent}</div>
          <div className="md:order-1">{sidebar}</div>
        </div>
      ) : (
        articleContent
      )}
    </article>
  );
}
