#!/usr/bin/env node
// Build 640px travel thumbnails for the album grid.
//
// The grid used to load every full-size photo (2400px, ~600 KB) just to paint a
// ~220px card, so opening a large album meant hundreds of megabytes. Thumbnails
// live in static/img/travel-thumbs/<city>/<file>.jpg and are derived from the
// published web copies in static/img/travel/, so they never expose anything the
// site does not already serve. Protected portraits are derived from their
// blurred preview, which is what static/img/travel/ already holds for them.
//
// Usage:
//   node liquid-preview/scripts/build-travel-thumbnails.mjs            # build missing/stale
//   node liquid-preview/scripts/build-travel-thumbnails.mjs --check    # report coverage only
//   node liquid-preview/scripts/build-travel-thumbnails.mjs --force    # rebuild everything
import {spawnSync} from 'node:child_process';
import {mkdir, readFile, stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(scriptDir, '..');
const dataFile = path.join(siteRoot, 'data', 'travel.yaml');
const sourcePrefix = '/img/travel/';
const thumbPrefix = '/img/travel-thumbs/';
export const thumbEdge = 640;
export const thumbQuality = 80;

const thumbPathFor = src => src.startsWith(sourcePrefix)
  ? thumbPrefix + src.slice(sourcePrefix.length)
  : null;

const imageScript = String.raw`
from PIL import Image, ImageOps
import sys
with Image.open(sys.argv[1]) as original:
    image = ImageOps.exif_transpose(original).convert('RGB')
    image.thumbnail((int(sys.argv[3]), int(sys.argv[3])), Image.Resampling.LANCZOS)
    # A fresh image object drops EXIF, GPS, XMP, embedded comments and thumbnails.
    clean = Image.new('RGB', image.size)
    clean.paste(image)
    clean.save(sys.argv[2], format='JPEG', quality=int(sys.argv[4]), optimize=True, progressive=True)
`;

export async function referencedSources() {
  const yaml = await readFile(dataFile, 'utf8');
  const found = [...yaml.matchAll(/^\s*(?:-\s+)?src:\s*(\/img\/travel\/\S+)\s*$/gmu)].map(match => match[1]);
  return [...new Set(found)].sort();
}

const mtime = async file => (await stat(file)).mtimeMs;

async function buildOne(src, {force}) {
  const relative = thumbPathFor(src);
  if (!relative) return {src, status: 'skipped', reason: 'not a travel photo'};
  const source = path.join(siteRoot, 'static', src);
  const target = path.join(siteRoot, 'static', relative);
  let sourceStat;
  try {
    sourceStat = await stat(source);
  } catch {
    return {src, status: 'missing', reason: 'source file not found'};
  }
  if (!force) {
    try {
      if ((await mtime(target)) >= sourceStat.mtimeMs) return {src, status: 'fresh'};
    } catch {
      // No thumbnail yet; fall through and build it.
    }
  }
  await mkdir(path.dirname(target), {recursive: true});
  const result = spawnSync('python3', ['-c', imageScript, source, target, String(thumbEdge), String(thumbQuality)], {encoding: 'utf8'});
  if (result.status !== 0) throw new Error(`Thumbnail failed for ${src}; install Pillow for python3. ${result.stderr}`);
  return {src, status: 'built', bytes: (await stat(target)).size, sourceBytes: sourceStat.size};
}

export async function main(argv = process.argv.slice(2)) {
  const check = argv.includes('--check');
  const force = argv.includes('--force');
  const sources = await referencedSources();
  const results = [];
  for (const src of sources) {
    if (check) {
      const target = path.join(siteRoot, 'static', thumbPathFor(src) ?? src);
      let bytes = null;
      try {
        bytes = (await stat(target)).size;
      } catch {
        // Reported as missing below.
      }
      results.push({src, status: bytes === null ? 'missing' : 'present', bytes});
      continue;
    }
    results.push(await buildOne(src, {force}));
  }

  const count = status => results.filter(result => result.status === status).length;
  const missing = results.filter(result => result.status === 'missing' || result.status === 'skipped');
  const summary = {
    referenced: sources.length,
    built: count('built'),
    fresh: count('fresh'),
    missing: count('missing'),
    skipped: count('skipped'),
  };
  if (check) {
    summary.present = count('present');
    summary.totalBytes = results.reduce((sum, result) => sum + (result.bytes ?? 0), 0);
  } else {
    summary.builtBytes = results.reduce((sum, result) => sum + (result.bytes ?? 0), 0);
    summary.sourceBytes = results.reduce((sum, result) => sum + (result.sourceBytes ?? 0), 0);
  }
  console.log(JSON.stringify(summary));
  if (missing.length) {
    for (const result of missing.slice(0, 20)) console.error(`  ${result.status}: ${result.src}${result.reason ? ` (${result.reason})` : ''}`);
    throw new Error(`${missing.length} travel photo(s) have no usable thumbnail.`);
  }
  return summary;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    console.error(error.message);
    process.exit(1);
  });
}
