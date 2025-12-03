
// helpers.js

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function classifyItem(item) {
  const url = item.url || '';
  if (url.includes('pubs.ext.vt.edu')) return 'publication';
  if (url.includes('/videos/')) return 'video';
  return 'news';
}

function renderCard(item) {
  const href = item.url; // use original paste-in URL for the link
  const title = escapeHtml(item.title || '');
  const desc = escapeHtml(item.description || '');
  const img = item.image;

  return `
    <!-- card -->
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom:24px;">
      ${img ? `
      <tr>
        <td style="padding-bottom:8px;">
          <a href="${href}">
            <img src="${img}" alt="${title}" width="600" style="max-width:100%; display:block; border:0;">
          </a>
        </td>
      </tr>` : ''}
      <tr>
        <td style="font-family: Arial, sans-serif; font-size:20px; font-weight:bold; padding-bottom:4px;">
          <a href="${href}" style="color:#861F41; text-decoration:none;">${title}</a>
        </td>
      </tr>
      <tr>
        <td style="font-family: Arial, sans-serif; font-size:14px; line-height:1.4; color:#333333;">
          ${desc}
        </td>
      </tr>
    </table>
  `;
}

function renderSections(items) {
  const enriched = items.map(item => ({
    ...item,
    kind: classifyItem(item)
  }));

  const featured = enriched[0]; // or however you want to pick featured
  const news = enriched.filter(i => i.kind === 'news');
  const pubs = enriched.filter(i => i.kind === 'publication');
  const videos = enriched.filter(i => i.kind === 'video');

  return {
    featuredHtml: featured ? renderCard(featured) : '',
    newsHtml: news.map(renderCard).join('\n'),
    pubsHtml: pubs.map(renderCard).join('\n'),
    videosHtml: videos.map(renderCard).join('\n')
  };
}

module.exports = {
  escapeHtml,
  classifyItem,
  renderCard,
  renderSections
};
