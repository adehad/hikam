import type { CommentaryWorkInput } from "../src/schema/commentary-work.ts";

/** Commentaries on the Ḥikam and their commentators; their text lives in D1, keyed by `id`. */
export const commentaryWorks = [
  {
    id: "sharnubi",
    commentator: {
      name: "ʿAbd al-Majīd al-Sharnūbī",
      shortName: "al-Sharnūbī",
      nameArabic: "عبد المجيد الشرنوبي",
      born: {
        ce: 1830,
        circa: true,
      },
      died: {
        ah: 1348,
        ce: 1929,
      },
      bio: [
        "ʿAbd al-Majīd b. Ibrāhīm al-Sharnūbī al-Azharī was born in Sharnūb, a village near Damanhūr in the Buḥayra province of Egypt, the village of the Sufi Aḥmad al-Sharnūbī, author of the *Tāʾiyyat al-sulūk*. His father died in his infancy. He memorised the Qurʾān before the age of ten, began his studies in Sharnūb, and at fifteen went to Cairo to study at al-Azhar, where he read Mālikī law with Ḥasan al-ʿIdwī. He was a Mālikī jurist, a preacher whose sermons were published in collections, and an official of the Azhar library. He died in 1348/1929.",
        "His works were nearly all printed. They include commentaries on Ibn Abī Jamra’s abridgement of al-Bukhārī, on al-Nawawī’s *Forty Ḥadīth* and on the *Dalāʾil al-khayrāt*; works in Mālikī law on the *ʿAshmāwiyya*, the *ʿIzziyya*, the *Risāla* of Ibn Abī Zayd and the *Mukhtaṣar* of Khalīl; a commentary on Ibn Mālik’s *Alfiyya*; and a commentary on the *Tāʾiyyat al-sulūk*, printed with his commentary on the *Ḥikam* in the margin. In the introduction to his *Sharḥ al-Ḥikam* he describes it as a commentary of middle length, gives the aphorisms as 264 apart from the letters and prayers, and quotes each in full before explaining it.",
      ],
      bioSources: [
        { source: "sharnubi-sharh", locator: "introduction" },
        { source: "zirikli" },
        { source: "kahhala", locator: "ii, 308" },
        { source: "makhluf" },
      ],
    },
    title: "Sharḥ al-Ḥikam al-ʿAṭāʾiyya",
    titleArabic: "شرح الحكم العطائية",
    language: "ar",
    translator: null,
    sourceNote:
      "Text from the OpenITI corpus (1348CabdMajidSharnubi.SharhHikamCataiyya, IAC00126BK2), based on a typescript published on ibnalarabi.com. The source carries no page references to a printed edition.",
    aphorismNotes: {
      198: "The source mistakenly gives the lemma of ḥikma 205 here; the commentary belongs to 198.",
    },
    muqaddima: {
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "بسم الله الرحمن الرحيم." }] },
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "الحمد لله الذي عطاؤه قسم وصنعه حكم. والصلاة والسلام على أفضل من نصح وأعدل من حكم سيدنا محمد سيد الأولين والآخرين وعلى آله وصحبه أجمعين.",
            },
          ],
        },
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "( وبعد ) فيقول أفقر العباد إلى مولاه الغني عبد المجيد الشرنوبي الأزهري - بلغه الله الأمل ووفقه لصالح العمل -: لما كانت حكم السيد السري العارف بالله تعالى سيدي أحمد بن محمد بن عبد الكريم بن عطاء الله السكندري من أنفع ما يتوصل به المريد إلى معرفة طريق العارفين الموصلة إلى ذي العرش المجيد لاشتمالها على دقائق التوحيد المنيفة مع اختصار عباراتها الرائقة اللطيفة أردت أن أشرحها بشرح وسط خال من التطويل والغلط يراه الناظر لها كالمصباح ويتحقق أنه ثمرة ما غرسه الشراح. فإني دخلت بستان العارفين الأعلام واجتنيت يانع الثمرات من حدائق الأفهام وقربت للجاني الجنى ورجوت من الله بلوغ المنى مع اعترافي بأن باعي قصير وذهني كليل لكن أردت التشبه بهؤلاء السادة على حد ما قيل:",
            },
          ],
        },
        {
          type: "blockquote",
          content: [
            {
              type: "paragraph",
              content: [
                { type: "text", text: "فتشبهوا أن لم تكونوا مثلهم إن التشبه بالكرام فلاح." },
              ],
            },
          ],
        },
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "وقد اختبرتها بالعد فإذا هي مائتان وأربع وستون حكمة غير مكاتباته لبعض إخوانه ومناجاته المشتملة على الحكم المهمة فاخترت أن أذكر كل حكمة بتمامها بين قوسين وأتبعها بالشرح ليقرب للناظر فهمها وتقر منه العين. وقصدت بذلك دخولي في عداد من خدم حكم هذا العارف الكبير راجيا الاستمداد من بحر أفضاله فإنه ذو المدد الشهير وقد فتح على كثير من أهل الأزهر ببركاته. نفعنا الله به وأعاد علينا من باهر نفحاته.",
            },
          ],
        },
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "كان رضي الله عنه ترجمان الحقيقة ومعدن السلوك والطريقة مالكي المذهب نشأ بالإسكندرية وكانت وفاته سنة تسع وسبعمائة بمصر المحمية وعلى مقامه في سفح الجبل من الأنوار ما يبهر الزوار.",
            },
          ],
        },
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "ثم اعلم أن الحكم جمع حكمة وهي كل كلمة حصل لك بها نفع وقال العلامة الأمير: الحكم جمع حكمة وهي العلم النافع وليس ذلك إلا علم الشريعة الشامل للفقه والتوحيد والتصوف لكن لما كان علم التصوف هو العلم الباحث عن تهذيب النفس وتصفيتها من الصفات المذمومة والتنبيه على ما يعرض للعبادات والمعاملات من الآفات المهلكة كالكبر والرياء والعجب وتعريف الطرق المخلصة من ذلك كان أنفع العلوم فخص باسم الحكم ا ه",
            },
          ],
        },
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "وهذا أوان الشروع في المقصود. فأقول متوسلا في القبول بحبيب الملك المعبود:",
            },
          ],
        },
        { type: "paragraph", content: [{ type: "text", text: "قال العارف رضي الله عنه:" }] },
      ],
    },
    available: true,
  },
  {
    id: "ajiba",
    commentator: {
      name: "Aḥmad b. ʿAjība",
      shortName: "Ibn ʿAjība",
      nameArabic: "ابن عجيبة",
      born: {
        ah: 1160,
        ce: 1747,
      },
      died: {
        ah: 1224,
        ce: 1809,
      },
      bio: [
        "Abū l-ʿAbbās Aḥmad b. Muḥammad b. al-Mahdī b. ʿAjība al-Ḥasanī was born near Tetouan into a sharifian family of Andalusian origin. He studied in Tetouan and Fez and taught the religious sciences in Tetouan. In 1208/1794 he became the disciple of Muḥammad al-Būzīdī (d. 1229/1814), the disciple of Mawlāy al-ʿArabī al-Darqāwī (d. 1239/1823), founder of the Darqāwī branch of the Shādhiliyya. He founded zāwiyas in the region between Tangier and Tetouan. He died of plague in 1224/1809 and is buried at Zammij in the Anjra region.",
        "He wrote more than thirty works. *Īqāẓ al-himam fī sharḥ al-Ḥikam* reads each aphorism first in its outward sense and then as a statement of the realities of the path. His other works include *al-Baḥr al-madīd fī tafsīr al-Qurʾān al-majīd*, a commentary on the Qurʾān in which each passage receives an exoteric and an allusive reading; *Miʿrāj al-tashawwuf ilā ḥaqāʾiq al-taṣawwuf*, a lexicon of Sufi terms; and an autobiography (*Fahrasa*).",
      ],
      bioSources: [
        { source: "ibn-ajiba-fahrasa" },
        { source: "michon-soufi" },
        { source: "michon-autobiography" },
      ],
    },
    title: "Īqāẓ al-himam fī sharḥ al-Ḥikam",
    titleArabic: "إيقاظ الهمم في شرح الحكم",
    language: "en",
    translator: "Aisha Bewley",
    sourceNote:
      "Translation by Aisha Bewley, chapters 1–8 (ḥikam 1–74). The aphorisms are given in Bewley’s translation, which differs from this site’s English. Ibn ʿAjība sometimes comments on an aphorism in parts.",
    coverage: { first: 1, last: 74 },
    available: true,
  },
  {
    id: "ibn-abbad",
    commentator: {
      name: "Ibn ʿAbbād al-Rundī",
      shortName: "Ibn ʿAbbād al-Rundī",
      nameArabic: "ابن عباد الرندي",
      born: {
        ah: 733,
        ce: 1333,
      },
      died: {
        ah: 792,
        ce: 1390,
      },
      bio: [
        "Abū ʿAbd Allāh Muḥammad b. Ibrāhīm b. ʿAbbād al-Nafzī al-Ḥimyarī was born in Ronda in al-Andalus and studied in Ronda, Tlemcen and Fez. He left the study of law for the Sufi path and in 760/1359 settled in Salé, where he became the disciple of Aḥmad b. ʿĀshir (d. 765/1363) and remained with him until his death. He also lived in Marrakesh and Tangier. In 777/1375 the Marinid sultan Abū l-ʿAbbās Aḥmad appointed him preacher (*khaṭīb*) and imam of the Qarawiyyīn mosque in Fez, a post he held until his death in 792/1390. He is buried at Bāb al-Futūḥ in Fez.",
        "His *Ghayth al-mawāhib al-ʿaliyya fī sharḥ al-Ḥikam al-ʿAṭāʾiyya*, also called *al-Tanbīh*, is the first full commentary on the *Ḥikam* and the basis of its reception in the Maghrib. His two collections of letters of spiritual direction, *al-Rasāʾil al-kubrā* and *al-Rasāʾil al-ṣughrā*, were widely copied.",
      ],
      bioSources: [
        { source: "zirikli" },
        { source: "makhluf" },
        { source: "nwyia-ibn-abbad" },
        { source: "renard" },
      ],
    },
    title: "Ghayth al-mawāhib al-ʿaliyya fī sharḥ al-Ḥikam al-ʿAṭāʾiyya",
    titleArabic: "غيث المواهب العلية في شرح الحكم العطائية",
    language: "ar",
    translator: null,
    available: false,
  },
  {
    id: "sharqawi",
    commentator: {
      name: "ʿAbd Allāh al-Sharqāwī",
      shortName: "al-Sharqāwī",
      nameArabic: "عبد الله الشرقاوي",
      born: {
        ah: 1150,
        ce: 1737,
      },
      died: {
        ah: 1227,
        ce: 1812,
      },
      bio: [
        "ʿAbd Allāh b. Ḥijāzī b. Ibrāhīm al-Sharqāwī was born at al-Ṭawīla in the Sharqiyya province of Egypt and studied at al-Azhar. He was a Shāfiʿī jurist and a member of the Khalwatiyya. In 1208/1793 he succeeded Aḥmad al-ʿArūsī as Shaykh al-Azhar and held the office until his death. During the French occupation of Egypt (1798–1801) he presided over the council of notables (*dīwān*) set up in Cairo. The Riwāq al-Sharāqwa, the residence at al-Azhar for students from the Sharqiyya, was founded in his time. He died in Cairo in 1227/1812.",
        "His commentary on the *Ḥikam* was printed in the margin of Ibn ʿAbbād’s commentary. His other works include *Fatḥ al-mubdī bi-sharḥ Mukhtaṣar al-Zabīdī* on ḥadīth, a gloss on Zakariyyā al-Anṣārī’s *Tuḥfat al-ṭullāb* in Shāfiʿī law, *al-Tuḥfa al-bahiyya fī ṭabaqāt al-Shāfiʿiyya*, and *Tuḥfat al-nāẓirīn fī-man waliya Miṣr min al-salāṭīn*, a history of the rulers of Egypt.",
      ],
      bioSources: [
        { source: "jabarti" },
        { source: "zirikli", locator: "iv, 78" },
        { source: "de-jong" },
      ],
    },
    title: "Sharḥ al-Ḥikam al-ʿAṭāʾiyya",
    titleArabic: "شرح الحكم العطائية",
    language: "ar",
    translator: null,
    available: false,
  },
  {
    id: "buti",
    commentator: {
      name: "Muḥammad Saʿīd Ramaḍān al-Būṭī",
      shortName: "al-Būṭī",
      nameArabic: "محمد سعيد رمضان البوطي",
      born: {
        ah: 1347,
        ce: 1929,
      },
      died: {
        ah: 1434,
        ce: 2013,
      },
      bio: [
        "Al-Būṭī was born in the village of Jīlkā in the region of Būṭān (Jazīrat Ibn ʿUmar), in present-day Turkey, and was brought to Damascus by his father, the Kurdish scholar Mullā Ramaḍān al-Būṭī, in 1933. He studied in Damascus and at al-Azhar, from which he received a doctorate in the principles of law in 1965. He taught at the Faculty of Sharīʿa of the University of Damascus, where he headed the department of doctrine and religions and served as dean. He was a Shāfiʿī in law and an Ashʿarī in doctrine, and wrote more than forty books on law, doctrine, the life of the Prophet and Sufism. He was killed in a bombing at the al-Īmān mosque in Damascus on 21 March 2013, while teaching, and is buried near the Umayyad Mosque.",
        "His *al-Ḥikam al-ʿAṭāʾiyya: sharḥ wa-taḥlīl* (Damascus: Dār al-Fikr, 5 vols.) is drawn from lessons on the *Ḥikam* that he gave in the mosques of Damascus from 1394/1974 onward.",
      ],
      bioSources: [
        { source: "buti-hadha-walidi" },
        { source: "buti-sharh", locator: "publisher’s introduction" },
      ],
    },
    title: "al-Ḥikam al-ʿAṭāʾiyya: sharḥ wa-taḥlīl",
    titleArabic: "الحكم العطائية: شرح وتحليل",
    language: "ar",
    translator: null,
    available: false,
  },
] satisfies readonly CommentaryWorkInput[];
