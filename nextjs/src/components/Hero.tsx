"use client";
import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

// A vibrant, mobile-first hero with a floating phone mockup and dual CTAs
export default function Hero() {
  const productName = process.env.NEXT_PUBLIC_PRODUCTNAME || "CSkool";

  return (
    <section className="relative overflow-hidden pt-28 pb-20 sm:pb-24">
      {/* Background gradient + sparkles */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-50 via-pink-50 to-amber-50/30" />
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -top-20 -right-10 h-64 w-64 rounded-full bg-pink-200 blur-3xl opacity-60" />
          <div className="absolute top-40 -left-12 h-60 w-60 rounded-full bg-purple-200 blur-3xl opacity-60" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Copy */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-3 py-1.5 text-purple-700 text-xs font-semibold">
              <Sparkles className="h-4 w-4" />
              Just launched — Early Access now open
            </div>

            <h1 className="mt-5 text-4xl sm:text-5xl font-semibold tracking-tight bg-gradient-to-r from-purple-900 to-pink-800 bg-clip-text text-transparent">
              The fast, friendly OS for schools
            </h1>
            <p className="mt-4 text-lg sm:text-xl leading-relaxed text-secondary-700">
              {productName} unifies attendance, grades, and guardian updates in one place—built for teachers,
              parents, and admins.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start">
              <Link
                href="/auth/register"
                className="inline-flex items-center justify-center rounded-[10px] bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-3 text-white font-semibold shadow-md transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-95"
              >
                Teachers — Try Mobile
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                href="#demo"
                className="inline-flex items-center justify-center rounded-[10px] border-2 border-pink-400 bg-white px-5 py-3 text-pink-600 font-semibold shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:bg-pink-50 active:scale-95"
              >
                Parents — See Demo
              </Link>
            </div>

            <p className="mt-3 text-sm text-secondary-600">No credit card needed · Works on any device</p>
          </div>

          {/* Floating phone mockup */}
          <div className="relative mx-auto w-full max-w-xs sm:max-w-sm md:max-w-md">
            <div className="relative animate-float">
              <div className="relative rounded-[28px] border border-purple-200 bg-white shadow-[var(--shadow-elevated)]">
                {/* Top bar */}
                <div className="flex items-center justify-center gap-1 border-b border-secondary-100 px-4 py-2">
                  <div className="h-1.5 w-16 rounded-full bg-secondary-200" />
                </div>
                {/* Screen */}
                <div className="space-y-3 p-5">
                  <div className="h-4 w-28 rounded bg-purple-100" />
                  <div className="h-9 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500" />
                  <div className="grid grid-cols-2 gap-3">
                    <div className="h-16 rounded-xl bg-secondary-100" />
                    <div className="h-16 rounded-xl bg-secondary-100" />
                  </div>
                  <div className="h-24 rounded-xl bg-pink-100" />
                  <div className="grid grid-cols-3 gap-3">
                    <div className="h-10 rounded-lg bg-secondary-100" />
                    <div className="h-10 rounded-lg bg-secondary-100" />
                    <div className="h-10 rounded-lg bg-secondary-100" />
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-6 left-1/2 h-10 w-10 -translate-x-1/2 rounded-full bg-purple-500 blur-2xl opacity-40" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
