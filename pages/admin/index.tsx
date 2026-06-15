import { Link } from "@void/react";
import { Plus } from "lucide-react";
import type { Props } from "./index.server";
import { AdminTable } from "@/components/admin/admin-table";

export default function AdminPage({ posts }: Props) {
  return (
    <>
      <div
        className="flex items-start justify-between mb-8 pb-6"
        style={{ borderBottom: "2px solid var(--color-gold-dim)" }}
      >
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight mb-1" style={{ color: "var(--color-gold)" }}>
            Scriptorium
          </h1>
          <p className="dateline">Manage your chronicle entries</p>
        </div>
        <Link href="/admin/create" className="no-underline">
          <span className="news-btn">
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            New Entry
          </span>
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="empty-state">
          <p className="font-display text-2xl italic mb-4" style={{ color: "var(--color-ink-faint)" }}>
            No entries yet.
          </p>
          <Link href="/admin/create" className="no-underline">
            <span className="news-btn news-btn-outline">Inscribe your first entry</span>
          </Link>
        </div>
      ) : (
        <AdminTable initialPosts={posts} />
      )}
    </>
  );
}
