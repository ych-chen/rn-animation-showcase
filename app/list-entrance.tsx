/**
 * 列表项入场动画示例
 *
 * 功能：
 * - FlatList 20+ 条数据
 * - 每项从右侧滑入 + 淡入，交错延迟形成瀑布效果
 * - 点击缩放反馈
 * - 下拉刷新触发重新动画
 *
 * 技术栈：React Native + Reanimated 3 + TypeScript
 */

import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View, FlatList, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  runOnJS,
} from 'react-native-reanimated';

// ========== 关键参数 ==========
const ITEM_DELAY = 100;           // 每项交错延迟（ms）
const SLIDE_DISTANCE = 300;       // 滑入距离
const ANIM_DURATION = 500;        // 入场动画时长（ms）
const SCALE_FEEDBACK = 0.95;      // 点击缩放比例
const SCALE_RESET_MS = 150;       // 缩放回弹时长（ms）

interface Item {
  id: number;
  title: string;
  subtitle: string;
  icon: string;
}

const ICONS = ['🎵', '🎸', '🎹', '🥁', '🎺', '🎻', '🎷', '🎤', '🪕', '🪘'];

const generateData = (): Item[] =>
  Array.from({ length: 25 }, (_, i) => ({
    id: i,
    title: `播放列表 ${i + 1}`,
    subtitle: `${5 + (i * 3) % 50} 首歌曲`,
    icon: ICONS[i % ICONS.length],
  }));

// 单个列表项组件
function AnimatedListItem({
  item,
  index,
  animationKey,
}: {
  item: Item;
  index: number;
  animationKey: number;
}) {
  const translateX = useSharedValue(SLIDE_DISTANCE);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(1);

  // 入场动画
  const playEntrance = useCallback(() => {
    const delay = index * ITEM_DELAY;
    translateX.value = SLIDE_DISTANCE;
    opacity.value = 0;
    translateX.value = withDelay(
      delay,
      withTiming(0, { duration: ANIM_DURATION, easing: Easing.out(Easing.cubic) })
    );
    opacity.value = withDelay(
      delay,
      withTiming(1, { duration: ANIM_DURATION })
    );
  }, [index, animationKey]);

  // animationKey 变化时重新触发
  React.useEffect(() => {
    playEntrance();
  }, [playEntrance]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { scale: scale.value }],
    opacity: opacity.value,
  }));

  const onPressIn = () => {
    scale.value = withTiming(SCALE_FEEDBACK, { duration: SCALE_RESET_MS });
  };
  const onPressOut = () => {
    scale.value = withTiming(1, { duration: SCALE_RESET_MS });
  };

  return (
    <Pressable onPressIn={onPressIn} onPressOut={onPressOut}>
      <Animated.View style={[styles.item, animatedStyle]}>
        <Text style={styles.icon}>{item.icon}</Text>
        <View style={styles.itemText}>
          <Text style={styles.itemTitle}>{item.title}</Text>
          <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </Animated.View>
    </Pressable>
  );
}

export default function ListEntranceScreen() {
  const [data, setData] = useState(generateData);
  const [animationKey, setAnimationKey] = useState(0);

  const handleRefresh = useCallback(() => {
    // 重置数据 + 切换 animationKey 触发重新动画
    setData(generateData());
    setAnimationKey((k) => k + 1);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.navBar}>
        <Text style={styles.navTitle}>浏览</Text>
      </View>
      <FlatList
        data={data}
        keyExtractor={(item) => `${animationKey}-${item.id}`}
        renderItem={({ item, index }) => (
          <AnimatedListItem item={item} index={index} animationKey={animationKey} />
        )}
        onRefresh={handleRefresh}
        refreshing={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  navBar: {
    height: 60,
    justifyContent: 'center',
    paddingHorizontal: 16,
    backgroundColor: '#1a1a1a',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#333',
  },
  navTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#2a2a2a',
  },
  icon: { fontSize: 28, marginRight: 14 },
  itemText: { flex: 1 },
  itemTitle: { color: '#fff', fontSize: 16, fontWeight: '500' },
  itemSubtitle: { color: '#888', fontSize: 13, marginTop: 3 },
  arrow: { color: '#555', fontSize: 22 },
});
