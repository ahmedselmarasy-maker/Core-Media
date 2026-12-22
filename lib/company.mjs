// Company facts and the structured data search engines read them from.
export const PHONE = '201043957385';
export const PHONE_DISPLAY = '01043957385';
export const EMAIL = 'core.media.333@gmail.com';
export const PROFILES = [
  'https://www.facebook.com/profile.php?id=61583585150124',
  'https://www.youtube.com/channel/UCKDzLCZKhhWu2YBNsHUjIUQ',
  'https://www.tiktok.com/@core.media18',
];
export const NAMES = ['كور ميديا', 'Core Media Production', 'Core Media & Production'];

export const ADDRESS = {
  ar: 'الدور الثامن، مول الجابري، شارع عبد المنعم رياض، بركة السبع، المنوفية',
  en: '8th floor, Al Gabry Mall, Abdel Moneim Riad St., Birket El Sab, Monufia, Egypt',
};
const HOURS = {
  '@type': 'OpeningHoursSpecification',
  dayOfWeek: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
  opens: '10:00',
  closes: '20:00',
};

export const organization = (origin) => ({
  '@type': 'LocalBusiness',
  '@id': `${origin}/#organization`,
  name: 'Core Media',
  alternateName: NAMES,
  url: `${origin}/`,
  logo: `${origin}/apple-touch-icon.png`,
  image: `${origin}/og-image.jpg`,
  description: 'Core Media (كور ميديا) is a video production and marketing agency in Egypt: reels, editing, scripts, design and paid ads.',
  email: EMAIL,
  telephone: `+${PHONE}`,
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'sales',
    telephone: `+${PHONE}`,
    availableLanguage: ['ar', 'en'],
    hoursAvailable: HOURS,
  },
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'الدور الثامن، مول الجابري، شارع عبد المنعم رياض',
    addressLocality: 'بركة السبع',
    addressRegion: 'المنوفية',
    addressCountry: 'EG',
  },
  openingHoursSpecification: HOURS,
  areaServed: { '@type': 'Country', name: 'Egypt' },
  sameAs: PROFILES,
});
export const website = (origin) => ({
  '@type': 'WebSite',
  '@id': `${origin}/#website`,
  name: 'Core Media',
  alternateName: ['كور ميديا', 'Core Media Egypt'],
  url: `${origin}/`,
  inLanguage: ['ar', 'en'],
  publisher: { '@id': `${origin}/#organization` },
});
export const breadcrumbs = (origin, trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], index) => ({
    '@type': 'ListItem', position: index + 1, name, item: origin + path,
  })),
});
// "<" is escaped so no text can close the script element.
export const jsonLd = (...graph) => `<script type="application/ld+json">${
  JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
export const whatsappLink = (message) => `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;
