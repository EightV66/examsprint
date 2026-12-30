# 考前通关包 ExamSprint

把课程 **PPTX / PDF / TXT / MD 或课堂笔记**，一键变成：

- **重点考纲速览**：按三星重要度标出必考知识点、易错陷阱与速记口诀
- **交互刷题测验 & 错题本**：单选 / 判断 / 简答踩分点自评，答错自动收录重刷
- **3D 速背闪卡**：支持点击翻转与键盘快捷键（`Space` 翻卡、`←`/`→` 切卡）
- **A4 一页纸速背纸 & Anki CSV**：打印 / 另存 PDF 发给同学，或导出 UTF-8 CSV 导入 Anki

---

## 在线体验（GitHub Pages 纯浏览器版）

**在线地址**：https://eightv66.github.io/examsprint/

发给朋友即可直接打开试玩：
- 点击「**0 秒试玩《计算机网络》示例**」免配置体验完整刷题、错题本、3D 闪卡与 A4 速背纸
- 上传自己的 `.pptx` / `.pdf` / `.txt` / `.md` 文件，**全程在浏览器本地解析，不上传到任何第三方服务器**
- 点击右上角「**AI 设置**」填入自己的 DeepSeek / 硅基流动 / 通义千问 / OpenAI 兼容 API Key（仅存本地 `localStorage`），即可直接由浏览器调用模型生成专属通关包
- 本地演示体验码：`DEMO2026`（在静态版中可模拟兑换 +5 次，额度保存在浏览器本地）

---

## 本地运行

```bash
npm install
npm run dev
```

打开浏览器访问 `http://localhost:3000` 即可使用。

## 静态导出构建与更新（GitHub Pages）

当前仓库通过 **`gh-pages` 分支**直接托管 `./out` 静态构建产物。本地修改代码后，只需重新构建并推送 `./out` 到 `gh-pages` 即可更新线上页面：

```powershell
$env:GITHUB_PAGES="true"
npm run build
Remove-Item Env:GITHUB_PAGES
```

（将生成的 `out/` 目录内容连同 `.nojekyll` 推送至 `gh-pages` 分支即可；如需改为 GitHub Actions 自动部署，可先执行 `gh auth refresh -s workflow` 授权后再添加工作流文件。）

---

## 关于正式商业化升级

当前仓库为适合快速分享试玩的 **纯前端静态版**。如果你后续希望隐藏服务端 `AI_API_KEY`、开启正式卡密收费（配合 `.env.example` 中的 `REDEEM_CODES` 与 `NEXT_PUBLIC_BUY_URL`），可以将解析、钱包与 AI 调用放回 Next.js API Route（或 Serverless 函数）后部署到 Vercel。
