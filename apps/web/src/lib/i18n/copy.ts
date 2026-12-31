import type { DarijaScript } from "@/types/tutor";

export const copy = {
  latin: {
    appName: "BoardProf Maroc",
    correct: "S7e7 lia",
    explain: "Chrahli",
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
    correct: "صحح ليا",
    explain: "شرح ليا",
    hint: "عطيني hint",
    similar: "عطيني تمرين كيف بحالو",
    why: "علاش",
    whereMistake: "فين الغلط",
    whatRight: "شنو صحيح",
    howFix: "كيفاش نصححو",
    unclearPhoto: "ماقريتش مزيان، عافاك عاود صور.",
  },
} as const;

export type AppCopy = (typeof copy)[DarijaScript];
