# DeutschMate · 每日德语阅读

[在线体验 DeutschMate](https://cloud000yrs.github.io/DeutschMate/) · 免注册，支持手机和电脑。

面向中文母语的 A2–B1 德语学习者。每天学习 3 或 6 个词，在短文里再次遇见它们。

## 体验路径

1. 选择水平、每日词量和本月的星星罐。
2. 打开「今日学习」，听发音、回忆词义，再点开中文验证。
3. 逐词四选一，答错的词再练一次。进入短文，点任意词查义，读完可看全文翻译。点击「完成学习」同步单词本并收集当天的星星。
4. 从主页进入单词本，按错误次数复习。每个学习日收集一颗折纸星星。

## 云端版与本地体验

[云端 AI 版](https://deutschmate-cloud000yrs.woodypersimmon11.chatgpt.site/) 支持用户名和密码注册，原 ChatGPT 用户可以登录并绑定用户名，按账号同步等级、词量、历次课程、单词本、错次、学习日期和星星罐。北京时间每天每人最多 3 次、全站最多 60 次模型请求，自动补写计入额度，打开已有课程不扣次数。生成时向 DeepSeek 发送学习摘要，不发送账号身份。旧版浏览器记录不会自动迁移。云端服务独立部署，以下仓库提供演示版和本地版。

**GitHub Pages 公开演示**使用预设的轮换词库和分级短文，免登录。浏览器本地保存进度，发音依赖设备的德语语音支持。可直接打开 docs/index.html 体验。

**本地 AI 版**使用 Node.js 22 或更高版本，在 macOS 终端进入项目目录后运行以下命令。

```zsh
read -rs 'DEEPSEEK_API_KEY?DeepSeek API Key: '
export DEEPSEEK_API_KEY
DEUTSCHMATE_START=1 node DeutschMate.mjs
```

访问 http://127.0.0.1:8765 。本地昵称用于区分浏览器里的学习记录。生成时向 DeepSeek 发送日期、水平、词量、已学词、易错词、完成次数和近期标题，产生 API 费用。服务校验 140–160 词、新词覆盖和重复内容，必要时补写或重试。使用后按 Ctrl+C 停止，再执行 `unset DEEPSEEK_API_KEY`。不要将密钥写入网页或提交到仓库。

## 开发

- `node DeutschMate.test.mjs` 使用模拟响应测试学习流程、内容检查和跨月收藏。
- `node build.mjs` 从本地版构建 Pages 演示。发布目录为 main 分支的 docs。
