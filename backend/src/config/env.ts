import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
    PORT: z.string().default('3001'),
    NODE_ENV: z.string().default('development'),
    OPENAI_API_KEY: z.string().optional(),
    GITHUB_TOKEN: z.string().optional(),
    SUPABASE_URL: z.string().optional(),
    SUPABASE_ANON_KEY: z.string().optional(),
    DEMO_MODE: z.string().default('true'),
    MAX_TOKENS_PER_DAY: z.string().default('100000'),
    MAX_FILE_SIZE_KB: z.string().default('50'),
    MAX_FILES_PER_PR: z.string().default('25'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
    process.exit(1);
}

export const env = {
    port: parseInt(parsed.data.PORT, 10),
    nodeEnv: parsed.data.NODE_ENV,
    openaiApiKey: parsed.data.OPENAI_API_KEY || '',
    githubToken: parsed.data.GITHUB_TOKEN || '',
    supabaseUrl: parsed.data.SUPABASE_URL || '',
    supabaseAnonKey: parsed.data.SUPABASE_ANON_KEY || '',
    demoMode: parsed.data.DEMO_MODE === 'true',
    maxTokensPerDay: parseInt(parsed.data.MAX_TOKENS_PER_DAY, 10),
    maxFileSizeKb: parseInt(parsed.data.MAX_FILE_SIZE_KB, 10),
    maxFilesPerPr: parseInt(parsed.data.MAX_FILES_PER_PR, 10),
};

// Validate required keys if not in demo mode
if (!env.demoMode) {
    if (!env.openaiApiKey) {
        console.warn('⚠️ OPENAI_API_KEY not set. AI features will be disabled.');
    }
    if (!env.githubToken) {
        console.warn('⚠️ GITHUB_TOKEN not set. GitHub features will be limited.');
    }
}

export default env;
