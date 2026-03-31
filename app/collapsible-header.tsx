/**
 * 折叠头部示例（Spotify 风格）
 *
 * 功能：
 * - 顶部彩色区域高度 250，随滚动缩小到导航栏高度 60
 * - 标题同步缩放
 * - 背景色渐变过渡（紫色 → 深灰）
 * - 内容区域 20 条列表项
 *
 * 技术栈：React Native + Reanimated 3 + TypeScript
 */

import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  StatusBar,
  RefreshControl,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  interpolateColor,
  Extrapolation,
} from 'react-native-reanimated';

// ========== 关键参数 ==========
const HEADER_MAX_HEIGHT = 250;   // 头部最大高度
const HEADER_MIN_HEIGHT = 60;    // 导航栏最小高度
const SCROLL_THRESHOLD = HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT; // 滚动阈值 190

// 生成列表数据
const DATA = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  title: `歌曲 ${i + 1}`,
  artist: `艺术家 ${String.fromCharCode(65 + (i % 26))}`,
}));

export default function CollapsibleHeaderScreen() {
  const scrollY = useSharedValue(0);
  const [refreshing, setRefreshing] = React.useState(false);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  // 头部高度动画
  const headerAnimatedStyle = useAnimatedStyle(() => {
    const height = interpolate(
      scrollY.value,
      [0, SCROLL_THRESHOLD],
      [HEADER_MAX_HEIGHT, HEADER_MIN_HEIGHT],
      Extrapolation.CLAMP
    );
    return { height };
  });

  // 背景色渐变：紫色 → 深灰
  const bgAnimatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      scrollY.value,
      [0, SCROLL_THRESHOLD],
      ['#6C3FC5', '#1E1E1E']
    );
    return { backgroundColor };
  });

  // 标题缩放 + 透明度
  const titleAnimatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      scrollY.value,
      [0, SCROLL_THRESHOLD],
      [1, 0.7],
      Extrapolation.CLAMP
    );
    const opacity = interpolate(
      scrollY.value,
      [0, SCROLL_THRESHOLD * 0.5],
      [1, 0],
      Extrapolation.CLAMP
    );
    const translateY = interpolate(
      scrollY.value,
      [0, SCROLL_THRESHOLD],
      [0, -20],
      Extrapolation.CLAMP
    );
    return { transform: [{ scale }, { translateY }], opacity };
  });

  // 小标题（折叠后显示）
  const smallTitleStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      scrollY.value,
      [SCROLL_THRESHOLD * 0.6, SCROLL_THRESHOLD],
      [0, 1],
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* 折叠头部 */}
      <Animated.View style={[styles.header, headerAnimatedStyle, bgAnimatedStyle]}>
        {/* 大标题 */}
        <Animated.Text style={[styles.headerTitle, titleAnimatedStyle]}>
          我的音乐库
        </Animated.Text>

        {/* 折叠后的小标题 */}
        <Animated.Text style={[styles.headerSmallTitle, smallTitleStyle]}>
          我的音乐库
        </Animated.Text>
      </Animated.View>

      {/* 滚动内容 */}
      <Animated.ScrollView
        contentContainerStyle={{ paddingTop: HEADER_MAX_HEIGHT }}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />
        }
      >
        {DATA.map((item) => (
          <View key={item.id} style={styles.listItem}>
            <View style={styles.albumArt} />
            <View style={styles.listItemText}>
              <Text style={styles.listItemTitle}>{item.title}</Text>
              <Text style={styles.listItemSubtitle}>{item.artist}</Text>
            </View>
            <Text style={styles.listItemDuration}>
              {3 + (item.id % 4)}:{String((item.id * 17) % 60).padStart(2, '0')}
            </Text>
          </View>
        ))}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSmallTitle: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#333',
  },
  albumArt: {
    width: 48,
    height: 48,
    borderRadius: 6,
    backgroundColor: '#3a3a3a',
    marginRight: 12,
  },
  listItemText: { flex: 1 },
  listItemTitle: { color: '#fff', fontSize: 16, fontWeight: '500' },
  listItemSubtitle: { color: '#999', fontSize: 13, marginTop: 2 },
  listItemDuration: { color: '#888', fontSize: 13 },
});
