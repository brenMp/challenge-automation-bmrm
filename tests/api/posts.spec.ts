import { test, expect } from '../../src/fixtures/test';

const JSONPLACEHOLDER_POSTS_URL = 'https://jsonplaceholder.typicode.com/posts';
const MAX_RESPONSE_TIME_MS = 10000;

interface PostRequest {
  title: string;
  body: string;
  userId: number;
}

interface PostResponse {
  id: number;
  title: string;
  body: string;
  userId: number;
}

const DEFAULT_POST_BODY: PostRequest = {
  title: 'pokemon-test',
  body: 'playwright challenge',
  userId: 1,
};

test.describe('Posts API Tests', () => {
  test('should create a post successfully', async ({ request }) => {
    // secretHash fixture already logs sha256 before test

    const startTime = Date.now();
    const response = await request.post(JSONPLACEHOLDER_POSTS_URL, {
      data: DEFAULT_POST_BODY,
    });
    const responseTime = Date.now() - startTime;

    // Assert status code
    expect(response.ok()).toBeTruthy();

    // Assert response time
    expect(responseTime).toBeLessThan(MAX_RESPONSE_TIME_MS);

    // Parse and validate response body
    const body: PostResponse = await response.json();

    // Assert id exists
    expect(body.id).toBeDefined();
    expect(typeof body.id).toBe('number');
    expect(body.id).toBeGreaterThan(0);

    // Assert fields match request body
    expect(body.title).toBe(DEFAULT_POST_BODY.title);
    expect(body.body).toBe(DEFAULT_POST_BODY.body);
    expect(body.userId).toBe(DEFAULT_POST_BODY.userId);

    // Log end timestamp
    console.log(`[test-end] ${new Date().toISOString()}`);
  });
});
