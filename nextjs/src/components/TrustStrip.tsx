import React from "react";

export default function TrustStrip() {
  return (
    <section className="py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center text-sm font-medium text-secondary-500 mb-6">Trusted by forward-thinking schools</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 items-center opacity-80">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-10 rounded-md bg-secondary-100 flex items-center justify-center select-none">
              <span className="text-secondary-400 text-xs">Logo {i + 1}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
