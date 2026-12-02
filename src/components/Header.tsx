"use client";

import Image from "next/image";
import Link from "next/link";
import { User } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { getAvatarUrl } from "@/lib/avatarImage";

const Header = () => {
  const { user, profile } = useAuth();
  const isAuthenticated = Boolean(user);
  const avatarUrl = profile?.avatar_url
    ? getAvatarUrl(profile.avatar_url, profile.updated_at)
    : null;

  return (
    <header className="flex items-center justify-between bg-[#F90115] px-4 py-3 text-white shadow-md">
      <Link
        href="/"
        className="text-2xl font-bold tracking-tight text-white"
        style={{ fontFamily: "var(--font-noto-sans), sans-serif" }}
      >
        VanBase
      </Link>
      <Link
        href={isAuthenticated ? "/mypage" : "/login"}
        aria-label="プロフィール"
        className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-white/15 ring-1 ring-white/30 transition hover:bg-white/25"
      >
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt="プロフィール画像"
            width={36}
            height={36}
            className="h-full w-full object-cover"
            unoptimized
          />
        ) : (
          <User className="text-white-400 h-5 w-5" />
        )}
      </Link>
    </header>
  );
};

export default Header;
