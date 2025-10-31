"use client";
import React from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import AuthAwareButtons from "@/components/AuthAwareButtons";
import ThemeToggle from "@/components/ThemeToggle";

export default function Header() {
  const [open, setOpen] = React.useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      <nav className="glass-effect border-b border-purple-200/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                className="lg:hidden inline-flex items-center justify-center rounded-md p-2 text-secondary-700 hover:bg-purple-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-purple-600"
                aria-label="Open main menu"
                aria-expanded={open}
                aria-controls="primary-navigation"
                onClick={() => setOpen(o => !o)}
              >
                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>

              <Link href="/" className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                {process.env.NEXT_PUBLIC_PRODUCTNAME}
              </Link>
            </div>

            {/* Desktop nav */}
            <div className="hidden lg:flex items-center gap-8">
              <Link href="#features" className="text-secondary-700 hover:text-purple-600 font-medium transition-colors">Features</Link>
              <Link href="#pricing" className="text-secondary-700 hover:text-purple-600 font-medium transition-colors">Pricing</Link>
              <Link href="/legal/privacy" className="text-secondary-700 hover:text-purple-600 font-medium transition-colors">Privacy</Link>
              <ThemeToggle />
              <AuthAwareButtons variant="nav" />
            </div>
          </div>
        </div>

        {/* Mobile panel */}
        {open && (
          <div id="primary-navigation" className="lg:hidden border-t border-purple-200/50 bg-white/95 backdrop-blur-sm">
            <div className="space-y-1 px-4 py-4">
              <Link href="#features" className="block rounded-md px-3 py-2 text-secondary-700 hover:bg-purple-100 transition-colors">Features</Link>
              <Link href="#pricing" className="block rounded-md px-3 py-2 text-secondary-700 hover:bg-purple-100 transition-colors">Pricing</Link>
              <Link href="/legal/privacy" className="block rounded-md px-3 py-2 text-secondary-700 hover:bg-purple-100 transition-colors">Privacy</Link>
              <div className="pt-3 flex items-center gap-3">
                <ThemeToggle />
                <AuthAwareButtons />
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
