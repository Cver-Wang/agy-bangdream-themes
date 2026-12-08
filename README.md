<div align="center">

<img src="./previews/banner.png" alt="BanG Dream! × Antigravity Themes" width="100%" />

<br /><br />

[![GitHub Stars](https://img.shields.io/github/stars/Cver-Wang/agy-bangdream-themes?style=for-the-badge&logo=github&color=ffe49c&labelColor=181236)](https://github.com/Cver-Wang/agy-bangdream-themes/stargazers)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=for-the-badge&logo=node.js&logoColor=white&labelColor=181236)](https://nodejs.org/)
[![Zero ASAR Patch](https://img.shields.io/badge/Zero_ASAR_Patch-Non--Invasive-32d8ff?style=for-the-badge&labelColor=181236)](#%E6%A0%B8%E5%BF%83%E7%89%B9%E8%89%B2)
[![Vol.1](https://img.shields.io/badge/Vol.1-3_Bands_Live-ff629c?style=for-the-badge&labelColor=181236)](#%E5%B7%B2%E4%B8%8A%E7%BA%BF%E4%B8%BB%E9%A2%98vol1)
[![License: MIT](https://img.shields.io/badge/Code_License-MIT-7aa2f7?style=for-the-badge&labelColor=181236)](./LICENSE)

<br />

**把 BanG Dream! 少女乐队演唱会舞台搬进 Google Antigravity ✨**

[核心特色](#核心特色) · [已上线主题](#已上线主题vol1) · [动态 GIF 画廊](#全员动态-gif-挂件画廊) · [快速安装](#快速安装) · [乐队路线图](#后续乐队更新路线图roadmap) · [常见问题](#常见问题) · [版权声明](#版权与免责声明)

</div>

---

> [!TIP]
> **多乐队和平共存，一键秒切！** 所有主题均为独立 Antigravity Sidecar 插件，**不修改 `app.asar`、不破坏客户端签名**；开启任意一支乐队时自动让位隐藏其他主题舞台层，打开原生 Settings / 弹窗时自动隐藏浮层不遮挡。

---

## ✨ 核心特色

| 特性 | 说明 |
| :--- | :--- |
| 🎨 **4× 动漫超分精修美学** | 全员立绘、队徽、成员印花与 Q 版合集均经本地 `RealESRGAN_x4plus_anime_6B` 4× 超分处理，搭配无色带微抖动丝绒舞台与纯 SVG 矢量装饰 |
| 💎 **左侧五人宝石快切栏** | 点谁即刻切谁登台，实时切换右下角 4× 超分大立绘并弹出对应成员印花气泡与专属和弦 |
| 🎞️ **全员动态 GIF 挂件** | 32–36 帧透明动图（可趴在输入框顶边或左下角舞台），Popipa & Mewtype 支持 **6 款内置全员动图画廊 + 本地自定义 GIF 上传** |
| 🎵 **乐队专属 Web Audio 和弦** | 每支乐队定制独立合成和弦（哥特 D 小调 / 星光 Dmaj9 / 赛博电音 Fmaj9），亦支持自定义上传 MP3/WAV |
| 🧩 **零侵入热开关 & Settings 避让** | 顶部悬浮药丸左键一键开关、右键打开快捷菜单；打开原生设置页或弹窗时自动隐藏左上角浮层不遮挡 |

---

## 🎸 已上线主题（Vol.1）

| 乐队 | 插件 ID | 美学风格与亮点 | 单独安装命令 |
| :---: | :---: | :--- | :--- |
| <img src="./plugins/agy-roselia/assets/roselia-logo.webp" width="130" /><br />**苍蓝蔷薇 · Roselia** | `agy-roselia` | 深海蓝丝绒哥特舞台 · 旋转玫瑰花丝 · 飘落蓝玫瑰花瓣 · 友希那抱猫动图 | `node install.mjs roselia` |
| <img src="./plugins/agy-popipa/assets/popipa-logo.webp" width="130" /><br />**星光璀璨 · Poppin'Party** | `agy-popipa` | 暮光莓紫香槟金舞台 · STAR BEAT! 星图罗盘 · 6+1 全员动图画廊 · Dmaj9 和弦 | `node install.mjs popipa` |
| <img src="./plugins/agy-mewtype/assets/mewtype-logo.webp" width="130" /><br />**梦限大霓虹 · Mewtype** | `agy-mewtype` | 赛博梦境午夜紫 × 电光青粉 · `∞` 全息雷达 · 6+1 全员动图画廊 · Fmaj9 电音琶音 | `node install.mjs mewtype` |

### 💙 01 · 苍蓝蔷薇 Roselia（`agy-roselia`）
<img src="./previews/roselia.jpg" alt="Roselia Theme Preview" width="100%" />

### ⭐ 02 · 星光璀璨 Poppin'Party（`agy-popipa`）
<img src="./previews/popipa.jpg" alt="Poppin'Party Theme Preview" width="100%" />

### ∞ 03 · 梦限大霓虹 Mugendai Mewtype（`agy-mewtype`）
<img src="./previews/mewtype.jpg" alt="Mugendai Mewtype Theme Preview" width="100%" />

---

## 🎞️ 全员动态 GIF 挂件画廊

> [!NOTE]
> 以下均为仓库内**真实透明背景动态 GIF 原图**，支持在侧边栏 Sidecar 面板中**所见即所得一键切换**，同时支持上传本地 `.gif / .webp / .png`（上限 3 MB）！

<div align="center">

| Roselia · 友希那抱猫 | Poppin'Party · 香澄吉他 | Mugendai Mewtype · 仲町霰 |
| :---: | :---: | :---: |
| <img src="./plugins/agy-roselia/assets/yukina-cat-pet.gif" width="132" /> | <img src="./plugins/agy-popipa/assets/kasumi-star-pet.gif" width="132" /> | <img src="./plugins/agy-mewtype/assets/gif-arale-megaphone.gif" width="132" /> |

</div>

<details>
<summary><b>🌟 展开查看 Poppin'Party 全部 6 款内置全员动态 GIF</b></summary>
<br />
<div align="center">

| 香澄 · 吉他 | 香澄 · 欢呼 | 多惠 · 吉他 | 里美 · 贝斯 | 沙绫 · 鼓点 | 有咲 · 琴键 |
| :---: | :---: | :---: | :---: | :---: | :---: |
| <img src="./plugins/agy-popipa/assets/kasumi-star-pet.gif" width="100" /> | <img src="./plugins/agy-popipa/assets/gif-kasumi-cheer.gif" width="100" /> | <img src="./plugins/agy-popipa/assets/gif-tae-guitar.gif" width="100" /> | <img src="./plugins/agy-popipa/assets/gif-rimi-bass.gif" width="100" /> | <img src="./plugins/agy-popipa/assets/gif-saaya-drum.gif" width="100" /> | <img src="./plugins/agy-popipa/assets/gif-arisa-keys.gif" width="100" /> |

</div>
</details>

<details>
<summary><b>∞ 展开查看 Mugendai Mewtype 全部 6 款内置全员动态 GIF</b></summary>
<br />
<div align="center">

| 仲町霰 · 扩音器 | 仲町霰 · 双马尾 | 野乃花 · 吉他 | 峰月律 · 赛博 | 藤都子 · 键盘 | 千石由乃 · DJ |
| :---: | :---: | :---: | :---: | :---: | :---: |
| <img src="./plugins/agy-mewtype/assets/gif-arale-megaphone.gif" width="100" /> | <img src="./plugins/agy-mewtype/assets/gif-arale-spark.gif" width="100" /> | <img src="./plugins/agy-mewtype/assets/gif-nonoka-guitar.gif" width="100" /> | <img src="./plugins/agy-mewtype/assets/gif-ritsu-cyber.gif" width="100" /> | <img src="./plugins/agy-mewtype/assets/gif-miyako-keys.gif" width="100" /> | <img src="./plugins/agy-mewtype/assets/gif-yuno-dj.gif" width="100" /> |

</div>
</details>

---

## 🚀 快速安装

### 环境要求
- **Google Antigravity** 桌面客户端（Windows / macOS / Linux）
- **Node.js 20+**（推荐 v20.13+）

### 1. 克隆并一键安装
```bash
git clone https://github.com/Cver-Wang/agy-bangdream-themes.git
cd agy-bangdream-themes

# 一键安装全部三套乐队主题
node install.mjs all
```

也可以只安装你想用的单支乐队：
```bash
node install.mjs roselia   # 仅安装 Roselia
node install.mjs popipa    # 仅安装 Poppin'Party
node install.mjs mewtype   # 仅安装 梦限大Mewtype
```

### 2. 开启与切换
1. 打开 Antigravity 左侧 **Plugins / 插件**，确认对应插件处于开启状态；
2. 点击主界面右上角的悬浮药丸按钮（`Roselia` / `Popipa` / `∞ Mewtype`）：
   - **左键**：一键开关该乐队主题；
   - **右键**：弹出快捷功能开关菜单；
3. 打开对应插件的 Sidecar 侧边栏设置面板，即可体验可视化立绘/动图画廊、自定义音效与本地动图上传。

---

## 🗺️ 后续乐队更新路线图（Roadmap）

<img src="./previews/roadmap.jpg" alt="Upcoming BanG Dream Bands Roadmap" width="100%" />

| 乐队 | 主题代号 | 状态 |
| :--- | :--- | :---: |
| **Roselia** | `agy-roselia` · 苍蓝蔷薇 | ✅ 已上线 |
| **Poppin'Party** | `agy-popipa` · 星光璀璨 | ✅ 已上线 |
| **Mugendai Mewtype（夢限大みゅーたいぷ）** | `agy-mewtype` · 梦限大霓虹 | ✅ 已上线 |
| **MyGO!!!!!** | 企划中 | 🚧 Coming Soon |
| **Ave Mujica** | 企划中 | 🚧 Coming Soon |
| **RAISE A SUILEN** | 企划中 | 🚧 Coming Soon |
| **Morfonica** | 企划中 | 🚧 Coming Soon |
| **Afterglow** | 企划中 | 🚧 Coming Soon |
| **Pastel＊Palettes** | 企划中 | 🚧 Coming Soon |
| **Hello, Happy World!** | 企划中 | 🚧 Coming Soon |

💬 **欢迎在 [Issues](https://github.com/Cver-Wang/agy-bangdream-themes/issues) 留言投票，呼声最高的乐队优先安排更新！** 如果喜欢这个项目，欢迎点亮右上角的 ⭐ **Star** 支持一下～

---

## ❓ 常见问题

<details>
<summary><b>Q1：装完后插件没立刻生效或更新后没刷新怎么办？</b></summary>

在 Antigravity 左侧 **Plugins / 插件** 中将对应插件开关 **关闭再打开一次** 即可热重载 Sidecar，无需重启整个客户端。
</details>

<details>
<summary><b>Q2：同时安装了多支乐队会冲突吗？</b></summary>

不会！三套插件内置了双向共存隔离逻辑：同时开启时只需关掉不想显示的那支乐队总开关，或者直接点击右上角快捷药丸即可瞬间切换。
</details>

<details>
<summary><b>Q3：想彻底卸载还原原版界面怎么办？</b></summary>

在插件设置面板点击底部「一键关闭并恢复原版」，或在 Antigravity 插件管理页禁用/删除 `~/.gemini/config/plugins/agy-*` 即可 100% 干净还原。
</details>

---

## ⚖️ 版权与免责声明

> [!IMPORTANT]
> - 本仓库的**源代码部分**基于 [MIT License](./LICENSE) 开源。
> - 本项目为 **BanG Dream! 粉丝向非官方免费二创美化插件**，与 Bushiroad Inc.、Craft Egg Inc. 及 Google Antigravity 官方无任何从属或合作关系。
> - 仓库中包含的所有角色立绘、乐队标志、印花等美术素材版权均归 **©BanG Dream! Project / ©Bushiroad All Rights Reserved.** 原权利方所有，仅限个人学习交流与桌面美化使用，**严禁用于任何商业用途**。
> - 如权利方认为本仓库中的任何素材涉及侵权，请通过 Issue 或邮件联系，我们将在第一时间核实并移除。
