/* ============================================================
   محتوى الكورس — مسار الويب (HTML / CSS / JavaScript)
   كل الدروس محفوظة هنا جوه التطبيق. بتفتح من غير نت ومن غير مفتاح.
   كل درس: عنوان، هدف، شرح، بلوكات كود (كل بلوك معاه شرح سطر بسطر)،
   تمرين، حل التمرين، وسؤال سريع بإجابة.
   ============================================================ */
window.HQ_COURSE = {
  id: 'web',
  title: 'مسار الويب',
  subtitle: 'HTML · CSS · JavaScript',
  intro: 'مسار من ١٠ دروس من الصفر لحد أول مشروع كامل. كل درس فيه شرح بسيط، كود جاهز للنسخ مع شرح سطر بسطر، تمرين وحله، وسؤال سريع في الآخر.',
  lessonMinutes: 10,

  /* كل درس بيربط ٤ مهام للفريق تلقائيًا */
  teamTasks: [
    { member: 'youssef', kind: 'سكريبت فيديو',   title: 'سكريبت فيديو درس: «{t}»' },
    { member: 'hazem',   kind: 'مشاهد ومونتاج',   title: 'مشاهد ومونتاج درس: «{t}»' },
    { member: 'noor',    kind: 'بوستات',          title: 'بوستات درس: «{t}»' },
    { member: 'youtube', kind: 'عنوان ووصف وSEO', title: 'عنوان ووصف وSEO درس: «{t}»' }
  ],

  lessons: [
    /* ======================= ١ ======================= */
    {
      id: 'w01', order: 1,
      title: 'إيه هي صفحة الويب',
      goal: 'تفهم إيه اللي بيحصل لما تفتح لينك، وتعرف مكوّنات أي صفحة.',
      body: [
        { h: 'الفكرة ببساطة', p: 'صفحة الويب ملف نصي. المتصفح بيقراه ويحوّله لشكل تشوفه. الملف نفسه مش فيه ألوان ولا صور معروضة. فيه أوامر، والمتصفح بينفّذها.' },
        { h: 'تلات لغات', p: 'HTML بتبني الهيكل (structure): عنوان، فقرة، صورة، زرار. CSS بتدّي الشكل (style): ألوان وخطوط ومسافات. JavaScript بتضيف التفاعل (interaction): زرار بيعمل حاجة، ورقم بيتغير من غير ما الصفحة تتحمل من جديد.' },
        { h: 'الصفحة بتوصل إزاي', p: 'انت بتكتب اللينك، والمتصفح بيطلب الملفات من سيرفر. السيرفر يبعت HTML و CSS و JavaScript والصور. المتصفح يرتّبهم ويعرض الصفحة.' },
        { h: 'إزاي تجرّب دلوقتي', p: 'على ويندوز: افتح Notepad. على ماك: افتح TextEdit وخلي التنسيق نص عادي من Format ← Make Plain Text. اكتب الكود اللي تحت، واحفظ الملف باسم index.html واختار All files.' },
        { h: 'خد بالك من الامتداد', p: 'ويندوز ممكن يخبي امتداد الملفات، فتحفظ الملف باسم index.html.txt ومش يفتح صح. فعّل «File name extensions» من تبويب View في الفولدر، أو غيّر الاسم من cmd بأمر ren.' },
        { h: 'تشوف الكود بتاع أي صفحة', p: 'دوس F12 أو كليك يمين ← Inspect. تبويب Elements بيوريك الـHTML اللي المتصفح شايفه. ده أسرع طريقة تتعلم: افتح صفحة تعجبك وبص على عناصرها.' }
      ],
      codes: [{
        lang: 'html',
        caption: 'أول صفحة كاملة',
        text: '<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="utf-8">\n  <title>أول صفحة</title>\n</head>\n<body>\n  <h1>أهلاً بيك</h1>\n  <p>دي أول صفحة ويب أكتبها بنفسي.</p>\n</body>\n</html>',
        notes: [
          '<!doctype html> أول سطر في أي صفحة. بيقول للمتصفح: ده HTML حديث.',
          '<html lang="ar" dir="rtl"> بيلف الصفحة كلها. lang بيقول اللغة عربي، و dir بيقول الاتجاه من اليمين.',
          '<head> فيه معلومات مش ظاهرة للزائر: اللغة، عنوان التاب، وملفات الشكل.',
          '<meta charset="utf-8"> بيخلي الحروف العربية تظهر صح بدل رموز غريبة.',
          '<title> هو اللي بيظهر في تاب المتصفح وفي نتائج جوجل.',
          '<body> فيه كل حاجة الناس بتشوفها: العناوين والفقرات والصور.'
        ]
      }],
      exercise: 'اعمل ملف index.html فيه عنوان باسمك وفقرة بتقول بتتعلم إيه. افتحه في المتصفح، غيّر الفقرة، احفظ، واعمل تحديث (F5) وشوف التغيير.',
      solution: '<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="utf-8">\n  <title>سارة</title>\n</head>\n<body>\n  <h1>سارة</h1>\n  <p>بتعلم ويب من الصفر، وده أول ملف أكتبه.</p>\n</body>\n</html>\n\nلاحظ: نفس الهيكل، وغيّرنا العنوان والفقرة بس. لو الفقرة ظهرت بشكل غلط، راجع إن الملف محفوظ باسم index.html مش index.html.txt.',
      quiz: {
        q: 'إيه اللغة اللي بتدّي الصفحة ألوان وخطوط ومسافات؟',
        choices: ['HTML', 'CSS', 'JavaScript'],
        answer: 1,
        why: 'CSS هي المسؤولة عن الشكل. HTML هيكل بس، و JavaScript تفاعل.'
      }
    },

    /* ======================= ٢ ======================= */
    {
      id: 'w02', order: 2,
      title: 'HTML الأساسيات',
      goal: 'تعرف الوسم والعنصر والخاصية، وتكتب صفحة بهيكل صح.',
      body: [
        { h: 'الوسم (tag) والعنصر (element)', p: 'كل حاجة في HTML بتتكتب بوسم. وسم الفتح زي <p> ووسم القفل زي </p>. اللي بينهم هو المحتوى. الوسم + المحتوى = عنصر.' },
        { h: 'الخاصية (attribute)', p: 'الخاصية معلومة زيادة بتتحط جوه وسم الفتح: بعد اسم الوسم بمسافة، وبقيمة بين علامتي تنصيص. في <html lang="ar">، كلمة lang هي الخاصية و ar هي القيمة. الخاصية مش بتظهر للزائر، المتصفح بيقراها.' },
        { h: 'الترتيب', p: 'الوسوم بتتقفل بترتيب معاكس للفتح. لو فتحت <div> جواه <p>، تقفل </p> الأول وبعدها </div>. الترتيب الغلط بيلخبط الصفحة.' },
        { h: 'عناصر فاضية', p: 'فيه عناصر ملهاش محتوى ولا وسم قفل، زي <img> للصورة و <br> لنزول سطر. دول بيتكتبوا لوحدهم.' },
        { h: 'بلوك وإنلاين (block / inline)', p: 'عناصر الـblock بتاخد سطر كامل لوحدها، زي h1 و p و div. عناصر الـinline بتقعد جوه السطر مع الكلام، زي strong و em و a. الفرق ده هو أساس ترتيب أي صفحة.' },
        { h: 'هيكل أي صفحة', p: '<!doctype html> بتقول للمتصفح إنه HTML حديث. <html> بيلف الصفحة كلها. <head> فيه معلومات مش ظاهرة. <body> فيه اللي الناس بتشوفه.' },
        { h: 'العربي', p: 'حط lang بقيمة ar و dir بقيمة rtl على <html>. كده المتصفح يعرف إن الصفحة عربي وإن الاتجاه من اليمين.' }
      ],
      codes: [{
        lang: 'html',
        caption: 'صفحة بهيكل صح',
        text: '<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="utf-8">\n  <title>صفحتي</title>\n</head>\n<body>\n  <h1>محمد</h1>\n  <p>بتعلم ويب من الصفر.</p>\n  <p>هدفي أعمل صفحة <strong>بنفسي</strong> من غير قوالب.</p>\n</body>\n</html>',
        notes: [
          '<html lang="ar" dir="rtl"> فيه خاصيتين: lang للغة و dir للاتجاه. القيمة دايمًا بين علامتي تنصيص.',
          '<head> جواه title و meta. مفيش حاجة هنا بتظهر في الصفحة نفسها.',
          '<h1> عنوان رئيسي. استخدم واحد بس في الصفحة.',
          '<p> فقرة. كل فقرة عنصر لوحده وبتاخد سطر كامل.',
          '<strong> عنصر إنلاين جوه الفقرة، بيعمل الكلمة عريضة وبس. مبيبدأش سطر جديد.',
          'كل وسم اتقفل بترتيب معاكس: p جوه body، فبتتقفل قبل body.'
        ]
      }],
      exercise: 'اعمل صفحة فيها h1 باسمك وفقرتين. حط عنوان التاب «صفحتي». راجع كل وسم: اتفتح واتقفل بترتيب صح؟',
      solution: '<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="utf-8">\n  <title>صفحتي</title>\n</head>\n<body>\n  <h1>علي</h1>\n  <p>طالب، وبتعلم ويب في وقت فراغي.</p>\n  <p>أول هدف: أعمل <strong>صفحة شخصية</strong> وأرفعها على النت.</p>\n</body>\n</html>\n\nراجع الترتيب: h1 و p جوه body، و body جوه html. مفيش وسم مفتوح من غير قفل.',
      quiz: {
        q: 'فين بيتكتب عنوان التاب اللي بيظهر فوق في المتصفح؟',
        choices: ['جوه body', 'جوه html على طول', 'جوه head جوه title'],
        answer: 2,
        why: 'title بيتكتب جوه head، وهو اللي بيظهر في تاب المتصفح.'
      }
    },

    /* ======================= ٣ ======================= */
    {
      id: 'w03', order: 3,
      title: 'النصوص والروابط والصور',
      goal: 'تكتب نص منظّم، وتحط لينك وصورة تشتغل صح.',
      body: [
        { h: 'العناوين', p: 'من h1 لـ h6. h1 أكبر عنوان، و h6 أصغرهم. استخدم h1 واحد في الصفحة، وبعده h2 للأقسام.' },
        { h: 'النص', p: 'p للفقرة. strong للكلمة المهمة، و em للكلمة المميزة. br بينزّل سطر، بس متستخدمه كتير: خلي المسافات لـ CSS.' },
        { h: 'الروابط', p: 'a بيفتح لينك، والمسار في href. لينك لموقع تاني يفتح في تاب جديد بـ target بقيمة _blank، ومعاه rel بقيمة noopener للأمان.' },
        { h: 'الصور', p: 'img بياخد src للمسار، و alt لوصف الصورة. alt بيتقرا لو الصورة مش ظهرت، وبيتقرا كمان لقارئ الشاشة. متسيبهوش فاضي.' },
        { h: 'المسارات', p: 'الصورة اللي جانب الملف بتتكتب باسمها على طول. اللي جوه فولدر اسمه images بتتكتب images/logo.png. لينك كامل يبدأ بـ https.' }
      ],
      codes: [{
        lang: 'html',
        caption: 'نص ولينك وصورة',
        text: '<h2>روابط وصور</h2>\n<p>دي <strong>كلمة مهمة</strong> ودي <em>كلمة مميزة</em>.</p>\n\n<a href="https://www.youtube.com" target="_blank" rel="noopener">افتح يوتيوب</a>\n\n<img src="me.jpg" alt="صورتي الشخصية" width="240">\n\n<p>سطر أول<br>وسطر تاني.</p>',
        notes: [
          'h2 عنوان قسم. جوه الصفحة الواحدة ممكن يتكرر أكتر من مرة.',
          'strong بيعمل الكلمة عريضة، و em بيعملها مائلة. الاتنين إنلاين جوه الفقرة.',
          'a href="..." هو اللينك. النص بين الوسمين هو اللي بتضغط عليه.',
          'target="_blank" بيفتح اللينك في تاب جديد، و rel="noopener" بيمنع الصفحة الجديدة من التحكم في صفحتك.',
          'img src="me.jpg" بيدوّر على الصورة في نفس فولدر الصفحة. alt نص بديل، و width عرض الصورة بالبكسل.',
          '<br> بينزّل سطر جوه نفس الفقرة، ومش بيعمل فقرة جديدة.'
        ]
      }],
      exercise: 'اعمل صفحة فيها عنوان، وفقرة فيها كلمة مهمة بـ strong، ولينك لقناة يوتيوب يفتح في تاب جديد، وصورة مع alt بيوصفها. حط صورة فعلية اسمها me.jpg في نفس فولدر الصفحة — من غيرها هتظهر أيقونة صورة مكسورة.',
      solution: '<h2>عني</h2>\n<p>اسمي <strong>علي</strong>، وبتعلم <em>تطوير الويب</em>.</p>\n\n<a href="https://www.youtube.com/@techno" target="_blank" rel="noopener">قناتي على يوتيوب</a>\n\n<img src="me.jpg" alt="صورة شخصية لعلي" width="200">\n\nلو الصورة ظهرت مكسورة: اتأكد إن الملف me.jpg موجود في نفس الفولدر، والاسم مكتوب بنفس الحروف (حساس لحالة الأحرف على السيرفر).',
      quiz: {
        q: 'إيه فايدة alt في الصورة؟',
        choices: ['بيوصف الصورة لو مش ظهرت وبيتقرا لقارئ الشاشة', 'بيغيّر حجم الصورة', 'بيخلي الصورة تتحمل أسرع'],
        answer: 0,
        why: 'alt وصف مكتوب للصورة. بيفيد لما الصورة تفشل، وبيفيد اللي بيستخدم قارئ شاشة.'
      }
    },

    /* ======================= ٤ ======================= */
    {
      id: 'w04', order: 4,
      title: 'القوائم والجداول والفورم',
      goal: 'تعرض بيانات في قايمة أو جدول، وتاخد إدخال من الزائر.',
      body: [
        { h: 'القوايم', p: 'ul قايمة بنقط، و ol قايمة بأرقام. كل عنصر جوه القايمة بيتكتب بـ li. استخدم ol لما الترتيب مهم.' },
        { h: 'الجداول', p: 'الجدول للبيانات اللي ليها صفوف وأعمدة، مش لتصميم الصفحة. caption بيكتب عنوان الجدول، و th عنوان خانة مع scope="col" بيقول إنها عنوان عمود. tr صف، و td خانة بيانات.' },
        { h: 'الفورم', p: 'form بيلم الإدخال. label بيكتب اسم الخانة، و for فيه بيتساوى مع id الخانة، كده الضغط على الاسم يفعّل الخانة.' },
        { h: 'خاصية name', p: 'كل خانة محتاجة name. بدون name الخانة مش بتتبعت مع الفورم خالص. و required بتخلي المتصفح يرفض الإرسال لو الخانة فاضية.' },
        { h: 'ليه الصفحة بتضيع', p: 'الفورم من غير معالجة بيعمل إعادة تحميل للصفحة، وكل اللي اتكتب بيضيع. عشان كده بنستخدم name ونبعت البيانات لمكان، أو نوقف الإرسال بـ JavaScript (هنعمله في درس ٨).' }
      ],
      codes: [{
        lang: 'html',
        caption: 'قايمة وجدول وفورم',
        text: '<h2>قايمة المهارات</h2>\n<ul>\n  <li>HTML</li>\n  <li>CSS</li>\n</ul>\n\n<table>\n  <caption>درجات الاختبار</caption>\n  <thead>\n    <tr><th scope="col">الاسم</th><th scope="col">الدرجة</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>سارة</td><td>18</td></tr>\n    <tr><td>أحمد</td><td>15</td></tr>\n  </tbody>\n</table>\n\n<form action="/submit" method="post">\n  <label for="name">الاسم</label>\n  <input id="name" name="name" type="text" placeholder="اكتب اسمك" required>\n\n  <label for="mail">الإيميل</label>\n  <input id="mail" name="mail" type="email" required>\n\n  <button type="submit">تسجيل</button>\n</form>',
        notes: [
          'ul قايمة بنقط. كل عنصر جواها li.',
          'caption عنوان الجدول، بيظهر فوقه وبيتقرا لقارئ الشاشة.',
          'th scope="col" معناها: الخانة دي عنوان عمود، مش بيانات.',
          'form action بيقول البيانات هتروح فين، و method="post" طريقة الإرسال.',
          'name="name" هو الاسم اللي البيانات بتتبعت بيه. من غيره الخانة مش بتوصل للسيرفر.',
          'required بيمنع الإرسال لو الخانة فاضية، والمتصفح بيقول للزائر يكمّلها.'
        ]
      }],
      exercise: 'اعمل فورم تسجيل فيه اسم وإيميل وزرار، وخلي الاتنين required ومعاهم name. وتحت الفورم جدول فيه caption و٣ صفوف: اسم ودرجة.',
      solution: '<form action="/submit" method="post">\n  <label for="name">الاسم</label>\n  <input id="name" name="name" type="text" required>\n\n  <label for="mail">الإيميل</label>\n  <input id="mail" name="mail" type="email" required>\n\n  <button type="submit">تسجيل</button>\n</form>\n\n<table>\n  <caption>نتايج المجموعة</caption>\n  <thead>\n    <tr><th scope="col">الاسم</th><th scope="col">الدرجة</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>سارة</td><td>18</td></tr>\n    <tr><td>أحمد</td><td>15</td></tr>\n    <tr><td>منى</td><td>20</td></tr>\n  </tbody>\n</table>\n\nجرّب: سيب خانة فاضية ودوس تسجيل — المتصفح هيمنعك. املا الاتنين ودوس — الصفحة هتحاول تروح /submit وده طبيعي.',
      quiz: {
        q: 'إيه اللي بيخلي بيانات الخانة تتبعت مع الفورم؟',
        choices: ['placeholder', 'خاصية name', 'خاصية required'],
        answer: 1,
        why: 'name هو اسم الحقل اللي البيانات بتتبعت بيه. من غيره الحقل مش بيوصل للسيرفر.'
      }
    },

    /* ======================= ٥ ======================= */
    {
      id: 'w05', order: 5,
      title: 'CSS أول شكل',
      goal: 'تربط ملف CSS بالصفحة وتغيّر شكل عناصر معيّنة.',
      body: [
        { h: 'شكل القاعدة', p: 'قاعدة CSS بتتكتب: المحدِّد (selector)، وبعده قوسين معقوفين فيهم الخاصية والقيمة. المحدِّد بيقول على مين، والخاصية بتقول إيه اللي هيتغير.' },
        { h: 'فين بتتكتب', p: 'تلات طرق: جوه الوسم بـ style، أو جوه head بوسم style، أو في ملف خارجي بيتوصل بـ link. الملف الخارجي أفضل: بتعدّل مكان واحد وكل الصفحات تتغير.' },
        { h: 'المحدِّدات', p: 'اسم الوسم زي p بيمسك كل الفقرات. النقطة قبل الاسم بتعمل كلاس زي card، وبيتكرر على كذا عنصر. الشباك # للأي دي، وبيتستخدم مرة واحدة في الصفحة.' },
        { h: 'الصندوق (box model)', p: 'كل عنصر صندوق من جوه لبره: المحتوى في النص، وبعده الحشو (padding) مسافة جوه الصندوق، وبعده الحد (border) الخط، وبعده الهامش (margin) مسافة برّه بينه وبين اللي جنبه.' },
        { h: 'box-sizing', p: 'بشكل افتراضي العرض بيزيد لوحده لما تحط padding و border. لو حطيت box-sizing: border-box على كل العناصر، العرض يبقى ثابت والمسافات بتتحسب جواه. ده اللي بيمنع أكتر مشكلة في التصميم.' },
        { h: 'المسافات المختصرة', p: 'padding: 8px 16px معناها فوق وتحت ٨، ويمين وشمال ١٦. الأربعة بالترتيب: فوق، يمين، تحت، شمال. اختصار واحد أوضح من أربع سطور.' },
        { h: 'الأولوية', p: 'لو نفس العنصر اتظبط من مكانين، الأقوى بيكسب: style جوه الوسم، وبعده الأي دي، وبعده الكلاس، وبعده اسم الوسم.' }
      ],
      codes: [
        {
          lang: 'html',
          caption: '١) الملف اللي بيوصل الصفحة بالشكل',
          text: '<!-- جوه head في index.html -->\n<link rel="stylesheet" href="style.css">',
          notes: [
            'السطر ده بيتكتب جوه head، قبل قفل head.',
            'href هو مسار ملف الشكل. لو الملف في نفس الفولدر، الاسم بس كفاية.'
          ]
        },
        {
          lang: 'css',
          caption: '٢) ملف style.css — القواعد بس',
          text: '* { box-sizing: border-box; }\n\nbody {\n  font-family: system-ui, sans-serif;\n  background: #F5F8FD;\n  color: #14161F;\n  margin: 0;\n}\n\np {\n  font-size: 18px;\n  line-height: 1.7;\n  margin: 0 0 16px;\n}\n\n.card {\n  background: #fff;\n  padding: 16px;\n  border: 1px solid #E3E9F4;\n  border-radius: 14px;\n  max-width: 360px;\n}',
          notes: [
            '* بيمسك كل العناصر. box-sizing: border-box بيخلي العرض يشمل الحشو والحد.',
            'body بتظبط الخط والخلفية ولون النص لكل الصفحة، و margin: 0 بتشيل الفراغ الافتراضي حوالين الصفحة.',
            'p بتظبط حجم الخط والمسافة بين السطور، و margin: 0 0 16px معناها: فوق صفر، تحت ١٦.',
            '.card محدد كلاس، بيبدأ بنقطة. بيتطبق على أي عنصر فيه class="card".',
            'padding: 16px حشو داخلي متساوي، و border الخط، و border-radius بيلف الأطراف.',
            'max-width: 360px بيمنع الكارت إنه يتمدد أكتر من كده على الشاشات الكبيرة.'
          ]
        }
      ],
      exercise: 'اعمل ملف style.css واربطه بالصفحة. خلي كل فقرة خطها ١٨ بكسل، ولونها رمادي غامق، والمسافة بين السطور ١.٧. وبعدها زوّد padding على الكارت وشوف العرض بيتأثر إزاي قبل وبعد box-sizing.',
      solution: '/* style.css */\n* { box-sizing: border-box; }\n\nbody {\n  font-family: system-ui, sans-serif;\n  color: #2B3040;\n  background: #F5F8FD;\n  margin: 0;\n}\n\np {\n  font-size: 18px;\n  line-height: 1.7;\n  margin: 0 0 16px;\n}\n\n.card {\n  background: #fff;\n  padding: 16px;\n  border: 1px solid #E3E9F4;\n  border-radius: 14px;\n}\n\nوفي index.html جوه head:\n<link rel="stylesheet" href="style.css">\n\nلو الشكل مش اتغير: اتأكد إن الملف اسمه style.css بالظبط وإن اللينك جوه head.',
      quiz: {
        q: 'إيه الفرق بين padding و margin؟',
        choices: ['padding مسافة جوه العنصر، وmargin مسافة برّه', 'مفيش فرق', 'padding للصور بس'],
        answer: 0,
        why: 'padding جوه الصندوق حوالين المحتوى، و margin برّه بين العنصر واللي جنبه.'
      }
    },

    /* ======================= ٦ ======================= */
    {
      id: 'w06', order: 6,
      title: 'الألوان والخطوط والمسافات',
      goal: 'تختار ألوان وخط ومسافات تخلّي الصفحة مريحة ومرتّبة.',
      body: [
        { h: 'الألوان', p: 'اللون بيتكتب بكود زي #0F28BF، أو rgb، أو باسم زي navy. اختار ٣ ألوان وبس: لون أساسي، ولون محايد للنص، ولون للتأكيد.' },
        { h: 'التباين', p: 'النص لازم يبان على خلفيته. المعيار العالمي (WCAG) بيطلب نسبة تباين ٤.٥:١ على الأقل للنص العادي. جرّب الألوان في أداة WebAIM Contrast Checker قبل ما تنشر.' },
        { h: 'الخطوط', p: 'font-family بقايمة خطوط، وآخرها sans-serif. حجم النص الأساسي ١٦ بكسل أو أكتر على الموبايل. line-height بين ١.٦ و ١.٨ للعربي عشان السطور تتنفس.' },
        { h: 'الوحدات', p: 'px ثابت. rem نسبي لحجم خط الصفحة، فلو الزائر كبّر الخط في إعدادات الجهاز، rem بيكبر معاه. % نسبي للأب، و vw نسبة من عرض الشاشة. استخدم rem للنص، و px للحدود والزوايا.' },
        { h: 'المسافات', p: 'اختار وحدة وكرّرها، ٨ أو ٤ بكسل. كل المسافات من مضاعفاتها. الشكل بيفرق كتير لما المسافات تبقى متساوية.' },
        { h: 'المتغيرات (variables)', p: 'بدل ما تكرر نفس اللون في ٢٠ مكان، عرّفه مرة واحدة في :root (جذر الصفحة) واستخدمه بـ var(). لو غيّرت اللون بعدين، بيتغير في كل مكان.' },
        { h: 'خلي بالك من العربي', p: 'استخدم margin-inline-start و padding-inline بدل left و right. كده التنسيق يشتغل صح في العربي والإنجليزي.' }
      ],
      codes: [{
        lang: 'css',
        caption: 'بالِت ألوان ومتغيرات ووحدات',
        text: ':root {\n  --main: #0F28BF;\n  --ink: #14161F;\n  --soft: #5B6478;\n}\n\nbody {\n  font-family: "Cairo", system-ui, sans-serif;\n  font-size: 1rem;          /* 16px افتراضيًا */\n  line-height: 1.7;\n  color: var(--ink);\n  background: #F5F8FD;\n}\n\nh2 {\n  font-size: 1.375rem;      /* 22px */\n  color: var(--main);\n  margin-block: 0 0.75rem;\n}\n\n.note {\n  color: var(--soft);\n  padding: 0.75rem 1rem;    /* من مضاعفات ٤ */\n  margin-block-end: 1.5rem;\n  border-inline-start: 4px solid var(--main);\n  max-width: 60ch;\n}',
        notes: [
          ':root هو جذر الصفحة. المتغيرات اللي فيه متاحة في أي مكان بعد كده.',
          '--main لون أساسي، و --ink للنص، و --soft للنص الثانوي. غيّر واحد بس ويتغير كل حاجة.',
          'font-size: 1rem يعني حجم خط المستخدم، وده أفضل من px للنص.',
          'var(--main) بتستدعي قيمة المتغير. لو المتغير مش موجود، اللون بيرجع افتراضي.',
          'margin-block-start / end بيعملوا مسافة فوق وتحت بغض النظر عن اتجاه الصفحة (RTL أو LTR).',
          'max-width: 60ch بيخلي عرض السطر حوالي ٦٠ حرف، وده أريح للقراءة من سطر طويل.'
        ]
      }],
      exercise: 'خد صفحة الدرس اللي فاتت. عرّف ٣ ألوان في :root، وخلي كل المسافات بـ rem من مضاعفات ٠.٥، وخلي line-height ١.٧. وقيس التباين بين لون النص والخلفية في WebAIM Contrast Checker.',
      solution: ':root {\n  --main: #0F28BF;\n  --ink: #14161F;\n  --soft: #5B6478;\n}\n\nbody {\n  font-family: "Cairo", system-ui, sans-serif;\n  font-size: 1rem;\n  line-height: 1.7;\n  color: var(--ink);\n  background: #F5F8FD;\n}\n\np { margin-block: 0 1rem; }\n\n.card {\n  background: #fff;\n  padding: 1rem;\n  border: 1px solid #E3E9F4;\n  border-radius: 14px;\n}\n\n#14161F على #F5F8FD تباينه حوالي ١٥:١ — أعلى بكتير من ٤.٥. لو استخدمت #8A93A6 على أبيض، هتلاقيه حوالي ٣:١ وده مش كفاية.',
      quiz: {
        q: 'إيه أحسن line-height لنص عربي طويل؟',
        choices: ['١', 'بين ١.٦ و ١.٨', '٣'],
        answer: 1,
        why: 'بين ١.٦ و ١.٨ بيدي مسافة مريحة بين السطور من غير ما النص يتباعد.'
      }
    },

    /* ======================= ٧ ======================= */
    {
      id: 'w07', order: 7,
      title: 'الترتيب بـ flexbox',
      goal: 'ترتّب عناصر جنب بعض في سطر، وتظبط المسافات بينهم، وتتعامل مع الشاشات الصغيرة.',
      body: [
        { h: 'الفكرة', p: 'بتحط display: flex على الأب، فالعيال بتقف جنب بعض في سطر. الأب هو اللي بيرتّب، مش كل عنصر لوحده.' },
        { h: 'الاتجاه', p: 'flex-direction بقيمة row بيحطهم في سطر، وبقيمة column بيحطهم تحت بعض. في صفحة عربي السطر بيبدأ من اليمين لوحده، بشرط إن الصفحة فيها dir="rtl".' },
        { h: 'التوزيع', p: 'justify-content بيوزّع على المحور الأساسي: start أو center أو space-between. align-items بيظبط المحور التاني: center بيوسّط رأسيًا.' },
        { h: 'المسافة', p: 'gap بيحط مسافة بين العناصر. أنضف من margin على كل عنصر، ومش بيحط مسافة على الأطراف.' },
        { h: 'الموبايل', p: 'flex-wrap بقيمة wrap بينزل سطر جديد لما المساحة تخلص. من غيره العناصر بتتزنق أو تخرج برّه الشاشة.' },
        { h: 'وسوم دلالية', p: 'استخدم header للجزء العلوي و nav لمجموعة اللينكات، بدل div لكل حاجة. الوسوم دي بتساعد قارئ الشاشة ومحركات البحث يفهموا الصفحة.' },
        { h: 'الاستعلام الإعلامي (media query)', p: '@media (max-width: 600px) بمعناها: لو الشاشة أصغر من ٦٠٠ بكسل، طبّق القواعد اللي جوه. كده بتغيّر الترتيب على الموبايل من غير ما تعمل صفحة تانية.' }
      ],
      codes: [{
        lang: 'html',
        caption: 'هيدر مرن + استعلام إعلامي',
        text: '<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>هيدر</title>\n  <style>\n    .bar {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 16px;\n      flex-wrap: wrap;\n      padding: 12px 16px;\n      background: #fff;\n      border-bottom: 1px solid #E3E9F4;\n    }\n    .links { display: flex; gap: 16px; }\n\n    @media (max-width: 600px) {\n      .bar { flex-direction: column; align-items: flex-start; }\n      .links { flex-direction: column; gap: 8px; }\n    }\n  </style>\n</head>\n<body>\n  <header class="bar">\n    <strong class="logo">تكنو</strong>\n    <nav class="links" aria-label="روابط الموقع">\n      <a href="#">الكورس</a>\n      <a href="#">الأسعار</a>\n      <a href="#">تواصل</a>\n    </nav>\n  </header>\n</body>\n</html>',
        notes: [
          'الـstyle جوه head، مش جوه body — ده المكان الصح لقواعد الشكل.',
          'meta viewport بيخلي الصفحة تتعرض بعرض الشاشة الحقيقي على الموبايل.',
          'display: flex على .bar بيحط اللوجو واللينكات في سطر واحد.',
          'justify-content: space-between بيدفع اللوجو لناحية واللينكات للناحية التانية (في RTL: يمين وشمال).',
          'gap: 16px مسافة بين العناصر، و flex-wrap بيسمح بنزول سطر جديد لو المساحة ضاقت.',
          '@media (max-width: 600px) بيحوّل الترتيب لعمود على الموبايل، فالمحتوى يبقى مقروء.',
          'header و nav وسوم دلالية، و aria-label بيدي اسم للقايمة لقارئ الشاشة.'
        ]
      }],
      exercise: 'اعمل هيدر فيه لوجو و٣ لينكات. خليهم في سطر واحد، اللوجو في ناحية واللينكات في الناحية التانية، والمسافة بينهم ١٦ بكسل. صغّر الشاشة وشوفهم بينزلوا سطر تاني أو يتحولوا لعمود.',
      solution: '<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <style>\n    body { margin: 0; font-family: system-ui, sans-serif; }\n    .bar {\n      display: flex; align-items: center; justify-content: space-between;\n      gap: 16px; flex-wrap: wrap; padding: 12px 16px;\n      background: #fff; border-bottom: 1px solid #E3E9F4;\n    }\n    .links { display: flex; gap: 16px; }\n    @media (max-width: 600px) {\n      .bar { flex-direction: column; align-items: flex-start; }\n      .links { flex-direction: column; gap: 8px; }\n    }\n  </style>\n</head>\n<body>\n  <header class="bar">\n    <strong>تكنو</strong>\n    <nav class="links" aria-label="روابط الموقع">\n      <a href="#">الكورس</a>\n      <a href="#">الأسعار</a>\n      <a href="#">تواصل</a>\n    </nav>\n  </header>\n</body>\n</html>\n\nجرّب: كبّر الشاشة وصغّرها. لو اللينكات مش بتنزل تحت، راجع flex-wrap.',
      quiz: {
        q: 'إيه اللي بيحط مسافة بين عناصر flex من غير margin؟',
        choices: ['border', 'gap', 'padding'],
        answer: 1,
        why: 'gap بيحط المسافة بين العناصر جوه الأب المرن.'
      }
    },

    /* ======================= ٨ ======================= */
    {
      id: 'w08', order: 8,
      title: 'أول تفاعل بـ JavaScript',
      goal: 'تخلّي زرار يعمل حاجة من غير ما الصفحة تتحمل من جديد.',
      body: [
        { h: 'دورها إيه', p: 'JavaScript بتخلّي الصفحة ترد على اللي بيحصل: ضغط، كتابة، تمرير. من غيرها الصفحة ثابتة.' },
        { h: 'فين بتتكتب', p: 'حط وسم script قبل قفل body. كده الصفحة تكون اتبنت، والكود يلاقي العناصر اللي بيدوّر عليها.' },
        { h: 'تلاقي العنصر', p: 'document.querySelector بترجّع أول عنصر مطابق للمحدِّد. textContent بتغيّر الكلام اللي جواه. classList.toggle بتضيف كلاس أو تشيله.' },
        { h: 'الكلاس لوحده مش بيعمل شكل', p: 'classList.toggle بيحط اسم كلاس على العنصر وبس. الشكل لازم يكون متعرّف في CSS. لو ضفت كلاس dark ومفيش قاعدة .dark، مفيش حاجة هتتغير.' },
        { h: 'تربط الحدث (event)', p: 'addEventListener بتربط حدث زي click بفانكشن. الفانكشن بتتنفّذ كل مرة الحدث يحصل. بتحط اسم الحدث الأول، وبعده الفانكشن.' },
        { h: 'let و const', p: 'let لمتغير قيمته بتتغير، و const لقيمة ثابتة مش هتتغير. استخدمهم بدل var: أوضح وأأمن.' },
        { h: 'تختبر', p: 'console.log بتطبع في الكونسول. افتح أدوات المتصفح بـ F12 وبص على تاب Console. أغلب الأخطاء بتظهر هناك.' }
      ],
      codes: [{
        lang: 'html',
        caption: 'عدّاد + وضع ليلي شغال',
        text: '<h2 id="count">٠</h2>\n<button id="plus" type="button">زوّد</button>\n<button id="theme" type="button">وضع ليلي</button>\n\n<style>\n  body { background: #F5F8FD; color: #14161F; }\n  body.dark { background: #0B1020; color: #ffffff; }\n</style>\n\n<script>\n  let n = 0;\n  const out = document.querySelector("#count");\n  const digits = "٠١٢٣٤٥٦٧٨٩";\n\n  document.querySelector("#plus").addEventListener("click", () => {\n    n = n + 1;\n    out.textContent = String(n).replace(/[0-9]/g, (d) => digits[Number(d)]);\n  });\n\n  document.querySelector("#theme").addEventListener("click", () => {\n    document.body.classList.toggle("dark");\n  });\n</script>',
        notes: [
          'body.dark قاعدة CSS: بتتطبق بس لما body يكون عليه كلاس dark.',
          'let n = 0 متغير بيتغير. const out عنصر ثابت مش هيتغير.',
          'querySelector("#count") بيجيب العنصر اللي id بتاعه count.',
          'addEventListener("click", fn) بيشغّل الدالة كل مرة الزرار يتضغط.',
          'textContent بيغيّر الكلام جوه العنصر، والـ replace بيحوّل الأرقام لعربي.',
          'classList.toggle("dark") بيضيف الكلاس أول مرة ويشيله تاني مرة — وده اللي بيخلّي الوضع الليلي يشتغل ويرجع.'
        ]
      }],
      exercise: 'اعمل زرار «وضع ليلي» بيضيف كلاس dark على body. عرّف في CSS قاعدة body.dark بخلفية غامقة ونص أبيض، وجرّب. بعدها ضيف زرار تاني بيصفّر العدّاد.',
      solution: '<h2 id="count">٠</h2>\n<button id="plus" type="button">زوّد</button>\n<button id="reset" type="button">صفّر</button>\n<button id="theme" type="button">وضع ليلي</button>\n\n<style>\n  body { background: #F5F8FD; color: #14161F; }\n  body.dark { background: #0B1020; color: #ffffff; }\n</style>\n\n<script>\n  let n = 0;\n  const out = document.querySelector("#count");\n\n  document.querySelector("#plus").addEventListener("click", () => {\n    n = n + 1;\n    out.textContent = String(n);\n  });\n\n  document.querySelector("#reset").addEventListener("click", () => {\n    n = 0;\n    out.textContent = "٠";\n  });\n\n  document.querySelector("#theme").addEventListener("click", () => {\n    document.body.classList.toggle("dark");\n  });\n</script>\n\nلو الزرار مش بيعمل حاجة: افتح Console وشوف فيه خطأ أحمر، واتأكد إن الـid في HTML هو نفسه اللي في querySelector.',
      quiz: {
        q: 'إيه أحسن مكان لوسم script؟',
        choices: ['قبل قفل body', 'جوه head قبل أي حاجة', 'مش مهم المكان'],
        answer: 0,
        why: 'قبل قفل body الصفحة تكون جاهزة، فالكود يلاقي العناصر من أول مرة.'
      }
    },

    /* ======================= ٩ ======================= */
    {
      id: 'w09', order: 9,
      title: 'الشروط واللوبات',
      goal: 'تخلّي الكود ياخد قرار، ويكرر شغل على قايمة بيانات.',
      body: [
        { h: 'الشرط', p: 'if بيسأل سؤال، ولو الإجابة أيوه بينفّذ اللي جوه الأقواس المعقوفة { }. else بيتنفّذ لو الإجابة لأ. الشرط بيرجع true أو false.' },
        { h: 'المقارنة', p: '=== بيقارن القيمة والنوع. = لوحده تعيين، مش مقارنة. ده أشهر غلط في البداية.' },
        { h: 'شرطين مع بعض', p: '&& معناها الاتنين لازم يتحققوا. || معناها واحد منهم يكفي. الأقواس بتوضّح الترتيب.' },
        { h: 'التكرار (loop)', p: 'for بيتكرر عدد مرات معروف: عداد، شرط، وزيادة. لما الشرط يبقى false بيتوقف. forEach بيمشي على كل عنصر في مصفوفة من غير عداد.' },
        { h: 'القوايم', p: 'المصفوفة بين قوسين مربعة وفيها عناصر، مفصولة بفاصلة. طولها في length، وكل عنصر ليه رقم بيبدأ من صفر.' },
        { h: 'متى تستخدم إيه', p: 'لو محتاج تعرف رقم العنصر الحالي، استخدم for. لو هتعمل نفس الحاجة لكل عنصر وبس، forEach أوضح وأقصر.' }
      ],
      codes: [{
        lang: 'javascript',
        caption: 'شرط ولوب على درجات',
        text: 'const scores = [12, 7, 18, 9, 20];\nlet total = 0;\n\nfor (let i = 0; i < scores.length; i++) {\n  if (scores[i] >= 10) {\n    console.log("ناجح: " + scores[i]);\n    total = total + scores[i];\n  }\n}\n\nconst tasks = ["سكريبت", "مونتاج", "نشر"];\ntasks.forEach((t) => {\n  console.log("مهمة: " + t);\n});\n\nconsole.log("المجموع: " + total);',
        notes: [
          'const scores مصفوفة فيها ٥ درجات. العنصر الأول رقمه ٠.',
          'let total بيتجمع فيه مجموع الدرجات الناجحة، وبيبدأ من صفر.',
          'for بيتكرر من ٠ لحد ما i تبقى أقل من طول المصفوفة. i++ بيزوّد واحد كل لفة.',
          'if (scores[i] >= 10) بيسأل: الدرجة دي ١٠ أو أكتر؟ لو أيوه بينفّذ اللي جوه الأقواس المعقوفة.',
          'forEach بيمشي على كل عنصر في tasks من غير ما تكتب عداد.',
          'النتيجة في الكونسول: ناجح 12، ناجح 18، ناجح 20، وبعدهم المجموع 50.'
        ]
      }],
      exercise: 'اعمل مصفوفة فيها ٥ درجات. اطبع في الكونسول الدرجات الناجحة بس (١٠ أو أكتر)، واجمعهم في متغير، واطبع المجموع.',
      solution: 'const scores = [12, 7, 18, 9, 20];\nlet total = 0;\nlet pass = 0;\n\nfor (let i = 0; i < scores.length; i++) {\n  if (scores[i] >= 10) {\n    pass = pass + 1;\n    total = total + scores[i];\n  }\n}\n\nconsole.log("عدد الناجحين: " + pass);\nconsole.log("المجموع: " + total);\n\nالنتيجة: عدد الناجحين 3، والمجموع 50. لو طلع رقم غلط، راجع شرط المقارنة: >= مش >.',
      quiz: {
        q: 'إيه الفرق بين = و ===؟',
        choices: ['= تعيين قيمة، و=== مقارنة قيمة ونوع', 'مفيش فرق', '=== للشروط و= للوبات'],
        answer: 0,
        why: '= بتحط قيمة في متغير. === بتقارن وتسأل: هل الاتنين نفس القيمة ونفس النوع؟'
      }
    },

    /* ======================= ١٠ ======================= */
    {
      id: 'w10', order: 10,
      title: 'مشروع صغير كامل',
      goal: 'تجمع HTML و CSS و JavaScript في صفحة واحدة شغالة، وتنشرها.',
      body: [
        { h: 'المشروع', p: 'بطاقة تعريف شخصية: اسم، دور، مهارات، وزرار بيغيّر الوضع. صغيرة، بس فيها التلات لغات.' },
        { h: 'الترتيب', p: 'ابدأ بالهيكل: إيه اللي موجود في الصفحة. بعدها الشكل. بعدها التفاعل. الترتيب ده بيوفّر وقت.' },
        { h: 'الشكل', p: 'البطاقة في النص، عرضها أقصى ٣٦٠ بكسل، والمسافات من مضاعفات ٨. المهارات في قايمة أفقية بـ flex و gap.' },
        { h: 'التفاعل', p: 'زرار واحد بيضيف كلاس dark على body. وكل الألوان الغامقة متعرّفة في CSS تحت الكلاس ده — من غيرها الزرار مش بيعمل حاجة.' },
        { h: 'النشر على Netlify', p: 'روح app.netlify.com ← Add new site ← Deploy manually. اسحب فولدر المشروع كله (فيه index.html) في الصفحة. بيطلعلك لينك جاهز في ثواني، وتقدر تغيّر الاسم من Site settings.' },
        { h: 'النشر على GitHub Pages', p: 'اعمل repository جديد، ارفع index.html، وبعدها Settings ← Pages ← اختار الفرع main والفولدر root ← Save. اللينك بيبقى username.github.io/repo-name.' },
        { h: 'قبل النشر', p: 'اتأكد إن كل الملفات بأسمائها الصح (حساسة لحالة الحروف)، وإن الصور جانب index.html، وإن مفيش مسار على جهازك زي C:/Users.' }
      ],
      codes: [{
        lang: 'html',
        caption: 'الصفحة كاملة في ملف واحد',
        text: '<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>بطاقتي</title>\n  <style>\n    :root { --main:#0F28BF; --ink:#14161F; --soft:#5B6478; }\n    * { box-sizing: border-box; }\n    body {\n      font-family: system-ui, sans-serif; background:#F5F8FD; color:var(--ink);\n      display:flex; justify-content:center; padding:24px 16px; line-height:1.7;\n      margin: 0;\n    }\n    .card {\n      background:#fff; border:1px solid #E3E9F4; border-radius:18px;\n      padding:24px; max-width:360px; width:100%;\n    }\n    .card h1 { font-size:1.375rem; margin:0 0 4px; }\n    .role { color:var(--soft); font-size:0.875rem; margin:0 0 16px; }\n    .skills {\n      display:flex; gap:8px; flex-wrap:wrap;\n      padding:0; list-style:none; margin:0 0 16px;\n    }\n    .skills li {\n      background:#EEF3FF; color:var(--main);\n      border-radius:99px; padding:4px 12px; font-size:0.8125rem;\n    }\n    button {\n      background:var(--main); color:#fff; border:0; border-radius:12px;\n      padding:10px 16px; font:inherit; cursor:pointer;\n    }\n    body.dark { background:#0B1020; }\n    body.dark .card { background:#161B2E; border-color:#2A3350; }\n    body.dark .card h1 { color:#fff; }\n    body.dark .role { color:#AAB3C8; }\n    body.dark .skills li { background:#222B47; color:#fff; }\n  </style>\n</head>\n<body>\n  <main class="card">\n    <h1>محمد علي</h1>\n    <p class="role">بتعلم ويب — أول مشروع</p>\n    <ul class="skills">\n      <li>HTML</li>\n      <li>CSS</li>\n      <li>JavaScript</li>\n    </ul>\n    <button id="mode" type="button">غيّر الوضع</button>\n  </main>\n  <script>\n    document.querySelector("#mode").addEventListener("click", () => {\n      document.body.classList.toggle("dark");\n    });\n  </script>\n</body>\n</html>',
        notes: [
          ':root فيه ٣ ألوان، وكل القواعد بعدها بتستخدم var() — تغيير واحد بيغيّر الصفحة كلها.',
          'body فيها display:flex و justify-content:center، وده اللي بيوسّط البطاقة في نص الشاشة.',
          '.skills قايمة أفقية: flex مع gap ٨ و flex-wrap عشان تنزل سطر تاني لو ضاقت.',
          '.role لونه --soft. في الوضع الليلي بقى #AAB3C8 عشان يفضل مقروء على الخلفية الغامقة (تباين أعلى من ٤.٥:١).',
          'body.dark بيغيّر خلفية الصفحة، و .card جواه بيغيّر لون البطاقة والحدود.',
          'main وسام دلالي بيلف المحتوى الأساسي، وبيساعد قارئ الشاشة.',
          'الـscript في آخر body، فالعنصر #mode موجود لما الكود يشتغل.',
          'classList.toggle("dark") بيبدّل الكلاس، وكل قواعد body.dark بتتطبق أو تتشال معاه.'
        ]
      }],
      exercise: 'غيّر البيانات لبياناتك انت، وغيّر الألوان، وزوّد مهارة رابعة. بعدها افتحها على الموبايل وجرّب الزرار، وبعدها انشرها على Netlify أو GitHub Pages وابعت اللينك لنفسك.',
      solution: 'غيّر السطور دي بس:\n<h1>اسمك</h1>\n<p class="role">شغلك أو اللي بتتعلمه</p>\n<ul class="skills"> ... زوّد <li>مهارة رابعة</li> ... </ul>\n\nوللألوان:\n:root { --main:#0B6B3A; --ink:#14161F; --soft:#5B6478; }\n\nوبعدها:\n1. احفظ الملف باسم index.html في فولدر لوحده.\n2. افتح app.netlify.com واسحب الفولدر.\n3. خد اللينك اللي طلع وجرّبه من الموبايل.\n\nلو الزرار مش شغال بعد النشر: افتح Console على اللينك الحقيقي وشوف الخطأ — غالبًا مسار الملف أو نسخة قديمة في الكاش.',
      quiz: {
        q: 'إيه أول حاجة تعملها قبل ما تظبط الشكل؟',
        choices: ['أضيف JavaScript', 'أكتب CSS الأول', 'أرتّب هيكل HTML بالمعنى الصح'],
        answer: 2,
        why: 'الهيكل الأول. الشكل بيلبس الهيكل، فلو الهيكل غلط هتعيد الشغل.'
      }
    }
  ]
};
