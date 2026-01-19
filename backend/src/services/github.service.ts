import { env } from '../config/env';
import type { Repository, PullRequest, FileDiff, PRDiff } from '../types';

// Mock data for demo mode
const mockRepos: Repository[] = [
    {
        id: '1',
        userId: 'demo-user',
        owner: 'demo-org',
        name: 'react-app',
        fullName: 'demo-org/react-app',
        description: 'A sample React application',
        language: 'TypeScript',
        isPrivate: false,
        connectedAt: new Date(),
    },
    {
        id: '2',
        userId: 'demo-user',
        owner: 'demo-org',
        name: 'api-service',
        fullName: 'demo-org/api-service',
        description: 'Backend API service',
        language: 'Node.js',
        isPrivate: false,
        connectedAt: new Date(),
    },
    {
        id: '3',
        userId: 'demo-user',
        owner: 'demo-org',
        name: 'data-pipeline',
        fullName: 'demo-org/data-pipeline',
        description: 'Data processing pipeline',
        language: 'Python',
        isPrivate: false,
        connectedAt: new Date(),
    },
];

const mockPullRequests: PullRequest[] = [
    {
        id: 101,
        number: 42,
        title: 'Add user authentication feature',
        description: 'Implements JWT-based authentication with refresh tokens',
        author: 'developer1',
        state: 'open',
        createdAt: new Date(Date.now() - 86400000),
        updatedAt: new Date(),
        additions: 245,
        deletions: 32,
        changedFiles: 8,
        htmlUrl: 'https://github.com/demo-org/react-app/pull/42',
    },
    {
        id: 102,
        number: 41,
        title: 'Fix SQL injection vulnerability',
        description: 'Sanitizes user input in database queries',
        author: 'security-team',
        state: 'open',
        createdAt: new Date(Date.now() - 172800000),
        updatedAt: new Date(Date.now() - 86400000),
        additions: 56,
        deletions: 23,
        changedFiles: 3,
        htmlUrl: 'https://github.com/demo-org/react-app/pull/41',
    },
    {
        id: 103,
        number: 40,
        title: 'Optimize database queries',
        description: 'Adds indexes and optimizes slow queries',
        author: 'developer2',
        state: 'merged',
        createdAt: new Date(Date.now() - 259200000),
        updatedAt: new Date(Date.now() - 172800000),
        additions: 89,
        deletions: 45,
        changedFiles: 5,
        htmlUrl: 'https://github.com/demo-org/react-app/pull/40',
    },
];

const mockDiff: FileDiff[] = [
    {
        filename: 'src/auth/login.ts',
        status: 'modified',
        additions: 45,
        deletions: 12,
        patch: `@@ -1,10 +1,25 @@
+import { hash, compare } from 'bcrypt';
+import jwt from 'jsonwebtoken';
+
 export async function loginUser(email: string, password: string) {
-  const user = await db.query('SELECT * FROM users WHERE email = "' + email + '"');
-  if (user && user.password === password) {
+  // Validate input
+  if (!email || !password) {
+    throw new Error('Email and password required');
+  }
+  
+  const user = await db.query('SELECT * FROM users WHERE email = $1', [email]);
+  if (user && await compare(password, user.passwordHash)) {
+    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
+      expiresIn: '24h'
+    });
     return { success: true, token };
   }
   return { success: false };
 }`,
    },
    {
        filename: 'src/api/users.ts',
        status: 'modified',
        additions: 32,
        deletions: 8,
        patch: `@@ -15,8 +15,20 @@
 export async function getUser(req: Request, res: Response) {
   const userId = req.params.id;
-  const user = await db.raw('SELECT * FROM users WHERE id = ' + userId);
-  res.json(user);
+  
+  // Validate userId is a number
+  if (!/^\\d+$/.test(userId)) {
+    return res.status(400).json({ error: 'Invalid user ID' });
+  }
+  
+  const user = await db.query('SELECT id, name, email FROM users WHERE id = $1', [userId]);
+  if (!user) {
+    return res.status(404).json({ error: 'User not found' });
+  }
+  
+  res.json({ data: user });
 }`,
    },
    {
        filename: 'src/config/database.ts',
        status: 'added',
        additions: 28,
        deletions: 0,
        patch: `@@ -0,0 +1,28 @@
+import { Pool } from 'pg';
+
+const pool = new Pool({
+  connectionString: process.env.DATABASE_URL,
+  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
+});
+
+export const db = {
+  query: async (text: string, params?: any[]) => {
+    const result = await pool.query(text, params);
+    return result.rows;
+  }
+};
+
+// API Key stored in environment - DO NOT HARDCODE
+const API_KEY = process.env.API_KEY;
+const SECRET = "sk-1234567890abcdef"; // TODO: Move to env
+
+export default db;`,
    },
];

export class GitHubService {
    private token: string;

    constructor(token?: string) {
        this.token = token || env.githubToken;
    }

    async getRepositories(userId: string): Promise<Repository[]> {
        if (env.demoMode) {
            return mockRepos;
        }

        try {
            const { Octokit } = await import('@octokit/rest');
            const octokit = new Octokit({ auth: this.token });

            const { data } = await octokit.repos.listForAuthenticatedUser({
                sort: 'updated',
                per_page: 50,
            });

            return data.map((repo: any) => ({
                id: repo.id.toString(),
                userId,
                owner: repo.owner.login,
                name: repo.name,
                fullName: repo.full_name,
                description: repo.description || undefined,
                language: repo.language || undefined,
                isPrivate: repo.private,
                connectedAt: new Date(),
            }));
        } catch (error) {
            console.error('Error fetching repositories:', error);
            throw new Error('Failed to fetch repositories from GitHub');
        }
    }

    async getPullRequests(owner: string, repo: string): Promise<PullRequest[]> {
        if (env.demoMode) {
            return mockPullRequests;
        }

        try {
            const { Octokit } = await import('@octokit/rest');
            const octokit = new Octokit({ auth: this.token });

            const { data } = await octokit.pulls.list({
                owner,
                repo,
                state: 'all',
                per_page: 20,
            });

            return data.map((pr: any) => ({
                id: pr.id,
                number: pr.number,
                title: pr.title,
                description: pr.body || '',
                author: pr.user?.login || 'unknown',
                state: pr.merged_at ? 'merged' : pr.state,
                createdAt: new Date(pr.created_at),
                updatedAt: new Date(pr.updated_at),
                additions: pr.additions || 0,
                deletions: pr.deletions || 0,
                changedFiles: pr.changed_files || 0,
                htmlUrl: pr.html_url,
            }));
        } catch (error) {
            console.error('Error fetching pull requests:', error);
            throw new Error('Failed to fetch pull requests from GitHub');
        }
    }

    async getPRDiff(owner: string, repo: string, prNumber: number): Promise<PRDiff> {
        if (env.demoMode) {
            const pr = mockPullRequests.find((p) => p.number === prNumber) || mockPullRequests[0];
            return {
                pullRequest: pr,
                files: mockDiff,
                totalAdditions: mockDiff.reduce((sum, f) => sum + f.additions, 0),
                totalDeletions: mockDiff.reduce((sum, f) => sum + f.deletions, 0),
            };
        }

        try {
            const { Octokit } = await import('@octokit/rest');
            const octokit = new Octokit({ auth: this.token });

            const [prData, filesData] = await Promise.all([
                octokit.pulls.get({ owner, repo, pull_number: prNumber }),
                octokit.pulls.listFiles({ owner, repo, pull_number: prNumber }),
            ]);

            const pr: any = prData.data;
            const files = filesData.data;

            return {
                pullRequest: {
                    id: pr.id,
                    number: pr.number,
                    title: pr.title,
                    description: pr.body || '',
                    author: pr.user?.login || 'unknown',
                    state: pr.merged_at ? 'merged' : pr.state,
                    createdAt: new Date(pr.created_at),
                    updatedAt: new Date(pr.updated_at),
                    additions: pr.additions || 0,
                    deletions: pr.deletions || 0,
                    changedFiles: pr.changed_files || 0,
                    htmlUrl: pr.html_url,
                },
                files: files.map((f: any) => ({
                    filename: f.filename,
                    status: f.status,
                    additions: f.additions,
                    deletions: f.deletions,
                    patch: f.patch,
                    previousFilename: f.previous_filename,
                })),
                totalAdditions: pr.additions || 0,
                totalDeletions: pr.deletions || 0,
            };
        } catch (error) {
            console.error('Error fetching PR diff:', error);
            throw new Error('Failed to fetch PR diff from GitHub');
        }
    }

    async postComment(
        owner: string,
        repo: string,
        prNumber: number,
        body: string,
        path?: string,
        line?: number
    ): Promise<boolean> {
        if (env.demoMode) {
            console.log('Demo mode: Would post comment:', { body, path, line });
            return true;
        }

        try {
            const { Octokit } = await import('@octokit/rest');
            const octokit = new Octokit({ auth: this.token });

            // Always post as a general comment (simpler, no commit_id required)
            await octokit.issues.createComment({
                owner,
                repo,
                issue_number: prNumber,
                body: path ? `**File:** \`${path}\`${line ? ` (Line ${line})` : ''}\n\n${body}` : body,
            });

            return true;
        } catch (error) {
            console.error('Error posting comment:', error);
            return false;
        }
    }
}

export const githubService = new GitHubService();
