<!-- GENERATED FILE: DO NOT EDIT MANUALLY -->
# 附录 B｜学习计划与参考资料

[Notion 原页](https://www.notion.so/41de4d9d57e68198bd20ca72295ec9a2)

>  🎯 **目标：10 周完成机器人学第一轮实践入门**  
起点：了解 Python 的 if/for/while、列表、函数，但不熟练。  
主线：Python → 机器人算法 → C/C++ → STM32 → ROS 2 → MoveIt 2。  
环境：优先 Ubuntu 22.04 + ROS 2 Humble；先仿真，不强制购买硬件。  
强度：每周 10–12 小时（建议 3h 知识、6h 编程、2h 复盘、1h 整理）。总计约 100–120 小时。

> ⚠️ 10 周目标是“会做一个能运行的小系统”，不是精通嵌入式、C++、控制理论与 ROS 2。真实六轴机械臂闭环控制、FOC、FreeRTOS、SLAM、强化学习、复杂动力学留到第二阶段。

### 一、10 周总览

| 周次 | 主题 | 最低交付成果 |
| --- | --- | --- |
| W1 | Python 巩固 | 关节限位检查器 |
| W2 | NumPy + 运动学可视化 | 二连杆机械臂正运动学图 |
| W3 | PID + A\* / RRT 初识 | PID 响应图 + A\* 小地图 |
| W4 | C 语言基础 | C 语言关节数据处理 |
| W5 | C++ / CMake | C++ 关节轨迹生成器 |
| W6 | STM32 嵌入式入门 | GPIO / UART / PWM 基础实验 |
| W7 | ROS 2 Python | 节点发布与订阅关节指令 |
| W8 | ROS 2 C++ + ros2\_control | RRBot 控制器演示 |
| W9 | URDF + MoveIt 2 | RViz 中规划 Panda 机械臂 |
| W10 | 综合项目 | 规划—执行—曲线分析演示 |
### 二、逐周笔记与可勾选任务

#### W1｜Python 基础重建

**重点**：if、for、while、list、dict、函数参数与返回值、异常处理、Git 基础。

- [ ] 每天用 20–30 分钟独立写 3 个小练习（循环、列表、函数）

- [ ] 编写 check\_joint\_limits(angles, limits)，逐关节判断是否越界

- [ ] 用字典保存 6 个关节的名称、角度与限制

- [ ] 编写至少 3 组测试：正常、越界、输入异常

- [ ] Git 提交第一个小项目并写 README

**验收**：不看教程写出函数，能处理边界值、打印越界关节名称。  
**资料**：[Python Tutorial](https://docs.python.org/3/tutorial/)

#### W2｜Python 科学计算与正运动学

**重点**：NumPy 数组、三角函数、弧度与角度、Matplotlib、二维旋转、坐标变换。

- [ ] 用 NumPy 创建和运算角度数组

- [ ] 画一个关节的角度—时间曲线

- [ ] 实现二维二连杆正运动学：输入两段长度与两个关节角，输出末端 (x, y)

- [ ] 用 Matplotlib 画出连杆、关节、末端位置

- [ ] 改变角度并对比末端位置

**验收**：解释为什么 x = L1 cos(q1) + L2 cos(q1+q2)，并能绘图。  
**GitHub**：[NxRLab/ModernRobotics](https://github.com/NxRLab/ModernRobotics)（参考基础运动学函数，不要求读完整仓库）。

#### W3｜控制与路径规划初识

**重点**：反馈控制、误差、离散 PID、图搜索、A\*；RRT 先运行观察。

- [ ] 编写简单的一阶对象位置控制仿真

- [ ] 加入 P 控制，绘制目标与实际位置曲线

- [ ] 对比不同 Kp 值的效果；有余力再加 I、D

- [ ] 在小型网格地图上实现 A\*，障碍格不能通过

- [ ] 运行 PythonRobotics 的 RRT 示例，观察采样树与避障路径

**验收**：提交一张 PID 响应图、一张 A\* 路径图，并写 5 句话解释。  
**GitHub**：[AtsushiSakai/PythonRobotics](https://github.com/AtsushiSakai/PythonRobotics)

#### W4｜C 语言入门

**重点**：变量类型、数组、函数、结构体、指针基础、头文件、gcc 编译。

- [ ] 用 gcc 编译运行 Hello World

- [ ] 用 C 重写 W1 的关节限位检查器

- [ ] 用 struct 保存关节编号、位置和允许范围

- [ ] 尝试将代码拆成 main.c、joint.c、joint.h

- [ ] 区分变量值、地址和指针

**验收**：能解释指针为什么对嵌入式编程重要，并独立编译多文件程序。  
**参考**：W1 自己编写的 Python 代码，先翻译再比较两种语言。

#### W5｜C++ 与小型机器人程序

**重点**：类、对象、构造函数、引用、vector、string、CMake 与编译调试。

- [ ] 写一个 RobotJoint 类（名称、角度、限位）

- [ ] 写 RobotArm 类管理多个关节

- [ ] 实现线性关节插值，生成一串轨迹点

- [ ] 将时间与角度保存为 CSV

- [ ] 使用 CMake 编译，Python 读取 CSV 并绘图

**验收**：实现“C++ 生成轨迹 → Python 绘制轨迹”。  
**GitHub**：[ros2/examples](https://github.com/ros2/examples)（先看最小 C++ 发布者的代码结构，不要求现在运行 ROS 2）。

#### W6｜STM32 嵌入式快速入门

**重点**：MCU、GPIO、定时器、PWM、UART、中断概念、串口命令格式。

- [ ] 了解 MCU 与 Linux 上位机的区别，画出上位机—下位机通信框图

- [ ] 如果有 STM32 板：完成 LED GPIO 输出

- [ ] 如果有 STM32 板：完成串口发送与接收

- [ ] 如果有适配舵机和供电：尝试 PWM 控制

- [ ] 无硬件替代：用 Python 编写“目标角度消息 → 解析 → 状态回传”的串口协议模拟器

- [ ] 写出一个简单命令协议，例如 SET,1,45 和 ACK,1,45

**验收**：明确 GPIO / UART / PWM 的用途，完成至少一个可运行演示（硬件或模拟）。  
**GitHub**：[STMicroelectronics/STM32CubeF4](https://github.com/STMicroelectronics/STM32CubeF4)（官方 HAL / 外设示例；选择匹配开发板的项目）。  
**注意**：有反馈的闭环电机实验不强制在本周完成；不可将 MCU 引脚直接连接超过其驱动能力的电机，需使用匹配驱动与供电。

#### W7｜ROS 2 Python 入门

**重点**：Ubuntu 命令行、ROS 2 workspace、colcon、rclpy、Node、Topic、Publisher / Subscriber。

- [ ] 确认 Ubuntu 22.04 与 ROS 2 Humble 环境

- [ ] 创建 ros2\_ws 工作空间和 Python Package

- [ ] 运行 turtlesim，认识 node、topic、message

- [ ] 编写 joint\_target\_publisher 发布目标角度

- [ ] 编写 joint\_state\_subscriber 打印订阅结果

- [ ] 使用 ros2 topic list / echo 与 rqt\_graph 验证通信

**验收**：两个 Python 节点能稳定通信，能够解释 Topic 与 Node。  
**GitHub**：[ros2/examples](https://github.com/ros2/examples)（优先选择 Humble 分支的 rclpy 示例）。  
**文档**：[ROS 2 Humble Tutorials](https://docs.ros.org/en/humble/Tutorials.html)

#### W8｜ROS 2 C++ 与控制接口

**重点**：rclcpp、Parameter、Launch、Service/Action 的基本区别；ros2\_control 的 command/state interfaces。

- [ ] 将 W7 中一个节点改写成 C++ 版本

- [ ] 使用 Launch 启动多个节点

- [ ] 了解 joint\_states、JointTrajectory 与 FollowJointTrajectory 的作用

- [ ] 运行 ros2\_control\_demos 的 RRBot 基础示例

- [ ] 画出“目标位置 → 控制器 → 关节状态”的通信图

**验收**：能向模拟控制器下发关节命令并观察关节状态。  
**GitHub**：[ros-controls/ros2\_control\_demos](https://github.com/ros-controls/ros2_control_demos)（选择 humble 分支）。  
**文档**：[ros2\_control Humble Demos](https://control.ros.org/humble/doc/ros2_control_demos/doc/index.html)

#### W9｜URDF 与 MoveIt 2

**重点**：link、joint、TF、URDF、Xacro、RViz、MoveIt 规划组、运动规划。

- [ ] 阅读一个两连杆 URDF，识别 link 与 joint

- [ ] 在 RViz 中显示简单机械臂与关节状态

- [ ] 运行 MoveIt 2 官方 Panda 示例

- [ ] 在 RViz 设置规划目标并执行 Plan

- [ ] 尝试观察障碍物对运动规划的影响

**验收**：Panda 在 RViz 中成功规划运动，能解释运动规划与执行控制的区别。  
**GitHub**：[moveit/moveit2\_tutorials](https://github.com/moveit/moveit2_tutorials)  
**文档**：[MoveIt 2 Humble Motion Planning](https://moveit.picknik.ai/humble/doc/examples/motion_planning_api/motion_planning_api_tutorial.html)

#### W10｜综合项目：迷你机械臂轨迹规划系统

**目标**：把 Python 算法、C++ / ROS 2 与机械臂仿真连起来；以能运行的演示为优先级。

- [ ] 确定一个可用仿真模型（优先复用 W9 Panda，不要求另建完整 RM65）

- [ ] 在 RViz 中输入起点和目标关节状态

- [ ] 使用 MoveIt 2 完成无碰撞轨迹规划

- [ ] 使用现成仿真控制器执行，或在未配置执行端时记录规划轨迹

- [ ] 记录时间、关节角度，绘制位置曲线

- [ ] 可选：与 W3 的 RRT 路径进行定性比较

- [ ] 整理 README、系统通信图、运行截图及演示视频

**最低验收**：规划成功 + 关节轨迹曲线 + README。  
**进阶验收**：轨迹由控制器执行，反馈关节位置并比较目标与实际。  
**GitHub**：[moveit/moveit2\_tutorials](https://github.com/moveit/moveit2_tutorials)、[ros-controls/ros2\_control\_demos](https://github.com/ros-controls/ros2_control_demos)  
**后续升级**：再迁移到 RM65，整合 RRT、轨迹时间参数化和硬件接口。

### 三、每周复盘模板

复制以下条目在每周末填写：

- [ ] 本周知识点能用自己的话解释

- [ ] 至少有一个独立运行的 .py / .c / .cpp 程序或 ROS 2 节点

- [ ] 已提交代码到 Git

- [ ] 已保存运行截图、图表或终端输出

- [ ] 已写下 1 个最难的问题和解决方法

**本周完成度**：**/5  
实际学习时间：** 小时  
**遇到的 Bug**：  
**解决方案**：  
**下周补强点**：

### 四、核心 GitHub 资料清单

| 仓库 | 用于哪几周 | 学习内容 |
| --- | --- | --- |
| [NxRLab/ModernRobotics](https://github.com/NxRLab/ModernRobotics) | W2 | 运动学基础函数 |
| [AtsushiSakai/PythonRobotics](https://github.com/AtsushiSakai/PythonRobotics) | W3 | PID、A\*、RRT、轨迹规划 |
| [STMicroelectronics/STM32CubeF4](https://github.com/STMicroelectronics/STM32CubeF4) | W6 | STM32 外设与驱动 |
| [ros2/examples](https://github.com/ros2/examples) | W5、W7、W8 | Python / C++ ROS 2 节点 |
| [ros-controls/ros2\_control\_demos](https://github.com/ros-controls/ros2_control_demos) | W8、W10 | 控制器示例 |
| [moveit/moveit2\_tutorials](https://github.com/moveit/moveit2_tutorials) | W9、W10 | 机械臂运动规划 |
| [ROBOTIS-GIT/open\_manipulator](https://github.com/ROBOTIS-GIT/open_manipulator) | 10 周后 | 真实机械臂 ROS 2 系统 |
### 五、10 周完成后继续学什么？

1. **嵌入式深入**：编码器反馈、定时中断、PID 参数整定、CAN、FreeRTOS。

1. **机器人算法深入**：雅可比矩阵、逆运动学、RRT\*、轨迹优化、动力学。

1. **系统工程深入**：完整 ROS 2 控制接口、故障处理、日志、测试、硬件在环。

1. **个人项目升级**：RM65 六自由度机械臂 + MoveIt 2 + RRT + 多项式轨迹 + 实体控制器。

**原则**：10 周结束时，以可运行、可解释、可复现为成功标准。不要为了赶进度直接复制整个大仓库；每个阶段都要有自己写的代码。

### 与 ros2\_humble 实验衔接

- W1–W5 从编程、运动学和控制基础开始，可以直接在本机完成。

- W6 的 STM32 实验对应 [05｜自设计底盘与真机：模型、STM32 与传感器接入](./05-chassis.md)。

- W7–W8 的通信、launch 和环境检查可对照 [01｜ROS 2 基础与常用命令](./01-ros2.md) 和 [附录 A｜命令速查、故障排查与实验记录](./appendix-a.md)。

- W8–W10 的 RRBot、URDF、Panda 和轨迹项目可以对照 [06｜机械臂建模、控制与 MoveIt 2](./06-moveit.md)。

计划来源见 [机器人学 10 周入门计划｜Python · C/C++ · STM32 · ROS 2](https://app.notion.com/p/407e4d9d57e6818698c9ee452e6dc653)。

### 鱼香 ROS 教材与 Humble 官方资料怎样配合使用

《ROS 2机器人开发：从入门到实践》的配套仓库按书中章节提供代码，适合查 FishBot 建模、仿真、导航和自定义插件。作者另有《动手学 ROS 2》Humble 在线教程，两套材料的章节号分别使用。查书中示例从配套源码进入，查接口行为时选项目使用的 Humble 文档。[鱼香 ROS 官网](https://fishros.com/) · [书籍配套源码](https://github.com/fishros/ros2bookcode) · [动手学 ROS 2](https://github.com/fishros/d2l-ros2)

| 知识库位置 | 建议结合当前项目补什么 | 可检查的成果 |
| --- | --- | --- |
| 第 02、06 章 · 运动学 | 先复算 2.4 的两组肘部构型，再用官方 Panda 示例完成一次 FK → IK → FK，然后替换为 RM65 规划组和工具连杆 | 记录目标与返回位姿、位置和朝向误差、使用的初值。保留不同解支的结果。[MoveIt 2 Humble 示例](https://moveit.picknik.ai/humble/doc/examples/robot_model_and_robot_state/robot_model_and_robot_state_tutorial.html) |
| 第 03、04 章 · 迷宫巡航（建议优先） | 沿用现有地图、初始位姿和三个航点。先查 maze\_patrol 源码实际调用的 Action，再做一次正常巡航和一次中途取消 | 第 03 章记每点坐标与朝向、反馈、整轮终态；第 04 章记程序如何取得终态与处理取消。若用 Simple Commander，可对照 getFeedback、getResult、cancelTask。[Nav2 Humble 接口](https://api.nav2.org/nav2-humble/html/md_nav2_simple_commander_README.html) |
| 第 05 章 · 自设计底盘 | 对照书中 chapt6 的 fishbot\_description，选择左右轮关节与雷达安装关节，逐个找 parent、child、origin、axis，再查自己底盘的对应项 | 整理一张 FishBot 与本机 URDF 对照表；用本机模型或量测值填写轮径、轮距与安装偏移，并记录来源。[书中模型源码](https://github.com/fishros/ros2bookcode/tree/master/chapt6/chapt6_ws/src/fishbot_description) |
第 04 章做规划器或控制器对比时，先保留当前配置的一组基准数据，再固定地图和起终点，每次只换一个插件或一个参数。记录成功次数／总次数、耗时以及实际行驶距离，使结论能追溯到具体的一次改动。

