// Generate a local, offline preview of the built site.
// This is separate from the production website, which uses root-relative URLs.
import { cpSync, readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
const root = 'preview';
rmSync(root, { recursive: true, force: true });
cpSync('dist', root, { recursive: true });
function visit(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) visit(file);
    else if (entry.name.endsWith('.html')) {
      const prefix = relative(dirname(file), root).replaceAll('\\', '/') || '.';
      let html = readFileSync(file, 'utf8').replace(/(href|src|data-image)="\/(?!\/)([^"]*)"/g, (_, attr, path) => {
        const [route, hash] = path.split('#');
        const target = !route || route.endsWith('/') ? route + 'index.html' : route;
        return `${attr}="${prefix}/${target}${hash ? '#' + hash : ''}"`;
      });
      // Astro may extract larger scripts. Inline the built, self-contained entries for file URLs.
      html = html.replace(/<script type="module" src="([^"]+)"><\/script>/g, (_, src) => {
        const entry=join(dirname(file),src);
        // Safari blocks relative module requests on file://. Bundle the lazy planet module as a data URL.
        const code=readFileSync(entry,'utf8').replace(/import\("\.\/((?:voyage|japan)\.[\w-]+\.js)"\)/g, (_,fileName)=>{
          const module=readFileSync(join(dirname(entry),fileName)).toString('base64');
          return 'import("data:text/javascript;base64,'+module+'")';
        });
        return '<script type="module">'+code+'</script>';
      });
      // Offline browser execution without module fetches. The scripts are inline.
      html = html.replace(/<script type="module">(.*?)<\/script>/gs, (_, script) => '<script>document.addEventListener("DOMContentLoaded",()=>{' + script + '\n});</script>' );
      writeFileSync(file, html);
    }
  }
}
visit(root);
console.log('Open preview/index.html in your browser.');
