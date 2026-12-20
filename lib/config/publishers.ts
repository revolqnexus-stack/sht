/**
 * Publishers shown on the site.
 *
 * `brief: true` are named in the client brief. The rest are major K–12 and
 * exam publishers whose books are common on school booklists in Andhra
 * Pradesh and Telangana; the client asked for them to be listed. They are
 * shown as names only (no logos, never "partners", A7), with a note that
 * availability is confirmed per title. TODO_CONTENT: owner to confirm the list.
 */
export type Publisher = {
  name: string;
  /** What the publisher is mostly known for on booklists. */
  focus: { en: string; te: string };
  brief?: boolean;
};

const school = { en: "School textbooks", te: "స్కూల్ పాఠ్యపుస్తకాలు" };
const english = { en: "English and literature", te: "ఇంగ్లీష్, సాహిత్యం" };
const exam = { en: "Competitive exams", te: "పోటీ పరీక్షలు" };
const practice = { en: "Workbooks and practice", te: "వర్క్‌బుక్స్, ప్రాక్టీస్" };

export const publishers: Publisher[] = [
  { name: "Oxford University Press", focus: school, brief: true },
  { name: "Orange Education", focus: school, brief: true },
  { name: "NCERT", focus: { en: "CBSE textbooks", te: "CBSE పాఠ్యపుస్తకాలు" } },
  {
    name: "SCERT Andhra Pradesh",
    focus: { en: "Government textbooks", te: "ప్రభుత్వ పాఠ్యపుస్తకాలు" },
  },
  {
    name: "Telugu Akademi",
    focus: { en: "Intermediate textbooks", te: "ఇంటర్మీడియట్ పాఠ్యపుస్తకాలు" },
  },
  { name: "Cambridge University Press", focus: english },
  { name: "Macmillan Education", focus: english },
  { name: "Pearson", focus: school },
  { name: "S. Chand", focus: school },
  { name: "Madhubun", focus: school },
  { name: "Rachna Sagar", focus: practice },
  { name: "Ratna Sagar", focus: school },
  { name: "Viva Education", focus: school },
  { name: "Collins", focus: english },
  { name: "Full Marks", focus: practice },
  { name: "Goyal Brothers Prakashan", focus: practice },
  { name: "Frank Brothers", focus: school },
  { name: "Arihant", focus: exam },
  { name: "MTG Learning Media", focus: exam },
  { name: "Laxmi Publications", focus: school },
];
