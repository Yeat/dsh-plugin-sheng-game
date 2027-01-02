# SHENG Game · 小笙 | Community Beta 0.2.4

[官方下载 · Windows x64](https://sheng-game-community.448141366.workers.dev/) · [反馈问题](https://github.com/Yeat/dsh-plugin-sheng-game/issues)

[Yeat/dsh-plugin-sheng-game](https://github.com/Yeat/dsh-plugin-sheng-game) 是适用于本机 DeepSeek Harness Web 的第三方 Windows 控制插件，不是官方产品。插件按 [MIT](LICENSE) 开源；独立的 SHENG Community Core 免费供个人非商业使用，另有许可，不包含在此仓库。游戏理解、聊天和语音在桌面助手中运行。

## 安装插件

1. 使用 Windows x64、Node.js 24 和兼容的 Harness Web（已测试 0.3.0-rc.4）。先移除其他占用 `/game` 的插件。仅使用你控制的本机服务，例如 `dsh web --host 127.0.0.1`，不要转发端口或共享会话。
2. 从本仓库下载并解压插件，在 Web「插件」中添加该目录并保留它。也可在终端使用以下命令（把 `COMMIT_SHA` 换成要安装版本的完整 Git 提交号）。按界面提示重启或刷新。

   ```text
   dsh plugin --profile web add github:Yeat/dsh-plugin-sheng-game#COMMIT_SHA --ignore-scripts
   ```

3. 在新对话中输入 **`/game install`**。插件会分片下载并核验安装器，在本机打开确认窗口。安装完成后输入 **`/game start`**。已有兼容 Core 的用户可先用 `/game status` 检查状态。

## 安装或连接 Core

0.2.4 启动后先在本机预热语音，期间不开麦。若开启自动连续聊，等面板显示「语音已就绪」再说话。关闭自动连续聊或使用队友优先模式时，预热不会自动开麦。

安装插件本身不会启动 Core、录音或截屏。命令不接受附件、脚本、路径或模型工具调用。旧 0.1.x 客户端不兼容。没有 Core 时，`/game install` 取决于此版本的 `installer.json`：

- **源码占位版**：摘要为空，不下载、不执行。请等待受信任的配套发行版，或先自行安装受信任的 Community Core。请勿自行填入第三方下载链接。
- **配套离线入口**：已锁定摘要、网址为空时，请把同一版本的 `SHENG Community Setup.exe` 放入 `%USERPROFILE%\Downloads` 后执行命令。
- **配套在线入口**：只请求 `https://sheng-game-community.448141366.workers.dev/community/<sha256>.exe`，禁止跳转。无需访问令牌。服务端可能看到网络地址、请求时间及文件名。若网络不支持分片请求，请到官方下载页下载并核对 SHA-256。

插件会核对在线安装器的大小和 SHA-256。**本版安装器尚无 Windows Authenticode 发布者签名**，系统可能提示发布者未知。摘要只能证明文件与这份插件匹配；如果来源或校验结果有疑问，请停止安装。确认前请核对许可、硬件档位与下载量。依赖和模型可能仍需联网。Core 自有组件不可擅自转售、镜像或分发；请分享官方下载页。

## 隐私与管理

- 小笙的声音由 AI 合成，公开版只提供本机播报，不提供队伍语音代聊。请勿冒充他人。
- `/game privacy` 查看授权说明；从桌面托盘撤回。授权后，Core 可能持续收音，转写、对话和授权的窗口画面可能交给模型服务并消耗账号额度。请勿采集未获同意的第三方内容。状态回复会保存在 Harness 会话中。
- `/game settings` 打开桌面设置；`/game license` 查看授权；`/game update` 查看 Core 独立更新说明，是否可用取决于已安装版本。
- `/game stop` 和 `/game restart` 会中断共享桌面助手，临时对话可能丢失。`/game uninstall` 仅打开管理器，卸载 Core 仍须本人确认。
- 禁用或移除插件不会停止或卸载 Core。可在插件页移除插件或执行 `dsh plugin --profile web remove dsh-plugin-sheng-game`。

## 反馈

[GitHub Issues](https://github.com/Yeat/dsh-plugin-sheng-game/issues) 是公开的。仅提供版本、问题现象、最小复现步骤和脱敏错误码。不要上传账号、令牌、个人路径、截图、录音、聊天记录、完整日志或诊断包。

## English

Third-party Windows x64 controller for local DeepSeek Harness Web. Only the plugin is MIT licensed; the separate proprietary Community Core is free for personal non-commercial use. Start with `/game status`. An unpinned source checkout cannot install Core. A paired release can verify a local or fixed-origin installer via `/game install`; confirm locally, then run `/game start`. Review `/game privacy` first. Authorized transcripts and screen content may be sent to your model service and consume quota. Never share your local Web session. Keep personal data, logs, screenshots and credentials out of public issues.
