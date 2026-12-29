import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dataPath = path.join(root, 'data', 'projects.json');
const templatePath = path.join(root, 'templates', 'project.html');
const outDir = path.join(root, 'projects');

const projects = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const template = fs.readFileSync(templatePath, 'utf8');

fs.mkdirSync(outDir, { recursive: true });

function escapeAttr(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function normalizeAssetPath(src = '') {
  const cleaned = String(src).replace(/^\/+/, '');
  return cleaned.startsWith('../') ? cleaned : `../${cleaned}`;
}

function renderInline(node) {
  if (typeof node === 'string') return escapeAttr(node);
  if (node && typeof node === 'object' && node.link) {
    const href = escapeAttr(node.link.url);
    const label = escapeAttr(node.link.label);
    const prefix = node.prefix ? escapeAttr(node.prefix) : '';
    const suffix = node.suffix ? escapeAttr(node.suffix) : '';
    return `${prefix}<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>${suffix}`;
  }
  return '';
}

function renderResumeList(nodes = []) {
  if (!Array.isArray(nodes) || nodes.length === 0) return '';
  const items = nodes.map((node) => {
    if (typeof node === 'string') {
      return `<li>${escapeAttr(node)}</li>`;
    }
    const label = node.label ? renderInline(node.label) : '';
    const children = Array.isArray(node.children) && node.children.length > 0
      ? `\n${renderResumeList(node.children)}`
      : '';
    return `<li>${label}${children}</li>`;
  });
  return `<ul>\n  ${items.join('\n  ')}\n</ul>`;
}

function renderProjectCard(project) {
  const categories = (project.categories || []).join(' ');
  const image = project.thumbnail || project.images?.[0]?.src || '';
  const alt = escapeAttr(project.title);
  const title = escapeAttr(project.title);
  const role = escapeAttr(project.role);
  const slug = escapeAttr(project.slug);

  const badge = categories.includes('gamejam')
    ? '<span class="item-badge">Game Jam</span>'
    : '';

  return `
    <a class="item" href="projects/${slug}.html"
       data-category="${escapeAttr(categories)}">
      <img src="${escapeAttr(image)}" alt="${alt}" loading="lazy">
      <div class="item-overlay">
        <span class="item-title">${title}</span>
        <span class="item-role">${role}</span>
        ${badge}
      </div>
    </a>`;
}

for (const project of projects) {
  const slides = (project.images || [])
    .map((img, idx) => {
      const active = idx === 0 ? ' active' : '';
      const src = normalizeAssetPath(img.src);
      const alt = escapeAttr(img.alt || `${project.title} screenshot ${idx + 1}`);
      return [
        `<div class="carousel-item${active}">`,
        `  <img src="${src}" class="d-block w-100" alt="${alt}" onclick="openImageModal(this.src)">`,
        `</div>`
      ].join('\n');
    })
    .join('\n');

  const meta = project.meta;
  const metaGrid = meta
    ? [
        '<dl class="meta-grid">',
        `  <div><dt>Genre</dt><dd>${escapeAttr(meta.genre)}</dd></div>`,
        `  <div><dt>Engine</dt><dd>${escapeAttr(meta.engine)}</dd></div>`,
        `  <div><dt>Status</dt><dd>${escapeAttr(meta.status)}</dd></div>`,
        '</dl>'
      ].join('\n')
    : '';

  const paragraphs = (project.paragraphs || [])
    .map((p) => `<p class="case-summary">${escapeAttr(p)}</p>`)
    .join('\n');

  const resumeSection = project.resume && project.resume.length > 0
    ? `<h6>WORK RESUME</h6>\n${renderResumeList(project.resume)}`
    : '';

  const actionButtons = (project.links || [])
    .map((btn) => `<a class="button" href="${escapeAttr(btn.url)}" target="_blank" rel="noopener noreferrer">${escapeAttr(btn.label)}</a>`)
    .join('\n          ');

  const metaDescription = escapeAttr(
    (project.paragraphs && project.paragraphs[0]) || `${project.title} — ${project.role}`
  );

  const categories = (project.category || []).join(' ');
  
  const html = template
    .replaceAll('{{title}}', escapeAttr(project.title))
    .replaceAll('{{headingTitle}}', escapeAttr(project.headingTitle || project.title.toUpperCase()))
    .replaceAll('{{metaDescription}}', metaDescription)
    .replaceAll('{{role}}', escapeAttr(project.role))
    .replaceAll('{{carouselSlides}}', slides)
    .replaceAll('{{metaGrid}}', metaGrid)
    .replaceAll('{{paragraphs}}', paragraphs)
    .replaceAll('{{resumeSection}}', resumeSection)
    .replaceAll('{{actionButtons}}', actionButtons)
    .replaceAll('{{category}}', escapeAttr(categories));

  const outFile = path.join(outDir, `${project.slug}.html`);
  fs.writeFileSync(outFile, html, 'utf8');
}

const galleryTemplatePath = path.join(root, 'templates', 'projects.html');
const galleryTemplate = fs.readFileSync(galleryTemplatePath, 'utf8');

const projectCards = projects
  .map(renderProjectCard)
  .join('\n');

const galleryHtml = galleryTemplate
  .replaceAll('{{projectCards}}', projectCards)
  .replaceAll('{{projectCount}}', String(projects.length));

fs.writeFileSync(
  path.join(root, 'projects.html'),
  galleryHtml,
  'utf8'
);

console.log('Generated projects.html');

console.log(`Generated ${projects.length} project pages in ${outDir}`);