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

// What people search for in each field; a section added later falls back to its own name.
const SECTION_TITLES = {
  medical: 'تصوير فيديوهات للدكاترة والعيادات',
  cafes: 'تصوير ريلز وإعلانات كافيهات',
  restaurants: 'فيديوهات وتصميمات إعلانات مطاعم',
  education: 'تصوير فيديوهات للمدرسين',
  'cat-1794418776299': 'تصوير ومونتاج محاضرات',
  platforms: 'فيديوهات وإعلانات منصات تعليمية',
  shops: 'إعلانات فيديو للمحلات والبراندات',
  relationships: 'فيديوهات توعية عن العلاقات والزواج',
  'core-reels': 'فيديوهات كور ميديا عن التصوير والمونتاج',
};

const itemsIn = (cms, category) => (cms.site?.galleryItems || [])
  .filter((item) => item && item.visible !== false && item.file && (item.category || 'other') === category.id);

export function sitePages(cms) {
  const categories = (cms.site?.sectors?.egyptCategories || [])
    .filter((category) => category?.id && category.visible !== false && itemsIn(cms, category).length);
  return [
    { path: '/about', name: 'من نحن', title: 'من نحن | كور ميديا Core Media', description: cms.site?.about?.text },
    { path: '/contact', name: 'تواصل معنا', title: 'تواصل معنا: 01043957385 | كور ميديا Core Media', description: 'كلم كور ميديا على واتساب أو تليفون 01043957385 واطلب عرض سعر لتصوير الفيديوهات والمونتاج والتصميم والإعلانات. مكتبنا في بركة السبع، المنوفية. السبت للخميس، 10 صباحًا لـ 8 مساءً.' },
    ...categories.map((category) => ({
      path: `/works/${slugFor(category)}`,
      category,
      name: category.label,
      title: `${SECTION_TITLES[category.id] || category.label} | كور ميديا Core Media`,
      description: category.description ||
        `شوف فيديوهات وتصميمات نفذتها Core Media في مجال ${category.label}: فكرة وسكريبت وتصوير ومونتاج.`,
    })),
  ];
}
