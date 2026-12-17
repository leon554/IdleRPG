import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';
import { BottomTabBar, type BottomTabBarProps } from 'expo-router/tabs';
import { Platform, StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import type { ColorValue } from 'react-native';
import { router } from 'expo-router';
import { ActiveTaskBanner } from '@/components/game/ActiveTaskBanner';
import { NotificationHost } from '@/components/game/notifications/NotificationHost';
import { PushPromptModal } from '@/components/game/notifications/PushPromptModal';
import { CompactToastHost } from '@/components/primitives/CompactToast';
import { haptics } from '@/lib/haptics';
import { useNotificationTaps } from '@/hooks/useNotificationTaps';

function iconColor(color: ColorValue | null) {
    return typeof color === 'string' ? color : colors.textMuted;
}

const tabIcon = (name: React.ComponentProps<typeof FontAwesome>['name']) =>
    function TabIcon({ color }: { color: ColorValue | null }) {
        return <FontAwesome name={name} color={iconColor(color)} size={22} />;
    };


function TabBarWithBanner(props: BottomTabBarProps) {
    return (
        <View>
            <CompactToastHost />
            <ActiveTaskBanner />
            <BottomTabBar {...props} />
        </View>
    );
}

export default function GameLayout() {
    useNotificationTaps();
    return (
        <>
        <NotificationHost />
        <PushPromptModal />
        <Tabs
            tabBar={(props) => <TabBarWithBanner {...props} />}
            screenListeners={{ tabPress: () => haptics.selection() }}
            screenOptions={{
                headerShown: false,
                sceneStyle: { backgroundColor: colors.background },
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textMuted,
                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopColor: colors.border,
                    borderTopWidth: StyleSheet.hairlineWidth,
                    ...(Platform.OS === 'web' ? { height: 64, paddingTop: 6, paddingBottom: 8 } : null),
                    elevation: 0,
                },
                tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
            }}
            >
            <Tabs.Screen name="home"
                options={{ title: 'Home', tabBarIcon: tabIcon('home') }}
                listeners={({ navigation }) => ({
                    tabPress: (e) => {
                        if (navigation.isFocused()) {
                            e.preventDefault();
                            router.dismissTo('/home');
                        }
                    },
                })}
                />
            <Tabs.Screen name="inventory" options={{ title: 'Inventory', tabBarIcon: tabIcon('archive') }} />
            <Tabs.Screen name="market" options={{ title: 'Market', tabBarIcon: tabIcon('shopping-cart') }} />
            <Tabs.Screen name="leaderboard" options={{ title: 'Leaderboard', tabBarIcon: tabIcon('trophy') }} />
            <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: tabIcon('cog') }} />
        </Tabs>
        </>
    );
}
