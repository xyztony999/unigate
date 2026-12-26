# 帮助文档

这里是帮助中心（`/help`）的文档源。前端构建时由 `frontend/scripts/build_help.mjs` 编译成静态内容，随前端一起发布，不需要服务端。

## 怎么写

- 一个文件夹一个分组，目录顺序如下：`getting-started` 快速开始、`guides` 角色指南、`features` 功能详解、`operations` 部署与运维、`faq` 常见问题。
- 每篇开头写 frontmatter：`title`（必填，页面标题）、`order`（组内排序，数字小的在前，默认 100）、`summary`（一句话摘要，可选，用于目录与搜索）。
- 正文从二级标题（`##`）写起，一级标题由 `title` 渲染。页内目录收录二级和三级标题。
- 页面名、按钮名、字段名用「」标出，并且要和界面上的文字一字不差。拿不准时查 `profiles/unigate/workspace/02-detailed/interaction/` 下的 PageSpec，或看 `frontend/src/generated/contract.json` 里的 `label`。
- 文档之间用 `/help/<分组>/<slug>` 互相链接；指向功能页用真实路由，比如 `/manage/events`。
- 提示用引用块：`> **提示**：……`。
- 只写已经有的功能。不写内部地址、密钥、账号或个人数据。

## 本地查看

`pnpm --dir frontend run dev`、`build`、`test` 都会先编译文档。开发过程中改了文档，运行 `pnpm --dir frontend run generate:help` 后刷新页面。
