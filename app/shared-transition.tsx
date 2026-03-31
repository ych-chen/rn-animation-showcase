/**
 * 共享元素转场 (Shared Transition)
 *
 * 使用 useSharedValue + useAnimatedStyle 手动实现卡片 → 详情的展开/收起动画。
 * 不依赖 react-native-screens 的 SharedTransition。
 *
 * 流程：
 * 1. 2×2 卡片网格，每张卡片含图片占位 + 标题
 * 2. 点击某张卡片 → 该卡片放大并移到顶部，原位置淡出其余卡片
 * 3. 下方展开详情区域（淡入）
 * 4. 点返回 → 缩回原位
 */

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';

const { width: SCREEN_W } = Dimensions.get('window');
// 卡片间距
const GAP = 12;
const PADDING = 16;
// 每张卡片宽度（2列）
const CARD_W = (SCREEN_W - PADDING * 2 - GAP) / 2;
const CARD_H = 180;
// 动画时长（毫秒）
const DURATION = 400;

interface CardData {
  id: number;
  title: string;
  color: string;
  description: string;
}

const CARDS: CardData[] = [
  { id: 0, title: '星空探索', color: '#6366f1', description: '在无垠的宇宙中，每一颗星都讲述着不同的故事。从银河系的旋臂到仙女座的碰撞，星空永远令人着迷。' },
  { id: 1, title: '海洋深处', color: '#0ea5e9', description: '深海之下隐藏着无数未知的生物和地貌，热泉口的生命形态挑战着我们对生存的认知。' },
  { id: 2, title: '山巅之上', color: '#22c55e', description: '攀登高峰不仅是体力的考验，更是意志的磨砺。站在山巅，世界尽收眼底。' },
  { id: 3, title: '城市脉搏', color: '#f59e0b', description: '霓虹闪烁的都市丛林中，每个人都在书写自己的篇章。城市的节奏就是生活的节拍。' },
];

export default function SharedTransitionScreen() {
  // 当前选中的卡片索引，null 表示未选中
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <View style={styles.container}>
      {/* 返回按钮 */}
      {selected !== null && (
        <TouchableOpacity style={styles.backBtn} onPress={() => setSelected(null)}>
          <Text style={styles.backText}>← 返回</Text>
        </TouchableOpacity>
      )}

      {selected === null ? (
        // ── 卡片网格 ──
        <View style={styles.grid}>
          {CARDS.map((card, index) => (
            <CardItem
              key={card.id}
              card={card}
              index={index}
              onPress={() => setSelected(index)}
            />
          ))}
        </View>
      ) : (
        // ── 详情页 ──
        <DetailView card={CARDS[selected]} onBack={() => setSelected(null)} />
      )}
    </View>
  );
}

/** 单张卡片（网格中） */
function CardItem({ card, index, onPress }: { card: CardData; index: number; onPress: () => void }) {
  // 入场动画：从透明 + 上移 → 原位
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(30);

  React.useEffect(() => {
    // 依次入场，每张卡片延迟 index * 100ms
    opacity.value = withDelay(
      index * 100,
      withTiming(1, { duration: DURATION, easing: Easing.out(Easing.cubic) }),
    );
    translateY.value = withDelay(
      index * 100,
      withTiming(0, { duration: DURATION, easing: Easing.out(Easing.cubic) }),
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Pressable onPress={onPress}>
      <Animated.View style={[styles.card, { backgroundColor: card.color }, animStyle]}>
        {/* 图片占位区 */}
        <View style={styles.imagePlaceholder}>
          <Text style={styles.emoji}>{['🌌', '🌊', '🏔️', '🌃'][index]}</Text>
        </View>
        <Text style={styles.cardTitle}>{card.title}</Text>
      </Animated.View>
    </Pressable>
  );
}

/** 详情页：展开的卡片 + 详情文字 */
function DetailView({ card, onBack }: { card: CardData; onBack: () => void }) {
  // 卡片放大动画
  const scale = useSharedValue(0.8);
  const cardOpacity = useSharedValue(0);
  // 详情文字淡入
  const detailOpacity = useSharedValue(0);
  const detailY = useSharedValue(20);

  React.useEffect(() => {
    // 卡片放大到位
    scale.value = withTiming(1, { duration: DURATION, easing: Easing.out(Easing.cubic) });
    cardOpacity.value = withTiming(1, { duration: DURATION });
    // 详情文字延迟淡入
    detailOpacity.value = withDelay(
      200,
      withTiming(1, { duration: 400 }),
    );
    detailY.value = withDelay(
      200,
      withTiming(0, { duration: 400, easing: Easing.out(Easing.quad) }),
    );
  }, []);

  const cardAnim = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: cardOpacity.value,
  }));

  const detailAnim = useAnimatedStyle(() => ({
    opacity: detailOpacity.value,
    transform: [{ translateY: detailY.value }],
  }));

  return (
    <View style={styles.detailContainer}>
      {/* 展开的卡片 */}
      <Animated.View style={[styles.detailCard, { backgroundColor: card.color }, cardAnim]}>
        <View style={styles.detailImagePlaceholder}>
          <Text style={styles.detailEmoji}>
            {['🌌', '🌊', '🏔️', '🌃'][card.id]}
          </Text>
        </View>
        <Text style={styles.detailTitle}>{card.title}</Text>
      </Animated.View>

      {/* 详情内容 */}
      <Animated.View style={[styles.detailBody, detailAnim]}>
        <Text style={styles.detailDescription}>{card.description}</Text>
        <Text style={styles.detailDescription}>{card.description}</Text>

        <TouchableOpacity style={styles.closeBtn} onPress={onBack}>
          <Text style={styles.closeBtnText}>收起</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

// ── 样式 ──
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
    paddingTop: 60,
    paddingHorizontal: PADDING,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
  },
  card: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 16,
    padding: 12,
    justifyContent: 'flex-end',
  },
  imagePlaceholder: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: CARD_W - 24,
    height: 90,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 36 },
  cardTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  backBtn: {
    marginBottom: 16,
  },
  backText: {
    color: '#a5b4fc',
    fontSize: 16,
    fontWeight: '600',
  },
  detailContainer: {
    flex: 1,
  },
  detailCard: {
    width: '100%',
    height: 240,
    borderRadius: 20,
    padding: 20,
    justifyContent: 'flex-end',
    marginBottom: 20,
  },
  detailImagePlaceholder: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    height: 140,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailEmoji: { fontSize: 56 },
  detailTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '800',
  },
  detailBody: {
    paddingHorizontal: 4,
  },
  detailDescription: {
    color: '#cbd5e1',
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 12,
  },
  closeBtn: {
    marginTop: 12,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 10,
  },
  closeBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});
