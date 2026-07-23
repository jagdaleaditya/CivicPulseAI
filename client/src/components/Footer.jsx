import { Link } from "react-router-dom";
import { FaGithub, FaLinkedin, FaTwitter } from "react-icons/fa";

const quickLinks = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "About", href: "#about" },
];

const resources = [
  { label: "Privacy Policy", href: "#privacy" },
  { label: "Terms", href: "#terms" },
  { label: "Contact", href: "#contact" },
  { label: "FAQ", href: "#faq" },
];

const socials = [
  {
    icon: FaGithub,
    label: "GitHub",
    href: "https://github.com",
  },
  {
    icon: FaLinkedin,
    label: "LinkedIn",
    href: "https://linkedin.com",
  },
  {
    icon: FaTwitter,
    label: "Twitter",
    href: "https://twitter.com",
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-950">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Logo */}
          <div>
            <h2 className="text-2xl font-bold text-white">
              CivicPulse <span className="text-blue-400">AI</span>
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-400">
              AI-powered civic complaint management platform helping citizens
              connect with government departments faster.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 font-semibold text-white">Quick Links</h3>

            <ul className="space-y-3">
              {quickLinks.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="transition text-slate-400 hover:text-blue-400"
                  >
                    {item.label}
                  </a>
                </li>
              ))}

              <li>
                <Link
                  to="/login"
                  className="transition text-slate-400 hover:text-blue-400"
                >
                  Login
                </Link>
              </li>

              <li>
                <Link
                  to="/register"
                  className="transition text-slate-400 hover:text-blue-400"
                >
                  Register
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="mb-5 font-semibold text-white">Resources</h3>

            <ul className="space-y-3">
              {resources.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="transition text-slate-400 hover:text-blue-400"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social Links */}
          <div>
            <h3 className="mb-5 font-semibold text-white">Follow Us</h3>

            <div className="flex gap-4">
              {socials.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="text-2xl text-slate-400 transition hover:text-blue-400"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-center text-sm text-slate-500">
          © 2026 CivicPulse AI. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
