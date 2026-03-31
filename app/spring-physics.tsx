/**
 * 弹簧物理效果 (Spring Physics)
 *
 * 5 种弹簧配置对比 + 链式弹簧 + 脉冲效果。
 * 所有动画基于 Reanimated 的 withSpring。
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

// ── 弹簧配置预设 ──
interface SpringConfig {
  name: string;
  label: string;
  damping: number;    // 阻尼系数：越大越不弹
  stiffness: number;  // 刚度：越大越快
  mass: number;       // 质量：越大越慢
}

const SPRINGS: SpringConfig[] = [
  { name: 'bouncy',  label: '弹力球', damping: 4,   stiffness: 180, mass: 1 },
  { name: 'stiff',   label: '硬弹簧', damping: 20,  stiffness: 400, mass: 1 },
  { name: 'gentle',  label: '温柔',   damping: 15,  stiffness: 120, mass: 1 },
  { name: 'wobbly',  label: '摇晃',   damping: 3,   stiffness: 180, mass: 1 },
  { name: 'snappy',  label: '干脆',   damping: 25,  stiffness: 500, mass: 1 },
];

// 球的大小
const BALL_SIZE = 50;
// 弹簧目标偏移（向下）
const TARGET_Y = 120;

export default function SpringPhysicsScreen() {
  // 每个弹簧一个 Y 偏移值
  const offsets = SPRINGS.map(() => useSharedValue(0));
  // 链式弹簧（3 个球）
  const chainA = useSharedValue(0);
  const chainB = useSharedValue(0);
  const chainC = useSharedValue(0);
  // 脉冲球
  const pulse = useSharedValue(1); // scale

  /** 触发所有弹簧同时回弹 */
  const fireAll = () => {
    SPRINGS.forEach((cfg, i) => {
      offsets[i].value = withSpring(TARGET_Y, {
        damping: cfg.damping,
        stiffness: cfg.stiffness,
        mass: cfg.mass,
      });
      // 回弹到原位
      setTimeout(() => {
        offsets[i].value = withSpring(0, {
          damping: cfg.damping,
          stiffness: cfg.stiffness,
          mass: cfg.mass,
        });
      }, 600);
    });
  };

  /** 链式触发 */
  const fireChain = () => {
    const cfg = { damping: 6, stiffness: 200, mass: 0.8 };
    chainA.value = withSpring(TARGET_Y, cfg);
    chainB.value = withDelay(150, withSpring(TARGET_Y, cfg));
    chainC.value = withDelay(300, withSpring(TARGET_Y, cfg));
    setTimeout(() => {
      chainA.value = withSpring(0, cfg);
      chainB.value = withDelay(150, withSpring(0, cfg));
      chainC.value = withDelay(300, withSpring(0, cfg));
    }, 800);
  };

  /** 开始/停止脉冲 */
  const [pulsing, setPulsing] = React.useState(false);
  const togglePulse = () => {
    if (!pulsing) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.3, { duration: 400 }),
          withTiming(0.8, { duration: 400 }),
        ),
        -1, // 无限循环
        false,
      );
    } else {
      pulse.value = withTiming(1, { duration: 200 });
    }
    setPulsing(!pulsing);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>弹簧配置对比</Text>

      {/* ── 5 种弹簧对比 ── */}
      <TouchableOpacity style={styles.btn} onPress={fireAll}>
        <Text style={styles.btnText}>同时触发全部</Text>
      </TouchableOpacity>

      <View style={styles.row}>
        {SPRINGS.map((cfg, i) => {
          const anim = useAnimatedStyle(() => ({
            transform: [{ translateY: offsets[i].value }],
          }));
          return (
            <View key={cfg.name} style={styles.springItem}>
              <Animated.View
                style={[styles.ball, { backgroundColor: `hsl(${i * 60 + 200}, 70%, 55%)` }, anim]}
              />
              <Text style={styles.springName}>{cfg.label}</Text>
              <Text style={styles.springParam}>
                d={cfg.damping}{'\n'}s={cfg.stiffness}{'\n'}m={cfg.mass}
              </Text>
            </View>
          );
        })}
      </View>

      {/* ── 链式弹簧 ── */}
      <Text style={[styles.heading, { marginTop: 30 }]}>链式弹簧（依次触发）</Text>
      <TouchableOpacity style={styles.btn} onPress={fireChain}>
        <Text style={styles.btnText}>触发链式</Text>
      </TouchableOpacity>

      <View style={styles.chainRow}>
        {[
          { sv: chainA, color: '#f472b6', label: 'A' },
          { sv: chainB, color: '#a78bfa', label: 'B' },
          { sv: chainC, color: '#38bdf8', label: 'C' },
        ].map(({ sv, color, label }, i) => {
          const anim = useAnimatedStyle(() => ({ transform: [{ translateY: sv.value }] }));
          return (
            <View key={label} style={styles.chainItem}>
              <Animated.View style={[styles.ball, { backgroundColor: color }, anim]} />
              <Text style={styles.springName}>{label}</Text>
            </View>
          );
        })}
      </View>

      {/* ── 脉冲效果 ── */}
      <Text style={[styles.heading, { marginTop: 30 }]}>持续脉冲</Text>
      <TouchableOpacity style={styles.btn} onPress={togglePulse}>
        <Text style={styles.btnText}>{pulsing ? '停止脉冲' : '开始脉冲'}</Text>
      </TouchableOpacity>

      <View style={styles.pulseContainer}>
        <Animated.View
          style={[
            styles.pulseBall,
            { transform: [{ scale: pulse.value }] },
          ]}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  content: { paddingTop: 60, paddingHorizontal: 16, paddingBottom: 60 },
  heading: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 12 },
  btn: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  springItem: {
    width: '18%',
    alignItems: 'center',
    height: 200,
  },
  ball: {
    width: BALL_SIZE,
    height: BALL_SIZE,
    borderRadius: BALL_SIZE / 2,
    backgroundColor: '#6366f1',
  },
  springName: { color: '#94a3b8', fontSize: 12, marginTop: 8, textAlign: 'center' },
  springParam: { color: '#64748b', fontSize: 10, marginTop: 4, textAlign: 'center', lineHeight: 16 },
  chainRow: { flexDirection: 'row', gap: 40, justifyContent: 'center' },
  chainItem: { alignItems: 'center', height: 200 },
  pulseContainer: { alignItems: 'center', marginTop: 20 },
  pulseBall: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f59e0b',
  },
});
