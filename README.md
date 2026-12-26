<div align="center">

# 🖼️ GitHub Fancybox Lightbox

**给 GitHub 加上丝滑的 Fancybox 图片灯箱，点击 README 图片不再跳转原图页**

[![Version](https://img.shields.io/badge/version-1.0.0-2ea44f?style=flat-square)](https://github.com/hengxin007/github-fancybox-lightbox/blob/main/github-fancybox-lightbox.user.js)
[![Powered by Fancybox](https://img.shields.io/badge/Fancybox-v5.0-0969da?style=flat-square)](https://fancyapps.com/fancybox/)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-Supported-00485b?style=flat-square&logo=tampermonkey&logoColor=white)](https://www.tampermonkey.net/)
[![Violentmonkey](https://img.shields.io/badge/Violentmonkey-Supported-5a67d8?style=flat-square)](https://violentmonkey.github.io/)
[![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](./LICENSE)

<br />

[![点击一键安装脚本](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F_%E4%B8%80%E9%94%AE%E5%AE%89%E8%A3%85%E6%B2%B9%E7%8C%B4%E8%84%9A%E6%9C%AC-2ea44f?style=for-the-badge)](https://raw.githubusercontent.com/hengxin007/github-fancybox-lightbox/main/github-fancybox-lightbox.user.js)

</div>

---

## ✨ 为什么做这个脚本？

浏览 GitHub 仓库的 **README、Issue、PR、Wiki** 时，每当想放大看一张截图或架构图，点击图片总会直接跳转到 `/blob/` 原图页面，看完还得按返回、重新找刚才阅读的位置，体验非常割裂。

安装本脚本后，点击 Markdown 内容区中的图片即可原地弹出 **Fancybox v5** 灯箱，支持滚轮无级缩放、同页多图切换、旋转翻转与一键下载，让阅读体验一气呵成。

---

## 🚀 核心特性

| 特性 | 说明 |
| :--- | :--- |
| 🎯 **全场景覆盖** | 自动适配仓库 **README**、**Issue**、**PR**、**Wiki**、**Release**、**Discussions** 及单独打开的 `.md` 文件 |
| 🧠 **智能防误触** | 自动放行 Shields.io 等状态徽章、Emoji、行内小图标，以及带外部跳转链接的图片（如下载按钮、视频封面、赞助链接） |
| 🔍 **完整看图工具栏** | 支持滚轮缩放（最高 4×）、1:1 原尺寸切换、旋转、水平/垂直翻转、底部缩略图导航、幻灯片播放与原图下载 |
| ⌨️ **同页相册切换** | 自动将同一篇 Markdown 内的内容图片编组，支持键盘 `←` / `→` 快速切换上一张 / 下一张 |
| 🌗 **暗黑模式友好** | 兼容 `<picture>` 亮暗双图切换；透明底 PNG / SVG 自动匹配 GitHub 当前主题背景色，黑字架构图不发糊 |
| 🔒 **稳定可靠** | 通过 `@require` + `GM_addStyle` 完美绕过 GitHub 严格 CSP；兼容私有仓库图片与 Turbo 无刷新页面跳转 |

---

## 📦 安装方式

### 方式一：一键安装（推荐）

1. 确保浏览器已安装 **[Tampermonkey（篡改猴）](https://www.tampermonkey.net/)** 或 **[Violentmonkey（暴力猴）](https://violentmonkey.github.io/)** 扩展。
2. 点击上方「**一键安装油猴脚本**」按钮，或直接打开：
   > https://raw.githubusercontent.com/hengxin007/github-fancybox-lightbox/main/github-fancybox-lightbox.user.js
3. 在弹出的扩展确认页点击 **安装** 即可，后续支持自动检测更新。

<details>
<summary><b>方式二：手动复制安装</b></summary>

1. 打开 [`github-fancybox-lightbox.user.js`](./github-fancybox-lightbox.user.js) 复制全部代码。
2. 点击浏览器中的油猴图标 → **添加新脚本**。
3. 清空编辑器默认模板，粘贴代码并按 `Ctrl + S`（macOS 为 `Cmd + S`）保存即可。

</details>

---

## 🎮 操作指南

| 操作 | 效果 |
| :--- | :--- |
| **左键点击图片** | 在 Fancybox 灯箱中打开预览 |
| **鼠标滚轮** | 放大 / 缩小图片（最高支持 4 倍） |
| **拖拽图片** | 放大状态下平移查看细节 |
| **`←` / `→` 方向键** | 切换当前文档的上一张 / 下一张图片 |
| **`Esc` 或点击空白遮罩** | 关闭灯箱 |
| **`Ctrl + 点击` / `Cmd + 点击` / 中键点击** | 保留 GitHub 原生行为，在新标签页打开原图链接 |

> [!TIP]
> 本 README 顶部的徽章和「一键安装」按钮本身就是带外链的图片，安装脚本后依然可以正常点击跳转，不会被灯箱误拦截。

---

## 🧩 拦截策略说明

为了不破坏 GitHub 原生交互，脚本对 `.markdown-body` 内的 `<img>` 做了精细分流：

- **✅ 会触发灯箱预览**
  - 仓库内的相对/绝对路径图片（如 `![screenshot](./docs/demo.png)`）
  - GitHub 粘贴上传的附件图片（`github.com/user-attachments/assets/...`）
  - 经由 GitHub Camo 代理的常规外部内容图片
  - 私有仓库的签名图片（`private-user-images.githubusercontent.com`）
- **⏭️ 自动放行（保持原生行为）**
  - `shields.io`、`badgen.net`、`codecov.io`、GitHub Actions Workflow 等状态徽章
  - 指向网页、Release、文档、视频等非图片地址的外链图片（`[![text](img)](https://...)`）
  - GitHub Emoji 与尺寸 ≤ 32×32 px 的行内小图标

---

## 🛠️ 致谢与协议

- 灯箱引擎由 [Fancyapps Fancybox v5](https://fancyapps.com/fancybox/) 提供驱动。
- 本项目基于 [MIT License](./LICENSE) 开源，欢迎提 Issue 或 PR 共同改进。
