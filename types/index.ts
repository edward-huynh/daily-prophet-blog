// ============================================================
// Shared types for API communication and domain entities
// ============================================================

// --- Domain entities (mirror of db/schema.ts) ---

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  content: string;
  categoryId: number | null;
  excerpt: string | null;
  layout: string;
  bannerUrl: string | null;
  thumbnailUrl: string | null;
  published: number;
  createdAt: string;
  updatedAt: string;
}

// --- Derived / query shapes ---

export interface PostWithCategory {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  layout: string;
  bannerUrl: string | null;
  thumbnailUrl: string | null;
  published: number;
  createdAt: string;
  updatedAt?: string;
  category: {
    id: number;
    name: string;
    slug: string;
  } | null;
}

export interface PostAdminListItem {
  id: number;
  title: string;
  slug: string;
  layout: string;
  thumbnailUrl: string | null;
  published: number;
  createdAt: string;
  category: {
    name: string;
    slug: string;
  } | null;
}

// --- API request / response payloads ---

export interface CreatePostBody {
  title: string;
  slug: string;
  content: string;
  categoryId?: number | null;
  excerpt?: string | null;
  layout?: string;
  bannerUrl?: string | null;
  thumbnailUrl?: string | null;
  published?: number;
}

export interface UpdatePostBody {
  title?: string;
  slug?: string;
  content?: string;
  categoryId?: number | null;
  excerpt?: string | null;
  layout?: string;
  bannerUrl?: string | null;
  thumbnailUrl?: string | null;
  published?: number;
}

export interface ApiError {
  error: string;
}

export interface UploadResponse {
  url: string;
}

export interface DeletePostResponse {
  deleted: boolean;
  id: number;
}

// --- Page loader props (used by .server.ts → .tsx) ---

export interface HomePageProps {
  posts: PostWithCategory[];
  categories: Category[];
}

export interface BlogPostPageProps {
  post: PostWithCategory & { updatedAt: string };
}

export interface AdminPageProps {
  posts: PostAdminListItem[];
}

export interface EditPostPageProps {
  post: Post;
}
