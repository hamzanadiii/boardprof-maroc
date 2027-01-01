import type { DarijaScript } from "@/types/tutor";

export const copy = {
  latin: {
    appName: "BoardProf Maroc",
    correct: "S7e7 jawbi",
    explain: "Fhemni",
    hint: "3tini hint",
    similar: "3tini tamrin kif bhalou",
    why: "3lach",
    whereMistake: "Fin lghalat",
    whatRight: "Chno s7i7",
    howFix: "Kifach nse7ho",
    unclearPhoto: "Maqritch mzyan, 3afak 3awd sewwer.",
  },
  arabic: {
    appName: "BoardProf Maroc",
    correct: "صحّح جوابي",
    explain: "فهمني",
    hint: "عطيني تلميح",
    similar: "عطيني تمرين كيف بحالو",
    why: "علاش",
    whereMistake: "فين الغلط",
    whatRight: "شنو الصحيح",
    howFix: "كيفاش نصحّحو",
    unclearPhoto: "ماقريتش مزيان، عافاك عاود صوّر.",
  },
} as const;

export type AppCopy = (typeof copy)[DarijaScript];
