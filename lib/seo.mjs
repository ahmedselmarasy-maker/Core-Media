// Page addresses, titles and descriptions shared by the page renderer and the sitemap.
export const slugFor = (category) => {
  const slug = String(category?.enLabel || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return slug || String(category?.id || '');
};
export const originOf = (request) => {
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host;
  return `https://${host}`;
};
export const escapeHtml = (value) => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const itemsIn = (cms, category) => (cms.site?.galleryItems || [])
  .filter((item) => item && item.visible !== false && item.file && (item.category || 'other') === category.id);

export function sitePages(cms) {
  const categories = (cms.site?.sectors?.egyptCategories || [])
    .filter((category) => category?.id && category.visible !== false && itemsIn(cms, category).length);
  return [
    { path: '/about', title: 'من نحن | Core Media', description: cms.site?.about?.text },
    { path: '/contact', title: 'تواصل معنا | Core Media', description: cms.site?.contact?.text },
    ...categories.map((category) => ({
      path: `/works/${slugFor(category)}`,
      title: `${category.label} | أعمال Core Media`,
      description: category.description ||
        `شوف فيديوهات وتصميمات نفذتها Core Media في مجال ${category.label}: فكرة وسكريبت وتصوير ومونتاج.`,
    })),
  ];
}
