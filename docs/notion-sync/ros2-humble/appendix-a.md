<!-- GENERATED FILE: DO NOT EDIT MANUALLY -->
# 附录 A｜命令速查、故障排查与实验记录

[Notion 原页](https://www.notion.so/41ce4d9d57e681ce83f2c1a66244142b)

用于边做实验边查命令。环境以 Ubuntu 22.04 + ROS 2 Humble 为基线。VMware NAT、代理和软件包排错在第 2、3、10 节。工作空间示例使用 ` ~/ros2_ws `。

### 0. 十个最常用的命令：先记住这些

| 目的 | 命令 |
| --- | --- |
| 加载 ROS 2 | ` source /opt/ros/humble/setup.bash ` |
| 查看版本 | ` echo $ROS_DISTRO ` |
| 列出节点 | ` ros2 node list ` |
| 列出话题 | ` ros2 topic list -t ` |
| 实时查看消息 | ` ros2 topic echo /odom ` |
| 查看消息结构 | ` ros2 interface show geometry_msgs/msg/Twist ` |
| 列出已安装 ROS 包 | ` ros2 pkg list ` |
| 编译工作空间 | ` colcon build --symlink-install ` |
| 加载自己的工作空间 | ` source ~/ros2_ws/install/setup.bash ` |
| 停止正在运行的节点 | ` Ctrl + C `（在运行该节点的终端内） |
> 💡 ROS 2 指令的一般格式：` ros2 <对象> <操作> [参数] `。对象常见为 node、topic、service、action、param、pkg、interface、bag、launch、run。遇到不熟悉的命令，先加 ` --help ` 查询。

### 1. Ubuntu Linux：文件、目录与终端

命令及解释已放入 [01｜ROS 2 基础与常用命令](./01-ros2.md) 的“Ubuntu Linux：文件、目录与终端”一节。

### 2. Ubuntu Linux：系统、磁盘、进程、网络

```bash
lsb_release -a            # Ubuntu版本
uname -r                  # Linux内核版本
hostnamectl               # 系统与主机名信息
free -h                    # 内存
df -h                      # 文件系统磁盘容量
du -sh ~/ros2_ws           # 工作空间占用
top                        # 进程监视，q退出
ps aux | grep gazebo       # 查询进程
pgrep -af firefox          # 查找Firefox进程
kill -TERM <PID>           # 正常终止指定进程
systemctl status snapd     # 查看服务状态
journalctl -u snapd -n 50 --no-pager  # 指定服务最近日志
```

```bash
ip -4 addr                 # 网卡IPv4地址
ip route                   # 默认网关和路由
nmcli device status        # NetworkManager网卡状态
resolvectl status          # DNS配置
getent hosts github.com    # 测试域名解析
ping -c 3 1.1.1.1          # 测试IP网络连通性
curl -I https://github.com # 测试HTTP/HTTPS访问
ss -lntp                   # 查询TCP监听端口
lsusb                      # USB设备
ls /dev/ttyUSB* /dev/ttyACM*  # 常见USB串口（不存在时会报找不到）
sudo dmesg | tail -30      # 最近内核/设备日志
```

提示：` ping ` 失败不一定说明 HTTP 无法访问；DNS 错误要区分“能连 IP”与“能解析域名”。

### 3. Ubuntu：APT、Snap 与安装排错

```bash
sudo apt update                      # 更新软件索引
apt list --upgradable                # 查看可升级的软件
sudo apt install <package>           # 安装软件包
sudo apt remove <package>            # 卸载软件包（保留部分配置）
apt-cache policy <package>           # 版本、候选安装源
dpkg -l | grep ros-humble            # 查看已安装Humble DEB包
sudo apt upgrade                     # 确认网络与升级清单后再执行
```

```bash
snap version                          # snapd版本
snap list                             # Snap已安装包
snap connections firefox             # Firefox接口连接状态
snap warnings                        # Snap警告详情
snap changes                         # 最近Snap任务
sudo snap refresh firefox            # 更新Firefox（需要Snap联网）
```

常见报错与处理：

| 现象 | 优先检查 |
| --- | --- |
| ` Could not get lock ` | 查看报错中持锁进程的 PID，再用 ` ps -p PID -o pid,cmd ` 确认，等待该任务结束 |
| ` Temporary failure resolving ` | ` resolvectl status `、` ip route `、代理或DNS配置 |
| ` Some index files failed to download ` | 不代表更新成功；先恢复网络，再运行 ` sudo apt update ` |
| Firefox Snap 缺少 GNOME 运行时连接 | ` snap connections firefox `，根据实际接口名称修复 |
| ` unknown interface kerberos-tickets ` | 查看 ` snap version `、` snap warnings `；与GNOME接口断开不是同一个问题 |
### 4. ROS 2 Humble：环境与基础信息

命令及解释已放入 [01｜ROS 2 基础与常用命令](./01-ros2.md) 的“ROS 2 Humble：环境与基础信息”一节。

### 5. ROS 2：节点、话题、消息

命令及解释已放入 [01｜ROS 2 基础与常用命令](./01-ros2.md) 的“ROS 2：节点、话题、消息”一节。

### 6. ROS 2：Service、Action、Parameter

命令及解释已放入 [01｜ROS 2 基础与常用命令](./01-ros2.md) 的“ROS 2：Service、Action、Parameter”一节。

### 7. ROS 2：创建功能包、编译、运行

建包语法、CMake 与 Python 的完整示例，以及 ` ros2 run ` 的入口配置见 [01｜ROS 2 基础与常用命令](./01-ros2.md) 的「功能包创建与构建」一节。

```bash
mkdir -p ~/ros2_ws/src
cd ~/ros2_ws/src
ros2 pkg create my_robot_tools --build-type ament_python \
  --dependencies rclpy std_msgs
cd ~/ros2_ws
colcon list                        # 列出工作空间内的包
colcon build --symlink-install     # 编译所有包
source install/setup.bash          # 加载本地包
colcon build --packages-select my_robot_tools  # 单独编译
colcon build --packages-up-to my_robot_tools    # 连同依赖构建
colcon test --packages-select my_robot_tools   # 测试
colcon test-result --verbose       # 检查测试结果
```

```bash
ros2 run turtlesim turtlesim_node          # 运行单个节点
ros2 launch <package_name> <file.launch.py> # 用launch启动多个节点
ros2 launch nav2_bringup navigation_launch.py --show-args       # 查看launch参数（具体文件按实际选择）
```

注意：` navigation_launch.py ` 属于 Nav2 Bringup，需已安装 ` ros-humble-nav2-bringup `；查看命令帮助可用 ` ros2 launch --help `。Python 新包还需要编辑 ` setup.py ` 的 console\_scripts 才能用 ` ros2 run 包名 程序名 ` 启动自写脚本。修改 Python 模块后通常可受益于 ` --symlink-install `，但改 CMake、package.xml、入口点等需要重新构建。

### 8. ROS 2：TF、传感器、录包

![蓝色点线表示车在地图上的行驶轨迹，橙色箭头表示车头方向，绿色扇形表示雷达从车上向墙面扫描。](./images/41de4d9d-57e6-8121-b4c3-ed8fceb7e3c3.png)

` map ` 用于全局定位，` odom ` 提供连续的局部运动参考，` base_link ` 随车身移动，雷达坐标系随雷达移动。建图时用 TF2 把扫描从雷达坐标变换到地图坐标。[ROS REP-105](https://github.com/ros-infrastructure/rep/blob/master/rep-0105.rst) · [Humble TF2 教程](https://repo.test.ros2.org/en/humble/Tutorials/Intermediate/Tf2/Tf2-Main.html)

```bash
ros2 topic echo /tf --once
ros2 topic echo /scan --once
ros2 topic echo /odom --once
ros2 run tf2_ros tf2_echo odom base_link
ros2 run tf2_tools view_frames           # 需安装tf2_tools
rviz2                                    # 打开RViz2
ros2 bag record -o ~/bags/experiment /scan /odom /tf /tf_static
ros2 bag info ~/bags/experiment
ros2 bag play ~/bags/experiment
```

坐标系重点：` map → odom → base_link → laser/camera `。传感器、底盘或仿真未启动时，话题和 TF 可能不存在；` tf2_echo ` 也会等待变换。` ros2 bag record ` 通常用 Ctrl+C 结束并保存；播放前确认不会与正在运行的真实控制指令冲突。

### 9. Nav2、SLAM Toolbox、Gazebo 常用命令

```bash
ros2 pkg list | grep -E '^nav2_|slam_toolbox'
sudo apt install ros-humble-navigation2 ros-humble-nav2-bringup
sudo apt install ros-humble-slam-toolbox
ros2 action list -t | grep -i navigate
ros2 lifecycle get /bt_navigator
ros2 topic echo /cmd_vel
ros2 run nav2_map_server map_saver_cli -f ~/my_map
gazebo --version                         # Gazebo Classic（若已安装）
rviz2
```

地图保存前需要有正在发布 ` /map ` 的建图/地图服务。` my_map ` 会产生对应的地图图像和 YAML 文件。Nav2 节点名或命名空间可能随 Launch 配置改变，可先用 ` ros2 node list ` 检查。

TurtleBot3 / Gazebo Classic 示例（需要相应 Humble 仿真包）：

```bash
export TURTLEBOT3_MODEL=burger
ros2 launch turtlebot3_gazebo turtlebot3_world.launch.py
```

不同工程可能同时启动 Gazebo、robot\_state\_publisher、SLAM、Nav2；不要重复启动相同节点/TF 发布者。Ubuntu 22.04 + Humble 项目中常见 Gazebo Classic，但它已结束官方维护，新项目应核对 Gazebo 版本兼容性，不要混用教程命令。

Nav2 的主要研究对象：全局规划 ` nav2_planner `，局部控制 ` nav2_controller `，定位 ` nav2_amcl `，地图 ` nav2_map_server `，避障 ` nav2_costmap_2d `，行为树 ` nav2_bt_navigator `。自建 A\* 插件的接口通常是 ` nav2_core::GlobalPlanner `；VLN 最初建议输出 Pose/航点，交给 Nav2 执行，不直接绕过安全控制向电机发速度。

### 10. VMware + Windows Clash 代理：本次排错速查

此前排错使用的示例环境：Ubuntu 网卡 ` ens33 `，Windows VMnet8 地址 ` 192.168.159.1 `；Clash HTTP/Mixed 端口 ` 7897 `（若 Windows 以后改端口或 VMnet8 地址，应同步更新）。

```bash
# 在Ubuntu中测试代理；成功应看到有效的HTTP响应
curl -I -x http://192.168.159.1:7897 https://www.google.com

# 只给这一次apt update配置代理
sudo apt-get \
  -o Acquire::http::Proxy="http://192.168.159.1:7897/" \
  -o Acquire::https::Proxy="http://192.168.159.1:7897/" update

# 临时为当前终端中遵守环境变量的工具配置代理
export http_proxy=http://192.168.159.1:7897
export https_proxy=http://192.168.159.1:7897
# 不再需要代理时
unset http_proxy https_proxy
```

Windows PowerShell 中可用 ` Get-NetTCPConnection -State Listen -LocalPort 7897 ` 检查监听地址：` 127.0.0.1 ` 只对本机开放；虚拟机需要 Clash 允许 LAN，且要确认监听 VMnet8 地址/` 0.0.0.0 ` 与防火墙访问策略。不要将开放代理暴露到不可信网络。

终端 curl 能访问不代表 Firefox 自动使用代理；Firefox 需要设置 HTTP 和 HTTPS 代理为 ` 192.168.159.1:7897 `。APT、Snap、Firefox 的代理不是同一套自动配置。Snap 报错先用 ` snap warnings ` 与 ` snap connections firefox ` 分辨具体原因。

### 11. 常见故障速查：按顺序排错

1. ` ros2: command not found `：先 ` source /opt/ros/humble/setup.bash `；再检查 ` ls /opt/ros `。

1. ` Package not found `：` ros2 pkg list | grep 包名 `、` source ~/ros2_ws/install/setup.bash `；若自编译需检查构建错误。

1. ` ros2 topic echo ` 没输出：查 ` ros2 topic info -v `、节点是否运行、话题名/命名空间、消息类型与 QoS。

1. 看不到机器人：检查 ` robot_state_publisher `、` /joint_states `、` /tf `，并确认 RViz Fixed Frame。

1. Nav2 不动：检查 TF、定位、地图/代价地图、生命周期状态、` /cmd_vel `、控制器与底盘是否工作。

1. 编译报错：先查看第一条真正的 CMake/Python 错误，再检查 ` package.xml `、依赖与目录；不要第一时间删除整个工作空间。

1. 安装失败：确认 ` sudo apt update ` 的警告已消失，检查代理、DNS 和软件源；不要手动删除 APT 锁文件。

### 12. 练习路线与官方资料

- [ ] 用 ` turtlesim ` 实际练习 node/topic/service/action。

- [ ] 创建 ` ~/ros2_ws `，编写 Python 发布与订阅节点，` colcon build ` 编译。

- [ ] 在 RViz 中确认 ` /scan `、` /odom `、` /tf `。

- [ ] 启动 TurtleBot3/Gazebo，再进行 SLAM Toolbox 建图。

- [ ] 运行 Nav2 点到点导航，查看 ` /cmd_vel ` 和导航 Action。

- [ ] 自建导航包后，用 rosbag 记录测试，再研究自定义 A\* 插件。

参考资料：

- [ROS 2 Humble 官方教程](https://docs.ros.org/en/humble/Tutorials.html)

- [ROS 2 CLI 教程](https://docs.ros.org/en/humble/Tutorials/Beginner-CLI-Tools.html)

- [Colcon 工作空间教程](https://docs.ros.org/en/humble/Tutorials/Beginner-Client-Libraries/Colcon-Tutorial.html)

- [Nav2 官方文档](https://docs.nav2.org/)

- [ROS 2 Humble Nav2 Action API](https://api.nav2.org/humble/actions/)

- [Ubuntu 系统官方文档](https://documentation.ubuntu.com/)

- 相关学习计划：[ROS 2 导航与 VLN｜8 周学习及真机实验计划](https://app.notion.com/p/414e4d9d57e68120bd24e9d96062b590)；[附录 B｜学习计划与参考资料](./appendix-b.md)。

### 13. Humble 导航接口检查

先在正在运行的导航系统中检查，节点和话题可能带命名空间。

```bash
source /opt/ros/humble/setup.bash
ros2 action list -t
ros2 interface show nav2_msgs/action/NavigateToPose
ros2 run tf2_ros tf2_echo map base_link
ros2 lifecycle get /bt_navigator
ros2 topic info /cmd_vel -v
```

VLN 目标适配层通过导航 Action 发送目标；Nav2 输出速度；底盘执行并反馈里程计。检查实际话题类型与 TF，不把视觉检测框直接当成地图坐标。仿真还需检查 /clock 和 use\_sim\_time。以上是排查命令，不表示系统已通过验收。

学习衔接见 [ROS 2 导航与 VLN｜8 周学习及真机实验计划](https://app.notion.com/p/414e4d9d57e68120bd24e9d96062b590) 文末的 Humble 指南。

### TurtleBot3 建图与自设计平台进阶

完整操作步骤、键盘转向、地图保存、自建 Gazebo 场景及差速底盘接口见：[TurtleBot3 建图到自设计移动平台｜Humble 进阶手册](https://app.notion.com/p/41ae4d9d57e681c2bcc0d7267636ca4f)。当前功能包安装状态请以本机检查结果为准。

### 排错顺序与记录

1. 检查环境、功能包和节点是否启动。仿真先检查 /clock。

1. 查看 /scan、/odom、TF；确认定位和地图对齐后再看代价地图与导航 Action。

1. 查看 /cmd\_vel 的发布者、订阅者与类型，定位到底盘执行这一层。

1. 保存版本、地图与起终点、配置、实际表现、失败阶段和日志位置。比较算法时用相同地图、起终点和判定条件。

原笔记：[Ubuntu 22.04 + ROS 2 Humble 常用命令知识库｜Linux · ROS 2 · Nav2 · 排错](https://app.notion.com/p/416e4d9d57e6810181bbdf338943755e) · [ROS 2 导航与 VLN｜8 周学习及真机实验计划](https://app.notion.com/p/414e4d9d57e68120bd24e9d96062b590)。

