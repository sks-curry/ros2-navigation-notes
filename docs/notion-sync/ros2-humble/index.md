<!-- GENERATED FILE: DO NOT EDIT MANUALLY -->
# ros2_humble

[Notion 原页](https://www.notion.so/41ce4d9d57e68144a0a1f9d97c0fc21d)

适用环境为 Ubuntu 22.04 + ROS 2 Humble。学习主线为：ROS 2 基础与命令 → 移动机器人学 → 建图导航实战 → Nav2 进阶 → 底盘与真机。机械臂为扩展分支，命令速查和学习计划放入附录。

### 当前进度与机器人学补充

**12 月 4 日｜障碍物与代价地图。** 已在迷宫中观察到箱体，并记录了重规划失败后的两种结果：一次导航中止，一次恢复后到达。下一步固定起终点完成无箱、小箱、大箱、移箱四轮对照。[查看第 03 章 §3.11 实验记录](./03-turtlebot3.md)

2026-12-01 当前已完成自建迷宫仿真、SLAM 建图与地图保存、已有地图定位、单点导航和 RViz 标记三点的多轮巡航。已开展 TF 位姿查询，并用路线文件启动 ` maze_patrol `，截图日志推进到第 3 个航点。当前进入“第 02 章原理理解 → 第 04 章程序化巡航与参数实验”的衔接阶段。

当前采用 SLAM Toolbox 保存的 ` ~/ros2_ws/map/maze_slam_slam_toolbox.yaml `，运行已有地图定位与导航（` slam:=False `）。启动顺序为 Gazebo → Nav2 → RViz → 初始定位 → 航点巡航。完整命令见第 03 章 3.7–3.8 节，巡航实拍与结果记录见 3.9 节。

待补：三个航点的坐标与朝向、每点最终导航结果、整轮结束结果、取消／不可达处理与重复运行统计。` waypoint 3/3 ` 是执行进度，不单独作为整轮成功依据；程序采用的语言和具体 Action 接口仍需从源码核对。

[02｜移动机器人学基础：坐标变换、底盘模型与导航闭环](./02-robotics.md)：包含坐标变换算例、底盘模型、三张结构原理图与四个理解实验，放在导航实战之前。TF 实拍保留在原理章，巡航实拍和结果记录归入第 03 章。

### 学习计划与命令速查

- [04｜Nav2 进阶、自定义规划与 VLN](./04-nav2.md) 的 4.0 节是导航项目主线，从官方例程、自建迷宫和 Python 巡航，走到规划或控制对比。另有真机与视觉语言导航分支。

- [附录 B｜学习计划与参考资料](./appendix-b.md)：从 Python、运动学与控制基础，到 C/C++、STM32、ROS 2 和 MoveIt 2。每周都有任务和验收标准。

- [附录 A｜命令速查、故障排查与实验记录](./appendix-a.md)：Ubuntu、APT、网络和 VMware 代理，以及 ROS 2、Gazebo、SLAM 和 Nav2 命令。适合在做实验时查阅。

### 知识库章节顺序

01–05 为导航项目主线，06 为机械臂分支，附录用于查阅。当前补第 02 章的原理理解，并进入第 04 章完善巡航程序；已完成的运行记录保留在第 03 章。

| 编号 | 章节 | 学习重点 |
| --- | --- | --- |
| 01 | [01｜ROS 2 基础与常用命令](./01-ros2.md) | 终端与常用命令、工作空间、功能包、节点与通信 |
| 02 | [02｜移动机器人学基础：坐标变换、底盘模型与导航闭环](./02-robotics.md) | 位姿、TF、坐标变换、差速运动学、里程计与反馈 |
| 03 | [03｜TurtleBot3 仿真实战：建图、定位与多点导航](./03-turtlebot3.md) | Gazebo、建图、定位、单点与多点导航、实战记录 |
| 04 | [04｜Nav2 进阶、自定义规划与 VLN](./04-nav2.md) | 巡航程序、参数实验、规划控制对比与 VLN |
| 05 | [05｜自设计底盘与真机：模型、STM32 与传感器接入](./05-chassis.md) | 机器人模型、轮速控制、STM32、传感器与真机接入 |
| 06 | [06｜机械臂建模、控制与 MoveIt 2](./06-moveit.md) | URDF、机械臂控制与 MoveIt 2 |
| 附录 A | [附录 A｜命令速查、故障排查与实验记录](./appendix-a.md) | 命令速查、故障定位与实验记录 |
| 附录 B | [附录 B｜学习计划与参考资料](./appendix-b.md) | 十周计划、补充练习与参考资料 |
### 参考｜原教程十章与现有笔记对照

| 章节 | Humble 学习内容与实操目标 | 已有笔记 |
| --- | --- | --- |
| 1. ROS 2 概述与环境搭建 | Ubuntu 22.04、Humble、工作空间与功能包。运行 turtlesim，掌握 ` source ` 和 ` colcon build `。 | [01｜ROS 2 基础与常用命令](./01-ros2.md) · [附录 A｜命令速查、故障排查与实验记录](./appendix-a.md) |
| 2. ROS 2 通信机制 | 节点、话题、服务、参数与消息类型。看迷宫通信关系图，做发布订阅和服务调用实验。先认识 Action，第 10 章再做完整任务。 | [01｜ROS 2 基础与常用命令](./01-ros2.md) |
| 3. ROS 2 通信编程进阶 | 用 ` rclpy ` 写节点、回调和定时器，再用 ` rclcpp ` 实现同一功能。练习自定义接口和多文件包组织。 | [01｜ROS 2 基础与常用命令](./01-ros2.md) 的实操与验收 · [06｜机械臂建模、控制与 MoveIt 2](./06-moveit.md) 的 C++ 练习 |
| 4. ROS 2 运行管理 | Python launch、YAML 参数、命名空间、重映射与工作空间覆盖。用一份 launch 切换同步和异步 SLAM，检查节点名、参数和话题。 | [01｜ROS 2 基础与常用命令](./01-ros2.md) · [03｜TurtleBot3 仿真实战：建图、定位与多点导航](./03-turtlebot3.md) 的 3.4 节 |
| 5. ROS 2 常用组件 | TF2、` ros2 bag ` 和 rqt。查看 ` map → odom → 底盘 → 雷达 `，记录并回放一次建图数据。 | [附录 A｜命令速查、故障排查与实验记录](./appendix-a.md) 的 TF、传感器、录包章节 |
| 6. 机器人系统仿真 | URDF/Xacro、RViz、Gazebo 场景、关节和传感器。打开自建迷宫，生成机器人，验证碰撞、运动和雷达。阿克曼和机械臂可在此分支学习。 | [03｜TurtleBot3 仿真实战：建图、定位与多点导航](./03-turtlebot3.md) 的自建迷宫 · [05｜自设计底盘与真机：模型、STM32 与传感器接入](./05-chassis.md) · [06｜机械臂建模、控制与 MoveIt 2](./06-moveit.md) |
| 7. 移动机器人仿真导航 | TurtleBot3 遥控建图、保存地图、AMCL 定位和 Nav2 单点导航。能解释地图、代价地图、全局规划和控制器各自的作用。 | [03｜TurtleBot3 仿真实战：建图、定位与多点导航](./03-turtlebot3.md) 的 3.1–3.4 节 |
| 8. 移动机器人平台设计 | 双轮差速、编码器、轮速闭环、里程计和 IMU。结合 STM32 学电机驱动与通信，再扩展到四轮滑移转向或阿克曼。 | [05｜自设计底盘与真机：模型、STM32 与传感器接入](./05-chassis.md) |
| 9. 移动机器人真机导航 | 按传感器、里程计与 TF、底盘控制、建图定位、Nav2 的顺序联调。将仿真验收方法迁移到真实平台。 | [05｜自设计底盘与真机：模型、STM32 与传感器接入](./05-chassis.md) 的真机对接与验收 · [03｜TurtleBot3 仿真实战：建图、定位与多点导航](./03-turtlebot3.md) 的导航流程 |
| 10. ROS 2 进阶与应用 | Action、运行时参数、` pluginlib ` 与组件组合。从 Python 多点巡航延伸到自定义 Nav2 规划与 VLN。机械臂方向可继续做 MoveIt 2 轨迹规划。 | [04｜Nav2 进阶、自定义规划与 VLN](./04-nav2.md) · [06｜机械臂建模、控制与 MoveIt 2](./06-moveit.md) |
### 旧教程与 Humble 的工具对应

| 教程里的 ROS 1 工具 | 当前 Humble 笔记采用的做法 |
| --- | --- |
| catkin、roslaunch、rospy / roscpp | colcon、` ros2 launch `、rclpy / rclcpp |
| 参数服务器、TF、rosbag | 节点参数、TF2、` ros2 bag ` |
| Gmapping、move\_base | Cartographer 或 SLAM Toolbox、Nav2 |
| actionlib、nodelet | ROS 2 Action、可组合节点 |
结合当前进度：从第 02 章理解已跑通的三点巡航；通信与命令回查第 01 章，启动与实验记录回查第 03 章。随后在第 04 章完善任务结果、固定参数并开展对照实验；需要自设计底盘与真机接入时进入第 05 章。

参考目录来自 [《ROS 机器人开发教程》](https://chatgpt.com/library?file_id=libfile_79802020b1888191bf5910e014167c20&account_id=591d9774-1b8a-495d-a76d-75a7acddf3ea)。

### 参考｜原教程逐章来源与 Humble 核对

上传的 HTML 内链指向 Autolabor 的《ROS 理论与实践》在线教程，十章标题与原教程对应。原书的章节和实验任务可用于安排学习顺序。下面列出做 Humble 实验时可直接对读的资料。[Autolabor 原教程](https://www.autolabor.com.cn/book/ROSTutorials/)

| 章 | 推荐资料 | 核对时看什么 |
| --- | --- | --- |
| 1｜环境搭建 | [Humble Ubuntu 安装](https://repo.test.ros2.org/en/humble/Installation/Ubuntu-Install-Debs.html) · [建立工作空间](https://repo.test.ros2.org/en/humble/Tutorials/Beginner-Client-Libraries/Creating-A-Workspace/Creating-A-Workspace.html) | Ubuntu 22.04、Humble 和 colcon。编译后在新终端加载工作空间。 |
| 2｜通信机制 | [Humble 话题、服务与动作](https://repo.test.ros2.org/en/humble/How-To-Guides/Topics-Services-Actions.html) · [Humble 基础教程索引](https://repo.test.ros2.org/en/humble/Tutorials.html) | 用迷宫里的 ` /scan `、` /spawn_entity ` 和导航目标区分三种通信。参数归各自节点管理。 |
| 3｜通信编程 | [Humble Python 发布与订阅](https://repo.test.ros2.org/en/humble/Tutorials/Beginner-Client-Libraries/Writing-A-Simple-Py-Publisher-And-Subscriber.html) · [Humble 教程索引](https://repo.test.ros2.org/en/humble/Tutorials.html) | 对照原教程的任务，用 ` rclpy ` 或 ` rclcpp ` 实现节点，按 ROS 2 的方式声明入口和接口。 |
| 4｜运行管理 | [Humble Launch 教程](https://repo.test.ros2.org/en/humble/Tutorials/Intermediate/Launch/Launch-Main.html) · [Nav2 Humble SLAM 启动源码](https://api.nav2.org/nav2-humble/html/slam__launch_8py_source.html) | 对照自己的 launch 核对参数、命名空间和子 launch。同步与异步使用 SLAM Toolbox 对应的官方子 launch。 |
| 5｜常用组件 | [Humble TF2 教程](https://repo.test.ros2.org/en/humble/Tutorials/Intermediate/Tf2/Tf2-Main.html) · [Humble 录包与回放](https://repo.test.ros2.org/en/humble/Tutorials/Beginner-CLI-Tools/Recording-And-Playing-Back-Data/Recording-And-Playing-Back-Data.html) | TF2 查询坐标变换，` ros2 bag ` 记录和回放消息，rqt 查看实时连线。 |
| 6｜系统仿真 | [Humble URDF 教程](https://repo.test.ros2.org/en/humble/Tutorials/Intermediate/URDF/URDF-Main.html) · [Humble 的 Classic 控制插件](https://control.ros.org/humble/doc/gazebo_ros2_control/doc/index.html) | 模型、TF、仿真和控制分别核对。现有迷宫用 Gazebo Classic 11，插件命令按 Classic 查。 |
| 7｜仿真导航 | [ROBOTIS 仿真建图](https://emanual.robotis.com/docs/en/platform/turtlebot3/slam_simulation/) · [ROBOTIS 仿真导航](https://emanual.robotis.com/docs/en/platform/turtlebot3/nav_simulation/) · [SLAM Toolbox 上游文档](https://github.com/SteveMacenski/slam_toolbox) | ROBOTIS 选 Humble。Cartographer 和 SLAM Toolbox 各自可用来生成地图，再做定位与 Nav2 导航。上游源码的启动参数以本机已装版本为准。 |
| 8｜平台设计 | [Humble 移动机器人运动学](https://control.ros.org/humble/doc/ros2_controllers/doc/mobile_robot_kinematics.html) · [Humble 差速控制器](https://control.ros.org/humble/doc/ros2_controllers/diff_drive_controller/doc/userdoc.html) | 原书 8.3–8.4 的编码器测速、PID 和底盘实现可以作为实验顺序。STM32 的引脚、定时器及电机驱动按实际板卡核对。 |
| 9｜真机导航 | [ROBOTIS 真机导航](https://emanual.robotis.com/docs/en/platform/turtlebot3/navigation/) · [Nav2 新机器人搭建指南（Rolling）](https://docs.nav2.org/rolling/configuration_and_development/first_time_robot_setup_guide/) | ROBOTIS 选 Humble。先验收底盘、雷达、里程计与 TF。Rolling 指南用于理解接入流程，具体参数按 Humble 的已安装包检查。 |
| 10｜进阶 | [Humble Action 教程](https://repo.test.ros2.org/en/humble/Tutorials/Beginner-CLI-Tools/Understanding-ROS2-Actions/Understanding-ROS2-Actions.html) · [pluginlib](https://repo.test.ros2.org/en/humble/Tutorials/Beginner-Client-Libraries/Pluginlib.html) · [组件组合](https://repo.test.ros2.org/en/humble/Tutorials/Intermediate/Composition.html) · [MoveIt 2 Humble](https://moveit.picknik.ai/humble/index.html) | Action 对应目标、反馈、结果与取消。原书的 nodelet 主题可对应阅读 ROS 2 组件组合。 |
配图见 [01｜ROS 2 基础与常用命令](./01-ros2.md)、[附录 A｜命令速查、故障排查与实验记录](./appendix-a.md) 和 [03｜TurtleBot3 仿真实战：建图、定位与多点导航](./03-turtlebot3.md)。

### 章节页面

[01｜ROS 2 基础与常用命令](./01-ros2.md)

[02｜移动机器人学基础：坐标变换、底盘模型与导航闭环](./02-robotics.md)

[03｜TurtleBot3 仿真实战：建图、定位与多点导航](./03-turtlebot3.md)

[04｜Nav2 进阶、自定义规划与 VLN](./04-nav2.md)

[05｜自设计底盘与真机：模型、STM32 与传感器接入](./05-chassis.md)

[06｜机械臂建模、控制与 MoveIt 2](./06-moveit.md)

[附录 A｜命令速查、故障排查与实验记录](./appendix-a.md)

[附录 B｜学习计划与参考资料](./appendix-b.md)

