import type { SourceInput } from "../src/schema/source.ts";

/** Works cited on the Author, Works and Commentators pages, each listed once. */
export const sources = [
  {
    id: "brockelmann",
    short: "Brockelmann",
    citation: "C. Brockelmann, *Geschichte der arabischen Litteratur*.",
  },
  {
    id: "buti-hadha-walidi",
    short: "al-Būṭī, *Hādhā wālidī*",
    citation: "al-Būṭī, *Hādhā wālidī*.",
  },
  {
    id: "buti-sharh",
    short: "al-Būṭī, *Sharḥ wa-taḥlīl*",
    citation: "al-Būṭī, *al-Ḥikam al-ʿAṭāʾiyya: sharḥ wa-taḥlīl*.",
  },
  {
    id: "danner",
    short: "Danner",
    citation: "V. Danner, introduction to *The Book of Wisdom* (New York, 1978).",
  },
  {
    id: "de-jong",
    short: "de Jong",
    citation:
      "F. de Jong, *Ṭuruq and Ṭuruq-linked Institutions in Nineteenth Century Egypt* (Leiden, 1978).",
  },
  {
    id: "ibn-ajiba-fahrasa",
    short: "Ibn ʿAjība",
    citation: "Ibn ʿAjība, *Fahrasa*.",
  },
  {
    id: "ibn-ata-allah-lataif",
    short: "Ibn ʿAṭāʾ Allāh",
    citation: "Ibn ʿAṭāʾ Allāh, *Laṭāʾif al-minan*.",
  },
  {
    id: "ibn-hajar-durar",
    short: "Ibn Ḥajar",
    citation: "Ibn Ḥajar al-ʿAsqalānī, *al-Durar al-kāmina*.",
  },
  {
    id: "jabarti",
    short: "al-Jabartī",
    citation: "ʿAbd al-Raḥmān al-Jabartī, *ʿAjāʾib al-āthār*.",
  },
  {
    id: "kahhala",
    short: "Kaḥḥāla",
    citation: "ʿUmar Riḍā Kaḥḥāla, *Muʿjam al-muʾallifīn*.",
  },
  {
    id: "makhluf",
    short: "Makhlūf",
    citation: "Muḥammad Makhlūf, *Shajarat al-nūr al-zakiyya*.",
  },
  {
    id: "michon-autobiography",
    short: "Michon, *Autobiography*",
    citation:
      "J.-L. Michon, *The Autobiography (Fahrasa) of a Moroccan Soufi* (Louisville: Fons Vitae).",
  },
  {
    id: "michon-soufi",
    short: "Michon, *Le soufi marocain*",
    citation: "J.-L. Michon, *Le soufi marocain Aḥmad Ibn ʿAjība et son Miʿrāj* (Paris, 1973).",
  },
  {
    id: "muradi-silk",
    short: "al-Murādī",
    citation: "al-Murādī, *Silk al-durar fī aʿyān al-qarn al-thānī ʿashar*.",
  },
  {
    id: "nwyia-ibn-abbad",
    short: "Nwyia, *Ibn ʿAbbād*",
    citation:
      "P. Nwyia, *Ibn ʿAbbād de Ronda (1332–1390): un mystique prédicateur à la Qarawīyīn de Fès* (Beirut, 1961).",
  },
  {
    id: "nwyia-ibn-ata-allah",
    short: "Nwyia, *Ibn ʿAṭāʾ Allāh*",
    citation:
      "P. Nwyia, *Ibn ʿAṭāʾ Allāh et la naissance de la confrérie šāḏilite* (Beirut, 1972).",
  },
  {
    id: "renard",
    short: "Renard",
    citation: "J. Renard, *Ibn ʿAbbād of Ronda: Letters on the Sufi Path* (New York, 1986).",
  },
  {
    id: "sakhawi-daw",
    short: "al-Sakhāwī",
    citation: "al-Sakhāwī, *al-Ḍawʾ al-lāmiʿ li-ahl al-qarn al-tāsiʿ*.",
  },
  {
    id: "sharnubi-sharh",
    short: "al-Sharnūbī",
    citation: "al-Sharnūbī, *Sharḥ al-Ḥikam al-ʿAṭāʾiyya*.",
  },
  {
    id: "sindi-sharh",
    short: "al-Sindī",
    citation:
      "Muḥammad Ḥayāt al-Sindī, *Sharḥ al-Ḥikam al-ʿAṭāʾiyya*, ed. Nizār Ḥammādī (Beirut: Muʾassasat al-Maʿārif, 1431/2010).",
    url: "https://archive.org/details/chorou7hikam",
  },
  {
    id: "taftazani",
    short: "al-Taftāzānī",
    citation: "Abū l-Wafā al-Taftāzānī, *Ibn ʿAṭāʾ Allāh al-Sakandarī wa-taṣawwufuhu*.",
  },
  {
    id: "zarruq-sharh",
    short: "Zarrūq",
    citation:
      "Aḥmad Zarrūq, *Sharḥ al-Ḥikam al-ʿAṭāʾiyya*, ed. ʿAbd al-Ḥalīm Maḥmūd (Cairo: Muʾassasat Dār al-Shaʿb, 1405/1985).",
    url: "https://archive.org/details/chorou7hikam",
  },
  {
    id: "zirikli",
    short: "al-Ziriklī",
    citation: "al-Ziriklī, *al-Aʿlām*.",
  },
] satisfies readonly SourceInput[];
