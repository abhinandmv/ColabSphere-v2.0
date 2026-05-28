const fs = require('fs');

const files = ['src/pages/Privacy.tsx', 'src/pages/Terms.tsx'];

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');

  // Remove imports
  content = content.replace(/import \{ Card, CardContent \} from "@\/components\/ui\/card";\n/, '');

  // Replace Card components
  content = content.replace(/<Card className="([^"]+)">/g, '<div className="panel $1">');
  content = content.replace(/<Card>/g, '<div className="panel">');
  content = content.replace(/<\/Card>/g, '</div>');

  content = content.replace(/<CardContent className="pt-6([^"]*)">/g, '<div className="p-6$1">');
  content = content.replace(/<CardContent className="pt-4([^"]*)">/g, '<div className="p-6 pt-4$1">');
  content = content.replace(/<CardContent>/g, '<div className="p-6">');
  content = content.replace(/<\/CardContent>/g, '</div>');

  // Replace typography
  content = content.replace(/text-4xl font-display font-bold/g, 'editorial-heading text-5xl');
  content = content.replace(/font-semibold text-sm uppercase tracking-wide/g, 'meta-label');
  content = content.replace(/text-2xl font-semibold/g, 'editorial-heading text-3xl');
  content = content.replace(/font-semibold text-foreground/g, 'editorial-heading text-xl');

  // Badge fixes
  content = content.replace(/<Badge variant="secondary" className="font-mono text-xs">/g, '<span className="meta-label bg-foreground/5 px-2 py-1">');
  content = content.replace(/<\/Badge>/g, '</span>'); // Wait, there are other Badges.
  // Actually, replacing all Badges is better.
  content = content.replace(/<Badge variant="outline" className="([^"]+)">/g, '<span className="meta-label border border-border px-2 py-1 $1">');
  content = content.replace(/<Badge variant="default" className="([^"]+)">/g, '<span className="text-xs font-medium px-2 py-1 $1">');

  fs.writeFileSync(file, content);
}
console.log("Done");
