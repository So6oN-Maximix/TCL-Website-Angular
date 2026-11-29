import { User } from "./user.model";

export interface Team {
    id: number;
    name: string;
    category: string;
    division: string;
    captain: User;
    matchDay: string,
    isEngaged: boolean,
    members: User[]
}