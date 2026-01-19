'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    GitPullRequest,
    Shield,
    AlertTriangle,
    CheckCircle,
    Activity,
    Zap,
    ArrowRight,
    RefreshCw
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SeverityBadge } from '@/components/ui/Badge';
import api, { type Review, type UsageStats } from '@/lib/api';

export default function DashboardPage() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [usage, setUsage] = useState<UsageStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [demoMode, setDemoMode] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        setLoading(true);
        try {
            const [reviewsRes, usageRes, healthRes] = await Promise.all([
                api.getReviews(),
                api.getUsageStats(),
                api.health(),
            ]);

            if (reviewsRes.success && reviewsRes.data) {
                setReviews(reviewsRes.data);
            }
            if (usageRes.success && usageRes.data) {
                setUsage(usageRes.data);
            }
            if (healthRes.success && healthRes.data) {
                setDemoMode(healthRes.data.demoMode);
            }
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    }

    // Demo stats for display
    const stats = {
        totalReviews: reviews.length || 12,
        issuesFound: reviews.reduce((sum, r) => sum + (r.comments?.length || 0), 0) || 47,
        highSeverity: reviews.reduce((sum, r) => sum + (r.summary?.highSeverity || 0), 0) || 5,
        tokensUsed: usage?.tokensUsedToday || 15420,
    };

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Dashboard</h1>
                    <p className="text-white/50 mt-1">Overview of your code review activity</p>
                </div>
                <div className="flex items-center gap-4">
                    {demoMode && (
                        <span className="px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-400 text-xs font-medium border border-amber-500/30">
                            Demo Mode
                        </span>
                    )}
                    <Button variant="secondary" size="sm" onClick={loadData}>
                        <RefreshCw className="w-4 h-4" />
                        Refresh
                    </Button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card hover>
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-white/50 text-sm">Total Reviews</p>
                                <p className="text-3xl font-bold mt-1">{stats.totalReviews}</p>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center">
                                <GitPullRequest className="w-6 h-6 text-primary-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card hover>
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-white/50 text-sm">Issues Found</p>
                                <p className="text-3xl font-bold mt-1">{stats.issuesFound}</p>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
                                <AlertTriangle className="w-6 h-6 text-amber-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card hover>
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-white/50 text-sm">Critical Issues</p>
                                <p className="text-3xl font-bold mt-1 text-red-400">{stats.highSeverity}</p>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                                <Shield className="w-6 h-6 text-red-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card hover>
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-white/50 text-sm">Tokens Used</p>
                                <p className="text-3xl font-bold mt-1">{stats.tokensUsed.toLocaleString()}</p>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                                <Zap className="w-6 h-6 text-emerald-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-2 gap-6">
                <Card className="bg-gradient-to-br from-primary-900/50 to-primary-800/30 border-primary-500/30">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Activity className="w-5 h-5 text-primary-400" />
                            Start New Review
                        </CardTitle>
                        <CardDescription>
                            Analyze a pull request for security, quality, and performance issues.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link href="/dashboard/repos">
                            <Button className="w-full">
                                Select Repository
                                <ArrowRight className="w-4 h-4" />
                            </Button>
                        </Link>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CheckCircle className="w-5 h-5 text-emerald-400" />
                            Usage Limits
                        </CardTitle>
                        <CardDescription>
                            Your daily token usage and remaining quota.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-white/50">Used today</span>
                                <span>{usage?.tokensUsedToday?.toLocaleString() || 0} tokens</span>
                            </div>
                            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-primary-500 to-primary-400 rounded-full transition-all duration-500"
                                    style={{ width: `${Math.min(100, ((usage?.tokensUsedToday || 0) / 100000) * 100)}%` }}
                                />
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-white/50">Remaining</span>
                                <span className="text-emerald-400">{usage?.tokensRemaining?.toLocaleString() || 100000} tokens</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Reviews */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Recent Reviews</CardTitle>
                            <CardDescription>Your latest code review analyses</CardDescription>
                        </div>
                        <Link href="/dashboard/reviews">
                            <Button variant="ghost" size="sm">
                                View All
                                <ArrowRight className="w-4 h-4" />
                            </Button>
                        </Link>
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <RefreshCw className="w-6 h-6 animate-spin text-primary-500" />
                        </div>
                    ) : reviews.length === 0 ? (
                        <div className="text-center py-12">
                            <GitPullRequest className="w-12 h-12 text-white/20 mx-auto mb-4" />
                            <p className="text-white/50">No reviews yet</p>
                            <p className="text-white/30 text-sm mt-1">Start by selecting a repository and PR to review</p>
                            <Link href="/dashboard/repos" className="inline-block mt-4">
                                <Button size="sm">Get Started</Button>
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {reviews.slice(0, 5).map((review) => (
                                <Link
                                    key={review.id}
                                    href={`/dashboard/reviews/${review.id}`}
                                    className="block p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/5"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-medium truncate">{review.prTitle}</h4>
                                            <p className="text-sm text-white/50 mt-1">
                                                {review.repositoryId} #{review.prNumber}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="text-right">
                                                <p className="text-sm font-medium">{review.comments?.length || 0} issues</p>
                                                <p className="text-xs text-white/40">
                                                    Risk: {review.riskScore}%
                                                </p>
                                            </div>
                                            {review.summary && review.summary.highSeverity > 0 && (
                                                <SeverityBadge severity="HIGH" />
                                            )}
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
