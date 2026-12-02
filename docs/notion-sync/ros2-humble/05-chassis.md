<!-- GENERATED FILE: DO NOT EDIT MANUALLY -->
# 05｜自设计底盘与真机：模型、STM32 与传感器接入

[Notion 原页](https://www.notion.so/41ce4d9d57e68114baf6f5043052b1fb)

沿用第 03 章的地图和导航验收方法，把官方 TurtleBot3 换成自己的差速平台。先改官方模型做对照，再搭自己的模型、驱动和传感器。

### 目标与推进顺序

先在仿真验证，再根据需要做真机：修改官方车体与轮距 → 自建 URDF/Xacro → 底盘驱动 → 雷达 → 里程计和 TF → SLAM → Nav2。每一步单独验收，不把尚未实施的设计视为已完成。

### 1. 差速运动

两个驱动轮各自控制，另用支撑轮保持平衡。两轮同速前进时直行，左慢右快时左转；左快右慢时右转。轮距 L、线速度 v、角速度 ω（左正）时，左右轮的线速度：

v\_L = v − ωL/2；v\_R = v + ωL/2。

左右角速度分别为 v\_L/r、v\_R/r，r 为驱动轮半径。轮距和轮半径应与模型、控制器和真机测量值匹配，单位统一为米和弧度。

### 1.1｜底盘模型怎样影响导航准确度

同一张地图和同一个目标，机器人可能在三个地方出现偏差：估计位姿有误差，规划路径超出底盘能力，或者底盘执行时偏离可行路径。排查时先看哪一层出了问题，再调整参数。

![同样从向右行驶变为向上行驶。深色线是参考点轨迹，浅色区域是车体在对应动作中扫过的空间。两图同尺度，车身尺寸与轮廓为示意。](./images/41ee4d9d-57e6-8154-9557-c0888f5ab44f.png)

#### 一、同一个速度指令怎样变成轮子的动作

| 底盘 | 车怎样产生转向 | 关键参数与约束 |
| --- | --- | --- |
| 两轮差速 | 左右轮有速度差就会改变车头方向。两轮等速反转时可以原地转向。 | 轮半径、轮距。理想情况下车体不能侧向平移。 |
| 四轮滑移转向 | 左右轮组形成速度差。转弯时，前后轮的实际运动需要一定侧向滑移。 | 有效轮距会随地面、负载和动作变化。可从转弯实验校准。 |
| 阿克曼 | 转向轮先改变角度，驱动轮带动车身沿弧线行进。 | 轴距、轮距、最大转角与转向响应。标准阿克曼车辆不能原地转向。 |
**两轮差速**。设左右轮沿地面的线速度为 $v_L$、$v_R$，轮距为 $b$，定义向前为正，逆时针转向为正。

$$
v=\frac{v_R+v_L}{2},\qquad \omega=\frac{v_R-v_L}{b}
$$

当 $v_R=v_L$，角速度为零，小车直行。当 $v_R=-v_L$，线速度为零，小车可以原地转向。若车轮半径为 $r$，轮速传感器读到的角速度乘以 $r$，就得到公式中的车轮线速度。[Humble 轮式底盘运动学](https://control.ros.org/humble/doc/ros2_controllers/doc/mobile_robot_kinematics.html)

**阿克曼**。在低速、平地和近似无侧滑条件下，把两只前轮等效为一个虚拟前轮。设 $L$ 为轴距，$\delta$ 为等效前轮转角，$v$ 为后轴中心的纵向速度。车体角速度为 $\omega=v\tan\delta/L$，因此后轴中心走圆弧的半径为 $R=L/|\tan\delta|$。$v=0$ 时，转动舵机可以改变前轮方向，车身的航向仍保持原位。图中 $L=0.30$ m，$\delta=30^\circ$ 均用于说明原理，计算值 $R\approx0.52$ m。真实可行的转弯半径要用实测或仿真测得的稳定转角核对。[Humble 自行车模型与阿克曼模型](https://control.ros.org/humble/doc/ros2_controllers/doc/mobile_robot_kinematics.html)

#### 二、底盘怎样影响导航的三层结果

| 环节 | 原理 | 怎么确认 |
| --- | --- | --- |
| 定位和里程计 | 编码器报告轮子转了多少，底盘模型把轮速换算为车体速度，再积分为位姿。轮径偏差会改变距离比例，轮距偏差会改变转角。打滑时，同样的轮转量可能对应不同的地面位移。 | 对齐起始坐标与时间，用轮式里程计和 Gazebo 独立真值比较。在已有地图运行 AMCL 时，也可以单独比较最终定位位姿。 |
| 路径规划 | 规划器要同时考虑占用空间和运动约束。车头在拐弯时扫过一段面积，规划路径上的参考点只是车体上的一个位置。 | 检查 Nav2 的车体轮廓、过弯姿态和最小转弯半径。车中心能过窄门时，车角仍可能碰墙。 |
| 路径跟踪与停车 | 局部控制器依据当前位姿和参考路径输出速度。底盘再把速度命令变成轮速或转角。轮速响应慢、转向达到限位或速度过高，都可能使实际轨迹偏离。 | 记录参考路径、独立真值轨迹和底盘实际速度，比较横向误差、终点距离误差与航向误差。 |
**参数配错时，里程计甚至可能显示得很正常。** 假设某差速车真实轮距为 0.30 m，控制与轮式里程计都使用 0.33 m。理想无滑且轮速准确跟随时，指令打算原地转 90°，配置会生成比实际所需高 10% 的左右轮速差，车体由此实际转约 99°。里程计用同一个 0.33 m 反算，仍可能报告约 90°。这个例子使用理想模型，实际结果会受滑移和控制器响应影响。用独立真值，才能看出命令与估计之间共享的参数偏差。[Humble 差速控制器参数](https://control.ros.org/humble/doc/ros2_controllers/diff_drive_controller/doc/userdoc.html)

在 Nav2 中，车体轮廓由代价地图配置，轮距和轮径由底盘模型或控制器配置。URDF/Xacro 提供几何、关节与安装关系。修改模型外观后，还要核对使用这些尺寸的控制器和代价地图参数。阿克曼分支可用 Hybrid-A\* 把最小转弯半径纳入规划，并选择与底盘倒车能力匹配的运动模型。[Smac Planner 论文](https://arxiv.org/abs/2401.13078)

#### 三、在自己的迷宫里做三个验证

1. **单测里程计。** 固定底盘和地面，依次走 1 m、转 90°。对照 Gazebo 的独立位姿，记录距离和航向误差。差速车可做原地转向，阿克曼车用圆弧动作。

1. **单测路径可行性。** 用同一台阿克曼车和同一张地图，从同一个起点到同一个目标。先看平面网格规划生成的弯，再看考虑最小转弯半径的规划结果。检查整车轮廓是否能通过，也记录规划器是否返回无解。

1. **单测控制。** 用同一台车、同一个初始位姿和同一份可行路径，比较不同控制配置。记录跟踪横向误差、终点误差、碰撞和成功率。把误差分成定位、规划与跟踪，能更快判断是否该先标定底盘。[Humble RPP 控制器说明](https://api.nav2.org/nav2-humble/html/md_nav2_regulated_pure_pursuit_controller_README.html)

具体的 Nav2 对照方法见 [04｜Nav2 进阶、自定义规划与 VLN](./04-nav2.md) 的 4.0 节。

### 2. 自己的机器人需要什么

| 部件 | 仿真 | 真机 |
| --- | --- | --- |
| 车体 / 轮子 | URDF/Xacro、碰撞与惯量 | 底盘、电机、轮子 |
| 驱动控制 | Gazebo 差速插件或 ros2\_control | 底盘驱动、控制板、电机驱动 |
| 里程计 | 仿真轮反馈与底盘驱动 | 编码器及速度/位置估计 |
| 传感器 | 仿真二维激光雷达 | 真实雷达及 ROS 2 驱动 |
| 建图导航 | Cartographer 或 SLAM Toolbox，Nav2 | 同样需匹配真实传感器与参数 |
模型要定义 base\_link、轮关节、雷达位置，物理仿真还需质量、惯量、碰撞体。先在 RViz 检查外观与 TF，再在 Gazebo 检查物理与运动；显示成功不等于驱动可用。

### 3. ROS 数据与坐标

常见接口为 /cmd\_vel、/odom、/scan、/map；名字和消息类型按实际节点检查。预期 TF：map → odom → base\_link → laser。建图时 SLAM 通常提供 map → odom，底盘里程计提供 odom → base\_link，robot\_state\_publisher 按模型提供 base\_link → laser。每一段只保留一个发布者。

```bash
ros2 topic list -t
ros2 topic info /cmd_vel -v
ros2 topic hz /scan
ros2 topic hz /odom
ros2 run tf2_ros tf2_echo odom base_link
ros2 run tf2_ros tf2_echo base_link laser
ros2 run tf2_tools view_frames
```

laser 只是示例 frame，按实际模型替换；缺少 tf2\_tools 需先安装。仿真节点统一使用仿真时间并检查 /clock。

### 4. 控制实现选择

先选 Gazebo 差速驱动插件或 ros2\_control 中的一种；不要让两套系统同时控制车轮或重复发布 odom → base\_link。Humble 的控制器话题名称、Twist / TwistStamped 和重映射以所安装版本与参数为准，先用 ros2 topic list -t / info -v 检查。

建议功能包：my\_robot\_description（模型）、my\_robot\_gazebo（场景）、my\_robot\_bringup（启动与配置）、my\_robot\_navigation（SLAM/Nav2 参数）。这些是建议名称，不表示已经创建。

### 4.1｜从差速轮速到电机电流与闭环控制

以两轮差速车常见的 **STM32 + H 桥 + 有刷直流减速电机 + 增量式编码器** 为例。左右轮各自有一套速度闭环。实际驱动芯片的输入脚、工作电压和停机方式按型号核对。

| 层级 | 输入 | 输出 |
| --- | --- | --- |
| ROS 2 与差速解算 | ` /cmd_vel ` 中的 $v$ 和 $\omega$ | 左右轮目标线速度 $v_L$、$v_R$ |
| STM32 速度控制 | 目标轮速与编码器测得的实际轮速 | 方向控制与 PWM 占空比 |
| H 桥与直流电机 | STM32 的逻辑信号、电池电源 | 电机绕组电流和转矩 |
| 减速箱与车轮 | 电机轴转速和转矩 | 轮轴实际转速 |
| 编码器与定时器 | 轴的旋转 | A/B 两相脉冲、方向和计数变化量 |
#### 一、从差速公式得到目标轮速

向前为正、左转角速度为正。设轮距为 $b$，轮半径为 $r$。

$$
v_L=v-\frac{b}{2}\omega,\qquad
v_R=v+\frac{b}{2}\omega,\qquad
n=\frac{60v_{\text{wheel}}}{2\pi r}
$$

$n$ 表示车轮每分钟转数。示例用 $v=0.20$ m/s、$\omega=0.40$ rad/s、$b=0.30$ m、$r=0.05$ m。两轮都向前，右轮较快，小车向左走弧线。[Humble 轮式移动机器人运动学](https://control.ros.org/humble/doc/ros2_controllers/doc/mobile_robot_kinematics.html)

| 车轮 | 目标线速度 | 轮轴目标转速 |
| --- | --- | --- |
| 左轮 | 0.14 m/s | 26.7 转/分 |
| 右轮 | 0.26 m/s | 49.7 转/分 |
#### 二、H 桥决定电机的供电方向

![两种通电状态下的 H 桥。M 是直流电机，A、B 是电机两根动力线。](./images/41ee4d9d-57e6-815a-9c57-c00c8f80347e.png)

STM32 的引脚给驱动芯片提供逻辑电平。电池通过 H 桥的功率开关把工作电流送到电机绕组。正向供电时，接通左上和右下，给电机端子施加 A 高、B 低。反向供电时，接通右上和左下，施加 B 高、A 低。实际电机转向还受安装和接线影响，左右电机的“向前”应按整车方向统一。

绕组电流在磁场中产生转矩。有刷电机的电刷和换向器随转子位置改变内部绕组的通电关系，使转矩持续推动转轴。减速箱降低转速，放大输出转矩。可用 $T\approx K_t I$ 理解电流和转矩的关系。加速、负载增大或堵转时，电流的变化值得单独关注。[TI DRV8833 数据手册](https://www.ti.com/lit/ds/symlink/drv8833.pdf) · [maxon 电机常数](https://support.maxongroup.com/hc/en-us/articles/360013761160-Motor-data-and-simulation)

![传动结构示意。由左到右依次是电机轴编码器与磁环、有刷直流电机、减速齿轮箱、车轮。](./images/41ee4d9d-57e6-8189-a6f1-e23c068cf005.png)

电机通过减速箱驱动车轮。图左的编码器读取电机轴的转动，所以换算车轮转速时要用减速比。

#### 三、PWM 改变每个周期的驱动时间

![上图是 STM32 引脚的 20 kHz 方波示例。下图是右轮速度闭环，编码器计数换算得到实测速度，再返回 STM32。](./images/41ee4d9d-57e6-81ad-ad5e-f7c68fd9b5b3.png)

PWM 高电平和低电平的幅值由逻辑电平决定。占空比变化时，变化的是每周期的高电平持续时间。以 20 kHz、40% 为例，一周期 50 μs，高电平 20 μs、低电平 30 μs。图里的 3.3 V 是 MCU 引脚电平。电机在供电阶段得到电机电源经 H 桥施加的端电压，关断阶段绕组电流可沿续流回路继续流动。滑行、制动及续流方式由驱动芯片的输入组合决定。

对于边沿对齐、向上计数、PWM 模式 1、有效高的常见定时器配置，$f_{\mathrm{PWM}}=f_{\mathrm{TIM}}/[(PSC+1)(ARR+1)]$，占空比约为 $CCR/(ARR+1)$。$f_{\mathrm{TIM}}$ 用定时器实际输入时钟。PSC 负责预分频，ARR 决定计数周期，CCR 决定有效高电平的比较位置，通道复用引脚输出波形。速度控制时可以固定 PSC 和 ARR，按需要更新 CCR。[ST AN4013 定时器与 PWM](https://www.st.com/resource/en/application_note/an4013-stm32-crossseries-timer-overview-stmicroelectronics.pdf)

同样的占空比在平地、爬坡或电池电压下降时可能得到不同的转速。电机转动时还会产生随转速增大的反电动势，负载和绕组电流共同影响转速。因此要用编码器闭环跟踪目标轮速。[maxon 电机常数](https://support.maxongroup.com/hc/en-us/articles/360013761160-Motor-data-and-simulation)

#### 四、编码器怎样把实际转速送回 STM32

这里的编码器 A/B 是两路**反馈信号**。它们与 H 桥图中的电机端子 A/B 各有独立的物理含义。两相脉冲相差约四分之一周期，定时器可以根据高低电平变化的先后计数和判方向。以 A 相领先的一种约定为例，` 00 → 10 → 11 → 01 → 00 `，反向转动时顺序反过来。

![编码器 A/B 相位对照。蓝线是 A 相，绿线是 B 相，方框中的两位数依次表示 A、B 的电平。](./images/41ee4d9d-57e6-816c-9815-d4a9918a713a.png)

沿时间轴从左往右读。示例中，A 先从 0 变成 1，状态从 ` 00 ` 变成 ` 10 `。反转时 B 先变，状态从 ` 00 ` 变成 ` 01 `。相位先后用于判方向，同一采样间隔内的计数变化量用于算转速。

若 $\Delta N$ 是采样间隔 $\Delta t$ 内的有符号计数变化，$N_{\text{wheel}}$ 是车轮每转一圈的有效计数：

$$
n_{\text{meas}}=\frac{60\Delta N}{N_{\text{wheel}}\Delta t}
$$

举例。电机轴编码器单通道每转 12 个周期，按四倍频得到每转 48 个计数，减速比为 30:1，则每一圈车轮有 1440 个计数。若 50 ms 读到正向 60 个计数，实际轮速为 50 转/分。实际参数应核对编码器说明书上的 PPR/CPR 定义、计数模式和安装位置。编码器装在输出轴时，直接使用车轮侧每圈计数。[ST AN4013 定时器编码器接口](https://www.st.com/resource/en/application_note/an4013-stm32-crossseries-timer-overview-stmicroelectronics.pdf)

#### 五、用轮速误差调整 PWM

每次测速后，STM32 计算 $e=n_{\text{ref}}-n_{\text{meas}}$。以右轮目标 49.7 转/分为例，若前进时实测只有 43 转/分，误差为 6.7 转/分。PI 或 PID 根据误差和历史数据调整 PWM，下一次采样再用新的实测值反馈。左轮独立跟踪 26.7 转/分。

调试时按信号流向逐点确认。首先核对目标轮速与方向。然后核对 PWM 引脚的频率、占空比和方向逻辑。最后检查编码器的符号、每圈计数及实测轮速。记录目标轮速、实测轮速和占空比三项，就能区分差速换算错误、驱动输出问题和速度闭环问题。

### 5. 真机对接和 STM32

可由 ROS 2 上位机负责雷达驱动、SLAM、Nav2，STM32 负责电机闭环、编码器采集，通过串口等通信。速度命令和反馈需定义单位、方向、帧格式与异常处理；雷达 frame 和实物安装位置一致。先架空测试轮向，再空旷低速测试，设置速度限制、命令超时停车和可用的急停。根据硬件决定是否使用 IMU 融合。

### 6. 验收清单

- [ ] 模型尺寸、关节、碰撞、惯量和雷达位置正确。

- [ ] 前进、后退、左右转及停止方向正确。

- [ ] /scan、里程计与 TF 连贯，速度和轮距标定合理。

- [ ] 遥控建图、保存、重新加载并定位。

- [ ] 修改 Nav2 轮廓、速度、代价地图等适配底盘并完成短程导航。

- [ ] 真机如需要：先完成低速安全验证，再开展建图和导航。

### 官方资料

- [Humble 差速控制器](https://control.ros.org/humble/doc/ros2_controllers/diff_drive_controller/doc/userdoc.html)

- [ROS 2 Control Humble DiffBot 示例](https://control.ros.org/humble/doc/ros2_control_demos/example_2/doc/userdoc.html)

- [Nav2 坐标变换配置](https://docs.nav2.org/rolling/configuration_and_development/first_time_robot_setup_guide/transformation/setup_transforms/)

- [Nav2 建图与定位配置](https://docs.nav2.org/rolling/configuration_and_development/first_time_robot_setup_guide/sensors/mapping_localization/)

- [ROS 2 Humble 教程：URDF 与 TF](https://docs.ros.org/en/humble/Tutorials.html)

Rolling 内容仅参考概念和检查项；以 Humble 安装包、启动文件和源码为准。

#### STM32 衔接

先画出数据流：ROS 2 上位机速度命令 → 通信接口 → STM32 轮速控制 → 电机驱动。反方向由编码器反馈轮转动信息，用于速度估计和里程计。结合原笔记复习 UART 收发、定时器/PWM、编码器反馈与命令超时。无硬件时，可按 10 周计划先用 Python 模拟命令和应答。

原笔记：[03｜自设计差速平台：仿真到真机](https://app.notion.com/p/41ae4d9d57e681f494f9dd22afb5eeaa) · [查看 Notion 原页](https://app.notion.com/p/40ae4d9d57e681f89627e34d9f8ff878) · [查看 Notion 原页](https://app.notion.com/p/40be4d9d57e681f4829dc1450467f03a) · [机器人学 10 周入门计划｜Python · C/C++ · STM32 · ROS 2](https://app.notion.com/p/407e4d9d57e6818698c9ee452e6dc653)。

