"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Package, ShieldCheck, BarChart3, Store } from "lucide-react";

const highlights = [
  {
    icon: Store,
    title: "Manage your storefront",
    description: "Products, inventory, and pricing in one place.",
  },
  {
    icon: BarChart3,
    title: "Track performance",
    description: "Orders, revenue, and insights at a glance.",
  },
  {
    icon: ShieldCheck,
    title: "Secure & reliable",
    description: "Enterprise-grade access for your vendor team.",
  },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Brand panel — desktop only */}
      <aside className="relative hidden w-[46%] overflow-hidden lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-blue-950 to-zinc-900" />
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgb(148 163 184) 1px, transparent 0)`,
            backgroundSize: "28px 28px",
          }}
        />
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-sky-600/15 blur-3xl" />

        <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-14">
          <Link href="/login" className="flex items-center gap-3 text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/20 ring-1 ring-blue-400/30">
              <Package className="h-5 w-5 text-blue-300" />
            </span>
            <div>
              <p className="text-lg font-semibold tracking-tight">Nordic Craft</p>
              <p className="text-xs text-zinc-400">Vendor Portal</p>
            </div>
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="max-w-md space-y-8"
          >
            <div className="space-y-3">
              <h1 className="text-3xl font-semibold tracking-tight text-white xl:text-4xl">
                Grow your craft business with confidence
              </h1>
              <p className="text-base leading-relaxed text-zinc-300">
                The Nordic Craft vendor portal helps you list products, fulfill
                orders, and understand what sells — built for professional
                makers and merchants.
              </p>
            </div>

            <ul className="space-y-4">
              {highlights.map((item, i) => (
                <motion.li
                  key={item.title}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.08, duration: 0.35 }}
                  className="flex gap-3"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/5 ring-1 ring-white/10">
                    <item.icon className="h-4 w-4 text-blue-300" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-white">{item.title}</p>
                    <p className="text-sm text-zinc-400">{item.description}</p>
                  </div>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          <p className="relative z-10 text-xs text-zinc-500">
            © {new Date().getFullYear()} Nordic Craft. All rights reserved.
          </p>
        </div>
      </aside>

      {/* Form area */}
      <main className="flex flex-1 flex-col">
        <div className="flex items-center gap-2.5 border-b border-border px-6 py-4 lg:hidden">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <Package className="h-4 w-4 text-primary" />
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">Nordic Craft</p>
            <p className="text-xs text-muted-foreground">Vendor Portal</p>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="w-full max-w-[420px]"
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
