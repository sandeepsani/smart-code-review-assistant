import { Router, Request, Response } from 'express';
import { githubService } from '../services/github.service';
import { aiReviewService } from '../services/ai-review.service';
import { rateLimiterService } from '../services/rate-limiter.service';
import type { Review, ReviewComment, ReviewSummary } from '../types';

const router = Router();

// In-memory store for demo mode
const reviewsStore: Map<string, Review> = new Map();

// Generate a unique ID
function generateId(): string {
    return `review-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// Create a new AI review for a PR
router.post('/', async (req: Request, res: Response) => {
    try {
        const { owner, repo, prNumber } = req.body;
        const userId = (req as any).userId || 'demo-user';

        if (!owner || !repo || !prNumber) {
            return res.status(400).json({
                success: false,
                error: 'owner, repo, and prNumber are required',
            });
        }

        // Fetch PR diff
        const prDiff = await githubService.getPRDiff(owner, repo, prNumber);

        // Check rate limits and file sizes
        const limits = await rateLimiterService.checkLimits(userId, prDiff.files);

        if (!limits.allowed) {
            return res.status(429).json({
                success: false,
                error: 'Rate limit exceeded or files too large',
                details: limits.errors,
                warnings: limits.warnings,
            });
        }

        // Create review record
        const reviewId = generateId();

        // Run AI review
        const aiResult = await aiReviewService.reviewCode(prDiff.files, reviewId);

        // Record token usage
        await rateLimiterService.recordUsage(userId, aiResult.tokenUsage);

        // Create the review object
        const review: Review = {
            id: reviewId,
            userId,
            repositoryId: `${owner}/${repo}`,
            prNumber,
            prTitle: prDiff.pullRequest.title,
            riskScore: aiResult.riskScore,
            status: 'completed',
            tokenUsage: aiResult.tokenUsage,
            comments: aiResult.comments,
            createdAt: new Date(),
            completedAt: new Date(),
        };

        // Store the review
        reviewsStore.set(reviewId, review);

        res.json({
            success: true,
            data: review,
            warnings: limits.warnings,
        });
    } catch (error) {
        console.error('Error creating review:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create review',
        });
    }
});

// Get all reviews for the current user
router.get('/', async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId || 'demo-user';

        const reviews = Array.from(reviewsStore.values())
            .filter((r) => r.userId === userId)
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

        res.json({
            success: true,
            data: reviews,
        });
    } catch (error) {
        console.error('Error fetching reviews:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch reviews',
        });
    }
});

// Get a specific review by ID
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const review = reviewsStore.get(id);

        if (!review) {
            return res.status(404).json({
                success: false,
                error: 'Review not found',
            });
        }

        // Calculate summary
        const summary: ReviewSummary = {
            totalIssues: review.comments.length,
            highSeverity: review.comments.filter((c) => c.severity === 'HIGH').length,
            mediumSeverity: review.comments.filter((c) => c.severity === 'MEDIUM').length,
            lowSeverity: review.comments.filter((c) => c.severity === 'LOW').length,
            securityIssues: review.comments.filter((c) => c.category === 'security').length,
            qualityIssues: review.comments.filter((c) => c.category === 'quality').length,
            performanceIssues: review.comments.filter((c) => c.category === 'performance').length,
        };

        res.json({
            success: true,
            data: {
                ...review,
                summary,
            },
        });
    } catch (error) {
        console.error('Error fetching review:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch review',
        });
    }
});

// Post comments back to GitHub PR
router.post('/:id/post-comments', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { commentIds } = req.body; // Optional: specific comment IDs to post

        const review = reviewsStore.get(id);

        if (!review) {
            return res.status(404).json({
                success: false,
                error: 'Review not found',
            });
        }

        const [owner, repo] = review.repositoryId.split('/');

        // Filter comments to post
        let commentsToPost = review.comments.filter((c) => !c.postedToGithub);
        if (commentIds && Array.isArray(commentIds)) {
            commentsToPost = commentsToPost.filter((c) => commentIds.includes(c.id));
        }

        // Post each comment
        const results: { id: string; success: boolean }[] = [];

        for (const comment of commentsToPost) {
            const body = `## ${comment.severity} - ${comment.category.toUpperCase()}\n\n${comment.message}\n\n${comment.suggestion ? `**Suggestion:** ${comment.suggestion}` : ''}`;

            const success = await githubService.postComment(
                owner,
                repo,
                review.prNumber,
                body,
                comment.filePath,
                comment.lineNumber
            );

            if (success) {
                comment.postedToGithub = true;
            }

            results.push({ id: comment.id, success });
        }

        // Update the review in store
        reviewsStore.set(id, review);

        res.json({
            success: true,
            data: {
                posted: results.filter((r) => r.success).length,
                failed: results.filter((r) => !r.success).length,
                results,
            },
        });
    } catch (error) {
        console.error('Error posting comments:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to post comments to GitHub',
        });
    }
});

// Get usage stats
router.get('/stats/usage', async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId || 'demo-user';
        const stats = await rateLimiterService.getUsageStats(userId);

        res.json({
            success: true,
            data: stats,
        });
    } catch (error) {
        console.error('Error fetching usage stats:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch usage stats',
        });
    }
});

export default router;
