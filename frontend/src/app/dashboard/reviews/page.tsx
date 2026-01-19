'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { GitPullRequest, FileSearch, Clock, ArrowRight, RefreshCw } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SeverityBadge } from '@/components/ui/Badge';
import api, { type Review } from '@/lib/api';

export default function ReviewsPage() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');

    useEffect(() => {
        loadReviews();
    }, []);

    async function loadReviews() {
        setLoading(true);
        try {
            const response = await api.getReviews();
            if (response.success && response.data) {
                setReviews(response.data);
            }
        } catch (error) {
            console.error('Error loading reviews:', error);
        } finally {
            setLoading(false);
        }
    }

    const filteredReviews = reviews.filter((review) => {
        if (filter === 'all') return true;
        const highCount = review.summary?.highSeverity || 0;
        const mediumCount = review.summary?.mediumSeverity || 0;

        if (filter === 'high') return highCount > 0;
        if (filter === 'medium') return mediumCount > 0 && highCount === 0;
        if (filter === 'low') return highCount === 0 && mediumCount === 0;
        return true;
    });

    function getRiskColor(score: number): string {
        if (score >= 70) return 'text-red-400';
        if (score >= 40) return 'text-amber-400';
        return 'text-emerald-400';
    }

    function formatDate(dateStr: string): string {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));

        if (hours < 1) return 'Just now';
        if (hours < 24) return `${hours}h ago`;
        if (hours < 48) return 'Yesterday';
        return date.toLocaleDateString();
    }

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Reviews</h1>
                    <p className="text-white/50 mt-1">View all your AI code review results</p>
                </div>
                <Button variant="secondary" size="sm" onClick={loadReviews}>
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2">
                {(['all', 'high', 'medium', 'low'] as const).map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
              ${filter === f
                                ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                                : 'bg-white/5 text-white/50 border border-white/10 hover:bg-white/10'
                            }`}
                    >
                        {f === 'all' ? 'All' : f === 'high' ? 'High Risk' : f === 'medium' ? 'Medium' : 'Low Risk'}
                    </button>
                ))}
            </div>

            {/* Reviews List */}
            {loading ? (
                <div className="flex items-center justify-center py-24">
                    <RefreshCw className="w-8 h-8 animate-spin text-primary-500" />
                </div>
            ) : filteredReviews.length === 0 ? (
                <Card className="text-center py-16">
                    <FileSearch className="w-16 h-16 text-white/20 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No reviews found</h3>
                    <p className="text-white/50 mb-6">
                        {filter === 'all'
                            ? 'Start by reviewing a pull request.'
                            : 'No reviews match this filter.'}
                    </p>
                    <Link href="/dashboard/repos">
                        <Button>Start New Review</Button>
                    </Link>
                </Card>
            ) : (
                <div className="space-y-4">
                    {filteredReviews.map((review) => (
                        <Link key={review.id} href={`/dashboard/reviews/${review.id}`}>
                            <Card hover className="group">
                                <CardContent className="p-6">
                                    <div className="flex items-center gap-6">
                                        {/* Risk Score Circle */}
                                        <div className="relative w-16 h-16 flex-shrink-0">
                                            <svg className="w-full h-full transform -rotate-90">
                                                <circle
                                                    cx="32"
                                                    cy="32"
                                                    r="28"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="4"
                                                    className="text-white/10"
                                                />
                                                <circle
                                                    cx="32"
                                                    cy="32"
                                                    r="28"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="4"
                                                    strokeDasharray={`${review.riskScore * 1.76} 176`}
                                                    strokeLinecap="round"
                                                    className={getRiskColor(review.riskScore)}
                                                />
                                            </svg>
                                            <span className={`absolute inset-0 flex items-center justify-center text-lg font-bold ${getRiskColor(review.riskScore)}`}>
                                                {review.riskScore}
                                            </span>
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-4">
                                                <div>
                                                    <h3 className="font-semibold text-lg truncate group-hover:text-primary-400 transition-colors">
                                                        {review.prTitle}
                                                    </h3>
                                                    <p className="text-sm text-white/50 mt-1">
                                                        {review.repositoryId} #{review.prNumber}
                                                    </p>
                                                </div>
                                                <ArrowRight className="w-5 h-5 text-white/20 group-hover:text-primary-400 transition-colors flex-shrink-0" />
                                            </div>

                                            <div className="flex items-center gap-4 mt-3">
                                                <span className="text-sm text-white/40 flex items-center gap-1.5">
                                                    <Clock className="w-4 h-4" />
                                                    {formatDate(review.createdAt)}
                                                </span>
                                                <span className="text-sm text-white/40">
                                                    {review.comments?.length || 0} issues found
                                                </span>
                                                {review.summary && (
                                                    <div className="flex items-center gap-2">
                                                        {review.summary.highSeverity > 0 && (
                                                            <SeverityBadge severity="HIGH" />
                                                        )}
                                                        {review.summary.mediumSeverity > 0 && (
                                                            <SeverityBadge severity="MEDIUM" />
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
