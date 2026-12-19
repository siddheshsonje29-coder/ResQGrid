import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const assetsDir = path.join(distDir, 'assets');

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(assetsDir, { recursive: true });

// 1. Bundle React + TypeScript application using esbuild
await esbuild.build({
  entryPoints: [path.join(rootDir, 'src', 'main.tsx')],
  bundle: true,
  outfile: path.join(assetsDir, 'app.js'),
  format: 'esm',
  platform: 'browser',
  target: ['es2020'],
  jsx: 'automatic',
  sourcemap: true,
  minify: false,
  tsconfig: path.join(rootDir, 'tsconfig.app.json'),
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  loader: {
    '.png': 'dataurl',
    '.svg': 'dataurl',
    '.gif': 'dataurl',
    '.woff2': 'dataurl',
    '.woff': 'dataurl',
    '.ttf': 'dataurl',
    '.css': 'empty', // CSS is compiled separately below
  },
});

// 2. Compile Tailwind CSS (excluding the two vendor @imports which we prepend verbatim)
const rawIndexCss = fs.readFileSync(path.join(rootDir, 'src', 'index.css'), 'utf8');
const tailwindOnlyCss = rawIndexCss
  .replace("@import '@xyflow/react/dist/style.css';", '')
  .replace("@import 'leaflet/dist/leaflet.css';", '');

const tmpInput = path.join(assetsDir, '_tw_input.css');
const tmpOutput = path.join(assetsDir, '_tw_output.css');
fs.writeFileSync(tmpInput, tailwindOnlyCss, 'utf8');

const tailwindBin = path.join(
  rootDir,
  'node_modules',
  'tailwindcss',
  'lib',
  'cli.js',
);
execFileSync(
  process.execPath,
  [
    tailwindBin,
    '-c',
    path.join(rootDir, 'tailwind.config.js'),
    '-i',
    tmpInput,
    '-o',
    tmpOutput,
    '--minify',
  ],
  { cwd: rootDir, stdio: 'inherit' },
);

const xyflowCss = fs.readFileSync(
  path.join(rootDir, 'node_modules', '@xyflow', 'react', 'dist', 'style.css'),
  'utf8',
);
const leafletCss = fs.readFileSync(
  path.join(rootDir, 'node_modules', 'leaflet', 'dist', 'leaflet.css'),
  'utf8',
);
const compiledTw = fs.readFileSync(tmpOutput, 'utf8');

fs.writeFileSync(
  path.join(assetsDir, 'app.css'),
  `${xyflowCss}\n${leafletCss}\n${compiledTw}`,
  'utf8',
);
fs.rmSync(tmpInput, { force: true });
fs.rmSync(tmpOutput, { force: true });

// 3. Emit dist/index.html wired to the compiled JS and CSS
const htmlTemplate = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const builtHtml = htmlTemplate
  .replace(
    '</head>',
    '    <link rel="stylesheet" href="/assets/app.css" />\n  </head>',
  )
  .replace(
    '<script type="module" src="/src/main.tsx"></script>',
    '<script type="module" src="/assets/app.js"></script>',
  );

fs.writeFileSync(path.join(distDir, 'index.html'), builtHtml, 'utf8');

console.log('[ResQGrid] Frontend bundle built cleanly to dist/');
