import Image from 'next/image';
import Link from 'next/link';
import { Armchair, ArrowRight, QrCode, ShieldCheck, TrainFront } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Landing banner: Bangladesh Railway photo background under dark overlays,
 * with copy, CTAs, trust points, and a decorative (static) e-ticket card.
 * Purely presentational — no form.
 */
export function Hero() {
  return (
    <section className="relative overflow-hidden bg-slate-950 text-white">
      {/* Background photo: intercity train on the Gumti bridge (Wikimedia
          Commons, CC BY-SA 4.0) + gradients so copy stays readable. */}
      <div aria-hidden className="absolute inset-0">
        <Image
          src="/images/bd-railway-hero.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-950/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/40" />
      </div>

      {/* Decorative glows + dot grid (aria-hidden, pointer-events-none). */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 right-0 size-[28rem] rounded-full bg-indigo-600/25 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -left-24 size-[24rem] rounded-full bg-sky-500/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 pb-20 pt-14 md:pt-20 lg:grid-cols-2 lg:items-center lg:gap-16 lg:pb-28">
        <div className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-8 motion-safe:duration-700 flex flex-col items-start gap-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-slate-200">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            Live seat maps · webhook-verified payments
          </span>

          <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Your seat,{' '}
            <span className="bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">
              reserved end to end
            </span>
          </h1>

          <p className="max-w-xl text-lg text-slate-300 sm:text-xl">
            RailWay pairs real-time seat maps with Stripe-verified checkout — pick your exact seat,
            pay securely, and carry an e-ticket that&apos;s ready before you reach the platform.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              asChild
              className="h-11 bg-white px-6 text-base text-slate-900 hover:bg-slate-100"
            >
              <Link href="/sign-up">
                Get started free
                <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-11 border-white/25 bg-transparent px-6 text-base text-white hover:bg-white/10 hover:text-white"
            >
              <a href="#routes">Browse routes</a>
            </Button>
          </div>

          <ul className="flex flex-wrap gap-x-6 gap-y-3 pt-2 text-sm text-slate-300">
            <li className="flex items-center gap-2">
              <Armchair className="size-4 text-sky-400" />
              Seat-exact reservations
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-sky-400" />
              Webhook-verified payments
            </li>
            <li className="flex items-center gap-2">
              <QrCode className="size-4 text-sky-400" />
              Instant e-tickets
            </li>
          </ul>
        </div>

        {/* Decorative mock e-ticket — static illustration, hidden from screen readers. */}
        <div
          aria-hidden
          className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-8 motion-safe:duration-700 relative mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end"
          style={{ animationDelay: '200ms' }}
        >
          <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-indigo-500/20 via-transparent to-sky-500/20 blur-2xl" />
          <div className="relative rounded-2xl bg-white p-6 text-slate-900 shadow-2xl shadow-indigo-950/40 ring-1 ring-slate-900/10">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-emerald-600">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                Booking confirmed
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold tracking-wide text-slate-600">
                E-TICKET
              </span>
            </div>

            <div className="mt-5 flex items-end justify-between gap-3">
              <div>
                <p className="text-2xl font-bold tracking-tight">NDLS</p>
                <p className="text-xs text-slate-500">New Delhi · 16:25</p>
              </div>
              <div className="flex flex-1 items-center gap-2 pb-1">
                <span className="h-px flex-1 bg-slate-200" />
                <TrainFront className="size-4 text-indigo-600" />
                <span className="h-px flex-1 bg-slate-200" />
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold tracking-tight">BCT</p>
                <p className="text-xs text-slate-500">Mumbai · 08:35</p>
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-3 text-center">
              <div>
                <dt className="text-[11px] tracking-wide text-slate-400 uppercase">Coach</dt>
                <dd className="text-sm font-semibold">B2</dd>
              </div>
              <div>
                <dt className="text-[11px] tracking-wide text-slate-400 uppercase">Seat</dt>
                <dd className="text-sm font-semibold">12 · Window</dd>
              </div>
              <div>
                <dt className="text-[11px] tracking-wide text-slate-400 uppercase">Fare</dt>
                <dd className="text-sm font-semibold">$45.00</dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center justify-between border-t border-dashed border-slate-200 pt-4">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700">
                  <QrCode className="size-6" />
                </span>
                <div>
                  <p className="text-xs text-slate-500">Booking ID</p>
                  <p className="text-sm font-semibold">RW-2026-00421</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-emerald-600">Paid</span>
            </div>
          </div>
        </div>
      </div>

      {/* Photo credit — required by the CC BY-SA 4.0 license. */}
      <a
        href="https://commons.wikimedia.org/wiki/File:Bangladesh_Railway(1).jpg"
        target="_blank"
        rel="noopener noreferrer"
        className="absolute right-4 bottom-2 z-10 text-[10px] text-white/40 transition-colors hover:text-white/70"
      >
        Photo: Shahidul Hasan Roman · CC BY-SA 4.0
      </a>
    </section>
  );
}
