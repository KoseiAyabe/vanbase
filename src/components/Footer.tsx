const Footer = () => {
  return (
    <footer className="mx-auto flex w-full max-w-screen-sm flex-col items-center gap-4 pb-16 pt-10 text-gray-500">
      <div className="flex items-center justify-center gap-6">
        <a
          href="#"
          aria-label="Instagram"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-gray-100 transition hover:text-[var(--accent-strong)]"
        >
          <svg
            aria-hidden
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.6"
            stroke="currentColor"
            className="h-5 w-5"
          >
            <rect x="4" y="4" width="16" height="16" rx="5" />
            <path d="M16 8h.01" />
            <circle cx="12" cy="12" r="4" />
          </svg>
        </a>
        <a
          href="#"
          aria-label="Facebook"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-gray-100 transition hover:text-[var(--accent-strong)]"
        >
          <svg
            aria-hidden
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.6"
            stroke="currentColor"
            className="h-5 w-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 7h-2a2 2 0 0 0-2 2v3H9v3h2v5h3v-5h2l1-3h-3V9a1 1 0 0 1 1-1h2V5h-1a3 3 0 0 0-3 3"
            />
          </svg>
        </a>
        <a
          href="#"
          aria-label="Email"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-gray-100 transition hover:text-[var(--accent-strong)]"
        >
          <svg
            aria-hidden
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.6"
            stroke="currentColor"
            className="h-5 w-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m4 7 8 6 8-6"
            />
          </svg>
        </a>
      </div>
    </footer>
  );
};

export default Footer;
