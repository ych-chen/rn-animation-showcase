/**
 * 缩放弹跳动效 (Scale & Bounce)
 *
 * 原理：通过 scale 的 useSharedValue 结合 withSpring 实现弹性缩放，
 *       不同 damping / stiffness 参数产生不同弹跳手感。withRepeat 可实现脉冲呼吸效果。
 * 适用场景：点赞/收藏按钮、按压反馈、强调提示、加载动画
 */
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  withRepeat,
} from 'react-native-reanimated';
import { useEffect, useRef } from 'react';

/** 点赞弹簧：轻快回弹 */
const LIKE_SPRING = { damping: 6, stiffness: 200 };

export default function ScaleBounceDemo() {
  // --- 点赞效果 ---
  const likeScale = useSharedValue(1);
  const likeAnimStyle = useAnimatedStyle(() => ({ transform: [{ scale: likeScale.value }] }));

  const triggerLike = () => {
    likeScale.value = withSequence(
      withSpring(1.4, LIKE_SPRING),   // 放大到 1.4 倍
      withSpring(1, { damping: 10, stiffness: 150 }), // 弹回
    );
  };

  // --- 连续快速点击累积 ---
  const rapidScale = useSharedValue(1);
  const rapidCount = useRef(0);
  const rapidStyle = useAnimatedStyle(() => ({ transform: [{ scale: rapidScale.value }] }));

  const rapidTap = () => {
    rapidCount.current += 1;
    // 每次点击叠加 0.15 的缩放，上限 2.0
    const target = Math.min(1 + rapidCount.current * 0.15, 2.0);
    rapidScale.value = withSpring(target, { damping: 8, stiffness: 180 });
  };
  const rapidReset = () => {
    rapidCount.current = 0;
    rapidScale.value = withSpring(1, { damping: 10, stiffness: 120 });
  };

  // --- 脉冲效果 ---
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    // 持续呼吸：1.0 → 1.2 → 1.0 循环
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.2, { duration: 800 }),
        withTiming(1.0, { duration: 800 }),
      ),
      -1,    // 无限
      false,
    );
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulseScale.value }] }));

  // --- 弹簧参数对比 ---
  const configs = [
    { label: '软弹', damping: 4, stiffness: 80, color: '#ff6b6b' },
    { label: '适中', damping: 10, stiffness: 150, color: '#ffd93d' },
    { label: '硬弹', damping: 20, stiffness: 300, color: '#6bcb77' },
  ];

  // 每个配置独立的 shared value
  const springVals = configs.map(() => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const v = useSharedValue(0.3);
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const style = useAnimatedStyle(() => ({ transform: [{ scale: v.value }] }));
    return { v, style };
  });

  const runSpringCompare = () => {
    configs.forEach((c, i) => {
      springVals[i].v.value = 0.3;
      springVals[i].v.value = withSequence(
        withSpring(1, { damping: c.damping, stiffness: c.stiffness }),
        withDelay(600, withTiming(0.3, { duration: 300 })),
      );
    });
  };

  return (
    <View style={s.container}>
      <Text style={s.title}>💫 缩放弹跳动效</Text>

      {/* 点赞 */}
      <Pressable onPress={triggerLike}>
        <Animated.View style={[s.circle, { backgroundColor: '#e74c3c' }, likeAnimStyle]}>
          <Text style={s.emoji}>❤️</Text>
        </Animated.View>
      </Pressable>
      <Text style={s.hint}>点击模拟点赞</Text>

      {/* 连续点击 */}
      <Pressable onPress={rapidTap}>
        <Animated.View style={[s.circle, { backgroundColor: '#9b59b6' }, rapidStyle]}>
          <Text style={s.emoji}>🔥</Text>
        </Animated.View>
      </Pressable>
      <View style={s.row}>
        <Text style={s.hint}>快速连点累积放大</Text>
        <Pressable style={s.smallBtn} onPress={rapidReset}><Text style={s.btnText}>重置</Text></Pressable>
      </View>

      {/* 脉冲 */}
      <Animated.View style={[s.pulseRing, pulseStyle]}>
        <Text style={s.emoji}>📡</Text>
      </Animated.View>
      <Text style={s.hint}>脉冲呼吸效果（自动）</Text>

      {/* 弹簧参数对比 */}
      <Text style={s.subtitle}>弹簧参数对比</Text>
      <View style={s.compareRow}>
        {configs.map((c, i) => (
          <Animated.View key={c.label} style={[s.compareBox, { backgroundColor: c.color }, springVals[i].style]}>
            <Text style={s.compareLabel}>{c.label}</Text>
            <Text style={s.compareParams}>d:{c.damping} k:{c.stiffness}</Text>
          </Animated.View>
        ))}
      </View>
      <Pressable style={s.btn} onPress={runSpringCompare}><Text style={s.btnText}>播放对比</Text></Pressable>
    </View>
  );
}

// withDelay 辅助（内联避免额外 import 冲突，这里直接从 reanimated 取）
import { withDelay } from 'react-native-reanimated';

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a', padding: 20, paddingTop: 60, alignItems: 'center' },
  title: { color: '#fff', fontSize: 22, fontWeight: '700', marginBottom: 20 },
  subtitle: { color: '#aaa', fontSize: 13, marginTop: 20, marginBottom: 10 },
  hint: { color: '#777', fontSize: 12, marginTop: 4, marginBottom: 8 },
  circle: { width: 72, height: 72, borderRadius: 36, justifyContent: 'center', alignItems: 'center' },
  emoji: { fontSize: 30 },
  pulseRing: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#3498db', justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btn: { backgroundColor: '#2d2d5e', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, marginTop: 8 },
  smallBtn: { backgroundColor: '#2d2d5e', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  btnText: { color: '#fff', fontSize: 14 },
  compareRow: { flexDirection: 'row', gap: 12 },
  compareBox: { width: 80, height: 80, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  compareLabel: { color: '#fff', fontSize: 13, fontWeight: '700' },
  compareParams: { color: 'rgba(255,255,255,0.7)', fontSize: 10, marginTop: 2 },
});
