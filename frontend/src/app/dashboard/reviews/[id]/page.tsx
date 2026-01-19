'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
    ArrowLeft,
    Shield,
    Code2,
    Zap,
    Lightbulb,
    FileCode,
    ExternalLink,
    Send,
    CheckCircle,
    AlertTriangle,
    RefreshCw
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SeverityBadge, CategoryBadge } from '@/components/ui/Badge';
import api, { type Review, type ReviewComment } from '@/lib/api';

export default function ReviewDetailPage() {
    const params = useParams();
    const reviewId = params.id as string;

    const [review, setReview] = useState<Review | null>(null);
    const [loading, setLoading] = useState(true);
    const [posting, setPosting] = useState(false);
    const [selectedFile, setSelectedFile] = useState<string | null>(null);

    useEffect(() => {
        loadReview();
    }, [reviewId]);

    async function loadReview() {
        setLoading(true);
        try {
            const response = await api.getReview(reviewId);
            if (response.success && response.data) {
                setReview(response.data);
                // Select first file by default
                const files = Array.from(new Set(response.data.comments?.map((c) => c.filePath) || []));
                if (files.length > 0) {
                    setSelectedFile(files[0]);
                }
            }
        } catch (error) {
            console.error('Error loading review:', error);
        } finally {
            setLoading(false);
        }
    }

    async function postToGitHub() {
        if (!review) return;

        setPosting(true);
        try {
            const response = await api.postComments(review.id);
            if (response.success) {
                // Reload to update posted status
                await loadReview();
            }
        } catch (error) {
            console.error('Error posting comments:', error);
        } finally {
            setPosting(false);
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <RefreshCw className="w-8 h-8 animate-spin text-primary-500" />
            </div>
        );
    }

    if (!review) {
        return (
            <Card className="text-center py-16">
                <AlertTriangle className="w-16 h-16 text-amber-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Review not found</h3>
                <Link href="/dashboard/reviews">
                    <Button variant="secondary" className="mt-4">Back to Reviews</Button>
                </Link>
            </Card>
        );
    }

    const files = Array.from(new Set(review.comments?.map((c) => c.filePath) || []));
    const currentComments = review.comments?.filter((c) => c.filePath === selectedFile) || [];

    const categoryIcons: Record<string, React.ReactNode> = {
        security: <Shield className="w-4 h-4" />,
        quality: <Code2 className="w-4 h-4" />,
        performance: <Zap className="w-4 h-4" />,
        best_practice: <Lightbulb className="w-4 h-4" />,
    };

    function getRiskColor(score: number): string {
        if (score >= 70) return 'text-red-400';
        if (score >= 40) return 'text-amber-400';
        return 'text-emerald-400';
    }

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex items-start gap-4">
                <Link href="/dashboard/reviews">
                    <Button variant="ghost" size="sm">
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                </Link>
                <div className="flex-1">
                    <h1 className="text-2xl font-bold">{review.prTitle}</h1>
                    <p className="text-white/50 mt-1">
                        {review.repositoryId} #{review.prNumber}
                    </p>
                </div>
                <Button onClick={postToGitHub} loading={posting}>
                    <Send className="w-4 h-4" />
                    Post to GitHub
                </Button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-4 text-center">
                        <div className={`text-3xl font-bold ${getRiskColor(review.riskScore)}`}>
                            {review.riskScore}%
                        </div>
                        <p className="text-sm text-white/50 mt-1">Risk Score</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 text-center">
                        <div className="text-3xl font-bold">{review.comments?.length || 0}</div>
                        <p className="text-sm text-white/50 mt-1">Total Issues</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 text-center">
                        <div className="text-3xl font-bold text-red-400">
                            {review.summary?.highSeverity || 0}
                        </div>
                        <p className="text-sm text-white/50 mt-1">Critical</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 text-center">
                        <div className="text-3xl font-bold text-emerald-400">
                            {review.tokenUsage?.toLocaleString() || 0}
                        </div>
                        <p className="text-sm text-white/50 mt-1">Tokens Used</p>
                    </CardContent>
                </Card>
            </div>

            {/* File Tabs & Comments */}
            <div className="grid lg:grid-cols-4 gap-6">
                {/* File List */}
                <Card className="lg:col-span-1">
                    <CardHeader>
                        <CardTitle className="text-base">Files Reviewed</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1">
                        {files.map((file) => {
                            const fileComments = review.comments?.filter((c) => c.filePath === file) || [];
                            const hasHigh = fileComments.some((c) => c.severity === 'HIGH');

                            return (
                                <button
                                    key={file}
                                    onClick={() => setSelectedFile(file)}
                                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2
                    ${selectedFile === file
                                            ? 'bg-primary-500/20 text-primary-400'
                                            : 'text-white/70 hover:bg-white/5'
                                        }`}
                                >
                                    <FileCode className="w-4 h-4 flex-shrink-0" />
                                    <span className="truncate flex-1">{file.split('/').pop()}</span>
                                    {hasHigh && <span className="w-2 h-2 rounded-full bg-red-500" />}
                                </button>
                            );
                        })}
                    </CardContent>
                </Card>

                {/* Comments */}
                <div className="lg:col-span-3 space-y-4">
                    {selectedFile && (
                        <div className="flex items-center gap-2 text-sm text-white/50">
                            <FileCode className="w-4 h-4" />
                            <code className="font-mono">{selectedFile}</code>
                        </div>
                    )}

                    {currentComments.length === 0 ? (
                        <Card className="text-center py-12">
                            <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
                            <p className="text-white/50">No issues found in this file</p>
                        </Card>
                    ) : (
                        currentComments.map((comment) => (
                            <Card key={comment.id} className="overflow-hidden">
                                <div className={`h-1 ${comment.severity === 'HIGH' ? 'bg-red-500' :
                                    comment.severity === 'MEDIUM' ? 'bg-amber-500' : 'bg-emerald-500'
                                    }`} />
                                <CardContent className="p-6">
                                    <div className="flex items-start justify-between gap-4 mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center
                        ${comment.category === 'security' ? 'bg-red-500/20 text-red-400' :
                                                    comment.category === 'performance' ? 'bg-amber-500/20 text-amber-400' :
                                                        comment.category === 'quality' ? 'bg-blue-500/20 text-blue-400' :
                                                            'bg-emerald-500/20 text-emerald-400'
                                                }`}
                                            >
                                                {categoryIcons[comment.category]}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <SeverityBadge severity={comment.severity} />
                                                    <CategoryBadge category={comment.category} />
                                                </div>
                                                {comment.lineNumber && (
                                                    <p className="text-sm text-white/40 mt-1">Line {comment.lineNumber}</p>
                                                )}
                                            </div>
                                        </div>
                                        {comment.postedToGithub && (
                                            <span className="flex items-center gap-1 text-xs text-emerald-400">
                                                <CheckCircle className="w-3.5 h-3.5" />
                                                Posted
                                            </span>
                                        )}
                                    </div>

                                    <p className="text-white/90 mb-4">{comment.message}</p>

                                    {comment.codeSnippet && (
                                        <div className="bg-black/30 rounded-lg p-4 mb-4 overflow-x-auto">
                                            <pre className="text-sm font-mono text-white/70">
                                                <code>{comment.codeSnippet}</code>
                                            </pre>
                                        </div>
                                    )}

                                    {comment.suggestion && (
                                        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4">
                                            <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium mb-2">
                                                <Lightbulb className="w-4 h-4" />
                                                Suggestion
                                            </div>
                                            <p className="text-sm text-white/70">{comment.suggestion}</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
