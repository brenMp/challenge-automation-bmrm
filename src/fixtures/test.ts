import { test as base, expect } from '@playwright/test';
import crypto from 'crypto';

type EnvName = 'QA' | 'CERT';

function resolveEnv(): EnvName {
  const rawEnv = process.env.ENV ?? 'QA';
  const upper = rawEnv.toUpperCase();

  if (upper === 'QA' || upper === 'CERT') {
    return upper;
  }

  throw new Error(
    `Unsupported ENV value "${rawEnv}". Expected "QA" or "CERT".`,
  );
}

function getSecretForEnv(env: EnvName): string {
  const keyName = env === 'QA' ? 'SECRET_KEY_QA' : 'SECRET_KEY_CERT';
  const secret = process.env[keyName];

  if (!secret) {
    throw new Error(
      `Environment variable "${keyName}" is not set. Please configure it in your .env file.`,
    );
  }

  return secret;
}

function computeSha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

type TestFixtures = {
  /**
   * sha256 hash of the secret key for the active environment.
   * The raw secret key is never exposed by this fixture.
   */
  secretHash: string;
};

const test = base.extend<TestFixtures>({
  secretHash: async ({}, use) => {
    const env = resolveEnv();
    const secret = getSecretForEnv(env);
    const hash = computeSha256(secret);

    // Log ONLY the hash before each test; never log the raw secret.
    console.log(`[secret-hash] env=${env} hash=${hash}`);

    await use(hash);
  },
});

export { test, expect };
