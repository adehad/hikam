import type { HikmahInput } from "../src/schema/hikmah.ts";

export const arabicSource =
  "Arabic text of the bilingual PDF 'Al-Hikam of Ibn Ata Illah Iskandari (English & Arabic)', transcribed image by image with its printed vowelling.";

export const hikam = [
  {
    id: "hikmah-001",
    number: 1,
    pages: [1],
    arabic: "مِنْ عَلامَةِ الاعْتِمادِ عَلى العَمَلِ نُقْصانُ الرَّجاءِ عِنْدَ وُجودِ الزَّللِ.",
    english: {
      text: "Among the signs of reliance upon one's deeds is that hope grows less when a lapse occurs.",
      translator: "Dr Yusuf Chaudhary",
      notes: "nuqṣān is a lessening of hope, not its loss.",
      terms: [
        {
          slug: "itimad-ala-al-amal",
          rendering: "reliance upon one's deeds",
        },
        {
          slug: "raja",
          rendering: "hope",
        },
        {
          slug: "zalal",
          rendering: "lapse",
        },
      ],
    },
  },
  {
    id: "hikmah-002",
    number: 2,
    pages: [1],
    arabic:
      "إرادَتُكَ التَّجْريدَ مَعَ إقامَةِ اللهِ إيّاكَ في الأَسْبابِ مِنَ الشَّهْوَةِ الخَفيَّةِ، وإرادَتُكَ الأَسْبابَ مَعَ إقامَةِ اللهِ إيّاكَ فِي التَّجْريدِ انْحِطاطٌ عَنِ الهِمَّةِ العَلِيَّةِ.",
    english: {
      text: "To want detachment (tajrīd) when Allah has placed you among the means (asbāb) is a form of hidden desire; and to want the means when Allah has placed you in detachment is a descent from lofty aspiration (himma).",
      translator: "Dr Yusuf Chaudhary",
      notes: "min al-shahwa read partitively ('a form of').",
      terms: [
        {
          slug: "tajrid",
          rendering: "detachment",
        },
        {
          slug: "asbab",
          rendering: "the means",
        },
        {
          slug: "shahwa",
          rendering: "desire",
        },
        {
          slug: "himma",
          rendering: "aspiration",
        },
      ],
    },
  },
  {
    id: "hikmah-003",
    number: 3,
    pages: [1],
    arabic: "سَوَابِقُ الهِمَمِ لا تَخْرِقُ أَسْوارَ الأَقْدارِ.",
    english: {
      text: "The onrush of aspirations does not breach the ramparts of divine decree.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "sawābiq read with the commentators as the forceful, outstripping resolves of the spiritually powerful.",
      terms: [
        {
          slug: "sawabiq-al-himam",
          rendering: "the onrush of aspirations",
        },
        {
          slug: "aqdar",
          rendering: "divine decree",
        },
      ],
    },
  },
  {
    id: "hikmah-004",
    number: 4,
    pages: [1],
    arabic: "أَرِحْ نَفْسَكَ مِنَ التَّدْبيرِ. فَما قامَ بِهِ غَيرُكَ عَنْكَ لا تَقُمْ بِهِ لِنَفْسِكَ.",
    english: {
      text: "Give yourself rest from planning (tadbīr): what another has taken on for you, do not take on yourself.",
      translator: "Dr Yusuf Chaudhary",
      notes: "ghayruka means Allah.",
      terms: [
        {
          slug: "tadbir",
          rendering: "planning",
        },
        {
          slug: "ghayruka",
          rendering: "another",
        },
      ],
    },
  },
  {
    id: "hikmah-005",
    number: 5,
    pages: [1],
    arabic: "اجْتِهادُكَ فيما ضُمِنَ لَكَ وَتَقصيرُكَ فيما طُلِبَ مِنْكَ دَليلٌ عَلى انْطِماسِ البَصيرَةِ مِنْكَ.",
    english: {
      text: "Your striving for what you have been guaranteed, and your falling short in what has been asked of you, are proof that your inner sight (baṣīra) has been effaced.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "basira",
          rendering: "inner sight",
        },
        {
          slug: "intimas",
          rendering: "effacement",
        },
      ],
    },
  },
  {
    id: "hikmah-006",
    number: 6,
    pages: [2],
    arabic:
      "لا يَكُنْ تأَخُّرُ أَمَدِ العَطاءِ مَعَ الإلْحاحِ في الدُّعاءِ مُوْجِباً لِيأْسِكَ. فَهُوَ ضَمِنَ لَكَ الإِجابةَ فيما يَخْتارُهُ لَكَ لا فيما تَخْتارُهُ لِنَفْسِكَ. وَفي الوَقْتِ الَّذي يُريدُ لا فِي الوَقْتِ الَّذي تُرْيدُ.",
    english: {
      text: "Should the appointed time of the gift be delayed\ndespite your insistent supplication (duʿāʾ),\ndo not let that drive you to despair.\nHe has pledged you an answer,\nbut with what He selects for you\nrather than what you select for yourself,\nand when He wills\nrather than when you wish.",
      translator: "Dr Yusuf Chaudhary",
      notes: "yurīd / turīd varied as 'wills / wish'.",
      terms: [
        {
          slug: "amad-al-ata",
          rendering: "the appointed time of the gift",
        },
        {
          slug: "dua",
          rendering: "supplication",
        },
        {
          slug: "ijaba",
          rendering: "answer",
        },
      ],
    },
  },
  {
    id: "hikmah-007",
    number: 7,
    pages: [2],
    arabic:
      "لا يُشَكّكَنَّكَ في الوَعْدِ عَدَمُ وُقوعِ المَوْعودِ، وإنْ تَعَيَّنَ زَمَنُهُ؛ لِئَلّا يَكونَ ذلِكَ قَدْحاً في بَصيرَتِكَ وإخْماداً لِنُوْرِ سَريرَتِكَ.",
    english: {
      text: "Let not the failure of the promised thing to come about make you doubt the promise, even if its time had been fixed, lest that wound your inner sight and put out the light of your innermost being (sarīra).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "basira",
          rendering: "inner sight",
        },
        {
          slug: "sarira",
          rendering: "innermost being",
        },
      ],
    },
  },
  {
    id: "hikmah-008",
    number: 8,
    pages: [2],
    arabic:
      "إذا فَتَحَ لَكَ وِجْهَةً مِنَ التَّعَرُّفِ فَلا تُبالِ مَعَها إنْ قَلَّ عَمَلُكَ. فإِنَّهُ ما فَتَحَها لَكَ إلا وَهُوَ يُريدُ أَنْ يَتَعَرَّفَ إِليْكَ؛ أَلَمْ تَعْلَمْ أَنَّ التَّعَرُّفَ هُوَ مُوْرِدُهُ عَلَيْكَ والأَعْمالَ أَنْتَ مُهديها إلَيهِ. وَأَينَ ما تُهْديهَ إلَيهَ مِمَّا هُوَ مُورِدُهُ عَلَيْكَ.",
    english: {
      text: "When He opens to you a way (wijha)\nof coming to know Him,\npay no mind that your deeds are few,\nfor He opened it only\nbecause He means to make Himself known to you.\nAre you not aware\nthat His making Himself known (taʿarruf)\nis something He brings to you,\nwhile deeds are something you carry to Him as a gift?\nHow can what you carry to Him\ncompare with what He brings to you!",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "wijha",
          rendering: "a way",
        },
        {
          slug: "tarruf",
          rendering: "His making Himself known",
        },
      ],
    },
  },
  {
    id: "hikmah-009",
    number: 9,
    pages: [3],
    arabic: "تَنَوَّعَتْ أَجْناسُ الأَعْمالِ لَتَنَوُّعِ وارِداتِ الأَحْوالِ.",
    english: {
      text: "The kinds of deeds vary because the inward arrivals (wāridāt) of the spiritual states vary.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "waridat",
          rendering: "inward arrivals",
        },
        {
          slug: "ahwal",
          rendering: "spiritual states",
        },
      ],
    },
  },
  {
    id: "hikmah-010",
    number: 10,
    pages: [3],
    arabic: "الأَعْمالُ صُوَرٌ قَائمَةٌ، وَأَرْواحُها وُجودُ سِرِّ الإِخْلاصِ فِيها.",
    english: {
      text: "Deeds are standing forms, and their spirits are the presence within them of the secret of sincerity (ikhlāṣ).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "sirr",
          rendering: "secret",
        },
        {
          slug: "ikhlas",
          rendering: "sincerity",
        },
      ],
    },
  },
  {
    id: "hikmah-011",
    number: 11,
    pages: [3],
    arabic: "ادْفِنْ وُجودَكَ في أَرْضِ الخُمولِ، فَما نَبَتَ مِمّا لَمْ يُدْفَنْ لا يَتِمُّ نِتاجُهُ.",
    english: {
      text: "Bury your existence in the soil of obscurity (khumūl); whatever springs up from seed left unburied never ripens fully.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "khumul",
          rendering: "obscurity",
        },
      ],
    },
  },
  {
    id: "hikmah-012",
    number: 12,
    pages: [3],
    arabic: "ما نَفَعَ القَلْبَ شَىءٌ مِثْلُ عُزْلَةٍ يَدْخُلُ بِها مَيْدانَ فِكْرَةٍ.",
    english: {
      text: "Nothing benefits the heart like a withdrawal (ʿuzla) by which it enters the field of reflection (fikra).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "uzla",
          rendering: "withdrawal",
        },
        {
          slug: "fikra",
          rendering: "reflection",
        },
      ],
    },
  },
  {
    id: "hikmah-013",
    number: 13,
    pages: [3, 4],
    arabic:
      "كَيْفَ يُشْرِقُ قَلْبٌ صُوَرُ الأَكْوانِ مُنْطَبِعَةٌ في مِرْآتهِ. أَمْ كَيْفَ يَرْحَلُ إلى اللهِ وَهُوَ مُكَبَّلٌ بِشَهْواتِهِ. أَمْ كَيْفَ يَطمَعُ أَنْ يَدْخُلَ حَضْرَةَ اللهِ وَهُوَ لَمْ يَتَطَهَرْ مِنْ جَنْابِةِ غَفْلاتِهِ. أَمْ كَيْفَ يَرْجو أَنْ يَفْهَمَ دَقائِقَ الأَسْرارِ وَهُوَ لَمْ يَتُبْ مِنْ هَفْواتِهِ.",
    english: {
      text: "How can a heart shine\nwhile the forms of created things\nare stamped upon its mirror?\nHow can it set out for Allah\nwhile bound in the fetters of its appetites?\nHow can it aspire to enter Allah's presence\nwhen it has not cleansed itself of the major impurity (janāba)\nof its lapses into heedlessness?\nHow can it hope\nto grasp the finer points of the divine secrets\nwhen it has not turned in repentance from its slips?",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "janāba is the legal state of major ritual impurity, used as a metaphor for heedlessness.",
      terms: [
        {
          slug: "akwan",
          rendering: "created things",
        },
        {
          slug: "shahawat",
          rendering: "appetites",
        },
        {
          slug: "hadrat-allah",
          rendering: "Allah's presence",
        },
        {
          slug: "janaba",
          rendering: "major impurity",
        },
        {
          slug: "ghaflat",
          rendering: "lapses into heedlessness",
        },
        {
          slug: "asrar",
          rendering: "divine secrets",
        },
      ],
    },
  },
  {
    id: "hikmah-014",
    number: 14,
    pages: [4],
    arabic:
      "الكونُ كلُّهُ ظُلْمَةٌ وإِنَّما أَنارَهُ ظُهورُ الحقِّ فيهِ. فَمَنْ رَأى الكَوْنَ وَلَمْ يَشْهَدْهُ فيهِ أَوْ عِنْدَهُ أَوْ قَبْلَهُ أَوْ بَعْدَه فَقَدْ أَعْوَزَهُ وُجودُ الأَنْوارِ وَحُجِبَتْ عَنْهُ شُموسُ المَعارِفِ بِسُحُبِ الآثارِ.",
    english: {
      text: "The created world (kawn) is all darkness;\nit is lit only\nby the manifestation of the Real (al-Ḥaqq) within it.\nWhoever sees the created world\nwithout witnessing Him in it, with it, before it or after it\nhas been deprived of lights,\nand the suns of knowledge of Allah (maʿārif)\nare hidden from them\nbehind the clouds of traces (āthār).",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "maʿārif: the plural of maʿrifa, the knowings of Allah granted to the heart. āthār: created effects that point to their Maker.",
      terms: [
        {
          slug: "kawn",
          rendering: "the created world",
        },
        {
          slug: "haqq",
          rendering: "the Real",
        },
        {
          slug: "marif",
          rendering: "knowledge of Allah",
        },
        {
          slug: "athar",
          rendering: "traces",
        },
      ],
    },
  },
  {
    id: "hikmah-015",
    number: 15,
    pages: [4],
    arabic: "مِمّا يَدُلُّكَ عَلَى وُجودِ قَهْرِهِ سُبْحانَهُ أَنْ حَجَبَكَ عَنْهُ بِما لَيْسَ بِمَوْجودٍ مَعَهُ.",
    english: {
      text: "One of the things that point you to His overwhelming power (qahr), glorified is He, is that He veils you from Him with things that have no existence beside Him.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "qahr",
          rendering: "overwhelming power",
        },
      ],
    },
  },
  {
    id: "hikmah-016",
    number: 16,
    pages: [5, 6],
    arabic:
      "كَيْفَ يُتَصَوَّرُ أَنْ يَحْجُبَهُ شَيءٌ وَهُوَ الَّذِي أَظْهَرَ كُلَّ شَيءٍ. كَيْفَ يُتَصَوَّرُ أَنْ يَحْجُبَهُ شَيءٌ وَهُوَ الَّذِي ظَهَرَ بِكُلِّ شَيءٍ. كَيْفَ يُتَصَوَّرُ أَنْ يَحْجُبَهُ شَيءٌ وَهُوَ الَّذِي ظَهَرَ في كُلِّ شَيءٍ. كَيْفَ يُتَصَوَّرُ أَنْ يَحْجُبَهُ شَيءٌ وَهُوَ الَّذِي ظَهَرَ لِكُلِّ شَيءٍ. كَيْفَ يُتَصَوَّرُ أَنْ يَحْجُبَهُ شَيءٌ وَهُوَ الظّاهِرُ قَبْلَ وُجودِ كُلِّ شَيءٍ. كَيْفَ يُتَصَوَّرُ أَنْ يَحْجُبَهُ شَيءٌ وَهُوَ أَظْهَرُ مِنْ كُلِّ شَيءٍ. كَيْفَ يُتَصَوَّرُ أَنْ يَحْجُبَهُ شَيءٌ وَهُوَ الواحِدُ الَّذِي لَيْسَ مَعَهُ شَيءٌ. كَيْفَ يُتَصَوَّرُ أَنْ يَحْجُبَهُ شَيءٌ وَهُوَ أَقْرَبُ إليْكَ مِنْ كُلِّ شَيءٍ وكَيْفَ يُتَصَوَّرُ أَنْ يَحْجُبَهُ شَيءٌ وَلولاهُ ما كانَ وُجودُ كُلِّ شَيءٍ. يا عَجَباً كَيْفَ يَظْهَرُ الوُجودُ في العَدَمِ أَمْ كَيْفَ يَثْبُتُ الحادِثُ مَعَ مَنْ لَهُ وَصْفُ القِدَمِ.",
    english: {
      text: "How could anything be thought to veil Him,\nwhen it is He who has made all things manifest?\nHow could anything be thought to veil Him,\nwhen He is manifest through all things?\nHow could anything be thought to veil Him,\nwhen He is manifest in all things?\nHow could anything be thought to veil Him,\nwhen He is manifest to all things?\nHow could anything be thought to veil Him,\nwhen He was the Manifest (al-Ẓāhir)\nbefore anything came to be?\nHow could anything be thought to veil Him,\nwhen He is more manifest than all things?\nHow could anything be thought to veil Him,\nwhen He is the One beside whom there is nothing?\nHow could anything be thought to veil Him,\nwhen He is closer to you than all things?\nHow could anything be thought to veil Him,\nwhen, were it not for Him, nothing would have existence?\nWhat a wonder!\nHow can existence be manifest within non-existence?\nOr how can the originated (ḥādith) stand firm\nbeside Him whose attribute is eternity (qidam)?",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "The four prepositions (bi, fī, li, and the causative aẓhara) are kept distinct: made manifest, manifest through, in, to.",
      terms: [
        {
          slug: "zahir",
          rendering: "the Manifest",
        },
        {
          slug: "hadith",
          rendering: "the originated",
        },
        {
          slug: "qidam",
          rendering: "eternity",
        },
      ],
    },
  },
  {
    id: "hikmah-017",
    number: 17,
    pages: [6],
    arabic: "ما تَرَكَ مِنَ الجَهْلِ شَيْئاً مَنْ أَرادَ أَنْ يُحْدِثَ في الوَقْتِ غَيْرُ ما أَظْهَرَهُ اللهُ فيهِ.",
    english: {
      text: "Whoever wishes to bring about at a given moment something other than what Allah has made manifest in it has left no part of ignorance untouched.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "waqt",
          rendering: "moment",
        },
        {
          slug: "jahl",
          rendering: "ignorance",
        },
      ],
    },
  },
  {
    id: "hikmah-018",
    number: 18,
    pages: [6],
    arabic: "إِحالَتُكَ الأَعْمالَ عَلَى وٌجودِ الفَراغِ مِنْ رُعُوناتِ النَفْسِ.",
    english: {
      text: "Your putting off deeds until you have free time is one of the follies of the ego (nafs).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "runat-al-nafs",
          rendering: "follies of the ego",
        },
        {
          slug: "nafs",
          rendering: "the ego",
        },
      ],
    },
  },
  {
    id: "hikmah-019",
    number: 19,
    pages: [7],
    arabic: "لا تَطْلُبْ مِنْهُ أَن يُخْرِجَكَ مِنْ حالةٍ لِيَسْتَعْمِلَكَ فيما سِواها فَلَوْ أَرادَ لاسْتَعْمَلَكَ مِنْ غَيْرِ إِخْراجٍ.",
    english: {
      text: "Do not ask Him to take you out of one state so as to employ you in another; had He wished, He would have employed you without taking you out.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "hala",
          rendering: "state",
        },
      ],
    },
  },
  {
    id: "hikmah-020",
    number: 20,
    pages: [7],
    arabic:
      "ما أَرادَتْ هِمَّةُ سالِكٍ أَنْ تَقِفَ عِنْدَ ما كُشِفَ لَها إلا وَنادَتْهُ هَواتِفُ الحَقيقةِ الَّذي تَطْلُبُ أَمامَكَ. وَلا تَبَرَّجَتْ ظَواهِرُ المُكَوَّناتِ إلا وَنادَتْهُ حَقائِقُها: ﴿إِنَّما نَحْنُ فِتْنَةٌ فَلَا تَكْفُرْ﴾.",
    english: {
      text: "Whenever a wayfarer's aspiration (himma)\nwould halt at what has been unveiled to it,\nthe voices of Reality (ḥaqīqa) cry out:\n'What you seek is still before you.'\nAnd whenever created things show off their outward beauty,\ntheir realities cry out:\n'We are nothing but a trial,\nso do not fall into disbelief' (Qurʾān 2:102).",
      translator: "Dr Yusuf Chaudhary",
      notes: "tabarrajat: to display one's charms, as in Qurʾān 33:33.",
      terms: [
        {
          slug: "himma",
          rendering: "aspiration",
        },
        {
          slug: "salik",
          rendering: "wayfarer",
        },
        {
          slug: "hawatif-al-haqiqa",
          rendering: "the voices of Reality",
        },
        {
          slug: "mukawwanat",
          rendering: "created things",
        },
        {
          slug: "haqaiq",
          rendering: "realities",
        },
      ],
    },
  },
  {
    id: "hikmah-021",
    number: 21,
    pages: [7],
    arabic:
      "طَلَبُكَ مِنهُ اتِّهامٌ لَهُ وَطَلَبُكَ لَهُ غَيْبَةٌ مِنْكَ عَنْهُ وَطَلَبُكَ لِغَيْرِهِ لِقِلَّةِ حَيائِكَ مِنْهُ وَطَلَبُكَ مِنْ غَيْرِهِ لِوُجودِ بُعْدِكَ عَنْهُ.",
    english: {
      text: "Your asking Him is a suspicion of Him.\nYour seeking Him is an absence from Him on your part.\nYour seeking something other than Him\ncomes from your lack of shame before Him.\nAnd your asking of someone other than Him\ncomes from your distance from Him.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "Four prepositional contrasts: ṭalabuka minhu (asking from Him, as if He would not give unasked), ṭalabuka lahu (seeking Him, as if He were absent), ṭalabuka li-ghayrihi, ṭalabuka min ghayrihi. The English keeps them parallel; the commentarial sense may need a note on the site.",
      terms: [
        {
          slug: "ittiham",
          rendering: "suspicion",
        },
        {
          slug: "ghayba",
          rendering: "absence",
        },
        {
          slug: "haya",
          rendering: "shame",
        },
      ],
    },
  },
  {
    id: "hikmah-022",
    number: 22,
    pages: [7],
    arabic: "ما مِنْ نَفَسٍ تُبْدْيهِ إلّا وَلَهُ قَدَرٌ فيكَ يُمْضيهِ.",
    english: {
      text: "Not a breath do you breathe but He has a decree in you that He carries out.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "nafas",
          rendering: "breath",
        },
        {
          slug: "qadar",
          rendering: "decree",
        },
      ],
    },
  },
  {
    id: "hikmah-023",
    number: 23,
    pages: [8],
    arabic: "لا تَتَرقَّبْ فُروغَ الأَغْيارِ، فإنَّ ذلِكَ يَقْطَعُكَ عَنْ وُجودِ المُراقَبَةِ لَهُ فيما هُوَ مُقيمُكَ فيهِ.",
    english: {
      text: "Do not wait for things other than Him (aghyār) to clear away, for that cuts you off from watchful attention (murāqaba) to Him in the state in which He has placed you.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "furūgh al-aghyār: the emptying of the heart, or of one's circumstances, of distractions.",
      terms: [
        {
          slug: "aghyar",
          rendering: "things other than Him",
        },
        {
          slug: "muraqaba",
          rendering: "watchful attention",
        },
      ],
    },
  },
  {
    id: "hikmah-024",
    number: 24,
    pages: [8],
    arabic:
      "لا تَسْتَغْرِبْ وُقوعَ الأَكْدارِ ما دُمْتَ في هذِهِ الدّارِ فإنَّها ما أَبْرَزَتْ إلّا ما هُوَ مُسْتَحِقُّ وَصْفِها وَواجِبُ نَعْتِها.",
    english: {
      text: "Do not be surprised that troubles occur as long as you are in this abode, for it brings forth only what befits its description and what its nature requires.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "akdar",
          rendering: "troubles",
        },
        {
          slug: "dar",
          rendering: "this abode",
        },
      ],
    },
  },
  {
    id: "hikmah-025",
    number: 25,
    pages: [8],
    arabic: "ما تَوَقَّفَ مَطْلَبٌ أَنْتَ طالِبُهُ بِرَبِّكَ وَلا تَيَسَّرَ مَطْلَبٌ أَنْتَ طالِبُهُ بِنَفْسِكَ.",
    english: {
      text: "No request that you seek through your Lord is held back, and no request that you seek through yourself is made easy.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "matlab",
          rendering: "request",
        },
      ],
    },
  },
  {
    id: "hikmah-026",
    number: 26,
    pages: [8],
    arabic: "مِنْ عَلاماتِ النُّجْحِ في النِّهاياتِ، الرُّجوعُ إلى اللهِ في البِداياتِ.",
    english: {
      text: "A return to Allah at the outset is among the marks of success at the close.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "nujh",
          rendering: "success",
        },
        {
          slug: "ruju-ila-allah",
          rendering: "return to Allah",
        },
      ],
    },
  },
  {
    id: "hikmah-027",
    number: 27,
    pages: [8],
    arabic: "مَنْ أَشْرَقَتْ بِدايَتُهُ أَشْرَقَتْ نِهايَتُهُ.",
    english: {
      text: "Whoever has a radiant beginning will have a radiant end.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-028",
    number: 28,
    pages: [8],
    arabic: "ما اسْتُوْدِعَ في غَيْبِ السَّرائِرِ، ظَهَرَ في شَهادَةِ الظَّواهِرِ.",
    english: {
      text: "Whatever is deposited in the unseen depths of innermost beings (sarāʾir) appears in the visible world of outward things.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "ghayb and shahāda are paired as in the Qurʾānic 'knower of the unseen and the visible'.",
      terms: [
        {
          slug: "sarair",
          rendering: "innermost beings",
        },
        {
          slug: "ghayb-shahada",
          rendering: "the unseen / the visible",
        },
      ],
    },
  },
  {
    id: "hikmah-029",
    number: 29,
    pages: [9],
    arabic:
      "شَتَّانَ بَينَ مَنْ يَسْتَدِلُّ بِهِ أَوْ يَسْتَدِلُّ عَلَيهِ. المُسْتَدِلُّ بِهِ عَرَفَ الحَقَّ لأَهْلِهِ فأَثْبَتَ الأَمْرَ مِنْ وُجودِ أَصْلِهِ وَالاسْتِدْلالُ عَلَيْهِ مِنْ عَدَمِ الوُصولِ إلَيهِ وَإلّا فَمَتى غابَ حَتّى يُسْتَدَلَّ عَلَيْهِ وَمَتى بَعُدَ حَتّى تَكونَ الآثارُ هِيَ الَّتي تُوْصِلُ إلَيْهِ.",
    english: {
      text: "How far apart are the one who takes Him as the proof\nand the one who seeks proof of Him!\nThe one who takes Him as the proof\nhas recognised the Real where it truly belongs,\nand so establishes all things\nfrom the existence of their source.\nSeeking proof of Him comes from not having arrived at Him.\nOtherwise, when was He absent,\nthat proof of Him should be sought?\nAnd when was He far away,\nthat traces should be what bring one to Him?",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "ʿarafa al-ḥaqq li-ahlihi is compressed: lit. 'knew the Real (or the truth) for its people', i.e. gave the Real its due. Rendering is interpretive.",
      terms: [
        {
          slug: "yastadillu-bihi-alayhi",
          rendering: "takes Him as the proof / seeks proof of Him",
        },
        {
          slug: "haqq",
          rendering: "the Real",
        },
        {
          slug: "wusul",
          rendering: "arrival",
        },
        {
          slug: "athar",
          rendering: "traces",
        },
      ],
    },
  },
  {
    id: "hikmah-030",
    number: 30,
    pages: [9],
    arabic: "﴿لِيُنفِقْ ذُو سَعَةٍ مِّن سَعَتِهِ﴾، الواصِلونَ إلَيْهِ. ﴿مَنْ قُدِرَ عَلَيْهِ رِزْقُهُ﴾، السّائِرونَ إلَيْهِ.",
    english: {
      text: "'Let the one with abundance spend out of his abundance' (Qurʾān 65:7): these are those who have arrived at Him. 'And the one whose provision is straitened' (Qurʾān 65:7): these are those journeying towards Him.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "wasilun",
          rendering: "those who have arrived",
        },
        {
          slug: "sairun",
          rendering: "those journeying",
        },
      ],
    },
  },
  {
    id: "hikmah-031",
    number: 31,
    pages: [10],
    arabic:
      "اهْتَدى الرّاحِلونَ إلَيْهِ بِأَنْوارِ التَّوَجُّهِ وَالواصِلونَ لَهُمْ أَنْوارُ المُواجَهَةِ. فَالأوَّلونَ لِلأنْوارِ، وَهؤلاءِ الأنْوارُ لَهُمْ، لأَنَّهُمْ للهِ لا لِشَيءٍ دونَهُ ﴿قُلِ اللهُ ثُمَّ ذَرْهُمْ فِي خَوْضِهِمْ يَلْعَبُونَ﴾",
    english: {
      text: "Those travelling to Him find their way\nby the lights of turning towards Him (tawajjuh);\nthose who have arrived\npossess the lights of facing Him (muwājaha).\nThe former are owned by the lights;\nthe latter own the lights,\nbecause they are Allah's and belong to nothing less than Him.\n'Say: Allah! Then let them be,\nplaying in their vain discourse' (Qurʾān 6:91).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "rahilun",
          rendering: "those travelling",
        },
        {
          slug: "tawajjuh",
          rendering: "turning towards Him",
        },
        {
          slug: "muwajaha",
          rendering: "facing Him",
        },
        {
          slug: "wasilun",
          rendering: "those who have arrived",
        },
      ],
    },
  },
  {
    id: "hikmah-032",
    number: 32,
    pages: [10],
    arabic: "تَشَوُّفُكَ إلى ما بَطَنَ فيكَ مِنَ العُيوبِ خَيْرٌ مِنْ تَشَوُّفِكَ إلى ما حُجِبَ عَنْكَ مِنَ الغُيوبِ.",
    english: {
      text: "To be eager to discover the faults concealed within you is better than to be eager to discover the unseen things concealed from you.",
      translator: "Dr Yusuf Chaudhary",
      notes: "The rhyme ʿuyūb / ghuyūb cannot be kept in English.",
      terms: [
        {
          slug: "uyub",
          rendering: "faults",
        },
        {
          slug: "ghuyub",
          rendering: "unseen things",
        },
      ],
    },
  },
  {
    id: "hikmah-033",
    number: 33,
    pages: [10],
    arabic:
      "الحَقُّ لَيْسَ بِمَحْجوبٍ، وإنَّما المَحْجوبُ أَنْتَ عَنِ النَّظَرِ إلَيْهِ. إذْ لَوْ حَجَبَهُ شَيءٌ لَسَتَرَهُ ما حَجَبَهُ، وَلَوْ كانَ لَهُ ساتِرٌ لَكانَ لِوُجودِهِ حاصِراً، وَكُلُّ حاصِرٍ لِشَيءٍ فَهُوَ لَهُ قاهِرٌ ﴿وَهُوَ الْقَاهِرُ فَوْقَ عِبادِهِ﴾",
    english: {
      text: "The Real is not veiled;\nrather, you are the one veiled from beholding Him.\nFor were anything to veil Him,\nwhatever veiled Him would cover Him;\nwere He to have a covering,\nit would enclose His being;\nand whatever encloses a thing holds sway over it.\n'He is the Dominant (al-Qāhir),\nabove His servants' (Qurʾān 6:18).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "haqq",
          rendering: "the Real",
        },
        {
          slug: "hasir",
          rendering: "enclosing",
        },
        {
          slug: "qahir",
          rendering: "the Dominant",
        },
      ],
    },
  },
  {
    id: "hikmah-034",
    number: 34,
    pages: [10],
    arabic:
      "اخْرُجْ مِنْ أوْصافِ بَشَرِيَّتِكَ عَنْ كُلِّ وَصْفٍ مُناقِضٍ لِعُبودِيَّتِك لِتَكونَ لِنِداءِ الحَقِّ مُجيباً، ومِنْ حَضْرَتِهِ قَريباً.",
    english: {
      text: "Step out of the traits of your human nature (basharīya), out of every trait at odds with your servanthood (ʿubūdiyya), that you may answer the call of the Real and be near His presence.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "bashariya",
          rendering: "human nature",
        },
        {
          slug: "ubudiyya",
          rendering: "servanthood",
        },
        {
          slug: "hadra",
          rendering: "presence",
        },
      ],
    },
  },
  {
    id: "hikmah-035",
    number: 35,
    pages: [11],
    arabic:
      "أَصْلُ كُلِّ مَعْصِيَةٍ وَغَفْلَةٍ وَشَهْوَةٍ؛ الرِّضا عَنِ النَّفْسِ. وَأَصْلُ كُلِّ طاعَةٍ وَيَقَظَةٍ وَعِفَّةٍ؛ عَدَمُ الرِّضا مِنْكَ عَنْها. وَلَئِنْ تَصْحَبَ جاهِلاً لا يَرْضى عَنْ نَفْسِهِ خَيرٌ لَكَ مِنْ أَنْ تَصْحَبَ عالِماً يَرْضى عَنْ نَفْسِهِ. فأَيُّ عِلْمٍ لِعالِمٍ يَرْضى عَنْ نَفْسِهِ. وَأَيُّ جَهْلٍ لِجاهِلٍ لا يَرْضى عَنْ نَفْسِهِ.",
    english: {
      text: "The root of all disobedience, heedlessness and desire\nis contentment with the ego (nafs);\nthe root of all obedience, wakefulness and restraint\nis your discontent with it.\nCompanionship with an ignorant person\nwho is not pleased with themselves\nis better for you\nthan companionship with a scholar who is.\nFor what knowledge does a self-satisfied scholar possess?\nAnd what ignorance does an ignorant person possess\nwho is dissatisfied with themselves?",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "nafs",
          rendering: "the ego",
        },
        {
          slug: "ghafla",
          rendering: "heedlessness",
        },
        {
          slug: "yaqaza",
          rendering: "wakefulness",
        },
        {
          slug: "iffa",
          rendering: "restraint",
        },
      ],
    },
  },
  {
    id: "hikmah-036",
    number: 36,
    pages: [11],
    arabic:
      "شُعاعُ البَصيرَةِ يُشْهِدُكَ قُرْبَهُ مِنْكَ. وَعَيْنُ البَصيرَةِ تُشْهِدُكَ عَدَمَكَ لِوُجودِهِ. وَحَقُّ البَصيرَةِ يُشْهِدُكَ وُجودَهُ، لا عَدَمَكَ وَلا وُجودَكَ.",
    english: {
      text: "The ray of inner sight (baṣīra)\nlets you behold how near He is to you.\nThe eye of inner sight\nlets you behold your non-existence before His existence.\nAnd the truth of inner sight\nlets you behold His existence alone:\nneither your non-existence nor your existence.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "The triad echoes ʿilm, ʿayn and ḥaqq al-yaqīn. li-wujūdihi read as 'before (in the face of) His existence'.",
      terms: [
        {
          slug: "basira",
          rendering: "inner sight",
        },
        {
          slug: "shua-ayn-haqq",
          rendering: "ray / eye / truth",
        },
      ],
    },
  },
  {
    id: "hikmah-037",
    number: 37,
    pages: [11],
    arabic: "كانَ اللهُ وَلا شَيْءَ مَعَهُ، وَهُوَ الآنَ عَلَى ما عَلَيْهِ كانَ.",
    english: {
      text: "Allah was, and nothing was with Him; and He is even now as He was then.",
      translator: "Dr Yusuf Chaudhary",
      notes: "The first clause is a ḥadīth; the second is commonly attributed to al-Junayd.",
      terms: [],
    },
  },
  {
    id: "hikmah-038",
    number: 38,
    pages: [11],
    arabic: "لا تَتَعَدَّ نِيَّةُ هِمَّتِكَ إلى غَيْرِهِ؛ فَالْكَريمُ لا تَتَخَطّاهُ الآمالُ.",
    english: {
      text: "Let not your aspiration's (himma) intent pass beyond Him to another, for hopes do not pass by the Generous One (al-Karīm).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "himma",
          rendering: "aspiration",
        },
        {
          slug: "karim",
          rendering: "the Generous One",
        },
      ],
    },
  },
  {
    id: "hikmah-039",
    number: 39,
    pages: [12],
    arabic:
      "لا تَرْفَعَنَّ إلى غَيْرِهِ حاجَةً هُوَ مُوْرِدُها عَلَيْكَ. فَكَيْفَ يَرْفَعُ غَيْرُهُ ما كانَ هُوَ لَهُ واضِعاً. مَنْ لا يَسْتَطيعُ أَنْ يَرْفَعَ حاجَةً عَنْ نَفْسِهِ فَكَيْفَ يَسْتَطيعُ أنْ يَكونَ لَها عَنْ غَيْرِهِ رافِعاً.",
    english: {
      text: "Do not raise to anyone but Him a need He Himself has brought down upon you. How can another lift what He has set down? And those who cannot lift a need from themselves, how can they lift it from someone else?",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "Wordplay on rafaʿa (to raise a petition; to lift a burden) is kept with 'raise / lift'.",
      terms: [
        {
          slug: "haja",
          rendering: "need",
        },
        {
          slug: "murid-brought-upon",
          rendering: "brought down upon",
        },
      ],
    },
  },
  {
    id: "hikmah-040",
    number: 40,
    pages: [12],
    arabic:
      "إنْ لَمْ تُحْسِنْ ظَنَّكَ بِهِ لأَجْلِ حُسْنِ وَصْفِهِ، فَحَسِّنْ ظَنَّكَ بِهِ لِوُجودِ مُعامَلَتِهِ مَعَكَ. فَهَلْ عَوَّدَكَ إلّا حَسَناً. وَهَلْ أَسْدى إلَيْكَ إلّا مِنَناً.",
    english: {
      text: "If you do not think well of Him because of the beauty of His attributes, then think well of Him because of how He has dealt with you. Has He ever accustomed you to anything but good? Has He ever bestowed on you anything but favours?",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "husn-al-zann",
          rendering: "thinking well",
        },
        {
          slug: "minan",
          rendering: "favours",
        },
      ],
    },
  },
  {
    id: "hikmah-041",
    number: 41,
    pages: [12],
    arabic:
      "العَجَبُ كُلُّ العَجَبِ مِمَّنْ يَهْرُبُ مِمَّنْ لا انْفِكاكَ لَهُ عَنْهُ، وَيَطْلُبُ ما لا بَقاءَ لَهُ مَعَهُ ﴿فَإِنَّهَا لَا تَعْمَى الْأَبْصَارُ وَلَكِنْ تَعْمَى الْقُلُوبُ الَّتِي فِي الصُّدُورِ﴾",
    english: {
      text: "How utterly strange are those who flee from Him from whom they can never be free, and seek what will never remain with them! 'For truly, the eyes do not go blind; it is the hearts within the breasts that go blind' (Qurʾān 22:46).",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-042",
    number: 42,
    pages: [13],
    arabic:
      'لا تَرْحَلْ مِنْ كَوْنٍ إلى كَوْنٍ فَتَكونَ كَحِمارِ الرَّحى؛ يَسيرُ وَالمَكانُ الَّذي ارْتَحَلَ إلَيْهِ هُوَ الَّذي ارْتَحَلَ عَنْهُ. وَلكِنِ ارْحَلْ مِنْ الأَكْوانِ إلى المُكَوِّنِ، وَأَنَّ إِلَى رَبِّكَ الْمُنْتَهَى. وَانْظُرْ إلى قَوْلِهِ - صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ - "فَمَنْ كانَتْ هِجْرَتُهُ إلى اللهِ وَرَسولِهِ فَهِجْرَتُهُ إلى اللهِ وَرَسولِهِ، وَمَنْ كانَتْ هِجْرَتُهُ إلى دُنْيا يُصيبُها أو امْرأةٍ يَتَزَوَّجُها فَهِجْرَتُهُ إلى ما هاجَرَ إلَيْهِ". فافْهَمْ قَوْلَهُ - عَلَيْهِ الصَّلاةُ وَالسَّلامُ - وَتَأَمَّلْ هذا الأمْرَ إنْ كُنْتَ ذا فَهْمٍ. والسَّلامُ.',
    english: {
      text: "Do not travel from one created thing to another,\nor you will be like the donkey at the mill:\nit walks, and the place it goes to is the very place it left.\nRather, travel from created things to their Creator:\n'And to your Lord is the final end' (Qurʾān 53:42).\nConsider his saying (Allah bless him and give him peace):\n'Whoever's emigration (hijra) is to Allah and His Messenger,\nhis emigration is to Allah and His Messenger;\nand whoever's emigration\nis to some worldly thing he would gain,\nor a woman he would marry,\nhis emigration is to that for which he emigrated.'\nSo understand his words (upon him be blessing and peace),\nand reflect on this matter\nif you are a person of understanding.\nAnd peace.",
      translator: "Dr Yusuf Chaudhary",
      notes: "Honorifics written out in words.",
      terms: [
        {
          slug: "kawn-akwan",
          rendering: "created thing / created things",
        },
        {
          slug: "mukawwin",
          rendering: "their Creator",
        },
        {
          slug: "hijra",
          rendering: "emigration",
        },
      ],
    },
  },
  {
    id: "hikmah-043",
    number: 43,
    pages: [13],
    arabic: "لا تَصْحَبْ مَنْ لا يُنْهِضُكَ حالُهُ وَلا يَدُلُّكَ عَلَى اللهِ مَقالُهُ.",
    english: {
      text: "Do not keep company with one whose state does not rouse you and whose words do not guide you to Allah.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "hal",
          rendering: "state",
        },
      ],
    },
  },
  {
    id: "hikmah-044",
    number: 44,
    pages: [13],
    arabic: "رُبَّما كُنْتَ مُسيئاً فَأَراكَ الإحْسانَ مِنْكَ، صُحْبَتُكَ مَنْ هُوَ أَسوأ حالاً مِنَكَ.",
    english: {
      text: "It may be that you were doing wrong, and what made you see yourself as doing good was your keeping company with someone in a worse state than you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ihsan",
          rendering: "doing good",
        },
      ],
    },
  },
  {
    id: "hikmah-045",
    number: 45,
    pages: [14],
    arabic: "ما قَلَّ عَمَلٌ بَرَزَ مِنْ قَلْبِ زاهِدٍ، وَلا كَثُرَ عَمَلٌ بَرَزَ مِنْ قَلْبِ راغِبٍ.",
    english: {
      text: "No deed that issues from the heart of a renunciant (zāhid) is small, and no deed that issues from a heart full of worldly desire is great.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "zahid",
          rendering: "renunciant",
        },
        {
          slug: "raghib",
          rendering: "one full of worldly desire",
        },
      ],
    },
  },
  {
    id: "hikmah-046",
    number: 46,
    pages: [14],
    arabic: "حُسْنُ الأَعْمالِ نَتائِجُ حُسْنِ الأَحْوالِ، وَحُسْنُ الأَحْوالِ مِنَ التَّحَقُّقِ في مَقاماتِ الإِنْزالِ.",
    english: {
      text: "Good deeds are the fruits of good spiritual states, and good states come from being firmly established in the stations where one has been set down (maqāmāt al-inzāl).",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "maqāmāt al-inzāl is obscure. Read with the commentators as the spiritual stations in which Allah places the servant (inzāl, 'causing to alight'). Other readings take it as the stations of revelation, i.e. realising the meanings sent down.",
      terms: [
        {
          slug: "ahwal",
          rendering: "spiritual states",
        },
        {
          slug: "tahaqquq",
          rendering: "being firmly established",
        },
        {
          slug: "maqamat-al-inzal",
          rendering: "the stations where one has been set down",
        },
      ],
    },
  },
  {
    id: "hikmah-047",
    number: 47,
    pages: [14],
    arabic:
      "لا تَتْرُكِ الذِّكْرَ لِعَدَمِ حُضورِكَ مَعَ اللهِ فيهِ، لِأَنَّ غَفْلَتَكَ عَنْ وُجودِ ذِكْرهِ أَشَدُّ مِنْ غَفْلَتِكَ في وُجودِ ذِكْرِهِ. فَعَسى أَنْ يَرْفَعَكَ مِنْ ذِكْرٍ مَعَ وُجودِ غَفْلَةٍ إلى ذِكْرٍ مَعَ وُجودِ يَقَظَةٍ، وَمِنْ ذِكرٍ مَعَ وُجودِ يَقَظَةٍ إلى ذِكرٍ مَعَ وُجودِ حُضورٍ، وَمِنْ ذِكرٍ مَعَ وُجودِ حُضورٍ إلى ذِكرٍ مَعَ وُجودِ غَيْبَةٍ عَمّا سِوَى المَذْكورِ ﴿وَمَا ذَلِكَ عَلَى اللهِ بِعَزِيزٍ﴾",
    english: {
      text: "Do not abandon remembrance (dhikr)\nbecause you are not present with Allah in it,\nfor your heedlessness when you have no remembrance of Him\nis graver than your heedlessness while remembering Him.\nPerhaps He will raise you\nfrom remembrance with heedlessness\nto remembrance with wakefulness,\nand from remembrance with wakefulness\nto remembrance with presence,\nand from remembrance with presence\nto remembrance with absence\nfrom all but the One remembered.\n'That is no hard thing for Allah' (Qurʾān 14:20).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "dhikr",
          rendering: "remembrance",
        },
        {
          slug: "ghafla",
          rendering: "heedlessness",
        },
        {
          slug: "yaqaza",
          rendering: "wakefulness",
        },
        {
          slug: "hudur",
          rendering: "presence",
        },
        {
          slug: "ghayba",
          rendering: "absence",
        },
      ],
    },
  },
  {
    id: "hikmah-048",
    number: 48,
    pages: [15],
    arabic:
      "مِنْ عَلاماتِ مَوْتِ القَلْبِ عَدَمُ الحُزْنِ عَلَى ما فاتَكَ مِنَ المُوافَقاتِ. وتَرْكُ النَّدَمِ عَلَى ما فَعَلْتَهُ مِنْ وُجودِ الزلَّاتِ.",
    english: {
      text: "Among the signs of the heart's death are an absence of sorrow over acts of obedience (muwāfaqāt) that have passed you by, and a lack of remorse over the lapses you have committed.",
      translator: "Dr Yusuf Chaudhary",
      notes: "muwāfaqāt: lit. acts in conformity with the divine command.",
      terms: [
        {
          slug: "muwafaqat",
          rendering: "acts of obedience",
        },
        {
          slug: "zallat",
          rendering: "lapses",
        },
      ],
    },
  },
  {
    id: "hikmah-049",
    number: 49,
    pages: [15],
    arabic:
      "لا يَعْظُمِ الذَنْبُ عِنْدَكَ عَظَمَةً تَصُدُّكَ عَنْ حُسْنِ الظَّنِّ باللهِ تَعالى، فإنَّ مَنْ عَرَفَ رَبَّهُ اسْتَصْغَرَ في جَنْبِ كَرَمِهِ ذَنْبَهُ.",
    english: {
      text: "Let no sin loom so large for you that it bars you from thinking well of Allah, exalted is He; for whoever knows their Lord deems their sin small beside His generosity.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "husn-al-zann",
          rendering: "thinking well",
        },
        {
          slug: "karam",
          rendering: "generosity",
        },
      ],
    },
  },
  {
    id: "hikmah-050",
    number: 50,
    pages: [15],
    arabic: "لا صَغيرَةَ إِذا قابَلَكَ عَدْلُهُ. وَلا كَبيرَةَ إِذا واجَهَكَ فَضْلُهُ.",
    english: {
      text: "No sin is minor when His justice faces you, and none is major when His bounty meets you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "saghira-kabira",
          rendering: "minor sin / major sin",
        },
        {
          slug: "adl",
          rendering: "justice",
        },
        {
          slug: "fadl",
          rendering: "bounty",
        },
      ],
    },
  },
  {
    id: "hikmah-051",
    number: 51,
    pages: [15],
    arabic: "لا عَمَلَ أَرْجى لِلْقُلوبِ مِنْ عَمَلٍ يَغيبُ عَنْكَ شُهودُهُ ويُحْتَقَرُ عِنْدَك وُجودُهُ.",
    english: {
      text: "No deed holds more hope for hearts than a deed whose witnessing is absent from you and whose existence you hold in low regard.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-052",
    number: 52,
    pages: [15],
    arabic: "إنَّما أَوْرَدَ عَلَيْكَ الوارِدَ لِتَكونَ بِهِ عَلَيْهِ وارِداً.",
    english: {
      text: "He brought the inward arrival (wārid) upon you only so that, through it, you might arrive at Him.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "Wordplay on awrada / wārid / wārid (bring upon / arrival / one who arrives) is kept with 'arrival / arrive'.",
      terms: [
        {
          slug: "warid",
          rendering: "inward arrival",
        },
      ],
    },
  },
  {
    id: "hikmah-053",
    number: 53,
    pages: [15],
    arabic: "أَوْرَدَ عَلَيْكَ الوارِدَ لِيَتَسَلَّمَكَ مِنْ يَدِ الأَغْيارِ. وَلِيُحَرِّرَكَ مِنْ رِقِّ الآثارِ.",
    english: {
      text: "He brought the inward arrival upon you to take you out of the hands of things other than Him (aghyār) and to free you from bondage to traces (āthār).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "warid",
          rendering: "inward arrival",
        },
        {
          slug: "aghyar",
          rendering: "things other than Him",
        },
        {
          slug: "athar",
          rendering: "traces",
        },
      ],
    },
  },
  {
    id: "hikmah-054",
    number: 54,
    pages: [16],
    arabic: "أَوْرَدَ عَلَيْكَ الوارِدَ لِيُخْرِجَكَ مِنْ سِجْنِ وُجودِكَ إلى فَضاءِ شُهودِكَ.",
    english: {
      text: "He brought the inward arrival (wārid) upon you to release you from your existence, which is a prison, into your witnessing (shuhūd), which is an open expanse.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "warid",
          rendering: "inward arrival",
        },
        {
          slug: "shuhud",
          rendering: "witnessing",
        },
      ],
    },
  },
  {
    id: "hikmah-055",
    number: 55,
    pages: [16],
    arabic: "الأنْوارُ مَطايا القُلوبِ وَالأَسْرارِ.",
    english: {
      text: "Lights are the mounts of hearts and of innermost secrets (asrār).",
      translator: "Dr Yusuf Chaudhary",
      notes: "asrār: plural of sirr, the innermost faculty of the soul.",
      terms: [
        {
          slug: "asrar",
          rendering: "innermost secrets",
        },
      ],
    },
  },
  {
    id: "hikmah-056",
    number: 56,
    pages: [16],
    arabic:
      "النّورُ جُنْدُ القَلْبِ، كَما أَنَّ الظُّلْمَةَ جُنْدُ النَفْسِ. فإذا أرادَ اللهُ أنْ يَنْصُرَ عَبْدَهُ أَمَدَّهُ بِجُنودِ الأَنْوارِ وَقَطَعَ عَنْهُ مَدَدَ الظُّلَمِ وَالأَغْيارِ.",
    english: {
      text: "Light is the heart's army, just as the ego's (nafs) army is darkness. When Allah wishes to grant His servant victory, He reinforces that servant with legions of lights and severs the supply of darkness and of things other than Him (aghyār).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "nafs",
          rendering: "the ego",
        },
        {
          slug: "aghyar",
          rendering: "things other than Him",
        },
      ],
    },
  },
  {
    id: "hikmah-057",
    number: 57,
    pages: [16],
    arabic: "النّورُ لَهُ الكَشْفُ. وَالبَصيرَةُ لَها الحُكْمُ. وَالقَلْبُ لَهُ الإقْبالُ وَالإدْبارُ.",
    english: {
      text: "To light belongs unveiling (kashf); to inner sight (baṣīra), judgement; and to the heart, turning towards and turning away.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "kashf",
          rendering: "unveiling",
        },
        {
          slug: "basira",
          rendering: "inner sight",
        },
      ],
    },
  },
  {
    id: "hikmah-058",
    number: 58,
    pages: [16],
    arabic:
      "لا تُفْرِحْكَ الطّاعَةُ لأَنَّها بَرَزتْ مِنَكَ، وَافْرَحْ بِها لأَنَّها بَرَزتْ مِنَ اللهِ إلَيْكَ ﴿قُلْ بِفَضْلِ اللهِ وَبِرَحْمَتِهِ فَبِذَلِكَ فَلْيَفْرَحُوا هُوَ خَيْرٌ مِمَّا يَجْمَعُونَ﴾",
    english: {
      text: "Do not let obedience gladden you because it came from you; rather, be glad of it because it came to you from Allah. 'Say: in Allah's bounty and His mercy, let them rejoice in that; it is better than all they amass' (Qurʾān 10:58).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ta",
          rendering: "obedience",
        },
      ],
    },
  },
  {
    id: "hikmah-059",
    number: 59,
    pages: [17],
    arabic:
      "قَطَعَ السّائِرينَ لَهُ وَالواصِلينَ إلَيْهِ عَنْ رُؤْيةِ أَعْمالِهِمْ وَشُهودِ أحْوالِهِمْ. أمّا السّائِرونَ فَلِأنَّهُمْ لَمْ يَتَحَقَّقوا الصِّدْقَ مَعَ اللهِ فيها، وَأمّا الواصِلونَ فَلِأنَّهُ غَيَّبَهُمْ بِشُهودِهِ عَنْها.",
    english: {
      text: "He has cut off those journeying to Him\nand those who have arrived at Him\nfrom seeing their deeds and witnessing their states.\nAs for those journeying,\nit is because they have not yet realised\ntruthfulness (ṣidq) with Allah in them.\nAs for those who have arrived,\nit is because He has made them absent from them\nthrough witnessing Him.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "sairun",
          rendering: "those journeying",
        },
        {
          slug: "wasilun",
          rendering: "those who have arrived",
        },
        {
          slug: "sidq",
          rendering: "truthfulness",
        },
      ],
    },
  },
  {
    id: "hikmah-060",
    number: 60,
    pages: [17],
    arabic: "ما بَسَقَتْ أَغْصانُ ذُلٍّ إلّا عَلى بِذْرِ طَمَعٍ.",
    english: {
      text: "The branches of abasement grow tall only from the seed of greed (ṭamaʿ).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "dhull",
          rendering: "abasement",
        },
        {
          slug: "tama",
          rendering: "greed",
        },
      ],
    },
  },
  {
    id: "hikmah-061",
    number: 61,
    pages: [17],
    arabic: "ما قادَكَ شَيْءٌ مِثْلُ الوَهْمِ.",
    english: {
      text: "Nothing leads you on like illusion (wahm).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "wahm",
          rendering: "illusion",
        },
      ],
    },
  },
  {
    id: "hikmah-062",
    number: 62,
    pages: [17],
    arabic: "أنْتَ حرٌّ مِمّا أنْتَ عَنْهُ آيِسٌ. وَعَبْدٌ لِما أنْتَ لَهُ طامعٌ.",
    english: {
      text: "You are free of whatever you have despaired of, and a slave to whatever you covet.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "tami",
          rendering: "coveting",
        },
      ],
    },
  },
  {
    id: "hikmah-063",
    number: 63,
    pages: [17],
    arabic: "مَنْ لَمْ يُقْبِلْ عَلى اللهِ بِمُلاطَفاتِ الإحْسانِ قِيْدَ إلَيْهِ بِسَلاسِلِ الامْتِحانِ.",
    english: {
      text: "Whoever does not turn to Allah through the gentle kindnesses of His benevolence is dragged to Him in the chains of trial.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ihsan",
          rendering: "benevolence",
        },
        {
          slug: "imtihan",
          rendering: "trial",
        },
      ],
    },
  },
  {
    id: "hikmah-064",
    number: 64,
    pages: [17],
    arabic: "مَنْ لَمْ يَشْكُرِ النِّعَمَ فَقَدْ تَعَرَّضَ لِزَوالِها، وَمَنْ شَكَرَها فَقَدْ قَيَّدَها بِعِقالِها.",
    english: {
      text: "Whoever is not grateful for blessings exposes them to loss, and whoever is grateful for them has tied them fast with their own tether.",
      translator: "Dr Yusuf Chaudhary",
      notes: "ʿiqāl is the cord that hobbles a camel's foreleg.",
      terms: [
        {
          slug: "niam",
          rendering: "blessings",
        },
        {
          slug: "iqal",
          rendering: "tether",
        },
      ],
    },
  },
  {
    id: "hikmah-065",
    number: 65,
    pages: [18],
    arabic:
      "خَفْ مِنْ وُجودِ إحْسانِهِ إلَيْكَ وَدَوامِ إساءَتِكَ مَعَهُ أنْ يَكونَ ذلِكَ اسْتِدْراجاً لَكَ ﴿سَنَسْتَدْرِجُهُمْ مِنْ حَيْثُ لا يَعْلَمُونَ﴾",
    english: {
      text: "When He continues to do you good while you continue to do Him wrong, fear that this may be a drawing on by degrees (istidrāj). 'We shall draw them on by degrees from where they do not know' (Qurʾān 7:182).",
      translator: "Dr Yusuf Chaudhary",
      notes: "istidrāj: being led gradually to ruin through continued favours.",
      terms: [
        {
          slug: "istidraj",
          rendering: "drawing on by degrees",
        },
      ],
    },
  },
  {
    id: "hikmah-066",
    number: 66,
    pages: [18],
    arabic:
      "مِنْ جَهْلِ المُريدِ أنْ يُسيءَ الأَدَبَ فَتُؤَخَّرَ العُقوبةُ عَنْهُ، فَيَقولَ: لَوْ كَانَ هذا سُوءَ أَدَبٍ لَقَطَعَ الإِمْدادَ وَأَوْجَبَ الإِبْعادَ. فَقَدْ يَقْطَعُ المَدَدَ عَنْهُ مِنْ حَيْثُ لا يَشْعُرُ، وَلَوْ لَمْ يَكُنْ إلّا مَنْعُ المَزيدِ. وَقَدْ يُقامُ مَقامَ البُعْدَ وَهُوَ لا يَدْري، وَلَوْ لَمْ يَكُنْ إلّا أنْ يُخَلِّيَكَ وَما تُريدُ.",
    english: {
      text: "It is part of the aspirant's (murīd) ignorance\nthat they behave without courtesy (adab)\nand, when their punishment is delayed, say:\n'Had this been discourtesy,\nHe would have cut off His support\nand decreed my banishment.'\nYet support may be cut off from them\nwithout their perceiving it,\neven if only by the withholding of increase;\nand they may be set in the station of distance\nwithout knowing it,\neven if it be only that He leaves you to your own wishes.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "The shift from the aspirant to 'you' in the last clause is in the Arabic and is kept.",
      terms: [
        {
          slug: "murid",
          rendering: "aspirant",
        },
        {
          slug: "adab",
          rendering: "courtesy",
        },
        {
          slug: "imdad-madad",
          rendering: "support",
        },
        {
          slug: "maqam-al-bud",
          rendering: "the station of distance",
        },
      ],
    },
  },
  {
    id: "hikmah-067",
    number: 67,
    pages: [18],
    arabic:
      "إذا رَأَيْتَ عَبْداً أقامَهُ اللهُ تَعالى بِوجودِ الأوْرادِ، وَأَدامَهُ عَلَيْها مَعَ طولِ الإمْدادِ، فَلا تَسْتَحْقِرَنَّ ما مَنَحَهُ مَوْلاهُ لِأَنَّكَ لَمْ تَرَ عَلَيْهِ سِيما العارِفينَ وَلا بَهْجَةَ المُحِبّينَ؛ فَلَوْلا وارِدٌ ما كانَ وِرْدٌ.",
    english: {
      text: "Should you see a servant whom Allah, exalted is He,\nhas set to the keeping of litanies (awrād)\nand kept constant in them with long-continued support,\ndo not belittle what their Master has granted them\nbecause you do not see on them\nthe marks of the knowers of Allah\nor the radiance of the lovers.\nWere there no inward arrival (wārid),\nthere would be no litany (wird).",
      translator: "Dr Yusuf Chaudhary",
      notes: "Wordplay wārid / wird cannot be kept in English.",
      terms: [
        {
          slug: "awrad-wird",
          rendering: "litanies / litany",
        },
        {
          slug: "arifin",
          rendering: "the knowers of Allah",
        },
        {
          slug: "muhibbin",
          rendering: "the lovers",
        },
        {
          slug: "warid",
          rendering: "inward arrival",
        },
      ],
    },
  },
  {
    id: "hikmah-068",
    number: 68,
    pages: [19],
    arabic:
      "قَوْمٌ أَقامَهُمُ الحَقُّ لِخِدْمَتِهِ وَقَوْمٌ اخْتَصَّهُمْ بِمَحَبَّتِهِ ﴿كُلّاً نُمِدُّ هَؤُلاءِ وَهَؤُلاءِ مِنْ عَطَاءِ رَبِّكَ وَمَا كَانَ عَطَاءُ رَبِّكَ مَحْظُوراً﴾",
    english: {
      text: "Some people the Real has set up for His service, and some He has singled out for His love. 'To each, these and those, We extend from the gift of your Lord; and the gift of your Lord is not withheld' (Qurʾān 17:20).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "haqq",
          rendering: "the Real",
        },
        {
          slug: "khidma",
          rendering: "service",
        },
        {
          slug: "mahabba",
          rendering: "love",
        },
      ],
    },
  },
  {
    id: "hikmah-069",
    number: 69,
    pages: [19],
    arabic: "قَلَّما تَكونُ الوارِداتُ الإلهيَّةُ إلّا بَغْتَةً، صِيانَةً لَها أَنْ يَدَّعِيَها العِبادُ بِوُجودِ الاسْتِعْدادِ.",
    english: {
      text: "Divine inward arrivals (wāridāt) seldom come except suddenly, to guard them from being claimed by servants on account of their own preparedness.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "waridat",
          rendering: "inward arrivals",
        },
        {
          slug: "istidad",
          rendering: "preparedness",
        },
      ],
    },
  },
  {
    id: "hikmah-070",
    number: 70,
    pages: [19],
    arabic:
      "مَنْ رَأيْتَهُ مُجيباً عَنْ كُلِّ ما سُئِلَ، وَمُعَبِّراً عَنْ كُلِّ ما شَهِدَ، وَذاكِراً كُلَّ ما عَلِمَ، فاسْتَدِلَّ بِذلِكَ عَلى وُجودِ جَهْلِهِ.",
    english: {
      text: "When you see someone answering everything they are asked, giving expression to everything they witness and mentioning everything they know, take that as proof of their ignorance.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-071",
    number: 71,
    pages: [19],
    arabic:
      "إنَّما جَعَلَ الدّارَ الآخِرَةَ مَحَلّاً لِجَزاءِ عِبادِهِ المُؤْمِنينَ؛ لأَنَّ هَذِهِ الدّارَ لا تَسَعُ ما يُريدُ أنْ يُعْطِيَهُمْ. وَلِأَنَّهُ أَجَلَّ أَقْدارَهُمْ عَنْ أنْ يُجازِيَهُمْ في دارٍ لا بَقاءَ لَها.",
    english: {
      text: "He made the abode of the Hereafter\nthe place where His believing servants receive their reward\nonly because this abode is too small\nfor what He wishes to give them,\nand because He esteems them too highly\nto repay them in an abode with no permanence.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "dar-al-akhira",
          rendering: "the abode of the Hereafter",
        },
      ],
    },
  },
  {
    id: "hikmah-072",
    number: 72,
    pages: [20],
    arabic: "مَنْ وَجَدَ ثَمَرَةَ عَمَلِهِ عاجِلاً فَهُوَ دَليلٌ عَلى وُجودِ القَبولِ آجلاً.",
    english: {
      text: "One who finds the fruit of their deed here and now has a sign that it will be accepted hereafter.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ajilan-ajilan",
          rendering: "here and now / hereafter",
        },
        {
          slug: "qabul",
          rendering: "acceptance",
        },
      ],
    },
  },
  {
    id: "hikmah-073",
    number: 73,
    pages: [20],
    arabic: "إذا أَرَدْتَ أنْ تَعْرِفَ قَدْرَكَ عِنْدَهُ فانْظُرْ في ماذا يُقيمَكَ.",
    english: {
      text: "If you want to know where you stand with Him, see what He has set you to.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-074",
    number: 74,
    pages: [20],
    arabic: "مَتى رَزَقَكَ الطّاعَةَ وَالغِنى بِهِ عَنْها فَاعْلَمْ أنَّهُ قَدْ أَسْبَغَ عَلَيْكَ نِعَمَهُ ظاهِرَةً وَباطِنَةً.",
    english: {
      text: "When He has granted you obedience and, through Him, freedom from reliance on it, know that He has lavished His blessings upon you, outward and inward.",
      translator: "Dr Yusuf Chaudhary",
      notes: "Echoes Qurʾān 31:20.",
      terms: [
        {
          slug: "ta",
          rendering: "obedience",
        },
        {
          slug: "ghina-bihi-anha",
          rendering: "freedom from reliance on it, through Him",
        },
      ],
    },
  },
  {
    id: "hikmah-075",
    number: 75,
    pages: [20],
    arabic: "خيرُ ما تَطْلُبُهُ مِنْهُ ما هُوَ طالِبُهُ مِنْكَ.",
    english: {
      text: "The best of what you can ask of Him is what He asks of you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-076",
    number: 76,
    pages: [20],
    arabic: "الحُزْنُ عَلى فُقْدانِ الطّاعَةِ مَعَ عَدَمِ النُّهوضِ إلَيْها مِنْ عَلاماتِ الاغْتِرارِ.",
    english: {
      text: "Grief over missing an act of obedience, without rising to perform it, is among the signs of delusion (ightirār).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ightirar",
          rendering: "delusion",
        },
      ],
    },
  },
  {
    id: "hikmah-077",
    number: 77,
    pages: [20],
    arabic:
      "ما العارِفُ مَنْ إذا أَشارَ وَجَدَ الحَقَّ أَقرَبَ إلَيْهِ مِنْ إِشارَتِهِ. بَلِ العارِفُ مَنْ لا إِشارَةَ لَهُ، لِفَنائِهِ في وُجودِهِ وَانْطِوائِهِ في شُهودِهِ.",
    english: {
      text: "The knower of Allah (ʿārif) is not one who,\nwhen they make an allusion (ishāra),\nfinds the Real nearer to them than their allusion.\nRather, the knower is one who has no allusion,\nbecause of their extinction (fanāʾ) in His existence\nand their being enfolded in witnessing Him.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "ishāra: the Sufi language of hint and pointing, as opposed to plain statement (ʿibāra).",
      terms: [
        {
          slug: "arif",
          rendering: "knower of Allah",
        },
        {
          slug: "ishara",
          rendering: "allusion",
        },
        {
          slug: "fana",
          rendering: "extinction",
        },
        {
          slug: "shuhud",
          rendering: "witnessing",
        },
      ],
    },
  },
  {
    id: "hikmah-078",
    number: 78,
    pages: [21],
    arabic: "الرَّجاءُ ما قارَنَهُ عَمَلٌ، وإلّا فَهُوَ أُمْنِيَةٌ.",
    english: {
      text: "Hope (rajāʾ) is what is accompanied by action; otherwise it is mere wishing (umniyya).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "raja",
          rendering: "hope",
        },
        {
          slug: "umniyya",
          rendering: "mere wishing",
        },
      ],
    },
  },
  {
    id: "hikmah-079",
    number: 79,
    pages: [21],
    arabic: "مَطْلَبُ العارِفينَ مِنَ اللهِ تَعالى الصِّدْقُ في العُبودِيَّةِ وَالقِيامُ بِحُقوقِ الرُّبوبِيَّةِ.",
    english: {
      text: "What the knowers of Allah seek from Allah, exalted is He, is truthfulness in servanthood (ʿubūdiyya) and the fulfilment of the rights of Lordship (rubūbiyya).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "arifin",
          rendering: "the knowers of Allah",
        },
        {
          slug: "sidq",
          rendering: "truthfulness",
        },
        {
          slug: "ubudiyya",
          rendering: "servanthood",
        },
        {
          slug: "rububiyya",
          rendering: "Lordship",
        },
      ],
    },
  },
  {
    id: "hikmah-080",
    number: 80,
    pages: [21],
    arabic:
      "بَسَطَكَ كَيْ لا يُبْقِيَكَ مَعَ القَبْضِ، وَقَبَضَكَ كَيْ لا يَتْرُكَكَ مَعَ البَسْطِ، وَأَخرَجَكَ عَنْهُما كَيْ لا تَكونَ لِشَيْءٍ دونَهُ.",
    english: {
      text: "He expanded you (basṭ) lest He leave you in contraction (qabḍ), and contracted you lest He leave you in expansion; and He drew you out of both, that you might belong to nothing but Him.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "qabd",
          rendering: "contraction",
        },
        {
          slug: "bast",
          rendering: "expansion",
        },
      ],
    },
  },
  {
    id: "hikmah-081",
    number: 81,
    pages: [21],
    arabic: "العارِفونَ إِذا بُسِطوا أَخْوَفُ مِنْهُمْ إِذا قُبِضوا، وَلا يَقِفُ عَلى حُدودِ الأَدَبِ في البَسْطِ إلا قَليلٌ.",
    english: {
      text: "The knowers of Allah are more fearful when expanded than when contracted, and only a few keep within the bounds of courtesy (adab) in expansion.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "arifun",
          rendering: "the knowers of Allah",
        },
        {
          slug: "bast-qabd",
          rendering: "expansion / contraction",
        },
        {
          slug: "adab",
          rendering: "courtesy",
        },
      ],
    },
  },
  {
    id: "hikmah-082",
    number: 82,
    pages: [22],
    arabic: "البَسْطُ تأخُذُ النَّفْسُ مِنْهُ حَظَّها بِوجودِ الفَرَحِ، وَالقَبْضُ لا حَظَّ للنَّفْسِ فيهِ.",
    english: {
      text: "In expansion the ego (nafs) takes its share through joy, while in contraction the ego has no share.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "bast-qabd",
          rendering: "expansion / contraction",
        },
        {
          slug: "nafs",
          rendering: "the ego",
        },
        {
          slug: "hazz",
          rendering: "share",
        },
      ],
    },
  },
  {
    id: "hikmah-083",
    number: 83,
    pages: [22],
    arabic: "رُبَّما أَعْطاكَ فَمَنَعَكَ وَرُبَّما مَنَعَكَ فَأَعْطاكَ.",
    english: {
      text: "Sometimes He gives to you and thereby withholds from you, and sometimes He withholds from you and thereby gives to you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-084",
    number: 84,
    pages: [22],
    arabic: "مَتى فَتَحَ لَكَ بابَ الفَهْمِ في المَنْعِ عادَ المَنْعُ عَيْنَ العَطاءِ.",
    english: {
      text: "When He opens for you the door of understanding in His withholding, the withholding becomes the very gift.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ayn-al-ata",
          rendering: "the very gift",
        },
      ],
    },
  },
  {
    id: "hikmah-085",
    number: 85,
    pages: [22],
    arabic:
      "الأَكْوانُ ظاهِرُها غِرَّةٌ وَباطِنُها عِبْرَةٌ. فَالنَّفْسُ تَنْظُرُ إلى ظاهِرِ غِرَّتِها، وَالقَلْبُ يَنْظُرُ إلى باطِنِ عِبْرَتِها.",
    english: {
      text: "Created things are outwardly a deception and inwardly a lesson. The ego looks at their deceptive outside; the heart looks at the lesson within.",
      translator: "Dr Yusuf Chaudhary",
      notes: "The rhyme ghirra / ʿibra cannot be kept.",
      terms: [
        {
          slug: "akwan",
          rendering: "created things",
        },
        {
          slug: "ghirra-ibra",
          rendering: "deception / lesson",
        },
        {
          slug: "nafs",
          rendering: "the ego",
        },
      ],
    },
  },
  {
    id: "hikmah-086",
    number: 86,
    pages: [22],
    arabic: "إِنْ أَرَدْتَ أَنْ يَكونَ لَكَ عِزٌّ لا يَفْنى، فَلا تَسْتَعِزَّنَّ بِعِزٍّ يَفْنى.",
    english: {
      text: "If you wish to have an honour that does not perish, do not seek honour in an honour that perishes.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "izz",
          rendering: "honour",
        },
      ],
    },
  },
  {
    id: "hikmah-087",
    number: 87,
    pages: [22],
    arabic: "الطَّيُّ الحَقيقيُّ أَنْ تَطْويَ مَسافَةَ الدُّنْيا عَنكَ حَتى تَرى الآخِرَةَ أَقْرَبَ إِليْكَ مِنْكَ.",
    english: {
      text: "The true folding up of distance (ṭayy) is that the distance of this world is folded up for you, until you see the Hereafter nearer to you than you are to yourself.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "ṭayy al-arḍ is the saintly marvel of crossing great distances in a moment; the aphorism redefines it.",
      terms: [
        {
          slug: "tayy",
          rendering: "folding up of distance",
        },
        {
          slug: "dunya",
          rendering: "this world",
        },
      ],
    },
  },
  {
    id: "hikmah-088",
    number: 88,
    pages: [23],
    arabic: "العَطاءُ مِنَ الخَلْقِ حِرْمانٌ. والمَنْعُ مِنَ اللهِ إِحسانٌ.",
    english: {
      text: "Giving from creatures is deprivation, and withholding from Allah is benevolence (iḥsān).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ihsan",
          rendering: "benevolence",
        },
      ],
    },
  },
  {
    id: "hikmah-089",
    number: 89,
    pages: [23],
    arabic: "جَلَّ رَبُّنا أَنْ يُعامِلَهُ العَبْدُ نَقْداً فَيُجازِيَهُ نَسْيئَةً.",
    english: {
      text: "Our Lord is too exalted for the servant to deal with Him in cash and be repaid by Him on credit.",
      translator: "Dr Yusuf Chaudhary",
      notes: "Commercial metaphor: Allah rewards at once, not only later.",
      terms: [
        {
          slug: "naqdan-nasiatan",
          rendering: "in cash / on credit",
        },
      ],
    },
  },
  {
    id: "hikmah-090",
    number: 90,
    pages: [23],
    arabic: "كَفى مِنْ جَزائِهِ إيّاكَ عَلى الطّاعَةِ أَنْ رَضِيَكَ لَها أَهلاً.",
    english: {
      text: "It is reward enough for your obedience that He has approved you as worthy of it.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ta",
          rendering: "obedience",
        },
      ],
    },
  },
  {
    id: "hikmah-091",
    number: 91,
    pages: [23],
    arabic:
      "كَفى العامِلينَ جَزاءً ما هُوَ فَاتِحُهُ عَلى قُلوبِهم في طاعَتِهِ، وَما هُوَ مُوْرِدُهُ عَلَيْهِمْ مِنْ وُجودِ مُؤانَسَتِهِ.",
    english: {
      text: "It is reward enough for those who act that He opens their hearts in obedience to Him and brings upon them the presence of intimacy with Him (muʾānasa).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "muanasa",
          rendering: "intimacy with Him",
        },
      ],
    },
  },
  {
    id: "hikmah-092",
    number: 92,
    pages: [23],
    arabic: "مَنْ عَبَدَه لِشَيْءٍ يَرْجوهُ مِنْهُ أَوْ لِيَدْفَعَ بِطاعَتِهِ وُرودَ العُقوبَةِ عَنْهُ، فَما قامَ بِحَقِّ أَوْصافِهِ.",
    english: {
      text: "Whoever worships Him in hope of gaining something from Him, or to ward off punishment from themselves by their obedience, has not fulfilled what His attributes demand.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-093",
    number: 93,
    pages: [24],
    arabic:
      "مَتى أعْطاكَ أَشْهَدَكَ بِرَّهُ، وَمَتى مَنَعَكَ أَشْهَدَكَ قَهْرَهُ. فَهُوَ في كُلِّ ذلِكَ مُتَعَرِّفٌ إلَيْكَ وَمُقْبِلٌ بِوُجودِ لُطْفِهِ عَلَيْكَ.",
    english: {
      text: "When He gives, He lets you see His kindness (birr); when He withholds, He lets you see His overwhelming power (qahr). In all of it He is making Himself known to you and coming towards you with His gentle grace (luṭf).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "birr",
          rendering: "kindness",
        },
        {
          slug: "qahr",
          rendering: "overwhelming power",
        },
        {
          slug: "mutarrif",
          rendering: "making Himself known",
        },
        {
          slug: "lutf",
          rendering: "gentle grace",
        },
      ],
    },
  },
  {
    id: "hikmah-094",
    number: 94,
    pages: [24],
    arabic: "إنَّما يُؤلِمُكَ المَنْعُ لِعَدَمِ فَهْمِكَ عَنِ اللهِ فيهِ.",
    english: {
      text: "Withholding pains you only because you do not understand what Allah means by it.",
      translator: "Dr Yusuf Chaudhary",
      notes: "fahm ʿan Allāh: understanding from Allah, i.e. grasping His intent.",
      terms: [],
    },
  },
  {
    id: "hikmah-095",
    number: 95,
    pages: [24],
    arabic:
      "رُبَّما فَتَحَ لَكَ بابَ الطّاعَةِ وَما فَتَحَ لَكَ بابَ القَبولِ. وَرُبَّما قَضى عَلَيْكَ بِالذَّنْبِ فَكانَ سَبَباً في الوُصولِ.",
    english: {
      text: "Sometimes He opens for you the door of obedience yet leaves the door of acceptance closed; and sometimes He decrees a sin for you, and it becomes a means of arrival.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "qabul",
          rendering: "acceptance",
        },
        {
          slug: "wusul",
          rendering: "arrival",
        },
      ],
    },
  },
  {
    id: "hikmah-096",
    number: 96,
    pages: [24],
    arabic: "مَعْصِيَةٌ أَورَثَتْ ذُلاً وافْتِقاراً خَيرٌ مِنْ طاعَةٍ أوْرَثَتْ عِزّاً وَاسْتِكْباراً.",
    english: {
      text: "A sin that bequeaths abasement and neediness is better than an act of obedience that bequeaths self-glory and arrogance.",
      translator: "Dr Yusuf Chaudhary",
      notes: "ʿizz is 'honour' in 86 and 'self-glory' here, where it is blameworthy.",
      terms: [
        {
          slug: "dhull",
          rendering: "abasement",
        },
        {
          slug: "iftiqar",
          rendering: "neediness",
        },
        {
          slug: "izz",
          rendering: "self-glory",
        },
      ],
    },
  },
  {
    id: "hikmah-097",
    number: 97,
    pages: [24],
    arabic: "نِعْمَتانِ ما خَرَجَ مَوْجودٌ عَنْهُما، وَلا بُدَّ لِكُلِّ مُكَوَّنٍ مِنْهُما: نِعْمَةُ الإيجادِ، وَنِعْمَةُ الإِمْدادِ.",
    english: {
      text: "There are two blessings from which no existing thing is exempt, and which every created thing must have: the blessing of being brought into existence (ījād), and the blessing of continued support (imdād).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ijad",
          rendering: "bringing into existence",
        },
        {
          slug: "imdad",
          rendering: "support",
        },
      ],
    },
  },
  {
    id: "hikmah-098",
    number: 98,
    pages: [24],
    arabic: "أَنْعَمَ عَلَيْكَ أوَّلاً بالإيجادِ وَثانِياً بِتَوالي الإمْدادِ.",
    english: {
      text: "He blessed you first by bringing you into existence, and second by supporting you without interruption.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ijad",
          rendering: "bringing into existence",
        },
        {
          slug: "imdad",
          rendering: "support",
        },
      ],
    },
  },
  {
    id: "hikmah-099",
    number: 99,
    pages: [25],
    arabic:
      "فاقَتُكَ لكَ ذاتِيَّةٌ، وَوُرودُ الأسْبابِ مُذَكِّراتٌ لَكَ بِما يَخْفى عَلَيْكَ مِنْها، وَالفاقَةُ الذّاتِيَّةُ لا تَرْفَعُها العَوارِضُ.",
    english: {
      text: "Your neediness (fāqa) belongs to your very essence. The occasions that befall you are reminders of what is hidden from you of it, and essential neediness is not removed by passing accidents.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "asbāb here means the occasions (hardships, needs) that befall a person, not the means of livelihood as in 2.",
      terms: [
        {
          slug: "faqa",
          rendering: "neediness",
        },
        {
          slug: "asbab",
          rendering: "occasions",
        },
        {
          slug: "awarid",
          rendering: "passing accidents",
        },
      ],
    },
  },
  {
    id: "hikmah-100",
    number: 100,
    pages: [25],
    arabic: "خَيْرُ أوْقاتِكَ وَقْتٌ تَشْهَدُ فيهِ وُجودَ فاقَتِكَ. وَتُرَدُّ فيهِ إلى وُجودِ ذِلَّتِكَ.",
    english: {
      text: "The best of your moments is a moment in which you witness your neediness and are brought back to your lowliness.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "faqa",
          rendering: "neediness",
        },
        {
          slug: "dhilla",
          rendering: "lowliness",
        },
      ],
    },
  },
  {
    id: "hikmah-101",
    number: 101,
    pages: [25],
    arabic: "مَتى أَوْحَشَكَ مِنْ خَلْقِهِ فَاعْلَمْ أَنَّهُ يُريدُ أَنْ يَفْتَحَ لَكَ بابَ الأُنْسِ بهِ.",
    english: {
      text: "When He makes His creatures strange to you, know that He means to open to you the door to intimacy (uns) with Him.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "uns",
          rendering: "intimacy",
        },
      ],
    },
  },
  {
    id: "hikmah-102",
    number: 102,
    pages: [25],
    arabic: "مَتى أطْلَقَ لِسانَكَ بِالطَّلَبِ فَاعْلَمْ أنَّهُ يُريدُ أنْ يُعْطِيَكَ.",
    english: {
      text: "When He loosens your tongue in asking, know that He wishes to give to you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-103",
    number: 103,
    pages: [25],
    arabic: "العارِفُ لا يَزولُ اضْطِرارُهُ، وَلا يَكونُ مَعَ غَيْرِ اللهِ قَرارُهُ.",
    english: {
      text: "The knower of Allah (ʿārif) never ceases to be in urgent need (iḍṭirār), and finds rest with nothing other than Allah.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "arif",
          rendering: "knower of Allah",
        },
        {
          slug: "idtirar",
          rendering: "urgent need",
        },
      ],
    },
  },
  {
    id: "hikmah-104",
    number: 104,
    pages: [26],
    arabic:
      "أنارَ الظَّواهِرَ بِأنْوارِ آثارِهِ، وَأنارَ السّرائِرَ بِأنْوارِ أوْصافِهِ. لِأَجْلِ ذلِكَ أَفَلَتْ أنْوارُ الظَّواهِرِ، وَلَمْ تَأفلْ أنْوارُ القُلوبِ وَالسَّرائِرِ وَلِذلِكَ قِيلَ إنّ شَمْسَ النَّهارِ تَغْرُبُ بِاللَيلِ وَشَمْسُ القُلوبِ لَيْسَتْ تَغيبُ",
    english: {
      text: "He illumined outward things\nwith the lights of His traces (āthār),\nand illumined innermost beings (sarāʾir)\nwith the lights of His attributes.\nFor that reason the lights of outward things set,\nwhile the lights of hearts and innermost beings do not set.\nHence it has been said:\n'The day's sun sets at nightfall,\nbut the sun of hearts never goes down.'",
      translator: "Dr Yusuf Chaudhary",
      notes: "The closing quotation is a line of verse.",
      terms: [
        {
          slug: "athar",
          rendering: "traces",
        },
        {
          slug: "sarair",
          rendering: "innermost beings",
        },
      ],
    },
  },
  {
    id: "hikmah-105",
    number: 105,
    pages: [26],
    arabic:
      "ليُخَفِّفْ أَلمَ البَلاءِ عَلَيْكَ عِلْمُكَ بِأَنَّهُ سُبْحانَهُ هُوَ المُبْلي لَكَ. فَالَّذي واجَهَتْكَ مِنْهُ الأقْدارُ هُوَ الَّذي عَوَّدَكَ حُسْنَ الاخْتِيارِ.",
    english: {
      text: "Let the pain of affliction be lightened for you by your knowing that it is He, glorified is He, who is trying you. The One from whom the divine decrees come to meet you is the One who has habituated you to His good choosing.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "bala",
          rendering: "affliction",
        },
        {
          slug: "aqdar",
          rendering: "divine decree",
        },
        {
          slug: "husn-al-ikhtiyar",
          rendering: "good choosing",
        },
      ],
    },
  },
  {
    id: "hikmah-106",
    number: 106,
    pages: [26],
    arabic: "مَنْ ظَنَّ انْفِكاكَ لُطْفِهِ عَنْ قَدَرِهِ فَذلِكَ لِقُصورِ نَظَرِهِ.",
    english: {
      text: "Whoever supposes that His gentle grace (luṭf) can be separated from His decree (qadar) does so from shortness of sight.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "lutf",
          rendering: "gentle grace",
        },
        {
          slug: "qadar",
          rendering: "decree",
        },
      ],
    },
  },
  {
    id: "hikmah-107",
    number: 107,
    pages: [26],
    arabic: "لا يُخافُ عَلَيْكَ أنْ تَلتَبِسَ الطَّريقُ عَلَيْكَ، وَإنَّما يُخافُ عَلَيْكَ مِنْ غَلَبَةِ الهَوى عَلَيْكَ.",
    english: {
      text: "What is feared for you is not that the path will become unclear to you; what is feared for you is that caprice (hawā) will overpower you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "hawa",
          rendering: "caprice",
        },
      ],
    },
  },
  {
    id: "hikmah-108",
    number: 108,
    pages: [27],
    arabic: "سُبْحانَ مَنْ سَتَرَ سِرَّ الخُصوصِيَّةِ بِظُهورِ البَشَرِيَّةِ، وَظَهَرَ بِعَظَمَةِ الرُّبوبِيَّةِ في إظْهارِ العُبُودِيَّةِ.",
    english: {
      text: "Glory be to Him\nwho has concealed the secret of special election (khuṣūṣiyya)\nbeneath the outward show of human nature (basharīya),\nand who has appeared in the majesty of Lordship (rubūbiyya)\nthrough the display of servanthood (ʿubūdiyya).",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "Commentators apply this to the saints (and the prophets), whose election is hidden by their ordinary humanity. The second clause is dense: Allah's greatness shows itself in making His servants manifest their servanthood.",
      terms: [
        {
          slug: "khususiyya",
          rendering: "special election",
        },
        {
          slug: "bashariya",
          rendering: "human nature",
        },
        {
          slug: "rububiyya",
          rendering: "Lordship",
        },
        {
          slug: "ubudiyya",
          rendering: "servanthood",
        },
      ],
    },
  },
  {
    id: "hikmah-109",
    number: 109,
    pages: [27],
    arabic: "لا تُطالِبْ رَبَّكَ بِتَأَخُّرِ مَطْلَبِكَ وَلكِنْ طالِبْ نَفْسَكَ بِتَأَخُّرِ أَدَبِكَ.",
    english: {
      text: "Do not press your Lord over the delay of what you ask for; rather, press yourself over the delay of your courtesy (adab).",
      translator: "Dr Yusuf Chaudhary",
      notes: "Wordplay on ṭālaba / maṭlab ('press / request') is partly kept with 'press'.",
      terms: [
        {
          slug: "adab",
          rendering: "courtesy",
        },
      ],
    },
  },
  {
    id: "hikmah-110",
    number: 110,
    pages: [27],
    arabic: "مَتى جَعَلَكَ في الظَّاهِرِ مُمْتَثِلاً لِأَمْرِهِ، وَرَزَقَكَ في الباطِنِ الاسْتِسْلامَ لِقَهْرِهِ، فَقَدْ أَعْظَمَ المِنَّةَ عَلَيْكَ.",
    english: {
      text: "When He makes you outwardly compliant with His command and grants you inwardly surrender (istislām) to His overwhelming power, He has done you a great favour.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "istislam",
          rendering: "surrender",
        },
        {
          slug: "qahr",
          rendering: "overwhelming power",
        },
        {
          slug: "minna",
          rendering: "favour",
        },
      ],
    },
  },
  {
    id: "hikmah-111",
    number: 111,
    pages: [27],
    arabic: "لَيْسَ كُلُّ مَنْ ثَبَتَ تَخْصيصُهُ كَمُلَ تَخْليصُهُ.",
    english: {
      text: "Not everyone whose special election (takhṣīṣ) is established has completed their purification (takhlīṣ).",
      translator: "Dr Yusuf Chaudhary",
      notes: "Rhyme takhṣīṣ / takhlīṣ cannot be kept.",
      terms: [
        {
          slug: "takhsis",
          rendering: "special election",
        },
        {
          slug: "takhlis",
          rendering: "purification",
        },
      ],
    },
  },
  {
    id: "hikmah-112",
    number: 112,
    pages: [27, 28],
    arabic:
      "لا يَسْتَحْقِرُ الوِرْدَ إلا جَهولٌ. الوارِدُ يُوْجَدُ في الدّارِ الآخِرَةِ، وَالوِرْدُ يَنطَوي بانْطِواءِ هذِهِ الدّارِ. وأَوْلى ما يُعْتَنى بِهِ: ما لا يُخْلَفُ وُجودُهُ. الوِرْدُ هُوَ طالِبُهُ مِنْكَ، وَالوارِدُ أنْتَ تَطْلُبُهُ مِنْهُ. وَأيْنَ ما هُوَ طالِبُهُ مِنْكَ مِمّا هُوَ مَطْلَبُكَ مِنْهُ.",
    english: {
      text: "Only an ignorant person belittles the litany (wird).\nThe inward arrival (wārid)\nwill be found in the abode of the Hereafter,\nbut the litany is rolled up when this abode is rolled up;\nand what most deserves attention\nis that which, once gone, cannot be made up.\nThe litany is what He asks of you;\nthe inward arrival is what you ask of Him.\nHow can what He asks of you\ncompare with what you ask of Him!",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "mā lā yukhlafu wujūduhu read as 'that whose existence cannot be replaced', i.e. a litany missed in this world cannot be performed in the next.",
      terms: [
        {
          slug: "wird",
          rendering: "litany",
        },
        {
          slug: "warid",
          rendering: "inward arrival",
        },
      ],
    },
  },
  {
    id: "hikmah-113",
    number: 113,
    pages: [28],
    arabic: "وُرودُ الإمْدادِ بِحَسَبِ الاسْتِعْدادِ. وَشُروقُ الأنْوارِ عَلى حَسَبِ صَفاءِ الأسْرارِ.",
    english: {
      text: "Support comes according to preparedness, and lights dawn according to the purity of innermost secrets.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "imdad",
          rendering: "support",
        },
        {
          slug: "istidad",
          rendering: "preparedness",
        },
        {
          slug: "asrar",
          rendering: "innermost secrets",
        },
      ],
    },
  },
  {
    id: "hikmah-114",
    number: 114,
    pages: [28],
    arabic: "الغافِلُ إذا أَصْبَحَ يَنْظُرُ ماذا يَفْعَلُ، وَالعاقِلُ يَنْظُرُ ماذا يَفْعَلُ اللهُ بِهِ.",
    english: {
      text: "The heedless person, when morning comes, considers what they will do; the person of intellect considers what Allah will do with them.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ghafil",
          rendering: "heedless",
        },
        {
          slug: "aqil",
          rendering: "person of intellect",
        },
      ],
    },
  },
  {
    id: "hikmah-115",
    number: 115,
    pages: [28],
    arabic:
      "إنَّما يَسْتَوْحَشُ العُبّادُ وَالزُّهّادُ مِنْ كُلِّ شَيْءٍ لِغَيْبَتِهِمْ عَنِ اللهِ في كُلِّ شَيْءٍ. فَلَوْ شَهِدوهُ في كُلِّ شَيْءٍ لَمْ يَسْتَوْحِشوا مِنْ شَيْءٍ.",
    english: {
      text: "Worshippers and renunciants feel estranged from everything only because they are absent from Allah in everything. Had they witnessed Him in everything, nothing would estrange them.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ubbad",
          rendering: "worshippers",
        },
        {
          slug: "zuhhad",
          rendering: "renunciants",
        },
        {
          slug: "ghayba",
          rendering: "absence",
        },
      ],
    },
  },
  {
    id: "hikmah-116",
    number: 116,
    pages: [28],
    arabic: "أَمَرَكَ في هذِهِ الدّارِ بِالنَّظَرِ في مُكَوَّناتِهِ، وَسَيَكْشِف لَكَ في تِلكَ الدّارِ عَنْ كَمالِ ذاتِهِ.",
    english: {
      text: "In this abode He has commanded you to look upon His created things; in that abode He will lift the veil for you from the perfection of His Essence.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "mukawwanat",
          rendering: "created things",
        },
        {
          slug: "dhat",
          rendering: "Essence",
        },
      ],
    },
  },
  {
    id: "hikmah-117",
    number: 117,
    pages: [29],
    arabic: "عَلِمَ مِنْكَ أنَّكَ لا تَصْبِرُ عَنْهُ فأَشهَدَكَ ما بَرَزَ مِنْهُ.",
    english: {
      text: "He knew that you could not bear to be without Him, so He let you witness what has come forth from Him.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-118",
    number: 118,
    pages: [29],
    arabic:
      "لمّا عَلِمَ الحَقُّ مِنْكَ وُجودَ المَلَلِ، لَوَّنَ لَكَ الطّاعاتِ. وًعَلِمَ ما فيكَ مِنْ وُجودِ الشَّرَهِ فَحَجَرَها عَلَيْكَ في بَعْضِ الأوْقاتِ، لِيَكونَ هَمُّكَ إقامَةَ الصَّلاةِ لا وُجودَ الصَّلاةِ، فَما كُلُّ مُصَلٍّ مُقيمٌ.",
    english: {
      text: "When the Real knew that you were prone to weariness,\nHe gave you acts of obedience in many forms;\nand knowing the greed in you,\nHe barred them to you at certain times,\nso that your concern would be\nto establish the prayer (iqāmat al-ṣalāt),\nnot merely to have prayed.\nFor not everyone who prays establishes the prayer.",
      translator: "Dr Yusuf Chaudhary",
      notes: "The barred times are those in which voluntary prayer is disliked.",
      terms: [
        {
          slug: "haqq",
          rendering: "the Real",
        },
        {
          slug: "tat",
          rendering: "acts of obedience",
        },
        {
          slug: "iqamat-al-salat",
          rendering: "establishing the prayer",
        },
      ],
    },
  },
  {
    id: "hikmah-119",
    number: 119,
    pages: [29],
    arabic: "الصَّلاةُ طُهْرَةٌ لِلْقُلوبِ مِنْ أَدْناسِ الذُّنوبِ، واسْتِفْتاحٌ لِبابِ الغُيوبِ.",
    english: {
      text: "The prayer is a purification of hearts from the filth of sins, and an opening of the door to the unseen.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "salat",
          rendering: "the prayer",
        },
        {
          slug: "ghuyub",
          rendering: "the unseen",
        },
      ],
    },
  },
  {
    id: "hikmah-120",
    number: 120,
    pages: [29],
    arabic:
      "الصَّلاةُ مَحَلُّ المُناجاةِ ومَعْدِنُ المُصافاةِ؛ تتَّسعُ فيها مَيادينُ الأسْرارِ، وَتُشْرِقُ فيها شَوارِقُ الأنْوارِ. عَلِمَ وُجودَ الضَّعْفِ مِنْكَ فَقَلَّلَ أعْدادَها. وَعَلِمَ احْتِياجَكَ إلى فَضْلِهِ فكَثَّرَ أَمدادها.",
    english: {
      text: "The prayer is where intimate converse (munājāt) takes place\nand the mine of pure exchange (muṣāfāt).\nIn it the fields of innermost secrets open wide\nand the rising lights shine forth.\nHe knew your weakness,\nso He made the prayers few in number;\nand He knew your need for His bounty,\nso He made their blessings many.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "muṣāfāt: mutual sincerity and purity of love between servant and Lord. amdād rendered 'blessings' (lit. supplies, reinforcements).",
      terms: [
        {
          slug: "munajat",
          rendering: "intimate converse",
        },
        {
          slug: "musafat",
          rendering: "pure exchange",
        },
        {
          slug: "asrar",
          rendering: "innermost secrets",
        },
        {
          slug: "amdad",
          rendering: "blessings",
        },
      ],
    },
  },
  {
    id: "hikmah-121",
    number: 121,
    pages: [30],
    arabic: "مَتى طَلَبْتَ عِوَضاً عَلى عَمَلٍ، طولِبْتَ بِوجودِ الصِّدْقِ فيهِ. وَيَكْفي المُريبَ وِجْدانُ السَّلامَةِ.",
    english: {
      text: "If you seek recompense (ʿiwaḍ) for any deed, you will be asked to show the truthfulness in it. For one who doubts their own sincerity, it is enough to come away safe.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "murīb is ambiguous: 'one in doubt' or 'one who is suspect'. Read as one unsure of their sincerity, who should be content to escape blame.",
      terms: [
        {
          slug: "iwad",
          rendering: "recompense",
        },
        {
          slug: "sidq",
          rendering: "truthfulness",
        },
        {
          slug: "murib",
          rendering: "one who doubts their own sincerity",
        },
      ],
    },
  },
  {
    id: "hikmah-122",
    number: 122,
    pages: [30],
    arabic: "لا تَطْلُبْ عِوَضاً عَلى عَمَلٍ لَسْتَ لَهُ فاعِلاً. يَكْفي مِنَ الجَزاءِ لَكَ عَلى العَمَلِ أنْ كانَ لَهُ قابِلاً.",
    english: {
      text: "Seek no recompense (ʿiwaḍ) for a deed you did not do. It is reward enough for your deed that He accepted it.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "iwad",
          rendering: "recompense",
        },
      ],
    },
  },
  {
    id: "hikmah-123",
    number: 123,
    pages: [30],
    arabic: "إذا أرادَ أن يُظْهِرَ فَضْلَهُ عَلَيْكَ خَلَقَ وَنَسَبَ إلَيْكَ.",
    english: {
      text: "When He wishes to show His bounty to you, He creates and then attributes it to you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "fadl",
          rendering: "bounty",
        },
      ],
    },
  },
  {
    id: "hikmah-124",
    number: 124,
    pages: [30],
    arabic: "لا نِهايَةَ لِمَذامِّكَ إنْ أَرْجَعَكَ إلَيْكَ، وَلا تَفْرُغُ مَدائِحُكَ إنْ أَظْهَرَ جُودَه عَلَيْكَ.",
    english: {
      text: "Your faults would be endless were He to leave you to yourself, and your merits inexhaustible were He to show His generosity upon you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "madhamm-madaih",
          rendering: "faults / merits",
        },
        {
          slug: "jud",
          rendering: "generosity",
        },
      ],
    },
  },
  {
    id: "hikmah-125",
    number: 125,
    pages: [30],
    arabic: "كُنْ بِأوْصافِ رُبوبِيَّتِهِ مُتَعَلِّقاً وَبِأوْصافِ عُبودِيَّتِكَ مُتَحَقِّقاً.",
    english: {
      text: "Hold fast to His attributes of Lordship (rubūbiyya), and be fully realised in your attributes of servanthood (ʿubūdiyya).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "rububiyya",
          rendering: "Lordship",
        },
        {
          slug: "ubudiyya",
          rendering: "servanthood",
        },
      ],
    },
  },
  {
    id: "hikmah-126",
    number: 126,
    pages: [30],
    arabic: "مَنَعَكَ أنْ تَدَّعِيَ ما لَيْسَ لَكَ مِمّا لِلْمَخْلوقينَ، أَفَيُبيحُ لَكَ أنْ تَدَّعِيَ وَصْفَهُ، وَهُوَ رَبُّ العالمينَ.",
    english: {
      text: "He has forbidden you to claim what is not yours among the things that belong to creatures; would He then allow you to claim His attribute, when He is the Lord of the worlds?",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-127",
    number: 127,
    pages: [31],
    arabic: "كَيْفَ تُخْرَقُ لَكَ العَوائِدُ وَأنْتَ لَمْ تَخْرِقْ مِنْ نَفْسِكَ العَوائِدَ.",
    english: {
      text: "How can the customary order be broken for you when you have not broken the customs of your own self?",
      translator: "Dr Yusuf Chaudhary",
      notes: "kharq al-ʿawāʾid is the standard term for saintly marvels.",
      terms: [
        {
          slug: "kharq-al-awaid",
          rendering: "breaking the customary order",
        },
      ],
    },
  },
  {
    id: "hikmah-128",
    number: 128,
    pages: [31],
    arabic: "ما الشَّأْنُ وُجودُ الطَّلَبِ، إنَّما الشَّأْنُ أنْ تُرْزَقَ حُسْنَ الأَدَبِ.",
    english: {
      text: "What matters is not that there be asking; what matters is that you be granted good courtesy (adab).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "adab",
          rendering: "courtesy",
        },
      ],
    },
  },
  {
    id: "hikmah-129",
    number: 129,
    pages: [31],
    arabic: "ما طَلَبَ لكَ شَيْءٌ مِثْلُ الاضْطِرارِ، وَلا أَسْرَعَ بِالمَواهِبِ إلَيْكَ مِثْلُ الذِّلَّةِ والافْتِقارِ.",
    english: {
      text: "Nothing asks on your behalf like urgent need (iḍṭirār), and nothing brings gifts to you faster than lowliness and neediness.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "idtirar",
          rendering: "urgent need",
        },
        {
          slug: "dhilla",
          rendering: "lowliness",
        },
        {
          slug: "iftiqar",
          rendering: "neediness",
        },
        {
          slug: "mawahib",
          rendering: "gifts",
        },
      ],
    },
  },
  {
    id: "hikmah-130",
    number: 130,
    pages: [31],
    arabic:
      "لَوْ أَنَّكَ لا تَصِلُ إليهِ إلّا بَعْدَ فَنَاءِ مَسَاويكَ وَمَحْوِ دَعاويكَ لَمْ تَصِلْ إلَيْهِ أَبَداً. وَلكِنْ إذا أرادَ أَنْ يُوصِلَكَ إلَيْهِ سَتَرَ وَصْفَكَ بِوَصْفِهِ، وَغَطّى نَعْتَكَ بِنَعْتِهِ، فَوَصَلَكَ إلَيْهِ بِما مِنْهُ إلَيْكَ لا بِما مِنْكَ إلَيْهِ.",
    english: {
      text: "Were your reaching Him conditional\non your wrongs being extinguished\nand your pretensions erased,\nyou would never reach Him.\nBut when He wills to bring you to Him,\nHe conceals your attribute beneath His own\nand your quality beneath His own,\nand brings you to Him by what comes to you from Him,\nnot by what goes to Him from you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "dawa",
          rendering: "pretensions",
        },
        {
          slug: "wasf-nat",
          rendering: "attribute / quality",
        },
      ],
    },
  },
  {
    id: "hikmah-131",
    number: 131,
    pages: [32],
    arabic: "لولا جَميلُ سَترِهِ لَمْ يَكُنْ عَمَلٌ أهْلاً لِلْقَبولِ.",
    english: {
      text: "But for the beauty of His veiling (satr), not one deed would deserve acceptance.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "satr",
          rendering: "veiling",
        },
        {
          slug: "qabul",
          rendering: "acceptance",
        },
      ],
    },
  },
  {
    id: "hikmah-132",
    number: 132,
    pages: [32],
    arabic: "أنْتَ إلى حِلْمِهِ إذا أَطَعْتَهُ أَحْوَجُ مِنْكَ إلى حِلْمِهِ إذا عَصَيْتَهُ.",
    english: {
      text: "When you obey Him, you need His forbearance (ḥilm) more than when you disobey Him.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "hilm",
          rendering: "forbearance",
        },
      ],
    },
  },
  {
    id: "hikmah-133",
    number: 133,
    pages: [32],
    arabic:
      "السَّتْرُ عَلى قِسْمَيْنِ: سَّترٌ عَنِ المَعْصِيَةِ، وَسَتْرٌ فيها. فَالعامَّةُ يَطْلُبونَ مِنَ اللهِ السَّتْرَ فيها خَشْيَةَ سُقوطِ مَرْتَبَتِهِمْ عِنْدَ الخَلْقِ، وَالخاصَّةُ يَطْلُبونَ مِنَ اللهِ السَّتْرَ عَنْها خَشْيَةَ سُقوطِهِمْ مِنْ نَظَرِ المَلِكِ الحَقِّ.",
    english: {
      text: "Veiling (satr) is of two kinds:\nbeing veiled from disobedience, and being veiled in it.\nThe common folk ask Allah to veil them in it,\nfearing the loss of their standing with creatures;\nthe elect ask Allah to veil them from it,\nfearing to fall from the regard of the True King.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "satr",
          rendering: "veiling",
        },
        {
          slug: "amma-al-khassa",
          rendering: "the common folk / the elect",
        },
      ],
    },
  },
  {
    id: "hikmah-134",
    number: 134,
    pages: [32],
    arabic: "مَنْ أَكْرَمَكَ إنَّما أَكْرَمَ فِيْكَ جَميلَ سَتْرِهِ. فَالحَمْدُ لِمَنْ سَتَرَكَ، لَيْسَ الحَمْدُ لِمَنْ أَكْرَمَكَ وَشَكَرَكَ.",
    english: {
      text: "Anyone who honours you is honouring only His beautiful veiling of you. So give praise to the One who veiled you, and not to whoever honoured and thanked you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "satr",
          rendering: "veiling",
        },
      ],
    },
  },
  {
    id: "hikmah-135",
    number: 135,
    pages: [33],
    arabic:
      "ما صَحِبَكَ إلا مَنْ صَحِبَكَ وَهُوَ بِعَيْبِكَ عَليمٌ، وَلَيْسَ ذلِكَ إلَّا مَوْلاكَ الكَريم. خَيْرُ مَنْ تَصْحَبُ مَنْ يَطْلُبُكَ لَكَ لا لِشَيْءٍ يَعودُ مِنْكَ إليهِ.",
    english: {
      text: "No one has truly kept you company\nexcept one who keeps you company knowing your faults,\nand that is none but your Generous Master.\nThe best companion is one who seeks you for your own sake,\nnot for anything that comes back to them from you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "mawlaka-al-karim",
          rendering: "your Generous Master",
        },
      ],
    },
  },
  {
    id: "hikmah-136",
    number: 136,
    pages: [33],
    arabic:
      "لَوْ أَشْرَقَ لَكَ نورُ اليَقينِ لَرَأَيتَ الآخِرَةَ أَقْرَبَ إلَيْكَ مِنْ أنْ تَرْحَلَ إلَيْها، وَلَرَأَيْتَ مَحاسِنَ الدُّنْيا قَدْ ظَهَرَتْ كِسْفَةُ الفَناءِ عَلَيْها.",
    english: {
      text: "Were the light of certainty (yaqīn) to dawn upon you, you would see the Hereafter nearer to you than your journey to it, and you would see the beauties of this world already overcast by the eclipse of extinction.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "yaqin",
          rendering: "certainty",
        },
        {
          slug: "kisfat-al-fana",
          rendering: "the eclipse of extinction",
        },
      ],
    },
  },
  {
    id: "hikmah-137",
    number: 137,
    pages: [33],
    arabic: "ما حَجَبَكَ عَنْ اللهِ وُجودُ مَوجودٍ مَعَهُ، إذْ لا شَيْءَ مَعَهُ، وَلَكِنْ حَجَبَكَ عَنْهُ تَوَهُّمُ مَوجودٍ مَعَهُ.",
    english: {
      text: "What veils you from Allah is not that something exists alongside Him, for nothing exists alongside Him; you are veiled from Him by the illusion that something exists alongside Him.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "tawahhum",
          rendering: "illusion",
        },
      ],
    },
  },
  {
    id: "hikmah-138",
    number: 138,
    pages: [33],
    arabic: "لَوْلا ظُهورُهُ في المُكَوَّناتِ ما وَقَعَ عَلَيْها وُجودُ إبصارٍ. وَلَوْ ظَهَرَتْ صِفاتُهُ اضْمَحَلَّتْ مُكَوَّناتُهُ.",
    english: {
      text: "Were it not for His manifestation in created things, no sight would fall upon them. And were His attributes to become manifest, His created things would vanish.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "mukawwanat",
          rendering: "created things",
        },
      ],
    },
  },
  {
    id: "hikmah-139",
    number: 139,
    pages: [33],
    arabic: "أظْهَرَ كُلَّ شَيْءٍ لِأَنَّهُ الباطِنُ، وَطوى وُجودَ كُلِّ شَيْءٍ لِأَنَّهُ الظّاهِرُ.",
    english: {
      text: "He made all things manifest because He is the Hidden (al-Bāṭin), and He folded away the existence of all things because He is the Manifest (al-Ẓāhir).",
      translator: "Dr Yusuf Chaudhary",
      notes: "Divine names from Qurʾān 57:3.",
      terms: [
        {
          slug: "batin",
          rendering: "the Hidden",
        },
        {
          slug: "zahir",
          rendering: "the Manifest",
        },
      ],
    },
  },
  {
    id: "hikmah-140",
    number: 140,
    pages: [34],
    arabic:
      "أباحَ لَكَ أنْ تَنْظُرَ ما في المُكَوَّناتِ، وَما أذِنَ لَكَ أنْ تَقِفَ مَعَ ذَواتِ المُكَوَّناتِ؛ قال انْظُرُوا مَاذَا فِي السَّمَاوَاتِ وَلَمْ يَقُلْ انظروا السَّمواتِ والأَرْض. قال انْظُروا ماذا فيها، فَتَحَ لَكَ بابَ الإفْهامِ. وَلَمْ يَقُلْ انظُروا السَّمواتِ لِئَلّا يَدُلَّكَ عَلى وُجودِ الأجرامِ.",
    english: {
      text: "He permitted you to look at what is in created things,\nbut He did not give you leave\nto stop at the created things themselves.\nHe said, 'Look at what is in the heavens' (Qurʾān 10:101);\nHe did not say, 'Look at the heavens and the earth.'\nBy saying 'Look at what is in them',\nHe opened for you the door of understanding;\nand He did not say 'Look at the heavens',\nlest He direct you merely to the existence of bodies.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "mukawwanat",
          rendering: "created things",
        },
        {
          slug: "ajram",
          rendering: "bodies",
        },
      ],
    },
  },
  {
    id: "hikmah-141",
    number: 141,
    pages: [34],
    arabic: "الأكوانُ ثابِتَةٌ بإثباتِهِ وَمَمْحُوَّةٌ بأحَديَّةِ ذاتِهِ.",
    english: {
      text: "Created things are established by His establishing them, and effaced by the Oneness (aḥadiyya) of His Essence.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "akwan",
          rendering: "created things",
        },
        {
          slug: "ahadiyya",
          rendering: "Oneness",
        },
        {
          slug: "dhat",
          rendering: "Essence",
        },
      ],
    },
  },
  {
    id: "hikmah-142",
    number: 142,
    pages: [34],
    arabic: "النّاسُ يَمْدَحونَكَ لِما يَظُنُّونَهُ فيكَ، فَكُنْ أنْتَ ذاماً لنَفسِكَ لِما تَعْلَمُهُ مِنها.",
    english: {
      text: "You are praised by people for what they imagine you to be; so censure yourself for what you know yourself to be.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-143",
    number: 143,
    pages: [34],
    arabic: "المؤمِنُ إذا مُدِحَ اسْتَحْيا مِنَ اللهِ تَعالى أنْ يُثْنى عَلَيْهِ بِوَصْفٍ لا يَشْهَدُهُ مِنْ نَفْسِهِ.",
    english: {
      text: "The believer, when praised, feels shame before Allah, exalted is He, at being lauded for a quality they cannot find in themselves.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-144",
    number: 144,
    pages: [35],
    arabic: "أجْهَلُ النّاسِ مَنْ تَرَكَ يَقينَ ما عِنْدَهُ لِظَنِّ ما عِنْدَ النّاسِ.",
    english: {
      text: "The most ignorant of people is one who abandons the certainty they have for the opinion that people hold.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "Commentators: the certainty one has of one's own faults, set aside for people's good opinion of oneself.",
      terms: [
        {
          slug: "yaqin-zann",
          rendering: "certainty / opinion",
        },
      ],
    },
  },
  {
    id: "hikmah-145",
    number: 145,
    pages: [35],
    arabic: "إذا أطْلَقَ الثَناءَ عَلَيْكَ وَلَسْتَ بأَهْلٍ، فَأثْنِ عَلَيْهِ بِما هُوَ لَهُ أهْلٌ.",
    english: {
      text: "When He looses tongues in your praise though you do not merit it, praise Him with the praise He does merit.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "thana",
          rendering: "praise",
        },
      ],
    },
  },
  {
    id: "hikmah-146",
    number: 146,
    pages: [35],
    arabic:
      "الزُّهّادُ إذا مُدِحوا انقَبَضوا لِشُهودِهِمُ الثَّناءَ مِنَ الخَلْقِ. وَالعارِفونَ إذا مُدِحوا انْبَسَطوا لِشُهودِهِمْ ذلِكَ مِنَ المَلِكِ الحَقِّ.",
    english: {
      text: "When renunciants are praised, they contract, because they see the praise as coming from creatures; when the knowers of Allah are praised, they expand, because they see it as from the True King.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "zuhhad",
          rendering: "renunciants",
        },
        {
          slug: "arifun",
          rendering: "the knowers of Allah",
        },
        {
          slug: "inqabadu-inbasatu",
          rendering: "contract / expand",
        },
      ],
    },
  },
  {
    id: "hikmah-147",
    number: 147,
    pages: [35],
    arabic:
      "مَتى كُنْتَ إذا أُعْطيتَ بَسَطَكَ العَطاءُ، وإذا مُنِعْتَ قَبَضَكَ المَنْعُ، فاسْتَدِلَّ بِذلِكَ عَلى ثُبوتِ طُفوليَّتِكَ وَعَدَمِ صِدْقِكَ في عُبوديَّتِكَ.",
    english: {
      text: "If, when you are given, the giving expands you, and when you are denied, the denial contracts you, then that is proof of your lingering childishness and your lack of truthfulness in servanthood (ʿubūdiyya).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "tufuliyya",
          rendering: "childishness",
        },
        {
          slug: "sidq",
          rendering: "truthfulness",
        },
        {
          slug: "ubudiyya",
          rendering: "servanthood",
        },
      ],
    },
  },
  {
    id: "hikmah-148",
    number: 148,
    pages: [35],
    arabic:
      "إذا وَقَعَ مِنْكَ ذَنْبٌ فَلا يَكُنْ سَبَباً لِيأسِكَ مِنْ حُصولِ الاسْتِقامَةِ مَعَ رَبِّكَ، فَقَدْ يَكونُ ذلِكَ آخِرَ ذَنْبٍ قُدِّرَ عَلَيْكَ.",
    english: {
      text: "Should you fall into a sin, let it not make you lose hope of uprightness (istiqāma) with your Lord; it may be the last sin decreed for you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "istiqama",
          rendering: "uprightness",
        },
      ],
    },
  },
  {
    id: "hikmah-149",
    number: 149,
    pages: [36],
    arabic:
      "إذا أَرَدْتَ أنْ يَفْتَحَ لَكَ بابَ الرَّجاءِ فاشْهَدْ ما مِنْهُ إلَيْكَ. وَإذا أَرَدْتَ أنْ يَفْتَحَ لَكَ بابَ الخَوفِ فاشْهَدْ ما مِنْكَ إلَيْهِ.",
    english: {
      text: "If you wish Him to open for you the door of hope, witness what comes to you from Him. If you wish Him to open for you the door of fear, witness what goes to Him from you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "raja",
          rendering: "hope",
        },
        {
          slug: "khawf",
          rendering: "fear",
        },
      ],
    },
  },
  {
    id: "hikmah-150",
    number: 150,
    pages: [36],
    arabic: "رُبَّما أفادَكَ فِي لَيْلِ القَبْضِ ما لَمْ تَسْتَفِدْهُ فِي إشْراقِ نَهارِ البَسْطِ ﴿لا تَدْرُونَ أَيُّهُمْ أَقْرَبُ لَكُمْ نَفْعاً﴾",
    english: {
      text: "In the night of contraction (qabḍ) He may give you a benefit you did not gain in the bright day of expansion (basṭ). 'You do not know which of them is nearer to you in benefit' (Qurʾān 4:11).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "qabd-bast",
          rendering: "contraction / expansion",
        },
      ],
    },
  },
  {
    id: "hikmah-151",
    number: 151,
    pages: [36],
    arabic: "مَطالِعُ الأَنْوارِ: القُلوبُ وَالأسْرارُ.",
    english: {
      text: "The rising-places of lights are hearts and innermost secrets.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "matali",
          rendering: "rising-places",
        },
        {
          slug: "asrar",
          rendering: "innermost secrets",
        },
      ],
    },
  },
  {
    id: "hikmah-152",
    number: 152,
    pages: [36],
    arabic: "نُورٌ مُسْتَوْدَعٌ في القُلوبَ، مَدَدُهُ مِنَ النّورِ الوارِدِ مِنْ خَزائِنِ الغُيوبِ.",
    english: {
      text: "A light is deposited in hearts, supplied by the light that comes from the treasuries of the unseen.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ghuyub",
          rendering: "the unseen",
        },
      ],
    },
  },
  {
    id: "hikmah-153",
    number: 153,
    pages: [36],
    arabic: "نُورٌ يَكْشِفُ لَكَ بِهِ عَنْ آثارِهِ، وَنُورٌ يَكْشِفُ لَكَ بِهِ عَنْ أوْصافِهِ.",
    english: {
      text: "By one light He unveils His traces (āthār) to you, and by another He unveils His attributes.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "athar",
          rendering: "traces",
        },
      ],
    },
  },
  {
    id: "hikmah-154",
    number: 154,
    pages: [36],
    arabic: "رُبَّما وَقَفَتِ القُلوبُ مَعَ الأنْوارِ، كَما حُجِبَتِ النُّفوسُ بِكَثائِفِ الأَغْيارِ.",
    english: {
      text: "Hearts may stop short at the lights, just as egos (nufūs) are veiled by the dense forms of things other than Him (aghyār).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "nufus",
          rendering: "egos",
        },
        {
          slug: "kathaif",
          rendering: "dense forms",
        },
        {
          slug: "aghyar",
          rendering: "things other than Him",
        },
      ],
    },
  },
  {
    id: "hikmah-155",
    number: 155,
    pages: [36, 37],
    arabic:
      "سَتَرَ أنْوارَ السَّرائِرِ بِكثائِفِ الظَّواهِرِ إجْلالاً لَها أنْ تُبْتَذَلَ بِوجودِ الإظْهارِ، وَأنْ يُنادى عَلَيْها بِلسانِ الاشْتِهارِ.",
    english: {
      text: "He has covered the lights of innermost beings (sarāʾir) with the dense forms of outward things, honouring them too highly to let them be cheapened by display or proclaimed by the voice of renown.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "sarair",
          rendering: "innermost beings",
        },
        {
          slug: "kathaif",
          rendering: "dense forms",
        },
      ],
    },
  },
  {
    id: "hikmah-156",
    number: 156,
    pages: [37],
    arabic:
      "سُبْحانَ مَنْ لم يَجْعَلِ الدَليلَ عَلى أوْلِيائِهِ إلّا مِنْ حَيْثُ الدَّليلُ عَلَيْهِ. وَلَمْ يُوْصِلْ إلَيْهِمْ إلّا مَنْ أرادَ أنْ يُوصِلَهُ إلَيْهِ.",
    english: {
      text: "Glory be to Him who has made the sign pointing to His saints (awliyāʾ) none other than the sign pointing to Himself, and who brings to them only those He wishes to bring to Himself.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "awliya",
          rendering: "saints",
        },
        {
          slug: "dalil",
          rendering: "sign",
        },
      ],
    },
  },
  {
    id: "hikmah-157",
    number: 157,
    pages: [37],
    arabic: "رُبَّما أطْلَعَكَ عَلى غَيْبِ مَلَكوتِهِ، وَحَجَبَ عَنْكَ الاسْتِشْرافَ عَلى أسْرارِ العِبادِ.",
    english: {
      text: "Sometimes He lets you look into His unseen dominion (malakūt), yet veils you from looking into the secrets of His servants.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "malakut",
          rendering: "unseen dominion",
        },
      ],
    },
  },
  {
    id: "hikmah-158",
    number: 158,
    pages: [37],
    arabic:
      "مَنْ اطَّلَعَ عَلى أسْرارِ العِبادِ وَلَمْ يَتَخَلَّقْ بالرَّحْمَةِ الإلهِيَّةِ كانَ اطِّلاعُهُ فِتْنَةً عَلَيْهِ وَسَبَباً لِجَرِّ الوَبال إليهِ.",
    english: {
      text: "Whoever looks into the secrets of servants without taking on the character of divine mercy finds that their insight becomes a trial (fitna) to them and draws ruin upon them.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "takhalluq",
          rendering: "taking on the character",
        },
        {
          slug: "fitna",
          rendering: "trial",
        },
      ],
    },
  },
  {
    id: "hikmah-159",
    number: 159,
    pages: [37],
    arabic: "حَظُّ النَّفْسِ في المَعْصِيَةِ ظاهِرٌ جَليٌّ، وَحَظُّها في الطّاعَةِ باطِنٌ خَفيٌ، وَمُداواةُ ما يَخْفى صَعْبٌ عِلاجُهُ.",
    english: {
      text: "The ego's (nafs) share in disobedience is outward and plain; its share in obedience is inward and hidden; and what is hidden is hard to cure.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "hazz-al-nafs",
          rendering: "the ego's share",
        },
      ],
    },
  },
  {
    id: "hikmah-160",
    number: 160,
    pages: [38],
    arabic: "رُبَّما دَخَلَ الرِّياءُ عَلَيْكَ مِنْ حَيْثُ لا يَنْظُرُ الخَلْقُ إلَيْكَ.",
    english: {
      text: "Ostentation (riyāʾ) may creep in upon you where no creature is looking at you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "riya",
          rendering: "ostentation",
        },
      ],
    },
  },
  {
    id: "hikmah-161",
    number: 161,
    pages: [38],
    arabic: "اسْتِشْرافُكَ أنْ يَعْلَمَ الخَلْقُ بِخُصوصِيَّتِكَ دَليلٌ عَلى عَدَمِ صِدْقِكَ في عُبودِيَّتكَ.",
    english: {
      text: "Your longing for people to know of your special election (khuṣūṣiyya) is proof that you are not truthful in your servanthood (ʿubūdiyya).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "khususiyya",
          rendering: "special election",
        },
        {
          slug: "ubudiyya",
          rendering: "servanthood",
        },
      ],
    },
  },
  {
    id: "hikmah-162",
    number: 162,
    pages: [38],
    arabic: "غَيِّبْ نَظَرَ الخَلْقِ إلَيْكَ بِنَظَرِ اللهِ إلَيْكَ، وَغِبْ عَنْ إقْبالِهِمْ عَلَيْكَ بِشُهودِ إقْبالِهِ إلَيْكَ.",
    english: {
      text: "Let Allah's gaze upon you make you oblivious of the gaze of creatures upon you, and let witnessing His turning towards you make you absent from their turning towards you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-163",
    number: 163,
    pages: [38],
    arabic: "مَنْ عَرَفَ الحَقَّ شَهِدَهُ في كُلِّ شَيْءٍ، وَمَنْ فَنِيَ بِهِ غابَ عَنْ كُلِّ شَيْءٍ. وَمَنْ أحَبَّهُ لَمْ يُؤْثِرْ عَلَيْهِ شَيئاً.",
    english: {
      text: "Whoever knows the Real beholds Him in all things; whoever is extinguished in Him is absent from all things; and whoever loves Him puts nothing before Him.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "haqq",
          rendering: "the Real",
        },
        {
          slug: "faniya",
          rendering: "extinguished",
        },
      ],
    },
  },
  {
    id: "hikmah-164",
    number: 164,
    pages: [38],
    arabic: "إنَّما حَجَبَ الحَقَّ عَنْكَ شِدَّةُ قُرْبِهِ مِنْكَ.",
    english: {
      text: "What veils the Real from you is only the intensity of His nearness to you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "haqq",
          rendering: "the Real",
        },
      ],
    },
  },
  {
    id: "hikmah-165",
    number: 165,
    pages: [39],
    arabic: "إنَّما احْتَجَبَ لِشِدَّةِ ظُهورِهِ، وَخَفِيَ عَنِ الأبْصارِ لِعِظَمِ نُورِهِ.",
    english: {
      text: "He is veiled only by the intensity of His manifestation, and hidden from sight only by the greatness of His light.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-166",
    number: 166,
    pages: [39],
    arabic:
      "لا يَكُنْ طَلَبُكَ تَسَبُّباً للعَطاءِ مِنْهُ، فَيَقِلَّ فَهْمُكَ عَنْهُ، وَليَكُنْ طَلَبُكَ لإظْهارِ العُبودِيَّةِ وَقِياماً بِحُقوقِ الرُبوبِيَّةِ.",
    english: {
      text: "Do not let your asking be a means of obtaining His gifts, or your understanding of Him will be slight. Let your asking be to show servanthood (ʿubūdiyya) and to discharge the rights of Lordship (rubūbiyya).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ubudiyya",
          rendering: "servanthood",
        },
        {
          slug: "rububiyya",
          rendering: "Lordship",
        },
      ],
    },
  },
  {
    id: "hikmah-167",
    number: 167,
    pages: [39],
    arabic: "كَيْفَ يَكونُ طَلَبُكَ اللّاحِقُ سَبَباً لِعَطائِهِ السّابِقِ.",
    english: {
      text: "How can your asking, which comes later, be the cause of His giving, which came first?",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-168",
    number: 168,
    pages: [39],
    arabic: "جَلَّ حُكْمُ الأزَلِ أَنْ يَنْضافَ إلى العِلَلِ.",
    english: {
      text: "The decree of pre-eternity (azal) is too exalted to be attached to causes.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "azal",
          rendering: "pre-eternity",
        },
        {
          slug: "ilal",
          rendering: "causes",
        },
      ],
    },
  },
  {
    id: "hikmah-169",
    number: 169,
    pages: [39],
    arabic:
      "عِنايتُهُ فيكَ لا لِشَيْءٍ مِنْكَ. وَأَيْنَ كُنْتَ حينَ واجَهَتْكَ عِنايتُهُ وَقابَلَتْكَ رِعايتُهُ. لَمْ يَكُنْ في أَزَلِهِ إخلاصُ أعْمالٍ وَلا وُجودُ أحْوالٍ. بَلْ لَمْ يَكُنْ هُناكَ إلّا مَحْضُ الإفْضالِ وَعَظيمُ النَّوالِ.",
    english: {
      text: "His care for you is not because of anything from you.\nWhere were you when His care came to meet you\nand His protection turned towards you?\nIn His pre-eternity there was neither sincerity of deeds\nnor any spiritual state;\nthere was nothing there but pure bounty and immense giving.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "inaya",
          rendering: "care",
        },
        {
          slug: "riaya",
          rendering: "protection",
        },
        {
          slug: "azal",
          rendering: "pre-eternity",
        },
        {
          slug: "ikhlas",
          rendering: "sincerity",
        },
      ],
    },
  },
  {
    id: "hikmah-170",
    number: 170,
    pages: [40],
    arabic:
      "عَلِمَ أَنَّ العِبادَ يَتَشَوَّفونَ إلى ظُهورِ سِرِّ العِنايةِ، فَقال ﴿يَخْتَصُّ بِرَحْمَتِهِ مَنْ يَشَاءُ﴾ وَعَلِمَ أَنَّهُ لَوْ خَلّاهُمْ وَذلِكَ لَتَرَكوا العَمَلَ اعْتِماداً عَلى الأَزَلِ. فَقال ﴿إِنَّ رَحْمَةَ اللهِ قَرِيبٌ مِنَ الْمُحْسِنِينَ﴾",
    english: {
      text: "He knew that servants would long\nfor the secret of His care to be made known,\nso He said:\n'He singles out for His mercy\nwhomever He wills' (Qurʾān 3:74).\nAnd He knew that if He left them with that alone,\nthey would abandon action, relying on pre-eternity;\nso He said:\n'Truly the mercy of Allah is near\nto those who do good' (Qurʾān 7:56).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "sirr-al-inaya",
          rendering: "the secret of His care",
        },
        {
          slug: "azal",
          rendering: "pre-eternity",
        },
      ],
    },
  },
  {
    id: "hikmah-171",
    number: 171,
    pages: [40],
    arabic: "إلى المَشيئَةِ يَسْتَنِدُ كُلُّ شَيْءٍ، لِأنَّ وُقوعَ ما لَمْ يَشَأ الحَقُّ مُحالٌ، وَلا تَسْتَنِدُ هِيَ إلى شَيْءٍ.",
    english: {
      text: "Everything rests upon the divine will (mashīʾa), because the occurrence of what the Real has not willed is impossible; but the will itself rests upon nothing.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "mashia",
          rendering: "divine will",
        },
      ],
    },
  },
  {
    id: "hikmah-172",
    number: 172,
    pages: [40],
    arabic: "رُبَّما دَلَّهُمُ الأَدَبُ عَلى تَرْكِ الطَّلَبِ اعْتِماداً عَلى قِسْمَتِهِ وَاشْتِغالاً بِذِكْرِهِ عَنْ مَسْألَتِهِ.",
    english: {
      text: "Courtesy (adab) may lead them to abandon asking, relying on His apportioning and occupied with remembering Him rather than asking of Him.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "adab",
          rendering: "courtesy",
        },
        {
          slug: "qisma",
          rendering: "apportioning",
        },
        {
          slug: "dhikr",
          rendering: "remembrance",
        },
      ],
    },
  },
  {
    id: "hikmah-173",
    number: 173,
    pages: [40],
    arabic: "إنَّما يُذَكَّرُ مَنْ يَجوزُ عَلَيْهَ الإغْفالُ. وَإنَّما يُنَبَّهُ مَنْ يُمْكِنُ مِنْهُ الإهْمالُ.",
    english: {
      text: "Only one who may forget is reminded, and only one who may be negligent is alerted.",
      translator: "Dr Yusuf Chaudhary",
      notes: "The point is that Allah needs no reminding through supplication.",
      terms: [],
    },
  },
  {
    id: "hikmah-174",
    number: 174,
    pages: [40],
    arabic: "وُرودُ الفاقاتِ أعْيادُ المُريدينَ.",
    english: {
      text: "The coming of times of need is a festival for aspirants (murīdūn).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "faqat",
          rendering: "times of need",
        },
        {
          slug: "muridun",
          rendering: "aspirants",
        },
      ],
    },
  },
  {
    id: "hikmah-175",
    number: 175,
    pages: [40],
    arabic: "رُبَّما وَجَدْتَ مِنَ المَزيدِ في الفاقاتِ ما لَمْ تَجِدُهُ في الصَّومِ وَالصَّلاةِ.",
    english: {
      text: "You may find more increase in times of need than you find in fasting and prayer.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "faqat",
          rendering: "times of need",
        },
      ],
    },
  },
  {
    id: "hikmah-176",
    number: 176,
    pages: [41],
    arabic: "الفاقاتُ بُسُطُ المَواهِبِ.",
    english: {
      text: "Times of need are the carpets on which gifts are spread.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "faqat",
          rendering: "times of need",
        },
        {
          slug: "busut",
          rendering: "carpets",
        },
        {
          slug: "mawahib",
          rendering: "gifts",
        },
      ],
    },
  },
  {
    id: "hikmah-177",
    number: 177,
    pages: [41],
    arabic: "إنْ أرَدْتَ وُرودَ المَواهِبِ عَلَيْكَ، صَحِّحِ الفَقْرَ وَالفاقَةَ لَدَيْكَ ﴿إِنَّما الصَّدَقَاتُ لِلْفُقَرَاءِ﴾",
    english: {
      text: "If you wish gifts to come to you, make your poverty (faqr) and neediness genuine. 'Alms are only for the poor' (Qurʾān 9:60).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "mawahib",
          rendering: "gifts",
        },
        {
          slug: "faqr",
          rendering: "poverty",
        },
        {
          slug: "faqa",
          rendering: "neediness",
        },
      ],
    },
  },
  {
    id: "hikmah-178",
    number: 178,
    pages: [41],
    arabic:
      "تَحَقَّقْ بأوْصافِكَ يُمِدَّكَ بأوصافِهِ. تَحَقَّقْ بِذُلِّكَ يُمِدَّكَ بِعِزِّهِ. تَحَقَّقْ بِعَجْزِكَ يُمِدَّكَ بِقُدْرَتِهِ. تَحَقَّقْ بِضَعْفِكَ يُمِدَّكَ بِحَوْلِهِ وَقُوَّتِهِ.",
    english: {
      text: "Realise your own attributes:\nHe will support you with His attributes.\nRealise your abasement:\nHe will support you with His might.\nRealise your incapacity:\nHe will support you with His power.\nRealise your weakness:\nHe will support you with His strength and force.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "ʿizz as a divine attribute is 'might'; elsewhere 'honour' (86) and 'self-glory' (96).",
      terms: [
        {
          slug: "tahaqqaq",
          rendering: "realise",
        },
        {
          slug: "dhull",
          rendering: "abasement",
        },
        {
          slug: "izz",
          rendering: "might",
        },
        {
          slug: "hawl-wa-quwwa",
          rendering: "strength and force",
        },
      ],
    },
  },
  {
    id: "hikmah-179",
    number: 179,
    pages: [41],
    arabic: "رُبَّما رُزِقَ الكَرامَةَ مَنْ لَمْ تَكْمُلْ لَهُ الاسْتِقامَةُ.",
    english: {
      text: "A marvel (karāma) may be granted to one whose uprightness (istiqāma) is not complete.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "karama",
          rendering: "marvel",
        },
        {
          slug: "istiqama",
          rendering: "uprightness",
        },
      ],
    },
  },
  {
    id: "hikmah-180",
    number: 180,
    pages: [41],
    arabic: "مِنْ عَلاماتِ إقامَةِ الحَقِّ لَكَ في الشَّيْءِ إدامَتُهُ إيّاكَ فيهِ مَعَ حُصولِ النَتائِجِ.",
    english: {
      text: "Among the signs that the Real has set you in a thing is that He keeps you in it while it bears fruit.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "haqq",
          rendering: "the Real",
        },
      ],
    },
  },
  {
    id: "hikmah-181",
    number: 181,
    pages: [42],
    arabic:
      "مَنْ عَبَّرَ مِنْ بِساطِ إحْسانِهِ أَصْمَتَتْهُ الإساءةُ، وَمَنْ عَبَّرَ مِنْ بِساطِ إحْسانِ اللهِ إلَيْهِ لَمْ يَصْمُتْ إذا أساءَ.",
    english: {
      text: "Whoever speaks from the ground of their own good conduct is silenced when they do wrong; whoever speaks from the ground of Allah's benevolence towards them is not silenced when they do wrong.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "iḥsān is the servant's good conduct in the first clause and Allah's benevolence in the second. bisāṭ: lit. 'carpet', the footing one stands on.",
      terms: [
        {
          slug: "bisat",
          rendering: "ground",
        },
        {
          slug: "ihsan",
          rendering: "good conduct / benevolence",
        },
      ],
    },
  },
  {
    id: "hikmah-182",
    number: 182,
    pages: [42],
    arabic: "تَسْبِقُ أنْوارُ الحُكَماءِ أقْوالَهُمْ، فَحَيْثُ صارَ التَّنْويرُ وَصَلَ التَّعْبيرُ.",
    english: {
      text: "The lights of the wise go before their words, so that wherever illumination has reached, expression arrives.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "hukama",
          rendering: "the wise",
        },
        {
          slug: "tanwir-tabir",
          rendering: "illumination / expression",
        },
      ],
    },
  },
  {
    id: "hikmah-183",
    number: 183,
    pages: [42],
    arabic: "كُلُّ كَلامٍ يَبْرُزُ وَعَلَيْهِ كِسْوَةُ القَلْبِ الَّذي مِنْهُ بَرَزَ.",
    english: {
      text: "Every word that comes forth is clothed in the garment of the heart from which it came.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-184",
    number: 184,
    pages: [42],
    arabic: "مَنْ أُذِنَ لهُ في التَّعْبيرِ فُهِمَتْ في مَسامِعِ الخَلْقِ عِبارَتُهُ، وَجُلِّيَتْ إلَيْهِمْ إشارَتُهُ.",
    english: {
      text: "Whoever has been granted leave to give expression, their words are understood in the ears of creatures and their allusion (ishāra) is made clear to them.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ibara",
          rendering: "words",
        },
        {
          slug: "ishara",
          rendering: "allusion",
        },
      ],
    },
  },
  {
    id: "hikmah-185",
    number: 185,
    pages: [42],
    arabic: "رُبما بَرَزَتِ الحَقائِقُ مَكسوفَةَ الأنْوارَ إذا لَمْ يُؤْذَنْ لَكَ فيها بِالإظْهارِ.",
    english: {
      text: "Realities may come out with their lights eclipsed when you have not been granted leave to disclose them.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "haqaiq",
          rendering: "realities",
        },
      ],
    },
  },
  {
    id: "hikmah-186",
    number: 186,
    pages: [43],
    arabic:
      "عِباراتُهُم إمّا لِفَيَضانِ وَجْدٍ، أوْ لِقَصْدِ هِدايَةِ مُريدٍ. فالأوَّلُ حالُ السّالِكينَ، والثّاني حالُ أرْبابِ المَكِنَةَ والمُحقِّقينَ.",
    english: {
      text: "Their words arise either from an overflowing of ecstasy (wajd) or from the aim of guiding an aspirant (murīd). The first is the state of wayfarers; the second is the state of those of firm standing (makina) and realisation (taḥqīq).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "wajd",
          rendering: "ecstasy",
        },
        {
          slug: "murid",
          rendering: "aspirant",
        },
        {
          slug: "salikin",
          rendering: "wayfarers",
        },
        {
          slug: "arbab-al-makina-wa-l-muhaqqiqin",
          rendering: "those of firm standing and realisation",
        },
      ],
    },
  },
  {
    id: "hikmah-187",
    number: 187,
    pages: [43],
    arabic: "العِباراتُ قُوتٌ لعائِلَةِ المُسْتَمِعينَ، وَلَيْسَ لَكَ إلّا ما أنْتَ لَهُ آكِلٌ.",
    english: {
      text: "Words are food for the household of listeners, and you have only what you yourself eat.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-188",
    number: 188,
    pages: [43],
    arabic:
      "رُبَّما عَبَّرَ عَنِ المَقامِ مَنْ اسْتَشْرَفَ عَلَيْهِ، وَرُبَّما عَبَّرَ عَنْهُ مَنْ وَصَلَ إلَيْهِ، وَذلِكَ يَلْتَبِسُ إلّا عَلى صاحِبِ البَصيرَةِ.",
    english: {
      text: "A station (maqām) may be described by one who has glimpsed it from afar, or by one who has arrived at it; and the two are confused except by one who has inner sight (baṣīra).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "maqam",
          rendering: "station",
        },
        {
          slug: "basira",
          rendering: "inner sight",
        },
      ],
    },
  },
  {
    id: "hikmah-189",
    number: 189,
    pages: [43],
    arabic:
      "لا يَنْبَغي لِلسّالِكِ أنْ يُعَبِّرَ عَنْ وارِداتِهِ؛ فإنَّ ذلِكَ يُقِلَّ عَمَلَها في قَلبِهِ وَيَمْنَعْهُ وُجودَ الصِّدْقِ مَعَ رَبِّهِ.",
    english: {
      text: "The wayfarer should not speak of their inward arrivals (wāridāt), for that lessens the working of those arrivals in the heart and keeps the wayfarer from truthfulness with their Lord.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "salik",
          rendering: "wayfarer",
        },
        {
          slug: "waridat",
          rendering: "inward arrivals",
        },
        {
          slug: "sidq",
          rendering: "truthfulness",
        },
      ],
    },
  },
  {
    id: "hikmah-190",
    number: 190,
    pages: [43],
    arabic:
      "لا تَمُدَّنَ يَدَكَ إلى الأخْذِ مِنَ الخَلائِقِ، إلّا أنْ تَرى أنَّ المُعْطِيَ فِيهِمْ مَوْلاكَ. فإنْ كُنْتَ كَذلِكَ فَخُذْ ما وافَقَ العِلْمَ.",
    english: {
      text: "Do not stretch out your hand to take from creatures unless you see your Master as the Giver in them. If that is how you are, then take what accords with sacred knowledge (ʿilm).",
      translator: "Dr Yusuf Chaudhary",
      notes: "ʿilm here is knowledge of the Sacred Law.",
      terms: [
        {
          slug: "ilm",
          rendering: "sacred knowledge",
        },
      ],
    },
  },
  {
    id: "hikmah-191",
    number: 191,
    pages: [44],
    arabic:
      "رُبَّما اسْتَحْيا العارِفُ أنْ يَرفَعَ حاجَتَهُ إلى مَوْلاهُ اكْتِفاءً بِمَشيئَتِهِ. فَكَيْفَ لا يَسْتَحْيي أنْ يَرْفَعَها إلى خَليقَتِهِ.",
    english: {
      text: "The knower of Allah (ʿārif) may be ashamed to raise their need to their Master, content with His will; how then should they not be ashamed to raise it to His creatures?",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "arif",
          rendering: "knower of Allah",
        },
        {
          slug: "mashia",
          rendering: "divine will",
        },
      ],
    },
  },
  {
    id: "hikmah-192",
    number: 192,
    pages: [44],
    arabic: "إذا التَبَسَ عَلَيْكَ أمْرانِ فانْظُرْ أثْقَلَهُما عَلى النَّفْسِ فَاتَّبِعْهُ، فَإنَّهُ لا يَثْقُلُ عَلَيْها إلّا ما كانَ حَقّاً.",
    english: {
      text: "When two matters are unclear to you, see which is heavier on the ego (nafs) and follow it, for nothing weighs on the ego except what is true.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "nafs",
          rendering: "the ego",
        },
      ],
    },
  },
  {
    id: "hikmah-193",
    number: 193,
    pages: [44],
    arabic: "مِنْ عَلاماتِ اتِّباعِ الهَوى المُسارَعَةُ إلى نَوافِلِ الخَيْراتِ، وَالتَّكاسُلُ عَنِ القِيامِ بِالواجِباتِ.",
    english: {
      text: "Among the signs of following caprice (hawā) are hastening to supererogatory good works and being lazy in carrying out obligations.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "hawa",
          rendering: "caprice",
        },
        {
          slug: "nawafil",
          rendering: "supererogatory works",
        },
        {
          slug: "wajibat",
          rendering: "obligations",
        },
      ],
    },
  },
  {
    id: "hikmah-194",
    number: 194,
    pages: [44],
    arabic:
      "قَيَّدَ الطّاعاتِ بِأعْيانِ الأوْقاتِ كَيْ لا يَمنَعَكَ عَنها وُجودُ التَّسْويفِ. وَوَسَّعَ عَلَيْكَ الوَقْتَ كَيْ تَبْقى لَكَ حِصَّةُ الاخْتِيارِ.",
    english: {
      text: "He bound acts of obedience to specific times so that procrastination would not keep you from them, and He made the time broad for you so that you would keep a share of choice.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "tat",
          rendering: "acts of obedience",
        },
        {
          slug: "taswif",
          rendering: "procrastination",
        },
        {
          slug: "ikhtiyar",
          rendering: "choice",
        },
      ],
    },
  },
  {
    id: "hikmah-195",
    number: 195,
    pages: [45],
    arabic:
      'عَلِمَ قِلَّةَ نُهوضِ العِبادِ إلى مُعامَلَتِهِ، فَأوْجَبَ عَلَيْهِمْ وُجودَ طاعَتِهِ، فَساقَهُمْ إلَيْهِ بِسَلاسِلِ الإيْجابِ. "عَجِبَ رَبُّكَ مِنْ قَوْمٍ يُساقونَ إلى الجَنَّةِ بِالسَّلاسِلِ".',
    english: {
      text: "He knew how little servants would rise to deal with Him, so He made obedience to Him obligatory upon them, driving them to Him with obligation as their chains. 'Your Lord marvels at people who are led to Paradise in chains.'",
      translator: "Dr Yusuf Chaudhary",
      notes: "The closing quotation is a ḥadīth (al-Bukhārī has 'Allah marvels at...').",
      terms: [
        {
          slug: "muamala",
          rendering: "dealing",
        },
        {
          slug: "ijab",
          rendering: "obligation",
        },
      ],
    },
  },
  {
    id: "hikmah-196",
    number: 196,
    pages: [45],
    arabic: "أوْجَبَ عَلَيْكَ وُجودَ خِدْمَتِهِ، وَما أوْجَبَ عَلَيْكَ إلا دُخولَ جَنَّتِهِ.",
    english: {
      text: "He made His service obligatory upon you, and in truth He has made nothing obligatory upon you but entering His Paradise.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "khidma",
          rendering: "service",
        },
      ],
    },
  },
  {
    id: "hikmah-197",
    number: 197,
    pages: [45],
    arabic:
      "مَنْ اسْتَغْرَبَ أنْ يُنْقِذَهُ اللهُ مِنْ شَهْوَتِهِ، وَأنْ يُخْرِجَهُ مِنْ وُجودِ غَفْلَتِهِ. فَقَدِ اسْتَعْجَزَ القُدْرَةَ الإلهِيَّة ﴿وَكَانَ اللهُ عَلَى كُلِّ شَيْءٍ مُقْتَدِرًا﴾",
    english: {
      text: "Whoever thinks it strange that Allah should rescue them from their desire and bring them forth from their heedlessness has deemed the divine power incapable. 'And Allah has power over all things' (Qurʾān 18:45).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "shahwa",
          rendering: "desire",
        },
        {
          slug: "ghafla",
          rendering: "heedlessness",
        },
      ],
    },
  },
  {
    id: "hikmah-198",
    number: 198,
    pages: [45],
    arabic: "رُبَّما وَرَدَتِ الظُّلَمُ عَلَيْكَ، لِيُعَرِّفَكَ قَدْرَ ما مَنَّ بِهِ عَلَيْكَ.",
    english: {
      text: "Darknesses may come upon you so that He may make you know the worth of what He has favoured you with.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-199",
    number: 199,
    pages: [45],
    arabic: "مَنْ لَمْ يَعْرِفْ قَدْرَ النِّعَمِ بِوجْدانِها عَرَفَها بِوُجودِ فُقْدانِها.",
    english: {
      text: "Whoever does not know the worth of blessings while possessing them learns it when they are lost.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "niam",
          rendering: "blessings",
        },
      ],
    },
  },
  {
    id: "hikmah-200",
    number: 200,
    pages: [45, 46],
    arabic: "لا تُدْهِشْكَ وارِداتُ النِّعَمِ عَنِ القِيامِ بِحُقوقِ شُكْرِكَ. فإنَّ ذلِكَ مِمّا يَحُطُّ مِنْ وُجودِ قَدْرِكَ.",
    english: {
      text: "Do not let the inflow of blessings dazzle you away from fulfilling the duties of gratitude, for that is something that lowers your worth.",
      translator: "Dr Yusuf Chaudhary",
      notes: "wāridāt here means arriving blessings, not inward arrivals in the technical sense.",
      terms: [
        {
          slug: "waridat-al-niam",
          rendering: "the inflow of blessings",
        },
        {
          slug: "shukr",
          rendering: "gratitude",
        },
      ],
    },
  },
  {
    id: "hikmah-201",
    number: 201,
    pages: [46],
    arabic: "تَمَكُّنُ حَلاوَةِ الهَوى مِنَ القَلْبِ هُوَ الدّاءُ العُضالُ.",
    english: {
      text: "When the sweetness of caprice (hawā) takes hold of the heart, that is the incurable disease.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "hawa",
          rendering: "caprice",
        },
      ],
    },
  },
  {
    id: "hikmah-202",
    number: 202,
    pages: [46],
    arabic: "لا يُخْرِجُ الشَّهْوَةَ مِنَ القَلْبِ إلّا خُوْفٌ مُزْعِجٌ أوْ شَوْقٌ مُقْلِقٌ.",
    english: {
      text: "Nothing drives desire (shahwa) from the heart except a fear that unsettles or a longing that gives no rest.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "shahwa",
          rendering: "desire",
        },
        {
          slug: "khawf",
          rendering: "fear",
        },
        {
          slug: "shawq",
          rendering: "longing",
        },
      ],
    },
  },
  {
    id: "hikmah-203",
    number: 203,
    pages: [46],
    arabic:
      "كَما لا يُحِبُّ العَمَلَ المُشْتَرَكَ لا يُحِبُ القَلْبَ المُشْتَرَكَ. العَمَلُ المُشْتَرَكُ هُوَ لا يَقْبَلُهُ، والقَلْبُ المُشْتَرَكُ لا يُقْبِلُ عَلَيّهِ.",
    english: {
      text: "Just as He does not love a deed shared with another, He does not love a heart shared with another. The shared deed He does not accept, and to the shared heart He does not turn.",
      translator: "Dr Yusuf Chaudhary",
      notes: "Wordplay yaqbaluhu / yuqbilu ʿalayhi ('accept / turn to') is partly kept.",
      terms: [
        {
          slug: "mushtarak",
          rendering: "shared with another",
        },
      ],
    },
  },
  {
    id: "hikmah-204",
    number: 204,
    pages: [46],
    arabic: "أنْوارٌ أُذِنَ لَها في الوُصولِ وَأْنوارٌ أُذِنَ لَها في الدُّخولِ.",
    english: {
      text: "There are lights permitted to reach, and lights permitted to enter.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "wusul-dukhul",
          rendering: "reaching / entering",
        },
      ],
    },
  },
  {
    id: "hikmah-205",
    number: 205,
    pages: [46],
    arabic: "رُبَّما وَرَدَتْ عَلَيْكَ الأنْوارُ فَوَجَدَتِ القَلْبَ مَحْشُوّاً بِصُوَرِ الآثارِ فَارْتَحَلَتْ مِنْ حَيْثُ نَزَلَتْ.",
    english: {
      text: "Lights may come upon you and find the heart stuffed with the forms of traces (āthār), and so depart from where they descended.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "athar",
          rendering: "traces",
        },
      ],
    },
  },
  {
    id: "hikmah-206",
    number: 206,
    pages: [47],
    arabic: "فَرِّغْ قَلْبَكَ مِنَ الأَغْيارِ تَمْلأهُ بِالمَعارِفِ والأسْرارِ.",
    english: {
      text: "Empty your heart of things other than Him (aghyār); He will then fill it with knowledge of Allah (maʿārif) and with divine secrets.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "Arabic reading: the PDF prints تَمْلأْهُ ('you fill it', or a misprint). The standard text has يَمْلَأْهُ ('He fills it'), which the translation follows.",
      terms: [
        {
          slug: "aghyar",
          rendering: "things other than Him",
        },
        {
          slug: "marif",
          rendering: "knowledge of Allah",
        },
        {
          slug: "asrar",
          rendering: "divine secrets",
        },
      ],
    },
  },
  {
    id: "hikmah-207",
    number: 207,
    pages: [47],
    arabic: "لا تَسْتَبْطِيءْ مِنْه النَّوالَ، وَلكِنِ اسْتَبْطِيءْ مِنْ نَفْسِكَ وُجودَ الإقْبالِ.",
    english: {
      text: "Do not think His giving slow in coming; rather, think your own turning to Him slow.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "iqbal",
          rendering: "turning to Him",
        },
      ],
    },
  },
  {
    id: "hikmah-208",
    number: 208,
    pages: [47],
    arabic:
      "حُقوقٌ في الأوْقاتِ يُمْكِنُ قَضاؤها، وَحُقوقٌ في الأوْقاتِ لا يُمْكِنُ قَضاؤها. إذْ ما مِنْ وَقْتٍ يَرِدُ إلا وللهِ عَلَيْكَ فيهِ حَقٌ جَديدٌ وَأَمْرٌ أكيدٌ. فَكَيْفَ تَقْضي فيهِ حَقَّ غَيْرِهِ وَأنْتَ لَمْ تَقْضِ حَقَّ اللهِ فيهِ.",
    english: {
      text: "There are duties within times that can be made up,\nand there are duties of the times themselves\nthat cannot be made up.\nFor no moment arrives\nwithout Allah having over you in it\na new right and a binding command.\nHow then can you discharge in it the right of another moment\nwhen you have not discharged Allah's right in this one?",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "Arabic reading: the PDF prints حُقوقٌ في الأوْقاتِ in both clauses. The standard text reads the second as وَحُقوقُ الأوْقاتِ ('the duties of the times themselves'), which the contrast requires; the translation follows it. ghayrihi read as 'another moment'.",
      terms: [
        {
          slug: "huquq",
          rendering: "duties",
        },
        {
          slug: "qada",
          rendering: "making up",
        },
        {
          slug: "waqt",
          rendering: "moment",
        },
      ],
    },
  },
  {
    id: "hikmah-209",
    number: 209,
    pages: [47],
    arabic: "ما فاتَكَ مِنْ عُمُركَ لا عِوَضَ لَهُ، وَما حَصَلَ لَكَ مِنْهُ لا قيمَةَ لَهُ.",
    english: {
      text: "The part of your life that has passed can never be made good, and the part you have gained is beyond any price.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-210",
    number: 210,
    pages: [47],
    arabic: "ما أحْبَبْتَ شَيئاً إلا كُنْتَ لَهُ عَبْداً، وَهُوَ لا يُحِبُّ أنْ تَكونَ لِغَيْرِهِ عَبْداً.",
    english: {
      text: "Whatever you love, you become its slave; and to see you enslaved to any other than Him is not what He loves.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-211",
    number: 211,
    pages: [47, 48],
    arabic: "لا تَنْفَعُهُ طاعَتُكَ وَلا تَضُرُّهُ مَعْصِيَتُكَ. وإنَّما أمَرَكَ بِهذِهِ وَنَهاكَ عَنْ هذِهِ لِما يَعودُ عَلَيْكَ.",
    english: {
      text: "Your obedience brings Him no benefit, and your disobedience no harm. He has commanded you this and forbidden you that only for what returns to you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ta-masiya",
          rendering: "obedience / disobedience",
        },
      ],
    },
  },
  {
    id: "hikmah-212",
    number: 212,
    pages: [48],
    arabic: "لا يَزيدُ في عِزِّهِ إقْبالُ مَنْ أَقْبَلَ، وَلا يَنْقُصُ مِنْ عِزِّهِ إدْبارُ مَنْ أدْبَرَ.",
    english: {
      text: "The turning towards Him of whoever turns does not add to His might, nor does the turning away of whoever turns away diminish it.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "izz",
          rendering: "might",
        },
        {
          slug: "iqbal-idbar",
          rendering: "turning towards / turning away",
        },
      ],
    },
  },
  {
    id: "hikmah-213",
    number: 213,
    pages: [48],
    arabic: "وُصولُكَ إلى اللهِ وُصولُكَ إلى العِلْمِ بِهِ، وَإلّا فَجَلَّ رَبُّنا أنْ يَتَّصِلَ بِهِ شَيْءٌ أوْ يَتَّصِلَ هُوَ بِشَيْءٍ.",
    english: {
      text: "Your arrival at Allah is arrival at knowledge of Him. Beyond that, our Lord is too exalted for anything to be joined to Him or for Him to be joined to anything.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "wusul",
          rendering: "arrival",
        },
        {
          slug: "ilm-bihi",
          rendering: "knowledge of Him",
        },
      ],
    },
  },
  {
    id: "hikmah-214",
    number: 214,
    pages: [48],
    arabic: "قُرْبُكَ مِنْهُ أنْ تَكونَ مُشاهِداً لِقُرْبِهِ، وَإلّا فَمِنْ أيْنَ أنْتَ وَوجودُ قُرْبِهِ.",
    english: {
      text: "Your nearness to Him is that you witness His nearness; otherwise, what have you to do with His nearness?",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "qurb",
          rendering: "nearness",
        },
        {
          slug: "mushahid",
          rendering: "witnessing",
        },
      ],
    },
  },
  {
    id: "hikmah-215",
    number: 215,
    pages: [48],
    arabic:
      "الحَقائِقُ تَرِدُ في حالِ التَّجَلّي مُجْمَلَةً، وَبَعْدَ الوَعيِ يَكونُ البَيانُ ﴿فَإِذَا قَرأْنَاهُ فَاتَّبِعْ قُرْآنَهُ. ثُمَّ أن عَلَيْنا بَيَانَهُ﴾",
    english: {
      text: "Realities arrive in the state of self-disclosure (tajallī) in summary form, and after comprehension comes their elucidation. 'So when We recite it, follow its recitation; then upon Us is its explanation' (Qurʾān 75:18-19).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "haqaiq",
          rendering: "realities",
        },
        {
          slug: "tajalli",
          rendering: "self-disclosure",
        },
        {
          slug: "bayan",
          rendering: "elucidation",
        },
      ],
    },
  },
  {
    id: "hikmah-216",
    number: 216,
    pages: [48],
    arabic: "مَتى وَرَدَتِ الوارِداتُ الإلهيَّةُ إلَيْكَ هَدَمَتِ العَوائِدَ عَلَيْكَ ﴿إِنَّ الْمُلُوكَ إِذَا دَخَلُوا قَرْيَةً أَفْسَدُوهَا﴾",
    english: {
      text: "When divine inward arrivals (wāridāt) come to you, they demolish your habits. 'Kings, when they enter a town, ruin it' (Qurʾān 27:34).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "waridat-al-ilahiyya",
          rendering: "divine inward arrivals",
        },
        {
          slug: "awaid",
          rendering: "habits",
        },
      ],
    },
  },
  {
    id: "hikmah-217",
    number: 217,
    pages: [49],
    arabic:
      "الوارِدُ يَأَتي مِنْ حَضْرَةِ قَهّارٍ، لِأجْلِ ذلِكَ لا يُصادِمُهُ شَيْءٌ إلّا دَمَغَهُ ﴿بَلْ نَقْذِفُ بِالْحَقِّ عَلَى الْبَاطِلِ فَيَدْمَغُهُ فَإِذَا هُوَ زَاهِقٌ﴾",
    english: {
      text: "The inward arrival (wārid)\ncomes from the presence of One who is All-Compelling;\nhence nothing confronts it without being shattered by it.\n'Rather, We hurl the truth against falsehood,\nand it shatters it, and behold, it vanishes' (Qurʾān 21:18).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "warid",
          rendering: "inward arrival",
        },
        {
          slug: "qahhar",
          rendering: "All-Compelling",
        },
      ],
    },
  },
  {
    id: "hikmah-218",
    number: 218,
    pages: [49],
    arabic: "كَيْفَ يَحْتَجِبُ الحَقُّ بِشَيْءٍ وَالَّذي يَحْتَجِبُ بِهِ هُوَ فيهِ ظاهِرٌ، وَمَوجودٌ حاضِرٌ.",
    english: {
      text: "How can the Real be veiled by anything, when the very thing by which He would be veiled is where He is manifest, existent and present?",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "haqq",
          rendering: "the Real",
        },
      ],
    },
  },
  {
    id: "hikmah-219",
    number: 219,
    pages: [49],
    arabic: "لا تَيأسْ مِنْ قَبولِ عَمَلٍ لَمْ تَجِدْ فيهِ وُجودَ الحُضورِ. فَرُبَّما قَبِلَ مِنَ العَمَلِ ما لَمْ تُدْرِكْ ثَمَرَتَهُ عاجِلاً.",
    english: {
      text: "Do not despair of a deed being accepted in which you did not find presence (ḥuḍūr). He may accept a deed whose fruit you do not perceive here and now.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "hudur",
          rendering: "presence",
        },
        {
          slug: "ajilan",
          rendering: "here and now",
        },
      ],
    },
  },
  {
    id: "hikmah-220",
    number: 220,
    pages: [49],
    arabic:
      "لا تُزَكِّيَنَّ وارِداً لا تَعْلَمُ ثَمَرَتَهُ، فَلَيْسَ المُرادُ مِنَ السَّحابَةِ الإمْطارَ، وإنَّما المُرادُ مِنْها وُجودُ الإثْمارِ.",
    english: {
      text: "Do not commend an inward arrival (wārid) whose fruit you do not know. The purpose of a cloud is not that it rains; its purpose is that it brings forth fruit.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "warid",
          rendering: "inward arrival",
        },
      ],
    },
  },
  {
    id: "hikmah-221",
    number: 221,
    pages: [50],
    arabic:
      "لا تَطْلُبَنَّ بَقاءَ الوارِداتِ بَعْدَ أنْ بَسَطَتْ أنْوارَها وَأُوْدَعَتْ أسْرارَها، فَلَكَ في اللهِ غِنىً عَنْ كُلِّ شَيْءٍ، وَلَيْسَ يُغْنيكَ عَنْهُ شَيْءٌ.",
    english: {
      text: "Do not seek the persistence of inward arrivals (wāridāt) after they have spread their lights and deposited their secrets. In Allah you have sufficiency without anything else, and nothing can suffice you without Him.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "waridat",
          rendering: "inward arrivals",
        },
        {
          slug: "ghina",
          rendering: "sufficiency",
        },
      ],
    },
  },
  {
    id: "hikmah-222",
    number: 222,
    pages: [50],
    arabic:
      "تَطَلُّعُكَ إلى بَقاءِ غَيْرِهِ دَليلٌ عَلى عَدَمِ وِجْدانِكَ لَهُ. وَاسْتيحاشُكَ لِفُقْدانِ ما سواهُ دَليلٌ عَلى عَدَمِ وُصْلَتِكَ بِهِ.",
    english: {
      text: "Your looking for the persistence of anything other than Him is proof that you have not found Him; and your feeling desolate at the loss of anything besides Him is proof that you have no union (wuṣla) with Him.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "wusla",
          rendering: "union",
        },
      ],
    },
  },
  {
    id: "hikmah-223",
    number: 223,
    pages: [50],
    arabic:
      "النَّعيمُ وإنْ تَنَوَّعَتْ مَظاهِرُهُ إنَّما هُوَ بِشُهودِهِ وَاقْتِرابِهِ. وَالعَذابُ وَإنْ تَنَوَّعَتْ مَظاهِرُهُ إنَّما هُوَ لِوجودِ حِجابِهِ. فَسَبَبُ العَذابِ وُجودُ الْحِجابِ، وإتْمامُ النَّعيمِ بِالنَّظَرِ إلى وَجْهِ اللهِ الكَريمِ.",
    english: {
      text: "Bliss, however varied its forms,\nis only through witnessing Him and drawing near to Him;\nand torment, however varied its forms,\nis only because of His veil.\nSo the cause of torment is the existence of the veil,\nand the completion of bliss\nis in gazing upon the Noble Face of Allah.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "naim",
          rendering: "bliss",
        },
        {
          slug: "adhab",
          rendering: "torment",
        },
        {
          slug: "hijab",
          rendering: "veil",
        },
        {
          slug: "shuhud",
          rendering: "witnessing",
        },
      ],
    },
  },
  {
    id: "hikmah-224",
    number: 224,
    pages: [50],
    arabic: "ما تَجِدُهُ القُلوبُ مِنَ الهُمومِ وَالأحْزانِ فلِأَجْلِ ما مُنِعَتْهُ مِنْ وُجودِ العَيانِ.",
    english: {
      text: "The cares and sorrows that hearts feel come only from their being denied direct vision (ʿiyān).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "iyan",
          rendering: "direct vision",
        },
      ],
    },
  },
  {
    id: "hikmah-225",
    number: 225,
    pages: [50],
    arabic: "مِنْ تَمامِ النِّعْمَةِ عَلَيْكَ أنْ يَرْزُقَكَ ما يَكْفيكَ وَيَمْنَعَكَ ما يُطْغيكَ.",
    english: {
      text: "Part of the completeness of His blessing upon you is that He provides you with what suffices you and withholds from you what would make you transgress.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "nima",
          rendering: "blessing",
        },
      ],
    },
  },
  {
    id: "hikmah-226",
    number: 226,
    pages: [51],
    arabic: "لِيَقِلَّ ما تَفْرَحُ بِهِ، يَقِلَّ ما تَحْزَنُ عَلَيْهِ.",
    english: {
      text: "Let what you rejoice in be little, and what you grieve over will be little.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-227",
    number: 227,
    pages: [51],
    arabic: "إنْ أرَدْتَ أنْ لا تُعْزَلَ فَلا تَتَولَّ وِلايَةً لا تَدومُ لَكَ.",
    english: {
      text: "If you would not be dismissed, do not take up an office that will not last for you.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "wilāya also means sainthood; the aphorism plays on worldly office against the lasting 'office' of nearness to Allah.",
      terms: [
        {
          slug: "wilaya",
          rendering: "office",
        },
      ],
    },
  },
  {
    id: "hikmah-228",
    number: 228,
    pages: [51],
    arabic: "إنْ رَغَّبَتْكَ البِداياتُ زَهَّدَتْكَ النِهاياتُ. إنْ دَعاكَ إلَيْها ظاهِرٌ نَهاكَ عَنْها باطِنٌ.",
    english: {
      text: "If the beginnings of this world awaken your desire, its endings will make you renounce it; if its outward invites you to it, its inward forbids you from it.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "'This world' is supplied: the Arabic has only the feminine pronoun (-hā), understood by commentators as al-dunyā.",
      terms: [
        {
          slug: "raghghabatka-zahhadatka",
          rendering: "awaken your desire / make you renounce",
        },
      ],
    },
  },
  {
    id: "hikmah-229",
    number: 229,
    pages: [51],
    arabic: "إنَّما جَعَلَها مَحَلَّا للأَغْيارِ وَمَعْدِناً لِوُجودِ الأكْدارِ تَزهيداً لَكَ فيها.",
    english: {
      text: "He made this world a place of things other than Him (aghyār) and a mine of troubles only to make you renounce it.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "'This world' is supplied for the pronoun (-hā). aghyār may here carry its other sense of 'vicissitudes, changes'.",
      terms: [
        {
          slug: "aghyar",
          rendering: "things other than Him",
        },
        {
          slug: "akdar",
          rendering: "troubles",
        },
      ],
    },
  },
  {
    id: "hikmah-230",
    number: 230,
    pages: [51],
    arabic: "عَلِمَ أنَّكَ لا تَقْبَلُ النُّصْحَ المُجَرَّدَ، فَذَوَّقَكَ مِنْ ذَواقِها ما يُسَهِّلُ عَلَيْكَ وُجودَ فِراقِها.",
    english: {
      text: "Knowing that you would not accept bare counsel, He gave you a taste of it that makes parting from it easy.",
      translator: "Dr Yusuf Chaudhary",
      notes: "'it' is this world, as in 228 and 229.",
      terms: [],
    },
  },
  {
    id: "hikmah-231",
    number: 231,
    pages: [51],
    arabic: "العِلْمُ النّافِعُ هُوَ الَّذِي يَنَبِسِطُ في الصَّدْرِ شُعاعُهُ ويُكَشَفُ بِهِ عَنِ القَلْبِ قِناعُهُ.",
    english: {
      text: "Beneficial knowledge is that whose ray spreads out in the breast and by which the veil is lifted from the heart.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ilm-al-nafi",
          rendering: "beneficial knowledge",
        },
      ],
    },
  },
  {
    id: "hikmah-232",
    number: 232,
    pages: [52],
    arabic: "خَيرُ عِلْمٍ ما كانَتِ الخَشيَةُ مَعَهُ.",
    english: {
      text: "The finest knowledge is knowledge joined with reverent fear (khashya).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "khashya",
          rendering: "reverent fear",
        },
      ],
    },
  },
  {
    id: "hikmah-233",
    number: 233,
    pages: [52],
    arabic: "العِلْمُ إنْ قارَنَتْهُ الخَشْيَةُ فَلَكَ، وَإلّا فَعَلَيْكَ.",
    english: {
      text: "Knowledge, if accompanied by reverent fear (khashya), is in your favour; otherwise it is against you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "khashya",
          rendering: "reverent fear",
        },
      ],
    },
  },
  {
    id: "hikmah-234",
    number: 234,
    pages: [52],
    arabic:
      "مَتى آلَمَكَ عَدَمُ إقْبالِ النّاسِ عَلَيْكَ أوْ تَوَجُهُهُمْ بِالذَّمِّ إلَيْكَ، فَارْجعْ إلى عِلْمِ اللهِ فيكَ، فَإنْ كانَ لا يُقْنِعُكَ عِلْمُهُ فَمُصيبَتُكَ بِعَدَمِ قَناعَتِكَ بِعِلْمِهِ أشَدُّ مِنْ مُصيبَتِكَ بِوُجودِ الأذى مِنْهُمْ.",
    english: {
      text: "When it pains you that people do not turn to you,\nor that they turn to you with blame,\ngo back to Allah's knowledge of you.\nIf His knowledge does not content you,\nthen your affliction in not being content with His knowledge\nis greater than your affliction in the harm they do you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "qana",
          rendering: "contentment",
        },
      ],
    },
  },
  {
    id: "hikmah-235",
    number: 235,
    pages: [52],
    arabic:
      "إنَّما أجْرى الأذى عَلى أيْديهِمْ كَيْ لا تَكونَ ساكِناً إلَيْهِمْ. أرادَ أنْ يُزْعِجَكَ عَنْ كُلِّ شَيْءٍ حَتى لا يَشْغَلَكَ عَنْهُ شَيْءٌ.",
    english: {
      text: "He made harm come to you at their hands only so that you would find no repose in them. He wished to unsettle you from everything so that nothing would distract you from Him.",
      translator: "Dr Yusuf Chaudhary",
      terms: [],
    },
  },
  {
    id: "hikmah-236",
    number: 236,
    pages: [52],
    arabic: "إذا عَلِمْتَ أنَّ الشَّيْطانَ لا يَغْفُلُ عَنْكَ فَلا تَغْفُلْ أنْتَ عَمَّنْ ناصِيَتُكَ بِيَدِهِ.",
    english: {
      text: "If you know that Satan is never heedless of you, then do not be heedless of Him who holds your forelock in His hand.",
      translator: "Dr Yusuf Chaudhary",
      notes: "'Your forelock in His hand' echoes Qurʾān 11:56.",
      terms: [
        {
          slug: "shaytan",
          rendering: "Satan",
        },
      ],
    },
  },
  {
    id: "hikmah-237",
    number: 237,
    pages: [53],
    arabic: "جَعَلَهُ لَكَ عَدّواً لِيَحُوشَكَ بِهِ إلَيْهِ، وَحَرَّكَ عَلَيْكَ النَّفْسَ لِيَدومَ إقْبالُكَ عَلَيْهِ.",
    english: {
      text: "He made him an enemy to you so as to drive you by him towards Himself, and He stirred up the ego (nafs) against you so that your turning to Him would be constant.",
      translator: "Dr Yusuf Chaudhary",
      notes: "'him' is Satan, from 236.",
      terms: [
        {
          slug: "nafs",
          rendering: "the ego",
        },
      ],
    },
  },
  {
    id: "hikmah-238",
    number: 238,
    pages: [53],
    arabic:
      "مَنْ أثْبَتَ لِنَفْسِهِ تَواضُعاً فَهُوَ المُتَكَبِّرُ حَقّاً. إذْ لَيْسَ التَّواضُعُ إلّا عَنْ رِفْعَهٍ. فَمَتى أثْبَتَّ لِنَفْسِكَ تَواضُعاً فَأنْتَ المُتَكَبِّرُ حَقّاً.",
    english: {
      text: "Whoever ascribes humility to themselves is truly arrogant, for humility can only come down from a height. So whenever you ascribe humility to yourself, you are truly arrogant.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "tawadu",
          rendering: "humility",
        },
        {
          slug: "mutakabbir",
          rendering: "arrogant",
        },
      ],
    },
  },
  {
    id: "hikmah-239",
    number: 239,
    pages: [53],
    arabic:
      "لَيْسَ المُتَواضعُ الَّذي إذا تَواضَعَ رَأى أنَّهُ فَوْقَ ما صَنَعَ. وَلكِنَّ المُتَواضعَ الَّذي إذا تَواضَعَ رَأى أنَّهُ دُونَ ما صَنَعَ.",
    english: {
      text: "The humble are not those who, when they humble themselves, see themselves as above what they have done; the humble are those who, when they humble themselves, see themselves as beneath what they have done.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "mutawadi",
          rendering: "the humble",
        },
      ],
    },
  },
  {
    id: "hikmah-240",
    number: 240,
    pages: [53],
    arabic: "التَّواضُعُ الحَقيقيُّ هُوَ ما كانَ ناشِئاً عَنْ شُهودِ عَظَمَتِهِ وَتَجَلّي صِفَتِهِ.",
    english: {
      text: "True humility is that which arises from witnessing His majesty and the self-disclosure (tajallī) of His attribute.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "tawadu",
          rendering: "humility",
        },
        {
          slug: "tajalli",
          rendering: "self-disclosure",
        },
      ],
    },
  },
  {
    id: "hikmah-241",
    number: 241,
    pages: [53],
    arabic: "لا يُخْرِجُكَ عَنِ الوَصْفِ إلا شُهودُ الوَصْفِ.",
    english: {
      text: "Nothing takes you out of your own attribute but witnessing His attribute.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "The Arabic has only al-waṣf twice; 'your own' and 'His' are supplied from the commentarial reading.",
      terms: [
        {
          slug: "wasf",
          rendering: "attribute",
        },
      ],
    },
  },
  {
    id: "hikmah-242",
    number: 242,
    pages: [53],
    arabic:
      "المُؤْمِنُ يَشْغَلُهُ الثَّناءُ عَلى اللهِ عَنْ أنْ يَكونَ لِنَفْسِهِ شاكِراً. وَتَشْغَلُهُ حُقوقُ اللهِ عَنْ أنْ يَكونَ لِحُظوظِهِ ذاكِراً.",
    english: {
      text: "The believer is so taken up with praising Allah that they do not thank themselves, and so taken up with Allah's rights that they do not remember their own interests.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "huzuz",
          rendering: "their own interests",
        },
      ],
    },
  },
  {
    id: "hikmah-243",
    number: 243,
    pages: [54],
    arabic:
      "لَيْسَ المُحِبُّ الَّذي يَرْجو مِنْ مَحْبوبِهِ عِوَضاً أوْ يَطْلُبُ مِنهُ غَرَضاً، فَإنَّ المُحِبَّ مَنْ يَبْذُلُ لَكَ، لَيْسَ المُحِبُّ مَنْ تَبْذُلُ لَهُ.",
    english: {
      text: "The lover is not one who hopes for recompense from their beloved or seeks some aim from them. The lover is the one who gives to you; the lover is not the one to whom you give.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "muhibb",
          rendering: "the lover",
        },
      ],
    },
  },
  {
    id: "hikmah-244",
    number: 244,
    pages: [54],
    arabic:
      "لَوْلا مَيادينُ النُّفوسِ ما تَحَقَّقَ سَيْرُ السّائِرينَ. إذْ لا مَسافَةَ بَيْنَكَ وَبَيْنَهُ حَتى تَطْوِيَها رِحْلَتُكَ. وَلا قَطيعَةَ بَيْنَكَ وَبَيْنَهُ تَمْحُوهَا وُصْلَتُكَ.",
    english: {
      text: "Were it not for the arenas of the ego (nufūs),\nthe journey of those journeying would not take place.\nNo distance lies between you and Him\nfor your travelling to fold up,\nand no breach lies between you and Him\nfor your union (wuṣla) to mend.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "mayadin-al-nufus",
          rendering: "the arenas of the ego",
        },
        {
          slug: "sairin",
          rendering: "those journeying",
        },
        {
          slug: "wusla",
          rendering: "union",
        },
      ],
    },
  },
  {
    id: "hikmah-245",
    number: 245,
    pages: [54],
    arabic:
      "جَعَلَكَ في العالَمِ المُتَوَسِّطِ بَينَ مُلْكِهِ وَمَلَكوتِهِ لِيُعَلِّمَكَ جَلالَةَ قَدْرِكَ بَيْنَ مَخْلوقاتِهِ، وَأنَّكَ جَوْهَرَةٌ تَنْطَوي عَلَيْكَ أصْدافُ مُكَوَّناتِهِ.",
    english: {
      text: "He placed you in the intermediate world between His visible kingdom (mulk) and His unseen dominion (malakūt) to teach you how lofty your rank is among His creatures, and that you are a pearl enfolded in the shells of His created things.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "mulk",
          rendering: "visible kingdom",
        },
        {
          slug: "malakut",
          rendering: "unseen dominion",
        },
        {
          slug: "mukawwanat",
          rendering: "created things",
        },
      ],
    },
  },
  {
    id: "hikmah-246",
    number: 246,
    pages: [54],
    arabic: "إنَّما وَسِعَكَ الكَونُ مِنْ حَيْثُ جُثْمانِيَّتُكَ وَلَمْ يَسَعْكَ مِنْ حَيْثُ ثُبوتِ رُوحانيَّتِكَ.",
    english: {
      text: "The created world contains you only in respect of your bodily nature; it does not contain you in respect of the reality of your spiritual nature.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "kawn",
          rendering: "the created world",
        },
        {
          slug: "juthmaniyya",
          rendering: "bodily nature",
        },
        {
          slug: "ruhaniyya",
          rendering: "spiritual nature",
        },
      ],
    },
  },
  {
    id: "hikmah-247",
    number: 247,
    pages: [54],
    arabic: "الكائِنُ في الكَونِ، وَلَمْ تُفْتَحْ لَهُ مَيادينُ الغُيوبِ، مَسْجونٌ بِمُحيطاتِهِ، وَمَحْصورٌ في هَيْكَلِ ذاتِهِ.",
    english: {
      text: "Whoever is in the created world without the fields of the unseen being opened to them is imprisoned by what surrounds them and confined in the frame of their own self.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "kawn",
          rendering: "the created world",
        },
        {
          slug: "ghuyub",
          rendering: "the unseen",
        },
        {
          slug: "haykal",
          rendering: "frame",
        },
      ],
    },
  },
  {
    id: "hikmah-248",
    number: 248,
    pages: [55],
    arabic: "أنْتَ مَعَ الأكْوانِ ما لَمْ تَشْهَدِ المُكَوِّنَ، فَإذا شَهِدْتَهُ كانَتِ الأكْوانُ مَعَكَ.",
    english: {
      text: "Until you witness their Creator, you are with created things; once you witness Him, they are with you.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "akwan",
          rendering: "created things",
        },
        {
          slug: "mukawwin",
          rendering: "their Creator",
        },
      ],
    },
  },
  {
    id: "hikmah-249",
    number: 249,
    pages: [55],
    arabic:
      "لا يَلْزَمُ مِنْ ثُبوتِ الخُصوصِيَّةِ عَدَمُ وَصْفِ البَشَرِيَّةِ، إنَّما مَثَلُ الخُصوصِيَّةِ كَإشْراقِ شَمْسِ النَّهارِ ظَهَرَتْ في الأُفُقِ وَلَيْسَتْ مِنْهُ. تارَةً تُشْرِقُ شُموسُ أوْصافِهِ عَلى لَيْلِ وُجودِكَ. وَتارَةً يَقْبِضُ ذلِكَ عَنْكَ فَيَرُدُّكَ إلى حُدودِكَ، فَالنَّهارُ لَيْسَ مِنْكَ وَإلَيْكَ، وَلكِنَّهُ وارِدٌ عَلَيْكَ.",
    english: {
      text: "The establishment of special election (khuṣūṣiyya)\ndoes not require the absence\nof the attributes of human nature (basharīya).\nSpecial election is like the shining of the daytime sun:\nit appears on the horizon but is not of it.\nAt times the suns of His attributes\nshine upon the night of your existence,\nand at times He withdraws that from you\nand returns you to your limits.\nSo the daylight does not come from you or belong to you;\nit arrives upon you.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "laysa minka wa-ilayka is compressed; read as 'neither originates in you nor returns to you as its own'.",
      terms: [
        {
          slug: "khususiyya",
          rendering: "special election",
        },
        {
          slug: "bashariya",
          rendering: "human nature",
        },
      ],
    },
  },
  {
    id: "hikmah-250",
    number: 250,
    pages: [56, 57],
    arabic:
      "دَلَّ بِوُجودِ آثارِهِ عَلى وُجودِ أسْمائِهِ، وبِوجودِ أسْمائِهِ عَلى ثُبوتِ أوْصافِهِ، وَبِثُبوتِ أوْصافِهِ عَلى وُجودِ ذاتِهِ إذْ مُحالٌ أنْ يَقومَ الوَصْفُ بِنَفْسِهِ. فأرْبابُ الجَذْبِ يَكْشِفُ لَهُمْ عَنْ كَمالِ ذاتِهِ، ثُمَّ يَرُدُّهُمْ إلى شُهودِ صِفاتِهِ، ثُمَّ يُرْجِعُهُمْ إلى التَّعَلُّقِ بأسْمائِهِ، ثُمَّ يَرُدُّهُمْ إلى شُهودِ آثارِهِ. وَالسّالِكونَ عَلى عَكْسِ هذا. فَنِهايَةُ السّالِكينَ بِدايَةُ المَجْذوبينَ وَبِدايَةُ السّالِكينَ نِهايَةُ المَجْذوبينَ لكِنْ لا بِمَعْنىً واحِدٍ فَرُبَّما التَقَيا في الطَّريقِ، هذا في تَرَقّيهِ وهذا في تَدَلّيهِ.",
    english: {
      text: "By the existence of His traces\nHe points to the existence of His names;\nby the existence of His names, to the reality of His attributes;\nand by the reality of His attributes,\nto the existence of His Essence,\nsince an attribute cannot subsist by itself.\nTo those drawn by divine attraction (jadhb)\nHe unveils the perfection of His Essence,\nthen returns them to witnessing His attributes,\nthen brings them back to attachment to His names,\nthen returns them to witnessing His traces.\nWayfarers go the opposite way.\nSo the end of the wayfarers\nis the beginning of those drawn (majdhūbūn),\nand the beginning of the wayfarers\nis the end of those drawn,\nthough not in the same sense.\nThey may meet on the path,\nthe one ascending and the other descending.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "athar",
          rendering: "traces",
        },
        {
          slug: "dhat",
          rendering: "Essence",
        },
        {
          slug: "jadhb",
          rendering: "divine attraction",
        },
        {
          slug: "majdhubun",
          rendering: "those drawn",
        },
        {
          slug: "salikun",
          rendering: "wayfarers",
        },
        {
          slug: "taraqqi-tadalli",
          rendering: "ascending / descending",
        },
      ],
    },
  },
  {
    id: "hikmah-251",
    number: 251,
    pages: [57],
    arabic:
      "لا يُعْلَمُ قَدْرُ أنْوارِ القُلوبَ والأسْرارَ إلّا في غَيْبِ المَلَكوتِ. كَما لا تَظْهَرُ أنْوارُ السَّماءِ إلّا في شَهادَةِ المُلْكِ.",
    english: {
      text: "The worth of the lights of hearts and innermost secrets is known only in the unseen dominion (malakūt), just as the lights of the sky appear only in the visible kingdom (mulk).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "asrar",
          rendering: "innermost secrets",
        },
        {
          slug: "malakut",
          rendering: "unseen dominion",
        },
        {
          slug: "mulk",
          rendering: "visible kingdom",
        },
      ],
    },
  },
  {
    id: "hikmah-252",
    number: 252,
    pages: [57],
    arabic: "وِجْدانُ ثَمَراتِ الطّاعاتِ عاجِلاً بَشائِرُ العامِلينَ بِوُجودِ الجَزاءِ عَلَيْها آجِلاً.",
    english: {
      text: "Finding the fruits of acts of obedience here and now is glad tidings to those who act that they will be rewarded for them hereafter.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "ajilan-ajilan",
          rendering: "here and now / hereafter",
        },
      ],
    },
  },
  {
    id: "hikmah-253",
    number: 253,
    pages: [57],
    arabic: "كَيْفَ تَطْلُبُ العِوَضَ عَلى عَمَلٍ هُوَ مُتَصَدِّقٌ بِهِ عَليكَ، أمْ كَيْفَ تَطْلُبُ الجَزاءَ عَلى صِدْقٍ هُوَ مُهْديهِ إلَيْكَ.",
    english: {
      text: "How can you seek recompense for a deed that He bestows on you as charity? Or how can you seek reward for a truthfulness that He gives to you as a gift?",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "iwad",
          rendering: "recompense",
        },
        {
          slug: "sidq",
          rendering: "truthfulness",
        },
      ],
    },
  },
  {
    id: "hikmah-254",
    number: 254,
    pages: [58],
    arabic:
      "قَوْمٌ تَسْبِقُ أنْوارُهُمْ أذْكارَهُمْ، وَقَوْمٌ تَسْبِقُ أذْكارُهُمْ أنْوارَهُمْ، وَقَوْمٌ تَتَساوى أذْكارُهُمْ وَأنْوارُهُمْ، وَقَوْمٌ لا أذْكارَ وَلا أنْوارَ. نَعوذُ بِاللهِ مِنْ ذلِكَ.",
    english: {
      text: "There are\npeople whose lights precede their remembrance (dhikr),\npeople whose remembrance precedes their lights,\npeople whose remembrance and lights are equal,\nand people who have neither remembrance nor lights.\nWe seek refuge in Allah from that.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "adhkar",
          rendering: "remembrance",
        },
      ],
    },
  },
  {
    id: "hikmah-255",
    number: 255,
    pages: [58],
    arabic:
      "ذاكِرٌ ذَكَرَ لِيَسْتَنيرَ قَلْبُهُ فَكانَ ذاكِراً، وَذاكِرٌ اسْتَنارَ قَلْبُهُ فَكانَ ذاكِراً، وَالَّذي اسْتَوَتْ أذْكارُهُ وَأنْوارُهُ فَبِذِكْرِهِ يُهْتَدى وَبِنورِهِ يُقْتَدى.",
    english: {
      text: "One remembers so that their heart may be illumined,\nand so is one who remembers;\nanother, whose heart has been illumined,\nis thereby one who remembers.\nAs for the one whose remembrance and lights are equal,\nby their remembrance others are guided\nand by their light others follow.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "The final passives (yuhtadā, yuqtadā) are impersonal; read as others being guided and following.",
      terms: [
        {
          slug: "dhakir",
          rendering: "one who remembers",
        },
      ],
    },
  },
  {
    id: "hikmah-256",
    number: 256,
    pages: [58],
    arabic: "ما كانَ ظَاهِرُ ذِكرٍ إلا عَنْ باطِنِ شُهودٍ وَفِكْرٍ.",
    english: {
      text: "No outward remembrance (dhikr) arises except from inward witnessing and reflection (fikr).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "dhikr",
          rendering: "remembrance",
        },
        {
          slug: "shuhud",
          rendering: "witnessing",
        },
        {
          slug: "fikr",
          rendering: "reflection",
        },
      ],
    },
  },
  {
    id: "hikmah-257",
    number: 257,
    pages: [58],
    arabic: "أشْهَدَكَ مِنْ قَبْلِ أنْ يَسْتَشْهِدَكَ فَنَطَقَتْ بِإلهيَّتِهِ الظَّواهِرُ، وَتَحَقَّقَتْ بأَحَدِيَّتِهِ القُلْوبُ والسَّرائِرُ.",
    english: {
      text: "He had you witness before asking you to testify, so outward forms spoke of His divinity, and hearts and innermost beings (sarāʾir) realised His Oneness (aḥadiyya).",
      translator: "Dr Yusuf Chaudhary",
      notes: "Alludes to the primordial covenant, Qurʾān 7:172.",
      terms: [
        {
          slug: "sarair",
          rendering: "innermost beings",
        },
        {
          slug: "ahadiyya",
          rendering: "Oneness",
        },
      ],
    },
  },
  {
    id: "hikmah-258",
    number: 258,
    pages: [59],
    arabic:
      "أكْرَمَكَ اللهُ بِكراماتٍ ثَلاثٍ: جَعَلَكَ ذاكِراً لَهُ، وَلَوْلا فَضْلُهُ لَمْ تَكُنْ أهْلاً لِجَرَيانِ ذِكْرِهِ عَلَيْكَ، وَجَعَلَكَ مَذْكوراً بِهِ، إذْ حَقَّقَ نِسْبَتَهُ لَدَيْكَ، وَجَعَلَكَ مَذْكوراً عِنْدَهُ فَتَمَّمَ نِعْمَتَهُ عَلَيْكَ.",
    english: {
      text: "Allah has honoured you with three honours (karāmāt).\nHe made you one who remembers Him;\nhad it not been for His bounty,\nyou would have had no claim\nto His remembrance flowing from you.\nHe made you known by that remembrance,\nsince He confirmed your belonging to Him.\nLastly, He made you remembered in His presence,\ncompleting His blessing upon you.",
      translator: "Dr Yusuf Chaudhary",
      notes:
        "madhkūran bihi and ḥaqqaqa nisbatahu ladayka are compressed. Read as: people know and mention you as one of His, because He has confirmed your affiliation to Him. karāmāt here means honours, not marvels.",
      terms: [
        {
          slug: "karamat",
          rendering: "honours",
        },
        {
          slug: "dhakir-madhkur",
          rendering: "one who remembers / one remembered",
        },
        {
          slug: "nisba",
          rendering: "belonging",
        },
      ],
    },
  },
  {
    id: "hikmah-259",
    number: 259,
    pages: [59],
    arabic: "رُبَّ عُمُرٍ اتَّسَعَتْ آمادُهُ وَقَلَّتْ أمْدادُهُ، وَرُبَّ عُمُرٍ قَليلَةٌ آمادُهُ كَثيرَةٌ أمْدادُهُ.",
    english: {
      text: "Many a life has stretched over long years yet had little divine support; and many a life has been short in years yet had abundant support.",
      translator: "Dr Yusuf Chaudhary",
      notes: "The pun āmād / amdād cannot be kept.",
      terms: [
        {
          slug: "amad-amdad",
          rendering: "years / support",
        },
      ],
    },
  },
  {
    id: "hikmah-260",
    number: 260,
    pages: [59],
    arabic:
      "مَنْ بُورِكَ لَهُ في عُمُرِهِ أدْرَكَ في يَسيرٍ مِنَ الزَّمَنِ مِنْ مِنَنِ اللهِ تَعالى ما لا يَدْخُلُ تَحْتَ دَوائِرِ العِبارَةِ وَلا تَلْحَقُهُ الإشارَةِ.",
    english: {
      text: "Whoever is blessed in their lifetime attains in a short span such favours from Allah, exalted is He, as no expression can encompass and no allusion can reach.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "minan",
          rendering: "favours",
        },
        {
          slug: "ibara-ishara",
          rendering: "expression / allusion",
        },
      ],
    },
  },
  {
    id: "hikmah-261",
    number: 261,
    pages: [59],
    arabic: "الخِذْلانُ كُلُّ الخِذْلانِ أَنْ تَتَفَرَّغَ مِنْ الشَّواغِلِ ثُمَّ لا تَتَوَجَّهَ إلَيْهِ، وَتَقِلَّ عَوائِقُكَ ثُمَّ لا تَرْحَلَ إلَيْهِ.",
    english: {
      text: "Utter forsakenness (khidhlān) is to be free of distractions yet not turn to Him, and to have few hindrances yet not set out towards Him.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "khidhlan",
          rendering: "forsakenness",
        },
      ],
    },
  },
  {
    id: "hikmah-262",
    number: 262,
    pages: [59],
    arabic: "الفِكْرَةُ سَيْرُ القَلْبِ في مَيادينِ الأَغْيارِ.",
    english: {
      text: "Reflection (fikra) is the heart's journeying through the fields of things other than Him (aghyār).",
      translator: "Dr Yusuf Chaudhary",
      notes: "aghyār here means created things as objects of reflection, not distractions.",
      terms: [
        {
          slug: "fikra",
          rendering: "reflection",
        },
        {
          slug: "aghyar",
          rendering: "things other than Him",
        },
      ],
    },
  },
  {
    id: "hikmah-263",
    number: 263,
    pages: [60],
    arabic: "الفِكْرَةُ سِراجُ القَلْبِ، فَإذا ذَهَبَتْ فَلا إضاءَةَ لَهُ.",
    english: {
      text: "Reflection (fikra) is the heart's lamp; if it goes out, the heart has no light.",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "fikra",
          rendering: "reflection",
        },
      ],
    },
  },
  {
    id: "hikmah-264",
    number: 264,
    pages: [60],
    arabic:
      "الفِكْرَةُ فِكْرَتانِ: فِكْرَةُ تَصْديقٍ وَإيمانٍ، وَفِكْرَةُ شُهودٍ وَعِيانٍ. فَالأُولى لِأَرْبابِ الاعْتِبارِ، وَالثّانِيَةُ لِأَرْبابِ الشُّهودِ وَالاسْتِبْصارِ.",
    english: {
      text: "Reflection is of two kinds: the reflection of assent and faith, and the reflection of witnessing and direct vision (ʿiyān). The first belongs to people of consideration (iʿtibār); the second to people of witnessing and inner perception (istibṣār).",
      translator: "Dr Yusuf Chaudhary",
      terms: [
        {
          slug: "fikra",
          rendering: "reflection",
        },
        {
          slug: "iyan",
          rendering: "direct vision",
        },
        {
          slug: "itibar",
          rendering: "consideration",
        },
        {
          slug: "istibsar",
          rendering: "inner perception",
        },
      ],
    },
  },
] satisfies readonly HikmahInput[];
