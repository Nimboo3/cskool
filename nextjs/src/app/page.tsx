import React from 'react';
import Link from 'next/link';
import { ArrowRight, Globe, Shield, Users, Key, Database, Clock } from 'lucide-react';
import Hero from '@/components/Hero';
import TrustStrip from '@/components/TrustStrip';
import DemoSection from '@/components/DemoSection';
// AuthAwareButtons used within Header component
// import AuthAwareButtons from '@/components/AuthAwareButtons';
import Header from '@/components/Header';
import HomePricing from "@/components/HomePricing";

export default function Home() {
  const productName = process.env.NEXT_PUBLIC_PRODUCTNAME;

  const features = [
    {
      icon: Shield,
      title: 'Secure Authentication & RLS',
      description: 'Supabase Auth with role-based access and tenant isolation for each school',
      color: 'from-emerald-500 to-teal-600',
      iconColor: 'text-emerald-600'
    },
    {
      icon: Users,
      title: 'Students & Classes',
      description: 'Manage student profiles, classes and sections with school-level isolation',
      color: 'from-blue-500 to-cyan-600',
      iconColor: 'text-blue-600'
    },
    {
      icon: Clock,
      title: 'Attendance',
      description: 'Bulk mark attendance for assigned classes and view monthly summaries',
      color: 'from-purple-500 to-pink-600',
      iconColor: 'text-purple-600'
    },
    {
      icon: Database,
      title: 'Marks & Homework',
      description: 'Record marks, assignments and track progress across terms',
      color: 'from-orange-500 to-red-600',
      iconColor: 'text-orange-600'
    },
    {
      icon: Globe,
      title: 'Legal & Privacy',
      description: 'Privacy, Terms and Refund policies, focused on schools and parents',
      color: 'from-indigo-500 to-purple-600',
      iconColor: 'text-indigo-600'
    },
    {
      icon: Key,
      title: 'Cookie Consent',
      description: 'GDPR-friendly cookie preferences on the web app',
      color: 'from-pink-500 to-rose-600',
      iconColor: 'text-pink-600'
    }
  ];

  // Stats replaced with Launch Snapshot section

  return (
      <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-purple-50 via-pink-50 to-amber-50">
        {/* Sleek animated background with new purple/pink theme */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(1100px_550px_at_-10%_-10%,theme(colors.primary.200),transparent_55%),radial-gradient(900px_450px_at_110%_-10%,theme(colors.accent.200),transparent_55%),radial-gradient(1000px_500px_at_50%_120%,theme(colors.primary.100),transparent_60%)] bg-[length:200%_200%] animate-aurora" />
          <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5" />
        </div>
        {/* Navigation */}
        <Header />

        {/* Hero Section */}
        <Hero />

  {/* Trust logos */}
  <TrustStrip />

        {/* Launch Snapshot Section */}
        <section className="py-20 bg-gradient-to-r from-purple-100/80 via-pink-100/80 to-amber-100/80 backdrop-blur-sm border-y border-purple-200/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-pink-100 border border-purple-300 mb-4">
                <span className="text-xs font-semibold bg-gradient-to-r from-purple-700 to-pink-600 bg-clip-text text-transparent tracking-wide">Launch Snapshot</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-900 to-pink-800 bg-clip-text text-transparent">Where the pilot program stands today</h2>
              <p className="mt-2 text-secondary-700 text-lg">We build in the open with weekly releases and office hours.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Founding schools', value: '5' },
                { label: 'Early access signups', value: '120+' },
                { label: 'Ship cadence', value: 'Weekly' },
                { label: 'Security review', value: 'Completed' },
              ].map((s, i) => (
                <div key={s.label} className="rounded-2xl bg-white/95 border border-purple-200/50 p-6 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-up hover:scale-105" style={{ animationDelay: `${i * 120}ms` }}>
                  <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">{s.value}</div>
                  <div className="mt-2 text-sm font-semibold text-secondary-700 uppercase tracking-wide">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 bg-white/60 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16 animate-fade-in-up">
              <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-900 to-pink-800 bg-clip-text text-transparent mb-4">Everything You Need</h2>
              <p className="text-xl text-secondary-700 max-w-2xl mx-auto">
                Built with modern technologies for reliability and speed
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                  <div
                      key={index}
                      className="group card-soft p-8 hover:scale-105 transition-all duration-300 animate-fade-in-up bg-white/90 backdrop-blur-sm border-purple-200/50"
                      style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.color} shadow-lg group-hover:shadow-2xl transition-shadow duration-300`}>
                      <feature.icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="mt-6 text-xl font-semibold text-secondary-900">{feature.title}</h3>
                    <p className="mt-3 text-secondary-700 leading-relaxed">{feature.description}</p>
                  </div>
              ))}
            </div>
          </div>
        </section>

  {/* Demo Section */}
  <DemoSection />

        {/* Pricing Section */}
        <HomePricing />

        {/* CTA Section */}
                {/* Final CTA */}
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-pink-600 to-purple-700" />
          <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-4xl font-bold text-white mb-6">Ready to modernize your school?</h2>
            <p className="text-xl text-purple-100 mb-8">
              Join educators building the future of school management
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/auth/register"
                className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-white text-purple-600 font-semibold shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
              >
                Start Free Trial
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                href="#demo"
                className="inline-flex items-center justify-center px-8 py-4 rounded-xl border-2 border-white text-white font-semibold hover:bg-white/10 transition-all duration-300"
              >
                Watch Demo
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-gradient-to-b from-purple-50/50 to-pink-50/50 border-t border-purple-200/50">
          <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div>
                <h4 className="text-sm font-semibold text-purple-900 uppercase tracking-wider mb-4">Product</h4>
                <ul className="space-y-3">
                  <li>
                    <Link href="#features" className="text-secondary-700 hover:text-purple-600 transition-colors">
                      Features
                    </Link>
                  </li>
                  <li>
                    <Link href="#pricing" className="text-secondary-700 hover:text-purple-600 transition-colors">
                      Pricing
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-purple-900 uppercase tracking-wider mb-4">Resources</h4>
                <ul className="space-y-3">
                  <li>
                    <Link href="/legal/privacy" className="text-secondary-700 hover:text-purple-600 transition-colors">
                      Privacy
                    </Link>
                  </li>
                  <li>
                    <Link href="/legal/terms" className="text-secondary-700 hover:text-purple-600 transition-colors">
                      Terms
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-purple-900 uppercase tracking-wider mb-4">Legal</h4>
                <ul className="space-y-3">
                  <li>
                    <Link href="/legal/privacy" className="text-secondary-700 hover:text-purple-600 transition-colors">
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link href="/legal/terms" className="text-secondary-700 hover:text-purple-600 transition-colors">
                      Terms of Service
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-purple-900 uppercase tracking-wider mb-4">Company</h4>
                <ul className="space-y-3">
                  <li>
                    <Link href="#features" className="text-secondary-700 hover:text-purple-600 transition-colors">
                      About
                    </Link>
                  </li>
                  <li>
                    <Link href="#pricing" className="text-secondary-700 hover:text-purple-600 transition-colors">
                      Contact
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
            <div className="mt-12 pt-8 border-t border-purple-200/50">
              <p className="text-center text-secondary-700">
                © {new Date().getFullYear()} {productName}. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      </div>
  );
}