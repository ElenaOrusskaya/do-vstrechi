import { defineConfig } from 'vite';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { URL } from 'node:url';

const portableBuild = {
  name: 'portable-html',
  apply: 'build',
  async closeBundle() {
    const file = resolve('dist/index.html');
    let html = await readFile(file, 'utf8');
    const script = html.match(/<script type="module"[^>]*src="(.+?)"><\/script>/);
    const style = html.match(/<link rel="stylesheet"[^>]*href="(.+?)">/);
    if (!script || !style) throw new Error('Expected a bundled script and stylesheet');

    const asset = (path) => readFile(resolve('dist', path), 'utf8');
    const [javascript, css] = await Promise.all([asset(script[1]), asset(style[1])]);
    html = html.replace(
      script[0],
      () => `<script type="module">${javascript.replace(/<\/script/gi, '<\\/script')}</script>`,
    );
    html = html.replace(style[0], () => `<style>${css}</style>`);

    const sharePage = 'anniversary.html';
    const shareHtml = html.replace(
      /(<meta\s+property="og:url"\s+content=")([^"]+)(")/,
      (_, prefix, url, suffix) => `${prefix}${new URL(sharePage, url).href}${suffix}`,
    );
    if (shareHtml === html) throw new Error('Expected a distinct Open Graph URL for sharing');
    await Promise.all([
      writeFile(file, html),
      writeFile(resolve('dist', sharePage), shareHtml),
    ]);
  },
};

export default defineConfig({
  base: './',
  build: { modulePreload: false },
  plugins: [portableBuild],
});
