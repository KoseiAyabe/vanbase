import Link from "next/link";
import { User } from "lucide-react";
import Image from "next/image";

const Header = () => {
  return (
    // <header className="flex items-center justify-between bg-[var(--accent-strong)] px-4 py-3 text-white shadow-md">
    <header className="flex items-center justify-between bg-[#F90115] px-4 py-3 text-white shadow-md">
      <Link href="/" className="flex items-center">
        <Image
          src="/images/logo.png"
          alt="VanBase"
          width={120}
          height={40}
          className="h-8 w-auto"
        />
      </Link>
      <Link
        href="/mypage"
        aria-label="プロフィール"
        className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 outline ring-1 ring-white/30 transition hover:bg-white/25"
      >
        <User className="h-5 w-5 text-white-400" />

      </Link>
    </header>
  );
};

export default Header;
