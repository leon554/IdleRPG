import { Stack } from 'expo-router';
import { colors } from '@/theme';
import { useAuth } from '@/providers/AuthProvider';

export default function AuthLayout() {
    const { authState } = useAuth();
    const loggedOut = authState === "Logged-Out";

    return (
        <Stack
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
            }}
        >
            <Stack.Protected guard={loggedOut} redirectTo="verify-email">
                <Stack.Screen name="login" />
                <Stack.Screen name="signup" />
                <Stack.Screen name="forgot-password" />
            </Stack.Protected>
            <Stack.Protected guard={!loggedOut} redirectTo="login">
                <Stack.Screen name="verify-email" />
            </Stack.Protected>
        </Stack>
    );
}
