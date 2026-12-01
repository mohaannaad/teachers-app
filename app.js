/* =========================================================
   Teachers Syndicate — Mobile App (prototype logic)
   Demo login: 501 / 123
   ========================================================= */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app');
  const icon = (id, cls = 'ic') => `<svg class="${cls}"><use href="#i-${id}"/></svg>`;

  /* ---------------- Helpers ---------------- */
  const money = n => Number(n).toLocaleString('en-US') + ' ج.م';
  const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const fmtDate = d => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  const today = () => fmtDate(new Date());
  const inDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return fmtDate(d); };
  const YEAR = new Date().getFullYear();
  const simCode = id => `SIM-${id}-${Date.now().toString().slice(-12)}`;

  /* =========================================================
     DATA — mirrors the member portal (zyndicate). All values are
     demo data; in APEX each list comes from an Ajax process.
     ========================================================= */
  const SERVICES = [
    { id: 'renew', cat: 'sub', icon: 'refresh', title: 'تجديد الإشتراك السنوي', desc: 'راجع المستحقات وادفع اشتراك السنة أونلاين' },
    { id: 'new-batch', cat: 'sub', icon: 'user-plus', title: 'إشتراك دفعة جديدة', desc: 'طلب قيد عضوية جديدة في 10 خطوات' },
    { id: 'arrears', cat: 'sub', icon: 'alert', title: 'متأخرات الأعضاء', desc: 'استعلام وسداد المتأخرات المستحقة', soon: true },
    { id: 'certificate', cat: 'cert', icon: 'award', title: 'طلب شهادة', desc: 'قيد، مزاولة مهنة، حسن سير وسلوك وغيرها' },
    { id: 'verify', cat: 'cert', icon: 'shield', title: 'التحقق من الشهادات', desc: 'تأكد من صحة شهادة صادرة من النقابة', soon: true },
    { id: 'trips', cat: 'social', icon: 'sun', title: 'مصايف و رحلات', desc: 'رحلات ومصايف وعمرة بأسعار الأعضاء' },
    { id: 'aid', cat: 'social', icon: 'heart', title: 'طلبات الإعانات', desc: 'تقديم طلب إعانة اجتماعية أو صحية', soon: true },
    { id: 'pension', cat: 'social', icon: 'wallet', title: 'معاش الأعضاء', desc: 'متابعة واستعلام معاش العضو', soon: true },
    { id: 'heirs', cat: 'social', icon: 'users', title: 'معاش الورثة', desc: 'تقديم ومتابعة طلبات معاش الورثة', soon: true },
    { id: 'courses', cat: 'train', icon: 'book', title: 'الدورات التدريبية', desc: 'دورات مهنية ومهارات بأسعار حسب فئتك' },
    { id: 'facilities', cat: 'train', icon: 'building', title: 'تسجيل المنشآت', desc: 'تسجيل المدارس والمنشآت التعليمية', soon: true },
    { id: 'branches', cat: 'all', icon: 'pin', title: 'الفروع', desc: 'عناوين وأرقام النقابات الفرعية' },
  ];
  const CAT_NAMES = { sub: 'الاشتراكات', cert: 'الشهادات', social: 'الخدمات الاجتماعية', train: 'التدريب والمنشآت', all: 'عام' };

  /* ----- Certificates ----- */
  const CERT_TYPES = [
    'شهادة استشاري / خبير استشاري', 'شهادة مزاولة المهنة', 'شهادة منح واستخراج ترخيص', 'شهادة حسن سير وسلوك',
    'شهادة القيد وجاري القيد', 'شهادة للأحوال المدنية', 'شهادة خبرة موثقة من وزارة التربية والتعليم',
  ];
  const CERT_DESC = { 'شهادة القيد وجاري القيد': 'شهادة تفيد قيد العضو بسجلات النقابة واستمرار قيده' };
  const CERT_FEES = { ar: 60, en: 90, both: 150 };          // per language (same for all types in demo data)
  const CERT_LANGS = { ar: 'عربي', en: 'إنجليزي', both: 'اللغتين' };
  const CERT_DOCS = [
    { name: 'مستند الموقف من التجنيد (للذكور)', req: true },
    { name: 'أصل المؤهل الدراسي (الأصل للاطلاع + صورة)', req: false },
  ];
  const CERT_CONDS = [
    'أن يكون طالب الشهادة عضوًا عاملًا مسددًا لاشتراك السنة الحالية',
    'سداد رسوم الشهادة بعد تقديم الطلب ورفع المستندات، وقبل مراجعة النقابة',
    'إرفاق صورة بطاقة الرقم القومي وصورة شخصية حديثة',
    'ألا يكون العضو موقوفًا أو عليه مخالفة تأديبية سارية',
    'تصدر الشهادة خلال 5 أيام عمل من تاريخ استيفاء المستندات',
    'مدة صلاحية الشهادة سنة من تاريخ الإصدار',
  ];
  const DEST_TYPES = ['جهات حكومية', 'جهات خاصة', 'دولة', 'جهة سيادية'];
  const DESTS = { 'جهات حكومية': ['وزارة الصحة والسكان', 'وزارة الخارجية', 'وزارة التعليم العالي والبحث العلمي', 'هيئة الرعاية الصحية', 'المجلس الصحي المصري'] };
  const DELIVERY = ['تحميل إلكتروني', 'التوصيل', 'الاستلام من مقر النقابة'];

  /* ----- Trips (portal: announcments) ----- */
  const STD_TRIP_CONDS = ['الحجز بأسبقية السداد حتى اكتمال الأماكن', 'المرافق يُحاسب بسعر غير العضو', 'الأطفال أقل من 6 سنوات بنصف السعر', 'الالتزام بموعد التجمع، ولا يُرد المبلغ عند التأخر'];
  const UMRAH_CONDS = ['أن يكون العضو مسددًا لاشتراك السنة الحالية', 'ألا تقل مدة القيد عن 3 سنوات', 'جواز سفر ساري لمدة 6 أشهر على الأقل', 'ممنوع الأطفال'];
  const SUMMER_CONDS = ['أن يكون العضو مسددًا لاشتراك السنة الحالية', 'فوج واحد فقط لكل عضو في الموسم', 'الحد الأقصى لعدد الأفراد في الوحدة 6 أفراد', 'يُدفع تأمين يُرد عند تسليم الوحدة بدون تلفيات', 'لا يجوز التنازل عن الحجز أو تأجير الوحدة للغير'];
  const TRIPS = [
    { id: 1, title: 'رحلة الأقصر وأسوان 4 ليالٍ', dest: 'الأقصر وأسوان', from: '18/12/2026', to: '22/12/2026', bookFrom: '12/11/2026', bookTo: '12/11/2026', seats: 45, open: false, conds: STD_TRIP_CONDS,
      options: [{ n: 'غرفة ثلاثية', m: 6500, c: 7500, x: 8500, left: 0 }, { n: 'غرفة ثنائية', m: 7500, c: 8500, x: 9500, left: 0 }, { n: 'غرفة فردية', m: 9500, c: 10500, x: 11500, left: 0 }] },
    { id: 3, title: 'رحلة الإسكندرية 3 ليالٍ', dest: 'الإسكندرية', from: '25/12/2026', to: '28/12/2026', bookFrom: '12/11/2026', bookTo: '05/12/2026', seats: 40, open: true, conds: STD_TRIP_CONDS,
      options: [{ n: 'غرفة ثلاثية', m: 3800, c: 4500, x: 5200, left: 23 }, { n: 'غرفة ثنائية', m: 4500, c: 5200, x: 5900, left: 16 }] },
    { id: 4, title: 'رحلة شرم الشيخ 4 ليالٍ', dest: 'شرم الشيخ', from: '14/01/2027', to: '18/01/2027', bookFrom: '22/11/2026', bookTo: '05/01/2027', seats: 40, open: true, conds: STD_TRIP_CONDS,
      options: [{ n: 'غرفة ثلاثية', m: 9500, c: 10500, x: 11800, left: 21 }, { n: 'غرفة ثنائية', m: 11000, c: 12000, x: 13500, left: 14 }] },
    { id: 6, title: 'عمرة شعبان 10 أيام', dest: 'مكة المكرمة والمدينة المنورة', from: '12/01/2027', to: '22/01/2027', bookFrom: '15/11/2026', bookTo: '05/12/2026', seats: 40, open: true, umrah: true, conds: UMRAH_CONDS,
      options: [{ n: 'غرفة رباعية', m: 38000, c: 41000, x: 44000, left: 12 }, { n: 'غرفة ثلاثية', m: 40000, c: 43000, x: 46000, left: 15 }, { n: 'غرفة ثنائية', m: 44000, c: 47000, x: 50000, left: 8 }] },
    { id: 9, title: 'مصيف رأس البر 7 ليالٍ', dest: 'رأس البر', from: '04/07/2027', to: '11/07/2027', bookFrom: '01/11/2026', bookTo: '25/04/2027', seats: 18, open: true, unit: true, conds: SUMMER_CONDS,
      options: [{ n: 'شقة غرفتين (6 أفراد) - سعر الوحدة للأسبوع', m: 4200, c: null, x: 6300, dep: 1000, left: 10 }, { n: 'شقة 3 غرف (8 أفراد) - سعر الوحدة للأسبوع', m: 5600, c: null, x: 8400, dep: 1500, left: 8 }] },
    { id: 10, title: 'مصيف مرسى مطروح 7 ليالٍ', dest: 'مرسى مطروح', from: '18/07/2027', to: '25/07/2027', bookFrom: '01/11/2026', bookTo: '25/04/2027', seats: 16, open: true, unit: true, conds: SUMMER_CONDS,
      options: [{ n: 'شاليه غرفتين (4 أفراد) - سعر الوحدة للأسبوع', m: 5200, c: null, x: 7800, dep: 1000, left: 9 }, { n: 'شاليه 3 غرف (6 أفراد) - سعر الوحدة للأسبوع', m: 6800, c: null, x: 10200, dep: 1500, left: 7 }] },
    { id: 11, title: 'مصيف الغردقة 5 ليالٍ', dest: 'الغردقة', from: '08/08/2027', to: '13/08/2027', bookFrom: '01/11/2026', bookTo: '25/05/2027', seats: 50, open: true, conds: SUMMER_CONDS,
      options: [{ n: 'غرفة ثلاثية - سعر الفرد', m: 8200, c: 9200, x: 10500, left: 30 }, { n: 'غرفة ثنائية - سعر الفرد', m: 9500, c: 10500, x: 12000, left: 20 }] },
  ];
  const RELATIONS = ['زوج / زوجة', 'ابن / ابنة', 'أب / أم', 'أخ / أخت', 'أخرى'];

  /* ----- Courses (portal: 550 / 552 / 556 / courses_requests) ----- */
  const COURSE_DOCS = [
    { name: 'صورة بطاقة الرقم القومي سارية', note: 'وجه وظهر البطاقة في ملف واحد', req: true },
    { name: 'صورة شخصية حديثة', req: true },
    { name: 'صورة كارنيه النقابة', note: 'للأعضاء', req: false },
    { name: 'صورة المؤهل الدراسي', note: 'لغير الأعضاء', req: false },
    { name: 'كارنيه الطالب ساري', note: 'لفئة الطلاب', req: false },
    { name: 'شهادة خبرة', note: 'للدورات المتقدمة', req: false },
    { name: 'خطاب ترشيح من جهة العمل', note: 'لو الترشيح من جهة العمل', req: false },
  ];
  const COURSES = [
    { id: 4, cat: 'مهنية وتخصصية', title: 'إدارة المعامل ونظام الاعتماد ISO/IEC 17025', batch: 'دفعة ديسمبر 2026', provider: 'المركز القومي للبحوث', from: '05/12/2026', to: '19/12/2026', mode: 'حضوري - المركز القومي للبحوث - قاعة التدريب', hours: 24, lectures: 6, days: 'السبت - الاثنين', time: 'من 10:00 إلى 14:00', trainer: 'د. أحمد سامي', cert: 'شهادة معتمدة', attend: '80%', regFrom: '15/11/2026', regTo: '04/12/2026', seats: 30, desc: 'متطلبات المواصفة ISO/IEC 17025 وإعداد المعامل للاعتماد.', prices: { grad: 1300, student: 1200, member: 1800, non: 2600 } },
    { id: 5, cat: 'حاسب آلي', title: 'الرخصة الدولية لقيادة الحاسب ICDL', batch: 'دفعة ديسمبر 2026', provider: 'معهد تكنولوجيا المعلومات ITI', from: '06/12/2026', to: '13/01/2027', mode: 'حضوري - معمل الحاسب الآلي - مقر النقابة العامة', hours: 60, lectures: 15, days: 'الأحد - الأربعاء', time: 'من 16:00 إلى 20:00', trainer: 'م. منى عبد العزيز', cert: 'شهادة دولية', attend: '75%', regFrom: '15/11/2026', regTo: '05/12/2026', seats: 25, desc: 'الوحدات السبع للرخصة الدولية مع اختبارات تجريبية.', prices: { grad: 2000, student: 1800, member: 2400, non: 3200 } },
    { id: 6, cat: 'تعليم مستمر', title: 'التحليل الإحصائي SPSS ومنهجية البحث العلمي', batch: 'دفعة ديسمبر 2026 - أونلاين', provider: 'أكاديمية البحث العلمي والتكنولوجيا', from: '08/12/2026', to: '22/12/2026', mode: 'أونلاين', hours: 20, lectures: 5, days: 'الثلاثاء - الخميس', time: 'من 18:00 إلى 22:00', trainer: 'د. سارة إبراهيم يوسف', cert: 'شهادة حضور', attend: '75%', regFrom: '20/11/2026', regTo: '05/12/2026', seats: 50, desc: 'تصميم البحث، جمع البيانات وتحليلها إحصائياً وكتابة النتائج والنشر العلمي', prices: { grad: 900, student: 800, member: 1200, non: 1800 } },
    { id: 7, cat: 'إدارية ومهارات', title: 'إدارة المشروعات الاحترافية PMP', batch: 'دفعة ديسمبر 2026 - مدمج', provider: 'الأكاديمية الوطنية للتدريب', from: '12/12/2026', to: '09/01/2027', mode: 'مدمج - قاعة المؤتمرات - مقر النقابة العامة', hours: 35, lectures: 10, days: 'الجمعة - السبت', time: 'من 10:00 إلى 13:30', trainer: 'م. خالد فاروق', cert: 'شهادة 35 PDU', attend: '80%', regFrom: '20/11/2026', regTo: '10/12/2026', seats: 35, desc: 'التحضير لاختبار PMP وفق دليل PMBOK.', prices: { grad: 5000, student: 5000, member: 6000, non: 8000 } },
    { id: 8, cat: 'مهنية وتخصصية', title: 'سلامة الغذاء HACCP و ISO 22000', batch: 'دفعة يناير 2027', provider: 'جامعة القاهرة - كلية العلوم', from: '09/01/2027', to: '23/01/2027', mode: 'حضوري - مدرج كلية العلوم - جامعة القاهرة', hours: 24, lectures: 6, days: 'السبت - الثلاثاء', time: 'من 11:00 إلى 15:00', trainer: 'د. هالة منصور', cert: 'شهادة معتمدة', attend: '80%', regFrom: '01/12/2026', regTo: '05/01/2027', seats: 40, desc: 'مبادئ نظام HACCP ومتطلبات المواصفة ISO 22000.', prices: { grad: 1600, student: 1500, member: 2000, non: 2800 } },
  ];
  const COURSE_CONDS = ['متاحة للأعضاء وغير الأعضاء', 'سداد اشتراك النقابة للعام الحالي'];
  const PRICE_CATS = { grad: 'حديث التخرج', student: 'طالب', member: 'عضو مسدد', non: 'غير عضو' };

  /* ----- Branches (portal: syndicates-sub) ----- */
  const BRANCHES = [
    { name: 'نقابة المعلمين الفرعية بالقاهرة', addr: '27 شارع القصر العيني أمام معهد التغذية', phones: ['0023636366', '0023652008'], mobile: '01001676472', email: 'info@zahatechs.com' },
    { name: 'نقابة المعلمين الفرعية بالجيزة', addr: 'شارع الهرم – الطالبية', phones: ['0235861200'], mobile: '01001676473', email: 'info@zahatechs.com' },
    { name: 'نقابة المعلمين الفرعية بالإسكندرية', addr: 'طريق الحرية – الشاطبي', phones: ['034865210'], mobile: '01001676474', email: 'info@zahatechs.com' },
    { name: 'نقابة المعلمين الفرعية بالمنيا', addr: 'كورنيش النيل – المنيا', phones: ['0862364512'], mobile: '01001676475', email: 'info@zahatechs.com' },
  ];

  /* ----- New member registration ----- */
  const GOV = { '01': 'القاهرة', '02': 'الإسكندرية', '03': 'بورسعيد', '04': 'السويس', '11': 'دمياط', '12': 'الدقهلية', '13': 'الشرقية', '14': 'القليوبية', '15': 'كفر الشيخ', '16': 'الغربية', '17': 'المنوفية', '18': 'البحيرة', '19': 'الإسماعيلية', '21': 'الجيزة', '22': 'بني سويف', '23': 'الفيوم', '24': 'المنيا', '25': 'أسيوط', '26': 'سوهاج', '27': 'قنا', '28': 'أسوان', '29': 'الأقصر', '31': 'البحر الأحمر', '32': 'الوادي الجديد', '33': 'مطروح', '34': 'شمال سيناء', '35': 'جنوب سيناء', '88': 'خارج الجمهورية' };
  const NB_STEPS = ['التحقق', 'البيانات الشخصية', 'إثبات الشخصية', 'المؤهل والعمل', 'التواصل', 'الصورة', 'المراجعة', 'المستندات', 'الدفع', 'الإيصال'];
  const NB_FEES = [['رسوم القيد', 500], ['اشتراك السنة الأولى', 1200], ['رسوم إصدار الكارنيه', 70]];

  /* =========================================================
     STATE — what the logged-in member sees (demo member 501)
     ========================================================= */
  const S = {
    member: { name: 'محمد أحمد علي', latin: 'MOHAMED AHMED ALI', no: '501', branch: 'القاهرة', type: 'عضو عامل', since: '2014' },
    lastPaid: 2024, renewYear: YEAR,
    dues: [['اشتراك سنوي', 1, 1200], ['غرامة تأخير', 1, 100], ['رسوم تجديد كارنيه', 1, 70], ['اشتراكات سنوات سابقة', 1, 1200]],
    seq: { receipt: 61, cert: 29, trip: 3, course: 13, nb: 140 },
    receipts: [
      { no: 'P-2024/311', type: 'إيصال تجديد الإشتراك', date: '12/02/2024', items: [['اشتراك سنوي', 1, 1200], ['رسوم تجديد كارنيه', 1, 70]], ref: 'SIM-501-20240212', extra: [] },
    ],
    payments: [],
    certs: [
      { id: 'c0', no: '17/2026', date: '05/10/2026', type: 'شهادة مزاولة المهنة', lang: 'ar', destType: 'جهات حكومية', dest: 'وزارة الخارجية', delivery: 'تحميل إلكتروني', status: 'ready', docs: CERT_DOCS.map(d => ({ ...d, file: { name: 'document.pdf' } })) },
    ],
    courses: [
      { id: 'k0', no: '11/2026', date: '24/11/2026', courseId: 7, cat: 'member', status: 'pay', docs: COURSE_DOCS.map((d, i) => ({ ...d, file: i < 2 ? { name: 'file.pdf' } : null })) },
    ],
    trips: [],
  };
  const isPaid = () => S.lastPaid >= S.renewYear;
  const duesTotal = () => S.dues.reduce((a, [, q, v]) => a + q * v, 0);
  const nextReceiptNo = () => `P-${YEAR}/${S.seq.receipt++}`;
  const memberCat = () => (isPaid() ? 'member' : 'non');

  /* ---------------- Logo fallback ---------------- */
  $$('img.logo-img').forEach(img => {
    const fallback = () => {
      const f = document.createElement('div');
      f.className = img.className + ' logo-fallback';
      f.textContent = 'ن.م';
      img.replaceWith(f);
    };
    if (img.complete && !img.naturalWidth) fallback();
    else img.addEventListener('error', fallback, { once: true });
  });

  /* ---------------- Screen navigation ---------------- */
  const stack = [];          // pushed detail screens
  let current = 'splash';

  function setTopTone(name) {
    const dark = ['splash', 'login'].includes(name) || (name === 'shell' && activeTab === 'profile');
    app.classList.toggle('dark-top', dark);
  }

  function showRoot(name) {
    $$('.screen').forEach(s => s.classList.remove('is-active', 'is-behind'));
    const el = $(`[data-screen="${name}"]`);
    el.classList.add('is-active');
    stack.length = 0;
    current = name;
    setTopTone(name);
  }

  function push(name) {
    const el = $(`[data-screen="${name}"]`);
    if (!el) return;
    const prev = stack.length ? $(`[data-screen="${stack.at(-1)}"]`) : $('[data-screen="shell"]');
    prev.classList.add('is-behind');
    // restart reveal animations
    $$('.reveal', el).forEach(r => { r.style.animation = 'none'; r.offsetHeight; r.style.animation = ''; });
    el.querySelector('.d-body')?.scrollTo(0, 0);
    el.style.zIndex = 10 + stack.length;   // newest screen always on top, whatever its DOM order
    requestAnimationFrame(() => el.classList.add('is-active'));
    stack.push(name);
    app.classList.remove('dark-top');
    onEnter(name, el);
  }

  function back() {
    const name = stack.pop();
    if (!name) return;
    $(`[data-screen="${name}"]`).classList.remove('is-active');
    const prev = stack.length ? $(`[data-screen="${stack.at(-1)}"]`) : $('[data-screen="shell"]');
    prev.classList.remove('is-behind');
    prev.classList.add('is-active');
    if (!stack.length) { setTopTone('shell'); refreshShell(); }
    else rerender(stack.at(-1));
  }

  function popAll() {
    while (stack.length) back();
  }

  /* ---------------- Tabs ---------------- */
  let activeTab = 'home';
  function goTab(name, opts = {}) {
    popAll();
    activeTab = name;
    $$('.tab').forEach(t => t.classList.toggle('is-active', t.dataset.tab === name));
    $$('.bnav-item').forEach(b => b.classList.toggle('is-on', b.dataset.tabGo === name));
    moveNavIndicator();
    const tab = $(`.tab[data-tab="${name}"]`);
    $$('.reveal', tab).forEach(r => { r.style.animation = 'none'; r.offsetHeight; r.style.animation = ''; });
    if (name === 'services') renderServices();
    if (name === 'requests') setSeg(opts.seg || currentSeg);
    if (name === 'home') refreshShell();
    setTopTone('shell');
  }

  function moveNavIndicator() {
    const on = $('.bnav-item.is-on');
    const ind = $('#bnavInd');
    if (!on || !ind) return;
    const nav = $('#bnav').getBoundingClientRect();
    const r = on.getBoundingClientRect();
    ind.style.transform = app.classList.contains('wide')
      ? `translateY(${r.top - nav.top + r.height / 2 - 9}px)`   // side rail (tablet / landscape)
      : `translateX(${r.left - nav.left + r.width / 2 - 9}px)`; // bottom bar (phone portrait)
  }

  /* Responsive classes from the app's own size (works inside the desktop frame too) */
  function updateLayout() {
    const w = app.clientWidth, h = app.clientHeight;
    app.classList.toggle('wide', w >= 600);
    app.classList.toggle('xwide', w >= 900);
    app.classList.toggle('short', w > h && h < 500);
    requestAnimationFrame(moveNavIndicator);
  }
  updateLayout();
  if ('ResizeObserver' in window) new ResizeObserver(updateLayout).observe(app);
  window.addEventListener('resize', updateLayout);
  window.addEventListener('orientationchange', () => setTimeout(updateLayout, 150));

  /* ---------------- Splash → Login ---------------- */
  setTopTone('splash');
  setTimeout(() => {
    const login = $('[data-screen="login"]');
    showRoot('login');
    login.classList.add('fade-in');
  }, 2700);

  /* ---------------- Login ---------------- */
  $('#loginForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    const btn = $('#loginBtn');
    const err = $('#loginError');
    err.textContent = '';
    btn.classList.add('is-loading');
    setTimeout(() => {
      btn.classList.remove('is-loading');
      if (f.username.value.trim() === '501' && f.password.value === '123') {
        enterApp();
      } else {
        err.textContent = 'رقم القيد أو كلمة المرور غير صحيحة';
        f.classList.remove('shake'); f.offsetHeight; f.classList.add('shake');
      }
    }, 1100);
  });

  $('[data-toggle-pwd]').addEventListener('click', () => {
    const p = $('#pwd');
    p.type = p.type === 'password' ? 'text' : 'password';
  });

  $('[data-bio]').addEventListener('click', () => {
    toast('جارِ التحقق من البصمة...');
    setTimeout(enterApp, 1200);
  });

  function enterApp() {
    showRoot('shell');
    goTab('home');
    setTimeout(moveNavIndicator, 60);
    toast('أهلاً بك أ. محمد 👋');
  }

  /* ---------------- Greeting ---------------- */
  const h = new Date().getHours();
  $('#greeting').textContent = h < 12 ? 'صباح الخير ☀️' : h < 18 ? 'مساء النور 🌤️' : 'مساء الخير 🌙';

  /* ---------------- Counters ---------------- */
  function runCounters() {
    $$('[data-count]').forEach(el => {
      const end = +el.dataset.count;
      const t0 = performance.now();
      const dur = 900;
      const tick = t => {
        const p = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  /* ---------------- QR (decorative) ---------------- */
  function buildQR(el, seed = 501) {
    const N = 21;
    let s = seed;
    const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const finder = (x, y, ox, oy) => {
      const dx = x - ox, dy = y - oy;
      if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return null;
      return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
    };
    let html = '';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let v = finder(x, y, 0, 0) ?? finder(x, y, N - 7, 0) ?? finder(x, y, 0, N - 7);
      if (v === null) {
        const nearFinder = (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
        v = nearFinder ? false : rnd() > .52;
      }
      html += `<i class="${v ? '' : 'o'}"></i>`;
    }
    el.innerHTML = html;
  }
  buildQR($('#qrBox'));

  $('#mcard').addEventListener('click', () => $('#mcard').classList.toggle('is-flipped'));

  /* ---------------- Services ---------------- */
  let svcCat = 'all';
  let svcView = 'list';
  try { svcView = localStorage.getItem('svcView') || 'list'; } catch (e) {}
  function setView(v) {
    svcView = v;
    try { localStorage.setItem('svcView', v); } catch (e) {}
    $('#viewToggle').classList.toggle('is-grid', v === 'grid');
    $$('#viewToggle button').forEach(b => b.classList.toggle('is-on', b.dataset.view === v));
    renderServices();
  }
  $('#viewToggle').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.view !== svcView) setView(b.dataset.view); });
  $('#viewToggle').classList.toggle('is-grid', svcView === 'grid');
  $$('#viewToggle button').forEach(b => b.classList.toggle('is-on', b.dataset.view === svcView));
  function renderServices() {
    const q = $('#svcSearch').value.trim();
    const list = SERVICES.filter(s => (svcCat === 'all' || s.cat === svcCat) && (!q || s.title.includes(q) || s.desc.includes(q)));
    if (!list.length) { $('#svcList').innerHTML = `<div class="empty">لا توجد خدمات مطابقة لبحثك</div>`; return; }
    const groups = {};
    list.forEach(s => (groups[s.cat] ||= []).push(s));
    let i = 0, html = '';
    Object.entries(groups).forEach(([cat, items]) => {
      if (svcCat === 'all') html += `<h5 class="svc-group-title">${CAT_NAMES[cat]}</h5>`;
      if (svcView === 'grid') html += '<div class="svc-grid">';
      items.forEach(s => {
        html += `<button class="svc ${s.soon ? 'is-soon' : ''}" style="--i:${i++}" ${s.soon ? `data-soon="${s.title}"` : `data-push="${s.id}"`}>
          <span class="tile">${icon(s.icon)}</span>
          <span class="rc-body"><b>${s.title}</b><small>${s.desc}</small></span>
          ${s.soon ? '<span class="pill pill-soon">قريباً</span>' : icon('chev-l', 'ic arrow')}
        </button>`;
      });
      if (svcView === 'grid') html += '</div>';
    });
    html += '<div class="tab-bottom-space"></div>';
    $('#svcList').innerHTML = html;
  }
  $('#svcSearch').addEventListener('input', renderServices);
  $('#svcChips').addEventListener('click', e => {
    const c = e.target.closest('.chip'); if (!c) return;
    $$('.chip', $('#svcChips')).forEach(x => x.classList.toggle('is-on', x === c));
    svcCat = c.dataset.cat;
    renderServices();
  });

  /* =========================================================
     FLOWS — render engine for the dynamic detail screens.
     Each screen: RENDER[name](ctx) → { title?, body, foot?, grid?, after? }
     ========================================================= */
  const CTX = {};
  const scr = name => $(`[data-screen="${name}"]`);
  const top = () => stack.at(-1);

  function render(name) {
    const R = RENDER[name];
    const el = scr(name);
    if (!R || !el) return;
    const out = R(CTX[name] || (CTX[name] = {})) || {};
    if (out.title) el.querySelector('[data-title]').textContent = out.title;
    const body = el.querySelector('[data-body]');
    const keep = body.scrollTop;
    body.innerHTML = out.body || '';
    body.classList.toggle('grid2', !!out.grid);
    [...body.children].forEach((c, i) => { if (!c.classList.contains('tcard') && !c.classList.contains('bcard')) { c.classList.add('reveal'); c.style.setProperty('--i', Math.min(i, 10)); } });
    const foot = el.querySelector('[data-foot]');
    foot.innerHTML = out.foot || '';
    foot.hidden = !out.foot;
    if (out.keepScroll) body.scrollTop = keep;
    out.after && out.after(el);
  }
  function rerender(name = top()) {           // refresh in place (no entry animation)
    if (!name) return refreshShell();
    const el = scr(name);
    render(name);
    $$('.reveal', el).forEach(r => { r.style.animation = 'none'; r.style.opacity = 1; r.style.transform = 'none'; });
  }
  function onEnter(name) { render(name); }
  function open(name, ctx = {}) { CTX[name] = ctx; navPush(name); }

  /* Replace the top `n` screens with a new one (e.g. payment → receipt) */
  function navReplace(n, name, ctx = {}) {
    CTX[name] = ctx;
    for (let i = 0; i < n; i++) {
      const nm = stack.pop();
      scr(nm).classList.remove('is-active', 'is-behind');
    }
    if (!stack.length) refreshShell(); else rerender(stack.at(-1));
    push(name);
    if (n > 1) { suppressPop = true; pendingTabPush = false; history.go(-(n - 1)); }
  }

  /* ---------- small UI builders ---------- */
  const F = {
    field: (label, inner, o = {}) => `<label class="field ${o.full ? 'full' : ''}"><span class="field-label ${o.req ? 'req' : ''}">${label}</span><div class="field-box">${inner}</div>${o.hint ? `<span class="field-hint">${o.hint}</span>` : ''}</label>`,
    input: (name, o = {}) => `<input name="${name}" type="${o.type || 'text'}" value="${esc(o.value ?? '')}" placeholder="${esc(o.ph || '')}" ${o.ro ? 'readonly' : ''} ${o.mode ? `inputmode="${o.mode}"` : ''} ${o.max ? `maxlength="${o.max}"` : ''} ${o.dir ? `dir="${o.dir}"` : ''} ${o.chg ? `data-chg="${o.chg}"` : ''}/>`,
    select: (name, opts, value = '', o = {}) => `<select name="${name}" ${o.chg ? `data-chg="${o.chg}"` : ''} ${o.ro ? 'disabled' : ''}>${o.ph !== false ? `<option value="">${o.ph || 'اختر'}</option>` : ''}${opts.map(x => { const [v, t] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(v)}" ${String(v) === String(value) ? 'selected' : ''}>${t}</option>`; }).join('')}</select>${icon('chev-l', 'ic sel-ic')}`,
    seg: (name, opts, value, chg) => `<div class="seg-choice">${opts.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}" ${v === value ? 'checked' : ''} ${chg ? `data-chg="${chg}"` : ''}/><span>${t}</span></label>`).join('')}</div>`,
    check: (name, label, on) => `<label class="check" data-check="${name}"><input type="checkbox" name="${name}" ${on ? 'checked' : ''}/><span class="check-box"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></span>${label}</label>`,
    ta: (name, ph, v = '') => `<textarea class="ta" name="${name}" placeholder="${ph}">${esc(v)}</textarea>`,
    banner: (kind, ic, html) => `<div class="banner banner-${kind}">${icon(ic)}<div>${html}</div></div>`,
    info: pairs => `<div class="info-grid">${pairs.map(([k, v]) => `<div class="info"><small>${k}</small><b>${v}</b></div>`).join('')}</div>`,
    kv: pairs => pairs.map(([k, v]) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`).join(''),
    total: (label, amount) => `<div class="foot-total"><small>${label}</small><b>${money(amount)}</b></div>`,
    conds: (title, list, openIt) => `<details class="collapse" ${openIt ? 'open' : ''}><summary>${icon('file', 'ic')}<span>${title}</span>${icon('chev-l')}</summary><div class="collapse-body"><ol class="conds">${list.map(c => `<li>${c}</li>`).join('')}</ol></div></details>`,
    head: (small, title, metaArr = [], pill = '') => `<div class="head-card"><small>${small}</small><h4>${title}</h4>${metaArr.length ? `<div class="head-meta">${metaArr.map(([ic, t]) => `<span>${icon(ic)}${t}</span>`).join('')}</div>` : ''}${pill}</div>`,
    empty: (ic, text, btn = '') => `<div class="empty-box">${icon(ic)}<p>${text}</p>${btn}</div>`,
    track: (steps, cur, cls = 'track') => `<div class="${cls}">${steps.map((s, i) => `<div class="t ${i < cur ? 'done' : i === cur ? 'on' : ''}"><i>${i < cur ? '✓' : i + 1}</i>${s}</div>`).join('')}</div>`,
  };
  const formOf = name => scr(name).querySelector('[data-body]');
  const val = (root, n) => { const el = root.querySelector(`[name="${n}"]`); if (!el) return ''; if (el.type === 'checkbox') return el.checked; if (el.type === 'radio') return root.querySelector(`[name="${n}"]:checked`)?.value || ''; return el.value.trim(); };
  function requireFields(root, names) {
    let ok = true;
    names.forEach(n => {
      const el = root.querySelector(`[name="${n}"]`);
      if (!el) return;
      const bad = el.type === 'checkbox' ? !el.checked : !el.value.trim();
      const box = el.type === 'checkbox' ? el.closest('.check') : (el.closest('.field-box') || el);
      box.classList.toggle('invalid', bad);
      if (bad) ok = false;
    });
    if (!ok) {
      toast('برجاء استكمال الحقول المطلوبة');
      root.querySelector('.invalid')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return ok;
  }
  document.addEventListener('input', e => { e.target.closest('.invalid')?.classList.remove('invalid'); e.target.closest('.field-box')?.classList.remove('invalid'); });

  /* ---------- status maps ---------- */
  const ST = {
    cert: { docs: ['بانتظار المستندات', 'warn'], pay: ['بانتظار الدفع', 'or'], review: ['قيد المراجعة', 'navy'], ready: ['جاهزة للاستلام', 'ok'] },
    course: { draft: ['مسودة', 'navy'], review: ['قيد المراجعة', 'warn'], pay: ['بانتظار الدفع', 'or'], accepted: ['مقبول', 'ok'], cancelled: ['ملغي', 'bad'] },
    trip: { draft: ['مسودة', 'navy'], pay: ['بانتظار الدفع', 'or'], confirmed: ['مؤكد (تم الدفع)', 'ok'], cancelled: ['ملغي', 'bad'] },
  };
  const pill = (map, s, light) => { const [t, k] = ST[map][s]; return `<span class="pill ${light ? 'pill-light' : 'pill-' + k}"><i></i>${t}</span>`; };

  /* ---------- receipts & payments ---------- */
  function addReceipt(type, items, extra = [], ref) {
    const r = { no: nextReceiptNo(), type, date: today(), items, extra, ref: ref || simCode(S.member.no) };
    S.receipts.unshift(r);
    return r;
  }
  const rTotal = r => r.items.reduce((a, [, q, v]) => a + q * v, 0);
  function paperHTML(r) {
    return `<div class="paper">
      <div class="paper-head"><div class="org">نقابة المعلمين — النقابة العامة</div><h4>${r.type}</h4><span class="no">${r.no}</span></div>
      ${F.kv([['التاريخ', r.date], ['رقم العضوية', S.member.no], ['اسم العضو', S.member.name], ['اسم الدافع', S.member.name], ...r.extra, ['مرجع الدفع', `<span dir="ltr">${r.ref}</span>`], ['الحالة', '<span class="pill pill-ok">مدفوع</span>']])}
      <table class="tbl"><thead><tr><th>البند</th><th class="num">القيمة</th><th class="num">العدد</th><th class="num">الإجمالي</th></tr></thead><tbody>
        ${r.items.map(([n, q, v]) => `<tr><td>${n}</td><td class="num">${v.toLocaleString('en-US')}</td><td class="num">${q}</td><td class="num">${(q * v).toLocaleString('en-US')}</td></tr>`).join('')}
        <tr class="total"><td colspan="3">الإجمالي (جنيه)</td><td class="num">${rTotal(r).toLocaleString('en-US')}</td></tr></tbody></table>
      <div class="paper-foot"><span>توقيع المستلم</span><span>الختم</span></div>
      <p class="paper-note">إيصال إلكتروني صادر من بوابة النقابة — تاريخ الطباعة ${today()}</p>
    </div>`;
  }
  let PAY = null;
  /* opens the (simulated) payment gateway — mirrors the portal's test gateway */
  function startPay(o) { PAY = { ...o, code: simCode(S.member.no) }; open('pay', {}); }
  function recordPayment(ok) { S.payments.unshift({ service: PAY.service || PAY.title, amount: PAY.amount, date: today(), ok }); }

  /* ---------- documents (upload with type/size check) ---------- */
  const DOC_HOLDERS = { cert: id => S.certs.find(c => c.id === id), course: id => S.courses.find(c => c.id === id), nb: () => S.nb };
  let pendingDoc = null;
  function docsHTML(scope, id, docs, editable) {
    return `<div class="docs">${docs.map((d, i) => `
      <div class="doc">
        <span class="tile">${icon(d.file ? 'check' : 'file')}</span>
        <div class="rc-body"><b>${d.name}</b>
          <small><span class="pill ${d.req ? 'pill-req' : 'pill-opt'}" style="padding:1px 8px">${d.req ? 'إجباري' : 'اختياري'}</span> ${d.note ? '· ' + d.note : ''}</small>
          <small class="doc-st ${d.file ? 'ok' : 'no'}">${d.file ? '✓ تم الرفع · ' + esc(d.file.name) : '✗ لم يُرفع'}</small>
        </div>
        ${editable ? `<div class="doc-actions">${d.file
          ? `<button data-act="doc-view" data-scope="${scope}" data-id="${id}" data-i="${i}">عرض</button><button data-act="doc-up" data-scope="${scope}" data-id="${id}" data-i="${i}">استبدال</button><button class="del" data-act="doc-del" data-scope="${scope}" data-id="${id}" data-i="${i}">حذف</button>`
          : `<button class="up" data-act="doc-up" data-scope="${scope}" data-id="${id}" data-i="${i}">${icon('upload', 'ic')} رفع</button>`}</div>` : ''}
      </div>`).join('')}</div>`;
  }
  const missingReq = docs => docs.filter(d => d.req && !d.file).length;
  const ALLOWED = /\.(pdf|jpe?g|png)$/i;
  $('#filePicker').addEventListener('change', e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f || !pendingDoc) return;
    const { kind } = pendingDoc;
    if (kind === 'photo') {
      if (!/\.(jpe?g|png)$/i.test(f.name)) return toast('الصورة يجب أن تكون JPG أو PNG');
      if (f.size > 2 * 1024 * 1024) return toast('حجم الملف أكبر من 2 ميجابايت');
      S.nb.photo = { name: f.name, url: URL.createObjectURL(f) };
    } else {
      if (!ALLOWED.test(f.name)) return toast('نوع الملف غير مسموح — PDF أو JPG أو PNG فقط');
      if (f.size > 2 * 1024 * 1024) return toast('حجم الملف أكبر من 2 ميجابايت');
      const holder = DOC_HOLDERS[pendingDoc.scope](pendingDoc.id);
      holder.docs[pendingDoc.i].file = { name: f.name, size: f.size, url: URL.createObjectURL(f) };
    }
    toast('تم رفع الملف');
    pendingDoc = null;
    rerender();
  });
  function pickFile(target, accept) {
    pendingDoc = target;
    const fp = $('#filePicker');
    fp.accept = accept || '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png';
    fp.click();
  }

  /* =========================================================
     SHELL (home, requests segments, badge, card)
     ========================================================= */
  function notifications() {
    const list = [];
    if (!isPaid()) list.push({ k: 'dues', ic: 'wallet', t: 'اشتراك غير مدفوع', p: `عليك اشتراك ${S.renewYear - S.lastPaid} سنة غير مدفوع - حوالي ${money(duesTotal())}`, act: `<button class="btn btn-primary" data-push="renew">ادفع الآن</button>` });
    const failed = S.payments.filter(p => !p.ok).length;
    if (failed) list.push({ k: 'fail' + failed, ic: 'alert', t: 'عملية دفع فاشلة', p: `فشلت ${failed} عملية دفع خلال آخر أسبوع - حاول مرة أخرى` });
    S.courses.filter(c => c.status === 'pay').forEach(c => list.push({ k: 'cpay' + c.id, ic: 'book', t: 'تمت الموافقة على طلب الدورة', p: `${COURSES.find(x => x.id === c.courseId).title} — برجاء السداد لتأكيد التسجيل`, act: `<button class="btn btn-ghost" data-act="open" data-to="course-request" data-id="${c.id}">عرض الطلب</button>` }));
    S.trips.filter(t => t.status === 'pay').forEach(t => list.push({ k: 'tpay' + t.id, ic: 'sun', t: 'حجز بانتظار الدفع', p: `برجاء سداد حجز ${TRIPS.find(x => x.id === t.tripId).title} قبل ${t.deadline}`, act: `<button class="btn btn-ghost" data-act="open" data-to="trip-request" data-id="${t.id}">عرض الطلب</button>` }));
    S.certs.filter(c => c.status === 'ready').forEach(c => list.push({ k: 'cready' + c.id, ic: 'award', t: 'شهادتك جاهزة', p: `${c.type} — طلب رقم ${c.no} جاهزة للاستلام (${c.delivery})` }));
    list.push({ k: 'welcome', ic: 'sparkle', t: 'مرحباً بك في تطبيق النقابة', p: 'تقدر دلوقتي تجدد اشتراكك وتطلب شهاداتك وتحجز رحلاتك من موبايلك.' });
    return list;
  }
  S.seen = new Set(['welcome']);

  function refreshShell() {
    const paid = isPaid();
    $('#duesStrip').innerHTML = paid
      ? `<button class="dues is-paid" data-push="renew"><span class="as-icon">${icon('check')}</span><span class="as-text"><small>المستحق عليك</small><strong>لا يوجد</strong><small>اشتراكك مسدد حتى 12/${S.lastPaid}</small></span>${icon('chev-l', 'ic as-arrow')}</button>`
      : `<button class="dues" data-push="renew"><span class="as-icon">${icon('wallet')}</span><span class="as-text"><small>المستحق عليك</small><strong>${money(duesTotal())}</strong><small>${S.renewYear - S.lastPaid - 1} سنة متأخرة + اشتراك ${S.renewYear}</small></span><span class="btn btn-primary">ادفع الآن</span></button>`;
    const open = S.certs.filter(c => c.status !== 'ready').length + S.courses.filter(c => !['accepted', 'cancelled'].includes(c.status)).length + S.trips.filter(t => ['draft', 'pay'].includes(t.status)).length;
    const paidOnline = S.payments.filter(p => p.ok).reduce((a, p) => a + p.amount, 0);
    $('#homeStats').innerHTML = `
      <button class="stat" data-tab-go="requests" data-seg="certs"><b data-count="${open}">0</b><small>طلبات مفتوحة</small></button>
      <button class="stat" data-tab-go="requests" data-seg="receipts"><b data-count="${S.receipts.length}">0</b><small>إيصالاتي</small></button>
      <div class="stat"><b class="sm" data-count="${paidOnline}">0</b><small>مدفوع أونلاين ${YEAR}</small></div>`;
    // recent activity = payments (ok / failed) then receipts
    const recent = S.payments.length
      ? S.payments.slice(0, 4).map(p => `<div class="row-card"><span class="tile" ${p.ok ? '' : 'style="background:var(--bad-bg);color:var(--bad)"'}>${icon(p.ok ? 'check' : 'x')}</span><div class="rc-body"><b>${p.service}</b><small>${p.date}</small></div><div class="recent-amt"><b>${money(p.amount)}</b><span class="pill ${p.ok ? 'pill-ok' : 'pill-bad'}">${p.ok ? 'ناجحة' : 'فشلت'}</span></div></div>`).join('')
      : S.receipts.slice(0, 3).map(r => `<button class="row-card" data-act="open" data-to="receipt" data-no="${r.no}"><span class="tile">${icon('receipt')}</span><div class="rc-body"><b>${r.type}</b><small>${r.no} · ${r.date}</small></div><div class="recent-amt"><b>${money(rTotal(r))}</b></div></button>`).join('');
    $('#recentList').innerHTML = recent || '<div class="empty">لا توجد عمليات حتى الآن</div>';
    const pillEl = $('#mcardPill');
    pillEl.className = 'pill ' + (paid ? 'pill-ok' : 'pill-bad');
    pillEl.innerHTML = `<i></i>${paid ? 'مسدد' : 'متأخر عن السداد'}`;
    $('#mcardValid').textContent = `12/${S.lastPaid}`;
    const unseen = notifications().filter(n => !S.seen.has(n.k)).length;
    const b = $('#bellBadge'); b.textContent = unseen; b.style.display = unseen ? '' : 'none';
    if (activeTab === 'requests') renderSeg();
    runCounters();
  }

  let currentSeg = 'receipts';
  const SEGS = ['receipts', 'certs', 'courses', 'trips'];
  function setSeg(name) {
    currentSeg = name || 'receipts';
    $$('#seg button').forEach(b => b.classList.toggle('is-on', b.dataset.seg === currentSeg));
    $('#seg .seg-ind').style.transform = `translateX(${-SEGS.indexOf(currentSeg) * 100}%)`;
    renderSeg();
  }
  $('#seg').addEventListener('click', e => { const b = e.target.closest('button[data-seg]'); if (b) setSeg(b.dataset.seg); });

  function certCard(c, i) {
    const fee = CERT_FEES[c.lang];
    let actions = '';
    if (c.status === 'docs') actions = `<button class="btn btn-primary" data-act="open" data-to="cert-docs" data-id="${c.id}">استكمال المستندات</button>`;
    if (c.status === 'pay') actions = `<button class="btn btn-primary" data-act="open" data-to="cert-pay" data-id="${c.id}">ادفع الرسوم</button>`;
    if (c.status === 'review') actions = `<button class="btn btn-ghost" data-act="cert-approve" data-id="${c.id}">محاكاة الاعتماد</button>`;
    if (c.receipt) actions += `<button class="btn btn-ghost" data-act="open" data-to="receipt" data-no="${c.receipt}">الإيصال</button>`;
    if (c.status === 'ready' && c.delivery === 'تحميل إلكتروني') actions += `<button class="btn btn-navy" data-toast="جارِ تحميل الشهادة (PDF)...">${icon('download', 'ic')} تحميل</button>`;
    return `<div class="rq" style="--i:${i}">
      <div class="rq-top"><span class="tile">${icon('award')}</span><div class="rc-body"><b>${c.type}</b><small>طلب رقم ${c.no} - ${c.date}</small></div>${pill('cert', c.status)}</div>
      <div class="rq-lines"><span>اللغة: <b>${CERT_LANGS[c.lang]}</b></span><span>الجهة: <b>${c.dest}</b></span></div>
      <div class="rq-meta"><b>${money(fee)}</b><div class="rq-actions">${actions}</div></div>
    </div>`;
  }
  function courseCard(r, i) {
    const c = COURSES.find(x => x.id === r.courseId);
    return `<button class="rq" style="--i:${i};width:100%;text-align:start;display:block" data-act="open" data-to="course-request" data-id="${r.id}">
      <div class="rq-top"><span class="tile">${icon('book')}</span><div class="rc-body"><b>${c.title}</b><small>طلب رقم ${r.no} - ${r.date}</small></div>${pill('course', r.status)}</div>
      <div class="rq-lines"><span>${c.batch}</span><span>يبدأ: <b>${c.from}</b></span></div>
      <div class="rq-meta"><b>${money(c.prices[r.cat])}</b><span class="link">عرض الطلب ‹</span></div>
    </button>`;
  }
  function tripCard(r, i) {
    const t = TRIPS.find(x => x.id === r.tripId);
    return `<button class="rq" style="--i:${i};width:100%;text-align:start;display:block" data-act="open" data-to="trip-request" data-id="${r.id}">
      <div class="rq-top"><span class="tile">${icon('sun')}</span><div class="rc-body"><b>${t.title}</b><small>طلب حجز رقم ${r.no} - ${r.date}</small></div>${pill('trip', r.status)}</div>
      <div class="rq-lines"><span>${t.options[r.opt].n}</span><span>الأفراد: <b>${1 + r.companions.length}</b></span></div>
      <div class="rq-meta"><b>${money(tripTotal(r))}</b><span class="link">عرض الطلب ‹</span></div>
    </button>`;
  }
  function renderSeg() {
    const box = $('#segBody');
    let html = '';
    if (currentSeg === 'receipts') {
      html = S.receipts.length ? S.receipts.map((r, i) => `<button class="rq" style="--i:${i};width:100%;text-align:start;display:block" data-act="open" data-to="receipt" data-no="${r.no}">
          <div class="rq-top"><span class="tile">${icon('receipt')}</span><div class="rc-body"><b>${r.type}</b><small><span dir="ltr">${r.no}</span> · ${r.date}</small></div><span class="pill pill-ok"><i></i>مدفوع</span></div>
          <div class="rq-meta"><b>${money(rTotal(r))}</b><span class="link">عرض وطباعة ‹</span></div></button>`).join('')
        : F.empty('receipt', 'لا توجد إيصالات حتى الآن');
    }
    if (currentSeg === 'certs') html = (S.certs.length ? S.certs.map(certCard).join('') : F.empty('award', 'لا توجد طلبات شهادات حتى الآن')) + `<button class="btn btn-ghost btn-block" data-act="open" data-to="cert-new">${icon('award')} طلب شهادة جديد</button>`;
    if (currentSeg === 'courses') html = (S.courses.length ? S.courses.map(courseCard).join('') : F.empty('book', 'لا توجد طلبات دورات حتى الآن')) + `<button class="btn btn-ghost btn-block" data-push="courses">${icon('book')} تصفح الدورات</button>`;
    if (currentSeg === 'trips') html = (S.trips.length ? S.trips.map(tripCard).join('') : F.empty('sun', 'لا توجد طلبات حجز حتى الآن')) + `<button class="btn btn-ghost btn-block" data-push="trips">${icon('sun')} تصفح الرحلات والمصايف</button>`;
    box.innerHTML = html + '<div class="tab-bottom-space"></div>';
  }

  /* trips pricing */
  function ageOn(dob) { if (!dob) return 99; const d = new Date(dob), n = new Date(); let a = n.getFullYear() - d.getFullYear(); if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) a--; return a; }
  function tripLines(r) {
    const t = TRIPS.find(x => x.id === r.tripId), o = t.options[r.opt];
    const lines = [[t.unit ? `${o.n.split(' - ')[0]} × ${r.units}` : 'سعر العضو', r.units, o.m]];
    if (!t.unit) r.companions.forEach(c => { const child = ageOn(c.dob) < 6; lines.push([`مرافق: ${c.name}${child ? ' (طفل أقل من 6 سنوات - نصف السعر)' : ''}`, 1, child ? o.c / 2 : o.c]); });
    if (o.dep) lines.push(['تأمين (يُرد)', r.units, o.dep]);
    return lines;
  }
  const tripTotal = r => tripLines(r).reduce((a, [, q, v]) => a + q * v, 0);

  /* =========================================================
     RENDERERS
     ========================================================= */
  const RENDER = {
    /* ---------------- Renew annual subscription ---------------- */
    renew() {
      if (isPaid()) {
        const last = S.receipts.find(r => r.type === 'إيصال تجديد الإشتراك');
        return {
          body: `${F.head('تابع حالة اشتراكك السنوي', `اشتراك سنة ${S.lastPaid} مسدد`, [['calendar', `صالح حتى 31/12/${S.lastPaid}`]], '<span class="pill pill-light"><i></i>مسدد</span>')}
            ${F.banner('ok', 'check', 'لا توجد مستحقات عليك حالياً. اشتراكك مسدد بالكامل.')}
            ${F.info([['رقم العضوية', S.member.no], ['اسم العضو', S.member.name], ['آخر سنة مسددة', S.lastPaid], ['سنة التجديد القادمة', S.lastPaid + 1]])}`,
          foot: last ? `<button class="btn btn-primary btn-block" data-act="open" data-to="receipt" data-no="${last.no}">${icon('receipt')} عرض إيصال التجديد</button>` : '',
        };
      }
      const failed = S.payments[0] && !S.payments[0].ok && S.payments[0].service.startsWith('تجديد');
      return {
        body: `${F.head('تابع حالة اشتراكك السنوي', `اشتراك سنة ${S.renewYear} مستحق السداد`, [], '<span class="pill pill-light"><i></i>مستحق</span>')}
          ${failed ? F.banner('bad', 'alert', 'لم تتم عملية الدفع، يمكنك المحاولة مرة أخرى.') : ''}
          <p class="d-intro">راجع المبلغ المطلوب ثم اضغط <b>ادفع الآن</b> لإتمام التجديد أونلاين.</p>
          ${F.info([['رقم العضوية', S.member.no], ['اسم العضو', S.member.name], ['آخر سنة مسددة', S.lastPaid], ['سنة التجديد', S.renewYear]])}
          <h5 class="label-sm">تفاصيل المبلغ المطلوب</h5>
          <div class="tbl-wrap"><table class="tbl"><thead><tr><th>البند</th><th class="num">العدد</th><th class="num">القيمة</th><th class="num">الإجمالي</th></tr></thead><tbody>
            ${S.dues.map(([n, q, v]) => `<tr><td>${n}</td><td class="num">${q}</td><td class="num">${v.toLocaleString('en-US')}</td><td class="num">${(q * v).toLocaleString('en-US')}</td></tr>`).join('')}
            <tr class="total"><td colspan="3">الإجمالي</td><td class="num">${duesTotal().toLocaleString('en-US')} جنيه</td></tr></tbody></table></div>
          <p class="sub">الدفع أونلاين آمن، وبعد السداد يصدر إيصال إلكتروني فوراً ويُرسل نسخة منه على بريدك.</p>`,
        foot: `${F.total('الإجمالي', duesTotal())}<button class="btn btn-primary" data-act="renew-pay">ادفع الآن</button>`,
      };
    },

    /* ---------------- Simulated payment gateway ---------------- */
    pay() {
      const p = PAY;
      return {
        title: 'بوابة الدفع',
        body: `${F.banner('warn', 'alert', '<b>بوابة الدفع التجريبية</b> — محاكاة لعملية الدفع، لا يتم خصم أي مبلغ.')}
          <div class="gateway">
            <div class="gw-top"><small>المبلغ المطلوب</small><strong>${Number(p.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong><small>جنيه مصري</small></div>
            <div class="gw-body">${F.kv([['الخدمة', p.title], ['كود العملية', `<span dir="ltr">${p.code}</span>`], ['رقم العضوية', S.member.no], ['التاريخ', today()]])}
              <div class="gw-lock">${icon('lock')} اتصال آمن ومشفّر</div></div>
          </div>
          <p class="sub" style="text-align:center">اختر نتيجة العملية لتجربة السيناريو</p>`,
        foot: `<button class="btn btn-bad" data-act="pay-fail">${icon('x')} فشل الدفع</button><button class="btn btn-ok" data-act="pay-ok"><span class="btn-label">${icon('check')} تم الدفع</span><span class="btn-spinner"></span></button>`,
      };
    },

    /* ---------------- Receipt ---------------- */
    receipt(ctx) {
      const r = S.receipts.find(x => x.no === ctx.no) || S.receipts[0];
      return {
        title: 'الإيصال',
        body: `${ctx.fresh ? `<div style="text-align:center"><svg class="check-mini" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><path d="M38 62l15 15 30-32"/></svg></div>${F.banner('ok', 'check', ctx.msg || 'تم الدفع بنجاح.')}` : ''}${paperHTML(r)}`,
        foot: `<button class="btn btn-ghost" data-act="print">${icon('download')} طباعة / حفظ PDF</button>${ctx.fresh ? '<button class="btn btn-primary" data-home>الرئيسية</button>' : ''}`,
      };
    },

    /* ---------------- Certificates: list ---------------- */
    certificate() {
      return {
        title: 'طلبات الشهادات',
        body: `<p class="d-intro">قدّم طلب شهادة جديد وتابع حالة طلباتك: المستندات، الدفع، ثم المراجعة والإصدار.</p>
          <button class="btn btn-primary btn-block" data-act="open" data-to="cert-new">${icon('award')} طلب شهادة جديد</button>
          ${S.certs.length ? `<div>${S.certs.map(certCard).join('')}</div>` : F.empty('award', 'لا توجد طلبات شهادات حتى الآن')}`,
      };
    },

    /* ---------------- Certificates: new request form ---------------- */
    'cert-new'(ctx) {
      const d = ctx.d || (ctx.d = { type: '', lang: 'ar', destType: '', dest: '', destText: '', delivery: '', notes: '' });
      const dests = DESTS[d.destType] || [];
      return {
        title: 'طلب شهادة جديد',
        body: `<h5 class="label-sm">بيانات الطلب</h5>
          ${F.field('الشهادة المطلوبة', F.select('type', CERT_TYPES.map((t, i) => [t, `${i + 1} - ${t}`]), d.type, { ph: 'اختر الشهادة', chg: 'cert-form' }), { req: 1 })}
          <div class="field"><span class="field-label req">لغة الشهادة</span>${F.seg('lang', Object.entries(CERT_LANGS), d.lang, 'cert-form')}</div>
          ${F.field('نوع الجهة', F.select('destType', DEST_TYPES, d.destType, { ph: 'اختر نوع الجهة', chg: 'cert-form' }), { req: 1 })}
          ${F.field('الجهة', F.select('dest', [...dests, ['__other', 'غير موجودة في القائمة (اكتبها تحت)']], d.dest || '__other', { ph: false, chg: 'cert-form' }))}
          ${F.field('أو اكتب اسم الجهة', F.input('destText', { value: d.destText, ph: 'اسم الجهة الموجّه إليها الشهادة', chg: 'cert-form' }))}
          ${F.field('طريقة الاستلام', F.select('delivery', DELIVERY, d.delivery, { ph: 'اختر طريقة الاستلام', chg: 'cert-form' }), { req: 1 })}
          <div class="field"><span class="field-label">ملاحظات</span>${F.ta('notes', 'أي ملاحظات إضافية على الطلب', d.notes)}</div>
          <details class="collapse"><summary>${icon('file')}<span>الرسوم والشروط</span>${icon('chev-l')}</summary><div class="collapse-body">
            ${d.type && CERT_DESC[d.type] ? `<p class="sub">${CERT_DESC[d.type]}</p>` : ''}
            <h6>الرسوم</h6>
            <div class="tbl-wrap"><table class="tbl"><thead><tr><th>اللغة</th><th class="num">الرسوم</th></tr></thead><tbody>${Object.entries(CERT_LANGS).map(([k, t]) => `<tr><td class="${k === d.lang ? 'hl' : ''}">${t}</td><td class="num ${k === d.lang ? 'hl' : ''}">${CERT_FEES[k]} ج.م</td></tr>`).join('')}</tbody></table></div>
            <h6>المستندات المطلوبة</h6>
            ${CERT_DOCS.map(x => `<div class="kv"><span>${x.name}</span><b class="pill ${x.req ? 'pill-req' : 'pill-opt'}">${x.req ? 'إجباري' : 'اختياري'}</b></div>`).join('')}
            <h6>الشروط</h6><ol class="conds">${CERT_CONDS.map(c => `<li>${c}</li>`).join('')}</ol>
          </div></details>
          ${F.check('agree', 'قرأت الشروط وأوافق عليها', d.agree)}`,
        foot: `${F.total('الرسوم', CERT_FEES[d.lang])}<button class="btn btn-primary" data-act="cert-save">حفظ والمتابعة للمستندات</button>`,
        keepScroll: true,
      };
    },

    /* ---------------- Certificates: documents ---------------- */
    'cert-docs'(ctx) {
      const c = S.certs.find(x => x.id === ctx.id);
      const miss = missingReq(c.docs);
      return {
        title: 'رفع المستندات',
        body: `${F.head(`طلب رقم ${c.no} - الحالة: بانتظار المستندات`, c.type, [['globe', CERT_LANGS[c.lang]], ['building', c.dest]])}
          ${miss ? F.banner('warn', 'alert', `باقي <b>${miss}</b> مستند إجباري لم يُرفع.`) : F.banner('ok', 'check', 'كل المستندات الإجبارية مرفوعة. اضغط <b>إنهاء رفع المستندات</b>.')}
          <p class="sub">الملفات المسموحة: PDF أو JPG أو PNG، وحجم الملف حتى 2 ميجابايت.</p>
          ${docsHTML('cert', c.id, c.docs, true)}`,
        foot: `<button class="btn btn-primary btn-block" data-act="cert-docs-done" ${miss ? 'disabled' : ''}>إنهاء رفع المستندات</button>`,
        keepScroll: true,
      };
    },

    /* ---------------- Certificates: fees ---------------- */
    'cert-pay'(ctx) {
      const c = S.certs.find(x => x.id === ctx.id);
      return {
        title: 'الرسوم المطلوبة',
        body: `${F.head('الرسوم المطلوبة', c.type, [], `<span class="pill pill-light"><i></i>بانتظار الدفع</span>`)}
          ${F.info([['طلب رقم', c.no], ['الشهادة', c.type], ['اللغة', CERT_LANGS[c.lang]], ['المبلغ المطلوب', `${CERT_FEES[c.lang].toFixed(2)} جنيه`]])}
          ${F.banner('info', 'clock', 'بعد السداد يدخل طلبك مرحلة المراجعة، وتصدر الشهادة خلال 5 أيام عمل.')}`,
        foot: `${F.total('المبلغ المطلوب', CERT_FEES[c.lang])}<button class="btn btn-primary" data-act="cert-pay" data-id="${c.id}">ادفع</button>`,
      };
    },

    /* ---------------- Trips list ---------------- */
    trips() {
      const cards = TRIPS.map((t, i) => {
        const mine = S.trips.find(r => r.tripId === t.id && r.status !== 'cancelled');
        const head = t.unit ? ['الوحدة', 'العضو', 'غير العضو', 'التأمين (يُرد)'] : ['الخيار', 'العضو', 'المرافق', 'غير العضو'];
        return `<article class="tcard" style="--i:${i}">
          <div class="tcard-top"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><h4>${t.title}</h4>${t.open ? '<span class="pill pill-ok"><i></i>متاح</span>' : '<span class="pill pill-bad">مغلق</span>'}</div>
            <div class="chips-row"><span class="mchip">${icon('pin')}${t.dest}</span><span class="mchip">${icon('calendar')}${t.from} ← ${t.to}</span><span class="mchip">${icon('clock')}الحجز ${t.bookFrom} - ${t.bookTo}</span><span class="mchip">${icon('users')}${t.seats} مكان</span></div></div>
          <div class="tcard-body">
            <div class="ptable"><div class="prow h">${head.map(h => `<span>${h}</span>`).join('')}</div>
              ${t.options.map(o => `<div class="prow"><b>${o.n}</b><span class="m">${o.m.toLocaleString('en-US')}</span><span>${(t.unit ? o.x : o.c).toLocaleString('en-US')}</span><span>${(t.unit ? o.dep : o.x).toLocaleString('en-US')}</span></div>`).join('')}</div>
            ${F.conds('الشروط', t.conds)}
            <div class="card-foot" style="margin-top:0">${mine
              ? `<span class="sub">لديك طلب حجز ${pill('trip', mine.status)}</span><button class="btn btn-ghost btn-sm" data-act="open" data-to="trip-request" data-id="${mine.id}">عرض طلبك</button>`
              : t.open ? `<span class="price">${t.options[0].m.toLocaleString('en-US')} <small>ج.م يبدأ من</small></span><button class="btn btn-primary btn-sm" data-act="open" data-to="trip-apply" data-id="${t.id}">قدم الآن</button>`
                : `<button class="btn btn-block btn-sm" disabled>الحجز غير متاح حاليًا</button>`}</div>
          </div></article>`;
      }).join('');
      return { title: 'مصايف و رحلات', body: `<p class="d-intro">احجز رحلتك أو مصيفك بأسعار الأعضاء، والحجز بأسبقية السداد حتى اكتمال الأماكن.</p>${cards}`, grid: true };
    },

    /* ---------------- Trip: apply ---------------- */
    'trip-apply'(ctx) {
      const t = TRIPS.find(x => x.id === +ctx.id);
      const d = ctx.d || (ctx.d = { opt: '', units: 1, notes: '', agree: false });
      const o = d.opt !== '' ? t.options[d.opt] : null;
      return {
        title: 'التقديم على رحلة',
        body: `${F.head('التقديم على', t.title, [['pin', t.dest], ['calendar', `${t.from} ← ${t.to}`], ['clock', `الحجز حتى ${t.bookTo}`]])}
          <h5 class="label-sm">اختر ${t.unit ? 'الوحدة' : 'نوع الغرفة'}</h5>
          <div class="radio-list" data-opt-list>${t.options.map((x, i) => `<label class="radio-card"><input type="radio" name="opt" value="${i}" ${String(d.opt) === String(i) ? 'checked' : ''} data-chg="trip-form"/><span class="tile">${icon(t.unit ? 'building' : 'users')}</span><span class="rc-body"><b>${x.n}</b><small>سعر العضو ${money(x.m)}${x.dep ? ` + تأمين ${money(x.dep)}` : ''} · الأماكن المتاحة ${x.left}</small></span><span class="radio-dot"></span></label>`).join('')}</div>
          ${t.unit ? `<div class="field"><span class="field-label">عدد الوحدات</span><div class="stepper"><button type="button" data-act="trip-units" data-d="-1">−</button><b>${d.units}</b><button type="button" data-act="trip-units" data-d="1">+</button></div></div>` : ''}
          ${F.conds('شروط الرحلة', t.conds)}
          <div class="field"><span class="field-label">ملاحظات</span>${F.ta('notes', 'مثال: أفضل غرفة بإطلالة بحرية', d.notes)}</div>
          ${F.banner('info', 'sparkle', 'بعد التأكيد هتنتقل لصفحة طلبك لإضافة المرافقين وإرسال الطلب، والسداد بعد الإرسال.')}
          ${F.check('agree', 'أوافق على شروط الرحلة', d.agree)}`,
        foot: `${F.total('سعر العضو', o ? o.m * d.units + (o.dep || 0) * d.units : 0)}<button class="btn btn-primary" data-act="trip-confirm" data-id="${t.id}">تأكيد الحجز</button>`,
        keepScroll: true,
      };
    },

    /* ---------------- Trip: request page ---------------- */
    'trip-request'(ctx) {
      const r = S.trips.find(x => x.id === ctx.id);
      const t = TRIPS.find(x => x.id === r.tripId), o = t.options[r.opt];
      const lines = tripLines(r), total = tripTotal(r);
      const rec = r.receipt && S.receipts.find(x => x.no === r.receipt);
      let state = '', foot = '';
      if (r.status === 'draft') {
        state = F.banner('info', 'sparkle', 'أضف المرافقين (إن وجد)، راجع المبالغ، ثم اضغط <b>إرسال الطلب</b>.');
        foot = `<button class="btn btn-bad" data-act="trip-cancel" data-id="${r.id}">إلغاء الطلب</button><button class="btn btn-primary" data-act="trip-submit" data-id="${r.id}">إرسال الطلب</button>`;
      } else if (r.status === 'pay') {
        state = F.banner('or', 'clock', `برجاء السداد قبل <b>${r.deadline}</b> أونلاين بزر ادفع الآن أو نقداً بمقر النقابة. الحجز يتأكد عند السداد.`);
        foot = `${F.total('الإجمالي', total)}<button class="btn btn-primary" data-act="trip-pay" data-id="${r.id}">ادفع الآن</button>`;
      } else if (r.status === 'confirmed') {
        state = F.banner('ok', 'check', 'تم تأكيد الحجز. نتمنى لك رحلة سعيدة.');
        foot = rec ? `<button class="btn btn-ghost btn-block" data-act="open" data-to="receipt" data-no="${rec.no}">${icon('receipt')} عرض وطباعة الإيصال</button>` : '';
      } else state = F.banner('bad', 'x', 'تم إلغاء طلب الحجز.');
      const comps = r.companions.map((c, i) => `<div class="comp"><span class="tile" style="width:36px;height:36px">${icon('user')}</span><div class="rc-body"><b>${esc(c.name)}</b><small>${c.rel} · ${c.dob.split('-').reverse().join('/')}${c.passport ? ' · جواز ' + esc(c.passport) : ''}</small></div>${r.status === 'draft' ? `<button data-act="trip-del-comp" data-id="${r.id}" data-i="${i}">حذف</button>` : ''}</div>`).join('');
      const compForm = r.status === 'draft' && !t.unit ? `
          <details class="collapse" ${r.companions.length ? '' : 'open'}><summary>${icon('user-plus')}<span>إضافة مرافق</span>${icon('chev-l')}</summary><div class="collapse-body" data-comp-form>
            ${F.field('اسم المرافق', F.input('cname', { ph: 'الاسم رباعي' }), { req: 1 })}
            <div class="field-row">${F.field('تاريخ الميلاد', F.input('cdob', { type: 'date' }), { req: 1 })}${F.field('صلة القرابة', F.select('crel', RELATIONS), { req: 1 })}</div>
            ${F.field('الرقم القومي للمرافق', F.input('cnid', { mode: 'numeric', max: 14, dir: 'ltr', ph: '14 رقم' }), { req: 1 })}
            ${t.umrah ? F.field('رقم جواز السفر', F.input('cpass', { dir: 'ltr', ph: 'A12345678' }), { req: 1 }) : ''}
            <p class="sub">المرافق يُحاسب بسعر المرافق، والأطفال أقل من 6 سنوات بنصف السعر.</p>
            <button class="btn btn-navy btn-block" data-act="trip-add-comp" data-id="${r.id}">${icon('user-plus')} إضافة المرافق</button>
          </div></details>` : '';
      return {
        title: 'طلب الحجز',
        body: `${F.head(`طلب حجز رقم ${r.no} · ${r.date}`, `${t.title} - ${o.n}`, [['pin', t.dest], ['calendar', `${t.from} ← ${t.to}`]], pill('trip', r.status, true))}
          ${state}
          ${F.info([['المتقدم', S.member.name], ['الأفراد', 1 + r.companions.length], ['الحالة', ST.trip[r.status][0]], ['الإجمالي', money(total)]])}
          <h5 class="label-sm">المبالغ</h5>
          <div class="card">${F.kv(lines.map(([n, q, v]) => [n, money(q * v)]))}<div class="kv total"><span>الإجمالي</span><b>${money(total)}</b></div></div>
          ${r.companions.length || compForm ? `<h5 class="label-sm">المرافقون</h5>` : ''}
          ${comps ? `<div class="list">${comps}</div>` : ''}
          ${compForm}
          ${rec ? paperHTML(rec) : ''}`,
        foot,
        keepScroll: true,
      };
    },

    /* ---------------- Courses list ---------------- */
    courses(ctx) {
      const cats = ['الكل', ...new Set(COURSES.map(c => c.cat))];
      const cat = ctx.cat || 'الكل';
      const list = COURSES.filter(c => cat === 'الكل' || c.cat === cat);
      const cards = list.map((c, i) => {
        const mine = S.courses.find(r => r.courseId === c.id && r.status !== 'cancelled');
        return `<article class="tcard" style="--i:${i}">
          <div class="tcard-top"><div style="display:flex;gap:12px"><span class="course-icon">${icon('book')}</span><div><span class="tag">${c.cat}</span><h4 style="margin-top:6px">${c.title}</h4><small class="sub">${c.batch}</small></div></div>
            <div class="chips-row"><span class="mchip">${icon('building')}${c.provider}</span><span class="mchip">${icon('calendar')}${c.from} ← ${c.to}</span><span class="mchip">${icon('pin')}${c.mode.split(' - ')[0]}</span><span class="mchip">${icon('clock')}${c.hours} ساعة</span></div></div>
          <div class="tcard-body">
            <div class="card-foot" style="margin-top:0"><span class="mchip ok">● التسجيل مفتوح</span><span class="price">${Math.min(...Object.values(c.prices)).toLocaleString('en-US')} <small>ج.م يبدأ من</small></span></div>
            <div style="display:flex;gap:8px"><button class="btn btn-ghost btn-sm" style="flex:1" data-act="open" data-to="course-details" data-id="${c.id}">التفاصيل</button>${mine
              ? `<button class="btn btn-navy btn-sm" style="flex:1" data-act="open" data-to="course-request" data-id="${mine.id}">عرض طلبك</button>`
              : `<button class="btn btn-primary btn-sm" style="flex:1" data-act="open" data-to="course-apply" data-id="${c.id}">التقديم للدورة</button>`}</div>
          </div></article>`;
      }).join('');
      return {
        title: 'الدورات التدريبية',
        body: `<div class="chips" style="padding:0;margin:0">${cats.map(c => `<button class="chip ${c === cat ? 'is-on' : ''}" data-act="course-cat" data-cat="${c}">${c}</button>`).join('')}</div>${cards}`,
        grid: true,
      };
    },

    /* ---------------- Course details ---------------- */
    'course-details'(ctx) {
      const c = COURSES.find(x => x.id === +ctx.id);
      const mine = S.courses.find(r => r.courseId === c.id && r.status !== 'cancelled');
      const myCat = memberCat();
      return {
        title: 'تفاصيل الدورة',
        body: `${F.head(c.cat, c.title, [['calendar', c.batch], ['building', c.provider]])}
          <p class="d-intro">${c.desc}</p>
          ${F.info([['الجهة المنفذة', c.provider], ['المدرب', c.trainer], ['طريقة التنفيذ', c.mode], ['المدة', `${c.from} ← ${c.to}`], ['أيام المحاضرات', c.days], ['الموعد', c.time], ['عدد الساعات', `${c.hours} ساعة / ${c.lectures} محاضرة`], ['الساعات المعتمدة', `${c.hours} ساعة`], ['الشهادة', c.cert], ['نسبة الحضور المطلوبة', c.attend], ['فترة التسجيل', `${c.regFrom} ← ${c.regTo}`], ['عدد المقاعد', c.seats]])}
          <h5 class="label-sm">الرسوم حسب الفئة</h5>
          <div class="tbl-wrap"><table class="tbl"><thead><tr><th>الفئة</th><th class="num">الرسوم</th></tr></thead><tbody>${Object.entries(PRICE_CATS).map(([k, t]) => `<tr><td class="${k === myCat ? 'hl' : ''}">${t}${k === myCat ? ' (فئتك)' : ''}</td><td class="num ${k === myCat ? 'hl' : ''}">${c.prices[k].toLocaleString('en-US')} ج.م</td></tr>`).join('')}</tbody></table></div>
          ${F.conds('شروط القبول', COURSE_CONDS)}
          <h5 class="label-sm">المستندات المطلوبة</h5>
          <div class="card">${COURSE_DOCS.map(x => `<div class="kv"><span>${x.name}${x.note ? ` <small class="muted">(${x.note})</small>` : ''}</span><b class="pill ${x.req ? 'pill-req' : 'pill-opt'}">${x.req ? 'إجباري' : 'اختياري'}</b></div>`).join('')}</div>`,
        foot: mine ? `<button class="btn btn-navy btn-block" data-act="open" data-to="course-request" data-id="${mine.id}">عرض طلبك</button>`
          : `${F.total('رسومك', c.prices[myCat])}<button class="btn btn-primary" data-act="open" data-to="course-apply" data-id="${c.id}">التقديم للدورة</button>`,
      };
    },

    /* ---------------- Course apply ---------------- */
    'course-apply'(ctx) {
      const c = COURSES.find(x => x.id === +ctx.id);
      const cat = memberCat();
      return {
        title: 'التقديم للدورة',
        body: `${F.head('التقديم على دورة', c.title, [['calendar', c.batch], ['clock', `${c.hours} ساعة`]])}
          ${F.banner('info', 'user', `فئتك: <b>${PRICE_CATS[cat]}</b> · رسوم الدورة: <b>${money(c.prices[cat])}</b>${cat === 'non' ? '<br>سدّد اشتراكك السنوي للحصول على سعر العضو المسدد.' : ''}`)}
          ${F.banner('or', 'sparkle', 'بعد التأكيد هتنتقل لصفحة طلبك لرفع المستندات المطلوبة وإرسال الطلب للمراجعة. السداد يكون بعد موافقة النقابة.')}
          ${F.conds('الشروط العامة للدورة', COURSE_CONDS)}
          <div class="field"><span class="field-label">ملاحظات</span>${F.ta('notes', 'أي ملاحظات للنقابة')}</div>
          ${F.check('agree', 'أوافق على الشروط العامة للدورة')}`,
        foot: `<button class="btn btn-primary btn-block" data-act="course-confirm" data-id="${c.id}">تأكيد التقديم</button>`,
      };
    },

    /* ---------------- Course request ---------------- */
    'course-request'(ctx) {
      const r = S.courses.find(x => x.id === ctx.id);
      const c = COURSES.find(x => x.id === r.courseId);
      const price = c.prices[r.cat];
      const stepIdx = { draft: 0, review: 1, pay: 2, accepted: 4, cancelled: 0 }[r.status];
      const miss = missingReq(r.docs);
      const rec = r.receipt && S.receipts.find(x => x.no === r.receipt);
      let state = '', foot = '';
      if (r.status === 'draft') {
        state = miss ? F.banner('warn', 'alert', `ارفع المستندات المطلوبة ثم اضغط <b>إرسال للمراجعة</b> — باقي ${miss} مستند إجباري.`) : F.banner('ok', 'check', 'المستندات الإجبارية مكتملة. اضغط <b>إرسال للمراجعة</b>.');
        foot = `<button class="btn btn-bad" data-act="course-cancel" data-id="${r.id}">إلغاء الطلب</button><button class="btn btn-primary" data-act="course-submit" data-id="${r.id}" ${miss ? 'disabled' : ''}>إرسال للمراجعة</button>`;
      } else if (r.status === 'review') {
        state = F.banner('info', 'clock', 'طلبك قيد المراجعة من النقابة، وسيصلك بريد بالنتيجة.') + `<button class="demo-link" data-act="course-approve" data-id="${r.id}">محاكاة موافقة النقابة (للتجربة)</button>`;
      } else if (r.status === 'pay') {
        state = F.banner('or', 'wallet', 'تمت الموافقة على طلبك. برجاء سداد رسوم الدورة لتأكيد التسجيل.');
        foot = `${F.total('رسوم الدورة', price)}<button class="btn btn-primary" data-act="course-pay" data-id="${r.id}">ادفع الآن</button>`;
      } else if (r.status === 'accepted') {
        state = F.banner('ok', 'check', `تم تأكيد تسجيلك في الدورة. موعد البدء ${c.from} — ${c.time}.`);
        foot = rec ? `<button class="btn btn-ghost btn-block" data-act="open" data-to="receipt" data-no="${rec.no}">${icon('receipt')} عرض إيصال الدورة</button>` : '';
      } else state = F.banner('bad', 'x', 'تم إلغاء الطلب.');
      return {
        title: 'طلب دورة',
        body: `${F.head(`طلب رقم ${r.no} · ${r.date}`, c.title, [['calendar', c.batch], ['building', c.provider]], pill('course', r.status, true))}
          ${r.status !== 'cancelled' ? F.track(['التقديم والمستندات', 'المراجعة', 'السداد', 'مقبول'], stepIdx) : ''}
          ${state}
          ${F.info([['المتقدم', S.member.name], ['الفئة', PRICE_CATS[r.cat]], ['الرسوم', money(price)], ['الحالة', ST.course[r.status][0]]])}
          <h5 class="label-sm">المستندات المطلوبة</h5>
          ${r.status === 'draft' ? '<p class="sub">الملفات المسموحة: PDF أو JPG أو PNG، وحجم الملف حتى 2 ميجابايت.</p>' : ''}
          ${docsHTML('course', r.id, r.docs, r.status === 'draft')}`,
        foot,
        keepScroll: true,
      };
    },

    /* ---------------- New member registration (10 steps) ---------------- */
    'new-batch'() {
      const n = S.nb || (S.nb = { step: 0, nat: 'eg', nid: '', email: '', otpSent: false, data: {}, docs: null, photo: null });
      const steps = NB_STEPS.map(s => s);
      const track = `<div class="track wtrack" data-wtrack>${steps.map((s, i) => `<div class="t ${i < n.step ? 'done' : i === n.step ? 'on' : ''}"><i>${i < n.step ? '✓' : i + 1}</i>${s}</div>`).join('')}</div>`;
      const D = n.data;
      const prev = n.step > 0 && n.step < 8 ? `<button class="btn btn-ghost" data-act="nb-prev">السابق</button>` : '';
      let body = '', foot = '';
      switch (n.step) {
        case 0: {
          const chk = nidChecks(n.nid);
          body = `<p class="d-intro">ابدأ طلب قيد عضوية جديدة. هنتحقق من هويتك وبريدك الإلكتروني الأول.</p>
            <div class="field"><span class="field-label req">الجنسية</span>${F.seg('nat', [['eg', 'مصري (رقم قومي)'], ['fx', 'غير مصري (جواز سفر)']], n.nat, 'nb-nat')}</div>
            ${n.nat === 'eg'
              ? `${F.field(`الرقم القومي <small class="muted" data-nid-count>${n.nid.length}/14</small>`, F.input('nid', { value: n.nid, mode: 'numeric', max: 14, dir: 'ltr', ph: '14 رقم', chg: 'nb-nid', ro: n.otpSent }), { req: 1 })}
                 <div class="checks" data-nid-checks><span class="${chk.len ? 'ok' : ''}">14 رقم</span><span class="${chk.dob ? 'ok' : ''}">تاريخ الميلاد صحيح</span><span class="${chk.gov ? 'ok' : ''}">كود المحافظة صحيح</span></div>`
              : F.field('رقم جواز السفر', F.input('nid', { value: n.nid, dir: 'ltr', ph: 'A12345678', ro: n.otpSent }), { req: 1 })}
            ${F.field('البريد الإلكتروني', F.input('email', { type: 'email', value: n.email, dir: 'ltr', ph: 'name@example.com', ro: n.otpSent }), { req: 1 })}
            ${n.otpSent ? `<div class="card" style="display:flex;flex-direction:column;gap:12px">
                <b style="text-align:center">أدخل رمز التحقق المرسل إلى<br><span dir="ltr" style="color:var(--orange)">${esc(n.email)}</span></b>
                <div class="otp">${[0, 1, 2, 3].map(i => `<input inputmode="numeric" maxlength="1" data-otp="${i}" aria-label="رقم ${i + 1}"/>`).join('')}</div>
                <div class="otp-meta"><span>صالح لمدة <b data-otp-timer>10:00</b></span><button data-act="nb-resend" data-resend disabled>إعادة الإرسال (60)</button></div>
                <p class="sub" style="text-align:center">نسخة تجريبية: أدخل أي 4 أرقام</p></div>` : ''}
            <ul class="rules"><li>رمز تحقق من 4 أرقام يُرسل على بريدك، صالح لمدة 10 دقائق.</li><li>5 محاولات خاطئة كحد أقصى.</li><li>يمكنك طلب رمز جديد بعد 60 ثانية.</li><li>لا تشارك الرمز مع أي شخص.</li></ul>
            <button class="link" style="align-self:center" data-toast="أدخل الرقم القومي والبريد المسجلين في طلبك السابق وسيصلك رمز للدخول عليه">قدّمت طلب قبل كده؟ عدّل بياناتك أو استكمل مستنداتك من هنا</button>`;
          foot = n.otpSent ? `<button class="btn btn-ghost" data-act="nb-edit">تعديل البيانات</button><button class="btn btn-primary" data-act="nb-verify">تحقق ومتابعة</button>`
            : `<button class="btn btn-primary btn-block" data-act="nb-send">إرسال رمز التحقق</button>`;
          break;
        }
        case 1: {
          const p = parseNid(n.nid);
          body = `<h5 class="label-sm">البيانات الشخصية</h5>
            ${F.field('الاسم بالعربي (رباعي)', F.input('nameAr', { value: D.nameAr, ph: 'مثال: محمد أحمد علي حسن' }), { req: 1 })}
            ${F.field('الاسم باللاتيني', F.input('nameEn', { value: D.nameEn, dir: 'ltr', ph: 'MOHAMED AHMED ALI' }), { req: 1 })}
            <div class="field-row">${F.field('النوع', F.select('gender', ['ذكر', 'أنثى'], D.gender || p.gender, { ro: n.nat === 'eg' }))}${F.field('الديانة', F.select('religion', ['مسلم', 'مسيحي'], D.religion), { req: 1 })}</div>
            <div class="field-row">${F.field('الجنسية', F.input('nationality', { value: n.nat === 'eg' ? 'مصري' : (D.nationality || ''), ro: n.nat === 'eg' }), { req: 1 })}${F.field('تاريخ الميلاد', F.input('dob', { value: D.dob || p.dob || '', ro: n.nat === 'eg', dir: 'ltr', ph: 'DD/MM/YYYY' }), { req: 1 })}</div>
            <div class="field-row">${F.field('دولة الميلاد', F.input('birthCountry', { value: D.birthCountry || (n.nat === 'eg' ? 'مصر' : '') }), { req: 1 })}${F.field('محافظة الميلاد', F.input('birthGov', { value: D.birthGov || p.gov || '', ro: n.nat === 'eg' }), { req: 1 })}</div>
            ${n.nat === 'eg' ? '<p class="sub">النوع وتاريخ ومحافظة الميلاد مستخرجة تلقائياً من الرقم القومي.</p>' : ''}`;
          foot = `${prev}<button class="btn btn-primary" data-act="nb-next" data-req="nameAr,nameEn,religion,nationality,dob,birthCountry,birthGov">التالي</button>`;
          break;
        }
        case 2:
          body = `<h5 class="label-sm">إثبات الشخصية</h5>
            ${F.field('نوع الإثبات', F.input('idType', { value: n.nat === 'eg' ? 'بطاقة رقم قومي' : 'جواز سفر', ro: true }))}
            ${F.field('الرقم', F.input('idNo', { value: n.nid, ro: true, dir: 'ltr' }))}
            <div class="field-row">${F.field('تاريخ الإصدار', F.input('idDate', { type: 'date', value: D.idDate }), { req: 1 })}${F.field('دولة الإصدار', F.input('idCountry', { value: D.idCountry || 'مصر' }), { req: 1 })}</div>
            ${F.field('محافظة الإصدار', F.select('idGov', Object.values(GOV), D.idGov), { req: 1 })}
            ${F.field('جهة الإصدار', F.select('idIssuer', ['مصلحة الأحوال المدنية', 'مصلحة الجوازات', 'وزارة الخارجية'], D.idIssuer), { req: 1 })}`;
          foot = `${prev}<button class="btn btn-primary" data-act="nb-next" data-req="idDate,idCountry,idGov,idIssuer">التالي</button>`;
          break;
        case 3:
          body = `<h5 class="label-sm">المؤهل الدراسي</h5>
            ${F.field('الجامعة / المؤهل', F.select('qual', ['كلية التربية - جامعة القاهرة', 'كلية التربية - جامعة عين شمس', 'كلية التربية - جامعة الإسكندرية', 'كلية التربية - جامعة المنيا', 'كلية الآداب (دبلومة تربوية)', 'كلية العلوم (دبلومة تربوية)'], D.qual), { req: 1 })}
            ${F.field('دفعة التخرج', F.select('gradYear', Array.from({ length: 30 }, (_, i) => YEAR - i), D.gradYear), { req: 1 })}
            <h5 class="label-sm">العمل</h5>
            <div class="field-row">${F.field('الحالة الوظيفية', F.select('jobStatus', ['يعمل', 'لا يعمل'], D.jobStatus), { req: 1 })}${F.field('نوع التعاقد', F.select('contract', ['معين', 'تعاقد مؤقت', 'بالحصة', 'قطاع خاص'], D.contract))}</div>
            ${F.field('الوظيفة', F.input('job', { value: D.job, ph: 'مثال: معلم لغة عربية' }))}
            ${F.field('جهة العمل', F.input('employer', { value: D.employer, ph: 'اسم المدرسة / الإدارة التعليمية' }))}`;
          foot = `${prev}<button class="btn btn-primary" data-act="nb-next" data-req="qual,gradYear,jobStatus">التالي</button>`;
          break;
        case 4:
          body = `<h5 class="label-sm">بيانات التواصل</h5>
            ${F.field('رقم الموبايل', F.input('mobile', { value: D.mobile, mode: 'tel', dir: 'ltr', max: 11, ph: '01xxxxxxxxx' }), { req: 1 })}
            ${F.field('البريد الإلكتروني', F.input('email2', { value: n.email, ro: true, dir: 'ltr' }))}
            ${F.field('محافظة الإقامة', F.select('resGov', Object.values(GOV).filter(g => g !== 'خارج الجمهورية'), D.resGov), { req: 1 })}
            ${F.field('العنوان', F.input('address', { value: D.address, ph: 'الشارع، المنطقة' }), { req: 1 })}
            ${F.field('النقابة الفرعية', F.select('branch', BRANCHES.map(b => b.name), D.branch), { req: 1, hint: 'النقابة الفرعية التابع لها محل عملك أو إقامتك' })}`;
          foot = `${prev}<button class="btn btn-primary" data-act="nb-next" data-req="mobile,resGov,address,branch">التالي</button>`;
          break;
        case 5:
          body = `<h5 class="label-sm">الصورة الشخصية</h5>
            <button class="photo-drop" data-act="nb-photo">${n.photo ? `<img src="${n.photo.url}" alt="الصورة الشخصية"/>` : `<span style="display:grid;place-items:center;gap:8px">${icon('upload')}اضغط لاختيار صورة</span>`}</button>
            <ul class="rules"><li>صورة حديثة بخلفية بيضاء.</li><li>الوجه واضح بدون نظارة شمسية.</li><li>JPG أو PNG بحجم حتى 2 ميجابايت.</li></ul>`;
          foot = `${prev}<button class="btn btn-primary" data-act="nb-next" data-photo>التالي</button>`;
          break;
        case 6: {
          const sec = (t, s, pairs) => `<div class="review-sec"><h6>${t}<button data-act="nb-goto" data-step="${s}">تعديل</button></h6>${F.kv(pairs)}</div>`;
          body = `<p class="d-intro">راجع بياناتك قبل الإرسال. تقدر تعدل أي قسم.</p>
            ${sec('التحقق', 0, [[n.nat === 'eg' ? 'الرقم القومي' : 'جواز السفر', `<span dir="ltr">${esc(n.nid)}</span>`], ['البريد', esc(n.email)]])}
            ${sec('البيانات الشخصية', 1, [['الاسم', esc(D.nameAr)], ['الاسم باللاتيني', esc(D.nameEn)], ['النوع', D.gender], ['تاريخ الميلاد', D.dob], ['محافظة الميلاد', esc(D.birthGov)]])}
            ${sec('إثبات الشخصية', 2, [['تاريخ الإصدار', (D.idDate || '').split('-').reverse().join('/')], ['جهة الإصدار', D.idIssuer]])}
            ${sec('المؤهل والعمل', 3, [['المؤهل', D.qual], ['دفعة التخرج', D.gradYear], ['الحالة الوظيفية', D.jobStatus]])}
            ${sec('التواصل', 4, [['الموبايل', `<span dir="ltr">${esc(D.mobile)}</span>`], ['العنوان', esc(D.address)], ['النقابة الفرعية', D.branch]])}
            ${sec('الصورة', 5, [['الملف', n.photo ? esc(n.photo.name) : '—']])}
            ${F.check('confirm', 'أقر بأن جميع البيانات صحيحة، وأتحمل المسؤولية القانونية عن أي بيانات غير صحيحة')}`;
          foot = `${prev}<button class="btn btn-primary" data-act="nb-submit">تأكيد وإرسال الطلب</button>`;
          break;
        }
        case 7: {
          const miss = missingReq(n.docs);
          body = `${F.banner('ok', 'check', `تم حفظ طلبك برقم <b>${n.no}</b>. ارفع المستندات المطلوبة للمتابعة.`)}
            ${miss ? F.banner('warn', 'alert', `باقي <b>${miss}</b> مستند إجباري لم يُرفع.`) : ''}
            <p class="sub">الملفات المسموحة: PDF أو JPG أو PNG، وحجم الملف حتى 2 ميجابايت.</p>
            ${docsHTML('nb', 0, n.docs, true)}`;
          foot = `${prev}<button class="btn btn-primary" data-act="nb-docs-done" ${miss ? 'disabled' : ''}>المتابعة للدفع</button>`;
          break;
        }
        case 8: {
          const tot = NB_FEES.reduce((a, [, v]) => a + v, 0);
          body = `${F.head(`طلب قيد رقم ${n.no}`, 'رسوم القيد والاشتراك', [['user', esc(D.nameAr)]])}
            <div class="tbl-wrap"><table class="tbl"><thead><tr><th>البند</th><th class="num">القيمة</th></tr></thead><tbody>${NB_FEES.map(([k, v]) => `<tr><td>${k}</td><td class="num">${v.toLocaleString('en-US')}</td></tr>`).join('')}<tr class="total"><td>الإجمالي</td><td class="num">${tot.toLocaleString('en-US')} جنيه</td></tr></tbody></table></div>
            ${F.banner('info', 'clock', 'بعد السداد يتم تحويل طلبك للنقابة الفرعية للمراجعة واعتماد العضوية.')}`;
          foot = `${F.total('الإجمالي', tot)}<button class="btn btn-primary" data-act="nb-pay">ادفع الآن</button>`;
          break;
        }
        case 9: {
          const rec = S.receipts.find(x => x.no === n.receipt);
          body = `<div style="text-align:center"><svg class="check-mini" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><path d="M38 62l15 15 30-32"/></svg></div>
            ${F.banner('ok', 'check', `تم استلام طلب القيد رقم <b>${n.no}</b> وسداد الرسوم بنجاح. سيتم مراجعته من النقابة الفرعية خلال 7 أيام عمل، وسيصلك بريد بالنتيجة.`)}
            ${rec ? paperHTML(rec) : ''}`;
          foot = `<button class="btn btn-ghost" data-act="print">${icon('download')} طباعة</button><button class="btn btn-primary" data-act="nb-finish">إنهاء</button>`;
          break;
        }
      }
      return {
        title: 'إشتراك دفعة جديدة',
        body: track + body,
        foot,
        after: el => {
          const on = el.querySelector('[data-wtrack] .t.on');
          on && on.scrollIntoView({ inline: 'center', block: 'nearest' });
          if (n.step === 0 && n.otpSent) startOtpTimers(el);
        },
      };
    },

    /* ---------------- My data ---------------- */
    'my-data'() {
      const m = S.member, e = S.editable || (S.editable = { passNo: '', passDate: '', passIssuer: '' });
      const sec = (ic, t, pairs) => `<h5 class="sec-title">${icon(ic)}${t}</h5>${F.info(pairs)}`;
      return {
        title: 'بياناتي',
        body: `<div class="head-card"><div class="data-head"><div class="avatar">م</div><div><h4 style="margin:0">${m.name}</h4><small dir="ltr">${m.latin}</small><div>${isPaid() ? '<span class="pill pill-light"><i></i>مشترك</span>' : '<span class="pill pill-light">متأخر عن السداد</span>'}</div></div><div class="no"><small>رقم القيد</small><b>${m.no}</b></div></div></div>
          ${sec('user', 'البيانات الشخصية', [['النوع', 'ذكر'], ['الديانة', 'مسلم'], ['الجنسية', 'مصري'], ['تاريخ الميلاد', '14/03/1985'], ['دولة الميلاد', 'مصر'], ['محافظة الميلاد', 'القاهرة']])}
          ${sec('id', 'إثبات الشخصية', [['نوع الإثبات', 'بطاقة رقم قومي'], ['الرقم', '<span dir="ltr">••••••••••0123</span>'], ['تاريخ الإصدار', '10/05/2020'], ['دولة الإصدار', 'مصر'], ['محافظة الإصدار', 'القاهرة'], ['جهة الإصدار', 'مصلحة الأحوال المدنية']])}
          ${sec('award', 'المؤهل الدراسي', [['الجامعة / المؤهل', 'كلية التربية - جامعة عين شمس'], ['دفعة التخرج', '2007']])}
          ${sec('shield', 'العضوية', [['رقم القيد', m.no], ['النقابة', `النقابة الفرعية ب${m.branch}`], ['رقم ترخيص الوزارة', '2014/5531'], ['تاريخ ترخيص الوزارة', '01/09/2014']])}
          ${sec('building', 'العمل', [['الحالة الوظيفية', 'يعمل'], ['نوع التعاقد', 'معين'], ['الوظيفة', 'معلم أول لغة عربية']])}
          <h5 class="sec-title">${icon('lock')}بيانات يمكنك تعديلها</h5>
          <div class="card" style="display:flex;flex-direction:column;gap:12px">
            ${F.field('رقم جواز السفر', F.input('passNo', { value: e.passNo, dir: 'ltr', ph: 'A12345678' }))}
            ${F.field('تاريخ إصدار جواز السفر', F.input('passDate', { type: 'date', value: e.passDate }))}
            ${F.field('جهة إصدار جواز السفر', F.select('passIssuer', ['وزارة الداخلية', 'وزارة الحربية', 'مصلحة الجوازات', 'وزارة الخارجية'], e.passIssuer))}
          </div>
          ${F.banner('warn', 'alert', 'لا يمكن تعديل الحالة الوظيفية من البوابة، لتعديلها يرجى التوجه لمقر النقابة بالمستندات المؤيدة.')}`,
        foot: `<button class="btn btn-ghost" data-act="mydata-reset">إلغاء</button><button class="btn btn-primary" data-act="mydata-save">حفظ</button>`,
      };
    },

    /* ---------------- Branches ---------------- */
    branches(ctx) {
      const q = ctx.q || '';
      const list = BRANCHES.filter(b => !q || b.name.includes(q) || b.addr.includes(q));
      return {
        title: 'الفروع',
        body: `<label class="search full" style="margin:0">${icon('search')}<input type="search" placeholder="ابحث باسم الفرعية أو العنوان" value="${esc(q)}" data-chg="branch-q"/></label>
          ${list.length ? list.map((b, i) => `<div class="bcard" style="--i:${i}" data-text="${esc(b.name + ' ' + b.addr)}"><h4>${b.name}</h4>
            <div class="bline">${icon('pin')}<span>${b.addr}</span></div>
            <div class="bline">${icon('phone')}<span>التليفون: ${b.phones.map(p => `<a href="tel:${p}">${p}</a>`).join(' · ')}</span></div>
            <div class="bline">${icon('phone')}<span>الموبايل: <a href="tel:${b.mobile}">${b.mobile}</a></span></div>
            <div class="bline">${icon('globe')}<span>البريد: <a href="mailto:${b.email}">${b.email}</a></span></div>
            <div class="bactions"><a class="or" href="https://maps.google.com/?q=${encodeURIComponent(b.addr)}" target="_blank" rel="noopener">${icon('pin')}الموقع</a><a href="tel:${b.phones[0]}">${icon('phone')}اتصال</a></div></div>`).join('')
            : ''}<div data-no-branch hidden class="full">${F.empty('pin', 'لا توجد فروع مطابقة')}</div>`,
        grid: true,
      };
    },

    /* ---------------- Notifications ---------------- */
    notifications() {
      const list = notifications();
      const html = list.map(n => `<div class="notif ${S.seen.has(n.k) ? '' : 'unread'}"><span class="tile">${icon(n.ic)}</span><div class="rc-body"><b>${n.t}</b><p>${n.p}</p><small>${today()}</small>${n.act ? `<div>${n.act}</div>` : ''}</div></div>`).join('');
      list.forEach(n => S.seen.add(n.k));
      return { title: 'الإشعارات', body: html };
    },
  };

  /* =========================================================
     Egyptian national ID helpers (century · YYMMDD · governorate · gender)
     ========================================================= */
  function parseNid(id) {
    if (!/^\d{14}$/.test(id)) return {};
    const c = id[0] === '2' ? 1900 : id[0] === '3' ? 2000 : 0;
    const y = c + +id.slice(1, 3), m = +id.slice(3, 5), d = +id.slice(5, 7);
    const dt = new Date(y, m - 1, d);
    const okDate = c && dt.getMonth() === m - 1 && dt.getDate() === d && dt < new Date();
    return { dob: okDate ? `${pad(d)}/${pad(m)}/${y}` : '', gov: GOV[id.slice(7, 9)] || '', gender: +id[12] % 2 ? 'ذكر' : 'أنثى', okDate };
  }
  function nidChecks(id) {
    const p = parseNid(id);
    return { len: /^\d{14}$/.test(id), dob: !!p.okDate, gov: !!p.gov };
  }
  let otpTimer, resendTimer;
  function startOtpTimers(el) {
    clearInterval(otpTimer); clearInterval(resendTimer);
    let left = 600, rs = 60;
    const t = el.querySelector('[data-otp-timer]'), r = el.querySelector('[data-resend]');
    otpTimer = setInterval(() => { left--; t.textContent = `${pad(Math.floor(left / 60))}:${pad(left % 60)}`; if (left <= 0) clearInterval(otpTimer); }, 1000);
    resendTimer = setInterval(() => { rs--; r.textContent = rs > 0 ? `إعادة الإرسال (${rs})` : 'إعادة الإرسال'; r.disabled = rs > 0; if (rs <= 0) clearInterval(resendTimer); }, 1000);
    const boxes = $$('[data-otp]', el);
    boxes[0]?.focus();
    boxes.forEach((b, i) => {
      b.addEventListener('input', () => { b.value = b.value.replace(/\D/g, '').slice(-1); if (b.value && boxes[i + 1]) boxes[i + 1].focus(); });
      b.addEventListener('keydown', e => { if (e.key === 'Backspace' && !b.value && boxes[i - 1]) boxes[i - 1].focus(); });
    });
  }

  /* =========================================================
     LIVE FORM CHANGES (data-chg)
     ========================================================= */
  const CHG = {
    'cert-form'(t) {
      const ctx = CTX['cert-new'], root = formOf('cert-new');
      Object.assign(ctx.d, { type: val(root, 'type'), lang: val(root, 'lang'), destType: val(root, 'destType'), dest: val(root, 'dest'), destText: val(root, 'destText'), delivery: val(root, 'delivery'), notes: val(root, 'notes'), agree: val(root, 'agree') });
      if (t.name === 'destType') ctx.d.dest = '';
      if (t.name !== 'destText') rerender('cert-new');
    },
    'trip-form'(t) {
      const ctx = CTX['trip-apply'], root = formOf('trip-apply');
      Object.assign(ctx.d, { opt: val(root, 'opt'), notes: val(root, 'notes'), agree: val(root, 'agree') });
      rerender('trip-apply');
    },
    'nb-nat'(t) { S.nb.nat = t.value; S.nb.nid = ''; rerender('new-batch'); },
    'nb-nid'(t) {
      t.value = t.value.replace(/\D/g, '').slice(0, 14);
      S.nb.nid = t.value;
      const c = nidChecks(t.value), el = scr('new-batch');
      el.querySelector('[data-nid-count]').textContent = `${t.value.length}/14`;
      const sp = el.querySelectorAll('[data-nid-checks] span');
      [c.len, c.dob, c.gov].forEach((ok, i) => sp[i].classList.toggle('ok', ok));
    },
    'branch-q'(t) {
      const q = t.value.trim(); let n = 0;
      $$('.bcard', scr('branches')).forEach(c => { const on = !q || c.dataset.text.includes(q); c.hidden = !on; n += on; });
      scr('branches').querySelector('[data-no-branch]').hidden = !!n;
    },
  };
  document.addEventListener('input', e => { const t = e.target.closest('[data-chg]'); if (t && (t.tagName === 'INPUT' && t.type !== 'radio' && t.type !== 'checkbox')) CHG[t.dataset.chg]?.(t); });
  document.addEventListener('change', e => { const t = e.target.closest('[data-chg]'); if (t && !(t.tagName === 'INPUT' && !['radio', 'checkbox'].includes(t.type))) CHG[t.dataset.chg]?.(t); });

  /* =========================================================
     ACTIONS (data-act)
     ========================================================= */
  const busy = (btn, ms, fn) => { btn.classList.add('is-loading'); if (!btn.querySelector('.btn-spinner')) { btn.innerHTML = `<span class="btn-label">${btn.innerHTML}</span><span class="btn-spinner"></span>`; } setTimeout(() => { btn.classList.remove('is-loading'); fn(); }, ms); };
  const ACT = {
    open(t, d) { const ctx = { ...d }; delete ctx.act; delete ctx.to; open(d.to, ctx); },
    print() { window.print(); },

    /* renew */
    'renew-pay'() {
      startPay({
        title: `تجديد اشتراك سنة ${S.renewYear}`, service: `تجديد اشتراك ${S.renewYear}`, amount: duesTotal(),
        onOk() {
          const r = addReceipt('إيصال تجديد الإشتراك', S.dues.map(x => [...x]), [['سنة التجديد', S.renewYear]], PAY.code);
          S.lastPaid = S.renewYear;
          toast('تم تجديد الاشتراك وإصدار الإيصال.');
          navReplace(2, 'receipt', { no: r.no, fresh: true, msg: 'تم تجديد اشتراكك بنجاح، وتم إرسال نسخة من الإيصال على بريدك.' });
        },
      });
    },
    'pay-ok'(t) {
      busy(t, 1200, () => { recordPayment(true); PAY.onOk(); });
    },
    'pay-fail'() {
      recordPayment(false);
      navBack();
      toast('لم تتم عملية الدفع، يمكنك المحاولة مرة أخرى.');
    },

    /* certificates */
    'cert-save'() {
      const root = formOf('cert-new');
      CHG['cert-form']({ name: '' });
      const d = CTX['cert-new'].d;
      const fresh = formOf('cert-new');
      if (!requireFields(fresh, ['type', 'destType', 'delivery', 'agree'])) return;
      const dest = d.dest && d.dest !== '__other' ? d.dest : d.destText;
      if (!dest) { fresh.querySelector('[name="destText"]').closest('.field-box').classList.add('invalid'); return toast('اختر الجهة أو اكتب اسمها'); }
      const c = { id: 'c' + Date.now(), no: `${S.seq.cert++}/${YEAR}`, date: today(), type: d.type, lang: d.lang, destType: d.destType, dest, delivery: d.delivery, status: 'docs', docs: CERT_DOCS.map(x => ({ ...x, file: null })) };
      S.certs.unshift(c);
      CTX['cert-new'] = {};
      toast('تم حفظ الطلب. ارفع المستندات المطلوبة.');
      navReplace(1, 'cert-docs', { id: c.id });
    },
    'cert-docs-done'() {
      const c = S.certs.find(x => x.id === CTX['cert-docs'].id);
      c.status = 'pay';
      toast('تم استكمال المستندات.');
      navReplace(1, 'cert-pay', { id: c.id });
    },
    'cert-pay'(t, d) {
      const c = S.certs.find(x => x.id === d.id);
      startPay({
        title: `رسوم ${c.type}`, service: 'رسوم شهادة', amount: CERT_FEES[c.lang],
        onOk() {
          const r = addReceipt('إيصال رسوم شهادة', [[`رسوم شهادة ${{ ar: 'بالعربية', en: 'بالإنجليزية', both: 'باللغتين' }[c.lang]}`, 1, CERT_FEES[c.lang]]], [['الشهادة', c.type], ['رقم طلب الشهادة', c.no]], PAY.code);
          c.status = 'review'; c.receipt = r.no;
          toast('تم الدفع بنجاح، وطلبك الآن قيد المراجعة.');
          navReplace(2, 'receipt', { no: r.no, fresh: true, msg: 'تم الدفع بنجاح، وطلبك الآن قيد المراجعة. تصدر الشهادة خلال 5 أيام عمل.' });
        },
      });
    },
    'cert-approve'(t, d) { S.certs.find(x => x.id === d.id).status = 'ready'; toast('تم اعتماد الشهادة (محاكاة)'); rerender(); },

    /* docs */
    'doc-up'(t, d) { pickFile({ scope: d.scope, id: d.id, i: +d.i }); },
    'doc-del'(t, d) { DOC_HOLDERS[d.scope](d.id).docs[+d.i].file = null; toast('تم حذف الملف'); rerender(); },
    'doc-view'(t, d) { const f = DOC_HOLDERS[d.scope](d.id).docs[+d.i].file; if (f.url) window.open(f.url, '_blank'); else toast(`عرض الملف: ${f.name}`); },

    /* trips */
    'trip-units'(t, d) { const c = CTX['trip-apply']; CHG['trip-form']({}); c.d.units = Math.min(2, Math.max(1, c.d.units + +d.d)); rerender('trip-apply'); },
    'trip-confirm'(t, d) {
      CHG['trip-form']({});
      const f = CTX['trip-apply'].d, root = formOf('trip-apply');
      if (f.opt === '') { root.querySelectorAll('.radio-card').forEach(x => x.style.borderColor = 'var(--bad)'); return toast('اختر نوع الغرفة / الوحدة'); }
      if (!requireFields(formOf('trip-apply'), ['agree'])) return;
      const r = { id: 't' + Date.now(), no: `${S.seq.trip++}/${YEAR}`, date: today(), tripId: +d.id, opt: +f.opt, units: f.units, notes: f.notes, companions: [], status: 'draft' };
      S.trips.unshift(r);
      toast('تم إنشاء طلب الحجز');
      navReplace(1, 'trip-request', { id: r.id });
    },
    'trip-add-comp'(t, d) {
      const r = S.trips.find(x => x.id === d.id), root = formOf('trip-request').querySelector('[data-comp-form]');
      const trip = TRIPS.find(x => x.id === r.tripId);
      const need = ['cname', 'cdob', 'crel', 'cnid', ...(trip.umrah ? ['cpass'] : [])];
      if (!requireFields(root, need)) return;
      const nid = val(root, 'cnid');
      if (!/^\d{14}$/.test(nid)) { root.querySelector('[name="cnid"]').closest('.field-box').classList.add('invalid'); return toast('الرقم القومي يجب أن يكون 14 رقم'); }
      if (trip.umrah && ageOn(val(root, 'cdob')) < 18) return toast('ممنوع اصطحاب الأطفال في رحلات العمرة');
      r.companions.push({ name: val(root, 'cname'), dob: val(root, 'cdob'), rel: val(root, 'crel'), nid, passport: val(root, 'cpass') });
      toast('تمت إضافة المرافق');
      rerender('trip-request');
    },
    'trip-del-comp'(t, d) { S.trips.find(x => x.id === d.id).companions.splice(+d.i, 1); rerender(); },
    'trip-submit'(t, d) { const r = S.trips.find(x => x.id === d.id); r.status = 'pay'; r.deadline = inDays(2); toast('تم إرسال الطلب، برجاء السداد لتأكيد الحجز'); rerender(); },
    'trip-cancel'(t, d) { S.trips.find(x => x.id === d.id).status = 'cancelled'; toast('تم إلغاء الطلب'); rerender(); },
    'trip-pay'(t, d) {
      const r = S.trips.find(x => x.id === d.id), trip = TRIPS.find(x => x.id === r.tripId);
      startPay({
        title: `اشتراك ${trip.title}`, service: 'اشتراك رحلة أو مصيف', amount: tripTotal(r),
        onOk() {
          const rec = addReceipt('إيصال اشتراك رحلة أو مصيف', tripLines(r).map(([n, q, v]) => [n, q, v]), [['الرحلة', trip.title], ['رقم طلب الحجز', r.no]], PAY.code);
          r.status = 'confirmed'; r.receipt = rec.no;
          navBack();
          toast('تم الدفع بنجاح، وتم تأكيد الحجز.');
        },
      });
    },

    /* courses */
    'course-cat'(t, d) { CTX.courses.cat = d.cat; rerender('courses'); },
    'course-confirm'(t, d) {
      if (!requireFields(formOf('course-apply'), ['agree'])) return;
      const r = { id: 'k' + Date.now(), no: `${S.seq.course++}/${YEAR}`, date: today(), courseId: +d.id, cat: memberCat(), status: 'draft', notes: val(formOf('course-apply'), 'notes'), docs: COURSE_DOCS.map(x => ({ ...x, file: null })) };
      S.courses.unshift(r);
      toast('تم إنشاء طلبك. ارفع المستندات المطلوبة.');
      navReplace(1, 'course-request', { id: r.id });
    },
    'course-submit'(t, d) { S.courses.find(x => x.id === d.id).status = 'review'; toast('تم إرسال طلبك للمراجعة'); rerender(); },
    'course-cancel'(t, d) { S.courses.find(x => x.id === d.id).status = 'cancelled'; toast('تم إلغاء الطلب'); rerender(); },
    'course-approve'(t, d) { S.courses.find(x => x.id === d.id).status = 'pay'; toast('تمت الموافقة على طلبك (محاكاة)'); rerender(); },
    'course-pay'(t, d) {
      const r = S.courses.find(x => x.id === d.id), c = COURSES.find(x => x.id === r.courseId);
      startPay({
        title: `رسوم دورة ${c.title}`, service: 'رسوم دورة تدريبية', amount: c.prices[r.cat],
        onOk() {
          const rec = addReceipt('إيصال رسوم دورة تدريبية', [[`رسوم دورة (${PRICE_CATS[r.cat]})`, 1, c.prices[r.cat]]], [['الدورة', c.title], ['رقم الطلب', r.no]], PAY.code);
          r.status = 'accepted'; r.receipt = rec.no;
          navBack();
          toast('تم الدفع بنجاح، وتم تأكيد تسجيلك في الدورة.');
        },
      });
    },

    /* new registration */
    'nb-send'(t) {
      const root = formOf('new-batch'), n = S.nb;
      n.nid = val(root, 'nid'); n.email = val(root, 'email');
      if (!requireFields(root, ['nid', 'email'])) return;
      if (n.nat === 'eg') { const c = nidChecks(n.nid); if (!(c.len && c.dob && c.gov)) { root.querySelector('[name="nid"]').closest('.field-box').classList.add('invalid'); return toast('الرقم القومي غير صحيح'); } }
      if (!/^\S+@\S+\.\S+$/.test(n.email)) { root.querySelector('[name="email"]').closest('.field-box').classList.add('invalid'); return toast('البريد الإلكتروني غير صحيح'); }
      busy(t, 900, () => { n.otpSent = true; n.tries = 0; toast('تم إرسال رمز التحقق على بريدك'); rerender('new-batch'); });
    },
    'nb-resend'() { toast('تم إرسال رمز جديد'); rerender('new-batch'); },
    'nb-edit'() { S.nb.otpSent = false; clearInterval(otpTimer); clearInterval(resendTimer); rerender('new-batch'); },
    'nb-verify'(t) {
      const code = $$('[data-otp]', scr('new-batch')).map(b => b.value).join('');
      if (code.length < 4) return toast('أدخل رمز التحقق كاملاً (4 أرقام)');
      busy(t, 800, () => {
        clearInterval(otpTimer); clearInterval(resendTimer);
        const p = parseNid(S.nb.nid);
        if (S.nb.nat === 'eg') Object.assign(S.nb.data, { gender: p.gender, dob: p.dob, birthGov: p.gov, nationality: 'مصري', birthCountry: 'مصر' });
        S.nb.step = 1; toast('تم التحقق بنجاح'); rerender('new-batch'); formOf('new-batch').scrollTop = 0;
      });
    },
    'nb-next'(t, d) {
      const root = formOf('new-batch'), n = S.nb;
      if ('photo' in d && !n.photo) return toast('اختر الصورة الشخصية أولاً');
      if (d.req && !requireFields(root, d.req.split(','))) return;
      $$('input[name],select[name],textarea[name]', root).forEach(i => { if (!i.readOnly && !i.disabled) n.data[i.name] = i.value.trim(); else if (i.tagName === 'SELECT') n.data[i.name] = i.value; });
      if (n.step === 4 && !/^01[0125]\d{8}$/.test(n.data.mobile)) { root.querySelector('[name="mobile"]').closest('.field-box').classList.add('invalid'); return toast('رقم الموبايل غير صحيح'); }
      n.step = n.back6 ? 6 : n.step + 1; n.back6 = false;
      rerender('new-batch'); root.scrollTop = 0;
    },
    'nb-prev'() { S.nb.step--; rerender('new-batch'); formOf('new-batch').scrollTop = 0; },
    'nb-goto'(t, d) { const n = S.nb; n.step = +d.step; n.back6 = +d.step > 0; if (+d.step === 0) n.otpSent = false; rerender('new-batch'); formOf('new-batch').scrollTop = 0; },
    'nb-photo'() { pickFile({ kind: 'photo' }, '.jpg,.jpeg,.png,image/jpeg,image/png'); },
    'nb-submit'() {
      if (!requireFields(formOf('new-batch'), ['confirm'])) return;
      const n = S.nb;
      n.no = n.no || `${S.seq.nb++}/${YEAR}`;
      n.docs = n.docs || [
        { name: 'صورة بطاقة الرقم القومي', note: 'وجه وظهر في ملف واحد', req: true },
        { name: 'أصل المؤهل الدراسي أو بيان النجاح', req: true },
        { name: 'شهادة الميلاد', req: true },
        { name: 'الموقف من التجنيد', note: 'للذكور', req: n.data.gender !== 'أنثى' },
        { name: 'خطاب جهة العمل', req: false },
      ];
      n.step = 7; toast('تم إرسال الطلب. ارفع المستندات.'); rerender('new-batch'); formOf('new-batch').scrollTop = 0;
    },
    'nb-docs-done'() { S.nb.step = 8; rerender('new-batch'); },
    'nb-pay'() {
      const n = S.nb, tot = NB_FEES.reduce((a, [, v]) => a + v, 0);
      startPay({
        title: `رسوم قيد عضوية جديدة — طلب ${n.no}`, service: 'قيد عضوية جديدة', amount: tot,
        onOk() {
          const r = addReceipt('إيصال قيد عضوية جديدة', NB_FEES.map(([k, v]) => [k, 1, v]), [['رقم طلب القيد', n.no], ['اسم المتقدم', esc(n.data.nameAr)]], PAY.code);
          n.receipt = r.no; n.step = 9;
          navBack();
          toast('تم الدفع بنجاح');
        },
      });
    },
    'nb-finish'() { S.nb = null; navTab('home'); },

    /* my data */
    'mydata-save'() {
      const root = formOf('my-data');
      const passNo = val(root, 'passNo');
      if (passNo && !/^[A-Za-z]\d{7,8}$/.test(passNo)) { root.querySelector('[name="passNo"]').closest('.field-box').classList.add('invalid'); return toast('رقم جواز السفر غير صحيح (مثال: A12345678)'); }
      S.editable = { passNo, passDate: val(root, 'passDate'), passIssuer: val(root, 'passIssuer') };
      toast('تم حفظ التعديلات');
    },
    'mydata-reset'() { rerender('my-data'); toast('تم التراجع عن التعديلات'); },
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-act]');
    if (!t || t.disabled) return;
    e.preventDefault();
    ACT[t.dataset.act]?.(t, { ...t.dataset });
  });

  /* ---------------- Sheets ---------------- */
  const scrim = $('#scrim'), sheet = $('#sheet');
  function openSheet(html) {
    $('#sheetContent').innerHTML = html;
    scrim.classList.add('is-on'); sheet.classList.add('is-on');
  }
  function closeSheet() { scrim.classList.remove('is-on'); sheet.classList.remove('is-on'); }
  scrim.addEventListener('click', () => navCloseSheet());

  // swipe-down to close
  let sy = null;
  sheet.addEventListener('touchstart', e => { sy = e.touches[0].clientY; }, { passive: true });
  sheet.addEventListener('touchmove', e => {
    if (sy === null) return;
    const dy = e.touches[0].clientY - sy;
    if (dy > 0 && sheet.scrollTop <= 0) { sheet.style.transition = 'none'; sheet.style.transform = `translateY(${dy}px)`; }
  }, { passive: true });
  sheet.addEventListener('touchend', e => {
    const dy = e.changedTouches[0].clientY - (sy ?? 0);
    sheet.style.transition = ''; sheet.style.transform = '';
    if (dy > 90) navCloseSheet();
    sy = null;
  });

  const SHEETS = {
    qr: () => `
      <h3>كارنيه العضوية الرقمي</h3>
      <p>اعرض الكود لموظف الفرع للتحقق من عضويتك</p>
      <div class="sheet-qr"><div class="qr lg" id="sheetQr"></div></div>
      <p><b style="color:var(--navy)">محمد أحمد علي</b> • رقم القيد 501</p>
      <span class="pill pill-ok" style="margin-top:8px"><i></i>العضوية سارية حتى 12/2026</span>
      <button class="btn btn-ghost btn-block" data-close-sheet>إغلاق</button>`,
    help: () => `
      <div class="sheet-ic">${icon('help')}</div>
      <h3>المساعدة والتواصل</h3>
      <div class="hours card" style="box-shadow:none;border:1.5px solid var(--line)">
        <div class="kv"><span>مواعيد العمل</span><b>الأحد – الخميس، 9 ص – 3 م</b></div>
        <div class="kv"><span>الخط الساخن</span><b dir="ltr">02-27943166</b></div>
        <div class="kv"><span>البريد</span><b>info@zahatechs.com</b></div>
        <div class="kv"><span>المقر الرئيسي</span><b>القاهرة</b></div>
      </div>
      <a class="btn btn-primary btn-block" href="tel:0227943166">${icon('phone')} اتصل الآن</a>`,
    soon: title => `
      <div class="sheet-ic">${icon('sparkle')}</div>
      <h3>${title}</h3>
      <p>هذه الخدمة قيد التطوير وستكون متاحة قريباً على التطبيق. سنرسل لك إشعاراً فور إطلاقها.</p>
      <button class="btn btn-primary btn-block" data-close-sheet data-toast="سيتم إشعارك عند إطلاق الخدمة">أبلغني عند الإتاحة</button>`,
    logout: () => `
      <div class="sheet-ic" style="background:var(--bad-bg);color:var(--bad)">${icon('logout')}</div>
      <h3>تسجيل الخروج</h3>
      <p>هل أنت متأكد أنك تريد تسجيل الخروج من حسابك؟</p>
      <div style="display:flex;gap:10px">
        <button class="btn btn-ghost" style="flex:1" data-close-sheet>إلغاء</button>
        <button class="btn btn-primary" style="flex:1;background:var(--bad);box-shadow:none" data-confirm-logout>خروج</button>
      </div>`,
  };

  /* ---------------- Toast ---------------- */
  let toastT;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('is-on'), 2200);
  }

  /* ---------------- Ripple ---------------- */
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn, .svc, .qitem, .menu-item, .row-card, .alert-strip, .chip');
    if (!b) return;
    const r = b.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.style.overflow = 'hidden';
    b.appendChild(s);
    setTimeout(() => s.remove(), 650);
  });

  /* ---------------- History (phone / browser back button) ----------------
     Entries on top of the base page: [tab?][detail screens...][sheet?]
     UI actions go through nav*(); popstate performs the actual step back. */
  let tabEntry = false, sheetEntry = false, suppressPop = false, pendingTabPush = false;

  function navPush(name) {
    if (sheetEntry) { sheetEntry = false; closeSheet(); history.replaceState({ k: 'screen' }, ''); }
    else history.pushState({ k: 'screen' }, '');
    push(name);
  }
  function navBack() { history.back(); }
  function navOpenSheet(html) {
    openSheet(html);
    if (!sheetEntry) { history.pushState({ k: 'sheet' }, ''); sheetEntry = true; }
  }
  function navCloseSheet() {
    if (sheetEntry) history.back(); else closeSheet();
  }
  function navTab(name, opts) {
    let remove = stack.length + (sheetEntry ? 1 : 0);
    closeSheet(); sheetEntry = false;
    if (name === 'home' && tabEntry) { remove++; tabEntry = false; }
    const needTabEntry = name !== 'home' && !tabEntry;
    goTab(name, opts);
    if (remove > 0) {
      suppressPop = true; pendingTabPush = needTabEntry;
      history.go(-remove);
    } else if (needTabEntry) {
      history.pushState({ k: 'tab' }, ''); tabEntry = true;
    }
  }
  function navReset() {
    const remove = stack.length + (sheetEntry ? 1 : 0) + (tabEntry ? 1 : 0);
    sheetEntry = false; tabEntry = false;
    if (remove > 0) { suppressPop = true; pendingTabPush = false; history.go(-remove); }
  }
  window.addEventListener('popstate', () => {
    if (suppressPop) {
      suppressPop = false;
      if (pendingTabPush) { history.pushState({ k: 'tab' }, ''); tabEntry = true; pendingTabPush = false; }
      return;
    }
    if (sheetEntry) { sheetEntry = false; closeSheet(); return; }
    if (stack.length) { back(); return; }
    if (tabEntry) { tabEntry = false; goTab('home'); }
  });

  /* ---------------- Global click delegation ---------------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-push],[data-back],[data-tab-go],[data-tab-go-root],[data-sheet],[data-soon],[data-success],[data-home],[data-logout],[data-confirm-logout],[data-close-sheet],[data-toast],[data-upload],[data-step]');
    if (!t) return;
    const d = t.dataset;

    if ('toast' in d) toast(d.toast);
    if ('closeSheet' in d) navCloseSheet();
    if (d.push) { navPush(d.push); return; }
    if ('back' in d) { navBack(); return; }
    if (d.tabGo) { navTab(d.tabGo, { seg: d.seg }); return; }
    if (d.tabGoRoot) { navTab(d.tabGoRoot, { seg: 'certs' }); return; }
    if ('home' in d) { navTab('home'); return; }
    if (d.soon) { navOpenSheet(SHEETS.soon(d.soon)); return; }
    if (d.sheet) {
      navOpenSheet(SHEETS[d.sheet]());
      if (d.sheet === 'qr') buildQR($('#sheetQr'));
      return;
    }
    if ('logout' in d) { navOpenSheet(SHEETS.logout()); return; }
    if ('confirmLogout' in d) {
      navReset();
      closeSheet();
      $('#loginForm').reset();
      showRoot('login');
      return;
    }
    if ('upload' in d) {
      t.classList.add('is-done');
      t.querySelector('use').setAttribute('href', '#i-check');
      toast('تم رفع الملف');
    }
    if (d.step) {
      const val = t.parentElement.querySelector('[data-step-val]');
      val.textContent = Math.min(10, Math.max(1, +val.textContent + +d.step));
    }
  });

  // Escape key = hardware back (desktop preview)
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && (sheetEntry || stack.length || tabEntry)) history.back();
  });
  /* ---------------- PWA: offline + installable ---------------- */
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
})();
