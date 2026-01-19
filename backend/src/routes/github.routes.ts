import { Router, Request, Response } from 'express';
import { githubService } from '../services/github.service';

const router = Router();

// Get user's repositories
router.get('/repos', async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId || 'demo-user';
        const repos = await githubService.getRepositories(userId);

        res.json({
            success: true,
            data: repos,
        });
    } catch (error) {
        console.error('Error fetching repos:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch repositories',
        });
    }
});

// Get pull requests for a repository
router.get('/repos/:owner/:repo/pulls', async (req: Request, res: Response) => {
    try {
        const { owner, repo } = req.params;
        const pulls = await githubService.getPullRequests(owner, repo);

        res.json({
            success: true,
            data: pulls,
        });
    } catch (error) {
        console.error('Error fetching pulls:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch pull requests',
        });
    }
});

// Get PR diff/details
router.get('/pulls/:owner/:repo/:number', async (req: Request, res: Response) => {
    try {
        const { owner, repo, number } = req.params;
        const prNumber = parseInt(number, 10);

        if (isNaN(prNumber)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid PR number',
            });
        }

        const diff = await githubService.getPRDiff(owner, repo, prNumber);

        res.json({
            success: true,
            data: diff,
        });
    } catch (error) {
        console.error('Error fetching PR diff:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch PR diff',
        });
    }
});

export default router;
