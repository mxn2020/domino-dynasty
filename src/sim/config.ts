import table from "../../config/table.json";
import texts from "../../config/texts_en.json";
import type { TableConfig, Texts } from "./types";

export function loadTable(): TableConfig {
  const data = table as TableConfig;
  if (data.dominoCount < 2 || data.flicks < 1) {
    throw new Error("Bad table config");
  }
  return data;
}

export function loadTexts(): Texts {
  const data = texts as Texts;
  if (!data.title) {
    throw new Error("Bad texts");
  }
  return data;
}
