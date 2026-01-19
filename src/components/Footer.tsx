import { Instagram, Facebook, Mail } from "lucide-react";

const Footer = () => {
  return (
    <footer className="mx-auto flex w-full max-w-screen-sm flex-col items-center gap-4 pb-16 pt-10 text-gray-500">
      <div className="flex items-center justify-center gap-6">
        <a
          href="#"
          aria-label="Instagram"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-gray-100 transition hover:text-[var(--accent-strong)]"
        >
          <Instagram className="h-5 w-5 text-gray-400" />
        </a>
        <a
          href="#"
          aria-label="Facebook"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-gray-100 transition hover:text-[var(--accent-strong)]"
        >
          <Facebook className="h-5 w-5 text-gray-400" />

        </a>
        <a
          href="#"
          aria-label="Email"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-gray-100 transition hover:text-[var(--accent-strong)]"
        >
          <Mail className="h-5 w-5 text-gray-400" />

        </a>
      </div>
    </footer>
  );
};

export default Footer;
