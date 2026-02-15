"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { User } from "lucide-react";
import { supabaseAuth } from "@/lib/supabase/client";

const Header = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let isMounted = true;

    supabaseAuth.auth
      .getSession()
      .then(({ data }) => {
        if (isMounted) {
          setIsAuthenticated(Boolean(data.session));
        }
      })
      .catch(() => {
        if (isMounted) {
          setIsAuthenticated(false);
        }
      });

    const { data: authListener } = supabaseAuth.auth.onAuthStateChange(
      (_event, session) => {
        if (isMounted) {
          setIsAuthenticated(Boolean(session));
        }
      },
    );

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  return (
    // <header className="flex items-center justify-between bg-[var(--accent-strong)] px-4 py-3 text-white shadow-md">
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
        className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 outline ring-1 ring-white/30 transition hover:bg-white/25"
      >
        <User className="h-5 w-5 text-white-400" />

      </Link>
    </header>
  );
};

export default Header;
