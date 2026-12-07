export const CF_BASE =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';

export function higgsImg(filename: string, width = 2048): string {
  const raw = `${CF_BASE}${filename}`;
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(raw)}&w=${width}&q=85`;
}

export interface HeroSlideSpec {
  id: string;
  productId: string;
  plate: string;
  plateThumb: string;
  before: string;
  video: string;
  vy: string;
  vs: number;
  stage: string;
  ink: string;
  muted: string;
  pillColor: string;
  fill: string;
  fillInk: string;
  line: string;
  lineInk: string;
  navInk: string;
  pill: string;
  headline1: string;
  headline2: string;
  body1: string;
  body2: string;
  alt: string;
  priceEgp: number;
}

export const HERO_SLIDES: HeroSlideSpec[] = [
  {
    id: 'night-brew',
    productId: 'night-brew',
    plate: higgsImg('hf_20261207_100911_51b2fc42-b0ba-407a-9eeb-28b15bf816d4.png', 2048),
    plateThumb: higgsImg('hf_20261207_100911_51b2fc42-b0ba-407a-9eeb-28b15bf816d4.png', 1024),
    before: higgsImg('hf_20261207_170409_496bb6ca-6c0d-4197-951a-e70c7912f5d8.png', 1920),
    video: `${CF_BASE}hf_20261207_171126_15e61ce1-6cae-42cf-b9b6-e20890026358.mp4`,
    vy: '0.185%',
    vs: 0.9975,
    stage: '#04070e',
    ink: '#e2e8ef',
    muted: '#c4ccd7',
    pillColor: '#cf9e61',
    fill: '#d0a473',
    fillInk: '#15100a',
    line: '#cf9e61',
    lineInk: '#ffffff',
    navInk: '#ffffff',
    pill: 'تخمير بطيء ١٨ ساعة',
    headline1: 'نايت برو',
    headline2: 'الداكنة',
    body1: 'قهوة باردة مركّزة وسلسة، صُمّمت لساعات الليل المتأخرة.',
    body2: 'حموضة أقل. نكهة أعمق.',
    alt: 'عبوة نوكتورن نايت برو بجوار كوب قهوة مثلجة مع مكعبات ثلج وحبوب بن محمصة',
    priceEgp: 95,
  },
  {
    id: 'cold-cream',
    productId: 'cold-cream',
    plate: higgsImg('hf_20261207_100950_60a756f6-7fc8-4ccd-9cbd-0de684c1e8c1.png', 2048),
    plateThumb: higgsImg('hf_20261207_100950_60a756f6-7fc8-4ccd-9cbd-0de684c1e8c1.png', 1024),
    before: higgsImg('hf_20261207_170412_91af67a7-5b84-4fc2-9424-430922c7bcd8.png', 1920),
    video: `${CF_BASE}hf_20261207_171129_335a7aa6-dc67-4871-bf0c-3f650ed4e3ef.mp4`,
    vy: '0.185%',
    vs: 0.9975,
    stage: '#c3cdd7',
    ink: '#03050e',
    muted: '#3b4352',
    pillColor: '#8a5d28',
    fill: '#cf9e61',
    fillInk: '#15100a',
    line: '#03050e',
    lineInk: '#03050e',
    navInk: '#03050e',
    pill: 'كريمة الفانيليا',
    headline1: 'كولد كريم',
    headline2: 'الناعمة',
    body1: 'كريمة فانيليا حريرية ممزوجة بقهوتنا المخمّرة على البارد.',
    body2: 'ناعمة، حلوة ومنعشة.',
    alt: 'عبوة نوكتورن كولد كريم بجوار كوب قهوة مثلجة بدوامة الكريمة وقرون الفانيليا',
    priceEgp: 105,
  },
  {
    id: 'caramel-dusk',
    productId: 'caramel-dusk',
    plate: higgsImg('hf_20261207_100953_8fcb15c8-0bf8-42f4-9af1-5aa97c9dafa4.png', 2048),
    plateThumb: higgsImg('hf_20261207_100953_8fcb15c8-0bf8-42f4-9af1-5aa97c9dafa4.png', 1024),
    before: higgsImg('hf_20261207_170414_3c6580f1-b6de-4bd3-8850-3a37d28d9068.png', 1920),
    video: `${CF_BASE}hf_20261207_171132_e50ba198-be5e-4477-9661-dfc3e41d5d9d.mp4`,
    vy: '0.37%',
    vs: 0.9975,
    stage: '#0a0500',
    ink: '#f3e9de',
    muted: '#d2c4b4',
    pillColor: '#d9a86c',
    fill: '#d0a473',
    fillInk: '#15100a',
    line: '#cf9e61',
    lineInk: '#ffffff',
    navInk: '#ffffff',
    pill: 'كراميل مملّح',
    headline1: 'كراميل داسك',
    headline2: 'الذهبي',
    body1: 'كراميل ذهبي دافئ ينساب في قهوة داكنة مخملية باردة.',
    body2: 'غنية، سلسة ومتوازنة.',
    alt: 'عبوة نوكتورن كراميل داسك بجوار كوب قهوة مثلجة بالكراميل المملح وحبوب البن',
    priceEgp: 110,
  },
];

export type ProductCategory = 'all' | 'classic' | 'creamy' | 'signature' | 'packs';

export interface PackOption {
  id: 'single' | 'pack4' | 'pack12';
  label: string;
  units: number;
  priceEgp: number;
  compareAtEgp?: number;
}

export interface Product {
  id: string;
  name: string;
  enName: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  shortDesc: string;
  description: string;
  origin: string;
  steepHours: number;
  caffeineMg: number;
  calories: number;
  volumeMl: string;
  notes: string[];
  intensity: number; // 1-5
  sweetness: number; // 1-5
  body: number; // 1-5
  stageBg: string;
  image: string;
  imageFilter?: string;
  visualType: 'plate' | 'pack-trio' | 'pack-case';
  accentText?: string;
  featuredLabel?: string;
  bestseller?: boolean;
  packs: PackOption[];
}

export const PRODUCTS: Product[] = [
  {
    id: 'night-brew',
    name: 'نايت برو الداكنة',
    enName: 'Night Brew',
    category: 'classic',
    categoryLabel: 'كلاسيك وداكن',
    shortDesc: 'كولد برو سوداء نقية مخمّرة ببطء ١٨ ساعة بدون سكر مضاف',
    description:
      'توليفة نوكتورن الأساسية من حبوب البن الإثيوبي والكولومبي المحمّص بدرجة داكنة متوازنة. تُخمّر ببطء في مياه مفلترة باردة لمدة ١٨ ساعة كاملة لاستخلاص أقصى عمق للشوكولاتة الداكنة مع حموضة أقل بنسبة ٦٧٪.',
    origin: 'إثيوبيا ييرغاشيف وكولومبيا',
    steepHours: 18,
    caffeineMg: 195,
    calories: 15,
    volumeMl: '٢٥٠ مل',
    notes: ['شوكولاتة داكنة', 'بندق محمّص', 'لمسة كاكاو'],
    intensity: 5,
    sweetness: 1,
    body: 5,
    stageBg: '#04070e',
    image: HERO_SLIDES[0].plateThumb,
    visualType: 'plate',
    featuredLabel: 'الأكثر طلباً',
    bestseller: true,
    packs: [
      { id: 'single', label: 'عبوة مفردة', units: 1, priceEgp: 95 },
      { id: 'pack4', label: 'باقة ٤ عبوات', units: 4, priceEgp: 360, compareAtEgp: 380 },
      { id: 'pack12', label: 'صندوق ١٢ عبوة', units: 12, priceEgp: 970, compareAtEgp: 1140 },
    ],
  },
  {
    id: 'cold-cream',
    name: 'كولد كريم الناعمة',
    enName: 'Cold Cream',
    category: 'creamy',
    categoryLabel: 'كريمي وحلو',
    shortDesc: 'قهوة كولد برو ممزوجة بكريمة فانيليا مدغشقر الحريرية',
    description:
      'توازن فاخر بين قوام الكولد برو البارد وكريمة الفانيليا الطبيعية المستخلصة من قرون فانيليا مدغشقر. تذوب بنعومة فائقة وتمنحك انتعاشاً مخملياً مثالياً لأجواء القاهرة الدافئة.',
    origin: 'البرازيل سانتوس ومدغشقر',
    steepHours: 18,
    caffeineMg: 165,
    calories: 115,
    volumeMl: '٢٥٠ مل',
    notes: ['فانيليا مدغشقر', 'كريمة مخملية', 'كراميل خفيف'],
    intensity: 3,
    sweetness: 4,
    body: 4,
    stageBg: '#c3cdd7',
    image: HERO_SLIDES[1].plateThumb,
    visualType: 'plate',
    featuredLabel: 'مختارة للصيف',
    bestseller: true,
    packs: [
      { id: 'single', label: 'عبوة مفردة', units: 1, priceEgp: 105 },
      { id: 'pack4', label: 'باقة ٤ عبوات', units: 4, priceEgp: 395, compareAtEgp: 420 },
      { id: 'pack12', label: 'صندوق ١٢ عبوة', units: 12, priceEgp: 1070, compareAtEgp: 1260 },
    ],
  },
  {
    id: 'caramel-dusk',
    name: 'كراميل داسك الذهبي',
    enName: 'Caramel Dusk',
    category: 'creamy',
    categoryLabel: 'كريمي وحلو',
    shortDesc: 'كراميل مملّح بملح البحر ينساب في كولد برو داكنة غنية',
    description:
      'مزيج مسائي دافئ النكهة يجمع بين عمق القهوة الباردة الداكنة والكراميل الذهبي المحضّر على نار هادئة مع رشة دقيقة من ملح البحر لإبراز الحلاوة دون إثقال.',
    origin: 'كولومبيا هويلا',
    steepHours: 20,
    caffeineMg: 175,
    calories: 125,
    volumeMl: '٢٥٠ مل',
    notes: ['كراميل مملّح', 'توفي ذهبي', 'سكر بني'],
    intensity: 4,
    sweetness: 4,
    body: 5,
    stageBg: '#0a0500',
    image: HERO_SLIDES[2].plateThumb,
    visualType: 'plate',
    featuredLabel: 'إصدار المساء',
    bestseller: true,
    packs: [
      { id: 'single', label: 'عبوة مفردة', units: 1, priceEgp: 110 },
      { id: 'pack4', label: 'باقة ٤ عبوات', units: 4, priceEgp: 415, compareAtEgp: 440 },
      { id: 'pack12', label: 'صندوق ١٢ عبوة', units: 12, priceEgp: 1120, compareAtEgp: 1320 },
    ],
  },
  {
    id: 'night-brew-zero',
    name: 'نايت برو بيور — زيرو',
    enName: 'Night Brew Pure',
    category: 'classic',
    categoryLabel: 'كلاسيك وداكن',
    shortDesc: 'ترشيح مزدوج فائق النقاء بدون أي إضافات أو سعرات حرارية',
    description:
      'للمتذوقين الذين يبحثون عن صفاء القهوة المختصة الخالصة. تخمير بارد لمدة ٢٢ ساعة مع ترشيح مزدوج دقيق يمنحك قواماً حريرياً نظيفاً وطاقة نقية طوال اليوم.',
    origin: 'إثيوبيا غوجي — محصول واحد',
    steepHours: 22,
    caffeineMg: 215,
    calories: 5,
    volumeMl: '٢٥٠ مل',
    notes: ['توت داكن', 'ياسمين بري', 'كاكاو خام'],
    intensity: 5,
    sweetness: 1,
    body: 4,
    stageBg: '#050914',
    image: higgsImg('hf_20261207_170409_496bb6ca-6c0d-4197-951a-e70c7912f5d8.png', 1024),
    imageFilter: 'contrast(1.08) saturate(0.88)',
    visualType: 'plate',
    featuredLabel: 'خالي من السكر',
    packs: [
      { id: 'single', label: 'عبوة مفردة', units: 1, priceEgp: 95 },
      { id: 'pack4', label: 'باقة ٤ عبوات', units: 4, priceEgp: 360, compareAtEgp: 380 },
      { id: 'pack12', label: 'صندوق ١٢ عبوة', units: 12, priceEgp: 970, compareAtEgp: 1140 },
    ],
  },
  {
    id: 'hazelnut-midnight',
    name: 'بندق منتصف الليل',
    enName: 'Hazelnut Midnight',
    category: 'signature',
    categoryLabel: 'إصدارات خاصة',
    shortDesc: 'إيحاءات البندق الإيطالي المحمّص مع كولد برو داكنة',
    description:
      'مستخلص البندق المحمّص الطبيعي يلتقي بقهوة نوكتورن الباردة ليصنع تجربة عطرية دافئة بقوام ناعم وسكر متوازن، مثالية للعمل المتأخر أو التجمعات المسائية.',
    origin: 'غواتيمالا أنتيغوا',
    steepHours: 18,
    caffeineMg: 180,
    calories: 95,
    volumeMl: '٢٥٠ مل',
    notes: ['بندق محمّص', 'برالين', 'شوكولاتة بالحليب'],
    intensity: 4,
    sweetness: 3,
    body: 4,
    stageBg: '#0d0703',
    image: higgsImg('hf_20261207_170414_3c6580f1-b6de-4bd3-8850-3a37d28d9068.png', 1024),
    imageFilter: 'sepia(0.18) saturate(1.12) contrast(1.05)',
    visualType: 'plate',
    featuredLabel: 'دفعة محدودة',
    packs: [
      { id: 'single', label: 'عبوة مفردة', units: 1, priceEgp: 115 },
      { id: 'pack4', label: 'باقة ٤ عبوات', units: 4, priceEgp: 435, compareAtEgp: 460 },
      { id: 'pack12', label: 'صندوق ١٢ عبوة', units: 12, priceEgp: 1170, compareAtEgp: 1380 },
    ],
  },
  {
    id: 'oat-silk-latte',
    name: 'أوت لاتيه البارد',
    enName: 'Oat Silk Cold Brew',
    category: 'creamy',
    categoryLabel: 'كريمي وحلو',
    shortDesc: 'كولد برو نباتية ١٠٠٪ بحليب الشوفان المخملي المثلج',
    description:
      'بديل نباتي فاخر خالي من اللاكتوز يجمع حليب الشوفان الكريمي المحضّر خصيصاً للباريستا مع خلاصة نوكتورن الباردة. طعم طبيعي متوازن وقوام كثيف دون أي مرارة.',
    origin: 'كولومبيا والبرازيل',
    steepHours: 18,
    caffeineMg: 160,
    calories: 105,
    volumeMl: '٢٥٠ مل',
    notes: ['شوفان محمّص', 'بسكويت خفيف', 'عسل زهور'],
    intensity: 3,
    sweetness: 3,
    body: 4,
    stageBg: '#bcc6d0',
    image: higgsImg('hf_20261207_170412_91af67a7-5b84-4fc2-9424-430922c7bcd8.png', 1024),
    imageFilter: 'contrast(1.04) brightness(0.98)',
    visualType: 'plate',
    featuredLabel: 'نباتي ١٠٠٪',
    packs: [
      { id: 'single', label: 'عبوة مفردة', units: 1, priceEgp: 115 },
      { id: 'pack4', label: 'باقة ٤ عبوات', units: 4, priceEgp: 435, compareAtEgp: 460 },
      { id: 'pack12', label: 'صندوق ١٢ عبوة', units: 12, priceEgp: 1170, compareAtEgp: 1380 },
    ],
  },
  {
    id: 'cardamom-orient',
    name: 'هيل الشرق البارد',
    enName: 'Cardamom Orient',
    category: 'signature',
    categoryLabel: 'إصدارات خاصة',
    shortDesc: 'كولد برو عربية عصرية منقوعة بقرون الهيل الأخضر الطازج',
    description:
      'تحية راقية للتراث القاهري بأسلوب نوكتورن الحديث. نقع بارد لحبوب البن المختصة مع قرون الهيل الأخضر المطحونة حديثاً ولمسة خفيفة من العنبر والزعفران.',
    origin: 'اليمن وإثيوبيا — مزيج خاص',
    steepHours: 20,
    caffeineMg: 190,
    calories: 35,
    volumeMl: '٢٥٠ مل',
    notes: ['هيل أخضر طازج', 'قرنفل خفيف', 'شوكولاتة مرة'],
    intensity: 4,
    sweetness: 2,
    body: 5,
    stageBg: '#060c0a',
    image: HERO_SLIDES[0].plateThumb,
    imageFilter: 'hue-rotate(-28deg) saturate(1.15) contrast(1.06)',
    visualType: 'plate',
    featuredLabel: 'إصدار القاهرة',
    bestseller: true,
    packs: [
      { id: 'single', label: 'عبوة مفردة', units: 1, priceEgp: 120 },
      { id: 'pack4', label: 'باقة ٤ عبوات', units: 4, priceEgp: 455, compareAtEgp: 480 },
      { id: 'pack12', label: 'صندوق ١٢ عبوة', units: 12, priceEgp: 1220, compareAtEgp: 1440 },
    ],
  },
  {
    id: 'tasting-box-6',
    name: 'صندوق التذوّق الفاخر',
    enName: 'Nocturne 6-Can Tasting Box',
    category: 'packs',
    categoryLabel: 'صناديق التوفير',
    shortDesc: '٦ عبوات مختارة تشمل النكهات الثلاث الرئيسية (عبوتان من كل نكهة)',
    description:
      'التجربة الكاملة لعالم نوكتورن في صندوق هدايا أسود فاخر مختوم بلمسات النحاس. يحتوي على عبوتين من نايت برو الداكنة، وعبوتين من كولد كريم، وعبوتين من كراميل داسك — مثالي للاكتشاف أو الإهداء.',
    origin: 'تشكيلة نوكتورن الكاملة',
    steepHours: 18,
    caffeineMg: 180,
    calories: 85,
    volumeMl: '٦ × ٢٥٠ مل',
    notes: ['نايت برو ×٢', 'كولد كريم ×٢', 'كراميل داسك ×٢'],
    intensity: 4,
    sweetness: 3,
    body: 5,
    stageBg: '#060a14',
    image: HERO_SLIDES[0].plateThumb,
    visualType: 'pack-trio',
    featuredLabel: 'وفّر ٨٠ ج.م',
    bestseller: true,
    packs: [
      { id: 'single', label: 'صندوق ٦ عبوات', units: 6, priceEgp: 540, compareAtEgp: 620 },
      { id: 'pack4', label: 'صندوقين (١٢ عبوة)', units: 12, priceEgp: 1020, compareAtEgp: 1240 },
    ],
  },
  {
    id: 'gathering-case-12',
    name: 'صندوق السهرة والضيافة',
    enName: 'Nocturne 12-Can Collector Case',
    category: 'packs',
    categoryLabel: 'صناديق التوفير',
    shortDesc: '١٢ عبوة متنوعة تشمل جميع الإصدارات مع شحن مجاني فوري داخل مصر',
    description:
      'باقة التوفير الكبرى للمكاتب والتجمعات ومحبي الكولد برو اليومي. ١٢ عبوة مبردة جاهزة للشرب موزّعة بعناية بين الداكن والكريمي والكراميل وإصدارات القاهرة الخاصة، مع شحن مجاني.',
    origin: 'جميع محاصيل نوكتورن',
    steepHours: 18,
    caffeineMg: 185,
    calories: 90,
    volumeMl: '١٢ × ٢٥٠ مل',
    notes: ['شحن مجاني', '١٢ عبوة متنوعة', 'توفير ٢٠٪'],
    intensity: 4,
    sweetness: 3,
    body: 5,
    stageBg: '#0c0703',
    image: HERO_SLIDES[2].plateThumb,
    visualType: 'pack-case',
    featuredLabel: 'شحن مجاني',
    packs: [
      { id: 'single', label: 'صندوق ١٢ عبوة', units: 12, priceEgp: 990, compareAtEgp: 1260 },
      { id: 'pack4', label: 'صندوق ٢٤ عبوة', units: 24, priceEgp: 1890, compareAtEgp: 2520 },
    ],
  },
];

export interface Governorate {
  id: string;
  name: string;
  shippingFee: number;
  eta: string;
}

export const EGYPT_GOVERNORATES: Governorate[] = [
  { id: 'cairo', name: 'القاهرة', shippingFee: 45, eta: 'خلال ٢٤ ساعة (توصيل مبرد)' },
  { id: 'giza', name: 'الجيزة', shippingFee: 45, eta: 'خلال ٢٤ ساعة (توصيل مبرد)' },
  { id: 'alex', name: 'الإسكندرية', shippingFee: 60, eta: '٢٤ إلى ٤٨ ساعة' },
  { id: 'new-cities', name: 'العاصمة الإدارية والعاشر والسادس من أكتوبر', shippingFee: 55, eta: 'خلال ٢٤ – ٣٦ ساعة' },
  { id: 'delta', name: 'الدلتا (المنصورة، طنطا، الزقازيق، دمياط)', shippingFee: 65, eta: '٢ إلى ٣ أيام عمل' },
  { id: 'canal', name: 'مدن القناة (الإسماعيلية، بورسعيد، السويس)', shippingFee: 65, eta: '٢ إلى ٣ أيام عمل' },
  { id: 'upper', name: 'صعيد مصر (المنيا، أسيوط، سوهاج، الأقصر، أسوان)', shippingFee: 80, eta: '٣ إلى ٤ أيام عمل' },
  { id: 'coast', name: 'الساحل الشمالي والغردقة وشرم الشيخ', shippingFee: 85, eta: '٢ إلى ٤ أيام عمل' },
];

export type PaymentMethodId =
  | 'instapay'
  | 'wallet'
  | 'fawry'
  | 'card'
  | 'valu'
  | 'cod';

export interface PaymentMethodSpec {
  id: PaymentMethodId;
  name: string;
  subtitle: string;
  badgeText?: string;
  extraFeeEgp?: number;
}

export const EGYPT_PAYMENT_METHODS: PaymentMethodSpec[] = [
  {
    id: 'instapay',
    name: 'إنستا باي (InstaPay)',
    subtitle: 'تحويل فوري بدون رسوم عبر عنوان الدفع اللحظي IPA',
    badgeText: 'الأسرع',
  },
  {
    id: 'wallet',
    name: 'فودافون كاش والمحافظ الإلكترونية',
    subtitle: 'فودافون كاش · اتصالات كاش · أورنج كاش · WE Pay',
  },
  {
    id: 'fawry',
    name: 'فوري (Fawry Pay)',
    subtitle: 'احصل على كود دفع فوري وادفع نقداً في أي منفذ أو تطبيق myFawry',
  },
  {
    id: 'card',
    name: 'بطاقة بنكية أو ميزة',
    subtitle: 'ميزة · Visa · Mastercard (دفع إلكتروني مشفّر بالجنيه المصري)',
  },
  {
    id: 'valu',
    name: 'تقسيط فاليو (valU)',
    subtitle: 'قسّط طلبك على ٣ أو ٦ أو ١٢ شهراً بدون مقدم',
  },
  {
    id: 'cod',
    name: 'الدفع عند الاستلام',
    subtitle: 'ادفع نقداً أو بالفيزا عبر ماكينة المندوب عند وصول طلبك',
    extraFeeEgp: 20,
  },
];

export const FREE_SHIPPING_THRESHOLD_EGP = 600;

export function formatEgp(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} ج.م`;
}
