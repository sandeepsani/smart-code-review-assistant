import Link from 'next/link';
import { GitBranch, Shield, Zap, Code2, ArrowRight, Check } from 'lucide-react';

export default function Home() {
    return (
        <div className="min-h-screen">
            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-black/20 border-b border-white/10">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
                            <Code2 className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-bold text-xl">CodeReview AI</span>
                    </div>
                    <Link
                        href="/dashboard"
                        className="btn-primary flex items-center gap-2"
                    >
                        Get Started
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </header>

            {/* Hero Section */}
            <section className="pt-32 pb-20 px-6">
                <div className="max-w-5xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-sm mb-8">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
                        </span>
                        AI-Powered Code Analysis
                    </div>

                    <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white via-white to-white/60 bg-clip-text text-transparent">
                        Smart Code Review
                        <br />
                        <span className="bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
                            Assistant
                        </span>
                    </h1>

                    <p className="text-xl text-white/60 max-w-2xl mx-auto mb-10">
                        Automatically analyze pull requests with AI. Detect security vulnerabilities,
                        code quality issues, and performance problems before they reach production.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/dashboard" className="btn-primary text-lg px-8 py-3.5 flex items-center justify-center gap-2">
                            <GitBranch className="w-5 h-5" />
                            Review Your PRs
                        </Link>
                        <a href="#features" className="btn-secondary text-lg px-8 py-3.5">
                            Learn More
                        </a>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16 px-6 border-y border-white/10">
                <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
                    {[
                        { value: '50K+', label: 'PRs Reviewed' },
                        { value: '10K+', label: 'Bugs Caught' },
                        { value: '98%', label: 'Accuracy' },
                        { value: '<5s', label: 'Review Time' },
                    ].map((stat, i) => (
                        <div key={i} className="text-center">
                            <div className="text-4xl font-bold text-primary-400 mb-2">{stat.value}</div>
                            <div className="text-white/50 text-sm">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-24 px-6">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
                        Enterprise-Grade Analysis
                    </h2>
                    <p className="text-white/50 text-center mb-16 max-w-2xl mx-auto">
                        Powered by GPT-4o, our AI engine detects issues that traditional linters miss.
                    </p>

                    <div className="grid md:grid-cols-3 gap-6">
                        {[
                            {
                                icon: Shield,
                                title: 'Security Scanning',
                                description: 'Detect SQL injection, XSS, hardcoded secrets, and authentication vulnerabilities.',
                                color: 'from-red-500 to-orange-500',
                            },
                            {
                                icon: Code2,
                                title: 'Code Quality',
                                description: 'Identify anti-patterns, poor error handling, and naming convention issues.',
                                color: 'from-primary-500 to-blue-500',
                            },
                            {
                                icon: Zap,
                                title: 'Performance',
                                description: 'Catch N+1 queries, memory leaks, and inefficient algorithms.',
                                color: 'from-amber-500 to-yellow-500',
                            },
                        ].map((feature, i) => (
                            <div
                                key={i}
                                className="glass-card rounded-2xl p-8 hover:scale-[1.02] transition-transform duration-300"
                            >
                                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6`}>
                                    <feature.icon className="w-7 h-7 text-white" />
                                </div>
                                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                                <p className="text-white/50">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="py-24 px-6 bg-gradient-to-b from-transparent to-primary-900/20">
                <div className="max-w-5xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">
                        How It Works
                    </h2>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { step: '1', title: 'Connect GitHub', desc: 'Link your GitHub account and select repositories to monitor.' },
                            { step: '2', title: 'Select a PR', desc: 'Choose any pull request to analyze with our AI engine.' },
                            { step: '3', title: 'Get Insights', desc: 'Receive detailed feedback with severity levels and suggestions.' },
                        ].map((item, i) => (
                            <div key={i} className="text-center">
                                <div className="w-16 h-16 rounded-full bg-primary-500/20 border-2 border-primary-500 flex items-center justify-center text-2xl font-bold text-primary-400 mx-auto mb-6">
                                    {item.step}
                                </div>
                                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                                <p className="text-white/50">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 px-6">
                <div className="max-w-4xl mx-auto glass-card rounded-3xl p-12 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">
                        Start Reviewing Smarter Today
                    </h2>
                    <p className="text-white/50 mb-8 max-w-xl mx-auto">
                        Join thousands of developers using AI to catch bugs before they ship.
                    </p>
                    <Link href="/dashboard" className="btn-primary text-lg px-10 py-4 inline-flex items-center gap-2">
                        Get Started Free
                        <ArrowRight className="w-5 h-5" />
                    </Link>
                    <div className="flex items-center justify-center gap-6 mt-8 text-sm text-white/40">
                        <span className="flex items-center gap-1">
                            <Check className="w-4 h-4 text-emerald-500" /> No credit card
                        </span>
                        <span className="flex items-center gap-1">
                            <Check className="w-4 h-4 text-emerald-500" /> Free tier available
                        </span>
                        <span className="flex items-center gap-1">
                            <Check className="w-4 h-4 text-emerald-500" /> GPT-4o powered
                        </span>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 px-6 border-t border-white/10">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <Code2 className="w-5 h-5 text-primary-500" />
                        <span className="font-semibold">CodeReview AI</span>
                    </div>
                    <p className="text-white/40 text-sm">
                        Built for developers, by developers. Open source and free to deploy.
                    </p>
                </div>
            </footer>
        </div>
    );
}
