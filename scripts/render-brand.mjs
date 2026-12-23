// Draws the splash image and the app icons from src/features/opening/mark.ts, so they always match
// the opening animation. Run after changing the mark (needs Node 24+ and Google Chrome):
//   node scripts/render-brand.mjs
// Icons and the splash image are native, so they reach phones with the next APK, not `eas update`.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const root = path.resolve(import.meta.dirname, '..');

// The app's imports leave out ".ts"; Node wants it.
registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\..*\/[^.]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
const { MARK_DROPS, MARK_SIZE } = await import(
  pathToFileURL(path.join(root, 'src/features/opening/mark.ts')).href
);
const { lightColors } = await import(pathToFileURL(path.join(root, 'src/theme/tokens.ts')).href);

const mark = (color) =>
  MARK_DROPS.map(
    (drop) =>
      `<path d="${drop.path}" fill="${color ?? drop.color}" ` +
      `transform="rotate(${drop.angle} ${MARK_SIZE / 2} ${MARK_SIZE / 2})"/>`,
  ).join('');

/** The mark's square scaled to `share` of the picture and centred on it. */
const centred = (share, color) => {
  const inset = (MARK_SIZE * (1 - share)) / 2;
  return `<g transform="translate(${inset} ${inset}) scale(${share})">${mark(color)}</g>`;
};

const background =
  `<defs><radialGradient id="glow" cx="0.5" cy="0.42" r="0.75">` +
  `<stop offset="0" stop-color="${lightColors.surface}"/>` +
  `<stop offset="1" stop-color="${lightColors.surfaceTint}"/></radialGradient></defs>` +
  `<rect width="${MARK_SIZE}" height="${MARK_SIZE}" fill="url(#glow)"/>`;

// Android crops adaptive icons to a circle or squircle: the mark stays inside the safe middle.
const ADAPTIVE = 0.66;
const pictures = [
  ['assets/images/splash-icon.png', 512, centred(1)],
  ['assets/images/icon.png', 1024, background + centred(0.88)],
  ['assets/images/android-icon-background.png', 1024, background],
  ['assets/images/android-icon-foreground.png', 1024, centred(ADAPTIVE)],
  ['assets/images/android-icon-monochrome.png', 1024, centred(ADAPTIVE, 'white')],
];

const work = mkdtempSync(path.join(tmpdir(), 'brand-'));
for (const [file, size, body] of pictures) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" ` +
    `viewBox="0 0 ${MARK_SIZE} ${MARK_SIZE}" style="display:block">${body}</svg>`;
  const page = path.join(work, 'page.html');
  writeFileSync(page, `<body style="margin:0;background:transparent">${svg}</body>`);
  execFileSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--default-background-color=00000000',
      `--user-data-dir=${path.join(work, 'profile')}`,
      `--window-size=${size},${size}`,
      `--screenshot=${path.join(root, file)}`,
      pathToFileURL(page).href,
    ],
    { stdio: 'ignore' },
  );
  process.stdout.write(`${file}\n`);
}
try {
  rmSync(work, { recursive: true, force: true });
} catch {
  // Chrome may still hold its profile folder for a moment; the system clears temp files later.
}
