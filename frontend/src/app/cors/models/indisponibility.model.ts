import { Court } from "./court.model";
import { User } from "./user.model";

export interface Indisponibility {
    id: number,
    court: Court,
    startDate: Date,
    reason: String,
    user: User,
    createdAt: Date
}