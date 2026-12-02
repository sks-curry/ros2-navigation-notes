import { defineConfig } from 'vitepress'
export default defineConfig({
  lang: 'zh-CN',
  title: 'ROS 2 Navigation Notes',
  description: 'ROS 2 · SLAM · Nav2 · VLN 学习知识库',
  base: '/ros2-navigation-notes/',
  cleanUrls: true,
  lastUpdated: true,
  markdown: { math: true },
  themeConfig: {
    footer: { message: 'ROS 2 Humble · 导航实验与学习笔记', copyright: 'sks-curry' },
    nav: [{ text: '首页', link: '/' }, { text: '8 周计划', link: '/roadmap/8-week-plan' }, { text: '开源项目', link: '/projects/open-source' }],
    sidebar: [
      { text: 'ROS 2 Humble 知识库', collapsed: false, items: [
        { text: '章节总览', link: '/notion-sync/ros2-humble/' },
        { text: '01 ROS 2 基础', link: '/notion-sync/ros2-humble/01-ros2' },
        { text: '02 移动机器人学', link: '/notion-sync/ros2-humble/02-robotics' },
        { text: '03 TurtleBot3 仿真实战', link: '/notion-sync/ros2-humble/03-turtlebot3' },
        { text: '04 Nav2 进阶与 VLN', link: '/notion-sync/ros2-humble/04-nav2' },
        { text: '05 底盘与真机', link: '/notion-sync/ros2-humble/05-chassis' },
        { text: '06 机械臂与 MoveIt 2', link: '/notion-sync/ros2-humble/06-moveit' },
        { text: '附录 A 命令与排障', link: '/notion-sync/ros2-humble/appendix-a' },
        { text: '附录 B 学习计划', link: '/notion-sync/ros2-humble/appendix-b' }
      ] },
      { text: '学习路线', items: [{ text: '8 周学习计划', link: '/roadmap/8-week-plan' }, { text: 'Notion 同步笔记', link: '/notion-sync/ros2-vln' }] },
      { text: 'ROS 2', items: [{ text: '基础', link: '/ros2/basics' }, { text: '环境', link: '/ros2/environment' }, { text: '常用命令', link: '/ros2/commands' }] },
      { text: '导航系统', items: [{ text: 'SLAM 与定位', link: '/navigation/slam' }, { text: 'Nav2', link: '/navigation/nav2' }, { text: '自定义规划', link: '/navigation/path-planning' }] },
      { text: '实践与进阶', items: [{ text: '真机导航', link: '/robot/real-robot' }, { text: '论文实验', link: '/robot/experiments' }, { text: 'VLN', link: '/vln/introduction' }, { text: 'Humble：VLN 与底层衔接', link: '/vln/humble-integration' }, { text: '开源项目', link: '/projects/open-source' }] }
    ],
    search: { provider: 'local' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/sks-curry/ros2-navigation-notes' }],
    outline: { label: '本页目录', level: [2,3] },
    editLink: { pattern: 'https://github.com/sks-curry/ros2-navigation-notes/edit/main/docs/:path', text: '在 GitHub 编辑' }
  }
})