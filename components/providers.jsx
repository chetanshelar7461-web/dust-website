'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { createContext, useContext, useState, useEffect } from 'react';

/* ---------------- i18n ---------------- */
const DICT = {
  en: {
    nav_products: 'Products', nav_story: 'Story', nav_distributor: 'Distributor', nav_investors: 'Investors', nav_shop: 'Shop',
    hero_badge: 'Powder becomes real fruit drink in seconds',
    hero_tag1: 'Choice of', hero_tag2: 'Motherland',
    hero_sub: 'Real Fruit. Real Nutrition. No Preservatives.',
    hero_desc: 'DUST™ is a new Indian ritual — cold-processed fruit powder that turns into a full-flavour fruit drink the moment it meets water.',
    cta_shop: 'Shop Now', cta_dist: 'Become Distributor', cta_explore: 'Explore Products',
    happy: 'happy sippers across India',
    why_badge: 'Why DUST™', why_title_1: 'A better way to sip', why_title_2: 'nutrition', why_desc: 'Every sachet is engineered around real fruit — no shortcuts, no filler, no fake anything.',
    cat_badge: 'Our Categories', cat_title: 'A DUST™ for every ritual.', view_all: 'View all products',
    bs_badge: 'Best Sellers', bs_title: 'Loved across India.', shop_all: 'Shop all',
    how_badge: 'How it works', how_title_1: 'Three seconds to', how_title_2: 'bliss',
    story_badge: 'Why Motherland', story_title_1: 'A brand born in', story_title_2: 'Indian soil',
    comp_badge: 'Head to Head', comp_title: 'DUST™ vs. Traditional Drinks',
    test_badge: 'Testimonials', test_title: 'India’s new favourite sip.',
    dist_badge: 'For Businesses', dist_title: 'Become a DUST™ Distributor.', dist_desc: 'High margins, category-defining brand, zero listing fees. Join the fastest-growing clean-label beverage movement in India.',
    dist_form_title: 'Apply Online', dist_form_sub: 'We’ll call you within 24 hours.',
    inv_badge: 'Investor Relations', inv_title: 'Investing in India’s next iconic F&B brand.', inv_desc: 'DUST™ is building a category-defining beverage business at the intersection of clean-label, functional, and made-in-India.',
    news_title: 'Sip the news first.', news_desc: 'Early launches, farmer stories, recipe drops. Zero spam.',
    buy_now: 'Buy Now',
  },
  hi: {
    nav_products: 'उत्पाद', nav_story: 'कहानी', nav_distributor: 'डिस्ट्रीब्यूटर', nav_investors: 'निवेशक', nav_shop: 'खरीदें',
    hero_badge: 'पाउडर सेकंडों में असली फ्रूट ड्रिंक बन जाता है',
    hero_tag1: 'मातृभूमि की', hero_tag2: 'पसंद',
    hero_sub: 'असली फल। असली पोषण। कोई प्रिजर्वेटिव नहीं।',
    hero_desc: 'DUST™ एक नया भारतीय अनुष्ठान है — ठंडे से संसाधित फल पाउडर, जो पानी से मिलते ही स्वादिष्ट फल पेय बन जाता है।',
    cta_shop: 'अभी खरीदें', cta_dist: 'डिस्ट्रीब्यूटर बनें', cta_explore: 'उत्पाद देखें',
    happy: 'संतुष्ट ग्राहक भारत भर में',
    why_badge: 'DUST™ क्यों', why_title_1: 'स्वास्थ्य का बेहतर', why_title_2: 'तरीका', why_desc: 'हर सैशे असली फल के चारों ओर बनाया गया है।',
    cat_badge: 'हमारी श्रेणियां', cat_title: 'हर पल के लिए DUST™।', view_all: 'सभी उत्पाद देखें',
    bs_badge: 'बेस्ट सेलर्स', bs_title: 'भारत में प्यारा जाता है।', shop_all: 'सभी खरीदें',
    how_badge: 'कैसे काम करता है', how_title_1: 'तीन सेकंड में', how_title_2: 'आनंद',
    story_badge: 'मातृभूमि क्यों', story_title_1: 'भारतीय मिट्टी में', story_title_2: 'जन्मा ब्रांड',
    comp_badge: 'आमने-सामने', comp_title: 'DUST™ बनाम पारंपरिक ड्रिंक',
    test_badge: 'ग्राहक समीक्षा', test_title: 'भारत की नई पसंदीदा सिप।',
    dist_badge: 'व्यवसाय के लिए', dist_title: 'DUST™ डिस्ट्रीब्यूटर बनें।', dist_desc: 'उच्च मार्जिन, श्रेणी-परिभाषित ब्रांड।',
    dist_form_title: 'ऑनलाइन आवेदन', dist_form_sub: 'हम 24 घंटे में कॉल करेंगे।',
    inv_badge: 'निवेशक संबंध', inv_title: 'भारत के अगले एफएंडबी ब्रांड में निवेश।', inv_desc: 'DUST™ एक श्रेणी-परिभाषित पेय व्यवसाय बना रहा है।',
    news_title: 'खबरों को पहले चखें।', news_desc: 'नए लॉन्च, किसान कहानियां, रेसिपी।',
    buy_now: 'खरीदें',
  },
  mr: {
    nav_products: 'उत्पादने', nav_story: 'कथा', nav_distributor: 'वितरक', nav_investors: 'गुंतवणूकदार', nav_shop: 'खरेदी',
    hero_badge: 'पावडर क्षणात खरे फर्म्येंटेड फ्रूट ड्रिंक बनतो',
    hero_tag1: 'मातृभूमीची', hero_tag2: 'निवड',
    hero_sub: 'खरे फळ. खरे पोषण. प्रिझर्व्हेटिव्ह्ज नाहीत.',
    hero_desc: 'DUST™ हे एक नवीन भारतीय अनुष्ठान आहे — थंडप्रक्रिया फळ पावडर जो पाण्यात मिसळताच चवदार फ्रूट ड्रिंक बनतो.',
    cta_shop: 'आता खरेदी करा', cta_dist: 'वितरक बना', cta_explore: 'उत्पादने पहा',
    happy: 'भारतभरात आनंदी ग्राहक',
    why_badge: 'DUST™ का?', why_title_1: 'पोषण घेण्याचा उत्तम', why_title_2: 'मार्ग', why_desc: 'प्रत्येक साचेट खर्या फळांभोवती बनवले आहे.',
    cat_badge: 'आमच्या श्रेण्या', cat_title: 'प्रत्येक क्षणासाठी DUST™.', view_all: 'सर्व उत्पादने पहा',
    bs_badge: 'बेस्ट सेलर्स', bs_title: 'भारतात प्रिय.', shop_all: 'सर्व खरेदी करा',
    how_badge: 'कसे चालते', how_title_1: 'तीन सेकंदात', how_title_2: 'आनंद',
    story_badge: 'मातृभूमी का?', story_title_1: 'भारतीय मातीत', story_title_2: 'जन्मलेला ब्रंड',
    comp_badge: 'टक्कर', comp_title: 'DUST™ वि. पारंपरिक ड्रिंक्स',
    test_badge: 'ग्राहक प्रतिक्रिया', test_title: 'भारताची नवीन आवडती सिप.',
    dist_badge: 'व्यवसायासाठी', dist_title: 'DUST™ वितरक बना.', dist_desc: 'उच्च मार्जिन, श्रेणी-परिभाषित ब्रंड.',
    dist_form_title: 'ऑनलाइन अर्ज', dist_form_sub: 'आम्ही 24 तासांत कॉल करू.',
    inv_badge: 'गुंतवणूकदार संबंध', inv_title: 'भारताच्या पुढील F&B ब्रंडमध्ये गुंतवणूक.', inv_desc: 'DUST™ एक श्रेणी-परिभाषित पेय व्यवसाय बांधत आहे.',
    news_title: 'बातम्या प्रथम चाखा.', news_desc: 'नवीन लॉन्च, शेतकरी कथा, रेसिपी.',
    buy_now: 'खरेदी',
  }
};

const LanguageContext = createContext({ lang: 'en', setLang: () => {}, t: (k) => k });

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState('en');
  useEffect(() => {
    const stored = typeof window !== 'undefined' ? localStorage.getItem('dust_lang') : null;
    if (stored && DICT[stored]) setLangState(stored);
  }, []);
  const setLang = (l) => { setLangState(l); if (typeof window !== 'undefined') localStorage.setItem('dust_lang', l); };
  const t = (k) => (DICT[lang] && DICT[lang][k]) || DICT.en[k] || k;
  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>;
}
export const useLang = () => useContext(LanguageContext);

/* ---------------- Root Providers ---------------- */
export function Providers({ children }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <LanguageProvider>{children}</LanguageProvider>
    </NextThemesProvider>
  );
}
