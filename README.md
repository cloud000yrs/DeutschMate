# DeutschMate · 在故事里学德语

**每天学 3 或 6 个德语词，再读一篇用上全部新词的短文。** DeutschMate 面向母语为中文的 A2–B1 学习者，帮你从「看着眼熟」练到能在句子里读懂。

[**免登录体验**](https://cloud000yrs.github.io/DeutschMate/)　·　[**使用云端 AI 版**](https://deutschmate-cloud000yrs.woodypersimmon11.chatgpt.site/)　·　[本地运行](#本地运行)

<p align="center">
  <img src="assets/home.png" width="680" alt="学习主页，左侧显示累计学习天数和词数，右侧是本月的折纸星星罐，下方为今日学习和单词本入口">
</p>

> 第一次体验？打开免登录版，选择 **A2 · 每天 3 个词**，挑一个星星罐，然后进入「今日学习」。下面的截图来自演示版，学习数据仅作示例。

## 跟着一个词走完一课

### 先回忆，再看答案

看到 **der Markt**，可以先听发音、看音标，想一想它的意思。点击右侧按钮查看中文，再点一次就能隐藏。浏览完当天的词表后，每次只出现一个词和四个选项。答错时立即显示正确释义，第一轮结束后再给一次机会。

| 预习全部新词 | 四选一与错题反馈 |
| --- | --- |
| ![词表中展开了 der Markt 的中文释义“市场”，其他词仍隐藏](assets/words.png) | ![选择错误后，正确选项“市场”以绿色标出，提示本轮结束后再试](assets/quiz.png) |

### 把新词放回句子里

> Vor der Reise geht sie noch schnell auf den **Markt**.

在这句话里，**auf den Markt gehen** 是「去市场」。阅读时，绿色下划线标出当天的新词。点击文中任意单词就能查看它在这里的中文意思，读完还可以展开全文翻译。

### 读完再记入单词本

点击「完成学习」后，系统把本课单词和答错次数写入单词本。复习时，容易出错的词排在前面。当天第一次完成学习，主页会有一颗折纸星星落入罐中。

| 短文阅读与逐词查义 | 按错误次数复习 |
| --- | --- |
| ![在短文 Ein Tag bei Oma 中点选 Markt，顶部显示“市场”](assets/reading.png) | ![单词本按错误次数排序，支持播放发音、切换中文释义和开始复习](assets/book.png) |

### 每个学习日，收一颗星

每月可以选择圆柱形、爱心形或五角星形玻璃罐，再配上喜欢的系带。一天最多收集一颗星，漏学一天也不会失去之前的星星。每个自然月结束后，可以在「历史星星罐」回看收藏。

<p align="center">
  <img src="assets/jars.png" width="560" alt="三种玻璃罐和六种系带颜色，选中的是丁香紫系带的爱心形罐">
</p>

## 云端 AI 版如何生成一课

1. **选词**　DeepSeek 参考德语等级、每日词量、已学词和易错词，挑选适合当前进度的新词。
2. **写作**　围绕一个生活场景生成分级短文，配上逐词中文释义和段落翻译。
3. **检查**　服务端检查文章是否为 140–160 词、是否覆盖全部新词、释义是否完整，以及文章是否重复。偏短时可补写，偏长时优先保留完整句子。
4. **复用**　同一天、同一等级和词量下，重新打开已生成课程不会再次调用模型。历史课程可以随时重读。

## 选择使用方式

| | [免登录演示](https://cloud000yrs.github.io/DeutschMate/) | [云端 AI 版](https://deutschmate-cloud000yrs.woodypersimmon11.chatgpt.site/) | 本地 AI 版 |
| --- | --- | --- | --- |
| 学习材料 | 预设词库和分级短文 | DeepSeek 实时生成 | 使用自己的 DeepSeek 密钥生成 |
| 学习记录 | 当前浏览器 | 同一账号跨设备同步 | 当前浏览器，按昵称区分 |
| 开始使用 | 直接体验 | 用户名和密码注册或登录 | 在本机启动服务 |

云端版首次使用时选择等级和词量，以后登录直接进入主页。原 ChatGPT 用户请先用原账号登录，再绑定用户名。演示版和本地版记录不会自动迁移。

云端版按北京时间零点重置额度，每个账号每天最多 3 次模型调用，全站每天最多 60 次，自动补写也计入。生成时会向 DeepSeek 发送学习摘要，不发送用户名和密码。德语朗读依赖浏览器和设备的语音支持。

## 本地运行

这个仓库包含 GitHub Pages 演示版和本地 AI 版。云端账号、数据库和额度服务独立部署。

<details>
<summary>在 macOS 上启动本地 AI 版</summary>

安装 Node.js 22 或更高版本，在终端进入仓库目录，执行以下命令。密钥输入时不会显示在屏幕上。

```zsh
read -rs 'DEEPSEEK_API_KEY?DeepSeek API Key: '
export DEEPSEEK_API_KEY
DEUTSCHMATE_START=1 node DeutschMate.mjs
```

打开 [本地网站](http://127.0.0.1:8765/)。模型调用会使用你的 DeepSeek 余额。使用后按 Control + C 停止，再执行 `unset DEEPSEEK_API_KEY`。请勿将密钥写入网页或提交到仓库。

</details>

<details>
<summary>测试与构建</summary>

- `node DeutschMate.test.mjs` 使用模拟响应测试学习流程、内容校验和跨月收藏。
- `node build.mjs` 从本地版构建免登录演示，GitHub Pages 从 main 分支的 docs 目录发布。
- 直接打开 [docs/index.html](docs/index.html) 对应的本地文件也可体验预设内容。

</details>
