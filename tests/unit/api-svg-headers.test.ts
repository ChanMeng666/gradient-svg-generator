/**
 * /api/svg response header tests.
 *
 * The embedded banner URLs in other people's READMEs are a public API surface,
 * and the headers are the half of that contract the parity snapshots don't see.
 *
 * The load-bearing assertion is `s-maxage`: Vercel's caching documentation
 * requires it for a function response to be held in the CDN. The endpoint was
 * shipping `max-age` + `immutable` only, which meant edge caching worked by
 * undocumented behaviour rather than by the header asking for it.
 */
import { describe, expect, test } from 'vitest';
import type { NextApiRequest, NextApiResponse } from 'next';
import handler from '@/pages/api/svg';

type Captured = {
  headers: Record<string, string>;
  status: number;
  body: unknown;
};

function invoke(query: Record<string, unknown>): Captured {
  const captured: Captured = { headers: {}, status: 200, body: undefined };

  const res = {
    setHeader(name: string, value: string) {
      captured.headers[name] = value;
      return res;
    },
    status(code: number) {
      captured.status = code;
      return res;
    },
    send(body: unknown) {
      captured.body = body;
      return res;
    },
    json(body: unknown) {
      captured.body = body;
      return res;
    },
  };

  handler({ query } as unknown as NextApiRequest, res as unknown as NextApiResponse);
  return captured;
}

describe('/api/svg cache headers', () => {
  test('asks shared caches to store the response via s-maxage', () => {
    const { headers } = invoke({ text: 'Hello' });
    expect(headers['Cache-Control']).toMatch(/\bs-maxage=\d+/);
  });

  test('still carries the browser-facing directives', () => {
    const { headers } = invoke({ text: 'Hello' });
    expect(headers['Cache-Control']).toMatch(/\bpublic\b/);
    expect(headers['Cache-Control']).toMatch(/\bmax-age=\d+/);
  });

  test('sets CDN-Cache-Control so the platform does not rewrite the browser copy', () => {
    const { headers } = invoke({ text: 'Hello' });
    expect(headers['CDN-Cache-Control']).toMatch(/\bs-maxage=\d+/);
  });

  test('serves SVG content type', () => {
    const { headers } = invoke({ text: 'Hello' });
    expect(headers['Content-Type']).toBe('image/svg+xml');
  });

  test('applies the same headers to the no-text default banner', () => {
    const { headers, status } = invoke({});
    expect(status).toBe(200);
    expect(headers['Cache-Control']).toMatch(/\bs-maxage=\d+/);
  });

  test('does not cache a rejected query', () => {
    const { headers, status } = invoke({ height: 'abc' });
    expect(status).toBe(400);
    expect(headers['Cache-Control']).toBeUndefined();
  });
});
