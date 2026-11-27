import { Team } from "./team.model";

export type SectionRole = "DEVELOPPEUR" | "PRESIDENT" | "PRESIDENTE" | "VICE_PRESIDENT" | "VICE_PRESIDENTE" | "TRESORIER" | "TRESORIERE" | "SECRETAIRE" | "COACH" | "MEMBRE" | "VISITEUR";
export type GeneralRole = "ADMIN" | "MEMBRE" | "VISITEUR";

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  licence?: string;
  sexe?: string;
  role: SectionRole;
  cotisationPayed: boolean;
  memberSince: string;
  sectionId?: number;
  team?: Team | null;
}