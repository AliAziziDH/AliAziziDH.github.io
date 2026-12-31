import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';

const DIST_DIR = path.resolve('dist');
const CONTACT_FILE = path.resolve('src/data/contact.ts');
const PROJECTS_DIR = path.resolve('src/content/projects');
const RELEASE_MODE = process.argv.includes('--release');
const SITE_ORIGIN = (process.env.SITE_URL || 'https://aliazizidh.github.io').replace(/\/$/, '');

const errors = [];
const warnings = [];

function fail(msg) {
  errors.push(msg);
}

function warn(msg) {
  warnings.push(msg);
}

function walkHtml(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkHtml(full));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out.sort();
}

function routeFromHtml(filePath) {
  const rel = path.relative(DIST_DIR, filePath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

if (!fs.existsSync(DIST_DIR)) {
  console.error('ERROR: dist/ directory not found. Run `npm run build` first.');
  process.exit(1);
}

const htmlFiles = walkHtml(DIST_DIR);
if (htmlFiles.length === 0) {
  fail('No HTML files found in dist/.');
}

// 1. Zero-JS bundle check
const astroDir = path.join(DIST_DIR, '_astro');
if (fs.existsSync(astroDir)) {
  const jsFiles = fs.readdirSync(astroDir).filter((f) => f.endsWith('.js') || f.endsWith('.mjs'));
  if (jsFiles.length > 0) {
    fail(`Zero-JS budget violated: found JS bundles in dist/_astro/: ${jsFiles.join(', ')}`);
  }
}

const routeMeta = new Map();
const placeholderRegex = /\b(TODO|TBD|coming soon|under construction|lorem ipsum|placeholder)\b/i;
const MAX_EAGER_IMAGES_BY_ROUTE = {
  '/': 2,
  '/projects/': 2,
  '/telegram-bots/': 1,
};

for (const file of htmlFiles) {
  const route = routeFromHtml(file);
  const raw = fs.readFileSync(file, 'utf8');
  const root = parse(raw);

  // Surface check
  const htmlEl = root.querySelector('html');
  const surface = htmlEl?.getAttribute('data-surface');
  if (route === '/telegram-bots/') {
    if (surface !== 'product') {
      fail(`${route}: expected data-surface="product", got "${surface}"`);
    }
  } else if (surface !== 'hub') {
    fail(`${route}: expected data-surface="hub", got "${surface}"`);
  }

  // Zero inline/external JS scripts (JSON-LD allowed)
  for (const s of root.querySelectorAll('script')) {
    const type = s.getAttribute('type') || '';
    if (type !== 'application/ld+json') {
      fail(`${route}: unexpected <script> tag (type="${type || 'text/javascript'}")`);
    }
  }

  // Required metadata & OG checks
  const title = root.querySelector('title')?.text.trim() || '';
  const description = root.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '';
  const canonical = root.querySelector('link[rel="canonical"]')?.getAttribute('href')?.trim() || '';
  const ogTitle = root.querySelector('meta[property="og:title"]')?.getAttribute('content')?.trim() || '';
  const ogDescription = root.querySelector('meta[property="og:description"]')?.getAttribute('content')?.trim() || '';
  const ogImage = root.querySelector('meta[property="og:image"]')?.getAttribute('content')?.trim() || '';
  const ogUrl = root.querySelector('meta[property="og:url"]')?.getAttribute('content')?.trim() || '';
  const ogSiteName = root.querySelector('meta[property="og:site_name"]')?.getAttribute('content')?.trim() || '';

  for (const [label, val] of [
    ['title', title],
    ['description', description],
    ['canonical', canonical],
    ['og:title', ogTitle],
    ['og:description', ogDescription],
    ['og:image', ogImage],
    ['og:url', ogUrl],
    ['og:site_name', ogSiteName],
  ]) {
    if (!val) fail(`${route}: missing or empty ${label}`);
  }

  if (ogImage && !ogImage.startsWith(`${SITE_ORIGIN}/og/`)) {
    fail(`${route}: og:image must be an absolute URL under ${SITE_ORIGIN}/og/, got "${ogImage}"`);
  } else if (ogImage) {
    const ogRelPath = ogImage.slice(SITE_ORIGIN.length);
    const ogDiskPath = path.join(DIST_DIR, ogRelPath);
    if (!fs.existsSync(ogDiskPath)) {
      fail(`${route}: og:image asset missing in dist: ${ogRelPath}`);
    }
  }

  if (canonical && canonical !== `${SITE_ORIGIN}${route}`) {
    fail(`${route}: canonical mismatch (expected "${SITE_ORIGIN}${route}", got "${canonical}")`);
  }

  routeMeta.set(route, { title, description, ogTitle, ogDescription, ogImage, ogSiteName });

  // Header brand-logo home link invariant across all routes
  const brandLink = root.querySelector('header.site-header a.brand');
  if (!brandLink || brandLink.getAttribute('href') !== '/') {
    fail(`${route}: header missing <a class="brand" href="/"> home link`);
  } else if (!brandLink.querySelector('svg.brand-mark')) {
    fail(`${route}: header <a class="brand"> missing svg.brand-mark logo`);
  }

  // Catch uninterpolated JSX/template braces leaked into aria-label attributes
  for (const el of root.querySelectorAll('[aria-label]')) {
    const label = el.getAttribute('aria-label') || '';
    if (/\{[A-Za-z0-9_$.]+\}/.test(label)) {
      fail(`${route}: uninterpolated template expression in aria-label ("${label}")`);
    }
  }

  // Zero placeholder check on visible text
  const bodyText = root.querySelector('body')?.text || '';
  const phMatch = bodyText.match(placeholderRegex);
  if (phMatch) {
    fail(`${route}: prohibited placeholder text found ("${phMatch[0]}")`);
  }

  // Internal link & asset resolution check
  for (const a of root.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href') || '';
    if (!href || href.startsWith('#') || href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:')) {
      continue;
    }
    const [pathOnly] = href.split('#');
    if (!pathOnly.startsWith('/')) {
      fail(`${route}: relative non-root href "${href}"`);
      continue;
    }
    if (!pathOnly.endsWith('/') && !path.extname(pathOnly)) {
      fail(`${route}: internal route link missing trailing slash ("${href}")`);
    }
    const targetFile = pathOnly === '/'
      ? path.join(DIST_DIR, 'index.html')
      : path.extname(pathOnly)
        ? path.join(DIST_DIR, pathOnly)
        : path.join(DIST_DIR, pathOnly, 'index.html');
    if (!fs.existsSync(targetFile)) {
      fail(`${route}: broken internal link "${href}" (missing ${path.relative(DIST_DIR, targetFile)})`);
    }
  }

  for (const media of root.querySelectorAll('img[src], video[src]')) {
    const src = media.getAttribute('src') || '';
    if (src.startsWith('/')) {
      const diskPath = path.join(DIST_DIR, src);
      if (!fs.existsSync(diskPath)) {
        fail(`${route}: missing media asset in dist: ${src}`);
      }
    }
  }

  const eagerImages = [];
  for (const img of root.querySelectorAll('img')) {
    const src = img.getAttribute('src') || '<missing src>';
    const loading = img.getAttribute('loading');
    const decoding = img.getAttribute('decoding');
    if (loading !== 'eager' && loading !== 'lazy') {
      fail(`${route}: <img> missing valid loading attribute ("eager" or "lazy") for ${src} (got "${loading ?? ''}")`);
    }
    if (decoding !== 'async') {
      fail(`${route}: <img> missing decoding="async" for ${src} (got "${decoding ?? ''}")`);
    }
    if (loading === 'eager') {
      eagerImages.push(src);
    }
  }
  const maxEagerImages = MAX_EAGER_IMAGES_BY_ROUTE[route] ?? 0;
  if (eagerImages.length > maxEagerImages) {
    fail(
      `${route}: eager image cap exceeded (${eagerImages.length} > ${maxEagerImages}): ${eagerImages.join(', ')}`
    );
  }

  for (const linkEl of root.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]')) {
    const href = linkEl.getAttribute('href') || '';
    if (href.startsWith('/')) {
      const diskPath = path.join(DIST_DIR, href);
      if (!fs.existsSync(diskPath)) {
        fail(`${route}: missing icon/manifest asset in dist: ${href}`);
      }
    }
  }

  for (const styleLink of root.querySelectorAll('link[rel="stylesheet"]')) {
    const href = styleLink.getAttribute('href') || '';
    fail(`${route}: unexpected external stylesheet <link rel="stylesheet"> (${href || 'missing href'})`);
  }

  const preloadLinks = root.querySelectorAll('link[rel="preload"]');
  if (preloadLinks.length === 0) {
    fail(`${route}: expected <link rel="preload"> font hints in <head>, found none`);
  }
  for (const preloadEl of preloadLinks) {
    const href = preloadEl.getAttribute('href') || '';
    if (!href.startsWith('/')) {
      fail(`${route}: preload link must use a root-relative href, got "${href}"`);
    } else {
      const diskPath = path.join(DIST_DIR, href);
      if (!fs.existsSync(diskPath)) {
        fail(`${route}: missing preloaded asset in dist: ${href}`);
      }
    }
    if (!preloadEl.hasAttribute('crossorigin')) {
      fail(`${route}: preload link missing crossorigin attribute: ${href}`);
    }
  }
}

// 1b. Verify required webmanifest icons exist in dist
const manifestPath = path.join(DIST_DIR, 'site.webmanifest');
if (!fs.existsSync(manifestPath)) {
  fail('Missing site.webmanifest in dist.');
} else {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  for (const icon of manifest.icons || []) {
    if (icon.src && icon.src.startsWith('/')) {
      if (!fs.existsSync(path.join(DIST_DIR, icon.src))) {
        fail(`site.webmanifest references missing icon in dist: ${icon.src}`);
      }
    }
  }
}

// 2. Visual-first homepage check: every featured item must render an image or video
const hubHtmlPath = path.join(DIST_DIR, 'index.html');
if (fs.existsSync(hubHtmlPath)) {
  const hubRoot = parse(fs.readFileSync(hubHtmlPath, 'utf8'));
  const navTexts = hubRoot.querySelectorAll('header nav a').map((a) => a.text.trim());
  if (navTexts.includes('Research') || navTexts.includes('Writing')) {
    fail(`Hub top nav contains gated V2 item(s): ${navTexts.join(', ')}`);
  }

  const featuredItems = hubRoot.querySelectorAll('[data-featured="true"]');
  if (featuredItems.length < 3) {
    fail(`Expected at least 3 featured showcase items on /, found ${featuredItems.length}`);
  }
  for (const item of featuredItems) {
    const hasVisual = Boolean(item.querySelector('img[src], video[src]'));
    if (!hasVisual) {
      fail('Visual-first rule violated: featured project on / rendered without img or video.');
    }
  }
}

// 3. Strict /telegram-bots/ isolation & GitHub Pages policy-ceiling checks
const hubMeta = routeMeta.get('/');
const prodMeta = routeMeta.get('/telegram-bots/');
if (!hubMeta) fail('Missing root route / in dist.');
if (!prodMeta) fail('Missing /telegram-bots/ route in dist.');

if (hubMeta && prodMeta) {
  for (const field of ['title', 'description', 'ogTitle', 'ogDescription', 'ogImage', 'ogSiteName']) {
    if (hubMeta[field] === prodMeta[field]) {
      fail(`OG/metadata bleed: /telegram-bots/ inherited "${field}" from / ("${prodMeta[field]}")`);
    }
  }
}

const prodHtmlPath = path.join(DIST_DIR, 'telegram-bots', 'index.html');
if (fs.existsSync(prodHtmlPath)) {
  const prodRoot = parse(fs.readFileSync(prodHtmlPath, 'utf8'));

  for (const a of prodRoot.querySelectorAll('header a[href]')) {
    const href = a.getAttribute('href') || '';
    if (
      href.startsWith('/projects') ||
      href.startsWith('/research') ||
      href.startsWith('/about') ||
      href.endsWith('.pdf')
    ) {
      fail(`/telegram-bots/ header leaked Hub navigation link: "${href}"`);
    }
  }

  const founderLink = prodRoot.querySelector('#founder a[href="/"]');
  const founderText = prodRoot.querySelector('#founder')?.text || '';
  if (!founderLink || !founderText.includes('Ali Azizi')) {
    fail('/telegram-bots/ missing required "Built by Ali Azizi" founder block linking to "/"');
  }

  if (prodRoot.querySelectorAll('form').length > 0) {
    fail('/telegram-bots/ contains a <form> element (disallowed on V1 github.io informational proof)');
  }
  const prodBodyText = prodRoot.querySelector('body')?.text || '';
  const commercialTrigger = /\b(checkout|buy now|subscribe now|order now|stripe|zarinpal|payment link|pricing tier)\b/i;
  const triggerMatch = prodBodyText.match(commercialTrigger);
  if (triggerMatch) {
    fail(`/telegram-bots/ contains disallowed transactional trigger on github.io: "${triggerMatch[0]}"`);
  }

  // Accessibility regression checks for .phone-frame and .gallery-frame screenshot links
  for (const frameClass of ['phone-frame', 'gallery-frame']) {
    const frameLinks = prodRoot.querySelectorAll(`a.${frameClass}`);
    if (frameLinks.length === 0) {
      fail(`/telegram-bots/ expected .${frameClass} screenshot anchors, found 0`);
    }
    for (const link of frameLinks) {
      const href = link.getAttribute('href') || '(missing href)';
      const img = link.querySelector('img');
      if (img && link.hasAttribute('aria-label')) {
        fail(`/telegram-bots/ .${frameClass} anchor (${href}) sets aria-label over child <img>, masking its alt text`);
      }
      if (img && !(img.getAttribute('alt') || '').trim()) {
        fail(`/telegram-bots/ .${frameClass} anchor (${href}) contains <img> with empty alt text`);
      }
      if (link.getAttribute('target') === '_blank' && !/new tab/i.test(link.text)) {
        fail(`/telegram-bots/ .${frameClass} target="_blank" anchor (${href}) is missing new-tab notice text`);
      }
    }
  }
}

// 4. Release-readiness check for Ali-gated drop-ins (contact + visual media)
const contactSrc = fs.readFileSync(CONTACT_FILE, 'utf8');
const pendingAli = [];
if (/hubEmail:\s*null/.test(contactSrc)) pendingAli.push('CONTACT.hubEmail (public Hub email)');
if (/productEmail:\s*null/.test(contactSrc)) pendingAli.push('CONTACT.productEmail (/telegram-bots/ email)');
if (/telegramHandle:\s*null/.test(contactSrc)) pendingAli.push('CONTACT.telegramHandle (/telegram-bots/ Telegram @handle)');
if (/TELEGRAM_BOTS_MEDIA:\s*ProductMediaItem\[\]\s*=\s*\[\s*\]/.test(contactSrc)) {
  pendingAli.push('TELEGRAM_BOTS_MEDIA (sanitized bot screenshots + Stitch RTL admin-panel demo)');
}

for (const mdName of fs.readdirSync(PROJECTS_DIR).filter((f) => f.endsWith('.md')).sort()) {
  const mdRaw = fs.readFileSync(path.join(PROJECTS_DIR, mdName), 'utf8');
  if (/pendingAliAsset:\s*true/.test(mdRaw)) {
    pendingAli.push(`src/content/projects/${mdName} (media.pendingAliAsset=true -> needs real Ali visual)`);
  }
}

if (pendingAli.length > 0) {
  if (RELEASE_MODE) {
    for (const item of pendingAli) {
      fail(`Release gate blocked — missing Ali asset/config: ${item}`);
    }
  } else {
    for (const item of pendingAli) {
      warn(`Pending Ali drop-in (blocks --release deploy): ${item}`);
    }
  }
}

console.log(`Verified ${htmlFiles.length} HTML routes under ${DIST_DIR} (origin: ${SITE_ORIGIN})`);
for (const [route, meta] of routeMeta.entries()) {
  console.log(`  [OK] ${route.padEnd(38)} og:image=${meta.ogImage.replace(SITE_ORIGIN, '')}`);
}

if (warnings.length > 0) {
  console.log('\nPending Ali items (non-blocking for local scaffold, blocking for --release):');
  for (const w of warnings) console.log(`  [PENDING] ${w}`);
}

if (errors.length > 0) {
  console.error('\nVerification FAILED:');
  for (const e of errors) console.error(`  [FAIL] ${e}`);
  process.exit(1);
}

console.log('\nAll structural, visual-first, isolation, OG, policy-ceiling, and zero-JS checks PASSED.');
