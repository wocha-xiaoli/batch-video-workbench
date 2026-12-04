#!/usr/bin/env node
/**
 * 发布前去敏检查：扫描包内会被 npm 打包的文件，发现疑似密钥 / 内网地址 / 个人绝对路径就失败。
 * 用法：node tools/check-secrets.mjs [--warn]
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const WARN_ONLY = process.argv.includes('--warn');
const SKIP_DIRS = new Set(['node_modules', '.git', 'data', 'diff', 'exports']);
const TEXT_EXT = new Set([
  '.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.json', '.py', '.md', '.yml', '.yaml',
  '.css', '.html', '.svg', '.txt', '.sh', '.toml',
]);

const RULES = [
  { name: 'OpenAI 风格密钥', re: /\bsk-[A-Za-z0-9_-]{16,}/g },
  { name: 'AWS Access Key', re: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: '私钥文件内容', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
  { name: '内网域名 (.int)', re: /https?:\/\/[^\s"'`]*\.int\b/g },
  { name: '本机内网地址', re: /\b(?:10\.\d{1,3}|192\.168)\.\d{1,3}\.\d{1,3}\b/g },
  { name: '个人绝对路径', re: /\/Users\/[A-Za-z0-9._-]+\//g },
  { name: '疑似硬编码密钥赋值', re: /(?:api[_-]?key|secret|access[_-]?token)\s*[:=]\s*["'`][A-Za-z0-9._-]{20,}["'`]/gi },
];

const findings = [];
function walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (entry.startsWith('.') && entry !== '.env.example') continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(entry)) continue;
      walk(full);
      continue;
    }
    if (st.size > 2 * 1024 * 1024) continue;
    if (!TEXT_EXT.has(extname(entry))) continue;
    const text = readFileSync(full, 'utf8');
    for (const rule of RULES) {
      rule.re.lastIndex = 0;
      let m;
      while ((m = rule.re.exec(text))) {
        const line = text.slice(0, m.index).split('\n').length;
        const hit = m[0].replace(/(sk-|token["'`:= ]+)[A-Za-z0-9_-]{8,}/i, (s) => `${s.slice(0, 6)}…`);
        findings.push({ file: relative(ROOT, full), line, rule: rule.name, hit });
      }
    }
  }
}
walk(ROOT);

if (!findings.length) {
  console.log('✓ 去敏检查通过：未发现密钥、内网地址或个人绝对路径。');
  process.exit(0);
}

console.error(`✗ 发现 ${findings.length} 处可疑内容：\n`);
for (const f of findings) console.error(`  ${f.file}:${f.line}  [${f.rule}]  ${f.hit}`);
console.error('\n请改成占位符或从代码里移除后再发布；确认为误报可用 --warn 只警告。');
process.exit(WARN_ONLY ? 0 : 1);
