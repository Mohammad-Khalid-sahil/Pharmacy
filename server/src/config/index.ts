import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

const envPath = path.resolve(__dirname, '../../.env');
dotenv.config({ path: envPath });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('8000'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string().min(1, 'JWT_SECRET is required')
});

const parsedEnv = envSchema.safeParse(process.env);
if (!parsedEnv.success) {
  console.error('Environment validation failed:', parsedEnv.error.format());
  process.exit(1);
}

export default {
  nodeEnv: parsedEnv.data.NODE_ENV,
  port: Number(parsedEnv.data.PORT),
  database_url: parsedEnv.data.DATABASE_URL,
  jwt_secret: parsedEnv.data.JWT_SECRET
};
