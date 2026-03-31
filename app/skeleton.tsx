/**
 * 骨架屏闪烁 (Skeleton Loading)
 *
 * 模拟社交媒体 feed 的骨架屏 → 真实内容切换。
 * - 骨架：头像 + 用户名条 + 多行内容条，opacity 在 0.3~0.7 循环
 * - 3 秒后自动切换为真实内容（淡入）
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  Easing,
} from 'react-native-reanimated';

// 闪烁周期（毫秒）
const SHIMMER_PERIOD = 800;
// 模拟加载时长
const LOAD_DURATION = 3000;

// 模拟数据
const FEED_DATA = [
  { id: '1', name: '张三', content: '今天天气真好，适合出去走走。春天的阳光总是让人心情愉悦 🌸' },
  { id: '2', name: '李四', content: '刚看完一部很棒的电影，强烈推荐！剧情反转让人意想不到。' },
  { id: '3', name: '王五', content: '分享一个 React Native 动画的小技巧，用 Reanimated 3 的 useDerivedValue 可以高效地派生动画值。' },
  { id: '4', name: '赵六', content: '新项目上线了！团队的小伙伴们辛苦了，周末一起聚餐庆祝 🎉' },
];

export default function SkeletonScreen() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), LOAD_DURATION);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <FlatList
        data={FEED_DATA}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) =>
          loaded ? <FeedItem item={item} /> : <SkeletonItem />
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

/** 骨架屏行 */
function SkeletonItem() {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    // opacity 在 0.3 ↔ 0.7 之间循环闪烁
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: SHIMMER_PERIOD / 2, easing: Easing.inOut(Easing.quad) }),
        withTiming(0.3, { duration: SHIMMER_PERIOD / 2, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <View style={styles.skeletonRow}>
      {/* 头像占位 */}
      <Animated.View style={[styles.skeletonAvatar, animStyle]} />
      <View style={styles.skeletonTextCol}>
        {/* 用户名占位 */}
        <Animated.View style={[styles.skeletonName, animStyle]} />
        {/* 内容占位（3 行） */}
        <Animated.View style={[styles.skeletonLine, { width: '100%' }, animStyle]} />
        <Animated.View style={[styles.skeletonLine, { width: '85%' }, animStyle]} />
        <Animated.View style={[styles.skeletonLine, { width: '60%' }, animStyle]} />
      </View>
    </View>
  );
}

/** 真实内容行 */
function FeedItem({ item }: { item: { name: string; content: string } }) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(10);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 400 });
    translateY.value = withTiming(0, { duration: 400, easing: Easing.out(Easing.quad) });
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  // 头像颜色取名字首字 hash
  const hue = item.name.charCodeAt(0) * 7 % 360;

  return (
    <Animated.View style={[styles.feedRow, animStyle]}>
      <View style={[styles.avatar, { backgroundColor: `hsl(${hue}, 60%, 50%)` }]}>
        <Text style={styles.avatarText}>{item.name[0]}</Text>
      </View>
      <View style={styles.feedTextCol}>
        <Text style={styles.feedName}>{item.name}</Text>
        <Text style={styles.feedContent}>{item.content}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  listContent: { paddingTop: 60, paddingHorizontal: 16, paddingBottom: 40 },
  // 骨架屏
  skeletonRow: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'flex-start',
  },
  skeletonAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#334155',
    marginRight: 12,
  },
  skeletonTextCol: { flex: 1, gap: 8 },
  skeletonName: {
    height: 14,
    width: 100,
    borderRadius: 4,
    backgroundColor: '#334155',
  },
  skeletonLine: {
    height: 12,
    borderRadius: 4,
    backgroundColor: '#334155',
  },
  // 真实内容
  feedRow: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'flex-start',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  feedTextCol: { flex: 1 },
  feedName: { color: '#e2e8f0', fontSize: 15, fontWeight: '700', marginBottom: 4 },
  feedContent: { color: '#94a3b8', fontSize: 14, lineHeight: 22 },
});
