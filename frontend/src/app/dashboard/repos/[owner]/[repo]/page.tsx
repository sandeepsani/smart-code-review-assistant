'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
    GitPullRequest,
    GitMerge,
    GitPullRequestClosed,
    Plus,
    Minus,
    FileCode,
    ArrowLeft,
    RefreshCw,
    Play
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import api, { type PullRequest } from '@/lib/api';

export default function RepoPullsPage() {
    const params = useParams();
    const owner = params.owner as string;
    const repo = params.repo as string;

    const [pulls, setPulls] = useState<PullRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [reviewing, setReviewing] = useState<number | null>(null);

    useEffect(() => {
        loadPulls();
    }, [owner, repo]);

    async function loadPulls() {
        setLoading(true);
        try {
            const response = await api.getPullRequests(owner, repo);
            if (response.success && response.data) {
                setPulls(response.data);
            }
        } catch (error) {
            console.error('Error loading pulls:', error);
        } finally {
            setLoading(false);
        }
    }

    async function startReview(prNumber: number) {
        setReviewing(prNumber);
        try {
            const response = await api.createReview(owner, repo, prNumber);
            if (response.success && response.data) {
                // Redirect to the review page
                window.location.href = `/dashboard/reviews/${response.data.id}`;
            }
        } catch (error) {
            console.error('Error starting review:', error);
            setReviewing(null);
        }
    }

    const stateIcons = {
        open: <GitPullRequest className="w-5 h-5 text-emerald-400" />,
        closed: <GitPullRequestClosed className="w-5 h-5 text-red-400" />,
        merged: <GitMerge className="w-5 h-5 text-purple-400" />,
    };

    const stateColors = {
        open: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
        closed: 'bg-red-500/20 text-red-400 border-red-500/30',
        merged: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    };

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link href="/dashboard/repos">
                    <Button variant="ghost" size="sm">
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                </Link>
                <div className="flex-1">
                    <h1 className="text-3xl font-bold">{owner}/{repo}</h1>
                    <p className="text-white/50 mt-1">Select a pull request to review</p>
                </div>
                <Button variant="secondary" size="sm" onClick={loadPulls}>
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            {/* Pull Requests List */}
            {loading ? (
                <div className="flex items-center justify-center py-24">
                    <RefreshCw className="w-8 h-8 animate-spin text-primary-500" />
                </div>
            ) : pulls.length === 0 ? (
                <Card className="text-center py-16">
                    <GitPullRequest className="w-16 h-16 text-white/20 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No pull requests found</h3>
                    <p className="text-white/50">This repository has no pull requests.</p>
                </Card>
            ) : (
                <div className="space-y-4">
                    {pulls.map((pr) => (
                        <Card key={pr.id} hover className="p-0 overflow-hidden">
                            <div className="p-6">
                                <div className="flex items-start gap-4">
                                    <div className="mt-1">{stateIcons[pr.state]}</div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <h3 className="font-semibold text-lg">{pr.title}</h3>
                                                <p className="text-sm text-white/50 mt-1">
                                                    #{pr.number} opened by {pr.author}
                                                </p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${stateColors[pr.state]}`}>
                                                {pr.state.charAt(0).toUpperCase() + pr.state.slice(1)}
                                            </span>
                                        </div>

                                        {pr.description && (
                                            <p className="text-sm text-white/40 mt-3 line-clamp-2">
                                                {pr.description}
                                            </p>
                                        )}

                                        <div className="flex items-center gap-6 mt-4 text-sm text-white/50">
                                            <span className="flex items-center gap-1.5">
                                                <FileCode className="w-4 h-4" />
                                                {pr.changedFiles} files
                                            </span>
                                            <span className="flex items-center gap-1.5 text-emerald-400">
                                                <Plus className="w-4 h-4" />
                                                {pr.additions}
                                            </span>
                                            <span className="flex items-center gap-1.5 text-red-400">
                                                <Minus className="w-4 h-4" />
                                                {pr.deletions}
                                            </span>
                                        </div>
                                    </div>

                                    <Button
                                        onClick={() => startReview(pr.number)}
                                        loading={reviewing === pr.number}
                                        disabled={reviewing !== null}
                                    >
                                        <Play className="w-4 h-4" />
                                        Review
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
