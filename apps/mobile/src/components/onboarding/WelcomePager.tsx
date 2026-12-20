import { useRef, useState } from "react";
import { Pressable, Text, useWindowDimensions, View, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import Animated, { useAnimatedScrollHandler, useSharedValue } from "react-native-reanimated";
import { router, type Href } from "expo-router";
import { Screen } from "@/components/primitives/Screen";
import { Button } from "@/components/primitives/Button";
import { markIntroSeen } from "@/stores/intro";
import { haptics } from "@/lib/haptics";
import { WELCOME_SLIDES } from "./slides";
import { WelcomeSlide } from "./WelcomeSlide";
import { PagerDots } from "@/components/primitives/PagerDots";

const MAX_CONTENT_WIDTH = 480;

export function WelcomePager() {
    const { width: windowWidth } = useWindowDimensions();
    const width = Math.min(windowWidth, MAX_CONTENT_WIDTH);
    const scrollRef = useRef<Animated.ScrollView>(null);
    const scrollX = useSharedValue(0);
    const [page, setPage] = useState(0);

    const lastPage = WELCOME_SLIDES.length - 1;
    const onLastPage = page === lastPage;

    const onScroll = useAnimatedScrollHandler((event) => {
        scrollX.value = event.contentOffset.x;
    });

    const onMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) =>
        setPage(Math.round(event.nativeEvent.contentOffset.x / width));

    const goTo = (index: number) => {
        scrollRef.current?.scrollTo({ x: index * width, animated: true });
        setPage(index);
    };

    const finish = (href: Href) => {
        router.replace(href);
        markIntroSeen();
    };

    return (
        <Screen padded={false} className="items-center">
            <View className="flex-1 w-full" style={{ maxWidth: MAX_CONTENT_WIDTH }}>
                <View className="h-12 flex-row items-center justify-end px-4">
                    {!onLastPage && (
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Skip introduction"
                            hitSlop={12}
                            onPress={() => {
                                haptics.tap();
                                goTo(lastPage);
                            }}
                        >
                            <Text className="text-textMuted font-semibold">Skip</Text>
                        </Pressable>
                    )}
                </View>

                <Animated.ScrollView
                    ref={scrollRef}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    scrollEventThrottle={16}
                    onScroll={onScroll}
                    onMomentumScrollEnd={onMomentumEnd}
                    className="flex-1"
                >
                    {WELCOME_SLIDES.map((slide) => (
                        <WelcomeSlide key={slide.key} slide={slide} width={width} />
                    ))}
                </Animated.ScrollView>

                <View className="gap-6 px-6 pb-4 pt-2">
                    <PagerDots count={WELCOME_SLIDES.length} width={width} scrollX={scrollX} />
                    {onLastPage ? (
                        <View className="gap-2">
                            <Button title="Get started" size="lg" fullWidth onPress={() => finish("/signup")} />
                            <Button title="I already have an account" variant="ghost" fullWidth onPress={() => finish("/login")} />
                        </View>
                    ) : (
                        <Button title="Next" size="lg" fullWidth onPress={() => goTo(page + 1)} />
                    )}
                </View>
            </View>
        </Screen>
    );
}
