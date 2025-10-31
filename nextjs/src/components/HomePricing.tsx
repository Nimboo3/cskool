"use client";
import React from 'react';
import Link from 'next/link';
import { Check, Sparkles } from 'lucide-react';
import PricingService from "@/lib/pricing";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

const HomePricing = () => {
    const tiers = PricingService.getAllTiers();
    const commonFeatures = PricingService.getCommonFeatures();

    return (
        <section id="pricing" className="py-24 bg-gradient-to-b from-white to-secondary-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary-50 border border-primary-200 mb-4">
                        <Sparkles className="w-4 h-4 text-primary-600 mr-2" />
                        <span className="text-sm font-medium text-primary-700">Simple, transparent pricing</span>
                    </div>
                    <h2 className="text-4xl font-bold mb-4">Plans for Every School</h2>
                    <p className="text-secondary-600 text-xl max-w-2xl mx-auto">
                        Choose the plan that fits your school&#39;s size and needs
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8 mb-12">
                    {tiers.map((tier, index) => (
                        <Card
                            key={tier.name}
                            className={`relative flex flex-col transition-all duration-300 hover:scale-105 ${
                                tier.popular 
                                    ? 'border-2 border-primary-500 shadow-2xl shadow-primary-500/20' 
                                    : 'border border-secondary-200 hover:border-primary-300 shadow-lg hover:shadow-xl'
                            }`}
                            style={{ animationDelay: `${index * 100}ms` }}
                        >
                            {tier.popular && (
                                <div className="absolute top-0 right-6 -translate-y-1/2">
                                    <div className="px-4 py-1.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white text-sm font-semibold rounded-full shadow-lg">
                                        Most Popular
                                    </div>
                                </div>
                            )}

                            <CardHeader className={tier.popular ? 'bg-gradient-to-br from-primary-50 to-primary-100/50' : ''}>
                                <CardTitle className="text-2xl">{tier.name}</CardTitle>
                                <CardDescription className="text-base">{tier.description}</CardDescription>
                            </CardHeader>

                            <CardContent className="flex-grow flex flex-col pt-6">
                                <div className="mb-8">
                                    <div className="flex items-baseline">
                                        <span className="text-5xl font-bold gradient-primary bg-clip-text text-transparent">
                                            {PricingService.formatPrice(tier.price)}
                                        </span>
                                        <span className="text-secondary-600 ml-2 text-lg">/month</span>
                                    </div>
                                </div>

                                <ul className="space-y-4 mb-8 flex-grow">
                                    {tier.features.map((feature) => (
                                        <li key={feature} className="flex items-start gap-3">
                                            <div className="flex-shrink-0 mt-0.5">
                                                <div className="w-5 h-5 rounded-full bg-primary-100 flex items-center justify-center">
                                                    <Check className="h-3.5 w-3.5 text-primary-600" strokeWidth={3} />
                                                </div>
                                            </div>
                                            <span className="text-secondary-700 leading-relaxed">{feature}</span>
                                        </li>
                                    ))}
                                </ul>

                                <Link
                                    href="/auth/register"
                                    className={`w-full text-center px-6 py-3.5 rounded-xl font-semibold transition-all duration-300 ${
                                        tier.popular
                                            ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg hover:shadow-xl hover:from-primary-600 hover:to-primary-700'
                                            : 'bg-secondary-100 text-secondary-900 hover:bg-secondary-200 border border-secondary-300'
                                    }`}
                                >
                                    Get Started
                                </Link>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="text-center p-6 rounded-2xl bg-white/80 backdrop-blur-sm border border-secondary-200 shadow-sm">
                    <p className="text-secondary-700 font-medium">
                        <span className="font-semibold text-secondary-900">All plans include:</span> {commonFeatures.join(' • ')}
                    </p>
                </div>
            </div>
        </section>
    );
};

export default HomePricing;
