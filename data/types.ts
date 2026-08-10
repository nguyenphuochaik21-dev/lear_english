/**
 * Kiểu dữ liệu seed - định dạng tuple compact để dễ duy trì.
 * Tuple: [word, meaningVi, partOfSpeech, phonetic, level, categorySlug, example, exampleVi, synonyms?, antonyms?]
 */
export type WordTuple = [
  word: string,
  meaningVi: string,
  partOfSpeech: string,
  phonetic: string,
  level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2",
  categorySlug: string,
  example: string,
  exampleVi: string,
  synonyms?: string,
  antonyms?: string,
];

export type Level = WordTuple[4];
