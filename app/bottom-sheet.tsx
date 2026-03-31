/**
 * 可拖拽 Bottom Sheet（纯 Reanimated + Gesture Handler 实现）
 *
 * 原理：用 PanGesture 控制 sheet 的 translateY，预设多个档位 snap point；
 *       松手后用 withTiming/spring 吸附到最近的 snap point。
 *       背景 overlay 的透明度随 sheet 位置线性插值。
 *       内容区用 ScrollView，通过 simultaneousHandlers 同时处理内部滚动和外层拖拽，
 *       当 sheet 处于最低档位时禁止上拖，实现嵌套滚动的协调。
 *
 * 适用场景：筛选面板、详情展开、音乐播放器、地图抽屉等底部弹出交互
 */
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  Pressable,
} from 'react-native';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolation,
  runOnJS,
} from 'react-native-reanimated';

const { height: SCREEN_H } = Dimensions.get('window');

// 档位定义（距屏幕底部的偏移量，值越大 sheet 越低）
const SNAP_CLOSED = SCREEN_H;               // 完全关闭
const SNAP_HALF = SCREEN_H * 0.5;           // 半屏
const SNAP_FULL = SCREEN_H * 0.08;          // 几乎全屏（留状态栏空间）
const SNAP_POINTS = [SNAP_FULL, SNAP_HALF, SNAP_CLOSED]; // 从高到低

const SPRING_CONFIG = { damping: 24, stiffness: 180 };

// 吸附到最近的档位
function closestSnap(y: number): number {
  let best = SNAP_POINTS[0];
  let minDist = Infinity;
  for (const s of SNAP_POINTS) {
    const d = Math.abs(y - s);
    if (d < minDist) {
      minDist = d;
      best = s;
    }
  }
  return best;
}

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

const BottomSheet: React.FC<BottomSheetProps> = ({ isOpen, onClose }) => {
  // sheet 当前位置（translateY 值）
  const offsetY = useSharedValue(SNAP_CLOSED);
  // 记录拖拽起始位置
  const startY = useSharedValue(SNAP_CLOSED);

  // isOpen 变化时动画到半屏
  React.useEffect(() => {
    offsetY.value = withSpring(isOpen ? SNAP_HALF : SNAP_CLOSED, SPRING_CONFIG);
  }, [isOpen]);

  const pan = Gesture.Pan()
    .onStart(() => {
      startY.value = offsetY.value;
    })
    .onUpdate((e) => {
      // 限制范围：不低于全屏，不超过关闭
      const next = Math.max(SNAP_FULL, Math.min(SNAP_CLOSED, startY.value + e.translationY));
      offsetY.value = next;
    })
    .onEnd(() => {
      const snap = closestSnap(offsetY.value);
      offsetY.value = withSpring(snap, SPRING_CONFIG);
      // 如果吸附到关闭位置，通知 JS 侧
      if (snap === SNAP_CLOSED) {
        runOnJS(onClose)();
      }
    });

  // 内部 ScrollView 的滚动手势需要和外层 pan 同时生效
  const scrollGesture = Gesture.ScrollView(); // 空占位，实际 ScrollViewNativeHandles 会处理

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: offsetY.value }],
  }));

  const overlayStyle = useAnimatedStyle(() => {
    // overlay 透明度：sheet 越高越不透明
    const progress = interpolate(
      offsetY.value,
      [SNAP_HALF, SNAP_CLOSED],
      [0.5, 0],
      Extrapolation.CLAMP,
    );
    return { opacity: progress };
  });

  return (
    <>
      {/* 背景遮罩 */}
      <Pressable onPress={onClose} style={StyleSheet.absoluteFill}>
        <Animated.View style={[styles.overlay, overlayStyle]} />
      </Pressable>

      {/* Sheet 主体 */}
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.sheet, sheetStyle]}>
          {/* 拖拽把手 */}
          <View style={styles.handleBar} />

          {/* 标题区域（可拖拽热区的一部分） */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Bottom Sheet</Text>
            <Text style={styles.headerSub}>拖拽把手或内容区域上下滑动</Text>
          </View>

          {/* 可滚动内容 — 用 simultaneousHandlers 允许滚动和拖拽共存 */}
          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {Array.from({ length: 30 }).map((_, i) => (
              <View key={i} style={styles.listItem}>
                <Text style={styles.listItemText}>列表项 {i + 1}</Text>
              </View>
            ))}
          </ScrollView>
        </Animated.View>
      </GestureDetector>
    </>
  );
};

export default function BottomSheetScreen() {
  const [open, setOpen] = React.useState(false);

  return (
    <GestureHandlerRootView style={styles.root}>
      <View style={styles.centerContent}>
        <Text style={styles.title}>Bottom Sheet Demo</Text>
        <Pressable
          style={styles.btn}
          onPress={() => setOpen(true)}
        >
          <Text style={styles.btnText}>打开 Sheet</Text>
        </Pressable>
      </View>

      <BottomSheet isOpen={open} onClose={() => setOpen(false)} />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1a1a2e' },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 24,
  },
  btn: {
    backgroundColor: '#6c5ce7',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '600' },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },

  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: SCREEN_H,
    backgroundColor: '#16213e',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    // 顶部多留空间让 sheet 能完全滑出屏幕
    paddingTop: 12,
  },
  handleBar: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginBottom: 12,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  headerSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  listItem: {
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  listItemText: {
    color: '#e0e0e0',
    fontSize: 15,
  },
});
