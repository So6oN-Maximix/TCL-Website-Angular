export const COURT_TYPE = ["INTERIEUR", "EXTERIEUR"] as const;
export type CourtType = (typeof COURT_TYPE)[number];

export interface Court {
    id: number,
    name: string,
    type: CourtType
};