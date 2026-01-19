// TypeScript interfaces for the Smart Code Review Assistant

export type Severity = 'LOW' | 'MEDIUM' | 'HIGH';
export type ReviewStatus = 'pending' | 'in_progress' | 'completed' | 'failed';
export type CommentCategory = 'security' | 'quality' | 'performance' | 'best_practice';

export interface User {
    id: string;
    email: string;
    githubUsername?: string;
    createdAt: Date;
}

export interface Repository {
    id: string;
    userId: string;
    owner: string;
    name: string;
    fullName: string;
    description?: string;
    language?: string;
    isPrivate: boolean;
    connectedAt: Date;
}

export interface PullRequest {
    id: number;
    number: number;
    title: string;
    description: string;
    author: string;
    state: 'open' | 'closed' | 'merged';
    createdAt: Date;
    updatedAt: Date;
    additions: number;
    deletions: number;
    changedFiles: number;
    htmlUrl: string;
}

export interface FileDiff {
    filename: string;
    status: 'added' | 'modified' | 'deleted' | 'renamed';
    additions: number;
    deletions: number;
    patch?: string;
    previousFilename?: string;
}

export interface PRDiff {
    pullRequest: PullRequest;
    files: FileDiff[];
    totalAdditions: number;
    totalDeletions: number;
}

export interface ReviewComment {
    id: string;
    reviewId: string;
    filePath: string;
    lineNumber?: number;
    severity: Severity;
    category: CommentCategory;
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
    status: ReviewStatus;
    tokenUsage: number;
    comments: ReviewComment[];
    createdAt: Date;
    completedAt?: Date;
}

export interface ReviewRequest {
    owner: string;
    repo: string;
    prNumber: number;
}

export interface ReviewSummary {
    totalIssues: number;
    highSeverity: number;
    mediumSeverity: number;
    lowSeverity: number;
    securityIssues: number;
    qualityIssues: number;
    performanceIssues: number;
}

export interface UsageStats {
    tokensUsedToday: number;
    tokensRemaining: number;
    reviewsToday: number;
    lastReviewAt?: Date;
}

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}
