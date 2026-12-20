/**
 * Passforge interface translations (English default, Arabic support).
 *
 * Pure data + tiny DOM helpers. English source text for static markup is
 * captured from index.html once at startup, so switching back to English is
 * always exact. Dynamic messages live in MESSAGES below.
 */

export const DEFAULT_LOCALE = "en";
export const SUPPORTED_LOCALES = Object.freeze(["en", "ar"]);
export const LANG_STORAGE_KEY = "passforge.lang";

const RTL_LOCALES = new Set(["ar"]);

function normalizeLocale(value) {
  return value === "ar" ? "ar" : "en";
}

/* ───────────────────────────── Dynamic messages ───────────────────────────── */

export const MESSAGES = Object.freeze({
  en: Object.freeze({
    "lang.group": "Language",
    "copy.copy": "Copy",
    "copy.copied": "Copied!",
    "gen.copyAria": "Copy password to clipboard",
    "gen.copyCopiedAria": "Password copied to clipboard",
    "forge.name.copyAria": "Copy name to clipboard",
    "forge.name.copyCopiedAria": "Name copied to clipboard",
    "forge.email.copyAria": "Copy email address to clipboard",
    "forge.email.copyCopiedAria": "Email address copied to clipboard",
    "strength.1": "Weak",
    "strength.2": "Fair",
    "strength.3": "Good",
    "strength.4": "Strong",
    "strength.5": "Fort Knox",
    "strength.meterValue": "{label}, {bits} bits of entropy",
    "pass.copyAria": "Copy passphrase to clipboard",
    "pass.copyCopiedAria": "Passphrase copied to clipboard",
    "announce.passwordGenerated": "New password generated.",
    "announce.noPassword": "No password to copy yet.",
    "announce.copyFailPassword":
      "Couldn't copy automatically. Select the password and copy it manually.",
    "announce.passwordCopied": "Password copied to clipboard.",
    "announce.passwordFailed":
      "Password generation failed. Secure randomness is unavailable.",
    "announce.passphraseGenerated": "New passphrase generated.",
    "announce.noPassphrase": "No passphrase to copy yet.",
    "announce.copyFailPassphrase":
      "Couldn't copy automatically. Select the passphrase and copy it manually.",
    "announce.passphraseCopied": "Passphrase copied to clipboard.",
    "announce.passphraseFailed":
      "Passphrase generation failed. Secure randomness is unavailable.",
    "announce.keepOneType": "Keep at least one character type selected.",
    "announce.nameForged": "New name forged.",
    "announce.nameFailed": "Name generation failed. Secure randomness is unavailable.",
    "announce.emailForged": "New email idea forged.",
    "announce.emailFailed": "Email generation failed.",
    "announce.noName": "No name to copy yet.",
    "announce.noEmail": "No email address to copy yet.",
    "announce.copyFailName":
      "Couldn't copy automatically. Select the name and copy it manually.",
    "announce.copyFailEmail":
      "Couldn't copy automatically. Select the email address and copy it manually.",
    "announce.nameCopied": "Name copied to clipboard.",
    "announce.emailCopied": "Email address copied to clipboard.",
    "error.password":
      "Couldn't generate a password. Open this page in a modern browser with Web Crypto enabled and reload.",
    "error.passphrase":
      "Couldn't generate a passphrase. Open this page in a modern browser with Web Crypto enabled and reload.",
    "error.name":
      "Couldn't forge a name. Open this page in a modern browser with Web Crypto enabled and reload.",
    "error.email": "Couldn't forge an email idea. Pick a domain and try again.",
  }),
  ar: Object.freeze({
    /* Meta + header */
    "meta.title": "Passforge — مولّد كلمات مرور قوية مجاني",
    "meta.description":
      "أنشئ كلمات مرور عشوائية قوية مجاناً — مع أسماء للألعاب وأفكار لعناوين البريد الإلكتروني — تُولَّد بخصوصية داخل متصفحك ولا تُرسَل أو تُحفَظ.",
    "meta.ogTitle": "Passforge — صعب التخمين. سهل الاستخدام.",
    "meta.ogDescription":
      "مولّد كلمات مرور قوية مجاني وخاص يعمل في المتصفح فقط، مع مولّدي أسماء وأفكار بريد إلكتروني. صفر تتبّع، وبلا تسجيل.",
    "skip.link": "انتقل إلى مولّد كلمات المرور",
    "brand.home": "الصفحة الرئيسية لـ Passforge",
    "nav.primary": "التنقّل الرئيسي",
    "nav.more": "أدوات أخرى",
    "nav.how": "كيف يعمل",
    "nav.math": "الرياضيات",
    "nav.faq": "الأسئلة الشائعة",
    "lang.group": "اللغة",
    "header.pill": "مجاني بالكامل",

    /* Hero */
    "hero.eyebrow": "مولّد كلمات مرور مجاني",
    "hero.h1bold": "صعب التخمين.",
    "hero.h1serif": "سهل الاستخدام.",
    "hero.lede":
      "اصنع كلمات مرور تستغرق من حواسيب العالم أكثر من عمر الكون لكسرها — مجاناً، وفوراً، وداخل متصفحك مباشرة.",
    "hero.trust1": "يعمل بالكامل داخل متصفحك",
    "hero.trust2": "لا يُرسَل شيء أو يُحفَظ أو يُتتبَّع",
    "hero.trust3": "مجاني للأبد. بلا حاجة إلى حساب.",
    "stats.aria": "الإعدادات الافتراضية في Passforge",
    "stats.chars": "حرفاً افتراضياً",
    "stats.bits": "بت من الإنتروبيا",
    "stats.stored": "كلمات مرور محفوظة",

    /* Generator */
    "gen.title": "كلمة مرورك",
    "gen.badge": "محلي فقط",
    "gen.outputAria": "كلمة المرور المولّدة",
    "gen.copyAria": "نسخ كلمة المرور إلى الحافظة",
    "gen.bitsUnit": "بت من الإنتروبيا",
    "gen.crackPrefix": "الزمن التقديري للكسر:",
    "gen.length": "الطول",
    "gen.presetsAria": "قيم الطول الجاهزة",
    "gen.lengthSliderAria": "طول كلمة المرور",
    "gen.charsetLegend": "أنواع الأحرف",
    "gen.upper": "أحرف كبيرة",
    "gen.lower": "أحرف صغيرة",
    "gen.numbers": "أرقام",
    "gen.symbols": "رموز",
    "gen.ambiguous": "استبعاد الأحرف المتشابهة",
    "gen.ambiguousSample": "يحذف <bdi dir=\"ltr\">0 O o 1 l I |</bdi>",
    "gen.regen": "ولّد كلمة مرور أخرى",
    "gen.note": "لا شيء يُحفَظ أو يُرسَل",
    "strength.label": "القوة",
    "strength.meterAria": "قوة كلمة المرور",
    "strength.1": "ضعيفة",
    "strength.2": "مقبولة",
    "strength.3": "جيدة",
    "strength.4": "قوية",
    "strength.5": "حصن منيع",
    "strength.meterValue": "{label}، {bits} بت من الإنتروبيا",
    "gen.copyCopiedAria": "تم نسخ كلمة المرور إلى الحافظة",

    /* Ticker */
    "ticker.random": "عشوائية مشفّرة",
    "ticker.extras": "كلمات مرور وأسماء وبريد",
    "ticker.free": "مجاني بالكامل للأبد",
    "ticker.tracking": "بلا أي تتبّع",
    "ticker.signup": "بلا تسجيل",
    "ticker.offline": "يعمل دون اتصال",
    "ticker.stored": "لا نخزّن شيئاً",

    /* More forges */
    "extras.kicker": "المزيد من الأدوات",
    "extras.title": "اسم. وبريد إلكتروني.<br><em>كلاهما لك.</em>",
    "extras.intro":
      "اختر اسماً للعب، أو اسم مستخدم، أو فكرة بريد إلكتروني — تُصنع بالطريقة نفسها الخاصة، داخل متصفحك فقط، مثل كلمة مرورك.",
    "copy.copy": "نسخ",
    "copy.copied": "تم النسخ!",

    /* Passphrase generator */
    "pass.kicker": "مولّد عبارات المرور",
    "pass.title": "كلمات يمكنك تذكّرها.<br><em>وتبقى صعبة التخمين.</em>",
    "pass.intro":
      "كوّن عبارة مرور عشوائية من قائمة محلية تضم 2,411 كلمة إنجليزية شائعة — لا يُجلب شيء ولا يُحفَظ.",
    "pass.cardTitle": "عبارة المرور الخاصة بك",
    "pass.outputAria": "عبارة المرور المولّدة",
    "pass.copyAria": "نسخ عبارة المرور إلى الحافظة",
    "pass.copyCopiedAria": "تم نسخ عبارة المرور إلى الحافظة",
    "pass.entropy": "الإنتروبيا",
    "pass.words": "الكلمات",
    "pass.wordsSliderAria": "عدد الكلمات",
    "pass.separator": "الفاصل",
    "pass.sep.dash": "شرطة",
    "pass.sep.space": "مسافة",
    "pass.sep.dot": "نقطة",
    "pass.options": "الخيارات",
    "pass.capitalize": "تكبير أول حرف",
    "pass.addNumber": "إضافة رقم",
    "pass.regen": "ولّد عبارة مرور أخرى",

    "forge.name.kicker": "مولّد الأسماء",
    "forge.name.title": "للألعاب. ولأي شيء آخر.",
    "forge.name.outputAria": "الاسم المولّد",
    "forge.name.copyAria": "نسخ الاسم إلى الحافظة",
    "forge.name.copyCopiedAria": "تم نسخ الاسم إلى الحافظة",
    "forge.name.hint": "للألعاب، والملفات الشخصية، وأي شيء آخر. لا يُحفَظ أي شيء.",
    "forge.name.vibe": "الطابع",
    "forge.name.vibe.gamer": "لاعب",
    "forge.name.vibe.fantasy": "فانتازيا",
    "forge.name.vibe.cozy": "دافئ",
    "forge.name.vibe.funny": "فكاهي",
    "forge.name.lettering": "طريقة الكتابة",
    "forge.name.numbers": "إضافة أرقام",
    "forge.name.button": "اصنع اسماً آخر",

    "forge.email.kicker": "مولّد البريد",
    "forge.email.title": "فكرة عنوان بريد، في ثوانٍ.",
    "forge.email.outputAria": "فكرة عنوان البريد الإلكتروني المولّدة",
    "forge.email.copyAria": "نسخ عنوان البريد الإلكتروني إلى الحافظة",
    "forge.email.copyCopiedAria": "تم نسخ عنوان البريد الإلكتروني إلى الحافظة",
    "forge.email.hint":
      "مجرد فكرة — لا يُنشأ صندوق بريد، ولا يُتحقق من توفّر العنوان. تعمل الأسماء العربية أيضاً.",
    "forge.email.nameLabel": "اسمك",
    "forge.email.optional": "اختياري",
    "forge.email.namePlaceholder": "مثال: مايا حسن",
    "forge.email.style": "الأسلوب",
    "forge.email.professional": "احترافي",
    "forge.email.casual": "عفوي",
    "forge.email.playful": "مرح",
    "forge.email.domain": "النطاق",
    "forge.email.button": "اصنع بريداً آخر",

    /* How it works */
    "how.kicker": "لماذا Passforge",
    "how.title": "القوة ليست إعداداً.<br><em>إنها الافتراضي.</em>",
    "how.intro":
      "لا حيل، ولا بيع إضافي، ولا اتصال خفي بنا. مجرد كلمة مرور قوية جداً، على بُعد نقرة واحدة.",
    "how.f1.title": "عشوائية حقيقية، لا مجرد خلط.",
    "how.f1.body":
      "تُبنى كلمة مرورك من مولّد الأرقام العشوائية الآمن تشفيرياً في جهازك. بلا <code>Math.random()</code>، ولا بذور، ولا أنماط — وطريقة «أخذ العينات بالرفض» تجعل كل حرف محتملاً بالقدر نفسه.",
    "how.f2.title": "تُولَد وتنمو داخل جهازك.",
    "how.f2.body":
      "يعمل Passforge بالكامل داخل متصفحك كملفات ثابتة. كلمة مرورك لا تعبر الشبكة قط، ولا تلمس أي خادم، ولا تُكتب في أي مساحة تخزين. أغلق التبويب وستختفي.",
    "how.f2.tag": "بدون خوادم",
    "how.f3.title": "قوية قبل أن تلمس أي إعداد.",
    "how.f3.body":
      "الافتراضي هو 24 حرفاً من الأنواع الأربعة كلها، مع ضمان حرف واحد على الأقل من كل نوع. أي 155 بتاً من الإنتروبيا قبل أن تغيّر أي إعداد.",
    "how.f3.tag": "155 بتاً افتراضياً",

    /* The math */
    "math.kicker": "الرياضيات",
    "math.title": "الرياضيات<br><em>في صفّك.</em>",
    "math.lede":
      "قوة كلمة المرور في الحقيقة لعبة تخمين. كل حرف إضافي يضاعف عدد كلمات المرور الممكنة بمقدار حجم مجموعة الأحرف. كبّر المجموعة وأطِل كلمة المرور، وستتضخم التخمينات المطلوبة بشكل هائل.",
    "math.formulaLabel": "الإنتروبيا",
    "math.formulaBody": "الطول × <bdi dir=\"ltr\">log<sub>2</sub>(عدد الرموز)</bdi>",
    "math.note":
      "أزمنة الكسر تقديرات لهجوم دون اتصال بمعدل 100 مليار تخمين في الثانية على كلمة مرور مولّدة عشوائياً، بافتراض أن المهاجم يعرف إعداداتك. تختلف الهجمات في الواقع — ويبقى إعادة الاستخدام أسرع طريق لفقدان حساب. استخدم كلمة مرور فريدة في كل مكان وفعّل المصادقة الثنائية.",
    "math.receiptTitle": "تقدير زمن الكسر",
    "math.receiptBadge": "الأنواع الأربعة",
    "math.receiptSub": "مجموعة من 88 حرفاً · 100 مليار تخمين/ثانية",
    "math.caption":
      "زمن الكسر التقديري دون اتصال حسب طول كلمة المرور عند تفعيل الأحرف الكبيرة والصغيرة والأرقام والرموز جميعاً.",
    "math.colLength": "الطول",
    "math.colEntropy": "الإنتروبيا",
    "math.colTime": "زمن الكسر",
    "math.row8.bits": "52 بت",
    "math.row8.time": "5 ساعات",
    "math.row12.bits": "78 بت",
    "math.row12.time": "3.4 × 10<sup>4</sup> سنة",
    "math.row16.bits": "103 بت",
    "math.row16.time": "2.0 × 10<sup>12</sup> سنة",
    "math.row24.bits": "155 بت",
    "math.row24.time": "7.4 × 10<sup>27</sup> سنة",
    "math.receiptFoot": "الصف المميّز هو الافتراضي في Passforge. بافتراض متوسط الحظ.",

    /* FAQ */
    "faq.kicker": "أسئلة جيدة",
    "faq.title": "قبل<br><em>أن تسأل.</em>",
    "faq.intro":
      "إجابات مختصرة عن الأمور التي يتساءل عنها الناس عادةً بشأن مولّد كلمات مرور مجاني.",
    "faq.q1": "هل Passforge مجاني حقاً؟",
    "faq.a1":
      "نعم — كل كلمة مرور، وكل إعداد، وإلى الأبد. لا حاجة إلى حساب، ولا بريد إلكتروني، ولا جدار دفع، ولا إعلانات. لا شيء للتسجيل فيه ولا شيء للشراء. إن أردت دعم Passforge فاستخدمه فقط.",
    "faq.q2": "هل تُرسَل كلمات مروري أو تُحفَظ في أي مكان؟",
    "faq.a2":
      "لا. يتم التوليد بالكامل داخل متصفحك باستخدام JavaScript وواجهة Web Crypto API. تُحمَّل هذه الصفحة كملفات ثابتة، ولا تجري أي طلبات شبكة بعد التحميل، ولا تضع أي ملفات تعريف ارتباط (كوكيز)، ولا تشغّل أي تحليلات. أغلق التبويب أو حدّثه وستختفي كلمة المرور — لذا احفظها في مدير كلمات المرور أولاً.",
    "faq.q3": "كيف أعرف أن العشوائية حقيقية؟",
    "faq.a3":
      "تأتي كلمات المرور من <code>crypto.getRandomValues()</code>، وهو مولّد الأرقام العشوائية الآمن تشفيرياً في المتصفح. نستخدم أخذ العينات بالرفض حتى لا يُفضَّل أي حرف، وخلط Fisher–Yates حتى لا يُفضَّل أي موضع. لا توجد تواريخ ولا عدّادات ولا معادلات.",
    "faq.q4": "كم يجب أن يكون طول كلمة المرور؟",
    "faq.a4":
      "استهدف 16 حرفاً على الأقل في الحسابات المهمة؛ والافتراضي البالغ 24 حرفاً يكفي أكثر من اللازم لمعظم الاستخدامات. الأطول أفضل، والأنواع الأربعة كلها مفعّلة افتراضياً. راقب مؤشر القوة وهو يتحدّث مع كل تعديل.",
    "faq.q5": "هل يمكنني استخدام كلمة واحدة لكل الحسابات؟",
    "faq.a5":
      "من فضلك لا تفعل. استخدم كلمة مرور فريدة لكل موقع واحفظها في مدير كلمات المرور. الكلمة القوية لن تنفعك إذا تسرّبت من موقع آخر وأُعيد استخدامها. أضف المصادقة الثنائية حيثما توفرت.",
    "faq.q6": "ماذا لو كان الموقع لا يقبل الرموز أو كلمات المرور الطويلة؟",
    "faq.a6":
      "ألغِ تحديد «رموز» أو قصّر الطول — فكلمات المرور المكوّنة من أحرف وأرقام تبقى قوية بطول 20 حرفاً فأكثر. إذا كان الموقع يحدّد الحد الأقصى عند 12 حرفاً مثلاً، فولّد كلمة مرور جديدة من 12 حرفاً لهذا الموقع وحده ودع مدير كلمات المرور يتذكّرها.",
    "faq.q7": "ما الغرض من مولّدي الأسماء والبريد؟",
    "faq.a7":
      "إنهما مولّدان سريعان للأفكار: أسماء لألعاب، وأسماء مستخدمين، وأسماء ملفات شخصية، وأنماط لعناوين البريد الإلكتروني. تأتي الأسماء من قوائم كلمات صغيرة منتقاة، وتستخدم أفكار البريد الاسم الاختياري الذي تكتبه أو اسماً عشوائياً، وتعمل مع الأسماء العربية أيضاً. كلاهما يستخدم العشوائية الآمنة نفسها التي تستخدمها كلمات المرور، ويعمل بالكامل في متصفحك. لا يُسجَّل شيء، ولا يُرسَل شيء، ولا يُتحقق من التوفر — والاسم المكتوب في مولّد البريد لا يُحفَظ أبداً.",
    "faq.q8": "هل يعمل دون اتصال بالإنترنت؟",
    "faq.a8":
      "بمجرد تحميل هذه الصفحة، نعم. كل شيء مكتفٍ بذاته، فيمكنك إبقاء التبويب مفتوحاً أو حفظ الصفحة وتوليد كلمات المرور دون اتصال.",

    /* CTA */
    "cta.kicker": "بلا تسجيل. بلا مفاجآت.",
    "cta.title": "كلمة مرورك التالية<br><em>صعبة التخمين سلفاً.</em>",
    "cta.text": "24 حرفاً. 155 بتاً من الإنتروبيا. بتكلفة صفر. هيّا — اصنع واحدة.",
    "cta.button": "اصنع كلمة مرور جديدة",

    /* Footer */
    "footer.tagline":
      "كلمات مرور قوية، وأسماء، وأفكار بريد إلكتروني. مجاناً للأبد، تُصنَع داخل متصفحك.",
    "footer.navAria": "روابط التذييل",
    "footer.link.generator": "مولّد كلمات المرور",
    "footer.link.passphrase": "مولّد عبارات المرور",
    "footer.link.more": "أدوات أخرى",
    "footer.link.how": "كيف يعمل",
    "footer.link.math": "الرياضيات",
    "footer.link.faq": "الأسئلة الشائعة",
    "footer.copy": "Passforge. لا حسابات مطلوبة، ولا إعلانات، ولا مفاجآت.",
    "footer.backTop": "العودة إلى الأعلى",

    /* No-JS notice */
    "noscript":
      "يحتاج Passforge إلى JavaScript لتوليد كلمات المرور والأسماء وأفكار البريد الإلكتروني بأمان داخل متصفحك. يُرجى تفعيله وإعادة تحميل الصفحة.",

    /* Dynamic messages */
    "announce.passwordGenerated": "تم توليد كلمة مرور جديدة.",
    "announce.noPassword": "لا توجد كلمة مرور لنسخها بعد.",
    "announce.copyFailPassword":
      "تعذّر النسخ تلقائياً. حدّد كلمة المرور وانسخها يدوياً.",
    "announce.passwordCopied": "تم نسخ كلمة المرور إلى الحافظة.",
    "announce.passwordFailed":
      "فشل توليد كلمة المرور. العشوائية الآمنة غير متاحة.",
    "announce.passphraseGenerated": "تم توليد عبارة مرور جديدة.",
    "announce.noPassphrase": "لا توجد عبارة مرور لنسخها بعد.",
    "announce.copyFailPassphrase":
      "تعذّر النسخ تلقائياً. حدّد عبارة المرور وانسخها يدوياً.",
    "announce.passphraseCopied": "تم نسخ عبارة المرور إلى الحافظة.",
    "announce.passphraseFailed": "فشل توليد عبارة المرور. العشوائية الآمنة غير متاحة.",
    "announce.keepOneType": "أبقِ نوعاً واحداً على الأقل من الأحرف محدّداً.",
    "announce.nameForged": "تم صنع اسم جديد.",
    "announce.nameFailed": "فشل توليد الاسم. العشوائية الآمنة غير متاحة.",
    "announce.emailForged": "تم صنع فكرة بريد جديدة.",
    "announce.emailFailed": "فشل توليد البريد الإلكتروني.",
    "announce.noName": "لا يوجد اسم لنسخه بعد.",
    "announce.noEmail": "لا يوجد عنوان بريد إلكتروني لنسخه بعد.",
    "announce.copyFailName": "تعذّر النسخ تلقائياً. حدّد الاسم وانسخه يدوياً.",
    "announce.copyFailEmail":
      "تعذّر النسخ تلقائياً. حدّد عنوان البريد الإلكتروني وانسخه يدوياً.",
    "announce.nameCopied": "تم نسخ الاسم إلى الحافظة.",
    "announce.emailCopied": "تم نسخ عنوان البريد الإلكتروني إلى الحافظة.",
    "error.password":
      "تعذّر توليد كلمة المرور. افتح هذه الصفحة في متصفح حديث مع تفعيل Web Crypto وأعد التحميل.",
    "error.passphrase":
      "تعذّر توليد عبارة المرور. افتح هذه الصفحة في متصفح حديث مع تفعيل Web Crypto وأعد التحميل.",
    "error.name":
      "تعذّر صنع الاسم. افتح هذه الصفحة في متصفح حديث مع تفعيل Web Crypto وأعد التحميل.",
    "error.email": "تعذّر صنع فكرة البريد. اختر نطاقاً وحاول مرة أخرى.",
  }),
});

/* ───────────────────────────── Locale state ───────────────────────────── */

let currentLocale = DEFAULT_LOCALE;

export function getLocale() {
  return currentLocale;
}

export function isRtl(locale = currentLocale) {
  return RTL_LOCALES.has(locale);
}

export function translate(key, vars = {}, locale = currentLocale) {
  const table = MESSAGES[locale] ?? MESSAGES.en;
  let template = table[key];
  if (template === undefined) template = MESSAGES.en[key];
  if (template === undefined) return key;
  if (!vars || typeof template !== "string") return template;
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  );
}

/** Shorthand used by the UI layer. */
export function t(key, vars) {
  return translate(key, vars, currentLocale);
}

/* ───────────────────────────── Counts ───────────────────────────── */

const CHARACTER_FORMS = Object.freeze({
  one: "حرف",
  two: "حرفان",
  few: "أحرف",
  many: "حرفاً",
});

/**
 * Pick the Arabic plural form for a cardinal number.
 * 1 → one, 2 → two, 3–10 (and 103–110…) → few, 11–99 (and 111–199…) → many;
 * 0 and exact hundreds use the singular noun.
 */
export function arabicPluralForm(count, forms) {
  const n = Math.abs(Math.trunc(Number(count) || 0));
  const mod100 = n % 100;
  if (n === 1) return forms.one;
  if (n === 2) return forms.two;
  if (mod100 >= 3 && mod100 <= 10) return forms.few;
  if (mod100 >= 11 && mod100 <= 99) return forms.many;
  return forms.one;
}

/** "24 characters" / "24 حرفاً" for the slider's accessible value. */
export function formatCharacters(count, locale = currentLocale) {
  const n = Math.round(Number(count) || 0);
  if (locale === "ar") {
    return `${n.toLocaleString("en-US")} ${arabicPluralForm(n, CHARACTER_FORMS)}`;
  }
  return `${n} ${n === 1 ? "character" : "characters"}`;
}

const WORD_FORMS = Object.freeze({
  one: "كلمة",
  two: "كلمتان",
  few: "كلمات",
  many: "كلمة",
});

/** "4 words" / "4 كلمات" for the passphrase count slider. */
export function formatWords(count, locale = currentLocale) {
  const n = Math.round(Number(count) || 0);
  if (locale === "ar") {
    return `${n.toLocaleString("en-US")} ${arabicPluralForm(n, WORD_FORMS)}`;
  }
  return `${n} ${n === 1 ? "word" : "words"}`;
}

/* ───────────────────────────── DOM application ───────────────────────────── */

const captures = new WeakMap();

function parseAttrSpec(spec) {
  return String(spec)
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const index = part.indexOf(":");
      if (index === -1) return null;
      const attr = part.slice(0, index).trim();
      const key = part.slice(index + 1).trim();
      return attr && key ? { attr, key } : null;
    })
    .filter(Boolean);
}

function captureOriginals(root) {
  const textEntries = [];
  const htmlEntries = [];
  const attrEntries = [];

  for (const el of root.querySelectorAll("[data-i18n]")) {
    textEntries.push({ el, key: el.getAttribute("data-i18n"), original: el.textContent });
  }
  for (const el of root.querySelectorAll("[data-i18n-html]")) {
    htmlEntries.push({
      el,
      key: el.getAttribute("data-i18n-html"),
      original: el.innerHTML,
    });
  }
  for (const el of root.querySelectorAll("[data-i18n-attr]")) {
    for (const { attr, key } of parseAttrSpec(el.getAttribute("data-i18n-attr"))) {
      attrEntries.push({ el, attr, key, original: el.getAttribute(attr) });
    }
  }

  return { textEntries, htmlEntries, attrEntries };
}

function getCaptured(root) {
  let captured = captures.get(root);
  if (!captured) {
    captured = captureOriginals(root);
    captures.set(root, captured);
  }
  return captured;
}

function localizedValue(locale, key, original, labelForWarning = "") {
  if (locale !== "ar") return original;
  const value = MESSAGES.ar[key];
  if (value === undefined) {
    if (typeof console !== "undefined") {
      console.warn(`Passforge i18n: missing Arabic message for "${key}"${labelForWarning}.`);
    }
    return original;
  }
  return value;
}

/**
 * Apply the locale to the document: root lang/dir plus all tagged text and
 * attributes. English simply restores the captured original markup.
 */
export function applyLocale(locale, root = document) {
  const next = normalizeLocale(locale);
  currentLocale = next;

  const docEl = root.documentElement ?? null;
  if (docEl) {
    docEl.lang = next;
    docEl.dir = RTL_LOCALES.has(next) ? "rtl" : "ltr";
  }

  if (!root || typeof root.querySelectorAll !== "function") return next;

  const { textEntries, htmlEntries, attrEntries } = getCaptured(root);

  for (const { el, key, original } of textEntries) {
    el.textContent = localizedValue(next, key, original);
  }
  for (const { el, key, original } of htmlEntries) {
    el.innerHTML = localizedValue(next, key, original);
  }
  for (const { el, attr, key, original } of attrEntries) {
    const value = localizedValue(next, key, original ?? "");
    if (value === null || value === undefined || value === "") {
      el.removeAttribute(attr);
    } else {
      el.setAttribute(attr, value);
    }
  }

  return next;
}

/**
 * Capture English originals (once) and apply the initial locale.
 * The locale comes from the early bootstrap script (saved preference or
 * browser language); English is used when nothing is available.
 */
export function initI18n(root = document, initialLocale) {
  const docEl = root?.documentElement;
  const fallback =
    initialLocale ?? docEl?.lang ?? (typeof navigator !== "undefined" ? navigator.language : "");
  const locale = normalizeLocale(String(fallback || "").slice(0, 2).toLowerCase());
  getCaptured(root);
  applyLocale(locale, root);
  return locale;
}

/* ───────────────────────────── Persistence ───────────────────────────── */

function storage() {
  try {
    const source = globalThis.window?.localStorage ?? globalThis.localStorage;
    return source ?? null;
  } catch {
    return null;
  }
}

export function readSavedLocale() {
  try {
    const saved = storage()?.getItem(LANG_STORAGE_KEY);
    return saved === "ar" || saved === "en" ? saved : null;
  } catch {
    return null;
  }
}

export function saveLocale(locale) {
  const next = normalizeLocale(locale);
  try {
    storage()?.setItem(LANG_STORAGE_KEY, next);
  } catch {
    // Storage can be blocked (private mode, embedded views). The language
    // simply won't persist across reloads.
  }
  return next;
}

/** Switch the active locale for the whole document. */
export function setLocale(locale, { root = document, persist = false } = {}) {
  const next = applyLocale(locale, root);
  if (persist) saveLocale(next);
  return next;
}
