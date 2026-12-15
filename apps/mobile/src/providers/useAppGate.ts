import { useEffect } from "react";
import type { Href } from "expo-router";
import { useAuth } from "@/providers/AuthProvider";
import { useStore } from "@/lib/store";
import { introStore, loadIntroSeen, markIntroSeen } from "@/stores/intro";

export function useAppGate() {
    const { authState, isLoading } = useAuth();
    const introStatus = useStore(introStore, (s) => s.status);
    const introSeen = useStore(introStore, (s) => s.seen);

    const ready = !isLoading && introStatus === "ready";
    const loggedOut = authState === "Logged-Out";
    const verified = authState === "Signed-In-Email-Verified";
    const banned = authState === "Signed-In-Banned";
    const showIntro = loggedOut && !introSeen;

    const entryRoute: Href = showIntro ? "/welcome" : loggedOut ? "/login" : banned ? "/banned" : verified ? "/home" : "/verify-email";

    return { ready, showIntro, verified, banned, entryRoute };
}

export function useIntroFlag() {
    const { authState, isLoading } = useAuth();

    useEffect(() => {
        loadIntroSeen();
    }, []);

    useEffect(() => {
        if (!isLoading && authState !== "Logged-Out") markIntroSeen();
    }, [authState, isLoading]);
}
