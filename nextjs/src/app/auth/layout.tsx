import Link from 'next/link';
import { ArrowLeft, Star, CheckCircle, Shield } from 'lucide-react';

export default function AuthLayout({
                                       children,
                                   }: {
    children: React.ReactNode;
}) {
    const productName = process.env.NEXT_PUBLIC_PRODUCTNAME;
    const testimonials = [
        {
            quote: "CSkool made attendance and marks entry painless. Our teachers adopted it in a day.",
            author: "Sarah Chen",
            role: "School Admin, Eastview High",
            avatar: "SC",
            rating: 5
        },
        {
            quote: "Parents finally have a clear view of their children's progress.",
            author: "Michael Roberts",
            role: "Parent, Class 10A",
            avatar: "MR",
            rating: 5
        },
        {
            quote: "The multi-tenant model keeps our school data isolated and secure.",
            author: "Jessica Kim",
            role: "IT Lead, Greenfield Academy",
            avatar: "JK",
            rating: 5
        }
    ];

    const features = [
        "Bank-level security",
        "Real-time sync",
        "24/7 support"
    ];

    return (
        <div className="flex min-h-screen">
            {/* Left Side - Auth Form */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-purple-50/50 via-pink-50/50 to-white relative">
                <Link
                    href="/"
                    className="absolute left-8 top-8 flex items-center text-sm text-secondary-700 hover:text-purple-600 transition-colors group"
                >
                    <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                    Back to Homepage
                </Link>

                <div className="sm:mx-auto sm:w-full sm:max-w-md">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent pb-1">
                            {productName}
                        </h2>
                        <div className="mt-4 flex items-center justify-center gap-4 text-sm text-secondary-700">
                            {features.map((feature, index) => (
                                <div key={index} className="flex items-center gap-1.5">
                                    <CheckCircle className="w-4 h-4 text-purple-600" />
                                    <span>{feature}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                    {children}
                </div>
            </div>

            {/* Right Side - Testimonials & Branding */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
                {/* Gradient Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-pink-600 to-purple-700"></div>
                
                {/* Pattern Overlay */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute inset-0" style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                    }}></div>
                </div>

                {/* Content */}
                <div className="w-full flex items-center justify-center p-12 relative z-10">
                    <div className="space-y-8 max-w-lg">
                        <div>
                            <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
                                <Shield className="w-4 h-4 text-white mr-2" />
                                <span className="text-sm font-medium text-white">Just launched — Early Access now open</span>
                            </div>
                            <h3 className="text-white text-3xl font-bold mb-4">
                                Join educators who love {productName}
                            </h3>
                            <p className="text-purple-100 text-lg">
                                Experience seamless school management with enterprise-grade security and intuitive design.
                            </p>
                        </div>

                        {testimonials.map((testimonial, index) => (
                            <div
                                key={index}
                                className="relative bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-2xl hover:bg-white/15 transition-all duration-300"
                            >
                                {/* Quote Decoration */}
                                <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-pink-400 flex items-center justify-center">
                                    <span className="text-white text-lg">&ldquo;</span>
                                </div>

                                <div className="flex items-start space-x-4">
                                    <div className="flex-shrink-0">
                                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white font-bold shadow-lg">
                                            {testimonial.avatar}
                                        </div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        {/* Rating */}
                                        <div className="flex gap-1 mb-2">
                                            {[...Array(testimonial.rating)].map((_, i) => (
                                                <Star key={i} className="w-4 h-4 fill-pink-400 text-pink-400" />
                                            ))}
                                        </div>
                                        
                                        <p className="text-sm text-white/95 mb-3 font-light leading-relaxed">
                                            &#34;{testimonial.quote}&#34;
                                        </p>
                                        
                                        <div className="mt-3">
                                            <p className="text-sm font-semibold text-white">
                                                {testimonial.author}
                                            </p>
                                            <p className="text-xs text-purple-200">
                                                {testimonial.role}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                        
                        <div className="text-center pt-4">
                            <p className="text-purple-100 text-sm font-medium">
                                Early Access · Limited seats · No credit card required
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
