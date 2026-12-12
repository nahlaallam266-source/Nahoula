import { AppState, Client, CourseLesson, DhikrItem, MoodId } from '../types';
import { BANHA_COORDS } from '../utils/prayer';

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function offsetDateKey(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return getLocalDateKey(d);
}

export const PASSION_MESSAGES: Record<MoodId, { title: string; message: string; microWin: string }[]> = {
  inspired: [
    {
      title: 'طاقتكِ النهارده تفتح أبواب كبيرة يا نهلة',
      message: 'استغلي الحماس ده في أهم خطوة مؤجلة عندكِ، حتى لو نص ساعة مركزة هتفرق في يومكِ كله.',
      microWin: 'اكتبي سكريبت ريل واحد سريع لعميل مفضل أو خلّصي نص درس من كورس الماركتنج.',
    },
    {
      title: 'شغفكِ هو سر تميزكِ يا نهولة',
      message: 'كل براند بتشتغلي عليه شايف لمستكِ وذوقكِ. كمّلي بنفس الروح الجميلة والهدوء.',
      microWin: 'راجعي تقويم العملاء وعلّمي على مهمة واحدة تخلصيها قبل العصر.',
    },
  ],
  need_push: [
    {
      title: 'الشغف مش دايماً بيجي قبل الشغل.. ساعات بيبدأ بعد أول 5 دقايق!',
      message: 'يا نهلة، إنتي عدّيتي أيام أصعب بكتير ووصلتي لـ 6 عملاء بتعبكِ. ابدئي بأصغر حاجة وماتحمّليش نفسكِ فوق طاقتكِ.',
      microWin: 'شغّلي مؤقت التركيز 15 دقيقة بس واكتبي فكرة واحدة أو كابشن قصير، والباقي هييجي لوحده.',
    },
    {
      title: 'بلاش مثالية زيادة يا نهولة — الإنجاز الصغير بيكسب',
      message: 'مش لازم تعملي كل حاجة النهارده. خطوة واحدة في شغلكِ ووردكِ وبشرتكِ كفاية جداً عشان تحسي بالفخر بالليل.',
      microWin: 'اشربي كوباية مية، صلي على النبي 10 مرات، وابدئي بمهمة واحدة سهلة.',
    },
    {
      title: 'افتكري ليه بدأتي يا نهلة',
      message: 'إنتي بتبني اسمكِ ومستقبلكِ خطوة بخطوة. كل ساعة مذاكرة في الكورس النهارده هي أضعاف رزق وثقة بكره بإذن الله.',
      microWin: 'افتحي درس واحد في الكورس واقرئي أول 10 دقايق منه بس.',
    },
  ],
  tired: [
    {
      title: 'خدي نفس عميق يا نهلة.. راحتكِ جزء من نجاحكِ',
      message: 'التعب رسالة من جسمكِ إنكِ محتاجة حنية على نفسكِ شوية. مفيش ذنب في إنكِ تهدّي النهارده عشان ترجعي أقوى.',
      microWin: 'اعملي روتين بشرتكِ باليوريا، اشربي مية، واكتفي بوردكِ الخفيف واستغفري.',
    },
    {
      title: 'ربنا شايف تعبكِ ومش بيضيعه أبداً يا نهولة',
      message: 'سلّمي همومكِ لله، وخلي النهارده يوم ترفيه بسيط ولطف بنفسكِ من غير جلد ذات.',
      microWin: 'اكتبي حاجة واحدة ممتنة ليها النهارده في دفتر الامتنان.',
    },
  ],
};

export const RELIGIOUS_SERMONS: { title: string; body: string; source: string }[] = [
  {
    title: 'جبر الخاطر وحسن الظن بالله',
    body: '«وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَى» — ليست العبرة في سرعة تحقق ما تتمنين، بل في يقينكِ أن الله يرتب لكِ الأجمل والأبقى، وما منعكِ شيئاً إلا ليفتح لكِ ما يرضي قلبكِ.',
    source: 'سورة الضحى · تأمل قرآني',
  },
  {
    title: 'بركة البكور والاستعانة بالله',
    body: 'قال النبي ﷺ: «اللَّهُمَّ بَارِكْ لأُمَّتِي فِي بُكُورِهَا». ساعة هادئة في أول اليوم بعد الفجر أو الصباح مع أذكاركِ وكوب دافئ تصنع بركة عجيبة في الرزق والوقت والتركيز.',
    source: 'حديث شريف',
  },
  {
    title: 'لا حول ولا قوة إلا بالله.. مفتاح الشغف',
    body: 'عندما تشعرين بفتور الهمة وثقل المهام، تبرّئي من حولكِ وقوتكِ إلى حول الله وقوته؛ فمن استعان بالله في شغله ومذاكرته، ذلّل الله له الصعاب وفتح عليه من حيث لا يحتسب.',
    source: 'موعظة قلبية',
  },
  {
    title: 'سيد الاستغفار وفتح الأرزاق',
    body: '«فَقُلْتُ اسْتَغْفِرُوا رَبَّكُمْ إِنَّهُ كَانَ غَفَّارًا * يُرْسِلِ السَّمَاءَ عَلَيْكُم مِّدْرَارًا» — الاستغفار يغسل القلق من القلب، ويجلب انشراح الصدر وتوفيق العمل والبركة في اليوم.',
    source: 'سورة نوح',
  },
  {
    title: 'قليل دائم خير من كثير منقطع',
    body: 'أحب الأعمال إلى الله أدومها وإن قلّ. صفحة قرآن كل يوم، ركعتا ضحى، وذكر مستمر وأنتِ تعملين أفضل عند الله من حماس يوم واحد ينقطع بعده القلب.',
    source: 'حديث متفق عليه',
  },
  {
    title: 'السكينة مع الصلاة على النبي ﷺ',
    body: 'قال النبي ﷺ لمن جعل صلاته عليه كلها: «إِذًا تُكْفَى هَمَّكَ، وَيُغْفَرُ لَكَ ذَنْبُكَ». كلما ضاق صدركِ من ضغط العملاء أو المهام، أكثري من الصلاة على الحبيب ﷺ وستري العجب.',
    source: 'حديث صحيح · الترمذي',
  },
  {
    title: 'رحمة الله بكِ في كل خطوة',
    body: '«أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ» — قلبكِ خُلق ليجد راحته في القرب من الله. لا تجعلي الدنيا ومشاغلها تسرق منكِ لحظة أنسكِ بربكِ.',
    source: 'سورة الرعد',
  },
];

export const DEFAULT_ADHKAR: DhikrItem[] = [
  {
    id: 'm-1',
    category: 'morning',
    text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.',
    targetCount: 1,
    virtue: 'استفتاح اليوم بالتوحيد وطلب البركة',
  },
  {
    id: 'm-2',
    category: 'morning',
    text: 'اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لاَ يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ.',
    targetCount: 1,
    virtue: 'سيد الاستغفار',
  },
  {
    id: 'm-3',
    category: 'morning',
    text: 'بِسْمِ اللَّهِ الَّذِي لاَ يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الأَرْضِ وَلاَ فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.',
    targetCount: 3,
    virtue: 'حصن من كل أذى بإذن الله',
  },
  {
    id: 'm-4',
    category: 'morning',
    text: 'حَسْبِيَ اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.',
    targetCount: 7,
    virtue: 'كفاية من هموم الدنيا والآخرة',
  },
  {
    id: 'm-5',
    category: 'morning',
    text: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلاَ تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ.',
    targetCount: 3,
    virtue: 'طلب التوفيق وصلاح الحال كله',
  },
  {
    id: 'm-6',
    category: 'morning',
    text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.',
    targetCount: 100,
    virtue: 'تُحط الخطايا وإن كانت مثل زبد البحر',
  },
  {
    id: 'e-1',
    category: 'evening',
    text: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.',
    targetCount: 1,
    virtue: 'ختام النهار بالحمد والتوكل',
  },
  {
    id: 'e-2',
    category: 'evening',
    text: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.',
    targetCount: 3,
    virtue: 'حفظ وأمان في المساء',
  },
  {
    id: 'e-3',
    category: 'evening',
    text: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالإِسْلاَمِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا.',
    targetCount: 3,
    virtue: 'حقٌّ على الله أن يرضيه',
  },
  {
    id: 'e-4',
    category: 'evening',
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ فِي الدُّنْيَا وَالآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي.',
    targetCount: 1,
    virtue: 'دعاء العافية والستر',
  },
  {
    id: 'p-1',
    category: 'after_prayer',
    text: 'أَسْتَغْفِرُ اللَّهَ (ثلاثاً) اللَّهُمَّ أَنْتَ السَّلاَمُ وَمِنْكَ السَّلاَمُ، تَبَارَكْتَ يَا ذَا الْجَلاَلِ وَالإِكْرَامِ.',
    targetCount: 1,
    virtue: 'عقب السلام من الفريضة',
  },
  {
    id: 'p-2',
    category: 'after_prayer',
    text: 'سُبْحَانَ اللَّهِ',
    targetCount: 33,
    virtue: 'التسبيح دبر كل صلاة',
  },
  {
    id: 'p-3',
    category: 'after_prayer',
    text: 'الْحَمْدُ لِلَّهِ',
    targetCount: 33,
    virtue: 'التحميد دبر كل صلاة',
  },
  {
    id: 'p-4',
    category: 'after_prayer',
    text: 'اللَّهُ أَكْبَرُ',
    targetCount: 33,
    virtue: 'التكبير دبر كل صلاة',
  },
  {
    id: 'p-5',
    category: 'after_prayer',
    text: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ.',
    targetCount: 1,
    virtue: 'دعاء عظيم أوصى به النبي ﷺ',
  },
  {
    id: 's-1',
    category: 'sleep',
    text: 'بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ، فَإِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ.',
    targetCount: 1,
    virtue: 'أمان الروح عند النوم',
  },
  {
    id: 's-2',
    category: 'sleep',
    text: 'قراءة آية الكرسي: اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ الْحَيُّ الْقَيُّومُ...',
    targetCount: 1,
    virtue: 'لا يزال عليك من الله حافظ حتى تصبح',
  },
  {
    id: 's-3',
    category: 'sleep',
    text: 'سُبْحَانَ اللَّهِ (33) وَالْحَمْدُ لِلَّهِ (33) وَاللَّهُ أَكْبَرُ (34).',
    targetCount: 1,
    virtue: 'خير من خادم وقوة للبدن',
  },
];

export function createDefaultClients(): Client[] {
  return [
    {
      id: 'clash-burger',
      name: 'كلاش برجر',
      industry: 'مطاعم وبرجر',
      color: '#C75B6B',
      notes: 'التركيز على لقطات السماش برجر والجبنة السايحة ووقت التوصيل السريع.',
      contentPlan: [
        {
          id: 'cb-c1',
          date: offsetDateKey(0),
          type: 'reel',
          title: 'ريل تحضير دبل كلاش برجر على الجريل',
          caption: 'لما الصوت لوحده يجوّعك.. دبل سماش بصوص كلاش السري جاهز يوصلك سخن!',
          status: 'in_progress',
        },
        {
          id: 'cb-c2',
          date: offsetDateKey(2),
          type: 'post',
          title: 'تصميم عرض الويك إند (كومبو الصحاب)',
          caption: 'اللمة متكملش غير مع بوكس كلاش.. اطلب دلوقتي وخلي العشا علينا.',
          status: 'todo',
        },
      ],
      tasks: [
        { id: 'cb-t1', title: 'مونتاج ريل الجبن السايح', status: 'in_progress', deadline: offsetDateKey(1) },
        { id: 'cb-t2', title: 'تسليم كابشنات الأسبوع التاني', status: 'todo', deadline: offsetDateKey(3) },
      ],
      links: [{ id: 'cb-l1', label: 'فولدر الفيديوهات الخام', url: 'https://drive.google.com' }],
      files: [{ id: 'cb-f1', name: 'دليل الهوية البصرية.pdf', note: 'ألوان البراند واللوجو المعتمد' }],
    },
    {
      id: 'brostaky',
      name: 'بروستاكي',
      industry: 'فرايد تشيكن وبروست',
      color: '#D48C46',
      notes: 'إبراز القرمشة والتتبيلة الخاصة وعروض العائلات.',
      contentPlan: [
        {
          id: 'br-c1',
          date: offsetDateKey(1),
          type: 'carousel',
          title: 'كاروسيل خطوات القرمشة الذهبية',
          caption: 'سر قرمشة بروستاكي في 5 خطوات.. من التتبيلة الطازة لحد سفرتك.',
          status: 'todo',
        },
      ],
      tasks: [
        { id: 'br-t1', title: 'كتابة سكريبت ريل التحدي الحار', status: 'todo', deadline: offsetDateKey(2) },
      ],
      links: [],
      files: [{ id: 'br-f1', name: 'منيو الأسعار الجديد.xlsx', note: 'مراجعة أسعار البوكسات' }],
    },
    {
      id: 'kofta-kafr-shukr',
      name: 'كفتة كفر شكر',
      industry: 'مشويات شرقية',
      color: '#638064',
      notes: 'الأجواء العائلية، جودة اللحمة البلدي، وخدمة العزومات.',
      contentPlan: [
        {
          id: 'kk-c1',
          date: offsetDateKey(0),
          type: 'post',
          title: 'بوست صينية العيلة للمشويات',
          caption: 'ريحة الفحم الأصلي وطعم المشويات البلدي من قلب كفر شكر لكل حبايبنا.',
          status: 'done',
        },
      ],
      tasks: [
        { id: 'kk-t1', title: 'تصوير سيشن المشويات القادم', status: 'todo', deadline: offsetDateKey(4) },
      ],
      links: [],
      files: [],
    },
    {
      id: 'eskimo',
      name: 'اسكيمو',
      industry: 'آيس كريم وحلويات',
      color: '#5B92A6',
      notes: 'ألوان مبهجة ونكهات الصيف والوافل والكريب.',
      contentPlan: [
        {
          id: 'es-c1',
          date: offsetDateKey(3),
          type: 'story',
          title: 'ستوري تفاعلي: تختار نكهة إيه النهارده؟',
          caption: 'مانجو طبيعي ولا بيستاشيو كرانش؟ صوتك هيحدد عرض بكرة!',
          status: 'todo',
        },
      ],
      tasks: [
        { id: 'es-t1', title: 'إعداد خطة الريلز الأسبوعية', status: 'in_progress', deadline: offsetDateKey(1) },
      ],
      links: [],
      files: [],
    },
    {
      id: 'marbelo',
      name: 'ماربليو',
      industry: 'رخام وديكور وتصميم',
      color: '#8B7394',
      notes: 'طابع راقي وفخم، قبل وبعد التنفيذ، استشارات التشطيب.',
      contentPlan: [
        {
          id: 'ma-c1',
          date: offsetDateKey(5),
          type: 'carousel',
          title: 'أفضل 4 أنواع رخام للمطابخ العصرية',
          caption: 'الفخامة تبدأ من التفاصيل.. دليلك لاختيار رخام يعيش معاكي العمر كله.',
          status: 'todo',
        },
      ],
      tasks: [
        { id: 'ma-t1', title: 'تجميع صور مشاريع التشطيب الأخيرة', status: 'todo', deadline: offsetDateKey(4) },
      ],
      links: [],
      files: [],
    },
    {
      id: 'momo',
      name: 'مومو',
      industry: 'مأكولات عصرية',
      color: '#B57B5A',
      notes: 'أسلوب شبابي سريع مع إبراز النكهات المميزة.',
      contentPlan: [
        {
          id: 'mo-c1',
          date: offsetDateKey(2),
          type: 'reel',
          title: 'ريل تجربة عملاء مومو',
          caption: 'أول قطمة دايماً بتفرق.. شوفوا رأي عملائنا في وجبات مومو الجديدة.',
          status: 'todo',
        },
      ],
      tasks: [
        { id: 'mo-t1', title: 'تحديث خطة الشهر القادم', status: 'todo', deadline: offsetDateKey(6) },
      ],
      links: [],
      files: [],
    },
  ];
}

export const DEFAULT_COURSE_LESSONS: CourseLesson[] = [
  {
    id: 'l-1',
    module: 'الأساسيات والاستراتيجية',
    title: 'تحديد الجمهور المستهدف وبناء البيرسونا',
    durationMinutes: 35,
    completed: true,
    notes: 'التركيز على نقاط الألم والاحتياج الحقيقي للعميل قبل كتابة أي إعلان.',
    tasks: [
      { id: 'lt-1', title: 'رسم بيرسونا لعميل مطعم برجر', done: true },
      { id: 'lt-2', title: 'تحديد 3 رسائل تسويقية لكل شريحة', done: false },
    ],
  },
  {
    id: 'l-2',
    module: 'صناعة المحتوى',
    title: 'بناء الكونتنت بلان الشهرية المتوازنة',
    durationMinutes: 45,
    completed: false,
    notes: 'توزيع المحتوى بين تعليمي وترفيهي وبيعي وبناء ثقة.',
    tasks: [
      { id: 'lt-3', title: 'تجهيز جدول نشر 12 بوست لعميل واحد', done: false },
    ],
  },
  {
    id: 'l-3',
    module: 'كتابة الإعلانات (Copywriting)',
    title: 'صياغة الهوك الجذاب والكابشن البيعي',
    durationMinutes: 40,
    completed: false,
    notes: 'أول 3 ثواني في الريل وأول سطر في الكابشن هما سر الأداء.',
    tasks: [
      { id: 'lt-4', title: 'كتابة 5 هوكات لريلز المطاعم', done: false },
    ],
  },
  {
    id: 'l-4',
    module: 'إدارة الإعلانات الممولة',
    title: 'هيكلة حملات ميتا وتحديد الميزانية',
    durationMinutes: 55,
    completed: false,
    notes: 'اختبار أكثر من Creative في مرحلة الاختبار قبل رفع الميزانية.',
    tasks: [
      { id: 'lt-5', title: 'تحليل نتائج حملة سابقة ومعدل النقر', done: false },
    ],
  },
  {
    id: 'l-5',
    module: 'التحليل والتقارير',
    title: 'قراءة مؤشرات الأداء وتقارير العملاء',
    durationMinutes: 30,
    completed: false,
    notes: 'ربط المشاهدات والتفاعل بالنتائج الفعلية والرسائل والطلبات.',
    tasks: [
      { id: 'lt-6', title: 'تصميم نموذج تقرير شهري مبسط', done: false },
    ],
  },
];

export function createInitialAppState(): AppState {
  const today = getLocalDateKey();
  const now = Date.now();
  return {
    userName: 'نهلة',
    darkMode: false,
    prayer: {
      ...BANHA_COORDS,
      adhanSound: 'makkah',
      muted: false,
      preReminderMinutes: 10,
    },
    adhkarItems: DEFAULT_ADHKAR,
    adhkarProgressDate: today,
    adhkarProgress: {},
    wird: {
      tasbihCount: 0,
      tasbihPhrase: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
      quranPagesRead: 0,
      quranDailyGoal: 4,
      morningDone: false,
      eveningDone: false,
      sleepDone: false,
      streak: 3,
      lastCompletedDate: null,
      historyDates: [],
    },
    alarm: {
      enabled: true,
      intervalMinutes: 30,
      targetTaps: 10,
      mode: 'both',
      lastTriggeredAt: now,
      nextTriggerAt: now + 30 * 60 * 1000,
      dailyCompletions: {},
      totalCompletedCount: 0,
    },
    clients: createDefaultClients(),
    course: {
      lessons: DEFAULT_COURSE_LESSONS,
      studyReminderTime: '20:00',
      studyReminderEnabled: true,
    },
    skincare: {
      glycolicWeekdays: [1, 4],
      morningProducts: ['غسول لطيف خالي من العطور', 'مرطب خفيف مناسب للبشرة', 'صنسكرين SPF 50+ بكمية كافية'],
      eveningProducts: ['غسول لطيف', 'كريم اليوريا المرطب والمجدد', 'مرطب حاجز البشرة'],
      glycolicLeaveMinutes: 15,
      logs: {},
    },
    todayTasks: [
      { id: 'qt-1', title: 'مراجعة كونتنت كلاش برجر', done: false },
      { id: 'qt-2', title: 'قراءة الورد اليومي والقرآن', done: false },
      { id: 'qt-3', title: 'مذاكرة درس من كورس الماركتنج', done: false },
    ],
    todayTasksDate: today,
    wellness: {
      mood: 'need_push',
      waterGlasses: 2,
      waterGoal: 8,
      waterDate: today,
      waterReminderMinutes: 90,
      lastWaterReminderAt: now,
      sermonReminderHours: 3,
      lastSermonAt: now,
      sermonIndex: 0,
      passionIndex: 0,
      gratitudeEntries: [],
      focusMinutesTotal: 0,
    },
  };
}
