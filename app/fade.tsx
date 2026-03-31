/**
 * 淡入淡出动效 (Fade In / Fade Out)
 *
 * 原理：通过 useSharedValue 控制 opacity (0~1)，结合 withTiming / withSequence / withRepeat
 *       实现各种淡入淡出效果，配合不同 Easing 曲线呈现不同视觉节奏。
 * 适用场景：页面转场、加载占位、提示信息出现/消失、呼吸灯指示器
 */
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withRepeat,
  Easing,
} from 'react-native-reanimated';
import { useEffect } from 'react';

/** 按钮颜色 */
const BTN = '#2d2d5e';
const BTN_ACTIVE = '#3d3d7e';

export default function FadeDemo() {
  // --- 基础淡入淡出 ---
  const fadeOpacity = useSharedValue(0);

  const fadeIn = () => { fadeOpacity.value = withTiming(1, { duration: 600 }); };
  const fadeOut = () => { fadeOpacity.value = withTiming(0, { duration: 600 }); };
  const fadeInOut = () => {
    fadeOpacity.value = withSequence(
      withTiming(1, { duration: 400 }),   // 淡入
      withTiming(0, { duration: 400 }),   // 再淡出
    );
  };

  const fadeStyle = useAnimatedStyle(() => ({ opacity: fadeOpacity.value }));

  // --- Easing 曲线对比 ---
  const linearVal = useSharedValue(0);
  const easeVal = useSharedValue(0);
  const easeInOutVal = useSharedValue(0);

  const runEasingDemo = () => {
    linearVal.value = 0; easeVal.value = 0; easeInOutVal.value = 0;
    // 三种曲线同时触发，duration 相同，观察区别
    linearVal.value = withTiming(1, { duration: 1000, easing: Easing.linear });
    easeVal.value = withTiming(1, { duration: 1000, easing: Easing.ease });
    easeInOutVal.value = withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.quad) });
  };

  const linearStyle = useAnimatedStyle(() => ({ opacity: linearVal.value }));
  const easeStyle = useAnimatedStyle(() => ({ opacity: easeVal.value }));
  const easeInOutStyle = useAnimatedStyle(() => ({ opacity: easeInOutVal.value }));

  // --- 呼吸灯效果 ---
  const breathVal = useSharedValue(0.3); // 初始亮度较低

  useEffect(() => {
    // 无限循环：低 → 高 → 低，周期 2000ms
    breathVal.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.3, { duration: 1000, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,   // -1 = 无限循环
      false, // 不反转
    );
  }, []);

  const breathStyle = useAnimatedStyle(() => ({ opacity: breathVal.value }));

  return (
    <View style={s.container}>
      <Text style={s.title}>🌅 淡入淡出动效</Text>

      {/* 基础淡入淡出 */}
      <Animated.View style={[s.box, s.boxPrimary, fadeStyle]}>
        <Text style={s.boxText}>Fade Me</Text>
      </Animated.View>
      <View style={s.row}>
        <Pressable style={s.btn} onPress={fadeIn}><Text style={s.btnText}>淡入</Text></Pressable>
        <Pressable style={s.btn} onPress={fadeOut}><Text style={s.btnText}>淡出</Text></Pressable>
        <Pressable style={s.btn} onPress={fadeInOut}><Text style={s.btnText}>淡入→淡出</Text></Pressable>
      </View>

      {/* Easing 对比 */}
      <Text style={s.subtitle}>Easing 曲线对比</Text>
      <View style={s.easingRow}>
        <Animated.View style={[s.easingBox, { backgroundColor: '#ff6b6b' }, linearStyle]}>
          <Text style={s.easingLabel}>Linear</Text>
        </Animated.View>
        <Animated.View style={[s.easingBox, { backgroundColor: '#ffd93d' }, easeStyle]}>
          <Text style={s.easingLabel}>Ease</Text>
        </Animated.View>
        <Animated.View style={[s.easingBox, { backgroundColor: '#6bcb77' }, easeInOutStyle]}>
          <Text style={s.easingLabel}>EaseInOut</Text>
        </Animated.View>
      </View>
      <Pressable style={s.btn} onPress={runEasingDemo}><Text style={s.btnText}>播放对比</Text></Pressable>

      {/* 呼吸灯 */}
      <Text style={s.subtitle}>呼吸灯效果（自动循环）</Text>
      <Animated.View style={[s.breathCircle, breathStyle]}>
        <Text style={s.breathText}>💡</Text>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a', padding: 20, paddingTop: 60, alignItems: 'center' },
  title: { color: '#fff', fontSize: 22, fontWeight: '700', marginBottom: 24 },
  subtitle: { color: '#aaa', fontSize: 14, marginTop: 24, marginBottom: 12 },
  box: { width: 200, height: 80, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  boxPrimary: { backgroundColor: '#5b5bf0' },
  boxText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 10 },
  btn: { backgroundColor: BTN, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, activeBackgroundColor: BTN_ACTIVE },
  btnText: { color: '#fff', fontSize: 14 },
  easingRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  easingBox: { width: 80, height: 80, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  easingLabel: { color: '#fff', fontSize: 11, fontWeight: '600' },
  breathCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#ff9f43', justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  breathText: { fontSize: 32 },
});
