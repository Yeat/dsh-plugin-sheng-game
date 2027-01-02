# SHENG Game · 小笙 | Community Beta 0.2.4

[English](#english) · [Windows x64 桌面端 / Desktop app](https://sheng-game-community.448141366.workers.dev/) · [反馈 / Issues](https://github.com/Yeat/dsh-plugin-sheng-game/issues)

**在游戏里直接问小笙：“刚才发生了什么？”** 也可以只开语音聊天，不分享画面。SHENG Game 是第三方游戏助手，不是 DeepSeek 官方产品。

这个 [MIT 插件](LICENSE) 让你在本机 DeepSeek Harness Web 中用 `/game` 安装和管理桌面助手。看图、语音和复盘由单独安装的**闭源 Community Core** 提供，限个人非商业免费使用。助手提供建议，不替你操作游戏或跟队友通话。

| 仅语音 · Voice only | 扫雷建议 · Game advice |
| :--- | :--- |
| ![浅色面板：连续聊，不采集游戏画面 / Voice chat in light mode](https://raw.githubusercontent.com/Yeat/dsh-plugin-sheng-game/81d9ae5ca10c673dac8edea49b06780ed6004408/chat-light.png) | ![深色面板：扫雷建议、视觉记忆与引导 / Game advice in dark mode](https://raw.githubusercontent.com/Yeat/dsh-plugin-sheng-game/81d9ae5ca10c673dac8edea49b06780ed6004408/game-dark.png) |

*Core 0.2.2 原生面板离屏演示，扫雷文案为示例，非真实对局答复。Native UI rendered offline with sample text, not a live game response.*

## 0.2.4 更新

启动时先在本机加载语音识别和播报模型。面板显示「语音预热中 · 未收音」时，麦克风尚未打开，不会暂存你说的话。开启自动连续聊后，等「语音已就绪」再开口；选择唤醒模式时先说「你好小笙」。关闭自动连续聊或使用队友优先模式时，预热不会自动开麦。

预热失败时保持关麦。检查本地模型，或先关闭播报再点「连续聊」重试。已有 0.2.3 用户可在桌面托盘点「检查更新」。

### 0.2.3 本地速答

开启场景记忆，绑定扫雷、2048、中国象棋、星露谷物语或英雄联盟的标准窗口后，试问「这个游戏怎么玩？」或「开局有什么建议？」。匹配成功时显示「本地速答」，这个回答不发图、不调用模型。具体局势仍按授权分析。

改进扫雷安全格定位和小笙长句播报，保留原版音色，不增加后台联网预取。

## 在 Harness 中找到小笙

需要 Windows x64、Node.js 24 和本机 Harness Web（已测试 0.3.0-rc.4）。只连接你控制的本机服务，如 `dsh web --host 127.0.0.1`。不要共享会话或转发端口。已安装其他占用 `/game` 的插件时，请先解决命令冲突。

**方式一 · 从「发现」添加。** 在「插件 → 实验性插件」启用「自定义插件索引」，进入「发现 → 添加索引源」，粘贴下面的地址。这是作者维护的单插件源，不是系统预置目录。

```text
https://raw.githubusercontent.com/Yeat/dsh-plugin-sheng-game/community/index.json
```

搜索 **小笙** 或 **SHENG Game**，核对来源是 `Yeat/dsh-plugin-sheng-game`、版本 `0.2.4-beta.1`，提交号与下方相同，再确认安装。

**方式二 · 直接安装固定版本。** 已有 `dsh` 命令的用户可在终端执行，无需再添加索引。

```text
dsh plugin --profile web add github:Yeat/dsh-plugin-sheng-game#2dfd280b27b38cd0fda29fe958387c6a55771441 --ignore-scripts
```

按提示刷新或重启，在新对话中输入 `/game privacy` 和 `/game status`。尚未安装 Core 时，输入 `/game install` 并在本机确认。完成后用 `/game start` 启动；`/game help` 列出命令。

## 安装或连接 Core

安装插件本身不会启动 Core、录音或截屏。命令不接受附件、脚本、路径或模型工具调用。旧 0.1.x 客户端不兼容。当前配套版走在线入口。没有 Core 时，`/game install` 取决于此版本的 `installer.json`：

- **源码占位版**：摘要为空，不下载、不执行。请等待受信任的配套发行版，或先自行安装受信任的 Community Core。请勿自行填入第三方下载链接。
- **配套离线入口**：已锁定摘要、网址为空时，请把同一版本的 `SHENG Community Setup.exe` 放入 `%USERPROFILE%\Downloads` 后执行命令。
- **配套在线入口**：只请求 `https://sheng-game-community.448141366.workers.dev/community/<sha256>.exe`，禁止跳转。无需访问令牌。服务端可能看到网络地址、请求时间及文件名。若网络不支持分片请求，请到官方下载页下载并核对 SHA-256。

插件会核对在线安装器的大小和 SHA-256。**本版安装器尚无 Windows Authenticode 发布者签名**，系统可能提示发布者未知。摘要只能证明文件与这份插件匹配；如果来源或校验结果有疑问，请停止安装。确认前请核对许可、硬件档位与下载量。依赖和模型可能仍需联网。Core 自有组件不可擅自转售、镜像或分发；请分享官方下载页。

## 隐私与管理

- 小笙的声音由 AI 合成，公开版只提供本机播报，不提供队伍语音代聊。请勿冒充他人。
- `/game privacy` 查看授权说明；从桌面托盘撤回。授权后，Core 可能持续收音，转写、对话和授权的窗口画面（包括闲聊时附带的画面）可能交给模型服务并消耗账号额度。请勿采集未获同意的第三方内容。状态回复会保存在 Harness 会话中。
- `/game settings` 打开桌面设置；`/game license` 查看授权；`/game update` 查看 Core 独立更新说明，是否可用取决于已安装版本。
- `/game stop` 和 `/game restart` 会中断共享桌面助手，临时对话可能丢失。`/game uninstall` 仅打开管理器，卸载 Core 仍须本人确认。
- 禁用或移除插件不会停止或卸载 Core。可在插件页移除插件或执行 `dsh plugin --profile web remove dsh-plugin-sheng-game`。

## 反馈

[GitHub Issues](https://github.com/Yeat/dsh-plugin-sheng-game/issues) 是公开的。仅提供版本、问题现象、最小复现步骤和脱敏错误码。不要上传账号、令牌、个人路径、截图、录音、聊天记录、完整日志或诊断包。

## English

**Ask “What changed since my last move?” or keep the screen private and just talk.** SHENG Game is an independent Windows game companion for local DeepSeek Harness Web. It is not a DeepSeek product. The [MIT plugin](LICENSE) provides `/game` controls. Voice chat, screen advice and session reviews run through the separately installed, proprietary Community Core. Core is free for personal, non-commercial use only. It does not play the game or speak to teammates for you.

### Community 0.2.4

Core now loads the local speech models before opening the microphone. Nothing you say is recorded or buffered during warmup. With automatic chat enabled, wait for the panel to say “语音已就绪” before speaking. In wake mode, say “你好小笙” first. Warmup does not open the microphone when automatic chat is off or teammate-first mode is active.

If warmup fails, the microphone stays closed. Check the models or turn off spoken replies and retry continuous chat. To upgrade from 0.2.3, check for updates in the desktop tray.

### Local answers since 0.2.3

With scene memory enabled, bind a recognized Minesweeper, 2048, Xiangqi, Stardew Valley or League of Legends window and ask in Chinese about the rules or opening. A local match uses no screenshot upload or model call. Position-specific advice still follows your permissions.

### Find and install

Use Windows x64, Node.js 24 and a compatible local Harness Web (tested with 0.3.0-rc.4). Bind to loopback (`dsh web --host 127.0.0.1`), keep your session private and resolve any `/game` command conflicts first.

1. In **Plugins → Experimental plugins**, enable **Custom plugin indexes**. Under **Discover → Add index source**, paste the [publisher's single-plugin index](https://raw.githubusercontent.com/Yeat/dsh-plugin-sheng-game/community/index.json). It is not a built-in directory.
2. Search for **SHENG Game**. Check the repository, version `0.2.4-beta.1` and commit before confirming. Alternatively, skip the index and use the same pinned release from a terminal:

   ```text
   dsh plugin --profile web add github:Yeat/dsh-plugin-sheng-game#2dfd280b27b38cd0fda29fe958387c6a55771441 --ignore-scripts
   ```

3. Reload if prompted. In a new conversation, read `/game privacy` and check `/game status`. If needed, run `/game install` and confirm locally. Then run `/game start`. Older 0.1.x clients are incompatible.

### What leaves your device

- Adding the plugin does not start Core, record audio or capture the screen. After consent, Core may listen continuously. Transcripts, chats and authorized window images, including those accompanying casual questions, may go to your model provider and consume quota. Only share content you have permission to share. Revoke access in the desktop tray. Status messages remain in your Harness conversation.
- This release checks installer size and SHA-256 against `installer.json` and rejects redirects. The download service may see your IP, request time and filename. **The installer is not Authenticode-signed**; a matching hash does not verify publisher identity. Check the source, terms, hardware requirements and download size before approving. Models and dependencies may need internet access. Do not mirror, redistribute or resell Core.
- The AI voice plays locally only. Use `/game help` for controls, `/game settings` for preferences and `/game license` for terms. `/game update` covers Core updates. Stopping or restarting affects the shared desktop app and may clear temporary chats. `/game uninstall` opens the manager for confirmation. Removing the plugin alone does not stop or uninstall Core.
- [Issues](https://github.com/Yeat/dsh-plugin-sheng-game/issues) are public. Include versions, minimal steps and redacted error codes only. Never post credentials, personal paths, recordings, screenshots, conversations, logs or diagnostic archives.
