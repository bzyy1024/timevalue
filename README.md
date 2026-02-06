# 🧮 TimeValue - 专业金融计算器

一个功能强大、界面简洁的专业金融计算工具，支持多种金融计算场景。

**🌐 在线体验**: [https://timevalue.thinkmeta.site/](https://timevalue.thinkmeta.site/)

## ✨ 功能特性

- 🏦 **TVM 货币时间价值计算** - 计算现值(PV)、终值(FV)、期数(N)、利率(I/Y)、付款(PMT)
- 💰 **现金流分析** - NPV、IRR等投资决策工具
- 📊 **贷款摊销** - 详细的贷款还款计划和成本分析
- 📈 **债券计算** - 债券价格、收益率、久期等计算
- 🔄 **利率转换** - 不同周期利率的相互转换
- 📅 **日期计算** - 财务计期间和日期差计算
- 🌓 **深浅主题** - 自动跟随系统，支持手动切换
- 📱 **响应式设计** - 完美适配桌面和移动设备

## 🛠 技术栈

- **前端框架**: [Next.js 16](https://nextjs.org) (Standalone 部署)
- **UI 组件库**: [shadcn/ui](https://ui.shadcn.com/)
- **样式方案**: [Tailwind CSS 3](https://tailwindcss.com/)
- **React**: v19
- **运行环境**: Node.js 20+

## 🚀 快速开始

### 本地开发

```bash
# 克隆项目
git clone https://github.com/yourusername/timevalue.git
cd timevalue

# 安装依赖（使用 pnpm）
pnpm install

# 启动开发服务器
pnpm dev
```

打开浏览器访问 [http://localhost:3000](http://localhost:3000)

### Docker 部署

最简单的部署方式是使用 Docker 镜像：

```bash
docker run -d \
  --restart=always \
  -p 3000:3000 \
  --name timevalue \
  bzyy2020/timevalue
```

然后访问 `http://localhost:3000`

### 构建生产版本

```bash
# 构建 Standalone 镜像
pnpm build
docker build -t timevalue:latest .

# 标记和推送到镜像仓库
docker tag timevalue:latest bzyy2020/timevalue:latest
docker push bzyy2020/timevalue:latest
```

## 📁 项目结构

```
src/
├── app/              # Next.js App Router
│   ├── layout.tsx    # 全局布局
│   ├── page.tsx      # 首页
│   └── globals.css   # 全局样式
├── components/       # React 组件
│   ├── calculator/   # 计算器组件（TVM、现金流等）
│   └── ui/          # shadcn/ui 基础组件
└── lib/             # 工具函数和计算逻辑
```

## 🔧 配置说明

- `next.config.ts` - Next.js 配置（已启用 standalone 模式和 React Compiler）
- `tailwind.config.js` - Tailwind CSS 主题配置
- `postcss.config.mjs` - PostCSS 和 Tailwind 处理配置
- `tsconfig.json` - TypeScript 类型配置

## 📦 依赖说明

### 生产依赖
- `next`: Next.js 框架
- `react`, `react-dom`: React 库
- `next-themes`: 主题管理
- `@radix-ui/*`: 无头 UI 组件
- `lucide-react`: 图标库
- `tailwindcss`, `tailwind-merge`: 样式处理

### 开发依赖
- `typescript`: TypeScript 支持
- `tailwindcss`: CSS 框架
- `postcss`, `autoprefixer`: CSS 后处理
- `eslint`, `eslint-config-next`: 代码检查

## 🌐 环境变量

默认不需要配置任何环境变量，项目开箱即用。

## 📝 使用指南

1. **选择计算类型** - 在顶部 Tab 栏选择要使用的计算工具
2. **输入参数** - 填入已知的财务参数
3. **指定目标** - 选择要计算的目标值
4. **点击计算** - 获得结果，也可点击"重置"清空重新计算

## 🐛 常见问题

**Q: 为什么使用 Standalone 部署模式？**
A: Standalone 模式下，镜像体积更小（~200MB），不需要 pnpm，仅依赖 Node.js 运行时，部署更快更高效。

**Q: 支持离线使用吗？**
A: 支持。应用是纯前端计算，所有逻辑都在浏览器执行，无需后端服务或网络连接。

**Q: 可以修改主题颜色吗？**
A: 可以。修改 `tailwind.config.js` 中的主题配置，然后重新构建即可。

## 📄 许可证

MIT License - 欢迎自由使用、修改和分发

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！请遵循以下步骤：

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📧 联系方式

- 官方网站: [https://timevalue.thinkmeta.site/](https://timevalue.thinkmeta.site/)
- Docker 镜像: [bzyy2020/timevalue](https://hub.docker.com/r/bzyy2020/timevalue)

---

Made with ❤️ for Financial Computing
