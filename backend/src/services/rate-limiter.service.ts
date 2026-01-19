import { env } from '../config/env';
import type { UsageStats, FileDiff } from '../types';

// In-memory storage for demo mode
const usageStore: Map<string, { tokensUsed: number; reviewCount: number; lastReviewAt: Date }> = new Map();

export class RateLimiterService {

    async checkLimits(userId: string, files: FileDiff[]): Promise<{ allowed: boolean; warnings: string[]; errors: string[] }> {
        const warnings: string[] = [];
        const errors: string[] = [];

        // Check file count
        if (files.length > env.maxFilesPerPr) {
            errors.push(`PR has ${files.length} files, which exceeds the maximum of ${env.maxFilesPerPr} files.`);
        } else if (files.length > 10) {
            warnings.push(`PR has ${files.length} files. Reviews are most effective with smaller PRs.`);
        }

        // Check file sizes
        for (const file of files) {
            const patchSize = (file.patch?.length || 0) / 1024; // KB
            if (patchSize > env.maxFileSizeKb) {
                errors.push(`File ${file.filename} (${patchSize.toFixed(1)}KB) exceeds ${env.maxFileSizeKb}KB limit.`);
            }
        }

        // Check daily token usage
        const usage = await this.getUsageStats(userId);
        if (usage.tokensRemaining <= 0) {
            errors.push(`Daily token limit reached. Resets in ${this.getTimeUntilReset()}.`);
        } else if (usage.tokensRemaining < 5000) {
            warnings.push(`Low token allowance remaining: ${usage.tokensRemaining.toLocaleString()} tokens.`);
        }

        return {
            allowed: errors.length === 0,
            warnings,
            errors,
        };
    }

    async recordUsage(userId: string, tokens: number): Promise<void> {
        const existing = usageStore.get(userId) || { tokensUsed: 0, reviewCount: 0, lastReviewAt: new Date() };

        usageStore.set(userId, {
            tokensUsed: existing.tokensUsed + tokens,
            reviewCount: existing.reviewCount + 1,
            lastReviewAt: new Date(),
        });
    }

    async getUsageStats(userId: string): Promise<UsageStats> {
        const usage = usageStore.get(userId);

        if (!usage) {
            return {
                tokensUsedToday: 0,
                tokensRemaining: env.maxTokensPerDay,
                reviewsToday: 0,
            };
        }

        // Check if usage is from today
        const today = new Date().toDateString();
        const usageDate = usage.lastReviewAt.toDateString();

        if (today !== usageDate) {
            // Reset daily usage
            usageStore.set(userId, { tokensUsed: 0, reviewCount: 0, lastReviewAt: new Date() });
            return {
                tokensUsedToday: 0,
                tokensRemaining: env.maxTokensPerDay,
                reviewsToday: 0,
            };
        }

        return {
            tokensUsedToday: usage.tokensUsed,
            tokensRemaining: Math.max(0, env.maxTokensPerDay - usage.tokensUsed),
            reviewsToday: usage.reviewCount,
            lastReviewAt: usage.lastReviewAt,
        };
    }

    private getTimeUntilReset(): string {
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);

        const diff = tomorrow.getTime() - now.getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        return `${hours}h ${minutes}m`;
    }

    getCostEstimate(tokens: number): { inputCost: number; outputCost: number; totalCost: number } {
        // GPT-4o-mini pricing (as of 2024)
        const inputPricePerMillion = 0.15; // $0.15 per 1M input tokens
        const outputPricePerMillion = 0.60; // $0.60 per 1M output tokens

        // Estimate 70% input, 30% output
        const inputTokens = tokens * 0.7;
        const outputTokens = tokens * 0.3;

        const inputCost = (inputTokens / 1_000_000) * inputPricePerMillion;
        const outputCost = (outputTokens / 1_000_000) * outputPricePerMillion;

        return {
            inputCost,
            outputCost,
            totalCost: inputCost + outputCost,
        };
    }
}

export const rateLimiterService = new RateLimiterService();
