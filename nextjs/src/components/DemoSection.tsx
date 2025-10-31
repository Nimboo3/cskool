import React from "react";

export default function DemoSection() {
  return (
    <section id="demo" className="py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl overflow-hidden border border-secondary-200 bg-white shadow-[var(--shadow-elevated)]">
          <div className="aspect-video w-full bg-secondary-100 relative">
            {/* Placeholder frame. Replace with real video embed later */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-16 w-16 rounded-full bg-white/90 shadow-xl border border-secondary-200 grid place-items-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M8 5v14l11-7L8 5z" fill="currentColor" className="text-secondary-700"/>
                </svg>
              </div>
            </div>
          </div>
          <div className="p-6 sm:p-8">
            <h3 className="text-xl font-semibold">2‑minute product walk-through</h3>
            <p className="mt-2 text-secondary-600">A quick overview of attendance, grades, and parent updates in action.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
