# 🎯 RN Animation Showcase

> React Native 精选动效集 — 12 个可验证、可运行的动画示例

## 预览

每个动效都是一个独立页面，点击即可进入体验：

| # | 动效 | 类型 | 原理 |
|---|------|------|------|
| 1 | 🌟 淡入淡出 | 基础 | Reanimated entering/exiting |
| 2 | 📏 滑动入场 | 基础 | withTiming + Easing |
| 3 | 🔮 缩放弹跳 | 基础 | withSpring 弹簧 |
| 4 | 🃏 Tinder 滑动卡片 | 手势 | PanGesture + 物理回弹 |
| 5 | 👇 Bottom Sheet | 手势 | 拖拽 + 档位吸附 |
| 6 | 🌊 折叠头部 | 滚动 | scrollY 驱动联动 |
| 7 | ✨ 列表入场动画 | 列表 | 交错 withDelay |
| 8 | 🔄 共享元素转场 | 转场 | SharedValue 位置动画 |
| 9 | 🎪 弹簧物理 | 物理 | damping/stiffness 对比 |
| 10 | 💡 骨架屏闪烁 | 加载 | withRepeat 闪烁 |
| 11 | 🎯 进度环 | 指示器 | 圆弧 + 颜色渐变 |
| 12 | 🔔 通知弹出 | 反馈 | withSpring + 堆叠 |

## 快速开始

```bash
# 克隆仓库
git clone https://github.com/ych-chen/rn-animation-showcase.git
cd rn-animation-showcase

# 安装依赖
npm install

# 启动（Expo）
npx expo start
```

> 需要 Expo Go App（iOS/Android）或模拟器

## 技术栈

- **React Native** 0.76
- **Reanimated 3** — UI 线程动画
- **Gesture Handler** — 手势识别
- **Expo Router** — 文件路由
- **TypeScript**

## 项目结构

```
app/
├── _layout.tsx              # 导航布局
├── index.tsx                # 首页（动效列表）
├── fade.tsx                 # 淡入淡出
├── slide.tsx                # 滑动入场
├── scale-bounce.tsx         # 缩放弹跳
├── tinder-card.tsx          # Tinder 滑动卡片
├── bottom-sheet.tsx         # Bottom Sheet
├── collapsible-header.tsx   # 折叠头部
├── list-entrance.tsx        # 列表入场动画
├── shared-transition.tsx    # 共享元素转场
├── spring-physics.tsx       # 弹簧物理
├── skeleton.tsx             # 骨架屏闪烁
├── progress-ring.tsx        # 进度环
└── toast-notification.tsx   # 通知弹出
```

## 动效设计原则

1. **60fps** — 所有动画跑在 UI 线程（Reanimated Worklet）
2. **可交互** — 每个效果都可以点击、拖拽、滚动触发
3. **可对比** — 同类效果展示不同参数的对比
4. **可复用** — 代码结构清晰，可直接复制到项目中使用

## License

MIT

---

> 基于 [React Native 动画多智能体协同研究](https://github.com/ych-chen/rn-animation-showcase) 项目生成
