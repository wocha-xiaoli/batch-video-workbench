/**
 * 把 src/client/index.jsx 打包成 Harness 可加载的 lib/client.js。
 *
 * Harness 的客户端产物是 lazy-CJS 工厂：文件顶层调用
 * `window.__ModuleLoader__.load({ id: <包名>, factory(require) { … } })`，
 * 工厂返回该包导出的模块对象（这里就是 `{ inject, apply }`）。
 * 所以这里用 esbuild 打成 CJS，再把整段代码塞进工厂作用域，把 `require`
 * 交给宿主的模块表（react / react-dom 由平台提供，不进产物）。
 *
 * 用法：node tools/build-client.mjs
 */
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const packageRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const require = createRequire(import.meta.url);

/** 工作台仓库自带的 esbuild（vite 依赖）可直接复用，省一次安装。 */
const FALLBACK_ESBUILD = resolve(
  packageRoot,
  '..',
  'batch-video-workbench',
  'frontend',
  'node_modules',
  'esbuild',
  'lib',
  'main.js',
);

async function loadEsbuild() {
  try {
    return await import('esbuild');
  } catch {
    // 包装目录里没有 node_modules 时退回工作台前端的 esbuild。
  }
  try {
    return await import(pathToFileURL(FALLBACK_ESBUILD).href);
  } catch {
    throw new Error(
      '找不到 esbuild。请先在包目录执行 `npm i -D esbuild`，或设置 ESBUILD_PATH 指向 esbuild 的 lib/main.js。',
    );
  }
}

const pkg = JSON.parse(readFileSync(resolve(packageRoot, 'package.json'), 'utf8'));
const esbuild = await loadEsbuild();

const result = await esbuild.build({
  absWorkingDir: packageRoot,
  entryPoints: [resolve(packageRoot, 'src/client/index.jsx')],
  outfile: resolve(packageRoot, 'lib/client.js'),
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'browser',
  target: ['chrome111', 'safari16.4'],
  jsx: 'automatic',
  // 平台模块表里已有的运行时依赖一律外置，产物只保留自己写的代码。
  external: ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/client'],
  loader: { '.css': 'text' },
  // 图标库 lucide-react 只存在于工作台前端的 node_modules 里，直接进产物（图标会被 tree-shake）。
  nodePaths: [
    resolve(packageRoot, 'node_modules'),
    resolve(packageRoot, '..', 'batch-video-workbench', 'frontend', 'node_modules'),
  ],
  charset: 'utf8',
  legalComments: 'none',
  logLevel: 'warning',
  metafile: true,
});

const [output] = result.outputFiles;
const body = output.text
  .split('\n')
  .map((line) => (line ? `    ${line}` : line))
  .join('\n');

const bundle = `/* ${pkg.name} — browser bundle. Built by tools/build-client.mjs; do not edit. */
window.__ModuleLoader__.load({
  id: ${JSON.stringify(pkg.name)},
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;
${body}
    return module.exports;
  },
});
`;

mkdirSync(dirname(output.path), { recursive: true });
writeFileSync(output.path, bundle, 'utf8');

// 自检：产物必须在工厂里、必须导出 apply，且不得有游离的顶层 require。
if (!bundle.includes('return module.exports;')) throw new Error('bundle: factory return missing');
if (!bundle.includes('apply')) throw new Error('bundle: apply export missing');

const topLevelRequire = bundle
  .split('\n')
  .filter((line) => /^require\(/.test(line));
if (topLevelRequire.length > 0) {
  throw new Error(`bundle: top-level require escaped the factory: ${topLevelRequire.join(' | ')}`);
}

const kb = (bundle.length / 1024).toFixed(1);
console.log(`built ${output.path} (${kb} kB)`);
