/**
 * 环形进度指示器 (Progress Ring)
 *
 * 使用 react-native-svg 的 Svg + Circle + strokeDasharray 实现圆弧动画。
 * - 多个环同时展示，各自目标进度不同
 * - 进度 0 → 目标值，带动画
 * - 颜色随进度变化：红(0%) → 黄(50%) → 绿(100%)
 * - 中间显示百分比（useDerivedValue 格式化）
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Svg, Circle } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  useDerivedValue,
  withTiming,
  interpolateColor,
  Easing,
} from 'react-native-reanimated';

// 环的尺寸参数
const RING_SIZE = 130;
const STROKE_WIDTH = 10;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
// 圆周长
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface RingConfig {
  label: string;
  target: number; // 0-100 目标进度
}

const RINGS: RingConfig[] = [
  { label: '存储空间', target: 85 },
  { label: '电池电量', target: 62 },
  { label: '任务完成', target: 38 },
  { label: '网络质量', target: 95 },
];

export default function ProgressRingScreen() {
  const progresses = RINGS.map(() => useSharedValue(0));
  const [running, setRunning] = React.useState(false);

  const startAll = () => {
    setRunning(true);
    RINGS.forEach((cfg, i) => {
      progresses[i].value = 0;
      progresses[i].value = withTiming(cfg.target, {
        duration: 1200 + cfg.target * 10, // 目标越大动画越长
        easing: Easing.out(Easing.cubic),
      });
    });
  };

  const resetAll = () => {
    setRunning(false);
    RINGS.forEach((_, i) => {
      progresses[i].value = withTiming(0, { duration: 600 });
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>环形进度指示器</Text>

      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.btn} onPress={startAll}>
          <Text style={styles.btnText}>开始动画</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, { backgroundColor: '#475569' }]} onPress={resetAll}>
          <Text style={styles.btnText}>重置</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.ringGrid}>
        {RINGS.map((cfg, i) => (
          <ProgressRingItem
            key={cfg.label}
            progress={progresses[i]}
            target={cfg.target}
            label={cfg.label}
          />
        ))}
      </View>
    </View>
  );
}

/** 单个环形进度 */
function ProgressRingItem({
  progress,
  target,
  label,
}: {
  progress: Animated.SharedValue<number>;
  target: number;
  label: string;
}) {
  // 派生值：格式化百分比文字
  const percentText = useDerivedValue(() => `${Math.round(progress.value)}%`);

  // 颜色插值：红(0) → 黄(50) → 绿(100)
  const strokeColor = useDerivedValue(() =>
    interpolateColor(progress.value, [0, 50, 100], ['#ef4444', '#eab308', '#22c55e']),
  );

  // strokeDashoffset：从全周长（空）到 0（满）
  const animatedProps = useAnimatedProps(() => {
    const dashOffset = CIRCUMFERENCE - (progress.value / 100) * CIRCUMFERENCE;
    return {
      strokeDashoffset: dashOffset,
      stroke: strokeColor.value as string,
    };
  });

  return (
    <View style={styles.ringItem}>
      <View style={styles.ringContainer}>
        <Svg width={RING_SIZE} height={RING_SIZE}>
          {/* 底环（灰色轨道） */}
          <Circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={STROKE_WIDTH}
            fill="none"
          />
          {/* 前景弧 */}
          <AnimatedCircle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            stroke="#6366f1"
            strokeWidth={STROKE_WIDTH}
            fill="none"
            strokeDasharray={CIRCUMFERENCE}
            animatedProps={animatedProps}
            strokeLinecap="round"
            // 从顶部开始（默认 3 点钟方向，旋转 -90°）
            transform={`rotate(-90, ${RING_SIZE / 2}, ${RING_SIZE / 2})`}
          />
        </Svg>
        {/* 中心百分比 */}
        <View style={styles.centerLabel}>
          <Animated.Text style={styles.percentText}>
            {percentText.value}
          </Animated.Text>
        </View>
      </View>
      <Text style={styles.ringLabel}>{label}</Text>
      <Text style={styles.ringTarget}>目标: {target}%</Text>
    </View>
  );
}

// Reanimated 的 animatedProps 需要包装 Svg 组件
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  heading: { color: '#fff', fontSize: 22, fontWeight: '700', marginBottom: 20 },
  btnRow: { flexDirection: 'row', gap: 12, marginBottom: 30 },
  btn: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  ringGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
    justifyContent: 'center',
  },
  ringItem: { alignItems: 'center', width: 160 },
  ringContainer: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
  },
  ringLabel: {
    color: '#e2e8f0',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  ringTarget: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 2,
  },
});
