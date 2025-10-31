import React from "react";

const testimonials = [
  {
    quote:
      "We switched our attendance and homework tracking in a week. Teachers actually enjoy using it.",
    author: "Anita D.",
    role: "Principal, Greenfield High",
  },
  {
    quote:
      "Parents finally get timely updates without us juggling spreadsheets.",
    author: "Rahul S.",
    role: "Admin, Horizon Public School",
  },
  {
    quote:
      "The mobile flow is fast. I log attendance between periods without delays.",
    author: "Maria K.",
    role: "Teacher, Riverdale",
  },
];

export default function Testimonials() {
  return (
    <section className="py-24 bg-white/70 backdrop-blur-sm border-y border-secondary-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold">Loved by early adopters</h2>
          <p className="mt-2 text-secondary-600 text-lg">Short quotes from the pilot cohort</p>
        </div>

        {/* micro-carousel using scroll-snap */}
        <div className="overflow-x-auto -mx-4 px-4" role="region" aria-label="Testimonials">
          <div className="flex gap-6 snap-x snap-mandatory">
            {testimonials.map((t, i) => (
              <figure
                key={i}
                className="min-w-[85%] sm:min-w-[55%] lg:min-w-[32%] snap-center rounded-2xl p-6 card-soft shadow-sm"
              >
                <blockquote className="text-lg text-secondary-800 leading-relaxed">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-4 text-sm text-secondary-600">
                  <span className="font-semibold text-secondary-900">{t.author}</span> · {t.role}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
