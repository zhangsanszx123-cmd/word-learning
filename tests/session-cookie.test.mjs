import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sessionCookieSecure } from '../lib/session-cookie.ts';

test('cookie transport follows the configured public origin', () => {
  assert.equal(sessionCookieSecure('https://example.test', true), true);
  assert.equal(sessionCookieSecure('http://example.test:8084', true), false);
  assert.equal(sessionCookieSecure('http://localhost:3000', false), false);
  assert.equal(sessionCookieSecure('', true), true);
  assert.equal(sessionCookieSecure('', false), false);
  assert.throws(() => sessionCookieSecure('invalid origin', true));
});
