import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import githubRoutes from './routes/github.routes';
import reviewRoutes from './routes/review.routes';

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
}));
app.use(express.json());

// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
    next();
});

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        version: '1.0.0',
        demoMode: env.demoMode,
        timestamp: new Date().toISOString(),
    });
});

// API info
app.get('/api', (req, res) => {
    res.json({
        name: 'Smart Code Review Assistant API',
        version: '1.0.0',
        demoMode: env.demoMode,
        endpoints: {
            health: 'GET /health',
            repos: 'GET /api/github/repos',
            pulls: 'GET /api/github/repos/:owner/:repo/pulls',
            prDiff: 'GET /api/github/pulls/:owner/:repo/:number',
            createReview: 'POST /api/reviews',
            getReviews: 'GET /api/reviews',
            getReview: 'GET /api/reviews/:id',
            postComments: 'POST /api/reviews/:id/post-comments',
            usageStats: 'GET /api/reviews/stats/usage',
        },
    });
});

// Routes
app.use('/api/github', githubRoutes);
app.use('/api/reviews', reviewRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        path: req.path,
    });
});

// Error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: env.nodeEnv === 'development' ? err.message : undefined,
    });
});

// Start server
const PORT = env.port;
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════╗
║     🔍 Smart Code Review Assistant API                    ║
╠═══════════════════════════════════════════════════════════╣
║  Server running on: http://localhost:${PORT}                  ║
║  Demo Mode: ${env.demoMode ? 'ENABLED (using mock data)' : 'DISABLED'}              ║
║  Environment: ${env.nodeEnv}                               ║
╚═══════════════════════════════════════════════════════════╝
  `);

    if (env.demoMode) {
        console.log('ℹ️  Demo mode is enabled. Using mock data for GitHub and AI services.');
        console.log('   Set DEMO_MODE=false and configure API keys for production use.\n');
    }
});

export default app;
