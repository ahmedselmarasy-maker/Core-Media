// Stand-alone pages: every service in Arabic and English, and the English home page.
import { SERVICES, SAMPLES } from './services.mjs';
import { escapeHtml as e } from './seo.mjs';
import { ADDRESS, PHONE, PHONE_DISPLAY, EMAIL, organization, website, breadcrumbs, jsonLd, whatsappLink } from './company.mjs';

const TEXT = {
  ar: {
    dir: 'rtl', home: '/', homeName: 'الرئيسية', services: 'خدماتنا', servicesHref: '/#services', work: 'شغلنا', about: 'من نحن', contact: 'تواصل معنا',
    other: 'English', cta: 'اطلب عرض سعر على واتساب', call: 'اتصل بينا', includes: 'بتاخد إيه؟', process: 'الشغل بيمشي إزاي؟', samples: 'من شغلنا',
    samplesNote: 'فيديوهات اتنشرت فعلًا لعملائنا.', designsNote: 'تصميمات عملناها لمطاعم وكافيهات في مصر والسعودية.', faq: 'أسئلة بتتكرر', more: 'خدمات تانية', closing: 'احكيلنا عن نشاطك',
    closingText: 'قولنا مجالك ومحتاج إيه، ونرد عليك باقتراح وعرض سعر.', hours: 'السبت إلى الخميس، من 10 صباحًا لـ 8 مساءً', rights: 'جميع الحقوق محفوظة.',
    message: (name) => `أهلًا كور ميديا، محتاج تفاصيل وسعر خدمة: ${name}`, skip: 'انتقل للمحتوى', play: 'شوف القسم',
    steps: [['مكالمة قصيرة', 'نفهم نشاطك وجمهورك وعايز توصل لإيه.'], ['فكرة وعرض سعر', 'نبعتلك الاقتراح والتكلفة قبل ما نبدأ.'], ['التنفيذ', 'نشتغل على الخطوات المتفق عليها ونوريك النتيجة.'], ['التسليم والنشر', 'تستلم الشغل جاهز بالمقاسات المناسبة للمنصات.']],
  },
  en: {
    dir: 'ltr', home: '/en', homeName: 'Home', services: 'Services', servicesHref: '/en#services', work: 'Our work', about: 'About', contact: 'Contact',
    other: 'العربية', cta: 'Get a quote on WhatsApp', call: 'Call us', includes: 'What you get', process: 'How it works', samples: 'From our work',
    samplesNote: 'Videos published for our clients.', designsNote: 'Designs made for restaurants and cafés in Egypt and Saudi Arabia.', faq: 'Common questions', more: 'Other services', closing: 'Tell us about your business',
    closingText: 'Tell us your field and what you need, and we will reply with a suggestion and a quote.', hours: 'Saturday to Thursday, 10 am to 8 pm (Cairo)', rights: 'All rights reserved.',
    message: (name) => `Hello Core Media, I would like details and a quote for: ${name}`, skip: 'Skip to content', play: 'See the section',
    steps: [['A short call', 'We learn about your business, your audience and your goal.'], ['Idea and quote', 'You get our suggestion and the cost before we start.'], ['Production', 'We carry out the agreed steps and show you the result.'], ['Delivery', 'You receive the work ready to post, sized for each platform.']],
  },
};

const servicePath = (lang, slug) => `${lang === 'en' ? '/en' : ''}/services/${slug}`;
export const staticPaths = () => [
  ...SERVICES.map((service) => ({ ar: servicePath('ar', service.slug), en: servicePath('en', service.slug) })),
  { ar: '/', en: '/en' },
];

function layout({ lang, origin, path, pair, title, description, graph, body, message }) {
  const t = TEXT[lang];
  const otherLang = lang === 'en' ? 'ar' : 'en';
  const serviceLinks = SERVICES.map((service) => `<li><a href="${servicePath(lang, service.slug)}">${e(service[lang].name)}</a></li>`).join('');
  const meta = (name, value) => `<meta property="og:${name}" content="${e(value)}" />`;
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${t.dir}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${e(title)}</title>
<meta name="description" content="${e(description)}" />
<link rel="canonical" href="${e(origin + path)}" />
<link rel="alternate" hreflang="ar" href="${e(origin + pair.ar)}" />
<link rel="alternate" hreflang="en" href="${e(origin + pair.en)}" />
<link rel="alternate" hreflang="x-default" href="${e(origin + pair.ar)}" />
${meta('type', 'website')}
${meta('site_name', 'Core Media')}
${meta('locale', lang === 'en' ? 'en_US' : 'ar_EG')}
${meta('title', title)}
${meta('description', description)}
${meta('url', origin + path)}
${meta('image', `${origin}/og-image.jpg`)}
${meta('image:width', '1200')}
${meta('image:height', '630')}
<meta name="twitter:card" content="summary_large_image" />
<meta name="theme-color" content="#061523" />
<link rel="icon" type="image/png" href="/favicon.png" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" />
<link rel="stylesheet" href="/pages.css" />
${jsonLd(...graph)}
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="top"><div class="wrap">
<a class="logo" href="${t.home}"><img src="/core-logo-light.webp" alt="Core Media" width="118" height="50" /></a>
<nav aria-label="${lang === 'en' ? 'Main' : 'الرئيسية'}">
<a href="${t.home}">${t.homeName}</a><a href="${t.servicesHref}">${t.services}</a>
<a href="${lang === 'en' ? '/en#work' : '/'}">${t.work}</a><a href="${lang === 'en' ? '/en#contact' : '/contact'}">${t.contact}</a>
</nav>
<a class="lang" href="${pair[otherLang]}" lang="${otherLang}" hreflang="${otherLang}">${t.other}</a>
</div></header>
<main id="main">
${body}
<section class="closing" id="contact"><div class="wrap">
<h2>${t.closing}</h2><p>${t.closingText}</p>
<div class="actions"><a class="btn" href="${e(whatsappLink(message))}" target="_blank" rel="noopener">${t.cta}</a>
<a class="btn ghost" href="tel:+${PHONE}">${t.call} <span dir="ltr">${PHONE_DISPLAY}</span></a></div>
<p class="small">${ADDRESS[lang]}</p>
<p class="small">${t.hours} · <a href="mailto:${EMAIL}">${EMAIL}</a></p>
</div></section>
</main>
<footer class="foot"><div class="wrap">
<div><h2>${t.services}</h2><ul>${serviceLinks}</ul></div>
<div><h2>Core Media${lang === 'ar' ? ' | كور ميديا' : ''}</h2><ul>
<li><a href="${t.home}">${t.homeName}</a></li>
<li><a href="/about">${t.about}</a></li>
<li><a href="${lang === 'en' ? '/en#contact' : '/contact'}">${t.contact}</a></li>
<li><a href="https://www.facebook.com/profile.php?id=61583585150124" rel="noopener">Facebook</a></li>
<li><a href="https://www.youtube.com/channel/UCKDzLCZKhhWu2YBNsHUjIUQ" rel="noopener">YouTube</a></li>
<li><a href="https://www.tiktok.com/@core.media18" rel="noopener">TikTok</a></li></ul></div>
<p>© ${new Date().getUTCFullYear()} Core Media. ${t.rights}</p>
</div></footer>
</body>
</html>`;
}

const actions = (lang, name) => {
  const t = TEXT[lang];
  return `<div class="actions"><a class="btn" href="${e(whatsappLink(t.message(name)))}" target="_blank" rel="noopener">${t.cta}</a>
<a class="btn ghost" href="tel:+${PHONE}">${t.call} <span dir="ltr">${PHONE_DISPLAY}</span></a></div>`;
};
const steps = (lang) => `<section><div class="wrap"><h2>${TEXT[lang].process}</h2><ol class="steps">${
  TEXT[lang].steps.map(([title, text]) => `<li><h3>${title}</h3><p>${text}</p></li>`).join('')}</ol></div></section>`;
const samples = (lang, ids) => (ids.length ? `<section class="alt" id="work"><div class="wrap"><h2>${TEXT[lang].samples}</h2><p>${SAMPLES[ids[0]].image ? TEXT[lang].designsNote : TEXT[lang].samplesNote}</p>
<ul class="samples">${ids.map((id) => {
    const sample = SAMPLES[id];
    const image = sample.image ? `src="${sample.image}" class="design" width="270" height="338"` : `src="https://i.ytimg.com/vi/${id}/${sample.cover || 'oardefault'}.jpg" width="270" height="480"`;
    return `<li><a href="/works/${sample.works}"><img ${image} alt="${e(sample[lang])}" loading="lazy" /><span>${e(sample[lang])}</span></a></li>`;
  }).join('')}</ul></div></section>` : '');
const serviceCards = (lang, list) => `<ul class="cards">${list.map((service) =>
  `<li><a href="${servicePath(lang, service.slug)}"><h3>${e(service[lang].name)}</h3><p>${e(service[lang].lead)}</p></a></li>`).join('')}</ul>`;

function servicePage(service, lang, origin) {
  const t = TEXT[lang];
  const c = service[lang];
  const pair = { ar: servicePath('ar', service.slug), en: servicePath('en', service.slug) };
  const others = SERVICES.filter((other) => other !== service);
  const start = SERVICES.indexOf(service);
  const related = [0, 1, 2].map((offset) => others[(start + offset) % others.length]);
  return layout({
    lang, origin, pair, path: pair[lang], title: c.title, description: c.description, message: t.message(c.name),
    graph: [
      organization(origin),
      { '@type': 'Service', name: c.name, serviceType: c.name, description: c.description, url: origin + pair[lang], provider: { '@id': `${origin}/#organization` }, areaServed: { '@type': 'Country', name: 'Egypt' } },
      breadcrumbs(origin, [[t.homeName, t.home], [c.name, pair[lang]]]),
    ],
    body: `<section class="intro"><div class="wrap">
<nav class="crumbs" aria-label="${lang === 'en' ? 'Breadcrumb' : 'مسار الصفحة'}"><a href="${t.home}">${t.homeName}</a> / <a href="${t.servicesHref}">${t.services}</a></nav>
<h1>${e(c.name)}</h1><p class="lead">${e(c.lead)}</p>${actions(lang, c.name)}</div></section>
<section class="alt"><div class="wrap two"><div><h2>${t.includes}</h2><ul class="ticks">${c.includes.map((item) => `<li>${e(item)}</li>`).join('')}</ul></div>
<div>${c.detail.map((text) => `<p>${e(text)}</p>`).join('')}</div></div></section>
${steps(lang)}
${samples(lang, service.samples)}
<section><div class="wrap"><h2>${t.faq}</h2><div class="faq">${c.faq.map(([q, a]) => `<details><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join('')}</div></div></section>
<section class="alt"><div class="wrap"><h2>${t.more}</h2>${serviceCards(lang, related)}</div></section>`,
  });
}

const INDUSTRIES = [
  ['medical', 'Doctors & clinics', 'Reels that answer patients’ questions in simple words.'],
  ['education', 'Teachers', 'Short videos that bring students to a teacher’s lessons.'],
  ['lectures', 'Lectures', 'Full lessons, edited and easy to follow.'],
  ['learning-platforms', 'Learning platforms', 'Ads and explainers in Gulf Arabic.'],
  ['cafes', 'Cafés', 'Offers and atmosphere, filmed on location.'],
  ['shops-brands', 'Shops & brands', 'Optics, perfumes and clothing.'],
];
function englishHome(origin) {
  const t = TEXT.en;
  return layout({
    lang: 'en', origin, pair: { ar: '/', en: '/en' }, path: '/en',
    title: 'Core Media | Video Production & Marketing Agency in Egypt',
    description: 'Core Media (كور ميديا) is a video production and marketing agency in Egypt: reels, editing, scripts, design and paid ads for doctors, teachers, cafés and shops.',
    message: 'Hello Core Media, I would like to ask about your services.',
    graph: [organization(origin), website(origin)],
    body: `<section class="intro"><div class="wrap"><p class="kicker">BEYOND CONTENT</p>
<h1>Video production and marketing in Egypt</h1>
<p class="lead">Core Media turns what you know and what you sell into videos people watch: idea, script, filming, editing, design and ads, all from one team.</p>
${actions('en', 'video production and marketing')}</div></section>
<section class="alt" id="services"><div class="wrap"><h2>${t.services}</h2>${serviceCards('en', SERVICES)}</div></section>
${samples('en', ['CCs-NtUxLlM', 'M-mRz8Fz-C4', 'Jqpt1xj-jv0', 'sfm_y-rSRrI'])}
<section><div class="wrap"><h2>Who we work with</h2><ul class="cards">${INDUSTRIES.map(([slug, name, text]) =>
    `<li><a href="/works/${slug}"><h3>${e(name)}</h3><p>${e(text)}</p></a></li>`).join('')}</ul></div></section>
${steps('en')}`,
  });
}

// Returns the page's HTML, or null when the address is not one of these pages.
export function renderSitePage(path, origin) {
  if (path === '/en') return englishHome(origin);
  const match = path.match(/^(\/en)?\/services\/([a-z-]+)$/);
  const service = match && SERVICES.find((item) => item.slug === match[2]);
  return service ? servicePage(service, match[1] ? 'en' : 'ar', origin) : null;
}
