import '../global.css';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { colors } from '@/theme';
import { AuthProvider } from '@/providers/AuthProvider';
import { ToastHost } from '@/components/primitives/Toast';
import { GameBootstrap } from '@/providers/GameBootstrap';
import { useAppGate, useIntroFlag } from '@/providers/useAppGate';
import { loadHapticsPreference } from '@/stores/haptics';
import { loadCompactToastsPreference, loadToastsPreference } from '@/stores/toasts';
import { loadPlayerCardExpanded } from '@/stores/playerCard';
import { loadGlobalEffectsExpanded } from '@/stores/globalEffectsCard';
import { loadLastViewedQuestTrack } from '@/stores/questView';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <KeyboardProvider statusBarTranslucent navigationBarTranslucent>
                <AuthProvider>
                    <GameBootstrap />
                    <RootNavigator />
                    <ToastHost />
                    <StatusBar style="light" />
                </AuthProvider>
            </KeyboardProvider>
        </GestureHandlerRootView>
    );
}

function RootNavigator() {
    useIntroFlag();
    const { ready, showIntro, verified, banned } = useAppGate();

    useEffect(() => {
        loadHapticsPreference();
        loadToastsPreference();
        loadCompactToastsPreference();
        loadPlayerCardExpanded();
        loadGlobalEffectsExpanded();
        loadLastViewedQuestTrack();
    }, []);

    useEffect(() => {
        if (ready) SplashScreen.hide();
    }, [ready]);

    if (!ready) return null;

    const entryGroup = showIntro ? '(onboarding)' : banned ? 'banned' : verified ? '(game)' : '(auth)';

    return (
        <Stack
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
            }}
        >
            <Stack.Screen name="index" />
            <Stack.Protected guard={showIntro} redirectTo={entryGroup}>
                <Stack.Screen name="(onboarding)" />
            </Stack.Protected>
            <Stack.Protected guard={!verified && !banned} redirectTo={entryGroup}>
                <Stack.Screen name="(auth)" />
            </Stack.Protected>
            <Stack.Protected guard={banned} redirectTo={entryGroup}>
                <Stack.Screen name="banned" />
            </Stack.Protected>
            <Stack.Protected guard={verified} redirectTo={entryGroup}>
                <Stack.Screen name="(game)" />
            </Stack.Protected>
        </Stack>
    );
}
