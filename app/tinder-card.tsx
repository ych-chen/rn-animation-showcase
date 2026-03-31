/**
 * Tinder 风格滑动卡片
 *
 * 原理：PanGesture 驱动 translateX/translateY/rotation，使用 useAnimatedStyle 实时更新；
 *       松手后根据水平偏移判断是否超过阈值，超阈用 withSpring 弹飞出屏，否则弹回原位。
 *       底层卡片通过 scale + opacity 模拟景深，顶层卡片滑出后自动切换下一张。
 *
 * 适用场景：社交匹配、图片筛选、问卷调查、快速决策类交互
 */
import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
// 滑动判定阈值（水平偏移超过此值即判定为滑走）
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.35;
// 弹飞动画配置
const FLING_SPRING = { damping: 18, stiffness: 120 };
// 回弹动画配置
const SNAP_SPRING = { damping: 20, stiffness: 200 };

// 模拟卡片数据（至少5张）
const CARD_DATA = [
  { id: 1, bg: '#e74c3c', label: 'Ruby', emoji: '🔴' },
  { id: 2, bg: '#3498db', label: 'Sapphire', emoji: '🔵' },
  { id: 3, bg: '#2ecc71', label: 'Emerald', emoji: '🟢' },
  { id: 4, bg: '#f39c12', label: 'Amber', emoji: '🟠' },
  { id: 5, bg: '#9b59b6', label: 'Amethyst', emoji: '🟣' },
  { id: 6, bg: '#1abc9c', label: 'Jade', emoji: '💚' },
];

interface CardItemProps {
  item: (typeof CARD_DATA)[number];
  index: number;
  isTop: boolean;
  onSwipeComplete: () => void;
}

const CardItem: React.FC<CardItemProps> = ({ item, index, isTop, onSwipeComplete }) => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  // 松手后调用 JS 侧切换卡片
  const triggerNext = () => onSwipeComplete();

  const pan = Gesture.Pan()
    .enabled(isTop)
    .onUpdate((e) => {
      translateX.value = e.translationX;
      translateY.value = e.translationY;
    })
    .onEnd(() => {
      const shouldSwipe = Math.abs(translateX.value) > SWIPE_THRESHOLD;
      if (shouldSwipe) {
        // 弹飞方向：沿当前偏移方向飞出
        const dir = translateX.value > 0 ? 1 : -1;
        translateX.value = withSpring(
          dir * SCREEN_WIDTH * 1.5,
          FLING_SPRING,
          (finished) => {
            if (finished) {
              // 重置位置并通知切换
              translateX.value = 0;
              translateY.value = 0;
              runOnJS(triggerNext)();
            }
          },
        );
        translateY.value = withSpring(translateY.value * 2, FLING_SPRING);
      } else {
        // 弹回原位
        translateX.value = withSpring(0, SNAP_SPRING);
        translateY.value = withSpring(0, SNAP_SPRING);
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    // 旋转角度随水平偏移变化，最大 ±15°
    const rotation = interpolate(
      translateX.value,
      [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
      [-15, 0, 15],
      Extrapolation.CLAMP,
    );
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotation}deg` },
      ],
    };
  });

  // 底层卡片景深：越靠后越小越透明
  const behindStyle = useAnimatedStyle(() => {
    if (isTop) return {};
    const scale = 0.92 + index * 0.02; // 0.92, 0.94, 0.96 …
    const opacity = 0.5 + index * 0.1;
    return {
      transform: [{ scale }],
      opacity,
    };
  });

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={[
          styles.card,
          { backgroundColor: item.bg },
          isTop ? animatedStyle : behindStyle,
        ]}
      >
        <Text style={styles.emoji}>{item.emoji}</Text>
        <Text style={styles.label}>{item.label}</Text>
        <Text style={styles.hint}>{isTop ? '← 左右滑动 →' : ''}</Text>
      </Animated.View>
    </GestureDetector>
  );
};

export default function TinderCardScreen() {
  // 只保留剩余卡片（已滑走的从头部移除）
  const [cards, setCards] = useState(CARD_DATA);

  const handleSwipeComplete = () => {
    setCards((prev) => (prev.length > 1 ? prev.slice(1) : CARD_DATA));
  };

  return (
    <GestureHandlerRootView style={styles.root}>
      <View style={styles.container}>
        <Text style={styles.title}>Tinder Card</Text>
        {/* 渲染卡片栈：底层先渲染，顶层最后渲染盖在上面 */}
        {cards.map((item, i) => {
          const isTop = i === 0;
          return (
            <CardItem
              key={`${item.id}-${cards.length}`}
              item={item}
              index={i}
              isTop={isTop}
              onSwipeComplete={handleSwipeComplete}
            />
          );
        })}
      </View>
    </GestureHandlerRootView>
  );
}

const CARD_W = SCREEN_WIDTH * 0.82;
const CARD_H = CARD_W * 1.3;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0f0f1a' },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    position: 'absolute',
    top: 64,
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },
  card: {
    position: 'absolute',
    width: CARD_W,
    height: CARD_H,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  emoji: { fontSize: 64, marginBottom: 12 },
  label: { fontSize: 28, fontWeight: '700', color: '#fff' },
  hint: { fontSize: 14, color: 'rgba(255,255,255,0.6)', marginTop: 16 },
});
