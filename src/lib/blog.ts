import fs from "fs";
import path from "path";
import matter from "gray-matter";

const BLOG_DIR = path.join(process.cwd(), "content/blog");

export type BlogFrontmatter = {
  title: string;
  description: string;
  publishedAt: string;
  updatedAt?: string;
  image?: string;
  status: "published" | "draft";
};

export type BlogPost = {
  slug: string;
  frontmatter: BlogFrontmatter;
  content: string;
};

export type BlogPostMeta = Omit<BlogPost, "content">;

function parseFile(filename: string): BlogPost {
  const filePath = path.join(BLOG_DIR, filename);
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);

  // Extract slug from filename: YYYY-MM-DD__slug.mdx → slug
  const slug = filename
    .replace(/\.mdx$/, "")
    .replace(/^\d{4}-\d{2}-\d{2}__/, "");

  return {
    slug,
    frontmatter: data as BlogFrontmatter,
    content,
  };
}

export function getAllPublishedPosts(): BlogPostMeta[] {
  if (!fs.existsSync(BLOG_DIR)) return [];

  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".mdx"));

  return files
    .map((f) => {
      const { slug, frontmatter } = parseFile(f);
      return { slug, frontmatter };
    })
    .filter((p) => p.frontmatter.status === "published")
    .sort(
      (a, b) =>
        new Date(b.frontmatter.publishedAt).getTime() -
        new Date(a.frontmatter.publishedAt).getTime(),
    );
}

export function getPostBySlug(slug: string): BlogPost | null {
  if (!fs.existsSync(BLOG_DIR)) return null;

  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".mdx"));
  const match = files.find((f) => {
    const fileSlug = f
      .replace(/\.mdx$/, "")
      .replace(/^\d{4}-\d{2}-\d{2}__/, "");
    return fileSlug === slug;
  });

  if (!match) return null;

  const post = parseFile(match);
  if (post.frontmatter.status !== "published") return null;

  return post;
}
