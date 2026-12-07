import Link from 'next/link';
import { Globe, Mail, MessageCircle, TrainFront } from 'lucide-react';

interface FooterLink {
  label: string;
  href: string;
}

const productLinks: FooterLink[] = [
  { label: 'Popular routes', href: '/#routes' },
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Why RailWay', href: '/#features' },
  { label: 'Search trains', href: '/sign-up' },
];

const accountLinks: FooterLink[] = [
  { label: 'Sign in', href: '/sign-in' },
  { label: 'Create account', href: '/sign-up' },
  { label: 'Project docs', href: '/docs' },
];

const socialLinks = [
  { label: 'Website', href: '/', icon: Globe },
  { label: 'Email us', href: 'mailto:hello@railway.example', icon: Mail },
  { label: 'Support chat', href: '/sign-in', icon: MessageCircle },
];

/** Landing footer: brand, link columns, and social links. */
export function SiteFooter() {
  return (
    <footer className="border-t bg-slate-950 text-slate-300">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2 text-lg font-semibold text-white">
              <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-sky-500">
                <TrainFront className="size-4 text-white" aria-hidden />
              </span>
              RailWay
            </Link>
            <p className="max-w-xs text-sm text-slate-400">
              Search train schedules, reserve exact seats, pay securely, and carry an e-ticket that
              is ready before you reach the platform.
            </p>
            <div className="flex gap-2">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="flex size-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition-colors hover:border-indigo-400/50 hover:text-white"
                >
                  <social.icon className="size-4" aria-hidden />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Product" className="space-y-3">
            <h3 className="text-sm font-semibold tracking-wide text-white uppercase">Product</h3>
            <ul className="space-y-2 text-sm">
              {productLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Account" className="space-y-3">
            <h3 className="text-sm font-semibold tracking-wide text-white uppercase">Account</h3>
            <ul className="space-y-2 text-sm">
              {accountLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold tracking-wide text-white uppercase">Contact</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>Station House, Rail Bhavan Road</li>
              <li>New Delhi 110001</li>
              <li>
                <a
                  href="mailto:hello@railway.example"
                  className="transition-colors hover:text-white"
                >
                  hello@railway.example
                </a>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden />
                Support online · 24/7
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} RailWay. Built for the milestone demo.</p>
          <p className="flex items-center gap-1.5">
            <TrainFront className="size-3.5" aria-hidden />
            Seat-exact reservations · webhook-verified payments
          </p>
        </div>
      </div>
    </footer>
  );
}
