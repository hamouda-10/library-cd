export const ROOM_PHOTO_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_090202_4d0fafbd-23da-4c57-9c79-70ab572912b6.png&w=2400&q=88';

export const AVATAR_PHOTO_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_091142_4df1dac5-3f19-4814-8d95-b9e4deee83cf.png&w=160&q=88';

export type VinylGrade = 'M' | 'NM' | 'VG+' | 'VG';
export type PlainMotif = 0 | 1 | 2 | 3 | 4; // 0: concentric rings, 1: diagonal stripes, 2: sun disc over horizon, 3: dot grid, 4: waveform bars

export type ProductCategory =
  | 'illustrated'
  | 'collector'
  | 'turntables'
  | 'speakers'
  | 'accessories';

export interface VinylRecordItem {
  id: string;
  shelfIndex: number; // 0..43
  illustratedIndex?: number; // 0..11 for illustrated covers
  kind: 'illustrated' | 'plain';
  title: string;
  titleAr: string;
  artist: string;
  artistAr: string;
  year: number;
  color: string;
  grade: VinylGrade;
  priceEur: number;
  priceEgp: number;
  firstTrack: string;
  firstTrackAr: string;
  coverUrl?: string;
  motif?: PlainMotif;
  descriptionAr: string;
  weightGrams: number;
  spineHeight: number; // 101..111 deterministic
  spineTilt: number; // -0.85..+0.85 deg deterministic
  inStock: boolean;
}

export interface StoreProduct {
  id: string;
  category: ProductCategory;
  nameAr: string;
  subtitleEn: string;
  brandAr: string;
  priceEgp: number;
  oldPriceEgp?: number;
  descriptionAr: string;
  specsAr: string[];
  badgeAr?: string;
  color: string;
  visualType:
    | 'vinyl-illustrated'
    | 'vinyl-plain'
    | 'turntable-white'
    | 'turntable-walnut'
    | 'turntable-portable'
    | 'speakers-studio'
    | 'amp-tube'
    | 'care-kit'
    | 'vinyl-rack'
    | 'sleeves-pack'
    | 'stylus-diamond'
    | 'arabic-edition-oud'
    | 'arabic-edition-nile'
    | 'arabic-edition-cairo';
  coverUrl?: string;
  motif?: PlainMotif;
  year?: number;
  grade?: VinylGrade;
  shelfIndex?: number;
  firstTrack?: string;
  inStock: boolean;
}

const EUR_TO_EGP = 55;
function eurToEgp(eur: number): number {
  return Math.round((eur * EUR_TO_EGP) / 10) * 10;
}

interface RawIllustrated {
  title: string;
  titleAr: string;
  artist: string;
  artistAr: string;
  year: number;
  color: string;
  grade: VinylGrade;
  priceEur: number;
  firstTrack: string;
  firstTrackAr: string;
  coverUrl: string;
  descriptionAr: string;
}

const RAW_ILLUSTRATED: RawIllustrated[] = [
  {
    title: 'Cautionary Bloom',
    titleAr: 'إزهار حذر',
    artist: 'Odessa Vale',
    artistAr: 'أوديسا فايل',
    year: 2017,
    color: '#f2d312',
    grade: 'VG+',
    priceEur: 30,
    firstTrack: 'Moth Season',
    firstTrackAr: 'موسم الفراشة',
    coverUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_090400_76b6c330-8f70-4c36-835d-34f2bb31b76c.png&w=800&q=85',
    descriptionAr: 'غلاف أصفر فاخر بنقش أسود لفراشة وأزهار برية، طبعة أصلية بصوت أنالوج دافئ.',
  },
  {
    title: 'Salt Arcade',
    titleAr: 'رواق الملح',
    artist: 'The Paper Moths',
    artistAr: 'ذا بيبر موثس',
    year: 2011,
    color: '#d8ccb0',
    grade: 'NM',
    priceEur: 26,
    firstTrack: 'Low Tide Hymn',
    firstTrackAr: 'ترنيمة الجزر',
    coverUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_091108_3bedfa0b-da92-44d1-88ea-c2f3a8693981.png&w=800&q=85',
    descriptionAr: 'غلاف ورقي كريمي برسومات بحرية كلاسيكية لخوذة غوص ومجاديف متقاطعة، حالة شبه جديدة.',
  },
  {
    title: 'Mesa Hours',
    titleAr: 'ساعات الهضبة',
    artist: 'Lumen Kato',
    artistAr: 'لومن كاتو',
    year: 2019,
    color: '#2c8c84',
    grade: 'NM',
    priceEur: 28,
    firstTrack: 'Dry Lightning',
    firstTrackAr: 'برق جاف',
    coverUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_090438_64a26b3b-b0ef-47e6-90e6-d972bca28c84.png&w=800&q=85',
    descriptionAr: 'ألحان صحراوية هادئة تحت سماء فيروزية وهضبة حمراء، بضغط فينيل ثقيل ١٨٠ جرام.',
  },
  {
    title: 'Slow Orbit',
    titleAr: 'مدار بطيء',
    artist: 'Wren Halloway',
    artistAr: 'رين هالواي',
    year: 2021,
    color: '#e7c2c3',
    grade: 'M',
    priceEur: 34,
    firstTrack: 'Apogee',
    firstTrackAr: 'الأوج',
    coverUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_090504_0e399c06-9148-4e0c-bbd5-5535103f5ca0.png&w=800&q=85',
    descriptionAr: 'طبعة جديدة تماماً بغلاف وردي هادئ مع قمر شاحب وراقصة حالمة، مثالية لجلسات المساء.',
  },
  {
    title: 'Third Summer',
    titleAr: 'الصيف الثالث',
    artist: 'Kid Meridian',
    artistAr: 'كيد ميريديان',
    year: 2016,
    color: '#ee4f4d',
    grade: 'VG+',
    priceEur: 24,
    firstTrack: 'Blue Jacket',
    firstTrackAr: 'السترة الزرقاء',
    coverUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_090544_acb269ad-4031-4c64-8d4b-ab755b86cec1.png&w=800&q=85',
    descriptionAr: 'إيقاعات إندي صيفية دافئة بغلاف مرجاني وراكب دراجة بالسترة الزرقاء.',
  },
  {
    title: 'Profile in Grey',
    titleAr: 'ملامح في الرمادي',
    artist: 'Imani Rhodes',
    artistAr: 'إيماني رودس',
    year: 2014,
    color: '#18181a',
    grade: 'NM',
    priceEur: 32,
    firstTrack: 'Upturned',
    firstTrackAr: 'نظرة للأعلى',
    coverUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_091343_6b4e429d-c76b-47ba-b24a-32e075a56f13.png&w=800&q=85',
    descriptionAr: 'الألبوم الأيقوني الأبرز على الجدار؛ بورتريه أحادي اللون وجاز معاصر فائق النقاء.',
  },
  {
    title: 'Kaleido',
    titleAr: 'كاليدو',
    artist: 'Sable Arcade',
    artistAr: 'سيبل أركيد',
    year: 2009,
    color: '#d65f2a',
    grade: 'VG',
    priceEur: 19,
    firstTrack: 'Diamond Eyes',
    firstTrackAr: 'عيون الماس',
    coverUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_090724_281119a3-bfb3-43e1-b1d9-115c6464875b.png&w=800&q=85',
    descriptionAr: 'طبعة قديمة مميزة برسوم هندسية ملونة للمعينات والعيون، صوت غني بالتفاصيل.',
  },
  {
    title: 'Night Swim',
    titleAr: 'سباحة ليلية',
    artist: 'Nova Tern',
    artistAr: 'نوفا تيرن',
    year: 2022,
    color: '#222a6c',
    grade: 'M',
    priceEur: 36,
    firstTrack: 'Portal',
    firstTrackAr: 'البوابة',
    coverUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_090751_d9ffd9d8-0b0c-4024-b6a5-b6eb642138a0.png&w=800&q=85',
    descriptionAr: 'إلكترونيك أمبيانت حالم بكثبان نيلية وبوابة مضيئة، نسخة مختومة جديدة بالكامل.',
  },
  {
    title: 'Soft Machines',
    titleAr: 'آلات ناعمة',
    artist: 'Halcyon Dept',
    artistAr: 'هالسيون ديبت',
    year: 2018,
    color: '#d61f5b',
    grade: 'NM',
    priceEur: 27,
    firstTrack: 'Bloomfilter',
    firstTrackAr: 'مرشح التفتح',
    coverUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_090846_980d0c2a-fb8e-4042-b673-c450a322bbbd.png&w=800&q=85',
    descriptionAr: 'تدرجات لونية ضبابية من القرمزي والأخضر لموسيقى سينث دافئة ومتناغمة.',
  },
  {
    title: 'Field Recordings',
    titleAr: 'تسجيلات الحقل',
    artist: 'Marlo Finch',
    artistAr: 'مارلو فينش',
    year: 2013,
    color: '#b6995c',
    grade: 'VG+',
    priceEur: 22,
    firstTrack: 'Bare Tree',
    firstTrackAr: 'الشجرة العارية',
    coverUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_091235_e3b77c94-f495-40b5-b2bb-949a99ba064a.png&w=800&q=85',
    descriptionAr: 'تصوير فيلمي لحقل ذهبي مع مقطوعات صوتية طبيعية وأكوستيك هادئ.',
  },
  {
    title: 'Red Room',
    titleAr: 'الغرفة الحمراء',
    artist: 'Ottoline',
    artistAr: 'أوتولين',
    year: 2020,
    color: '#c5141d',
    grade: 'NM',
    priceEur: 29,
    firstTrack: 'Eyes Closed',
    firstTrackAr: 'أعين مغمضة',
    coverUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_091006_ee5809cd-2a07-4a43-b98a-09c8250bb061.png&w=800&q=85',
    descriptionAr: 'بورتريه ثنائي اللون بالأحمر القاني، سول حديث بصوت جهير وواضح.',
  },
  {
    title: 'Static Bloom',
    titleAr: 'تفتح ساكن',
    artist: 'Glass Canyon',
    artistAr: 'جلاس كانيون',
    year: 2015,
    color: '#0d0d0f',
    grade: 'VG+',
    priceEur: 25,
    firstTrack: 'Carrier Wave',
    firstTrackAr: 'الموجة الحاملة',
    coverUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_091037_9f5d0ca4-8c4a-4348-85da-85a2153b2c61.png&w=800&q=85',
    descriptionAr: 'غلاف أسود مينيملست بموجة جيبية بيضاء لموسيقى بوست روك وتجريبي.',
  },
];

const RAW_PLAIN: Array<[string, string, string, string]> = [
  ['Harbour Lights', 'Tessa Quill', '#3d6b8e', 'أضواء الميناء'],
  ['Paper Planets', 'Moss & Ivory', '#8a9a5b', 'كواكب ورقية'],
  ['Good Static', 'Rue Calder', '#e08a2e', 'سكون جميل'],
  ['Lowlands', 'The Fennel Club', '#5c4a3d', 'الأراضي المنخفضة'],
  ['Undertow', 'Mira Sol', '#1f4e5f', 'تيار خفي'],
  ['Golden Hour Tapes', 'Bo Lindqvist', '#d9a441', 'أشرطة الساعة الذهبية'],
  ['After the Parade', 'June Okafor', '#b23a48', 'بعد الموكب'],
  ['Small Engines', 'Pilot Year', '#6c757d', 'محركات صغيرة'],
  ['Velvet Static', 'Anouk Vey', '#6a3d9a', 'سكون مخملي'],
  ['Northern Rooms', 'Hollis Park', '#3a5a40', 'غرف الشمال'],
  ['Saltwater Hymns', 'Dune Choir', '#7fb7be', 'تراتيل الماء المالح'],
  ['Plain Language', 'Ada Brandt', '#e9e2d0', 'لغة بسيطة'],
  ['Long Division', 'Kestrel Hours', '#c1440e', 'قسمة مطولة'],
  ['Second Light', 'Yuki Marrow', '#f0a6ca', 'الضوء الثاني'],
  ['Night Buses', 'Tom Ferrant', '#14213d', 'حافلات الليل'],
  ['Green Room', 'Sunday Static', '#2a9d8f', 'الغرفة الخضراء'],
  ['Loose Change', 'Petra Vale', '#9c6644', 'فكة متناثرة'],
  ['Halfway Houses', 'The Quiet Sea', '#577590', 'بيوت منتصف الطريق'],
  ['Tangerine Sky', 'Lola Beck', '#f3722c', 'سماء اليوسفي'],
  ['Open Windows', 'Arlo Senn', '#a7c957', 'نوافذ مفتوحة'],
  ['Minor Planets', 'Odd Numbers', '#4a4e69', 'كواكب صغيرة'],
  ['Paper Tigers', 'Ines Roux', '#e63946', 'نمور من ورق'],
  ['Slow Dissolve', 'Hana Whit', '#cdb4db', 'ذوبان بطيء'],
  ['Bright Corners', 'Field Day', '#ffb703', 'زوايا مشرقة'],
  ['Cold Harbour', 'Elias Rook', '#264653', 'الميناء البارد'],
  ['Sugar Glass', 'Mono Lake', '#ff8fab', 'زجاج السكر'],
  ['The Long Way', 'Cass Arden', '#606c38', 'الطريق الطويل'],
  ['Quiet Riot Act', 'Vera Lune', '#22223b', 'هدوء عاصف'],
  ['Tin Roof', 'Delta Fold', '#bc6c25', 'سقف الصفيح'],
  ['Swimmers', 'Oslo Fern', '#48cae4', 'السباحون'],
  ['Homecoming', 'Nell Travers', '#7f5539', 'العودة للديار'],
  ['Parallels', 'Atlas Minor', '#e5e5e5', 'خطوط متوازية'],
];

const PLAIN_TRACKS = [
  'Side A — Overture',
  'Evening Tape',
  'Quiet Meridian',
  'Still Water',
  'Northbound',
  'Window Light',
  'Amber Fade',
  'Slow Signal',
];

const GRADES_CYCLE: VinylGrade[] = ['VG+', 'NM', 'VG', 'M'];

function deterministicHash(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

// Ordered 44-item shelf: each of the 12 illustrated albums is followed by 3 plain albums (and every 3rd illustrated by 2).
function buildShelf(): VinylRecordItem[] {
  const shelf: VinylRecordItem[] = [];
  let plainIdx = 0;

  for (let i = 0; i < RAW_ILLUSTRATED.length; i++) {
    const ill = RAW_ILLUSTRATED[i];
    const sIdx = shelf.length;
    const h1 = deterministicHash(sIdx + 17);
    const h2 = deterministicHash(sIdx + 91);

    shelf.push({
      id: `vinyl-ill-${i + 1}`,
      shelfIndex: sIdx,
      illustratedIndex: i,
      kind: 'illustrated',
      title: ill.title,
      titleAr: ill.titleAr,
      artist: ill.artist,
      artistAr: ill.artistAr,
      year: ill.year,
      color: ill.color,
      grade: ill.grade,
      priceEur: ill.priceEur,
      priceEgp: eurToEgp(ill.priceEur),
      firstTrack: ill.firstTrack,
      firstTrackAr: ill.firstTrackAr,
      coverUrl: ill.coverUrl,
      descriptionAr: ill.descriptionAr,
      weightGrams: 180,
      spineHeight: Math.round(101 + h1 * 10),
      spineTilt: Number(((h2 * 2 - 1) * 0.85).toFixed(2)),
      inStock: true,
    });

    const plainCount = (i + 1) % 3 === 0 ? 2 : 3;
    for (let k = 0; k < plainCount && plainIdx < RAW_PLAIN.length; k++) {
      const [title, artist, color, titleAr] = RAW_PLAIN[plainIdx];
      const pShelfIdx = shelf.length;
      const ph1 = deterministicHash(pShelfIdx + 31);
      const ph2 = deterministicHash(pShelfIdx + 107);
      const priceEur = 14 + ((plainIdx * 5 + 3) % 23); // €14..€36
      const year = 1998 + (plainIdx % 27);
      const grade = GRADES_CYCLE[plainIdx % GRADES_CYCLE.length];
      const motif = (plainIdx % 5) as PlainMotif;
      const firstTrack = PLAIN_TRACKS[plainIdx % PLAIN_TRACKS.length];

      shelf.push({
        id: `vinyl-plain-${plainIdx + 1}`,
        shelfIndex: pShelfIdx,
        kind: 'plain',
        title,
        titleAr,
        artist,
        artistAr: artist,
        year,
        color,
        grade,
        priceEur,
        priceEgp: eurToEgp(priceEur),
        firstTrack,
        firstTrackAr: `المقطوعة الأولى · ${titleAr}`,
        motif,
        descriptionAr: `إصدار فينيل كلاسيكي بغلاف هندسي مطبوع — طبعة ${year} مفحوصة يدوياً بدرجة ${grade}.`,
        weightGrams: 180,
        spineHeight: Math.round(101 + ph1 * 10),
        spineTilt: Number(((ph2 * 2 - 1) * 0.85).toFixed(2)),
        inStock: true,
      });
      plainIdx++;
    }
  }

  return shelf;
}

export const SHELF_RECORDS: VinylRecordItem[] = buildShelf();

export const ILLUSTRATED_RECORDS: VinylRecordItem[] = SHELF_RECORDS.filter(
  (r) => r.kind === 'illustrated'
);

export const EXTRA_STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'prod-turntable-white',
    category: 'turntables',
    nameAr: 'مشغل فينيل أبيض مينيملست — طراز السكون',
    subtitleEn: 'Minimal Belt-Drive Turntable · Matte White',
    brandAr: 'دار الصوت',
    priceEgp: 12450,
    oldPriceEgp: 13900,
    badgeAr: 'الأكثر مبيعاً',
    descriptionAr:
      'مشغل أسطوانات بدفع سير هادئ وهيكل أبيض مطفي مستوحى من تصميم الغرفة، بذراع ألمنيوم دقيق ومضخم فونو مدمج للتوصيل المباشر.',
    specsAr: ['سرعتان ٣٣⅓ و ٤٥ لفة/دقيقة', 'إبرة Audio-Technica ماسية', 'مضخم Phono مدمج + مخرج RCA'],
    color: '#ececf0',
    visualType: 'turntable-white',
    inStock: true,
  },
  {
    id: 'prod-turntable-walnut',
    category: 'turntables',
    nameAr: 'مشغل فينيل خشب جوز طبيعي — دفع مباشر',
    subtitleEn: 'Audiophile Direct-Drive · Solid Walnut',
    brandAr: 'ستوديو النيل للصوتيات',
    priceEgp: 18900,
    badgeAr: 'إصدار احترافي',
    descriptionAr:
      'هيكل من خشب الجوز الطبيعي العازل للاهتزازات مع طبق معدني ثقيل وذراع على شكل S لثبات استثنائي وجودة صوت استوديوهات.',
    specsAr: ['محرك دفع مباشر عالي العزم', 'أرجل عازلة للاهتزازات', 'غطاء أكريليك شفاف للحماية'],
    color: '#6b4c35',
    visualType: 'turntable-walnut',
    inStock: true,
  },
  {
    id: 'prod-turntable-portable',
    category: 'turntables',
    nameAr: 'مشغل فينيل مدمج بسماعات ستيريو وبلوتوث',
    subtitleEn: 'Compact Vinyl Console · Bluetooth 5.3',
    brandAr: 'كلاسيك فونو',
    priceEgp: 6850,
    descriptionAr:
      'مثالي للمبتدئين والمساحات المدمجة؛ يعمل مباشرة بسماعات ستيريو مدمجة مع إمكانية الإرسال اللاسلكي لأي سماعة خارجية.',
    specsAr: ['سماعات ستيريو ٢×١٥ وات', 'توقف تلقائي بنهاية الأسطوانة', 'مخرج سماعة رأس ٣.٥ مم'],
    color: '#2c303a',
    visualType: 'turntable-portable',
    inStock: true,
  },
  {
    id: 'prod-speakers-studio',
    category: 'speakers',
    nameAr: 'زوج مكبرات صوت رفوف ستيريو — أبيض وحجري',
    subtitleEn: 'Active Bookshelf Studio Monitors · 80W',
    brandAr: 'دار الصوت',
    priceEgp: 9600,
    oldPriceEgp: 10800,
    descriptionAr:
      'مكبرات صوت نشطة مصممة خصيصاً لدفء أسطوانات الفينيل بواجهة قماشية رمادية فاتحة وصوت متوازن غني بالتفاصيل.',
    specsAr: ['قدرة ٨٠ وات RMS حقيقية', 'مدخلان RCA + مدخل أوبتيكال', 'استجابة تردد ٤٥Hz–٢٠kHz'],
    color: '#d9d8dc',
    visualType: 'speakers-studio',
    inStock: true,
  },
  {
    id: 'prod-amp-tube',
    category: 'speakers',
    nameAr: 'مضخم فونو أنبوبي دافئ للأسطوانات',
    subtitleEn: 'Warm Vacuum Tube Phono Preamp',
    brandAr: 'هارموني أنالوج',
    priceEgp: 5400,
    descriptionAr:
      'يضفي دفئاً كلاسيكياً مذهلاً بين مشغل الفينيل ومكبرات الصوت بفضل صمامين زجاجيين بتصميم معدني مدمج وأنيق.',
    specsAr: ['صمامان 6K4 قابلان للتبديل', 'تشويش منخفض أقل من ٠.٠٥٪', 'ضبط دقيق للجهير والحدة'],
    color: '#23242b',
    visualType: 'amp-tube',
    inStock: true,
  },
  {
    id: 'prod-care-kit',
    category: 'accessories',
    nameAr: 'طقم العناية الاحترافي بأسطوانات الفينيل',
    subtitleEn: 'Carbon Brush + Anti-Static Mist + Velvet Pad',
    brandAr: 'دار الفينيل',
    priceEgp: 980,
    badgeAr: 'أساسي لكل هاوٍ',
    descriptionAr:
      'كل ما تحتاجه لإزالة الغبار والشحنات الساكنة والحفاظ على نقاء الإبرة والأخاديد: فرشاة ألياف كربون + سائل تنظيف + وسادة مخملية + فرشاة إبرة.',
    specsAr: ['فرشاة كربون مليون شعيرة دقيقة', 'محلول خالٍ من الكحول ٦٠ مل', 'صالح لأكثر من ٥٠٠ تنظيفة'],
    color: '#2a2b30',
    visualType: 'care-kit',
    inStock: true,
  },
  {
    id: 'prod-vinyl-rack',
    category: 'accessories',
    nameAr: 'حامل عرض أسطوانات فينيل — خشب زان ومعدن أبيض',
    subtitleEn: 'Architectural Tabletop Rack · Holds 35 LPs',
    brandAr: 'دار الفينيل',
    priceEgp: 1450,
    descriptionAr:
      'حامل طاولة بتصميم معماري نظيف يستوعب حتى ٣٥ أسطوانة بشكل رأسي آمن يمنع التقوس ويعرض أغلفة ألبوماتك المفضلة بأناقة.',
    specsAr: ['يتسع ٣٠–٣٥ أسطوانة ١٢ بوصة', 'قاعدة خشب زان طبيعي', 'فواصل معدنية مطلية أبيض مطفي'],
    color: '#d7c4a5',
    visualType: 'vinyl-rack',
    inStock: true,
  },
  {
    id: 'prod-sleeves-pack',
    category: 'accessories',
    nameAr: 'عبوة ٥٠ غلاف حماية خارجي وداخلي مضاد للكهرباء الساكنة',
    subtitleEn: 'Archival Outer & Anti-Static Inner Sleeves (50x)',
    brandAr: 'أرشيف فينيل',
    priceEgp: 640,
    descriptionAr:
      'أغلفة أرشيفية شفافة عالية السماكة لحماية كرتون الألبوم من الخدوش والرطوبة مع بطانة داخلية ناعمة تمنع الأتربة.',
    specsAr: ['٥٠ غلاف خارجي + ٥٠ داخلي', 'مقاس قياسي ١٢ بوصة', 'خالية من الأحماض المصفّرة'],
    color: '#e6e7ec',
    visualType: 'sleeves-pack',
    inStock: true,
  },
  {
    id: 'prod-stylus-diamond',
    category: 'accessories',
    nameAr: 'إبرة قراءة ماسية بديلة عالية الدقة',
    subtitleEn: 'Elliptical Diamond Replacement Stylus',
    brandAr: 'دار الصوت',
    priceEgp: 1320,
    descriptionAr:
      'إبرة ماسية مقصوصة بدقة تتبع أدق تفاصيل الأخاديد وتقلل تآكل الأسطوانات النادرة لعمر تشغيل يصل إلى ٨٠٠ ساعة.',
    specsAr: ['رأس ماسي بيضاوي دقيق', 'متوافقة مع أغلب الذراعين القياسية', 'علبة حفظ واقية'],
    color: '#17181c',
    visualType: 'stylus-diamond',
    inStock: true,
  },
  {
    id: 'prod-arabic-oud',
    category: 'illustrated',
    nameAr: 'ليالي العود والوتر — جلسات القاهرة',
    subtitleEn: 'Cairo Oud Sessions · 180g Limited LP',
    brandAr: 'إصدار خاص — مصر',
    priceEgp: 1750,
    badgeAr: 'طبعة مصرية محدودة',
    descriptionAr:
      'مجموعة تقاسيم ومقطوعات عود شرقي مسجلة على شريط أنالوج حي في وسط البلد بالقاهرة ومضغوطة على فينيل ١٨٠ جرام.',
    specsAr: ['حالة M — جديدة ومختومة', 'تسجيل أنالوج مباشر', 'مرفق كتيب نوتات موسيقية'],
    color: '#9e6b3b',
    visualType: 'arabic-edition-oud',
    year: 2025,
    grade: 'M',
    firstTrack: 'تقاسيم حجاز على النيل',
    inStock: true,
  },
  {
    id: 'prod-arabic-nile',
    category: 'illustrated',
    nameAr: 'نسيم النيل — جاز شرقي معاصر',
    subtitleEn: 'Nile Breeze Ensemble · Gatefold LP',
    brandAr: 'إصدار خاص — مصر',
    priceEgp: 1890,
    badgeAr: 'غلاف مزدوج',
    descriptionAr:
      'مزيج ساحر بين الساكسفون والقانون والإيقاعات النوبية في ألبوم فينيل فاخر بغلاف مزدوج قابل للفتح.',
    specsAr: ['حالة M — طبعة أولى مرقمة', 'فينيل أسود نقي ١٨٠ جرام', 'إنتاج استوديو الزمالك'],
    color: '#1e4d5c',
    visualType: 'arabic-edition-nile',
    year: 2026,
    grade: 'M',
    firstTrack: 'فجر الزمالك',
    inStock: true,
  },
  {
    id: 'prod-arabic-cairo',
    category: 'illustrated',
    nameAr: 'صدى المعز — مختارات الكلاسيكيات الذهبية',
    subtitleEn: 'Echoes of Al-Muizz · Archival Pressing',
    brandAr: 'أرشيف الشرق',
    priceEgp: 1620,
    descriptionAr:
      'إعادة ماستر أنالوج لأرقى المقطوعات الآلية الكلاسيكية بروح القاهرة القديمة وتغليف كرتوني سميك محفور بالذهب.',
    specsAr: ['حالة NM — إصدار أرشيفي', 'ماستر صوتي عالي النقاء', 'غلاف كرتون مقوى ٣٥٠ جرام'],
    color: '#7c2d2d',
    visualType: 'arabic-edition-cairo',
    year: 2024,
    grade: 'NM',
    firstTrack: 'سماعي ليالي القاهرة',
    inStock: true,
  },
];

export const ALL_STORE_PRODUCTS: StoreProduct[] = [
  ...ILLUSTRATED_RECORDS.map(
    (rec): StoreProduct => ({
      id: rec.id,
      category: 'illustrated',
      nameAr: `${rec.titleAr} — ${rec.title}`,
      subtitleEn: `${rec.artist} · ${rec.year}`,
      brandAr: rec.artistAr,
      priceEgp: rec.priceEgp,
      descriptionAr: rec.descriptionAr,
      specsAr: [
        `الحالة: ${rec.grade}`,
        `التراك الأول: ${rec.firstTrack}`,
        `فينيل LP ١٨٠ جرام · ${rec.year}`,
      ],
      color: rec.color,
      visualType: 'vinyl-illustrated',
      coverUrl: rec.coverUrl,
      year: rec.year,
      grade: rec.grade,
      shelfIndex: rec.shelfIndex,
      firstTrack: rec.firstTrack,
      inStock: true,
    })
  ),
  ...EXTRA_STORE_PRODUCTS,
  ...SHELF_RECORDS.filter((r) => r.kind === 'plain').map(
    (rec): StoreProduct => ({
      id: rec.id,
      category: 'collector',
      nameAr: `${rec.titleAr} — ${rec.title}`,
      subtitleEn: `${rec.artist} · ${rec.year}`,
      brandAr: rec.artist,
      priceEgp: rec.priceEgp,
      descriptionAr: rec.descriptionAr,
      specsAr: [
        `الحالة: ${rec.grade}`,
        `التراك الأول: ${rec.firstTrack}`,
        `فينيل LP كلاسيكي · ${rec.year}`,
      ],
      color: rec.color,
      visualType: 'vinyl-plain',
      motif: rec.motif,
      year: rec.year,
      grade: rec.grade,
      shelfIndex: rec.shelfIndex,
      firstTrack: rec.firstTrack,
      inStock: true,
    })
  ),
];

export interface GovernorateOption {
  id: string;
  nameAr: string;
  shippingEgp: number;
  etaAr: string;
}

export const EGYPT_GOVERNORATES: GovernorateOption[] = [
  { id: 'cairo', nameAr: 'القاهرة', shippingEgp: 75, etaAr: 'خلال ٢٤ ساعة' },
  { id: 'giza', nameAr: 'الجيزة', shippingEgp: 75, etaAr: 'خلال ٢٤ ساعة' },
  { id: 'alex', nameAr: 'الإسكندرية', shippingEgp: 95, etaAr: '١ – ٢ يوم عمل' },
  { id: 'delta', nameAr: 'مدن الدلتا (المنصورة، طنطا، الزقازيق)', shippingEgp: 105, etaAr: '٢ – ٣ أيام عمل' },
  { id: 'canal', nameAr: 'مدن القناة (بورسعيد، الإسماعيلية، السويس)', shippingEgp: 105, etaAr: '٢ – ٣ أيام عمل' },
  { id: 'upper', nameAr: 'صعيد مصر والبحر الأحمر', shippingEgp: 125, etaAr: '٣ – ٤ أيام عمل' },
];

export const FREE_SHIPPING_THRESHOLD_EGP = 3500;

export type PaymentMethodId = 'instapay' | 'wallet' | 'card' | 'fawry' | 'cod';

export interface PaymentMethodInfo {
  id: PaymentMethodId;
  nameAr: string;
  subtitleAr: string;
  feeEgp: number;
}

export const EGYPT_PAYMENT_METHODS: PaymentMethodInfo[] = [
  {
    id: 'instapay',
    nameAr: 'إنستا باي (InstaPay)',
    subtitleAr: 'تحويل فوري بدون رسوم عبر عنوان الدفع السريع',
    feeEgp: 0,
  },
  {
    id: 'wallet',
    nameAr: 'فودافون كاش / المحافظ الإلكترونية',
    subtitleAr: 'فودافون كاش · اتصالات كاش · أورنج كاش · وي باي',
    feeEgp: 0,
  },
  {
    id: 'card',
    nameAr: 'بطاقة بنكية أو بطاقة ميزة',
    subtitleAr: 'ميزة المصرية · فيزا · ماستركارد بالجنيه المصري',
    feeEgp: 0,
  },
  {
    id: 'fawry',
    nameAr: 'فوري باي (Fawry)',
    subtitleAr: 'احصل على كود دفع صالح لمدة ٤٨ ساعة في أي منفذ فوري',
    feeEgp: 15,
  },
  {
    id: 'cod',
    nameAr: 'الدفع عند الاستلام',
    subtitleAr: 'ادفع نقداً أو بالبطاقة للمندوب عند استلام شحنتك',
    feeEgp: 25,
  },
];

export function formatEgp(amount: number): string {
  return `${amount.toLocaleString('ar-EG')} ج.م`;
}

export function isLightColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.56;
}
