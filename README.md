# Plyr全屏助手

为Plyr播放器提供网页全屏功能的Chrome浏览器扩展。

## 功能特点

- 自动检测网页中的Plyr播放器
- 页面右下角显示悬浮按钮，可手动切换全屏
- 视频开始播放时自动启用全屏模式
- 状态持久化保存，刷新页面后保持设置
- 恢复原始布局，不影响网页正常使用

## 安装方法

### 1. 生成图标

在浏览器中打开 `icons/generate-icons.html`，点击"下载所有图标"按钮，将下载的图标文件放入 `icons` 文件夹中：
- `icon16.png`
- `icon48.png`
- `icon128.png`

### 2. 加载扩展

1. 打开Chrome浏览器，访问 `chrome://extensions/`
2. 开启右上角的"开发者模式"
3. 点击"加载已解压的扩展程序"
4. 选择本项目文件夹

## 使用说明

1. 访问包含Plyr播放器的网页
2. 页面右下角会出现悬浮按钮
3. 点击播放视频时，自动启用全屏
4. 随时可以点击按钮手动切换全屏状态

## 文件结构

```
plyr-fullscreen-extension/
├── manifest.json          # 扩展配置文件
├── content/
│   └── content.js         # 内容脚本（核心逻辑）
├── icons/
│   ├── generate-icons.html # 图标生成工具
│   ├── icon.svg            # SVG图标源文件
│   ├── icon16.png          # 16x16图标（需生成）
│   ├── icon48.png          # 48x48图标（需生成）
│   └── icon128.png         # 128x128图标（需生成）
└── README.md              # 说明文档
```

## 技术实现

- **Manifest V3**: 使用最新的Chrome扩展API
- **Content Script**: 注入到网页中操作DOM
- **MutationObserver**: 监听DOM变化，检测动态加载的播放器
- **Chrome Storage API**: 持久化保存开关状态

## 兼容性

- Chrome 88+
- Edge 88+
- 任何支持Plyr播放器的网站

## 开发者

本扩展使用原生JavaScript开发，无外部依赖。

## 许可

MIT License
