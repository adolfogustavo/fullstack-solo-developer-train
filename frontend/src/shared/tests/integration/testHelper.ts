import http from 'http';
import { HttpClient } from '../../infrastructure/http/HttpClient';
import { ApiRoutes } from '@app/common/src/api/routes';

const testOTP = '123456';
const httpClient = new HttpClient();

function getBaseUrl(): string {
  return process.env.TEST_BACKEND_URL || 'http://localhost:4001';
}

export async function registerUser(email: string, name: string): Promise<void> {
  await httpClient.post(ApiRoutes.Users.Register, { email, name });
}

export async function requestOTP(email: string): Promise<void> {
  await httpClient.post(ApiRoutes.Auth.Login, { email });
}

export function getTestOTP(): string {
  return testOTP;
}

function postWithCookies(url: string, body: unknown): Promise<{ statusCode: number; body: string; cookies: string[] }> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const data = JSON.stringify(body);
    const req = http.request(
      {
        hostname: parsed.hostname,
        port: parsed.port,
        path: parsed.pathname,
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) },
      },
      (res) => {
        let responseBody = '';
        res.on('data', (chunk) => (responseBody += chunk));
        res.on('end', () => {
          const cookies = (res.headers['set-cookie'] as string[]) ?? [];
          resolve({ statusCode: res.statusCode ?? 0, body: responseBody, cookies });
        });
      }
    );
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

export async function authenticateUser(
  email: string,
  name: string
): Promise<{ accessToken: string; refreshCookie: string }> {
  await registerUser(email, name);
  await requestOTP(email);

  const baseUrl = getBaseUrl();
  const result = await postWithCookies(`${baseUrl}${ApiRoutes.Auth.Verify}`, { email, code: testOTP });

  if (result.statusCode !== 200) {
    throw new Error('Authentication failed');
  }

  const body = JSON.parse(result.body);
  const refreshCookie = result.cookies.find((c) => c.startsWith('refreshToken='))?.split(';')[0] ?? '';

  return { accessToken: body.accessToken, refreshCookie };
}
