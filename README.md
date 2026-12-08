# BanG Dream! × Antigravity Themes

<div align="center">

**将 BanG Dream! 少女乐队演唱会舞台搬进 Google Antigravity ✨**

零修改安装包（Zero ASAR Patch） · 全员 4× 动漫超分立绘 · 全员可动 GIF 挂件 · 可视化 Sidecar 画廊面板 · 多乐队和平共存一键秒切

[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/Code%20License-MIT-6ea8ff)](./LICENSE)
[![Status](https://img.shields.io/badge/Vol.1-3%20Bands%20Live-ff629c)](#%E5%B7%B2%E4%B8%8A%E7%BA%BF%E4%B8%BB%E9%A2%98-vol1)

</div>

---

## ✨ 项目特色

- **无侵入零改包架构**：基于 Antigravity 官方插件与 Sidecar Web UI，通过运行时 CDP 注入，不修改 `app.asar`、不破坏客户端签名，关闭总开关或禁用插件即完整还原原版界面。
- **4× 动漫超分精修美学**：全员立绘、队徽、成员印花与 Q 版合集均经 `RealESRGAN_x4plus_anime_6B` 4× 超分处理，搭配无色带微抖动丝绒背景与纯 SVG 矢量舞台装饰。
- **丰富互动与个性化面板**：
  - 左侧 **五人宝石头像快切栏**：点谁即刻切谁登台并弹出专属成员印花气泡与合成和弦；
  - **可动透明 GIF 挂件**（趴在输入框顶边 / 左下角舞台可选），Poppin'Party 与 Mugendai Mewtype 支持 **6 款内置全员动图画廊 + 本地自定义 GIF/动图上传**；
  - **内置乐队风格 Web Audio 和弦**（支持自定义上传 MP3/WAV）；
  - **新建会话页官方居中徽标替换** & **侧边栏思考动画替换**；
  - **Settings / 管理页 / 弹窗自动避让**：打开原生设置或模态框时自动隐藏浮层不遮挡；
  - **多乐队共存无冲突**：顶部快捷药丸自动错位，开启任意乐队自动让位隐藏其他主题舞台层。

---

## 🎸 已上线主题（Vol.1）

### 1. 苍蓝蔷薇 · Roselia（`agy-roselia`）
深海蓝丝绒哥特舞台 × 旋转玫瑰彩窗花丝 × 飘落蓝玫瑰花瓣 × 可动友希那抱猫 GIF 挂件 × 全员五人超分立绘。

![Roselia Preview](./previews/roselia.jpg)

---

### 2. 星光璀璨 · Poppin'Party（`agy-popipa`）
暮光莓紫香槟金舞台 × STAR BEAT! 星图罗盘 × 五人 Q 版乐队角落 × **6 款全员可切动态 GIF 画廊 + 本地自定义 GIF 上传** × Dmaj9 星光吉他和弦。

![Poppin'Party Preview](./previews/popipa.jpg)

---

### 3. 梦限大霓虹 · Mugendai Mewtype（`agy-mewtype`）
赛博梦境午夜紫 × 电光青粉 `∞` 全息雷达 × 飘落 `∞` 光符与音符 × 五人虚拟乐队同台 × **6 款全员动态 GIF 画廊 + 本地自定义 GIF 上传** × Future-Bass Fmaj9 合成琶音。

![Mugendai Mewtype Preview](./previews/mewtype.jpg)

---

## 🚀 快速安装

### 环境要求
- **Google Antigravity**（桌面客户端）
- **Node.js 20+**（推荐 v20.13+，跨平台支持 Windows / macOS / Linux）

### 一键安装全部三套主题
```bash
git clone https://github.com/Cver-Wang/agy-bangdream-themes.git
cd agy-bangdream-themes
node install.mjs all
```

### 或者只安装单支乐队
```bash
node install.mjs roselia
node install.mjs popipa
node install.mjs mewtype
```

安装脚本会自动将插件复制到 `~/.gemini/config/plugins/` 并自动绑定本机 Node 可执行路径（无需手动配置 PATH）。

### 使用方式
1. 打开 Antigravity，在左侧 **Plugins / 插件** 中确认对应插件已启用；
2. 点击界面右上角的悬浮快捷药丸（`Roselia` / `Popipa` / `∞ Mewtype`）：
   - **左键**：一键开关该乐队主题；
   - **右键**：弹出快捷功能开关菜单；
3. 打开对应插件的 Sidecar 侧边栏设置面板，即可体验可视化立绘/动图画廊、自定义音效与动图上传。

---

## 🗺️ 后续乐队更新路线图（Roadmap）

![Upcoming Bands Roadmap](./previews/roadmap.jpg)

- [x] **Roselia** — 苍蓝蔷薇（`agy-roselia`）
- [x] **Poppin'Party** — 星光璀璨（`agy-popipa`）
- [x] **Mugendai Mewtype（夢限大みゅーたいぷ）** — 梦限大霓虹（`agy-mewtype`）
- [ ] **MyGO!!!!!**
- [ ] **Ave Mujica**
- [ ] **RAISE A SUILEN**
- [ ] **Morfonica**
- [ ] **Afterglow**
- [ ] **Pastel＊Palettes**
- [ ] **Hello, Happy World!**

欢迎在 Issues 中留言投票你想最先看到的下一支乐队！

---

## ⚠️ 版权与免责声明（Disclaimer）

- 本项目的**源代码部分**基于 [MIT License](./LICENSE) 开源。
- 本项目为 **BanG Dream! 粉丝向非官方免费二创美化插件**，与 Bushiroad Inc.、Craft Egg Inc. 及 Google Antigravity 官方无任何从属或合作关系。
- 仓库中包含的所有角色立绘、乐队标志、印花等美术素材版权均归 **©BanG Dream! Project / ©Bushiroad All Rights Reserved.** 原权利方所有，仅限个人学习交流与桌面美化使用，**严禁用于任何商业用途**。
- 如权利方认为本仓库中的任何素材涉及侵权，请通过 Issue 或邮件联系，我们将在第一时间核实并移除相关内容。
