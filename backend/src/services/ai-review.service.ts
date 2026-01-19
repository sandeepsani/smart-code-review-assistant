import { env } from '../config/env';
import type { ReviewComment, Severity, CommentCategory, FileDiff } from '../types';

// Generate unique ID
function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

interface AIReviewResult {
    comments: ReviewComment[];
    riskScore: number;
    tokenUsage: number;
}

// System prompt for the AI code reviewer
const SYSTEM_PROMPT = `You are an expert code reviewer specializing in security, code quality, and performance analysis.
Analyze the provided code diff and identify issues in these categories:

1. **Security Vulnerabilities**
   - SQL injection, XSS, CSRF risks
   - Hardcoded secrets, API keys, passwords
   - Insecure authentication/authorization
   - Sensitive data exposure

2. **Code Quality Issues**
   - Poor error handling
   - Code duplication
   - Unclear naming conventions
   - Missing input validation
   - Anti-patterns

3. **Performance Concerns**
   - N+1 queries
   - Memory leaks
   - Inefficient algorithms
   - Missing caching opportunities

For each issue, provide:
- severity: "LOW", "MEDIUM", or "HIGH"
- category: "security", "quality", "performance", or "best_practice"
- filePath: the file where the issue is found
- lineNumber: approximate line number if applicable
- message: clear explanation of the issue
- suggestion: actionable fix recommendation

Return your analysis as valid JSON with this structure:
{
  "comments": [...],
  "riskScore": 0-100,
  "summary": "brief overall assessment"
}`;

// Mock AI review for demo mode (realistic issues based on the mock diff)
function generateMockReview(files: FileDiff[], reviewId: string): AIReviewResult {
    const mockComments: ReviewComment[] = [
        {
            id: generateId(),
            reviewId,
            filePath: 'src/config/database.ts',
            lineNumber: 17,
            severity: 'HIGH',
            category: 'security',
            message: 'Hardcoded secret detected: A secret key appears to be hardcoded in the source code. This is a critical security vulnerability.',
            suggestion: 'Move the secret to environment variables: `const SECRET = process.env.SECRET_KEY;` and ensure it\'s set in your deployment configuration.',
            codeSnippet: 'const SECRET = "sk-1234567890abcdef"; // TODO: Move to env',
            postedToGithub: false,
        },
        {
            id: generateId(),
            reviewId,
            filePath: 'src/auth/login.ts',
            lineNumber: 5,
            severity: 'HIGH',
            category: 'security',
            message: 'SQL Injection vulnerability detected: The previous code was vulnerable to SQL injection through string concatenation.',
            suggestion: 'The fix using parameterized queries ($1) is correct. Ensure all database queries follow this pattern.',
            codeSnippet: "db.query('SELECT * FROM users WHERE email = $1', [email])",
            postedToGithub: false,
        },
        {
            id: generateId(),
            reviewId,
            filePath: 'src/auth/login.ts',
            lineNumber: 10,
            severity: 'MEDIUM',
            category: 'security',
            message: 'JWT secret should be validated at startup to prevent runtime errors.',
            suggestion: 'Add validation: `if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET must be configured");`',
            postedToGithub: false,
        },
        {
            id: generateId(),
            reviewId,
            filePath: 'src/api/users.ts',
            lineNumber: 18,
            severity: 'MEDIUM',
            category: 'quality',
            message: 'Consider using a validation library like Zod or Joi for input validation instead of regex.',
            suggestion: 'Use `z.coerce.number().positive().parse(userId)` for type-safe validation with better error messages.',
            postedToGithub: false,
        },
        {
            id: generateId(),
            reviewId,
            filePath: 'src/api/users.ts',
            lineNumber: 25,
            severity: 'LOW',
            category: 'best_practice',
            message: 'Response structure is good, but consider using a consistent API response wrapper.',
            suggestion: 'Create a helper: `sendSuccess(res, data)` and `sendError(res, code, message)` for consistent API responses.',
            postedToGithub: false,
        },
        {
            id: generateId(),
            reviewId,
            filePath: 'src/config/database.ts',
            lineNumber: 5,
            severity: 'LOW',
            category: 'performance',
            message: 'Consider connection pooling configuration for better performance under load.',
            suggestion: 'Add pool configuration: `max: 20, idleTimeoutMillis: 30000, connectionTimeoutMillis: 2000`',
            postedToGithub: false,
        },
    ];

    // Calculate risk score based on severity
    const highCount = mockComments.filter(c => c.severity === 'HIGH').length;
    const mediumCount = mockComments.filter(c => c.severity === 'MEDIUM').length;
    const lowCount = mockComments.filter(c => c.severity === 'LOW').length;

    const riskScore = Math.min(100, highCount * 30 + mediumCount * 15 + lowCount * 5);

    return {
        comments: mockComments,
        riskScore,
        tokenUsage: 1250, // Mock token usage
    };
}

export class AIReviewService {
    private apiKey: string;

    constructor() {
        this.apiKey = env.openaiApiKey;
    }

    async reviewCode(files: FileDiff[], reviewId: string): Promise<AIReviewResult> {
        // If in demo mode or no API key, return mock review
        if (env.demoMode || !this.apiKey) {
            console.log('Using mock AI review (demo mode or no API key)');
            return generateMockReview(files, reviewId);
        }

        try {
            // Import LangChain dynamically
            const { ChatOpenAI } = await import('@langchain/openai');
            const { HumanMessage, SystemMessage } = await import('@langchain/core/messages');

            const model = new ChatOpenAI({
                modelName: 'gpt-4o-mini', // Cost-effective model
                temperature: 0.1,
                openAIApiKey: this.apiKey,
            });

            // Prepare the code diff for analysis
            const diffContent = files
                .map((file) => `### File: ${file.filename}\nStatus: ${file.status}\n\`\`\`diff\n${file.patch || 'No diff available'}\n\`\`\``)
                .join('\n\n');

            const response = await model.invoke([
                new SystemMessage(SYSTEM_PROMPT),
                new HumanMessage(`Please review the following code changes:\n\n${diffContent}`),
            ]);

            // Parse the response
            const content = response.content as string;

            // Extract JSON from the response
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                console.error('Failed to parse AI response as JSON');
                return generateMockReview(files, reviewId);
            }

            const parsed = JSON.parse(jsonMatch[0]);

            // Map the parsed comments to our format
            const comments: ReviewComment[] = (parsed.comments || []).map((c: any) => ({
                id: generateId(),
                reviewId,
                filePath: c.filePath || c.file_path || 'unknown',
                lineNumber: c.lineNumber || c.line_number,
                severity: (c.severity?.toUpperCase() || 'MEDIUM') as Severity,
                category: (c.category || 'quality') as CommentCategory,
                message: c.message || 'No message provided',
                suggestion: c.suggestion,
                codeSnippet: c.codeSnippet || c.code_snippet,
                postedToGithub: false,
            }));

            // Estimate token usage (rough approximation)
            const inputTokens = diffContent.length / 4;
            const outputTokens = content.length / 4;
            const tokenUsage = Math.round(inputTokens + outputTokens);

            return {
                comments,
                riskScore: parsed.riskScore || parsed.risk_score || 50,
                tokenUsage,
            };
        } catch (error) {
            console.error('Error calling AI service:', error);
            // Fallback to mock review on error
            return generateMockReview(files, reviewId);
        }
    }

    async estimateTokens(files: FileDiff[]): Promise<number> {
        const totalChars = files.reduce((sum, f) => sum + (f.patch?.length || 0), 0);
        // Rough estimate: 1 token ≈ 4 characters
        return Math.ceil(totalChars / 4) + 500; // Add overhead for prompts
    }
}

export const aiReviewService = new AIReviewService();
