<!-- GENERATED FILE: DO NOT EDIT MANUALLY -->
# 03｜TurtleBot3 仿真实战：建图、定位与多点导航

[Notion 原页](https://www.notion.so/41ce4d9d57e68115b5e3fd17a0f8d0c6)

先用官方 TurtleBot3 Burger 和官方 World 跑通遥控建图，再用同一张地图完成 AMCL 定位和 Nav2 单点导航，最后换成自建 Gazebo 场景。

### 建图与导航的数据流

![雷达扫描墙面，SLAM 结合位姿生成栅格地图，导航系统利用地图和定位结果规划路线。](./images/41de4d9d-57e6-8146-83fc-c0b8489b2d28.png)

图里画的是各阶段的输入与输出。实际实验中，Cartographer 或 SLAM Toolbox 会累积多帧扫描来建图。用已有地图导航时，先完成定位，再发目标给 Nav2。[ROBOTIS 仿真建图](https://emanual.robotis.com/docs/en/platform/turtlebot3/slam_simulation/) · [ROBOTIS 仿真导航](https://emanual.robotis.com/docs/en/platform/turtlebot3/nav_simulation/)

建图时，键盘遥控给底盘发速度，Cartographer 根据雷达、里程计和 TF 建图。保存的 YAML 与 PGM 之后由地图服务器加载。导航时，AMCL 用已有地图和雷达进行定位，Nav2 规划路径并由控制器产生速度。

### 3.1｜官方 TurtleBot3 场景遥控建图

**当前实践：用官方 TurtleBot3 Burger 和官方 TurtleBot3 World，自己用键盘控制机器人，现场生成一张地图。** Cartographer 随机器人移动更新地图。若后续需要机器人自动寻找未知区域，再配置自主探索功能。

环境：Ubuntu 22.04 + ROS 2 Humble，工作空间为 ` ~/ros2_ws `。下面用四个终端。各终端分别加载环境，Gazebo 和 Cartographer 要保持运行到地图保存完成。

截图可直接粘贴在对应提示下方，或输入 ` /image ` 上传。

#### 一、建图前检查

打开终端，加载环境并检查功能包：

```bash
source /opt/ros/humble/setup.bash
source ~/ros2_ws/install/setup.bash
ros2 pkg list | grep -E 'turtlebot3_gazebo|turtlebot3_cartographer|turtlebot3_teleop|nav2_map_server'
```

应看到这四个包。此前安装曾遇到 apt/dpkg 锁，安装结果以这里的输出为准。若锁仍由自动更新进程占用，等它结束再重试。保留 dpkg 锁文件。

若缺少 Cartographer 或键盘控制包，等 apt 可用后安装：

```bash
sudo apt install -y ros-humble-turtlebot3-cartographer ros-humble-turtlebot3-teleop ros-humble-cartographer ros-humble-cartographer-ros
```

若缺少 ` turtlebot3_gazebo ` 或 ` nav2_map_server `，查看本节末尾的仿真安装资料或附录 A命令库，再重新确认四个包。

#### 二、终端 1｜启动 Gazebo

```bash
source /opt/ros/humble/setup.bash
source ~/ros2_ws/install/setup.bash
export TURTLEBOT3_MODEL=burger
ros2 launch turtlebot3_gazebo turtlebot3_world.launch.py
```

等待 Gazebo 和机器人完全加载。若自己的 Gazebo 世界和机器人已在运行，后续步骤可沿用该仿真。使用 ` waffle ` 或 ` waffle_pi ` 时，将各终端的型号设置统一改成实际型号。

>  📷 **截图 1｜Gazebo 启动（待补）**  
粘贴 Gazebo 全景，尽量同时拍到 TurtleBot3 和场景。

#### 三、终端 2｜启动 Cartographer

```bash
source /opt/ros/humble/setup.bash
source ~/ros2_ws/install/setup.bash
export TURTLEBOT3_MODEL=burger
ros2 launch turtlebot3_cartographer cartographer.launch.py use_sim_time:=True
```

` use_sim_time:=True ` 让节点使用 Gazebo 的仿真时间。RViz 打开后，初始地图通常只覆盖机器人附近已扫描的区域。

>  📷 **截图 2｜RViz 初始地图（待补）**  
粘贴刚启动建图时的 RViz 画面，保留机器人、雷达和周围的小块地图。

#### 四、终端 3｜用键盘遥控

```bash
source /opt/ros/humble/setup.bash
source ~/ros2_ws/install/setup.bash
export TURTLEBOT3_MODEL=burger
ros2 run turtlebot3_teleop teleop_keyboard
```

先点击键盘控制终端，再按键。

| 按键 | 操作 |
| --- | --- |
| w | 增加向前线速度 |
| x | 减小线速度，持续按可调整为后退 |
| a | 增加左转角速度 |
| d | 增加右转角速度 |
| s 或空格 | 停止 |
| Ctrl+C | 退出键盘控制 |
松键后机器人可能继续移动。原地左转可以按 ` s → a → s `，右转用 ` s → d → s `。慢速移动，扫到墙角和障碍物周围，尽量覆盖可达区域。最后回到起点附近，可能有助于闭环检测和地图优化。地图通常白色表示空闲，黑色表示障碍物，灰色表示未知区域。

![截图 3｜官方 TurtleBot3 场景遥控建图。左侧是 RViz 中的 Cartographer 占据栅格地图，右侧是 Gazebo 和键盘遥控终端。](./images/41ce4d9d-57e6-81cd-97ad-f4c44d7adedf.png)

#### 五、终端 4｜保存地图

保持 Gazebo 和 Cartographer 运行。打开新终端，创建地图目录（已有目录可直接沿用），检查文件并选择未使用的名称。

```bash
source /opt/ros/humble/setup.bash
source ~/ros2_ws/install/setup.bash
mkdir -p ~/ros2_ws/map
ls -lh ~/ros2_ws/map
```

例如保存为 ` turtlebot3_map_01 `。如果这个名称已用，先改成新的名称，再运行保存命令。

```bash
ros2 run nav2_map_server map_saver_cli -f ~/ros2_ws/map/turtlebot3_map_01
ls -lh ~/ros2_ws/map
```

确认生成 ` turtlebot3_map_01.pgm `（地图图像）和 ` turtlebot3_map_01.yaml `（地图参数）。两个文件放在一起，后续 Nav2 加载 YAML。若要恢复 Cartographer 的内部状态并继续增量建图，还需另行保存算法状态。

>  📷 **截图 4｜地图保存结果（待补）**  
粘贴终端输出，确保能看到同名的 .pgm 和 .yaml 文件。

#### 六、完成后关闭

确认地图文件都已保存。先在遥控终端按 ` s ` 或空格停车，再按 ` Ctrl+C ` 退出遥控。接着在 Cartographer 终端按 ` Ctrl+C `，最后关闭 Gazebo。如果马上继续做 3.2 的 Nav2 导航，保留 Gazebo 和机器人运行。

#### 检查和排错

```bash
ros2 topic list -t
ros2 topic hz /scan
ros2 topic hz /odom
ros2 topic hz /clock
ros2 topic hz /map
ros2 topic info /cmd_vel -v
ros2 run tf2_ros tf2_echo odom base_link
```

每次 hz / echo 用 Ctrl+C 退出。看不到地图：检查仿真是否暂停、/scan /odom /clock、SLAM 日志、TF、RViz Fixed Frame 与仿真时间。键盘不动：检查焦点、速度消息、消息类型及实际底盘订阅。地图保存失败：先检查 /map、目录和文件名。

验收：能够独立启动、遥控、保存并解释 /scan、/odom、/map 和 /cmd\_vel。

官方资料：[TurtleBot3 仿真建图](https://emanual.robotis.com/docs/en/platform/turtlebot3/slam_simulation/)；[仿真安装](https://emanual.robotis.com/docs/en/platform/turtlebot3/simulation/)；[真实机器人建图](https://emanual.robotis.com/docs/en/platform/turtlebot3/slam/)。

### 3.2｜已有地图导航与自建场景

#### 一、已有地图导航

建图结束后保存地图；停止 Cartographer 与键盘控制，保持已有 Gazebo 及机器人运行。不要重复启动地图、定位或 TF 发布者。

首先检查导航包及启动参数：

```bash
source /opt/ros/humble/setup.bash
[ -f ~/ros2_ws/install/setup.bash ] && source ~/ros2_ws/install/setup.bash
export TURTLEBOT3_MODEL=burger
ros2 pkg list | grep turtlebot3_navigation2
ros2 launch turtlebot3_navigation2 navigation2.launch.py --show-args
```

若包可用且参数匹配，启动：

```bash
ros2 launch turtlebot3_navigation2 navigation2.launch.py \
  use_sim_time:=True \
  map:=$HOME/ros2_ws/map/turtlebot3_map_01.yaml
```

将地图路径替换为自己实际保存的 YAML。RViz 中用 2D Pose Estimate 设定机器人初始位置与朝向，观察雷达与地图对齐；然后使用 Nav2 Goal 发送目标。不同版本界面按钮名称可能略有差异。结果受传感器、TF、初始定位和参数影响。

地图由 map server 提供；AMCL 使用已有地图和雷达估计位置；规划器产生路线，控制器产生速度；代价地图表示障碍及其附近通行代价。

#### 二、在自建场景中建图

1. 先用与现有工程兼容的 Gazebo 版本创建地面、墙、障碍和门，给静态物体正确碰撞体。

1. 保存世界文件，在启动文件中载入；将 TurtleBot3 放在无遮挡、地面以上的初始位置。

1. 检查机器人能移动，/scan、/odom、/tf 和 /clock 正常，再按建图实操页启动 Cartographer。

1. 手动扫描场景并保存新名称的地图，记录世界文件与地图的对应关系。

Humble 常见 Gazebo Classic，已有工程使用的仿真版本与插件为准；Classic 与新 Gazebo 的 world、插件及启动命令不能直接混用。先检查 ` gazebo --version `（如果安装了 Classic）和现有 launch 文件。

#### 自建迷宫启动记录

环境为 Ubuntu 虚拟机、ROS 2 Humble 和 Gazebo Classic 11.10.2。SDF 1.6 场景名为 ` maze_world `，使用地面、光源和 14 段静态墙。墙体分别定义 ` visual `（外观）和 ` collision `（碰撞）。

![自建迷宫在 Gazebo 中加载并渲染。状态栏显示仿真时间约 1 分 35 秒。](./images/41ce4d9d-57e6-8126-aac2-d7201e0c883c.png)

实际文件为 ` /home/zjj/words/maze.word `。之前传入 ` /home/zjj/words/maze.world `，文件名多了一个 ` l `，因此报 ` Could not open file `。改用真实路径后，Gazebo 成功显示迷宫。

直接打开场景和图形窗口：

```bash
gazebo /home/zjj/words/maze.word
```

如果要隔离后端和图形窗口，从头启动时先在终端 1 运行：

```bash
source /opt/ros/humble/setup.bash
gzserver --verbose -s libgazebo_ros_init.so /home/zjj/words/maze.word
```

保留后端，在终端 2 检查场景和 ROS 时钟，每条检查约 8 秒：

```bash
source /opt/ros/humble/setup.bash
timeout 8s gz stats -w maze_world
timeout 8s ros2 topic hz /clock
```

仿真时间持续增加表示场景后端在运行。如果此时 ROS 看不到 ` /clock `，检查 ROS 初始化插件与两终端的 ` ROS_DOMAIN_ID `。如果仿真时间正常但窗口黑屏或闪退，结束旧的图形客户端，保留后端，用 ` LIBGL_ALWAYS_SOFTWARE=1 gzclient --verbose ` 对照。单凭 ` context mismatch in svga_surface_destroy ` 无法确定窗口故障。

当前截图验证了自建迷宫的加载和显示。后续在迷宫中生成机器人，检查 ` /scan `、` /odom `、` /tf ` 和 ` /clock `，再启动 Cartographer 进行建图。上面的 TurtleBot3 建图截图来自官方场景。

#### 三、进阶验收

- [ ] 已有地图可加载，初始位姿与雷达对齐。

- [ ] 发送目标后成功到达，能观察路径和代价地图。

- [ ] 自建场景的碰撞体可见且机器人能通过预期通道。

- [ ] 在自己的世界中得到一对新的地图文件。

参考：[TurtleBot3 仿真导航](https://emanual.robotis.com/docs/en/platform/turtlebot3/nav_simulation/)；[TurtleBot3 仿真](https://emanual.robotis.com/docs/en/platform/turtlebot3/simulation/)；[Nav2 新机器人入门](https://docs.nav2.org/rolling/configuration_and_development/first_time_robot_setup_guide/)。Rolling 文档原理可参考，接口和参数以 Humble 实装为准。

### 3.3｜Nav2 Humble 官方导航例程（配套地图）

本例用于独立验证导航。Nav2 的启动文件会打开 Gazebo 和 RViz，生成一台 TurtleBot3 Waffle，并加载例程自带的 ` turtlebot3_world.yaml `。运行前，先在各自终端用 ` Ctrl+C ` 结束已有的 Gazebo、Cartographer、Nav2、RViz 和键盘控制。

#### 一、检查安装并启动

```bash
source /opt/ros/humble/setup.bash
ros2 pkg prefix nav2_bringup
```

若找不到 ` nav2_bringup `，先安装：

```bash
sudo apt update
sudo apt install ros-humble-navigation2 ros-humble-nav2-bringup
```

启动例程。` headless:=False ` 会打开 Gazebo 图形界面，便于对照机器人的位置。

```bash
ros2 launch nav2_bringup tb3_simulation_launch.py headless:=False
```

#### 二、在 RViz 定位并发导航目标

1. 地图出现后，点 **2D Pose Estimate**。参照 Gazebo 中 Waffle 的当前位姿，在 RViz 地图上点出位置，朝车头方向拖出箭头。

1. 等雷达点与地图的墙基本重合，再点 **Nav2 Goal**（部分界面显示 **Navigation2 Goal**），在附近空地设置目标位置和朝向。

1. 验收：RViz 出现规划路径，机器人沿路径到达目标。

>  📷 **官方导航例程截图（待补）**  
可粘贴 RViz 的地图、路径与目标点截图，另附 Gazebo 中的机器人位置。

#### 三、查看原始启动代码与定位 TF

另开终端，查看本机已安装的官方启动文件：

```bash
source /opt/ros/humble/setup.bash
less "$(ros2 pkg prefix nav2_bringup)/share/nav2_bringup/launch/tb3_simulation_launch.py"
```

设过初始位姿后，若地图仍报 Transform 错误，可用 ` ros2 run tf2_ros tf2_echo map odom ` 检查 AMCL 的定位变换。例程跑通后，按 ` Ctrl+C ` 结束，再回到 3.2，用 Burger 和自己保存的地图导航。

[Nav2 Humble 官方启动源码](https://api.nav2.org/nav2-humble/html/tb3__simulation__launch_8py_source.html) · [ROBOTIS 仿真导航教程](https://emanual.robotis.com/docs/en/platform/turtlebot3/nav_simulation/)

原笔记：[TurtleBot3 建图到自设计移动平台｜Humble 进阶手册](https://app.notion.com/p/41ae4d9d57e681c2bcc0d7267636ca4f) · [01｜TurtleBot3 仿真建图实操](https://app.notion.com/p/41ae4d9d57e681869b2aecbbde0bc3f0) · [02｜Nav2 导航与自建 Gazebo 环境](https://app.notion.com/p/41ae4d9d57e6815aac01d1a8ea00f25a)。

### 3.4｜SLAM Toolbox 同步与异步建图

同步和异步是 SLAM Toolbox 的两种在线模式。两种都能边开车边建图，都要用雷达扫描时间戳查询 TF。它们在计算跟不上数据到达时有明显区别。

| 模式 | 扫描处理方式 | 在 RViz 里可能看到什么 |
| --- | --- | --- |
| 同步（Sync） | 接收且符合筛选条件的扫描进入队列，尽可能按顺序处理 | 小车到了出口，建图节点还在处理拐角处积压的扫描 |
| 异步（Async） | 计算跟不上时可能丢掉部分扫描，减少积压 | 出口附近的地图可能更早更新，拐角参与建图的扫描帧可能更少 |
用同一个自建迷宫比较时，保持雷达配置和行驶路线尽量一致，分开跑两次，记录地图更新延迟和墙体的完整程度。

#### 一、直接启动官方 launch

保持 Gazebo 和小车运行，结束原来的 Cartographer 或其他建图进程。选择一条命令执行。若软件包缺失，可安装 ` ros-humble-slam-toolbox `。

```bash
source /opt/ros/humble/setup.bash
ros2 launch slam_toolbox online_async_launch.py use_sim_time:=true
# 同步模式改为：
# ros2 launch slam_toolbox online_sync_launch.py use_sim_time:=true
```

已有定制参数时，通过 ` slam_params_file:=/绝对路径/参数.yaml ` 传给官方 launch。可以用 ` ros2 launch slam_toolbox online_async_launch.py --show-args ` 查看当前安装版本支持的参数。

#### 同步建图的参数文件

在 Ubuntu 22.04 + ROS 2 Humble 的 apt 安装中，官方模板位于 ` /opt/ros/humble/share/slam_toolbox/config/ `。截图里从上往下数第五项 ` mapper_params_online_sync.yaml ` 就是同步建图模板。` online_sync_launch.py ` 默认加载它并启动 ` sync_slam_toolbox_node `。YAML 里的 ` mode: mapping ` 表示建图任务。

![Humble 安装目录中的 SLAM Toolbox 配置。同步建图选择 mapper\_params\_online\_sync.yaml。](./images/41fe4d9d-57e6-818e-8946-d60491de6846.png)

| 安装目录中的文件 | 用途 |
| --- | --- |
| ` mapper_params_online_sync.yaml ` | 在线同步建图，由 ` online_sync_launch.py ` 默认加载。 |
| ` mapper_params_online_async.yaml ` | 在线异步建图，由 ` online_async_launch.py ` 默认加载。 |
| ` mapper_params_offline.yaml ` | 离线数据建图的模板，可配合录制的扫描、TF 等数据回放。 |
| ` mapper_params_localization.yaml ` | SLAM Toolbox 的定位模板，用 ` localization_launch.py ` 加载已有的序列化位姿图。 |
| ` mapper_params_lifelong.yaml ` | 长期建图的模板，可用来持续更新已有的位姿图。 |
| ` slam_toolbox_default.rviz ` | RViz 的显示配置。 |
[Humble 官方 config 目录](https://github.com/SteveMacenski/slam_toolbox/tree/humble/config) · [Humble 官方同步 launch](https://github.com/SteveMacenski/slam_toolbox/blob/humble/launch/online_sync_launch.py)

##### 复制官方模板到工作空间

在文件管理器中，也可以从截图所示目录复制同步模板到 ` ~/ros2_ws/config/ `，再将副本命名为 ` slam_toolbox_sync.yaml `。命令行中的 ` ros2 pkg prefix --share ` 会定位当前环境实际选中的包，` cp -n ` 会保留已经存在的副本。

```bash
source /opt/ros/humble/setup.bash
# 若需要工作空间里的源码包，再 source ~/ros2_ws/install/setup.bash
mkdir -p "$HOME/ros2_ws/config"
SLAM_SHARE="$(ros2 pkg prefix --share slam_toolbox)"
cp -n "$SLAM_SHARE/config/mapper_params_online_sync.yaml" \
  "$HOME/ros2_ws/config/slam_toolbox_sync.yaml"
```

保留副本里的 ` slam_toolbox: ` 和 ` ros__parameters: ` 层级。第一次先用官方默认值跑通，重点对照以下内容。

| 参数 | Humble 官方值 | 验证或调整方法 |
| --- | --- | --- |
| ` scan_topic `、` odom_frame `、` base_frame `、` map_frame ` | ` /scan `、` odom `、` base_footprint `、` map ` | Burger 仿真可先沿用。自建车按实际扫描话题和 TF 命名填写。 |
| ` resolution ` | 0.05 m/格 | 先按 5 cm 栅格建图。 |
| ` minimum_time_interval ` | 0.5 s | 控制同步模式扫描入队的最小时间间隔。 |
| ` minimum_travel_distance ` | 0.5 m | 影响建图选帧。窄迷宫里若低速走时地图扩展慢，可单独试 0.2 m，比较建图结果和负载。 |
| ` map_update_interval ` | 5.0 s | 控制占据栅格地图的更新周期。可单独试 2.0 s，让 RViz 更快看到已生成的地图变化。 |
Humble 同步节点在扫描入队前也检查平移量。原地转向时，平移量不足可能使新扫描无法入队。排查时先遥控小车缓慢前进一段，再观察地图是否扩展。[同步参数源码](https://github.com/SteveMacenski/slam_toolbox/blob/humble/config/mapper_params_online_sync.yaml) · [Humble 扫描筛选源码](https://github.com/SteveMacenski/slam_toolbox/blob/humble/src/slam_toolbox_common.cpp#L514)

##### 加载副本并确认生效

保持 Gazebo 和机器人运行。先停止已有的 Cartographer 或其他建图实例，避免多个节点发布 ` map → odom `。用以下命令让 SLAM Toolbox 使用仿真时钟和你的参数文件。

```bash
ros2 launch slam_toolbox online_sync_launch.py \
  use_sim_time:=true \
  slam_params_file:="$HOME/ros2_ws/config/slam_toolbox_sync.yaml"
```

在另一个已加载 ROS 环境的终端读取一个改过的参数，确认返回值与副本一致。若 RViz 没有地图，再检查仿真时钟、扫描消息以及 TF。以下命令以 Burger 的 ` base_scan ` 为例，自建车使用扫描消息中的实际 ` header.frame_id `。

```bash
ros2 param get /slam_toolbox minimum_travel_distance
ros2 topic echo /clock --once
ros2 topic echo /scan --once --field header
ros2 run tf2_ros tf2_echo odom base_footprint
ros2 run tf2_ros tf2_echo base_footprint base_scan
```

##### 导出一次实际运行的配置

复制模板会保留官方文件的注释。` ros2 param dump ` 从正在运行的 ` /slam_toolbox ` 读取当前生效的参数，包括 launch 传入的 ` use_sim_time `，适合给实验留档。Humble 的 ` --output-dir ` 已弃用，使用 shell 重定向并选用新的文件名。

```bash
ros2 param dump /slam_toolbox > "$HOME/ros2_ws/config/slam_toolbox_runtime.yaml"
```

[ROS 2 Humble 参数教程](https://docs.ros.org/en/humble/Tutorials/Beginner-CLI-Tools/Understanding-ROS2-Parameters/Understanding-ROS2-Parameters.html#ros2-param-dump) · [Humble 的参数导出实现](https://github.com/ros2/ros2cli/blob/humble/ros2param/ros2param/verb/dump.py)

#### 二、在自己的 launch 中引用官方 launch

保存为 ` ~/maze_slam.launch.py `。用 ` slam_mode:=async ` 或 ` slam_mode:=sync ` 选择模式，默认异步。官方子 launch 会加载各自的默认参数，并处理该版本要求的启动步骤。

```python
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution
from launch_ros.substitutions import FindPackageShare


def generate_launch_description():
    slam_mode = LaunchConfiguration("slam_mode")
    launch_file = PathJoinSubstitution([
        FindPackageShare("slam_toolbox"),
        "launch",
        ["online_", slam_mode, "_launch.py"],
    ])

    return LaunchDescription([
        DeclareLaunchArgument(
            "slam_mode", default_value="async", choices=["async", "sync"]
        ),
        IncludeLaunchDescription(
            PythonLaunchDescriptionSource(launch_file),
            launch_arguments={"use_sim_time": "true"}.items(),
        ),
    ])
```

```bash
ros2 launch ~/maze_slam.launch.py slam_mode:=async
# ros2 launch ~/maze_slam.launch.py slam_mode:=sync
```

#### 三、直接启动建图节点

可以用 ` launch_ros.actions.Node ` 启动已安装的 SLAM Toolbox 可执行文件。下面保存为 ` ~/maze_slam_node.launch.py `，适用于官方 launch 使用普通 ` Node ` 的 Humble 安装。若当前安装的官方 launch 使用 ` LifecycleNode `，采用上一节的引用方式即可随官方配置完成生命周期激活。

```python
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare


def generate_launch_description():
    slam_mode = LaunchConfiguration("slam_mode")
    params_file = PathJoinSubstitution([
        FindPackageShare("slam_toolbox"),
        "config",
        ["mapper_params_online_", slam_mode, ".yaml"],
    ])

    return LaunchDescription([
        DeclareLaunchArgument(
            "slam_mode", default_value="async", choices=["async", "sync"]
        ),
        Node(
            package="slam_toolbox",
            executable=[slam_mode, "_slam_toolbox_node"],
            name="slam_toolbox",
            parameters=[params_file, {"use_sim_time": True}],
            output="screen",
        ),
    ])
```

```bash
ros2 launch ~/maze_slam_node.launch.py slam_mode:=async
# ros2 launch ~/maze_slam_node.launch.py slam_mode:=sync
```

#### 四、验证地图和通信

在 RViz 将 Fixed Frame 设为 ` map `，添加 Map（` /map `）和 LaserScan（` /scan `）。SLAM 的 ` base_frame ` 要与小车实际的底盘坐标系一致。下面以 ` base_footprint ` 为例。

```bash
ros2 node info /slam_toolbox
ros2 topic info /scan -v
ros2 topic hz /clock
ros2 run tf2_ros tf2_echo odom base_footprint
ros2 topic info /map -v
```

若有雷达扫描而地图没有更新，先确认建图节点订阅了正确的话题、仿真时间在推进，以及 ` odom → base_footprint → 雷达坐标系 ` 能在扫描时刻查询。节点和接口的关系见 [01｜ROS 2 基础与常用命令](./01-ros2.md)。

[SLAM Toolbox 上游文档](https://github.com/SteveMacenski/slam_toolbox#readme) · [Nav2 Humble 的 SLAM launch 源码](https://api.nav2.org/nav2-humble/html/slam__launch_8py_source.html)

### 3.5｜实战：TurtleBot3 Burger 在自建迷宫中同步建图

本实验使用 Ubuntu 22.04、ROS 2 Humble 和 Gazebo Classic 11。用自己的 ` maze_burger_bringup ` 包加载 ` ~/ros2_ws/map/maze.word `，在迷宫里放入 TurtleBot3 Burger。键盘遥控小车沿通道采集扫描，SLAM Toolbox 生成占据栅格，最后将地图保存给 Nav2 使用。

本节演示官方同步 launch。项目异步 launch、Cartographer 实测命令和保存结果见 3.6。

| 文件或接口 | 作用 |
| --- | --- |
| ` map/maze.word ` | Gazebo 场景，描述迷宫墙、地面和碰撞体。 |
| 官方 ` model.sdf ` | Gazebo 的 Burger 模型，包含轮关节、雷达和差速驱动插件。插件接收 ` /cmd_vel `，发布 ` /odom ` 和 ` odom → base_footprint `。 |
| 官方 ` turtlebot3_burger.urdf ` | 描述连杆和关节关系。` robot_state_publisher ` 用它发布 ` base_footprint → base_link → base_scan ` 等 TF。 |
| ` slam_toolbox_sync.yaml ` | 同步 SLAM 的参数。SLAM Toolbox 结合 ` /scan ` 和 TF，生成 ` /map `，并发布 ` map → odom `。 |
| ` maze_burger.yaml ` 和 ` maze_burger.pgm ` | 保存的地图。YAML 记录图像文件名、分辨率和原点，PGM 存储占据栅格。 |
[ROBOTIS Humble 仿真模型](https://github.com/ROBOTIS-GIT/turtlebot3_simulations/blob/humble/turtlebot3_gazebo/models/turtlebot3_burger/model.sdf) · [Humble 的 Robot State Publisher 教程](https://docs.ros.org/en/humble/Tutorials/Intermediate/URDF/Using-URDF-with-Robot-State-Publisher-py.html)

#### 一、创建包并安装 launch 文件

在 Ubuntu 终端确认场景文件存在。第一次创建包时，在 ` src/ ` 执行创建命令。已经有同名包时，直接编辑已有包。

```bash
source /opt/ros/humble/setup.bash
ls -l "$HOME/ros2_ws/map/maze.word"
cd ~/ros2_ws/src
ros2 pkg create --build-type ament_cmake --license Apache-2.0 maze_burger_bringup
mkdir -p maze_burger_bringup/launch
```

本实验用到 ` turtlebot3_gazebo `、` turtlebot3_teleop `、` slam_toolbox `、` rviz2 ` 和 ` nav2_map_server `。若缺包，安装对应的 Humble 软件包。

```bash
sudo apt install ros-humble-gazebo-ros-pkgs ros-humble-turtlebot3-gazebo ros-humble-turtlebot3-teleop \
  ros-humble-slam-toolbox ros-humble-rviz2 ros-humble-nav2-map-server
```

在 ` src/maze_burger_bringup/package.xml ` 的 ` &lt;export&gt; ` 前声明启动代码用到的运行依赖。

```xml
<exec_depend>ament_index_python</exec_depend>
<exec_depend>launch</exec_depend>
<exec_depend>launch_ros</exec_depend>
<exec_depend>gazebo_ros</exec_depend>
<exec_depend>turtlebot3_gazebo</exec_depend>
<exec_depend>robot_state_publisher</exec_depend>
```

在 ` src/maze_burger_bringup/CMakeLists.txt ` 中，把 ` install() ` 放在 ` if(BUILD_TESTING) ` 块之外，并放在已有的 ` ament_package() ` 之前。

```javascript
install(DIRECTORY launch DESTINATION share/${PROJECT_NAME})

ament_package()
```

` install() ` 将源码中的 ` launch/ ` 安装到包的 ` share/maze_burger_bringup/launch/ `。` ament_package() ` 注册包与安装元数据。完成构建并加载工作空间环境后，就能通过包名查找启动文件。[Humble ament\_cmake 文档](https://docs.ros.org/en/humble/How-To-Guides/Ament-CMake-Documentation.html)

#### 二、编写并理解 ` sim.launch.py `

把下面的完整代码保存到 ` ~/ros2_ws/src/maze_burger_bringup/launch/sim.launch.py `。

```python
from pathlib import Path

from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.actions import (
    AppendEnvironmentVariable,
    DeclareLaunchArgument,
    IncludeLaunchDescription,
)
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node
from launch_ros.parameter_descriptions import ParameterValue


def generate_launch_description():
    gazebo_share = Path(get_package_share_directory("gazebo_ros"))
    turtlebot_share = Path(get_package_share_directory("turtlebot3_gazebo"))
    models = turtlebot_share / "models"

    world = Path.home() / "ros2_ws" / "map" / "maze.word"
    burger_sdf = models / "turtlebot3_burger" / "model.sdf"
    burger_urdf = turtlebot_share / "urdf" / "turtlebot3_burger.urdf"

    return LaunchDescription([
        DeclareLaunchArgument("world", default_value=str(world)),
        DeclareLaunchArgument("model_sdf", default_value=str(burger_sdf)),
        DeclareLaunchArgument("gui", default_value="true"),
        DeclareLaunchArgument("x_pose", default_value="0.0"),
        DeclareLaunchArgument("y_pose", default_value="0.0"),

        AppendEnvironmentVariable("GAZEBO_MODEL_PATH", str(models), prepend=True),
        IncludeLaunchDescription(
            PythonLaunchDescriptionSource(
                str(gazebo_share / "launch" / "gazebo.launch.py")
            ),
            launch_arguments={
                "world": LaunchConfiguration("world"),
                "gui": LaunchConfiguration("gui"),
            }.items(),
        ),

        Node(
            package="robot_state_publisher",
            executable="robot_state_publisher",
            parameters=[{
                "use_sim_time": True,
                "robot_description": ParameterValue(
                    burger_urdf.read_text(encoding="utf-8"), value_type=str
                ),
            }],
            output="screen",
        ),

        Node(
            package="gazebo_ros",
            executable="spawn_entity.py",
            arguments=[
                "-entity", "burger",
                "-file", LaunchConfiguration("model_sdf"),
                "-x", LaunchConfiguration("x_pose"),
                "-y", LaunchConfiguration("y_pose"),
                "-z", "0.01",
                "-timeout", "60",
            ],
            output="screen",
        ),
    ])
```

| 代码段 | 怎么理解 |
| --- | --- |
| ` get_package_share_directory() ` | 从当前 ROS 2 环境按包名定位官方 SDF、URDF 和 Gazebo 启动文件。 |
| ` DeclareLaunchArgument() ` 与 ` LaunchConfiguration() ` | 前者声明参数及默认值，后者在 launch 执行时按同名键读取。` model_sdf ` 也能通过命令行指向自己的 SDF 副本。 |
| ` AppendEnvironmentVariable() ` | 把 TurtleBot3 的模型目录放进 Gazebo 的搜索路径，供 Gazebo 查找 ` model:// ` 引用的资源。 |
| ` IncludeLaunchDescription() ` | 调用 ` gazebo_ros ` 启动迷宫。` gui:=false ` 让 Gazebo 只运行后端，可配合 RViz 查看地图。 |
| ` robot_state_publisher ` | 将 URDF 文本作为字符串传给 ` robot_description `，跟随仿真时间发布机器人连杆之间的 TF。 |
| ` spawn_entity.py ` | 从 ` model_sdf ` 读取模型，等待 Gazebo 的 ` /spawn_entity ` 服务，然后按指定坐标将 ` burger ` 放入迷宫。默认 ` x=0 `、` y=0 `、` z=0.01 `，单位为米。 |
[Humble 启动参数教程](https://docs.ros.org/en/humble/Tutorials/Intermediate/Launch/Using-Substitutions.html) · [Gazebo Classic 的 ROS 启动文件](https://github.com/ros-simulation/gazebo_ros_pkgs/blob/ros2/gazebo_ros/launch/gazebo.launch.py) · [ROBOTIS 模型生成 launch](https://github.com/ROBOTIS-GIT/turtlebot3_simulations/blob/humble/turtlebot3_gazebo/launch/spawn_turtlebot3.launch.py)

#### 三、编译、启动和验证底盘

在工作空间根目录执行并保持启动终端运行。

```bash
source /opt/ros/humble/setup.bash
cd ~/ros2_ws
colcon build --symlink-install --packages-select maze_burger_bringup &&
source install/setup.bash &&
ros2 launch maze_burger_bringup sim.launch.py
```

默认从世界坐标 ` (0, 0) ` 开始。如果要换一处空地，在命令后附加 ` x_pose:=... ` 和 ` y_pose:=... `，填写实际坐标。以下每个新终端都先加载 ` /opt/ros/humble/setup.bash ` 和 ` ~/ros2_ws/install/setup.bash `。

另开终端启动键盘遥控。

```bash
export TURTLEBOT3_MODEL=burger
ros2 run turtlebot3_teleop teleop_keyboard
```

` w ` 和 ` x ` 分别增大和减小线速度。` a ` 和 ` d ` 分别增大和减小角速度。` s ` 或空格清零两种速度。把焦点留在遥控终端，低速验证直行与转向。另开终端检查激光消息和 TF，TF 持续输出后用 Ctrl+C 结束该检查。

```bash
ros2 topic echo /scan --once --field header
ros2 run tf2_ros tf2_echo odom base_scan
```

Burger 的扫描帧为 ` base_scan `。要观察底盘驱动，可以用 ` ros2 topic echo /joint_states `，按 ` name ` 对照两轮的 ` velocity `。[ROBOTIS 仿真遥控教程](https://emanual.robotis.com/docs/en/platform/turtlebot3/slam_simulation/)

#### 四、同步建图并在 RViz 检查

保持 Gazebo 和 Burger 运行。先结束其他发布 ` map → odom ` 的建图或定位节点。把官方同步模板复制到工作空间，已有副本会保留。

```bash
mkdir -p "$HOME/ros2_ws/config"
SLAM_SHARE="$(ros2 pkg prefix --share slam_toolbox)"
cp -n "$SLAM_SHARE/config/mapper_params_online_sync.yaml" \
  "$HOME/ros2_ws/config/slam_toolbox_sync.yaml"

ros2 launch slam_toolbox online_sync_launch.py \
  use_sim_time:=true \
  slam_params_file:="$HOME/ros2_ws/config/slam_toolbox_sync.yaml"
```

` online_sync_launch.py ` 选择同步建图节点，` slam_params_file ` 加载参数副本，` use_sim_time:=true ` 让节点跟随 Gazebo 的 ` /clock `。首次可沿用 ` /scan `、` odom `、` base_footprint ` 和 ` map `，参数解释见本页 3.4。

另开终端启动 RViz。

```bash
rviz2 -d "$(ros2 pkg prefix --share slam_toolbox)/config/slam_toolbox_default.rviz" \
  --ros-args -p use_sim_time:=true
```

在 RViz 确认 **Fixed Frame** 为 ` map `，**Map** 显示订阅 ` /map `。低速经过直道和拐角，让雷达从不同位置观察墙体。转弯后继续缓慢前进一段，观察地图扩展。最后可回到起点附近，让 SLAM 有机会识别走过的区域。[SLAM Toolbox Humble 同步启动](https://github.com/SteveMacenski/slam_toolbox/blob/humble/launch/online_sync_launch.py) · [同步参数模板](https://github.com/SteveMacenski/slam_toolbox/blob/humble/config/mapper_params_online_sync.yaml)

#### 五、保存地图并验收

地图覆盖计划区域后，在遥控终端按 ` s ` 停车。保持 SLAM Toolbox 和 Gazebo 运行，在新终端保存地图。已有同名地图时改用新名字。

```bash
ros2 run nav2_map_server map_saver_cli -f "$HOME/ros2_ws/map/maze_burger"
ls -l "$HOME/ros2_ws/map/maze_burger.yaml" "$HOME/ros2_ws/map/maze_burger.pgm"
```

验收顺序是 Gazebo 显示迷宫和 Burger、键盘能控制小车、` /map ` 随探索扩展、目录里生成 YAML 和 PGM。两个输出放在同一目录，后续 Nav2 使用 ` maze_burger.yaml ` 作为地图入口。[Nav2 Humble Map Server 文档](https://api.nav2.org/nav2-humble/html/md_nav2_map_server_README.html)

### 3.6｜实测：TurtleBot3 Burger 自建迷宫建图与地图保存

2026-11-25 **已完成仿真建图与地图保存。** 在 Ubuntu 22.04、ROS 2 Humble 和 Gazebo Classic 11 中，用官方 TurtleBot3 Burger 在自建 ` map/maze.word ` 中分别运行 Cartographer 和 SLAM Toolbox（异步）。两次实测均保存了占据栅格地图，后续可用对应的 YAML 进行 Nav2 定位和单点导航。3.5 的 ` sim.launch.py ` 适用于这两种建图方式。

#### 一、终端 1 启动 Gazebo

每个新终端先加载 Humble 与工作空间环境。

```bash
cd "$HOME/ros2_ws"
source /opt/ros/humble/setup.bash
source install/setup.bash
```

```bash
ros2 launch maze_burger_bringup sim.launch.py
```

若同一迷宫仿真已经运行，可直接复用。首次启动时，看到 ` Successfully spawned entity [burger] ` 后再运行建图。` sim.launch.py ` 默认加载 ` ~/ros2_ws/map/maze.word `，用官方 SDF 在默认世界坐标 ` (0, 0) ` 生成 Burger，并用官方 URDF 发布机器人连杆之间的 TF。可用 ` world:="$PWD/map/maze.word" ` 显式指定场景路径。

#### 二、终端 2 选择一种建图方式

切换时先停止上一轮的 SLAM 或 Nav2，让本轮建图节点负责 ` /map ` 和 ` map → odom `。两种启动方式都默认打开 RViz，输出栅格分辨率均为 **0.05 m/格**。

##### Cartographer

```bash
export TURTLEBOT3_MODEL=burger
ros2 launch turtlebot3_cartographer cartographer.launch.py \
  use_sim_time:=True resolution:=0.05
```

Cartographer 把新的激光扫描匹配到局部子图。回访旧区域时，它在扫描与旧子图之间寻找回环约束，通过全局优化调整位姿和子图的相对位置。这里的 ` resolution:=0.05 ` 设置发布的占据栅格分辨率。[Cartographer 算法说明](https://google-cartographer-ros.readthedocs.io/en/latest/algo_walkthrough.html) · [ROBOTIS Humble 启动文件](https://github.com/ROBOTIS-GIT/turtlebot3/blob/humble/turtlebot3_cartographer/launch/cartographer.launch.py)

##### SLAM Toolbox（异步）

```bash
ros2 launch maze_burger_bringup slam_toolbox.launch.py
```

SLAM Toolbox 用 Karto 匹配二维激光扫描，将扫描对应的机器人位姿和匹配约束组成位姿图。检测到回环后，优化器校正位姿，再用校正后的位置和扫描生成占据栅格。[Humble 的 SLAM Toolbox 包说明](https://index.ros.org/p/slam_toolbox/#humble)

项目入口位于 ` src/maze_burger_bringup/launch/slam_toolbox.launch.py `，配置按以下顺序生效。

| 启动项 | 实测配置与作用 |
| --- | --- |
| ` async_slam_toolbox_node ` | 官方异步建图节点。 |
| ` mapper_params_online_async.yaml ` | 先读取官方 YAML，沿用其中的扫描匹配、回环及 ` resolution: 0.05 `。 |
| ` use_sim_time: true ` | 建图节点和 RViz 使用 Gazebo 的 ` /clock `。 |
| ` min_laser_range: 0.12 ` | 本项目覆盖值，单位为米，对应 Burger 仿真雷达的最小量程。 |
| ` max_laser_range: 3.5 ` | 本项目覆盖值，单位为米，对应 Burger 仿真雷达的最大量程。 |
Humble 的官方异步 YAML 给出 ` 0.0 ` 和 ` 20.0 ` m。若下限低于 ` LaserScan.range_min ` 或上限高于 ` LaserScan.range_max `，SLAM Toolbox 会给出提示，并将各自超出的边界调整到传感器量程。[官方异步 YAML](https://github.com/SteveMacenski/slam_toolbox/blob/humble/config/mapper_params_online_async.yaml) · [Burger 仿真雷达 SDF](https://github.com/ROBOTIS-GIT/turtlebot3_simulations/blob/humble/turtlebot3_gazebo/models/turtlebot3_burger/model.sdf) · [Humble 量程处理源码](https://github.com/SteveMacenski/slam_toolbox/blob/humble/src/laser_utils.cpp)

#### 三、终端 3 键盘遥控

```bash
export TURTLEBOT3_MODEL=burger
ros2 run turtlebot3_teleop teleop_keyboard
```

在 RViz 将 **Fixed Frame** 设为 ` map `，确认 ` /map ` 和 ` /scan ` 显示正常后再开车。` w ` / ` x ` 增减线速度，` a ` / ` d ` 增减角速度，空格或 ` s ` 停车。沿通道低速通过拐角和岔路，从不同位置扫描墙体，最后可回到已探索区域观察墙线是否对齐。

#### 四、终端 4 保存地图

覆盖所需区域后停车，等地图更新稳定。保持 Gazebo 和本轮建图节点运行，再按时间戳保存，便于保留多次实验结果。

```bash
map_prefix="$HOME/ros2_ws/map/maze_$(date +%Y%m%d_%H%M%S)"
ros2 run nav2_map_server map_saver_cli -f "$map_prefix"
ls -l "${map_prefix}.yaml" "${map_prefix}.pgm"
```

看到 ` Map saved successfully `，再确认同名前缀的 YAML 和 PGM 都已生成。YAML 记录图像路径、分辨率和原点，PGM 保存占据栅格，两者放在同一目录。交给 Nav2 时记下 YAML 的路径，停止遥控和 SLAM，保持 Gazebo 运行。[Nav2 Humble Map Server 文档](https://api.nav2.org/nav2-humble/html/md_nav2_map_server_README.html)

#### 五、实测结果

**Cartographer** 已保存 ` maze_slam.yaml ` 和 ` maze_slam.pgm `，图中可见已扫描的通道、部分墙线和周围灰色区域。

![Cartographer 在自建迷宫中保存的占据栅格地图。](./images/423e4d9d-57e6-814f-865f-e81420bf5a0a.webp)

**SLAM Toolbox（异步）** 已保存另一份 PGM，图中可见迷宫外围与内部隔墙的轮廓。

![SLAM Toolbox 异步模式在同一迷宫中保存的占据栅格地图。](./images/423e4d9d-57e6-8165-83ba-cca78a3a9ef0.webp)

#### 启动与建图检查

- ` Address already in use ` 表示 Gazebo 端口已被占用。在 Ubuntu 终端用 ` ss -ltnp 'sport = :11345' ` 确认占用进程，关闭旧仿真，再按第 1 步启动。

- ` Missing model.config ` 指向 ` turtlebot3_autorace_2020 ` 时，Gazebo 的模型列表在扫描赛道素材目录，可以继续检查 Burger 是否成功生成。

- ` gzclient ` 闪退时，若 ` gzserver ` 仍运行且 Burger 已生成，可以继续用 RViz2 建图。重新启动时也可附加 ` gui:=false `。

- Gazebo、SLAM、遥控与检查终端要位于同一个 ROS 2 通信域。单套仿真可统一使用默认域。若 RViz2 没有地图，先确认仿真未暂停，再检查 ` ros2 topic echo /scan --once --field header ` 和 ` ros2 topic echo /map --once --field info `。

本次启动日志确认加载了 ` ~/ros2_ws/map/maze.word `，成功生成 Burger，差速插件订阅 ` /cmd_vel ` 并发布 ` /odom `。现已使用保存的地图完成初始定位和单点自主导航，成功命令与到达目标截图见 3.7。

[ROBOTIS 仿真建图手册](https://emanual.robotis.com/docs/en/platform/turtlebot3/slam_simulation/) · [Humble 官方仿真启动文件](https://github.com/ROBOTIS-GIT/turtlebot3_simulations/blob/humble/turtlebot3_gazebo/launch/turtlebot3_world.launch.py)

### 3.7｜实测：自建迷宫中使用已保存地图自主导航

2026-11-25 **已实现 TurtleBot3 Burger 在自建迷宫中的单点自主导航，并完成到达目标验证。** 环境为 Ubuntu 22.04、ROS 2 Humble、Gazebo Classic 11；使用 SLAM Toolbox 保存的 ` ~/ros2_ws/map/maze_slam_slam_toolbox.yaml `。本节按本次成功运行的命令整理。

#### 一、准备环境与切换到导航

每个新终端先执行：

```bash
cd "$HOME/ros2_ws"
source /opt/ros/humble/setup.bash
source install/setup.bash
```

如果刚结束建图，先保存地图，在键盘遥控终端按 s 停车，再用 Ctrl+C 退出遥控和 SLAM Toolbox（或 Cartographer）。保留正在运行的迷宫仿真。导航期间由地图服务器提供 /map，由 AMCL 发布 map → odom。

#### 二、终端 1｜启动 Gazebo

```bash
ros2 launch maze_burger_bringup sim.launch.py
```

该命令加载自建迷宫和官方 Burger 模型，并启动机器人 TF 发布。等待迷宫和机器人加载完成，保持这个终端运行；如果同一仿真已经在运行，直接复用。

#### 三、终端 2｜启动 Nav2

```bash
ros2 launch nav2_bringup bringup_launch.py \
  map:="$HOME/ros2_ws/map/maze_slam_slam_toolbox.yaml" \
  use_sim_time:=True slam:=False
```

| 参数或命令 | 作用 |
| --- | --- |
| ` nav2_bringup bringup_launch.py ` | 启动定位与导航系统，包括地图服务器、AMCL 和导航相关节点。 |
| ` map:=... ` | 指向已保存的地图 YAML；地图图像由 YAML 中的 image 字段指定。保留配套图像文件及其有效路径。 |
| ` slam:=False ` | 选择已有地图定位模式。此时不再运行建图 launch。 |
| ` use_sim_time:=True ` | 使用 Gazebo 的 /clock；从建图切换到导航后仍保持 True。 |
本次命令使用当前安装的 Nav2 默认参数文件，未通过 params\_file 指定自定义文件。已验证本次迷宫单点导航能够运行；后续研究底盘与导航性能时，可另存参数副本调整机器人尺寸、速度和代价地图。

#### 四、终端 3｜启动导航 RViz

```bash
rviz2 -d /opt/ros/humble/share/nav2_bringup/rviz/nav2_default_view.rviz \
  --ros-args -p use_sim_time:=true
```

` -d ` 加载 Nav2 的 RViz 显示配置，包含地图、激光、AMCL 粒子、规划与控制显示及 Navigation 2 面板。` --ros-args -p use_sim_time:=true ` 让 RViz 同样使用仿真时间。这组启动方式需要单独运行 RViz。

#### 五、设置初始位姿并发送目标

1. 确认 RViz 的 Fixed Frame 为 map，地图正常显示。

1. 点击 **2D Pose Estimate**，在地图上机器人实际所在位置按住并拖动，箭头方向与 Gazebo 中机器人的朝向一致。

1. 观察激光与地图墙面是否对齐，确认定位正常。

1. 点击 **Nav2 Goal**，在可通行区域选目标位置并拖动设置目标朝向。

1. 观察路径、代价地图和机器人运动。到达后，Navigation 2 面板显示 **Feedback: reached**。

定位时 AMCL 结合已有地图、激光与里程计估计机器人位姿；Nav2 根据目标规划路径并产生速度命令，通过 /cmd\_vel 交给仿真差速底盘执行。Gazebo 持续提供传感器和里程计反馈。

#### 六、实测截图与验收

![导航执行中的一次记录：Navigation、Localization 和 Feedback 均为 active；剩余距离为 6.96 m，图中可见路径和障碍物周围的代价区域。](./images/423e4d9d-57e6-81bd-aa4a-c0248751cb9c.webp)

![到达目标的记录：Navigation 与 Localization 为 active，Feedback 为 reached，Distance remaining 为 0.00 m，Recoveries 为 0。该截图验证了一次单点导航成功到达。](./images/423e4d9d-57e6-81f9-b571-da3ef0376a5c.webp)

来源：本次实测命令与两张用户提供的原始截图；[Nav2 Humble bringup 启动源码](https://github.com/ros-navigation/navigation2/blob/humble/nav2_bringup/launch/bringup_launch.py)；[Nav2 导航入门](https://docs.nav2.org/getting_started/index.html)。

### 3.8｜实战进度：标记航点导航、路线文件巡航与 TF 验证

2026-12-01 更新依据：用户确认的启动命令与巡航完成情况，以及 11 月 25–26 日的运行截图。

| 环节 | 当前状态 |
| --- | --- |
| Gazebo 自建迷宫与 Burger | 已完成；首先运行 [sim.launch.py](http://sim.launch.py/) |
| SLAM 建图与地图保存 | 已完成；本轮明确选用 SLAM Toolbox 保存的地图 |
| 已有地图定位与单点导航 | 已完成 |
| RViz 标记三点、多轮巡航 | 已完成（用户确认） |
| TF 位姿查询 | 已开展；截图包含平移、四元数、RPY 与变换矩阵 |
| 路线文件巡航 | 已启动 maze\_patrol；日志依次推进到 waypoint 1/3、2/3、3/3 |
| 每点最终结果、整轮结果与统计 | 待补；进度日志不等于最终成功结果 |
#### 当前实际运行顺序

每个新终端先加载环境：

```bash
source /opt/ros/humble/setup.bash
source ~/ros2_ws/install/setup.bash
```

终端 1：先启动 Gazebo 迷宫与机器人。

```bash
ros2 launch maze_burger_bringup sim.launch.py
```

终端 2：加载已保存地图，启动定位与导航。

```bash
ros2 launch nav2_bringup bringup_launch.py \
  map:="$HOME/ros2_ws/map/maze_slam_slam_toolbox.yaml" \
  use_sim_time:=True slam:=False
```

终端 3：打开导航 RViz。

```bash
rviz2 -d /opt/ros/humble/share/nav2_bringup/rviz/nav2_default_view.rviz \
  --ros-args -p use_sim_time:=true
```

地图来源是此前的 SLAM Toolbox 建图结果。本轮使用已有地图进行定位和导航；slam:=False 不启动 bringup 的建图流程，use\_sim\_time:=True 使用 Gazebo 时钟。此命令没有显式传入 params\_file，使用当前安装包的默认参数文件。

在 RViz 中设置与实际位置一致的初始位姿，检查激光与地图对齐，再选择一种任务入口：RViz 标记航点，或运行已有巡航程序；避免同时发送两套巡航任务。

终端 4：截图中已使用的路线文件巡航命令。

```bash
cd ~/ros2_ws
ros2 run maze_burger_bringup maze_patrol --route map/maze_patrol.yaml
```

截图显示第 1 轮的三个航点执行进度；最终到达结果、循环参数和具体调用接口需结合程序与完整日志核对。查询 /waypoint\_follower 时的 Node not found，与 maze\_patrol 的进度日志应分别判断，不能直接认定巡航失败。

巡航实拍 A、C 和结果记录见本章 3.9 节；TF 实拍 B 与解释见 [02｜移动机器人学基础：坐标变换、底盘模型与导航闭环](./02-robotics.md)。下一步沿用当前地图和机器人，检查航点读取、目标发送、到达判断与失败处理，再进入 [04｜Nav2 进阶、自定义规划与 VLN](./04-nav2.md) 的参数与对照实验。

来源：用户于 2026-12-01 确认；[Nav2 Humble bringup 启动源码](https://api.nav2.org/nav2-humble/html/bringup__launch_8py_source.html)。

### 3.9｜巡航实拍、路线验证与推进记录

“随机点”指手工随意选择，不能直接当作带随机种子的实验采样。RViz 中的 Waypoint Following 与 Navigate Through Poses 是不同任务入口；先记下实际使用的模式，再对应检查 Action。不要根据“走了三个点”推断具体接口。

![实拍 A｜11 月 25 日，Gazebo 迷宫与 RViz 导航地图。左侧蓝色扇面显示激光扫描范围，右侧可见路径和位姿箭头。可用走廊拐角对照两个视图中的位置。](./images/429e4d9d-57e6-81f3-ae6e-d8ab9d006550.png)

#### 核对已有路线文件，补齐巡航结果

核对已有 map/maze\_patrol.yaml 中的三个航点，记录各自 map 下的 x、y、yaw，以及起始位姿与执行顺序。设置初始位姿只是在告诉定位器“车可能在哪里”，不会把 Gazebo 中的机器人瞬移过去。

![实拍 C｜11 月 26 日，maze\_patrol 在第 1 轮依次打印 waypoint 1/3、2/3 和 3/3。](./images/429e4d9d-57e6-8193-8607-d5fd13ce5ad4.png)

截图中的运行命令（工作目录 ` ~/ros2_ws `）：

```bash
ros2 run maze_burger_bringup maze_patrol --route map/maze_patrol.yaml
```

终端上方的 ` Node not found ` 来自对 ` /waypoint_follower ` 的生命周期查询。下方三条进度日志来自 ` maze_patrol `。要在实验表中填写“整轮成功”，还需核对各航点的最终结果及预先约定的成功条件。

在现有巡航程序上补齐结果记录后，固定相同地图、起点、航点、模式和参数，重复 10 轮；自动统计尚未实现时可先手工记表。10 轮只是初步检查量，不能单独证明长期可靠性。

| run\_id | 起始位姿／航点版本 | 模式 | 完成航点数 | 整轮结果 | 耗时 | 碰撞／失败现象 |
| --- | --- | --- | --- | --- | --- | --- |
| 待填写 | 待填写 | 待填写 | 待填写 | 待填写 | 待填写 | 待填写 |
整轮成功可预先定义为全部目标在规定超时内到达且无碰撞。另记每点结果；全部尝试均进入成功率分母。碰撞未独立测量时写“未测量”，不要因 Action 成功就填“无碰撞”。

#### 从当前进度继续推进

| 顺序 | 当前推进任务 | 验收产出 |
| --- | --- | --- |
| 1 | 结合已有 TF 实拍继续实验 A–D | 明确参考帧与车体帧，解释静态／动态变换和一次转弯 |
| 2 | 核对已有 maze\_patrol 与路线文件 | 三个目标的 x、y、yaw、执行顺序、使用的导航 Action |
| 3 | 补齐程序任务结果与异常处理 | 每点及整轮结果；成功、取消、不可达分别记录 |
| 4 | 保存 Nav2 项目参数并核对实际插件 | 轮廓、速度限制、到达容差、规划器与控制器配置 |
| 5 | 固定条件重复运行，再开展模块对比 | 原始结果表、耗时、失败原因及成对实验 |
当前以第 02 章的原理理解和第 04 章的任务完善并行推进。已有路线文件巡航程序可继续扩展，无需从 RViz 手工点选重新开始。底盘设计与真机接入继续参考第 05 章。

实拍 A、C 记录 11 月 25–26 日的导航运行；TF 实拍 B 与坐标解释保留在 [02｜移动机器人学基础：坐标变换、底盘模型与导航闭环](./02-robotics.md) 的 2.6 节。

### 3.10｜TurtleBot3 巡航航点的确定与修改

每条巡航路线由一组有顺序的航点组成，每点包含地图上的位置和目标朝向。本项目使用 ` ~/ros2_ws/map/maze_slam_slam_toolbox.yaml `。地图 YAML 描述地图，` map/maze_patrol.yaml ` 保存巡航航点，两者不要混淆。

#### 一、在 RViz 确定航点

1. 按 3.8 节依次启动 Gazebo、Nav2 和 RViz。确认 Fixed Frame 为 ` map `，用 **2D Pose Estimate** 初始化 AMCL，检查激光与地图墙面是否对齐。

1. 在 Navigation 2 面板点击 **Waypoint / Nav Through Poses Mode**，用 **Nav2 Goal** 按巡航顺序选点。按下鼠标的位置决定 x、y，拖出的箭头决定目标朝向 yaw。

1. 航点放在已知可通行区域，给墙面和门框留出车体通过的空间。需要经过指定转角或门洞时，可在其前后设置航点；需要按指定路线返回时，把回程航点也按顺序加入。

1. 直接从 RViz 执行时，选择 **Start Waypoint Following** 或 **Start Nav Through Poses**，并记录所用模式。使用路线文件程序时，不要同时在 RViz 启动另一套任务。

航点指定目标位置及朝向，不能固定两点之间的每段实际行驶路径；路径由规划器结合地图和当前状态计算。是否在每个中间点停下、完成朝向对齐，取决于使用的导航任务与配置。

#### 二、保存到 YAML：项目自定义捕获功能

用户提供的导出命令如下。` --capture ` 是本项目 ` maze_patrol ` 的自定义参数，尚未核对脚本实现，不作为已验证的 Nav2 通用导出步骤。

```bash
cd "$HOME/ros2_ws"
source /opt/ros/humble/setup.bash
source install/setup.bash

ros2 run maze_burger_bringup maze_patrol --capture map/maze_patrol.yaml
```

**捕获时机待核对：**若脚本监听选点时发布的消息，应先启动捕获再选点；若能读取已缓存的航点列表，才可能先选点再导出。是否要求新文件、是否覆盖旧文件，以及保存完成的触发方式，以 ` src/maze_burger_bringup/scripts/maze_patrol.py ` 为准。已有路线先备份，未核对覆盖行为时使用新的输出文件名。

按用户提供的说明，成功提示为 ` Saved N waypoints `；实际提示仍需运行核对。导出后检查点数 N、执行顺序、坐标系及朝向单位，不能只看到文件存在就认定保存正确。

#### 三、修改已有路线

只调整几个点时，编辑 ` ~/ros2_ws/map/maze_patrol.yaml `。下面是用户提供的示例格式，尚未核对为当前实测的三个航点：

```yaml
waypoints:
  - {x: 0.0,  y: 0.45, yaw: 0.0}
  - {x: 2.0,  y: -0.5, yaw: 0.0}
  - {x: 4.25, y: 0.0,  yaw: 0.0}
```

| 项目 | 含义 |
| --- | --- |
| 列表顺序 | 计划访问航点的先后顺序 |
| x、y | 目标在 map 坐标系中的位置，单位 m |
| yaw | 平面目标朝向，单位 rad；0 表示沿 map 的正 x 方向 |
| 地图一致性 | 更换地图或地图坐标原点后，需要重新核对原航点 |
三个示例的 yaw 都为 0，意味着目标朝向相同。按实际需要修改，不能把示例坐标直接当作迷宫中的有效目标。用户说明示例文件位于 ` src/maze_burger_bringup/config/waypoints.yaml `，文件内容尚未读取核对。

#### 四、修改后重新运行与验收

先结束或取消当前巡航并确认机器人停止，再修改文件、保存并重新启动。若程序在启动时读取路线，重启后采用新内容；编辑 YAML 不代表运行中的任务会自动更新。

```bash
cd "$HOME/ros2_ws"
source /opt/ros/humble/setup.bash
source install/setup.bash

ros2 run maze_burger_bringup maze_patrol --route map/maze_patrol.yaml
```

核对本次加载的文件、航点数、访问顺序和最终结果，并按 3.9 节记录每点及整轮结果。` waypoint 3/3 ` 只说明执行进度，整轮成功还需最终结果确认。

来源：用户于 2026-12-01 提供的操作草稿；[Nav2 Humble RViz 面板源码](https://github.com/ros-navigation/navigation2/blob/humble/nav2_rviz_plugins/src/nav2_panel.cpp)。RViz 三点多轮巡航已有用户确认；自定义捕获功能及示例文件内容待源码核对。

### 3.11｜迷宫障碍物与代价地图实验（2026-12-04）

实验使用 ROS 2 Humble、Gazebo Classic 和 TurtleBot3 Burger。Gazebo 加载 迷宫场景，Nav2 加载 保存的 SLAM Toolbox 地图。在 Gazebo 中加箱、换箱和移箱，通过 RViz 观察激光、代价地图和导航结果。

![12 月 4 日 13:48，Gazebo 中的箱体及 RViz 中对应的方形代价区域。](./images/42ce4d9d-57e6-81d5-aef6-d1d549947e9a.png)

#### 已确认的结果

| 项目 | 实验记录 |
| --- | --- |
| 基础导航 | 已完成定位，Nav2 日志有多次 ` Goal succeeded `。 |
| 障碍物导入 | Gazebo 成功生成边长为 ` 0.30 m ` 的 ` nav2_test_box `，RViz 中已观察到箱子。 |
| 碰撞尺寸 | 已核对 ` /home/zjj/model_editor_models/unit_box/model.sdf `，外观与碰撞体边长均为 ` 0.50 m `。 |
| 导航中止 | 2026-12-04 13:31，从 ` (0.79, 1.81) ` 导航到 ` (-1.40, 4.25) ` 时，` GridBased ` 起初生成了路径，途中重新规划失败。Nav2 执行恢复动作后仍找不到路径，13:31:59 终止任务。目标点在静态地图的空闲格内。 |
| 恢复后到达 | 同日 13:47，从 ` (-0.95, 4.20) ` 导航到 ` (1.95, 3.04) ` 时也曾重新规划失败，最终在 13:48 到达。实验表以整次导航的最终状态为准。 |
已观察到箱子较大时，剩余通道可能不足以绕行。还需要用同一起点和目标完成四轮对照，记录箱子的尺寸与位置，并验证移箱后的代价清除。导航记录可在本机日志 ` ~/.ros/log/component_container_isolated_7512_1796360146049.log ` 中按时间查阅。

#### 完成四轮对照

1. 选一段容易观察的单点路线。记录 **Gazebo 世界坐标**中的小车起始位置、车头朝向和箱子中心位置。记录 **RViz ****` map `**** 坐标系**中的目标 ` x `、` y ` 和朝向。先运行 ` ros2 topic echo /clicked_point --once `，再用 RViz 的 **Publish Point** 读取目标坐标。 航点确定与修改

1. 每轮把小车放回同一实际起始位姿，用 **2D Pose Estimate** 初始化定位，等激光点与静态地图墙面贴合，再发同一个 **Nav2 Goal**。各轮沿用同一套 Nav2 参数。小箱和大箱从同一模型另存，摆在基线路径的同一位置。实验时以实际碰撞尺寸为准。

1. 每轮保存一张同视角的 RViz 截图，尽量同时显示 **Global Costmap** 和 ` /plan `。记录箱子是否进入 ` /scan ` 和代价地图、路径是否变化、小车是否绕行，以及任务最终结果。 ` Aborted ` 对应整次导航中止，单次重规划失败时继续观察任务结果。

| 轮次 | 操作 | 验收与记录 | 实测结果 |
| --- | --- | --- | --- |
| 无箱 | 保持通道空闲，发送目标。 | 是否到达，保存基线路径。 | 待填写 |
| 小箱 | 在基线路径上放小箱，例如边长 ` 0.30 m `，两侧留出绕行空间。 | ` /scan ` 和代价地图是否标记箱子，是否绕行并到达。 | 待填写 |
| 大箱 | 换成更大的箱子，保持箱子的平面中心位置。 | 记录实际边长，观察通道是否还能通过，以及任务是否 ` Aborted `。 | 待填写 |
| 移箱 | 删除箱子，保持仿真播放，让雷达重新扫过原位置。 | 原处障碍代价是否消失，从同一起点是否恢复可达。 | 待填写 |
#### 在 RViz 检查图层

- **Map** 显示静态底图 ` /map `。先单独打开这一项，确认原始墙体和通道。

- **LaserScan** 显示 ` /scan `。在左侧 **Displays** 中勾选。若列表缺少该项，用 **Add → By topic → ****` /scan `**** → LaserScan** 添加。箱体朝向小车的一侧应出现激光点。

- **Global Costmap** 和 **Local Costmap** 显示障碍代价。Humble 默认配置中，全局栅格的 ` obstacle_layer ` 和局部栅格的 ` voxel_layer ` 都读取 ` /scan `，并开启了标记和清除。检查箱子和墙端之间是否还留有可通行的区域。 [Nav2 Humble 默认配置](https://github.com/ros-navigation/navigation2/blob/humble/nav2_bringup/params/nav2_params.yaml)

- **Global Planner → Path** 显示 ` /plan `。把路径变化与 Gazebo 中的实际走法一起记录。

#### 修改并重新加载箱子

在 Gazebo 中右键箱子，选 **Edit Model**，双击箱子的 ` link `，进入 **Collision → Geometry → Size**，设置 X、Y、Z 三轴尺寸，单位为米。在 **Visual** 中填入相同尺寸。保存后选择 **File → Exit Model Editor**，回到迷宫，再点底部的 **▶ 播放**。如果直接编辑 ` model.sdf `，修改 ` <collision> ` 和 ` <visual> ` 各自的 ` <box><size> `，然后在场景里删除旧箱并重新插入。 [Gazebo Classic 模型编辑器](https://classic.gazebosim.org/tutorials?tut=model_editor)

#### 启动和故障检查

在每个新终端先加载工作区环境。

```bash
cd "$HOME/ros2_ws"
source /opt/ros/humble/setup.bash
source install/setup.bash
```

终端 1 启动迷宫。迷宫已打开时可复用。确认 ` burger ` 已生成，并保持仿真播放。

```bash
ros2 launch maze_burger_bringup sim.launch.py
```

终端 2 启动 Nav2。若建图节点仍在运行，先结束建图。

```bash
ros2 launch nav2_bringup bringup_launch.py \
  map:="$HOME/ros2_ws/map/maze_slam_slam_toolbox.yaml" \
  use_sim_time:=True slam:=False
```

终端 3 启动 RViz。把 **Fixed Frame** 设为 ` map `，然后初始化定位。

```bash
rviz2 -d /opt/ros/humble/share/nav2_bringup/rviz/nav2_default_view.rviz \
  --ros-args -p use_sim_time:=true
```

如果局部代价地图持续报告缺少 ` odom `，先在 Gazebo 点 **▶ 播放**。确认 ` /clock ` 持续增加，且 ` odom → base_link ` 可用，再回 RViz 做 **2D Pose Estimate**。此前出现同类报错时，日志中的仿真时间停在 ` 489.1 s `。下面两条命令分别检查时钟和位姿变换，看到结果后按 ` Ctrl+C ` 退出。 建图与导航步骤

```bash
ros2 topic echo /clock
ros2 run tf2_ros tf2_echo odom base_link
```

#### 四轮完成后的实验

#### 全局膨胀半径对照

复用无箱基线，先查当前半径，再复制 Humble 默认参数。原值为 ` 0.55 m ` 时可先对照 ` 0.70 m `。只改 ` global_costmap → global_costmap → ros__parameters → inflation_layer → inflation_radius `，用 ` diff -u /opt/ros/humble/share/nav2_bringup/params/nav2_params.yaml nav2_params_experiment.yaml ` 核对改动。 [Humble InflationLayer 文档](https://api.nav2.org/nav2-humble/html/classnav2__costmap__2d_1_1InflationLayer.html)

```bash
ros2 param get /global_costmap/global_costmap inflation_layer.inflation_radius
cp -n /opt/ros/humble/share/nav2_bringup/params/nav2_params.yaml nav2_params_experiment.yaml
```

结束当前导航任务，在 Nav2 终端按 ` Ctrl+C `，再用实验参数启动。确认新值已生效后恢复基线起点并重发目标，比较墙边高代价区的宽度、路径与墙的距离、最终到达情况。实验结束后用默认命令重新启动 Nav2。

```bash
ros2 launch nav2_bringup bringup_launch.py \
  map:="$HOME/ros2_ws/map/maze_slam_slam_toolbox.yaml" \
  use_sim_time:=True slam:=False \
  params_file:="$HOME/ros2_ws/nav2_params_experiment.yaml"
```

#### 巡航回归

移走箱子、恢复默认参数并完成初始定位后，沿现有路线运行一轮。巡航期间可另开终端用 ` ros2 action info /follow_waypoints ` 查看客户端和服务端。脚本输出 ` All waypoints reached. ` 时记录为通过。 迷宫巡航运行步骤

```bash
ros2 lifecycle get /waypoint_follower
ros2 run maze_burger_bringup maze_patrol --route map/maze_patrol.yaml
```

