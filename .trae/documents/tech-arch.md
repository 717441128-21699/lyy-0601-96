## 1. Architecture Design

```mermaid
graph TD
    subgraph "前端层 (React 18)"
        A["页面组件层"] --> A1["关卡大厅 Lobby"]
        A --> A2["角色状态 Status"]
        A --> A3["物资背包 Inventory"]
        A --> A4["场景地图 Map"]
        A --> A5["事件选择 Event"]
        A --> A6["知识问答 Quiz"]
        A --> A7["成绩回顾 Result"]
        
        B["状态管理层 (Zustand)"] --> B1["游戏状态 Store"]
        B --> B2["玩家状态 Store"]
        B --> B3["物资数据 Store"]
        
        C["业务逻辑层"] --> C1["游戏引擎"]
        C --> C2["事件系统"]
        C --> C3["计分系统"]
    end
    
    subgraph "数据层"
        D["静态数据"] --> D1["剧本数据 (JSON)"]
        D --> D2["题库数据 (JSON)"]
        D --> D3["地图数据 (JSON)"]
        D --> D4["物资数据 (JSON)"]
        
        E["本地存储"] --> E1["localStorage"]
        E --> E2["游戏进度保存"]
        E --> E3["班级成绩记录"]
    end
    
    subgraph "视觉层"
        F["样式系统 (TailwindCSS 3)"]
        G["动画系统 (Framer Motion)"]
        H["图标系统 (Lucide React)"]
    end
```

## 2. Technology Description

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **状态管理**：Zustand@4（轻量级，适合游戏状态管理）
- **样式方案**：TailwindCSS@3 + CSS Variables
- **路由管理**：React Router@6
- **动画库**：Framer Motion@11
- **图标库**：Lucide React
- **数据持久化**：localStorage + 自定义封装
- **图表**：Recharts（雷达图、柱状图）
- **无后端设计**：所有数据本地存储，班级排名基于mock数据模拟

## 3. Route Definitions

| Route | 页面名称 | 说明 |
|-------|---------|------|
| `/` | 关卡大厅 | 游戏入口，选择剧本和班级 |
| `/game` | 游戏主界面 | 包含状态/背包/地图的三栏布局 |
| `/game/event` | 事件弹窗 | 覆盖在游戏界面之上 |
| `/game/quiz` | 知识问答 | 覆盖在游戏界面之上 |
| `/result` | 成绩回顾 | 游戏结束后的综合评价页面 |

## 4. Data Model

### 4.1 核心数据模型

```mermaid
erDiagram
    GAME ||--|| PLAYER : has
    GAME ||--o{ ITEM : contains
    GAME ||--o{ TEAMMATE : has
    GAME ||--o{ EVENT : triggers
    GAME ||--o{ QUESTION : contains
    GAME ||--o{ MAP_ROOM : has
    PLAYER ||--o{ INVENTORY : has
    PLAYER ||--|| STATS : has
    
    GAME {
        string id PK
        string scenario "地震/暴雨/火灾"
        string difficulty
        string className
        int score
        int timeRemaining
        string phase "探索/事件/问答/救援"
        boolean isCompleted
        string currentRoom
        string[] unlockedBadges
        object[] choiceHistory
    }
    
    PLAYER {
        string id PK
        string name
        int health
        int stamina
        int morale
    }
    
    STATS {
        int decisionMaking
        int knowledge
        int teamwork
        int survival
    }
    
    ITEM {
        string id PK
        string name
        string emoji
        string description
        int quantity
        string effect "恢复体力/健康等"
    }
    
    TEAMMATE {
        string id PK
        string name
        int health
        string status "正常/受伤/昏迷"
        string injury
    }
    
    EVENT {
        string id PK
        string title
        string description
        string image
        object[] options
        string correctChoice
    }
    
    QUESTION {
        string id PK
        string question
        string[] options
        int correctIndex
        string explanation
        string knowledgePoint
    }
    
    MAP_ROOM {
        string id PK
        string name
        string type "安全/危险/未知"
        boolean isExplored
        string[] items
        string[] neighbors
    }
    
    INVENTORY {
        string itemId FK
        int quantity
    }
```

### 4.2 状态管理设计

**游戏状态 (useGameStore)**
- 核心状态：scenario, difficulty, className, score, timeRemaining, phase, currentRoom
- 操作方法：startGame, changeRoom, triggerEvent, completeQuiz, useItem, saveProgress, loadProgress

**玩家状态 (usePlayerStore)**
- 核心状态：health, stamina, morale, teammates, inventory
- 操作方法：updateStats, healTeammate, addItem, removeItem, useItem

**数据状态 (useDataStore)**
- 核心状态：scenarios, questions, events, mapData, items, badges, classRankings
- 操作方法：loadData, getRandomQuestion, getEventById

## 5. 项目目录结构

```
src/
├── components/           # 可复用组件
│   ├── ui/              # 基础UI组件
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── Modal.tsx
│   │   └── Badge.tsx
│   ├── layout/          # 布局组件
│   │   ├── GameLayout.tsx
│   │   ├── Sidebar.tsx
│   │   └── Header.tsx
│   └── game/            # 游戏特色组件
│       ├── StatusPanel.tsx
│       ├── InventoryGrid.tsx
│       ├── MapView.tsx
│       ├── EventModal.tsx
│       ├── QuizModal.tsx
│       └── Timeline.tsx
├── pages/               # 页面组件
│   ├── Lobby.tsx
│   ├── Game.tsx
│   └── Result.tsx
├── store/               # 状态管理
│   ├── useGameStore.ts
│   ├── usePlayerStore.ts
│   └── useDataStore.ts
├── data/                # 静态数据
│   ├── scenarios/       # 剧本数据
│   │   ├── earthquake.json
│   │   ├── rainstorm.json
│   │   └── fire.json
│   ├── questions/       # 题库
│   │   ├── earthquake.json
│   │   ├── rainstorm.json
│   │   └── fire.json
│   ├── items.json
│   ├── badges.json
│   └── classRankings.json
├── types/               # TypeScript 类型定义
│   ├── game.ts
│   ├── player.ts
│   └── inventory.ts
├── hooks/               # 自定义Hooks
│   ├── useTimer.ts
│   ├── useEventSystem.ts
│   └── useBadgeSystem.ts
├── utils/               # 工具函数
│   ├── storage.ts
│   ├── scoring.ts
│   └── suggestions.ts
├── App.tsx
├── main.tsx
└── index.css
```

## 6. 关键技术实现要点

### 6.1 游戏引擎核心
- **事件触发系统**：基于概率和位置的事件触发，每次移动有30%概率触发随机事件
- **状态衰减系统**：每30秒体力-2，健康过低影响移动速度
- **计时器**：独立的React Hook管理游戏倒计时

### 6.2 通讯修复小游戏
- 简化为序列记忆游戏：展示3-5个按钮序列，玩家按顺序点击完成修复
- 失败惩罚：额外消耗10体力

### 6.3 学习建议生成
- 基于错误选择的类型（知识类/判断类/协作类）进行分类统计
- 匹配对应的知识点和改进建议
- 生成个性化的学习路径推荐

### 6.4 徽章系统
- 成就类型：生存大师、知识达人、团队领袖、急救专家等
- 解锁条件：特定分数、无错误通关、救助所有队友等
- 徽章数据持久化存储

### 6.5 动画效果实现
- 页面切换：Framer Motion的AnimatePresence
- 状态变化：数值过渡动画
- 危险提示：CSS keyframes闪烁动画
- 物品获得：Lottie动画或CSS transform飞入效果

## 7. 性能优化考虑

- 数据预加载：游戏开始前预加载所有剧本数据
- 状态分片：避免单一状态过大，使用Zustand的selectors按需订阅
- 组件记忆化：合理使用React.memo和useMemo
- 动画性能：优先使用transform和opacity属性动画
- 图片懒加载：使用React.lazy和Suspense进行代码分割
