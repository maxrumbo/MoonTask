import type { Locale } from "@/types";
import { en, type Dictionary } from "./en";
import { id } from "./id";

export const dictionaries: Record<Locale, Dictionary> = { en, id };
export type { Dictionary };
