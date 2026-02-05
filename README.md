# 🌐 Immersive Translate

> 选中网页文本，右键翻译，译文与原文并排显示的浏览器扩展

![Chrome](https://img.shields.io/badge/Chrome-Extension-green?logo=google-chrome)
![Edge](https://img.shields.io/badge/Edge-Add_ons-blue?logo=microsoft-edge)
![License](https://img.shields.io/badge/license-MIT-purple)
![Manifest](https://img.shields.io/badge/Manifest-V3-orange)

## ✨ 特性

- 🎯 **一键翻译** - 选中文本，右键菜单立即翻译
- 📖 **沉浸式显示** - 译文直接插入页面，与原文并排显示
- 🔧 **高度可定制** - 支持自定义 API 端点和请求格式
- 🌍 **多 API 支持** - OpenAI、DeepSeek、Moonshot、百川、零一万物等
- 💅 **美观 UI** - 紫色渐变主题，支持暗色模式
- 🔒 **隐私优先** - 无数据收集，无追踪，本地存储配置

## 📸 预览

```
The ICML 2026 Policy (ICML 2026 政策已宣布) for LLM use...
```

## 🚀 快速开始

### 安装方法

#### Chrome / Edge

1. 下载或克隆此仓库
2. 打开浏览器的扩展管理页面：
   - Chrome: `chrome://extensions/`
   - Edge: `edge://extensions/`
3. 开启"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择项目文件夹

### 配置 API

1. 点击浏览器工具栏中的扩展图标
2. 填写 API 配置：
   - **API 端点** - 你的 API 服务地址
   - **API Key** - 你的 API 密钥
   - **模型** - 要使用的模型名称
3. 保存设置

### 使用

1. 在网页中选中任意文本
2. 右键选择"翻译选中文本"
3. 译文即刻显示在原文旁边

## 🔧 支持的 API

本扩展支持任何 OpenAI 兼容的 API：

| 服务商 | 端点示例 |
|--------|----------|
| OpenAI | `https://api.openai.com/v1/chat/completions` |
| DeepSeek | `https://api.deepseek.com/v1/chat/completions` |
| Moonshot (Kimi) | `https://api.moonshot.cn/v1/chat/completions` |
| 百川 | `https://api.baichuan-ai.com/v1/chat/completions` |
| 零一万物 (Yi) | `https://api.lingyiwanwu.com/v1/chat/completions` |

## 📁 项目结构

```
immersive-translate/
├── manifest.json       # 扩展配置 (Manifest V3)
├── background.js       # 后台服务
├── content.js          # 内容脚本
├── content.css         # 样式文件
├── popup/              # 设置页面
│   ├── popup.html
│   ├── popup.js
│   └── popup.css
└── icons/              # 图标文件
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## 🛠️ 技术栈

- **Manifest V3** - 最新扩展规范
- **Vanilla JavaScript** - 无框架依赖
- **Chrome Extension APIs** - 原生浏览器 API
- **CSS3** - 现代样式和动画

## 📋 权限说明

| 权限 | 用途 |
|------|------|
| `contextMenus` | 创建右键菜单 |
| `storage` | 保存 API 配置 |
| `activeTab` | 在当前页面显示翻译 |
| `scripting` | 动态注入翻译脚本 |

## 🔐 隐私政策

本扩展：
- ❌ 不收集任何用户数据
- ❌ 不进行用户追踪
- ❌ 不发送数据到第三方服务器（除用户配置的翻译 API）
- ✅ 所有配置存储在浏览器本地
- ✅ API Key 仅用于向用户指定的服务发送请求

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

[MIT License](LICENSE)

## 🙏 致谢

感谢所有为翻译 API 提供服务的公司！

---

如果觉得有用，请给个 ⭐️
