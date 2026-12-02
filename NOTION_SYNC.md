# Notion 每日自动同步

同步页面：https://juniper-selenium-d99.notion.site/414e4d9d57e68120bd24e9d96062b590

第二个同步源：[ros2_humble](https://www.notion.so/41ce4d9d57e68144a0a1f9d97c0fc21d)，包括首页、01–06 章及附录 A、B。将这些页面授权给同一个 Notion 集成。

时间：每天 02:17 UTC / 北京时间 10:17（GitHub 定时任务可能延迟）。

生成文件：`docs/notion-sync/ros2-vln.md` 与 `docs/notion-sync/ros2-humble/`。程序不会修改手写文章、网站主题和导航。

## 首次启用（必须由仓库所有者操作）

1. 在 https://www.notion.so/my-integrations 创建一个仅授予读取内容权限的 Notion 内部集成，复制 Internal Integration Secret。
2. 在该 Notion 页面右上角菜单的 Connections / 连接中，将页面授权给该集成。
3. 访问 https://github.com/sks-curry/ros2-navigation-notes/settings/secrets/actions ，选择 New repository secret，名称填 `NOTION_TOKEN`，值填密钥。
4. 打开 https://github.com/sks-curry/ros2-navigation-notes/actions/workflows/sync-notion.yml ，点击 Run workflow 测试。不要在代码、聊天或 README 中暴露密钥。

每日运行会读取 Notion 并仅更新独立生成文件，随后直接构建并部署 GitHub Pages。GitHub token 提交不会可靠地触发其他工作流，因此同步工作流自己进行部署。

公开范围由脚本中的页面清单指定。Humble 各章分别导出 Markdown，Notion 托管配图保存到章节目录的 images 子目录，外部图片沿用原链接。其他 Notion 页面仅保留引用。新增章节时更新脚本的 humblePages 清单。