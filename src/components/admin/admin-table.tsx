import { useState, useCallback } from "react";
import { func } from "@/lib/func";
import type { AdminPageProps } from "@types";
import { PostActions } from "@/components/admin/post-actions";

interface PostRowProps {
  post: AdminPageProps["posts"][0];
  onDelete: (id: number) => void;
}

function PostRow({ post, onDelete }: PostRowProps) {
  return (
    <tr key={post.id}>
      <td>
        <div className="flex items-center gap-3">
          {post.thumbnailUrl && (
            <img
              src={post.thumbnailUrl}
              alt=""
              className="w-12 h-8 object-cover"
              style={{ border: "1px solid var(--color-rule-gold)", filter: "contrast(1.05) saturate(0.85) sepia(0.1)" }}
            />
          )}
          <span className="font-medium">{post.title}</span>
        </div>
      </td>
      <td>
        {post.category ? (
          <span className="category-label">{post.category.name}</span>
        ) : (
          <span className="text-xs italic" style={{ color: "var(--color-ink-faint)" }}>Unclassified</span>
        )}
      </td>
      <td className="hidden md:table-cell">
        <span className="font-mono text-[0.6rem] uppercase tracking-wider" style={{ color: "var(--color-ink-faint)" }}>
          {post.layout || "default"}
        </span>
      </td>
      <td>
        <span className={`news-badge ${post.published ? 'news-badge-published' : 'news-badge-draft'}`}>
          {post.published ? "Published" : "Draft"}
        </span>
      </td>
      <td className="hidden sm:table-cell dateline">{func.formatDate(post.createdAt)}</td>
      <td>
        <PostActions
          postId={post.id}
          postSlug={post.slug}
          postTitle={post.title}
          onDeleted={() => onDelete(post.id)}
        />
      </td>
    </tr>
  );
}

interface AdminTableProps {
  initialPosts: AdminPageProps["posts"];
}

export function AdminTable({ initialPosts }: AdminTableProps) {
  const [posts, setPosts] = useState(initialPosts);

  const handleDelete = useCallback((id: number) => {
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  if (posts.length === 0) {
    return (
      <div className="empty-state">
        <p className="font-display text-2xl italic mb-4" style={{ color: "var(--color-ink-faint)" }}>
          No entries remain.
        </p>
      </div>
    );
  }

  return (
    <table className="news-table">
      <thead>
        <tr>
          <th>Title</th>
          <th>Classification</th>
          <th className="hidden md:table-cell">Layout</th>
          <th>Status</th>
          <th className="hidden sm:table-cell">Date</th>
          <th className="w-16">Actions</th>
        </tr>
      </thead>
      <tbody>
        {posts.map((post) => (
          <PostRow key={post.id} post={post} onDelete={handleDelete} />
        ))}
      </tbody>
    </table>
  );
}
