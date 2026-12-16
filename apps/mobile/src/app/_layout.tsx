import '../global.css';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { colors } from '@/theme';
import { AuthProvider } from '@/providers/AuthProvider';
import { ToastHost } from '@/components/primitives/Toast';
import { GameBootstrap } from '@/providers/GameBootstrap';
import { useAppGate, useIntroFlag } from '@/providers/useAppGate';
import { loadHapticsPreference } from '@/stores/haptics';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    return (
        <AuthProvider>
            <GameBootstrap />
            <RootNavigator />
            <ToastHost />
            <StatusBar style="light" />
        </AuthProvider>
    );
}

function RootNavigator() {
    useIntroFlag();
    const { ready, showIntro, verified, banned } = useAppGate();

    useEffect(() => {
        loadHapticsPreference();
    }, []);

    useEffect(() => {
        if (ready) SplashScreen.hide();
    }, [ready]);

    if (!ready) return null;

    return (
        <Stack
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
            }}
        >
            <Stack.Screen name="index" />
            <Stack.Protected guard={showIntro}>
                <Stack.Screen name="(onboarding)" />
            </Stack.Protected>
            <Stack.Protected guard={!verified && !banned}>
                <Stack.Screen name="(auth)" />
            </Stack.Protected>
            <Stack.Protected guard={banned}>
                <Stack.Screen name="banned" />
            </Stack.Protected>
            <Stack.Protected guard={verified}>
                <Stack.Screen name="(game)" />
            </Stack.Protected>
        </Stack>
    );
}
