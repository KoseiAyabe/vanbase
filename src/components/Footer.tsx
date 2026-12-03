import Link from "next/link";
import { SOURCE_CODE_URL } from "@/config/site";

const POLICY_LINKS = [
  { label: "利用規約", href: "/terms" },
  { label: "プライバシーポリシー", href: "/privacy" },
  { label: "コミュニティガイドライン", href: "/guidelines" },
];

const LINK_CLASS = "transition hover:text-accent-strong";

const Footer = () => {
  return (
    <footer className="mx-auto flex w-full max-w-screen-sm flex-col items-center gap-3 px-5 pt-10 pb-16 text-xs text-gray-500">
      <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2">
        {POLICY_LINKS.map((link) => (
          <Link key={link.href} href={link.href} className={LINK_CLASS}>
            {link.label}
          </Link>
        ))}
        <a
          href={SOURCE_CODE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={LINK_CLASS}
        >
          GitHub
        </a>
      </nav>
      <p>© 2026 VanBase</p>
    </footer>
  );
};

export default Footer;
