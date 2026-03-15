# 旅行足迹地图 🗺️

在地图上展示旅行照片，记录你的足迹。

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-7.2-646CFF?logo=vite)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss)

## 功能

- **照片导入**：批量导入照片，自动提取 EXIF 地理位置信息
- **地图展示**：照片按位置聚合显示（约1公里范围），点击标记查看该位置的所有照片
- **双视图**：地图视图查看足迹分布，画廊视图网格浏览
- **筛选统计**：按时间范围、媒体类型筛选，统计访问城市数、照片数量
- **数据管理**：LocalStorage 本地存储，支持导入/导出 JSON

## 技术栈

- **框架**：React 19 + TypeScript + Vite 7
- **样式**：Tailwind CSS + shadcn/ui（40+ 预设组件）
- **地图**：Leaflet（命令式 API）
- **工具**：exifr（EXIF 提取）、date-fns（日期处理）

## 快速开始

```bash
cd app
npm install
npm run dev
```

访问 `http://localhost:5173`

### 构建

```bash
npm run build      # 输出到 dist/ 目录
npm run preview    # 预览构建结果
```

## 项目结构

```
app/
├── src/
│   ├── components/
│   │   ├── ui/              # shadcn/ui 组件（Button、Dialog 等）
│   │   ├── MapView.tsx      # 地图组件（Leaflet 命令式封装）
│   │   ├── GalleryView.tsx  # 画廊视图
│   │   ├── PhotoImport.tsx  # 照片导入
│   │   ├── PhotoPreview.tsx # 位置照片预览弹窗
│   │   ├── PhotoDetail.tsx  # 全屏照片浏览
│   │   ├── FilterPanel.tsx  # 筛选面板
│   │   ├── StatsPanel.tsx   # 统计面板
│   │   └── BottomNav.tsx    # 底部导航
│   ├── hooks/
│   │   └── usePhotoStorage.ts   # 照片 CRUD + LocalStorage 持久化
│   ├── types/
│   │   └── photo.ts         # Photo、PhotoGroup、LocationInfo 类型
│   ├── lib/
│   │   └── utils.ts         # cn() 等工具函数
│   ├── App.tsx              # 主应用（状态管理）
│   └── index.css            # Tailwind + CSS 变量
├── components.json          # shadcn/ui 配置
├── vite.config.ts           # Vite 配置（@/* 别名指向 src/）
└── tailwind.config.js       # Tailwind 主题配置
```

## 使用指南

### 导入照片

1. 点击右下角 **+** 按钮
2. 选择本地照片文件
3. 应用自动提取 GPS 信息，无 GPS 的照片可手动在地图上选点

### 浏览照片

- **地图视图**：点击标记查看该位置的所有照片
- **画廊视图**：网格浏览全部照片
- **全屏浏览**：左右键切换照片

### 筛选与统计

- 点击顶部 **筛选** 按钮，按时间（全部/一年内/年份/自定义日期）或类型筛选
- 点击顶部 **统计** 按钮查看照片数、城市数、时间分布图表

## 数据存储

数据保存在浏览器 LocalStorage，key 为 `photo-footprint-data`。

**备份数据**：

```javascript
// 浏览器控制台执行
const data = localStorage.getItem('photo-footprint-data');
const blob = new Blob([data], { type: 'application/json' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = 'travel-footprint-backup.json';
a.click();
```

**恢复数据**：

```javascript
const data = // 读取备份文件内容
localStorage.setItem('photo-footprint-data', data);
location.reload();
```

> ⚠️ 清理浏览器缓存会丢失数据，建议定期备份。

## 开发说明

### 路径别名

`@/*` 指向 `./src/*`，在 `vite.config.ts` 和 `tsconfig.json` 中配置。

### 状态管理

使用 `usePhotoStorage` Hook 管理照片状态，所有 CRUD 操作和持久化逻辑封装其中：

```typescript
const { photos, addPhotos, updatePhoto, deletePhoto, filterPhotos, getPhotoGroups } = usePhotoStorage();
```

### 地图实现

`MapView.tsx` 使用 Leaflet 命令式 API（refs），非 react-leaflet。标记使用自定义 `L.divIcon` 显示照片缩略图。

### 照片分组逻辑

`getPhotoGroups()` 按经纬度保留2位小数分组（约1公里范围）：

```typescript
const key = `${lat.toFixed(2)},${lng.toFixed(2)}`;
```

### 添加 shadcn/ui 组件

```bash
npx shadcn add button dialog
```

## 自定义配置

### 修改示例照片

编辑 `src/hooks/usePhotoStorage.ts` 中的 `samplePhotos` 数组。

### 修改地图默认中心

编辑 `src/components/MapView.tsx`：

```typescript
const map = L.map(mapContainerRef.current, {
  center: [35.8617, 104.1954], // 改为目标位置
  zoom: 4,
});
```

## 常见问题

**Q: 照片导入后不显示在地图上？**
A: 照片需包含 EXIF GPS 信息。iPhone 用户需在「设置 > 隐私与安全性 > 定位服务 > 相机」中选择「使用App期间」。

**Q: 支持视频吗？**
A: 数据结构已支持 `type: 'video'`，但视频播放功能待实现。

**Q: 如何部署？**
A: 运行 `npm run build` 后将 `dist/` 目录部署到任意静态托管服务（Vercel、Cloudflare Pages、GitHub Pages 等）。

## License

MIT
