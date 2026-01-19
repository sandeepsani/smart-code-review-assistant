const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Types matching the backend
export interface Repository {
    id: string;
    userId: string;
    owner: string;
    name: string;
    fullName: string;
    description?: string;
    language?: string;
    isPrivate: boolean;
    connectedAt: string;
}

export interface PullRequest {
    id: number;
    number: number;
    title: string;
    description: string;
    author: string;
    state: 'open' | 'closed' | 'merged';
    createdAt: string;
    updatedAt: string;
    additions: number;
    deletions: number;
    changedFiles: number;
    htmlUrl: string;
}

export interface ReviewComment {
    id: string;
    reviewId: string;
    filePath: string;
    lineNumber?: number;
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    category: 'security' | 'quality' | 'performance' | 'best_practice';
    message: string;
    suggestion?: string;
    codeSnippet?: string;
    postedToGithub: boolean;
}

export interface Review {
    id: string;
    userId: string;
    repositoryId: string;
    prNumber: number;
    prTitle: string;
    riskScore: number;
    status: 'pending' | 'in_progress' | 'completed' | 'failed';
    tokenUsage: number;
    comments: ReviewComment[];
    createdAt: string;
    completedAt?: string;
    summary?: {
        totalIssues: number;
        highSeverity: number;
        mediumSeverity: number;
        lowSeverity: number;
        securityIssues: number;
        qualityIssues: number;
        performanceIssues: number;
    };
}

export interface UsageStats {
    tokensUsedToday: number;
    tokensRemaining: number;
    reviewsToday: number;
    lastReviewAt?: string;
}

interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    warnings?: string[];
}

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options?.headers,
            },
        });

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('API Error:', error);
        return { success: false, error: 'Failed to connect to API' };
    }
}

export const api = {
    // GitHub endpoints
    getRepos: () => fetchApi<Repository[]>('/api/github/repos'),

    getPullRequests: (owner: string, repo: string) =>
        fetchApi<PullRequest[]>(`/api/github/repos/${owner}/${repo}/pulls`),

    getPRDiff: (owner: string, repo: string, prNumber: number) =>
        fetchApi<any>(`/api/github/pulls/${owner}/${repo}/${prNumber}`),

    // Review endpoints
    createReview: (owner: string, repo: string, prNumber: number) =>
        fetchApi<Review>('/api/reviews', {
            method: 'POST',
            body: JSON.stringify({ owner, repo, prNumber }),
        }),

    getReviews: () => fetchApi<Review[]>('/api/reviews'),

    getReview: (id: string) => fetchApi<Review>(`/api/reviews/${id}`),

    postComments: (reviewId: string, commentIds?: string[]) =>
        fetchApi<{ posted: number; failed: number }>(`/api/reviews/${reviewId}/post-comments`, {
            method: 'POST',
            body: JSON.stringify({ commentIds }),
        }),

    getUsageStats: () => fetchApi<UsageStats>('/api/reviews/stats/usage'),

    // Health check
    health: () => fetchApi<{ status: string; demoMode: boolean }>('/health'),
};

export default api;
