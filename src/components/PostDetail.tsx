import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  MailWarning,
  Phone,
  Share2,
  type LucideIcon,
} from "lucide-react";
import ExpandableText from "@/components/ExpandableText";
import Footer from "@/components/Footer";
import PostImageCarousel from "@/components/PostImageCarousel";
import PostSavedNotice from "@/components/PostSavedNotice";
import SavePostButton from "@/components/SavePostButton";
import ShareButton from "@/components/ShareButton";
import type { PostCategory, PostStatus } from "@/config/posts";
import { getStatusBadge } from "@/lib/postStatus";

// Building blocks of the three detail pages, in the order they appear on the page

type FrameProps = {
  heading: string;
  backHref: string;
  images: string[];
  title: string;
  status: PostStatus;
  children: ReactNode;
};

/** Header, photos with the status badge, and footer around a detail page's sections */
export function PostDetailFrame({
  heading,
  backHref,
  images,
  title,
  status,
  children,
}: FrameProps) {
  const badge = getStatusBadge(status);

  return (
    <div className="min-h-screen bg-[var(--background)] text-gray-900">
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white">
        <div className="mx-auto flex h-14 max-w-screen-sm items-center justify-between px-4">
          <Link
            href={backHref}
            className="flex items-center gap-2 text-sm font-medium text-gray-700 transition hover:text-[var(--accent-strong)]"
            aria-label="一覧に戻る"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">戻る</span>
          </Link>
          <p className="text-base font-semibold text-gray-900">{heading}</p>
          <button
            type="button"
            className="flex items-center justify-center rounded-full p-2 text-gray-500 transition hover:text-[var(--accent-strong)]"
            aria-label="投稿を通報する"
          >
            <MailWarning className="h-5 w-5" />
          </button>
        </div>
      </header>

      <Suspense>
        <PostSavedNotice />
      </Suspense>

      <main className="mx-auto flex max-w-screen-sm flex-col pb-24">
        <div className="relative">
          <PostImageCarousel images={images} altText={title} />
          <span
            className={`absolute top-3 left-3 rounded-full px-4 py-1.5 text-sm font-semibold text-white ${badge.color}`}
          >
            {badge.label}
          </span>
        </div>
        {children}
      </main>

      <Footer />
    </div>
  );
}

/** A white card that holds one part of the page */
export function DetailSection({ children }: { children: ReactNode }) {
  return (
    <section className="mt-3 space-y-5 bg-white px-5 py-6 shadow-sm ring-1 ring-gray-100">
      {children}
    </section>
  );
}

/** The key facts under the title, one per row with an icon */
export function SummaryList({ children }: { children: ReactNode }) {
  return <dl className="space-y-3 text-sm text-gray-700">{children}</dl>;
}

type SummaryRowProps = {
  icon: LucideIcon;
  label: string;
  // The price row stands out in the accent color
  emphasis?: boolean;
  children: ReactNode;
};

export function SummaryRow({
  icon: Icon,
  label,
  emphasis = false,
  children,
}: SummaryRowProps) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4 text-gray-400" />
      <dt className="w-20 text-gray-500">{label}</dt>
      <dd
        className={
          emphasis
            ? "text-lg font-bold text-[var(--accent-strong)]"
            : "font-semibold text-gray-900"
        }
      >
        {children}
      </dd>
    </div>
  );
}

type PostActionsProps = {
  postId: string;
  slug: string;
  category: PostCategory;
  title: string;
  area: string;
};

/** Save and share buttons */
export function PostActions({
  postId,
  slug,
  category,
  title,
  area,
}: PostActionsProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <SavePostButton postId={postId} />
      <ShareButton
        slug={slug}
        path={category}
        title={title}
        area={area}
        className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)] hover:text-[var(--accent-strong)]"
      />
    </div>
  );
}

/** The category's details, each with its label above the value */
export function DetailList({
  heading,
  children,
}: {
  heading: string;
  children: ReactNode;
}) {
  return (
    <>
      <p className="text-lg font-semibold text-gray-900">{heading}</p>
      <dl className="space-y-4 text-sm text-gray-800">{children}</dl>
    </>
  );
}

export function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-gray-500">{label}</dt>
      <dd className="leading-6 font-semibold whitespace-pre-line">
        {children}
      </dd>
    </div>
  );
}

type TagListProps = {
  items: string[];
  // Shown as a single grey tag when the list is empty
  emptyLabel: string;
  accent?: boolean;
};

export function TagList({ items, emptyLabel, accent = false }: TagListProps) {
  const tagClass = "rounded-full px-3 py-1 text-xs font-semibold";
  if (items.length === 0) {
    return (
      <span className={`${tagClass} inline-block bg-gray-100 text-gray-800`}>
        {emptyLabel}
      </span>
    );
  }
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item}
          className={`${tagClass} ${
            accent
              ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
              : "bg-gray-100 text-gray-800"
          }`}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

/** The description with a "read more" toggle */
export function PostDescription({ text }: { text: string }) {
  return (
    <>
      <h2 className="text-lg font-semibold text-gray-900">詳細説明</h2>
      <ExpandableText text={text} maxLength={100} showToggle={true} />
    </>
  );
}

type Contact = { email: string; phone: string; lineId: string };

type ContactMethod = {
  label: string;
  icon: LucideIcon;
  href: string;
};

function contactMethods(title: string, contact: Contact): ContactMethod[] {
  const subject = encodeURIComponent(`「${title}」についてのお問い合わせ`);
  return [
    contact.email && {
      label: "メールで問い合わせる",
      icon: Mail,
      href: `mailto:${contact.email}?subject=${subject}`,
    },
    contact.phone && {
      label: "SMSで問い合わせる",
      icon: Phone,
      href: `sms:${contact.phone}?body=${subject}`,
    },
    contact.lineId && {
      label: "LINEで問い合わせる",
      icon: Share2,
      href: `line://ti/p/${contact.lineId}`,
    },
  ].filter((method): method is ContactMethod => Boolean(method));
}

const CONTACT_GRID: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-3",
};

/** Buttons that open the poster's email, SMS or LINE; hidden once the post is closed */
export function ContactSection({
  title,
  contact,
  status,
}: {
  title: string;
  contact: Contact;
  status: PostStatus;
}) {
  if (status === "closed") return null;

  const methods = contactMethods(title, contact);

  return (
    <DetailSection>
      <h3 className="text-lg font-semibold text-gray-900">お問い合わせ先</h3>
      {methods.length === 0 ? (
        <p className="text-sm text-gray-600">連絡先の情報がありません。</p>
      ) : (
        <div className={`grid gap-3 ${CONTACT_GRID[methods.length]}`}>
          {methods.map(({ label, icon: Icon, href }) => (
            // Plain links: mailto, sms and line URLs leave the app
            <a
              key={label}
              href={href}
              className={`flex items-center justify-center gap-2 rounded-xl border border-[var(--accent-strong)] bg-[var(--accent-strong)] px-4 py-3 font-semibold text-white shadow-sm transition hover:brightness-95 ${
                methods.length <= 2 ? "text-sm" : "text-xs"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden />
              {label}
            </a>
          ))}
        </div>
      )}
    </DetailSection>
  );
}
