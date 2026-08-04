/**
 * Runtime constants.
 *
 * CommonJS so existing .js modules can require it without transpile hops.
 * .ts consumers keep working too — TypeScript infers types from the
 * module.exports shape under `allowJs: true`.
 */

const APP_NAME = 'Chromaflow';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://gradient-svg-generator.vercel.app';

// SVG geometry — the width users embedded in /api/svg URLs is load-bearing;
// never change it without a contract-test review.
const SVG_WIDTH = 854;
const DEFAULT_HEIGHT = 120;
const MIN_HEIGHT = 30;
const MAX_HEIGHT = 300;

const DEFAULT_DURATION = '6s';

const DEFAULT_COLORS = Object.freeze(['#FF0080', '#7928CA']);

const SVG_CONTENT_TYPE = 'image/svg+xml';

// Cache headers for /api/svg. `s-maxage` is the directive shared caches read;
// Vercel's documentation requires it for a function response to be CDN-cached,
// so without it the edge cache we rely on is undocumented behaviour we happen
// to get. `max-age` keeps the browser copy, `s-maxage` keeps the edge copy.
const SVG_CACHE_CONTROL = 'public, max-age=31536000, s-maxage=31536000, immutable';

// Read by Vercel's CDN (and any other compliant CDN) in preference to
// Cache-Control, and it stops the platform rewriting what the browser sees.
const SVG_CDN_CACHE_CONTROL = 'public, s-maxage=31536000';

module.exports = {
  APP_NAME,
  APP_URL,
  SVG_WIDTH,
  DEFAULT_HEIGHT,
  MIN_HEIGHT,
  MAX_HEIGHT,
  DEFAULT_DURATION,
  DEFAULT_COLORS,
  SVG_CONTENT_TYPE,
  SVG_CACHE_CONTROL,
  SVG_CDN_CACHE_CONTROL,
};
