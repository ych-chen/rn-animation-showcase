/**
 * Toast 通知弹出动效
 *
 * 功能：
 * - 从顶部滑入的 iOS 风格 Toast 通知
 * - 四种类型：成功（绿）、警告（黄）、错误（红）、信息（蓝）
 * - 从 -80 位置弹性滑入到 0，停留 2 秒后自动滑出
 * - 多条通知堆叠显示（依次向下偏移）
 * - 支持左滑删除（Gesture Handler）
 *
 * 依赖：react-native-reanimated, react-native-gesture-handler
 */

import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
} from 'react-native-gesture-handler';

// ============ 类型定义 ============

type ToastType = 'success' | 'warning' | 'error' | 'info';

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  offsetY: number; // 堆叠偏移量
}

// ============ 颜色配置 ============

const TOAST_COLORS: Record<ToastType, { bg: string; border: string; icon: string }> = {
  success: { bg: '#1a3a2a', border: '#34C759', icon: '✓' },
  warning: { bg: '#3a3520', border: '#FFCC00', icon: '⚠' },
  error:   { bg: '#3a1a1a', border: '#FF3B30', icon: '✕' },
  info:    { bg: '#1a2a3a', border: '#007AFF', icon: 'ℹ' },
};

// ============ 弹性动画参数 ============

const SPRING_CONFIG = {
  damping: 15,       // 阻尼系数，值越大弹性越小
  stiffness: 120,    // 刚度，值越大回弹越快
  mass: 0.8,         // 质量参数
};

const AUTO_DISMISS_MS = 2000;  // 自动消失时间：2 秒
const SLIDE_OUT_DURATION = 300; // 滑出动画时长
const SWIPE_THRESHOLD = -60;    // 左滑删除阈值

// ============ 单条通知组件 ============

interface ToastCardProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
  index: number;
}

const ToastCard: React.FC<ToastCardProps> = ({ toast, onDismiss, index }) => {
  const translateY = useSharedValue(-80);       // 初始位置：顶部上方 80px
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);
  const { bg, border, icon } = TOAST_COLORS[toast.type];

  // 滑入动画：带弹性效果
  React.useEffect(() => {
    // 延迟入场，形成堆叠视觉
    const delay = index * 80;
    const timer = setTimeout(() => {
      translateY.value = withSpring(toast.offsetY, SPRING_CONFIG);
    }, delay);

    // 自动消失定时器
    const dismissTimer = setTimeout(() => {
      handleDismiss();
    }, AUTO_DISMISS_MS + delay);

    return () => {
      clearTimeout(timer);
      clearTimeout(dismissTimer);
    };
  }, []);

  const handleDismiss = useCallback(() => {
    // 滑出动画：向上滑走
    translateY.value = withTiming(-80, {
      duration: SLIDE_OUT_DURATION,
      easing: Easing.in(Easing.ease),
    });
    opacity.value = withTiming(0, { duration: SLIDE_OUT_DURATION }, (finished) => {
      if (finished) {
        runOnJS(onDismiss)(toast.id);
      }
    });
  }, [toast.id, onDismiss]);

  // 左滑手势
  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 999]) // 只响应左滑
    .onUpdate((event) => {
      if (event.translationX < 0) {
        translateX.value = event.translationX;
      }
    })
    .onEnd((event) => {
      if (event.translationX < SWIPE_THRESHOLD) {
        // 超过阈值：滑出删除
        translateX.value = withTiming(-400, { duration: 200 });
        opacity.value = withTiming(0, { duration: 200 }, (finished) => {
          if (finished) {
            runOnJS(onDismiss)(toast.id);
          }
        });
      } else {
        // 未达阈值：弹回
        translateX.value = withSpring(0, { damping: 20, stiffness: 200 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.toastCard, { backgroundColor: bg, borderLeftColor: border }, animatedStyle]}>
        <View style={[styles.iconBadge, { backgroundColor: border }]}>
          <Text style={styles.iconText}>{icon}</Text>
        </View>
        <Text style={styles.toastMessage}>{toast.message}</Text>
        <TouchableOpacity onPress={handleDismiss} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={styles.closeBtn}>✕</Text>
        </TouchableOpacity>
      </Animated.View>
    </GestureDetector>
  );
};

// ============ 主组件 ============

export default function ToastNotification() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  let counter = React.useRef(0);

  const addToast = useCallback((type: ToastType, message: string) => {
    const id = `toast_${Date.now()}_${counter.current++}`;
    const offsetY = toasts.length * 70; // 每条通知向下偏移 70px
    setToasts((prev) => [...prev, { id, type, message, offsetY }]);
  }, [toasts.length]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => {
      // 重新计算剩余通知的偏移量
      return prev
        .filter((t) => t.id !== id)
        .map((t, i) => ({ ...t, offsetY: i * 70 }));
    });
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      {/* Toast 容器 - 固定在顶部 */}
      <View style={styles.toastContainer} pointerEvents="box-none">
        {toasts.map((toast, index) => (
          <ToastCard
            key={toast.id}
            toast={toast}
            index={index}
            onDismiss={dismissToast}
          />
        ))}
      </View>

      {/* 触发按钮区域 */}
      <View style={styles.buttonGroup}>
        <Text style={styles.title}>🔔 Toast 通知动效</Text>
        <Text style={styles.subtitle}>点击按钮触发不同类型通知，支持左滑删除</Text>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#34C759' }]}
          onPress={() => addToast('success', '操作成功！数据已保存 ✓')}
        >
          <Text style={styles.buttonText}>✓ 成功通知</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#FFCC00' }]}
          onPress={() => addToast('warning', '请注意！存储空间即将不足')}
        >
          <Text style={styles.buttonText}>⚠ 警告通知</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#FF3B30' }]}
          onPress={() => addToast('error', '网络连接失败，请重试')}
        >
          <Text style={styles.buttonText}>✕ 错误通知</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#007AFF' }]}
          onPress={() => addToast('info', '新版本 v2.0 已发布，点击查看')}
        >
          <Text style={styles.buttonText}>ℹ 信息通知</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// ============ 样式 ============

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a', // 深色背景
  },
  toastContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 999,
    paddingTop: 8,
  },
  toastCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 4,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderLeftWidth: 4,          // 左侧彩色边框指示类型
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  toastMessage: {
    flex: 1,
    color: '#e0e0e0',
    fontSize: 15,
    fontWeight: '500',
  },
  closeBtn: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
    paddingHorizontal: 8,
  },
  buttonGroup: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    color: '#888',
    fontSize: 14,
    marginBottom: 32,
  },
  button: {
    width: '100%',
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
