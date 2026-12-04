#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"

bucket="ishikeri-in-an-apocalypse"
build="$(node --input-type=module <<'NODE'
import { createHash } from 'node:crypto';
import { createReadStream, readFileSync, statSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
const config = JSON.parse(html.match(/^const GODOT_CONFIG = (.+);\r?$/m)?.[1] ?? 'null');
if (!config?.fileSizes) throw new Error('Missing Godot export configuration in index.html');

const hash = createHash('sha256');
for (const file of ['index.wasm', 'index.pck']) {
  const size = statSync(file).size;
  if (size !== config.fileSizes[file] || size < 4) {
    throw new Error(`${file} does not match the Godot export in index.html`);
  }
  hash.update(`${file}:${size}\n`);
  for await (const chunk of createReadStream(file)) hash.update(chunk);
}
console.log(hash.digest('hex'));
NODE
)"

if [[ "${1:-}" == "--check" ]]; then
  printf '%s\n' "$build"
  exit 0
fi

npx --yes wrangler r2 object put "$bucket/builds/$build/index.wasm" \
  --file=index.wasm --content-type=application/wasm --remote
npx --yes wrangler r2 object put "$bucket/builds/$build/index.pck" \
  --file=index.pck --content-type=application/octet-stream --remote
npx --yes wrangler deploy --var "GAME_BUILD:$build"
