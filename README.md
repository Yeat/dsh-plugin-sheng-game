# SHENG Game · 小笙 | Community Beta 0.2

[Yeat/dsh-plugin-sheng-game](https://github.com/Yeat/dsh-plugin-sheng-game) 是适用于本机 DeepSeek Harness Web 的第三方 Windows 控制插件，不是官方产品。插件按 [MIT](LICENSE) 开源；独立的 SHENG Community Core 免费供个人非商业使用，另有许可，不包含在此仓库。游戏理解、聊天和语音在桌面助手中运行。

## 安装插件

1. 使用 Windows x64、Node.js 24 和兼容的 Harness Web（已测试 0.3.0-rc.4）。先移除其他占用 `/game` 的插件。仅使用你控制的本机服务，例如 `dsh web --host 127.0.0.1`，不要转发端口或共享会话。
2. 核实来源后，在 Web「插件」中添加解压后的插件目录并保留该目录，或在 GitHub 仓库公开后使用以下命令（替换为已核验的完整提交 SHA）。按界面提示重启或刷新。

   ```text
   dsh plugin --profile web add github:Yeat/dsh-plugin-sheng-game#COMMIT_SHA
   ```

3. 在新对话中输入 `/game help`、`/game status`。安装插件本身不会启动 Core、录音或截屏。不接受附件、脚本、路径或模型工具调用。

## 安装或连接 Core

已有兼容的 Community Core 可直接使用 `/game start`；旧 0.1.x 客户端不兼容。没有 Core 时，`/game install` 取决于此版本的 `installer.json`：

- **源码占位版**：摘要为空，不下载、不执行。请等待受信任的配套发行版，或先自行安装受信任的 Community Core。请勿自行填入第三方下载链接。
- **配套离线入口**：已锁定摘要、网址为空时，请把同一版本的 `SHENG Community Setup.exe` 放入 `%USERPROFILE%\Downloads` 后执行命令。
- **配套在线入口**：仅请求 `https://sheng-game-community.448141366.workers.dev/community/<sha256>.exe`，禁止跳转；未开放下载时命令会失败。插件不接收访问令牌。服务端可能看到网络地址、请求时间及文件名。

配套版会校验安装器副本的 SHA-256，再打开本机确认窗口。请核对许可、硬件档位与下载量。安装依赖和模型可能仍需联网；摘要只能验证文件与这份插件匹配，不能代替对插件来源的核查。完成后输入 `/game start`，在本机决定是否授权。

## 隐私与管理

- `/game privacy` 查看授权说明；从桌面托盘撤回。授权后，Core 可能持续收音，转写、对话和授权的窗口画面可能交给模型服务并消耗账号额度。启用队伍语音前须征得其他参与者同意。状态回复会保存在 Harness 会话中。
- `/game settings` 打开桌面设置；`/game license` 查看授权；`/game update` 查看 Core 独立更新说明，是否可用取决于已安装版本。
- `/game stop` 和 `/game restart` 会中断共享桌面助手，临时对话可能丢失。`/game uninstall` 仅打开管理器，卸载 Core 仍须本人确认。
- 禁用或移除插件不会停止或卸载 Core。可在插件页移除插件或执行 `dsh plugin --profile web remove dsh-plugin-sheng-game`。

## 反馈

[GitHub Issues](https://github.com/Yeat/dsh-plugin-sheng-game/issues) 是公开的。仅提供版本、问题现象、最小复现步骤和脱敏错误码。不要上传账号、令牌、个人路径、截图、录音、聊天记录、完整日志或诊断包。

## English

Third-party Windows x64 controller for local DeepSeek Harness Web. Only the plugin is MIT licensed; the separate proprietary Community Core is free for personal non-commercial use. Start with `/game status`. An unpinned source checkout cannot install Core. A paired release can verify a local or fixed-origin installer via `/game install`; confirm locally, then run `/game start`. Review `/game privacy` first. Authorized transcripts and screen content may be sent to your model service and consume quota. Never share your local Web session. Keep personal data, logs, screenshots and credentials out of public issues.
