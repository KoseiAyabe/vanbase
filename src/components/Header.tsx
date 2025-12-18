import Link from "next/link";

const Header = () => {
  return (
    <header className="flex items-center justify-between bg-[var(--accent-strong)] px-4 py-3 text-white shadow-md">
      <Link href="/" className="text-lg font-semibold tracking-tight">
        VanBase
      </Link>
      <button
        type="button"
        aria-label="プロフィール"
        className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30 transition hover:bg-white/25"
      >
        <svg
          aria-hidden
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1.8"
          stroke="currentColor"
          className="h-5 w-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 6.75a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.5 19.5a7.5 7.5 0 0 1 15 0"
          />
        </svg>
      </button>
    </header>
  );
};

export default Header;
