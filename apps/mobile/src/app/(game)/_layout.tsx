import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';
import { BottomTabBar, type BottomTabBarProps } from 'expo-router/tabs';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import type { ColorValue } from 'react-native';
import { router } from 'expo-router';
import { ActiveTaskBanner } from '@/components/game/ActiveTaskBanner';
import { NotificationHost } from '@/components/game/notifications/NotificationHost';
import { CompactToastHost } from '@/components/primitives/CompactToast';

function iconColor(color: ColorValue | null) {
    return typeof color === 'string' ? color : colors.textMuted;
}

const tabIcon =
    (name: React.ComponentProps<typeof FontAwesome>['name']) =>
    ({ color }: { color: ColorValue | null }) =>
        <FontAwesome name={name} color={iconColor(color)} size={22} />;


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
    const insets = useSafeAreaInsets();

    return (
        <>
        <NotificationHost />
        <Tabs
            tabBar={(props) => <TabBarWithBanner {...props} />}
            screenOptions={{
                headerShown: false,
                sceneStyle: { backgroundColor: colors.background },
                popToTopOnBlur: true,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textMuted,
                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopColor: colors.border,
                    borderTopWidth: StyleSheet.hairlineWidth,
                    height: 88 + insets.bottom,
                    paddingTop: 8,
                    paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
                    elevation: 0,
                },
                tabBarLabelStyle: { fontSize: 12, fontWeight: '600', marginTop: 2 },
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
            <Tabs.Screen name="leaderboard" options={{ title: 'Ranks', tabBarIcon: tabIcon('trophy') }} />
            <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: tabIcon('cog') }} />
        </Tabs>
        </>
    );
}
