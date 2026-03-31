/**
 * 滑入动效 (Slide In)
 *
 * 原理：通过 translateX / translateY 将元素移出屏幕，再配合 withSpring / withTiming
 *       滑回原位。交错入场通过 delay 参数实现依次出现的视觉效果。
 * 适用场景：列表项入场、卡片展示、导航栏滑入、模态框弹出
 */
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useState } from 'react';

/** 弹簧默认参数：带回弹效果 */
const SPRING_CONFIG = { damping: 12, stiffness: 100, overshootClamping: false };

/** 四个方向对应的初始偏移 */
const DIRECTIONS = {
  left:   { x: -300, y: 0 },
  right:  { x: 300, y: 0 },
  top:    { x: 0, y: -300 },
  bottom: { x: 0, y: 300 },
};

type Dir = keyof typeof DIRECTIONS;

/** 单个滑入卡片 */
function SlideCard({ dir, label }: { dir: Dir; label: string }) {
  const offset = useSharedValue(DIRECTIONS[dir].x || DIRECTIONS[dir].y);
  const isHorizontal = dir === 'left' || dir === 'right';

  const slideIn = () => {
    offset.value = withSpring(0, SPRING_CONFIG);
  };
  const slideOut = () => {
    const target = isHorizontal ? DIRECTIONS[dir].x : DIRECTIONS[dir].y;
    offset.value = withTiming(target, { duration: 300 });
  };

  const animStyle = useAnimatedStyle(() =>
    isHorizontal
      ? { transform: [{ translateX: offset.value }] }
      : { transform: [{ translateY: offset.value }] }
  );

  return (
    <Pressable onPress={slideIn}>
      <Animated.View style={[s.card, animStyle]}>
        <Text style={s.cardText}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

/** 交错入场 */
function StaggerDemo() {
  const items = useSharedValue<number[]>([100, 100, 100, 100, 100]); // 初始在屏幕右侧外

  // 通过 5 个独立的 shared value 更简单地实现
  const offsets = Array.from({ length: 5 }, () => useSharedValue(300));

  const staggerIn = () => {
    offsets.forEach((o, i) => {
      // 每个元素延迟 100ms，总交错 500ms
      o.value = withDelay(i * 100, withSpring(0, SPRING_CONFIG));
    });
  };
  const staggerOut = () => {
    offsets.forEach((o, i) => {
      o.value = withDelay(i * 60, withTiming(300, { duration: 200 }));
    });
  };

  const colors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#9b59b6'];

  return (
    <View style={s.staggerContainer}>
      {offsets.map((o, i) => {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        const style = useAnimatedStyle(() => ({ transform: [{ translateX: o.value }] }));
        return (
          <Animated.View key={i} style={[s.staggerItem, { backgroundColor: colors[i] }, style]}>
            <Text style={s.staggerText}>Item {i + 1}</Text>
          </Animated.View>
        );
      })}
      <View style={s.row}>
        <Pressable style={s.btn} onPress={staggerIn}><Text style={s.btnText}>交错入场</Text></Pressable>
        <Pressable style={s.btn} onPress={staggerOut}><Text style={s.btnText}>退场</Text></Pressable>
      </View>
    </View>
  );
}

export default function SlideDemo() {
  const [key, setKey] = useState(0); // 用于重置四方向卡片
  const reset = () => setKey(k => k + 1);

  return (
    <View style={s.container}>
      <Text style={s.title}>🚀 滑入动效</Text>

      <Text style={s.subtitle}>点击卡片触发滑入（弹性回弹）</Text>
      <View style={s.dirGrid} key={key}>
        <SlideCard dir="left" label="← 左" />
        <SlideCard dir="right" label="右 →" />
        <SlideCard dir="top" label="↑ 上" />
        <SlideCard dir="bottom" label="下 ↓" />
      </View>
      <Pressable style={s.btn} onPress={reset}><Text style={s.btnText}>重置</Text></Pressable>

      <Text style={s.subtitle}>交错入场（依次滑入）</Text>
      <StaggerDemo />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', padding: 20, paddingTop: 60, alignItems: 'center' },
  title: { color: '#fff', fontSize: 22, fontWeight: '700', marginBottom: 16 },
  subtitle: { color: '#aaa', fontSize: 13, marginTop: 16, marginBottom: 8 },
  dirGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  card: { width: 120, height: 56, borderRadius: 12, backgroundColor: '#5b5bf0', justifyContent: 'center', alignItems: 'center' },
  cardText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  staggerContainer: { width: '100%', alignItems: 'center', gap: 8 },
  staggerItem: { width: 220, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  staggerText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 10, marginTop: 10 },
  btn: { backgroundColor: '#2d2d5e', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  btnText: { color: '#fff', fontSize: 14 },
});
