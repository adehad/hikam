import type { ReviewQuestionsInput } from "../src/schema/review.ts";

export const reviewQuestions = {
  general: [
    {
      id: "sufi-capitalisation",
      topic: "convention",
      question:
        'Should "sufi" be capitalised on the site? The draft writes "Sufi" in the note to 77. The one sample of your prose that uses the word has it in lower case.',
      options: ["Sufi, capitalised", "sufi, lower case"],
    },
  ],
  aphorisms: {
    "3": {
      confidence: "medium",
      questions: [
        {
          id: "3-sawabiq",
          topic: "rendering",
          question:
            "How should sawābiq al-himam be read? The draft follows the commentators: the forceful, outstripping resolves of the spiritually powerful.",
          options: [
            '"The onrush of aspirations": sawābiq as resolves that surge ahead',
            '"Aspirations formed beforehand": sawābiq as prior in time, set before the decree unfolds',
            '"Even the foremost aspirations": sawābiq as highest in rank',
          ],
        },
      ],
    },
    "4": {
      confidence: "high",
      questions: [
        {
          id: "4-ghayruka",
          topic: "convention",
          question:
            "ghayruka means Allah. Should the English capitalise it, as it does the divine pronouns?",
          options: [
            '"another", lower case, leaving the referent implicit',
            '"Another", capitalised like He and Him',
            'Name the referent: "what Allah has taken on for you"',
          ],
        },
      ],
    },
    "21": {
      confidence: "medium",
      questions: [
        {
          id: "21-talab",
          topic: "rendering",
          question:
            "The four clauses turn on prepositions: ṭalabuka minhu, lahu, li-ghayrihi, min ghayrihi. The draft keeps them bare and parallel. Is the commentarial sense clear enough, or should it be glossed?",
          options: [
            "Keep the bare parallel English, and explain each clause in a note on the site",
            'Gloss within the text, for example "Your asking Him, as though He would not give unasked, is a suspicion of Him"',
            'Gloss only ṭalabuka lahu: "Your seeking Him, as though He were absent, ..."',
          ],
        },
      ],
    },
    "23": {
      confidence: "medium",
      questions: [
        {
          id: "23-furugh",
          topic: "rendering",
          question:
            "furūgh al-aghyār: is it the heart, or one's circumstances, that is to be emptied of distractions?",
          options: [
            '"wait for things other than Him to clear away", leaving both senses open',
            '"wait for your heart to be emptied of things other than Him"',
            '"wait for your circumstances to be free of distractions"',
          ],
        },
      ],
    },
    "29": {
      confidence: "medium",
      questions: [
        {
          id: "29-arafa-al-haqq",
          topic: "rendering",
          question:
            'ʿarafa al-ḥaqq li-ahlihi is compressed (literally "knew the Real, or the truth, for its people"). The draft renders it interpretively.',
          options: [
            '"has recognised the Real where it truly belongs"',
            '"has given the Real its due"',
            '"has acknowledged the truth as belonging to its rightful owner"',
          ],
        },
      ],
    },
    "36": {
      confidence: "medium",
      questions: [
        {
          id: "36-li-wujudihi",
          topic: "rendering",
          question:
            "How should li-wujūdihi be read in the second clause? The triad also echoes ʿilm, ʿayn and ḥaqq al-yaqīn: should the site say so?",
          options: [
            '"your non-existence before His existence", with a note on the triad',
            '"your non-existence because of His existence"',
            "Either reading, with no note on the triad",
          ],
        },
      ],
    },
    "46": {
      confidence: "low",
      questions: [
        {
          id: "46-maqamat-al-inzal",
          topic: "rendering",
          question:
            'maqāmāt al-inzāl is obscure. The draft reads it with the commentators as the stations in which Allah places the servant (inzāl, "causing to alight").',
          options: [
            '"the stations where one has been set down"',
            '"the stations of revelation", that is, realising the meanings sent down',
            "Leave maqāmāt al-inzāl in transliteration, with both readings in a note",
          ],
        },
      ],
    },
    "74": {
      confidence: "medium",
      questions: [
        {
          id: "74-ghina",
          topic: "rendering",
          question:
            'al-ghinā bihi ʿanhā: is "through Him, freedom from reliance on it" the right sense? The closing phrase echoes Qurʾān 31:20: should the site mark it?',
          options: [
            '"through Him, freedom from reliance on it", with the 31:20 reference in a note',
            '"independence from it through Him"',
            '"contentment with Him rather than with it"',
          ],
        },
      ],
    },
    "77": {
      confidence: "medium",
      questions: [
        {
          id: "77-ishara",
          topic: "rendering",
          question:
            "ishāra is the Sufi language of hint and pointing, as against plain statement (ʿibāra). Which English word?",
          options: ['"allusion"', '"pointing"', '"indication"'],
        },
      ],
    },
    "99": {
      confidence: "medium",
      questions: [
        {
          id: "99-asbab",
          topic: "rendering",
          question:
            "asbāb here means the hardships and needs that befall a person, not the means of livelihood as in 2. Which English word?",
          options: ['"the occasions that befall you"', '"circumstances"', '"causes"'],
        },
      ],
    },
    "108": {
      confidence: "medium",
      questions: [
        {
          id: "108-khususiyya",
          topic: "rendering",
          question:
            'Is "special election" right for khuṣūṣiyya, and does the second clause read clearly? Commentators apply it to the saints and prophets, whose election is hidden by their ordinary humanity.',
          options: [
            '"the secret of special election"; "appeared in the majesty of Lordship through the display of servanthood"',
            '"the secret of special favour"',
            'Second clause as "made the majesty of Lordship manifest by making servanthood manifest"',
          ],
        },
      ],
    },
    "112": {
      confidence: "medium",
      questions: [
        {
          id: "112-yukhlafu",
          topic: "rendering",
          question:
            "mā lā yukhlafu wujūduhu: the draft reads it as what cannot be replaced, since a litany missed in this world cannot be performed in the next.",
          options: [
            '"that which, once gone, cannot be made up"',
            '"that whose existence cannot be replaced"',
            '"that which has no substitute"',
          ],
        },
      ],
    },
    "120": {
      confidence: "medium",
      questions: [
        {
          id: "120-musafat",
          topic: "rendering",
          question:
            "muṣāfāt is mutual sincerity and purity of love between servant and Lord; amdād are literally supplies or reinforcements. Which renderings?",
          options: [
            '"pure exchange" and "blessings"',
            '"mutual sincerity" and "blessings"',
            '"pure exchange" and "supplies of grace"',
          ],
        },
      ],
    },
    "121": {
      confidence: "medium",
      questions: [
        {
          id: "121-murib",
          topic: "rendering",
          question:
            "murīb is ambiguous: one in doubt, or one who is suspect. The draft reads it as one unsure of their sincerity, who should be content to escape blame.",
          options: [
            '"one who doubts their own sincerity"',
            '"one who is under suspicion"',
            '"the doubter", leaving the object open',
          ],
        },
      ],
    },
    "139": {
      confidence: "medium",
      questions: [
        {
          id: "139-batin-zahir",
          topic: "rendering",
          question: "How should the divine names al-Bāṭin and al-Ẓāhir (Qurʾān 57:3) be rendered?",
          options: [
            '"the Hidden" and "the Manifest"',
            '"the Inward" and "the Outward"',
            '"the Concealed" and "the Evident"',
          ],
        },
      ],
    },
    "206": {
      confidence: "medium",
      questions: [
        {
          id: "206-tamlahu",
          topic: "arabic-reading",
          question:
            'The print reads تَمْلأهُ, with tāʾ ("you fill it", or a misprint); this was checked against the page. The standard text has يَمْلَأْهُ ("He fills it"). The Arabic on the site keeps the print; the English follows the standard text.',
          options: [
            "Keep the printed Arabic, translate the standard text, and explain the difference in a note",
            "Correct the Arabic to يَمْلَأْهُ",
            'Translate the print: "and you will fill it"',
          ],
        },
      ],
    },
    "208": {
      confidence: "medium",
      questions: [
        {
          id: "208-huquq-al-awqat",
          topic: "arabic-reading",
          question:
            'The print reads حُقوقٌ في الأوْقاتِ in both clauses; this was checked against the page. The standard text reads the second as وَحُقوقُ الأوْقاتِ ("the duties of the times themselves"), which the contrast needs. The Arabic on the site keeps the print; the English follows the standard text. ghayrihi is read as "another moment".',
          options: [
            "Keep the printed Arabic, translate the standard text, and explain the difference in a note",
            "Correct the Arabic to وَحُقوقُ الأوْقاتِ",
            'Translate the print, with both clauses as "duties within times"',
          ],
        },
      ],
    },
    "228": {
      confidence: "medium",
      questions: [
        {
          id: "228-this-world",
          topic: "rendering",
          question:
            'The Arabic has only the feminine pronoun -hā, understood by the commentators as al-dunyā. The draft supplies "this world".',
          options: [
            'Supply "this world" silently',
            'Supply it in square brackets: "[this world]"',
            'Keep the pronoun ("its beginnings", "it") and name the referent in a note',
          ],
        },
      ],
    },
    "229": {
      confidence: "medium",
      questions: [
        {
          id: "229-this-world",
          topic: "rendering",
          question:
            'As in 228, "this world" is supplied for -hā. Here aghyār may also carry its other sense, "vicissitudes, changes".',
          options: [
            '"this world" supplied; aghyār as "things other than Him"',
            '"this world" supplied; aghyār as "vicissitudes"',
            '"[this world]" in brackets, with either sense of aghyār',
          ],
        },
      ],
    },
    "241": {
      confidence: "medium",
      questions: [
        {
          id: "241-wasf",
          topic: "rendering",
          question:
            'The Arabic has only al-waṣf twice. The draft supplies "your own" and "His" from the commentarial reading.',
          options: [
            '"your own attribute ... His attribute", supplied silently',
            'Supplied in brackets: "[your own] attribute ... [His] attribute"',
            'Literal, "the attribute ... the attribute", with the reading in a note',
          ],
        },
      ],
    },
    "249": {
      confidence: "medium",
      questions: [
        {
          id: "249-minka-wa-ilayka",
          topic: "rendering",
          question:
            'laysa minka wa-ilayka is compressed. The draft reads it as "neither originates in you nor returns to you as its own".',
          options: [
            '"does not come from you or belong to you"',
            '"is neither from you nor for you"',
            '"neither originates in you nor returns to you"',
          ],
        },
      ],
    },
    "255": {
      confidence: "medium",
      questions: [
        {
          id: "255-passives",
          topic: "rendering",
          question:
            'The closing passives yuhtadā and yuqtadā are impersonal. The draft names "others" as the subject.',
          options: [
            '"by their remembrance others are guided and by their light others follow"',
            '"by their remembrance guidance is found, and by their light they are followed"',
            '"by their remembrance one is guided, and by their light one is led"',
          ],
        },
      ],
    },
    "257": {
      confidence: "medium",
      questions: [
        {
          id: "257-ilahiyya-ahadiyya",
          topic: "rendering",
          question:
            'Are "divinity" for ilāhiyya and "Oneness" for aḥadiyya right? The aphorism alludes to the primordial covenant (Qurʾān 7:172): should the site say so?',
          options: [
            '"divinity" and "Oneness", with the 7:172 reference in a note',
            '"Godhood" and "Unicity"',
            '"divinity" and "Oneness", with no note',
          ],
        },
      ],
    },
    "258": {
      confidence: "medium",
      questions: [
        {
          id: "258-madhkuran-bihi",
          topic: "rendering",
          question:
            "madhkūran bihi and ḥaqqaqa nisbatahu ladayka are compressed. The draft reads them as people knowing and mentioning you as one of His, because He has confirmed your affiliation to Him. karāmāt here means honours, not marvels.",
          options: [
            '"one known through that remembrance, since He confirmed your belonging to Him"',
            '"one mentioned on account of Him, since He made your affiliation to Him real"',
            '"one remembered through Him, since He established your connection with Him"',
          ],
        },
      ],
    },
    "262": {
      confidence: "medium",
      questions: [
        {
          id: "262-aghyar",
          topic: "rendering",
          question:
            "aghyār here means created things as objects of reflection, not distractions. Keep the glossary rendering or vary it here?",
          options: [
            '"things other than Him", as elsewhere',
            '"created things"',
            '"the realms of otherness"',
          ],
        },
      ],
    },
  },
} satisfies ReviewQuestionsInput;
