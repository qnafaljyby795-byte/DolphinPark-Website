import bcrypt from "bcryptjs";

const provider = process.env.DB_PROVIDER === "sqlserver" ? "sqlserver" : "postgres";
const mod =
  provider === "postgres"
    ? await import("../generated/prisma-postgres/index.js")
    : await import("../generated/prisma-sqlserver/index.js");
const db = new mod.PrismaClient();

const seedPassword = process.env.ADMIN_SEED_PASSWORD;
const shouldSeedAdmin = !!(seedPassword && seedPassword.length >= 6);
if (!shouldSeedAdmin) {
  console.log("ADMIN_SEED_PASSWORD missing/short (min 6); skipping admin seed and continuing.");
}

const U = "https://images.unsplash.com";

const seedUsername = (process.env.ADMIN_SEED_USERNAME || "admin").trim() || "admin";
if (shouldSeedAdmin) {
  await db.adminUser.upsert({
    where: { username: seedUsername },
    update: { name: "مدير النظام", role: "superadmin", passwordHash: await bcrypt.hash(seedPassword, 12) },
    create: {
      username: seedUsername,
      passwordHash: await bcrypt.hash(seedPassword, 12),
      name: "مدير النظام",
      role: "superadmin",
    },
  });
  console.log("Admin user seeded/updated: " + seedUsername);
}

const rooms = [
  {
    slug: "family-room",
    name: "الغرفة العائلية",
    shortDesc: "غرفة واسعة ومريحة للعائلات، بإطلالة هادئة ولمسات تمنحك إقامة مريحة بالقرب من البحر.",
    longDesc:
      "الغرفة العائلية في منتزه خليج الدولفين خيار مثالي للعائلات التي تبحث عن الراحة والخصوصية. تتميز بمساحة مناسبة وتوزيع عملي يجعل الإقامة مريحة للكبار والصغار، مع أجواء هادئة وقرب من مرافق المنتزه والشاطئ.",
    capacity: 5,
    beds: 2,
    features: ["تكييف", "إطلالة بحرية", "واي فاي"],
    price: "45,000 ريال",
    cover: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=85',
  },
  {
    slug: "dolphin-suite",
    name: "جناح دولفين",
    shortDesc: "جناح فاخر بإطلالة مميزة ومساحة أوسع لتجربة إقامة راقية ومريحة.",
    longDesc:
      "جناح دولفين مصمم لمن يبحث عن إقامة أكثر تميزًا وخصوصية. يوفر مساحة رحبة وإطلالة جميلة وأجواء هادئة تناسب العائلات الصغيرة أو الأزواج، مع سهولة الوصول إلى خدمات المنتزه ومرافقه.",
    capacity: 4,
    beds: 2,
    features: ["إطلالة خاصة", "جلسة مريحة", "خدمة غرف"],
    price: "75,000 ريال",
    cover: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=85',
  },
  {
    slug: "double-room",
    name: "غرفة مزدوجة",
    shortDesc: "خيار عملي ومريح للإقامات القصيرة مع أجواء هادئة وقيمة ممتازة.",
    longDesc:
      "الغرفة المزدوجة مناسبة للضيوف الذين يبحثون عن إقامة بسيطة ومريحة بأسعار مناسبة. توفر بيئة هادئة للنوم والاسترخاء بعد يوم ممتع في المنتزه، مع قرب من الخدمات الأساسية.",
    capacity: 2,
    beds: 1,
    features: ["سرير مريح", "تلفزيون", "دورة مياه"],
    price: "28,000 ريال",
    cover: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=85',
  },
];

for (const [i, r] of rooms.entries()) {
  await db.room.upsert({
    where: { slug: r.slug },
    update: {
      name: r.name,
      shortDesc: r.shortDesc,
      longDesc: r.longDesc,
      capacity: r.capacity,
      beds: r.beds,
      featuresJson: JSON.stringify(r.features),
      price: r.price,
      currency: "YER",
      coverUrl: r.cover,
      status: "published",
      sortOrder: i,
    },
    create: {
      slug: r.slug,
      name: r.name,
      shortDesc: r.shortDesc,
      longDesc: r.longDesc,
      capacity: r.capacity,
      beds: r.beds,
      featuresJson: JSON.stringify(r.features),
      price: r.price,
      currency: "YER",
      coverUrl: r.cover,
      status: "published",
      sortOrder: i,
    },
  });
}

const services = [
  ["restaurant", "المطعم العائلي", "وجبات طازجة متنوعة تناسب جميع الأذواق في أجواء مريحة.", "utensils"],
  ["cafe", "الكوفي شوب", "مشروبات ساخنة وباردة وحلويات خفيفة بإطلالة جميلة.", "coffee"],
  ["grocery", "البقالة والاحتياجات", "كل ما تحتاجه أثناء زيارتك متوفر بسهولة داخل المنتزه.", "shopping-basket"],
  ["shisha", "جلسات الشيشة", "جلسات هادئة ومريحة للاسترخاء مع الأصدقاء.", "sofa"],
  ["beach-chairs", "كراسي وجلسات بحرية", "أماكن مريحة للجلوس والاستمتاع بنسيم البحر.", "umbrella"],
  ["tents", "الخيام والجلسات", "خيام مجهزة للعائلات والمجموعات بخصوصية وراحة.", "tent"],
  ["trips", "الرحلات البحرية", "رحلات بحرية ممتعة وتجارب لا تُنسى على ساحل الحديدة.", "sailboat"],
  ["future", "أنشطة ترفيهية", "أنشطة وتجارب ترفيهية متنوعة تناسب جميع الأعمار.", "bike"],
];

for (const [i, s] of services.entries()) {
  await db.service.upsert({
    where: { slug: s[0] },
    update: { name: s[1], desc: s[2], iconKey: s[3], status: "published", sortOrder: i },
    create: { slug: s[0], name: s[1], desc: s[2], iconKey: s[3], status: "published", sortOrder: i },
  });
}

const facilities = [
  ["جلسات عائلية", "مساحات جلوس مريحة للعائلات بإطلالة على البحر وأجواء هادئة.", "users"],
  ["إطلالة بحرية", "موقع مميز على كورنيش الحديدة يمنحك إطلالة بحرية جميلة.", "camera"],
  ["مطعم ومقهى", "خدمة طعام ومشروبات متنوعة لتستمتع بوقتك دون عناء.", "utensils"],
  ["أنشطة ترفيهية", "خيارات ترفيهية تناسب الكبار والصغار لقضاء يوم مليء بالمرح.", "ferris-wheel"],
  ["أجواء هادئة", "بيئة نظيفة ومنظمة تساعدك على الاسترخاء والاستمتاع بإجازتك.", "waves"],
];

for (const [i, f] of facilities.entries()) {
  const existing = await db.facility.findFirst({ where: { title: f[0] } });
  const data = { title: f[0], text: f[1], iconKey: f[2], status: "published", sortOrder: i };
  if (existing) await db.facility.update({ where: { id: existing.id }, data });
  else await db.facility.create({ data });
}

const offers = [
  ["weekend", "عرض نهاية الأسبوع", "خصم خاص على الإقامة نهاية الأسبوع مع مزايا إضافية للعائلة.", "خصم 20%", "ticket", "احجز الآن", "/book"],
  ["family", "باقة العائلة", "إقامة مريحة مع جلسة خاصة ووجبات بأسعار مميزة.", "خصم 25%", "users", "احجز الآن", "/book"],
  ["winter", "عرض الموسم", "استمتع بإقامة هادئة وإطلالة بحرية مميزة بسعر خاص.", "خصم 30%", "snowflake", "احجز الآن", "/book"],
];

for (const [i, o] of offers.entries()) {
  await db.offer.upsert({
    where: { slug: o[0] },
    update: {
      name: o[1], title: o[1], desc: o[2], badge: o[3], iconKey: o[4],
      ctaLabel: o[5], ctaHref: o[6], status: "published", sortOrder: i,
    },
    create: {
      slug: o[0], name: o[1], title: o[1], desc: o[2], badge: o[3], iconKey: o[4],
      ctaLabel: o[5], ctaHref: o[6], status: "published", sortOrder: i,
    },
  });
}

const album = await db.galleryAlbum.upsert({
  where: { slug: "main" },
  update: { name: "معرض المنتزه", status: "published", sortOrder: 0 },
  create: { slug: "main", name: "معرض المنتزه", status: "published", sortOrder: 0 },
});

const gallery = [
  ["g1", "إطلالة البحر", false, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85'],
  ["g2", "أجواء الغروب", false, 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=85'],
  ["g3", "لحظات على الشاطئ", false, 'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1200&q=85'],
  ["g4", "جلسات مريحة", false, 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=85'],
  ["g5", "المرافق", false, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=85'],
  ["g6", "الاسترخاء", false, 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=85'],
  ["g7", "تجربة مميزة", false, 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=85'],
  ["g8", "أجواء المساء", false, 'https://images.unsplash.com/photo-1414609245224-afa02bfb3fda?auto=format&fit=crop&w=1200&q=85'],
  ["g9", "الطبيعة والبحر", false, 'https://images.unsplash.com/photo-1468581264429-2548ef9eb732?auto=format&fit=crop&w=1200&q=85'],
];

for (const [i, g] of gallery.entries()) {
  const existing = await db.galleryItem.findFirst({ where: { albumId: album.id, mediaUrl: g[3] } });
  const data = { albumId: album.id, mediaUrl: g[3], caption: g[1], isVideo: g[2], sortOrder: i };
  if (existing) await db.galleryItem.update({ where: { id: existing.id }, data });
  else await db.galleryItem.create({ data });
}

const sections = [
  {
    key: "hero",
    eyebrow: "الحُديدة • كورنيش البحر",
    title: "منتزه خليج الدولفين",
    text: "وجهتك المثالية للاسترخاء والمتعة على ساحل الحديدة. إقامة مريحة، جلسات بحرية، وخدمات متكاملة لعائلة تستحق الأفضل.",
    sortOrder: 0,
    config: {
      bgImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2200&q=85',
      primaryBtn: { label: "استكشف الغرف", href: "#rooms" },
      secondaryBtn: { label: "احجز الآن", href: "/book" },
    },
  },
  {
    key: "about",
    eyebrow: "عن المنتزه",
    title: "مكانك لقضاء يوم مختلف",
    text: "منتزه خليج الدولفين يجمع بين جمال البحر وراحة المكان ليمنحك تجربة استثنائية. هنا تبدأ الحكاية: أجواء هادئة، خدمات متكاملة، وذكريات جميلة تنتظر عائلتك.",
    sortOrder: 1,
    config: {
      image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1400&q=85',
      button: { label: "اعرف المزيد", href: "/about" },
      paragraphs: [
        "في منتزه خليج الدولفين نوفر لك تجربة تجمع بين الاسترخاء والترفيه في مكان واحد، مع اهتمام بالتفاصيل التي تجعل زيارتك مريحة ومميزة.",
        "سواء كنت تبحث عن إقامة هادئة، جلسة بحرية جميلة، أو يوم عائلي مليء بالمرح، ستجد في دولفين بارك ما يناسبك.",
      ],
    },
  },
  { key: "rooms", eyebrow: "الغرف والإقامات", title: "استمتع بإقامة مريحة على البحر", text: "غرف مجهزة بعناية لتمنحك الراحة والخصوصية مع إطلالة وأجواء مميزة.", sortOrder: 2, config: { count: 3 } },
  { key: "services", eyebrow: "الخدمات والأقسام", title: "كل التفاصيل في مكان واحد", text: "من الطعام والجلسات إلى الرحلات البحرية، نوفر لك تجربة متكاملة.", sortOrder: 3, config: { count: 8 } },
  { key: "facilities", eyebrow: "المرافق والأنشطة", title: "كل ما تحتاجه ليوم ممتع", text: "مرافق وخدمات مصممة لتجعل زيارتك أسهل وأكثر متعة.", sortOrder: 4, config: {} },
  {
    key: "why",
    eyebrow: "لماذا نحن",
    title: "لماذا يختارنا الزوار؟",
    text: "لأننا نهتم بالتفاصيل التي تصنع الفرق: موقع مميز، خدمة طيبة، وأجواء لا تُنسى.",
    sortOrder: 5,
    config: {
      points: [
        { title: "موقع مميز", text: "إطلالة بحرية رائعة على كورنيش الحديدة في أجواء منعشة.", iconKey: "waves" },
        { title: "مناسب للعائلات", text: "مساحات وجلسات وخدمات تناسب جميع أفراد العائلة.", iconKey: "heart" },
        { title: "خدمات متكاملة", text: "إقامة، طعام، جلسات، وأنشطة في مكان واحد.", iconKey: "sparkles" },
        { title: "سهولة الوصول", text: "موقع واضح وسهل الوصول مع دعم سريع للحجز والاستفسار.", iconKey: "map-pin" },
      ],
    },
  },
  { key: "gallery", eyebrow: "صور من المكان", title: "لمحات من أجواء دولفين بارك", text: "صور تعكس جمال المكان وتجربة الزوار في المنتزه.", sortOrder: 6, config: { albumSlug: "main", count: 3 } },
  { key: "offers", eyebrow: "العروض والباقات", title: "عروض مميزة لتجربة أفضل", text: "اختر الباقة المناسبة لك واستمتع بقيمة أكبر ووقت أجمل.", sortOrder: 7, config: {} },
  {
    key: "cta",
    eyebrow: "",
    title: "جاهز لزيارة دولفين بارك؟",
    text: "احجز إقامتك أو تواصل معنا الآن ودعنا نرتب لك تجربة مميزة.",
    sortOrder: 8,
    config: { primaryBtn: { label: "احجز الآن", href: "/book" }, secondaryBtn: { label: "تواصل معنا", href: "/contact" } },
  },
];

for (const s of sections) {
  await db.homeSection.upsert({
    where: { key: s.key },
    update: { eyebrow: s.eyebrow, title: s.title, text: s.text, sortOrder: s.sortOrder, visible: true, configJson: JSON.stringify(s.config) },
    create: { key: s.key, eyebrow: s.eyebrow, title: s.title, text: s.text, sortOrder: s.sortOrder, visible: true, configJson: JSON.stringify(s.config) },
  });
}

const pages = [
  ["home", "الرئيسية"],
  ["rooms", "الغرف"],
  ["services", "الخدمات"],
  ["facilities", "المرافق"],
  ["gallery", "المعرض"],
  ["offers", "العروض"],
  ["about", "من نحن"],
  ["contact", "تواصل معنا"],
  ["book", "احجز الآن"],
];
for (const [slug, title] of pages) {
  await db.page.upsert({
    where: { slug },
    update: { title, status: "published" },
    create: { slug, title, status: "published" },
  });
}

const nav = [
  ["الرئيسية", "/", 0],
  ["الغرف", "/rooms", 1],
  ["الخدمات", "/services", 2],
  ["المعرض", "/gallery", 3],
  ["العروض", "/offers", 4],
  ["من نحن", "/about", 5],
  ["تواصل معنا", "/contact", 6],
];
for (const [label, href, order] of nav) {
  const existing = await db.navItem.findFirst({ where: { href, location: "header" } });
  const data = { label, href, sortOrder: order, visible: true, location: "header" };
  if (existing) await db.navItem.update({ where: { id: existing.id }, data });
  else await db.navItem.create({ data });
}

const settings = {
  "site.name": "منتزه خليج الدولفين",
  "site.shortName": "دولفين بارك",
  "site.tagline": "وجهتك الترفيهية على كورنيش الحديدة",
  "map.embedUrl": "https://www.google.com/maps?q=14.7847149,42.9450447&z=17&output=embed",
  "map.linkUrl": "https://maps.app.goo.gl/mWtCVQqsBcDbdkx69",
  "map.address": "اليمن - الحديدة - كورنيش الحديدة",
  "map.hours": "يومياً من 8:00 صباحاً حتى 12:00 منتصف الليل",
  "contact.phone": "+967 777 777 777",
  "contact.email": "info@dolphinpark-ye.com",
  "social.whatsapp": "https://wa.me/967722215347",
  "social.instagram": "https://instagram.com/dolphinpark.ye",
  "social.facebook": "https://facebook.com/dolphinpark.ye",
  "social.youtube": "https://youtube.com/@dolphinpark.ye",
  "social.tiktok": "https://tiktok.com/@dolphinpark.ye",
};

for (const [key, value] of Object.entries(settings)) {
  await db.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
}

// Hero slides (optional but professional). Upsert-like by mediaUrl.
const slides = [
  { mediaUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2200&q=85', caption: "استمتع بإطلالة بحرية ساحرة", link: "/book", sortOrder: 0 },
  { mediaUrl: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=2200&q=85', caption: "إقامة مريحة وأجواء هادئة", link: "/rooms", sortOrder: 1 },
  { mediaUrl: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=2200&q=85', caption: "لحظات عائلية لا تُنسى", link: "/gallery", sortOrder: 2 },
];
for (const s of slides) {
  const existing = await db.heroSlide.findFirst({ where: { mediaUrl: s.mediaUrl } });
  const data = { ...s, status: "published" };
  if (existing) await db.heroSlide.update({ where: { id: existing.id }, data });
  else await db.heroSlide.create({ data });
}

console.log("seed complete");
await db.$disconnect();

