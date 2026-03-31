import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useRouter } from 'expo-router';

interface DemoItem {
  title: string;
  subtitle: string;
  route: string;
  tag: string;
  color: string;
  source: string;
}

const DEMOS: DemoItem[] = [
  {
    title: '🌟 淡入淡出',
    subtitle: 'Fade In / Fade Out — 最基础的动画效果',
    route: '/fade',
    tag: '基础',
    color: '#3498db',
    source: 'Reanimated entering/exiting',
  },
  {
    title: '📏 滑动入场',
    subtitle: 'Slide — 从各方向滑入的过渡效果',
    route: '/slide',
    tag: '基础',
    color: '#2ecc71',
    source: 'Reanimated withTiming',
  },
  {
    title: '🔮 缩放弹跳',
    subtitle: 'Scale Bounce — 弹性缩放，常用于点赞/收藏',
    route: '/scale-bounce',
    tag: '基础',
    color: '#e74c3c',
    source: 'Reanimated withSpring',
  },
  {
    title: '🃏 Tinder 滑动卡片',
    subtitle: '拖拽 + 旋转 + 物理回弹 + 堆叠景深',
    route: '/tinder-card',
    tag: '手势',
    color: '#e91e63',
    source: 'Reanimated + GestureHandler',
  },
  {
    title: '👇 可拖拽 Bottom Sheet',
    subtitle: '生产级底部抽屉，支持嵌套滚动',
    route: '/bottom-sheet',
    tag: '手势',
    color: '#9b59b6',
    source: '@gorhom/bottom-sheet',
  },
  {
    title: '🌊 折叠头部',
    subtitle: 'Spotify/音乐App 风格的滚动折叠动画',
    route: '/collapsible-header',
    tag: '滚动',
    color: '#1abc9c',
    source: 'Reanimated useAnimatedScrollHeader',
  },
  {
    title: '✨ 列表项入场动画',
    subtitle: 'FlatList 项目逐个交错入场',
    route: '/list-entrance',
    tag: '列表',
    color: '#f39c12',
    source: 'Reanimated Layout + withDelay',
  },
  {
    title: '🔄 共享元素转场',
    subtitle: 'SharedTransition — 页面间元素无缝过渡',
    route: '/shared-transition',
    tag: '转场',
    color: '#00bcd4',
    source: 'Reanimated SharedTransition',
  },
  {
    title: '🎪 弹簧物理',
    subtitle: '不同 damping/stiffness 的弹簧效果对比',
    route: '/spring-physics',
    tag: '物理',
    color: '#ff5722',
    source: 'Reanimated withSpring configs',
  },
  {
    title: '💡 骨架屏闪烁',
    subtitle: 'Skeleton Loading — 数据加载占位动画',
    route: '/skeleton',
    tag: '加载',
    color: '#607d8b',
    source: 'Reanimated withRepeat',
  },
  {
    title: '🎯 进度环',
    subtitle: 'Animated Progress Circle — 环形进度指示器',
    route: '/progress-ring',
    tag: '指示器',
    color: '#4caf50',
    source: 'Reanimated + Skia/SVG',
  },
  {
    title: '🔔 通知弹出',
    subtitle: 'Toast / Snackbar 从顶部/底部滑入',
    route: '/toast-notification',
    tag: '反馈',
    color: '#795548',
    source: 'Reanimated withSequence',
  },
];

const TAG_COLORS: Record<string, string> = {
  '基础': '#3498db',
  '手势': '#e91e63',
  '滚动': '#1abc9c',
  '列表': '#f39c12',
  '转场': '#00bcd4',
  '物理': '#ff5722',
  '加载': '#607d8b',
  '指示器': '#4caf50',
  '反馈': '#795548',
};

export default function Home() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.logo}>🎯 RN Animation Showcase</Text>
        <Text style={styles.desc}>
          React Native 精选动效集 · {DEMOS.length} 个可验证示例
        </Text>
        <Text style={styles.tech}>
          Reanimated 3 + Gesture Handler + Expo
        </Text>
      </View>

      <View style={styles.tags}>
        {Object.entries(TAG_COLORS).map(([tag, color]) => (
          <View key={tag} style={[styles.tag, { backgroundColor: color + '20', borderColor: color }]}>
            <Text style={[styles.tagText, { color }]}>{tag}</Text>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {DEMOS.map((demo) => (
          <TouchableOpacity
            key={demo.route}
            style={[styles.card, { borderLeftColor: demo.color }]}
            onPress={() => router.push(demo.route)}
            activeOpacity={0.7}
          >
            <Text style={styles.cardTitle}>{demo.title}</Text>
            <Text style={styles.cardSubtitle}>{demo.subtitle}</Text>
            <View style={styles.cardFooter}>
              <View style={[styles.miniTag, { backgroundColor: TAG_COLORS[demo.tag] + '20' }]}>
                <Text style={[styles.miniTagText, { color: TAG_COLORS[demo.tag] }]}>{demo.tag}</Text>
              </View>
              <Text style={styles.cardSource}>{demo.source}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          每个动效都可以单独运行验证 · 点击卡片进入详情
        </Text>
        <TouchableOpacity onPress={() => Linking.openURL('https://github.com/ych-chen/rn-animation-showcase')}>
          <Text style={styles.footerLink}>GitHub 仓库 →</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  content: { padding: 16 },
  header: { alignItems: 'center', paddingVertical: 24 },
  logo: { fontSize: 24, fontWeight: '800', color: '#fff' },
  desc: { fontSize: 14, color: '#888', marginTop: 8 },
  tech: { fontSize: 12, color: '#555', marginTop: 4 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginBottom: 16 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1 },
  tagText: { fontSize: 11, fontWeight: '600' },
  grid: { gap: 12 },
  card: {
    backgroundColor: '#1a1a2e', borderRadius: 12, padding: 16,
    borderLeftWidth: 4, shadowColor: '#000', shadowOpacity: 0.3,
    shadowRadius: 8, elevation: 4,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#fff' },
  cardSubtitle: { fontSize: 13, color: '#999', marginTop: 4 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 8 },
  miniTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  miniTagText: { fontSize: 10, fontWeight: '600' },
  cardSource: { fontSize: 10, color: '#666', flex: 1, textAlign: 'right' },
  footer: { alignItems: 'center', paddingVertical: 32 },
  footerText: { fontSize: 12, color: '#555' },
  footerLink: { fontSize: 14, color: '#3498db', marginTop: 8, fontWeight: '600' },
});
