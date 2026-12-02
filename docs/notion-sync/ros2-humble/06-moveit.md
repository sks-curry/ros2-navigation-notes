<!-- GENERATED FILE: DO NOT EDIT MANUALLY -->
# 06｜机械臂建模、控制与 MoveIt 2

[Notion 原页](https://www.notion.so/41ce4d9d57e681daaabbda4dee1efc46)

按 10 周笔记串起机械臂的仿真路线：二连杆理解正运动学，RRBot 理解控制接口，Panda 验证 MoveIt 2 的规划和执行。完成这些基础实验后，可按原计划研究 RM65 六自由度机械臂。

### 概念和接口

| 环节 | 学习重点 | 实验中看什么 |
| --- | --- | --- |
| URDF / Xacro 与 TF | link、joint、关节轴和坐标关系 | RViz 中关节运动方向与模型一致 |
| MoveIt 2 | 规划组、目标关节状态、碰撞检查 | 从给定起点到目标得到一条轨迹 |
| ros2\_control | 关节指令与状态接口、轨迹控制器 | 观察 JointTrajectory、FollowJointTrajectory 和 /joint\_states |
| 轨迹复盘 | 时间、关节角度、跟踪反馈 | 画关节角度曲线，并在有执行反馈时比较目标与实际 |
### 实操与验收

W8–W10 接续 [附录 B｜学习计划与参考资料](./appendix-b.md)。完整的学习目标、前置练习和每周复盘模板都在计划页。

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

原笔记：[机器人学 10 周入门计划｜Python · C/C++ · STM32 · ROS 2](https://app.notion.com/p/407e4d9d57e6818698c9ee452e6dc653)。

