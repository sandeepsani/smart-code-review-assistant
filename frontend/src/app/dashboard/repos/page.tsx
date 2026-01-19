'use client';

import { useState, useEffect } from 'react';
import { GitBranch, Star, Lock, Globe, ChevronRight, RefreshCw } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import api, { type Repository } from '@/lib/api';
import Link from 'next/link';

export default function ReposPage() {
    const [repos, setRepos] = useState<Repository[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRepo, setSelectedRepo] = useState<string | null>(null);

    useEffect(() => {
        loadRepos();
    }, []);

    async function loadRepos() {
        setLoading(true);
        try {
            const response = await api.getRepos();
            if (response.success && response.data) {
                setRepos(response.data);
            }
        } catch (error) {
            console.error('Error loading repos:', error);
        } finally {
            setLoading(false);
        }
    }

    const languageColors: Record<string, string> = {
        TypeScript: 'bg-blue-500',
        JavaScript: 'bg-yellow-500',
        Python: 'bg-green-500',
        'Node.js': 'bg-emerald-500',
        Java: 'bg-red-500',
        Go: 'bg-cyan-500',
        Rust: 'bg-orange-500',
        default: 'bg-gray-500',
    };

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Repositories</h1>
                    <p className="text-white/50 mt-1">Select a repository to review pull requests</p>
                </div>
                <Button variant="secondary" size="sm" onClick={loadRepos}>
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            {/* Repos Grid */}
            {loading ? (
                <div className="flex items-center justify-center py-24">
                    <RefreshCw className="w-8 h-8 animate-spin text-primary-500" />
                </div>
            ) : repos.length === 0 ? (
                <Card className="text-center py-16">
                    <GitBranch className="w-16 h-16 text-white/20 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No repositories found</h3>
                    <p className="text-white/50 max-w-md mx-auto">
                        Connect your GitHub account or check your API token permissions.
                    </p>
                </Card>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {repos.map((repo) => (
                        <Link key={repo.id} href={`/dashboard/repos/${repo.owner}/${repo.name}`}>
                            <Card hover className="h-full cursor-pointer group">
                                <CardContent>
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center">
                                                <GitBranch className="w-5 h-5 text-primary-400" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold group-hover:text-primary-400 transition-colors">
                                                    {repo.name}
                                                </h3>
                                                <p className="text-sm text-white/40">{repo.owner}</p>
                                            </div>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-primary-400 transition-colors" />
                                    </div>

                                    {repo.description && (
                                        <p className="text-sm text-white/50 mb-4 line-clamp-2">
                                            {repo.description}
                                        </p>
                                    )}

                                    <div className="flex items-center gap-4 text-sm">
                                        {repo.language && (
                                            <span className="flex items-center gap-1.5">
                                                <span className={`w-3 h-3 rounded-full ${languageColors[repo.language] || languageColors.default}`} />
                                                {repo.language}
                                            </span>
                                        )}
                                        <span className="flex items-center gap-1 text-white/40">
                                            {repo.isPrivate ? (
                                                <>
                                                    <Lock className="w-3.5 h-3.5" />
                                                    Private
                                                </>
                                            ) : (
                                                <>
                                                    <Globe className="w-3.5 h-3.5" />
                                                    Public
                                                </>
                                            )}
                                        </span>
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
