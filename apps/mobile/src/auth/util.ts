import { PublicUser } from "@/providers/AuthProvider";
import { AuthState, isBanned } from "@idlerpg/shared";

export function getAuthState(user: PublicUser | null): AuthState{
    if(!user) return "Logged-Out"
    if(isBanned(user)) return "Signed-In-Banned"
    if(user.emailVerifiedAt) return "Signed-In-Email-Verified"
    return "Signed-In-Email-Not-Verified"
}
