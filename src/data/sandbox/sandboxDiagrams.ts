import type { DiagramSpec } from '../diagrams';

export const SANDBOX_SUBSYSTEM_DIAGRAMS: Record<string, DiagramSpec> = {
  isolation: {
    id: 'sbx-sub-isolation',
    title: '图 1：AI Agent 沙箱三代内核隔离边界与攻击面演进图',
    caption:
      '面对不可信 LLM 生成代码，容器共享宿主机内核（300+ Syscalls）存在提权逃逸风险；行业演化出用户态系统调用拦截（gVisor Sentry）与硬件虚拟化独立 Guest 内核（Firecracker / Kata / libkrun）两大强隔离阵营。',
    width: 960,
    height: 290,
    groups: [
      { id: 'sg-user', x: 16, y: 16, w: 452, h: 256, label: '用户态内核 / 轻量进程隔离（无需嵌套虚拟化）', tone: 'blue' },
      { id: 'sg-vm', x: 492, y: 16, w: 452, h: 256, label: '硬件虚拟化 MicroVM 隔离（独立 Guest Kernel）', tone: 'forest' },
    ],
    nodes: [
      { id: 'si-bwrap', x: 36, y: 58, w: 196, h: 72, title: 'Namespace + Seccomp', sublines: ['bwrap / OpenSandbox execd', '共享宿主机内核 · 零 KVM'], tone: 'default' },
      { id: 'si-gvisor', x: 254, y: 58, w: 196, h: 72, title: 'gVisor Sentry 内核', sublines: ['Go 用户态拦截全量 Syscall', '宿主机仅暴露 ~68 Syscalls'], tone: 'primary' },
      { id: 'si-jailer', x: 36, y: 172, w: 414, h: 76, title: '纵深权限与内层微沙箱叠加（Defense-in-Depth）', sublines: ['K8s RuntimeClass: gvisor · OpenSandbox bwrap 嵌套 + seccomp_gen', '在用户态阻断容器逃逸、PTRACE 与非授权 /proc 读取'], tone: 'terracotta' },
      { id: 'si-fc', x: 512, y: 58, w: 198, h: 72, title: 'Firecracker / E2B VMM', sublines: ['Rust KVM + 极简 VirtIO', 'Jailer pivot_root + cgroup'], tone: 'forest' },
      { id: 'si-krun', x: 730, y: 58, w: 196, h: 72, title: 'Kata / libkrun 引擎', sublines: ['Dragonball · HVF (macOS)', 'MicroVM 内置 OCI/agentd'], tone: 'dark' },
      { id: 'si-kvm', x: 512, y: 172, w: 414, h: 76, title: '硬件页表与独立内核边界（EPT / NPT + MMU）', sublines: ['Guest 内核 Panic 或 Root 提权均被硬件隔离在独立虚拟机内', '支持匿名用户代码高危执行与多租户算力混部'], tone: 'warn' },
    ],
    edges: [
      { from: 'si-bwrap', to: 'si-gvisor', fromSide: 'right', toSide: 'left', label: '强系统调用拦截', tone: 'primary' },
      { from: 'si-gvisor', to: 'si-jailer', fromSide: 'bottom', toSide: 'top', label: '权限收敛', tone: 'terracotta', route: 'ortho-vh' },
      { from: 'si-fc', to: 'si-krun', fromSide: 'right', toSide: 'left', label: '跨平台 / OCI', tone: 'dark' },
      { from: 'si-fc', to: 'si-kvm', fromSide: 'bottom', toSide: 'top', label: 'KVM 硬件隔离', tone: 'forest', route: 'ortho-vh' },
      { from: 'si-krun', to: 'si-kvm', fromSide: 'bottom', toSide: 'top', label: 'Guest Kernel', tone: 'warn', route: 'ortho-vh' },
    ],
  },
  snapshot: {
    id: 'sbx-sub-snapshot',
    title: '图 2：亚秒级冷启动、内存快照恢复（UFFD）与 WarmPool 机制对比',
    caption:
      '为消除容器/VM 1~3 秒冷启延迟，业界形成三条高并发加速路线：E2B 的 userfaultfd (UFFD) 内存按需缺页懒加载、microsandbox 的局部内存对象分片恢复，以及 K8s Agent Sandbox 的预热池（WarmPool）认领。',
    width: 960,
    height: 290,
    groups: [
      { id: 'sg-snap', x: 16, y: 18, w: 928, h: 254, label: '三大低延迟启动引擎：按需缺页恢复（Lazy Paging） vs 预热池（WarmPool）', tone: 'blue' },
    ],
    nodes: [
      { id: 'sn-tpl', x: 34, y: 58, w: 190, h: 68, title: '1. 模板构建与冻结', sublines: ['envd PostFsfreeze / Checkpoint', 'OCI Layer + 内存 State 固化'], tone: 'default' },
      { id: 'sn-uffd', x: 274, y: 58, w: 204, h: 68, title: '2. UFFD 缺页按需拉取', sublines: ['E2B uffd/prefetch.go', '~150ms 唤醒再懒加载冷页'], tone: 'primary' },
      { id: 'sn-msb', x: 528, y: 58, w: 196, h: 68, title: '3. 分片对象快照克隆', sublines: ['microsandbox CapturePipeline', '32MB Pack + 内存差分回放'], tone: 'forest' },
      { id: 'sn-warm', x: 766, y: 58, w: 160, h: 68, title: '4. K8s WarmPool', sublines: ['SandboxWarmPool CRD', '热 Pod 秒级 Claim 认领'], tone: 'terracotta' },
      { id: 'sn-res', x: 274, y: 182, w: 450, h: 68, title: '有状态 Pause / Resume 生命周期闭环（Save & Restore）', sublines: ['空闲自动休眠卸载内存页 → 再次请求触发 Resume/Claim 秒级接续推理会话'], tone: 'dark' },
    ],
    edges: [
      { from: 'sn-tpl', to: 'sn-uffd', fromSide: 'right', toSide: 'left', label: '注册 UFFD', tone: 'primary' },
      { from: 'sn-uffd', to: 'sn-msb', fromSide: 'right', toSide: 'left', label: '差分分片', tone: 'forest' },
      { from: 'sn-msb', to: 'sn-warm', fromSide: 'right', toSide: 'left', label: '池化编排', tone: 'terracotta' },
      { from: 'sn-uffd', to: 'sn-res', fromSide: 'bottom', toSide: 'top', label: '热页预取', tone: 'primary' },
      { from: 'sn-warm', to: 'sn-res', fromSide: 'bottom', toSide: 'right', label: 'Pod 绑定', dashed: true, tone: 'terracotta', route: 'ortho-vh' },
    ],
  },
  filesystem: {
    id: 'sbx-sub-fs',
    title: '图 3：沙箱根文件系统、写时复制（CoW）与宿主机共享 VFS 架构',
    caption:
      'Agent 在沙箱内频繁执行 npm/pip 安装与代码构建，存储层需兼顾只读镜像共享与可写增量隔离：Firecracker/E2B 使用 NBD+Rootfs Overlay，gVisor 使用 Gofer/Lisafs 代理，libkrun 原生 Virtio-fs 直通宿主机目录。',
    width: 960,
    height: 290,
    groups: [
      { id: 'sg-fs', x: 16, y: 18, w: 928, h: 254, label: '只读基础镜像层 + 可写 CoW 覆盖层 + 跨边界文件传输通道', tone: 'forest' },
    ],
    nodes: [
      { id: 'fs-oci', x: 34, y: 58, w: 190, h: 68, title: '只读镜像 / Rootfs 模板', sublines: ['OverlayBD / ext4 / OCI', '多实例共享 PageCache'], tone: 'default' },
      { id: 'fs-cow', x: 274, y: 58, w: 204, h: 68, title: 'NBD / OverlayFS 增量层', sublines: ['E2B nbd/diffcreator', 'OpenSandbox staged_write'], tone: 'primary' },
      { id: 'fs-vfs', x: 528, y: 58, w: 196, h: 68, title: '安全跨界文件代理', sublines: ['gVisor Gofer / Lisafs', 'libkrun virtio-fs 直通'], tone: 'forest' },
      { id: 'fs-pvc', x: 766, y: 58, w: 160, h: 68, title: '持久卷与增量补丁', sublines: ['K8s PVC Template', 'msb SnapshotPatch'], tone: 'terracotta' },
      { id: 'fs-sync', x: 274, y: 182, w: 450, h: 68, title: '主机-沙箱高速文件同步（Upload / Download / Watch / Chrooted）', sublines: ['绕过传统 ssh/scp：通过 envd/execd HTTP流、chrooted 路径安全校验防符号链接逃逸'], tone: 'dark' },
    ],
    edges: [
      { from: 'fs-oci', to: 'fs-cow', fromSide: 'right', toSide: 'left', label: 'CoW 挂载', tone: 'primary' },
      { from: 'fs-cow', to: 'fs-vfs', fromSide: 'right', toSide: 'left', label: 'VFS 隔离', tone: 'forest' },
      { from: 'fs-vfs', to: 'fs-pvc', fromSide: 'right', toSide: 'left', label: '状态持久化', tone: 'terracotta' },
      { from: 'fs-cow', to: 'fs-sync', fromSide: 'bottom', toSide: 'top', label: '安全读写', tone: 'primary' },
      { from: 'fs-pvc', to: 'fs-sync', fromSide: 'bottom', toSide: 'right', label: '跨重启保留', dashed: true, tone: 'terracotta', route: 'ortho-vh' },
    ],
  },
  network_egress: {
    id: 'sbx-sub-net',
    title: '图 4：零信任出站网络（Egress Proxy）、DNS 策略与凭据保险库流',
    caption:
      '现代 AI 沙箱的核心安全防线已转向“出站侧防控”：默认拒绝私网 VPC 探测，利用 nftables / Go Netstack / TSI / DNS Interceptor 限制外联域名，并通过 Credential Vault 在代理侧动态注入真实密钥，沙箱内不落地真实 Secret。',
    width: 960,
    height: 290,
    groups: [
      { id: 'sg-net', x: 16, y: 18, w: 928, h: 254, label: '沙箱内部假凭据/隔离网络 → 宿主机 Sidecar 出站校验与凭据代填', tone: 'terracotta' },
    ],
    nodes: [
      { id: 'nt-guest', x: 34, y: 58, w: 188, h: 68, title: '沙箱内部网络接口', sublines: ['TAP/Veth · gVisor Netstack', 'libkrun TSI · 仅持占位符 Token'], tone: 'default' },
      { id: 'nt-dns', x: 270, y: 58, w: 204, h: 68, title: 'DNS 拦截与白名单防火墙', sublines: ['E2B nftables Firewall', 'microsandbox DNS Policy'], tone: 'primary' },
      { id: 'nt-vault', x: 522, y: 58, w: 208, h: 68, title: 'MITM + Credential Vault', sublines: ['OpenSandbox 凭据活跃注入', '沙箱进程全程零接触真 Secret'], tone: 'warn' },
      { id: 'nt-ext', x: 774, y: 58, w: 152, h: 68, title: '受控外部互联网', sublines: ['仅放行授权 API/Git', '彻底阻断内网 SSRF'], tone: 'forest' },
      { id: 'nt-ing', x: 270, y: 182, w: 460, h: 68, title: '受控入站端口转发（Ingress Gateway / PodTunnel / Wildcard URL）', sublines: ['Agent 在沙箱内起 Web 服务后，经安全签名代理（Ingress / Gateway）映射为预览端口'], tone: 'dark' },
    ],
    edges: [
      { from: 'nt-guest', to: 'nt-dns', fromSide: 'right', toSide: 'left', label: '拦截私网', tone: 'primary' },
      { from: 'nt-dns', to: 'nt-vault', fromSide: 'right', toSide: 'left', label: '域名放行', tone: 'warn' },
      { from: 'nt-vault', to: 'nt-ext', fromSide: 'right', toSide: 'left', label: '替换真实 Auth', tone: 'forest' },
      { from: 'nt-guest', to: 'nt-ing', fromSide: 'bottom', toSide: 'left', label: '本地端口监听', dashed: true, tone: 'dark', route: 'ortho-vh' },
      { from: 'nt-vault', to: 'nt-ing', fromSide: 'bottom', toSide: 'right', label: '身份鉴权路由', dashed: true, tone: 'warn', route: 'ortho-vh' },
    ],
  },
  exec_protocol: {
    id: 'sbx-sub-exec',
    title: '图 5：Guest 守护进程（envd / execd / kata-agent）与代码/PTY 传输通道',
    caption:
      '沙箱与 Agent 控制框架之间的交互高度依赖 Guest Daemon：通过 gRPC over Vsock / HTTP SSE / WebSocket PTY 承载有状态 Jupyter 解释器、后台命令保活、实时流式输出与文件原子读写。',
    width: 960,
    height: 290,
    groups: [
      { id: 'sg-ex', x: 16, y: 18, w: 928, h: 254, label: 'Agent SDK / Control Plane ⇄ Vsock / Gateway ⇄ Guest Daemon 执行闭环', tone: 'blue' },
    ],
    nodes: [
      { id: 'ex-sdk', x: 34, y: 58, w: 188, h: 68, title: 'Agent SDK / MCP Client', sublines: ['E2B / OpenSandbox SDK', 'K8s Sandbox Client'], tone: 'default' },
      { id: 'ex-tran', x: 270, y: 58, w: 204, h: 68, title: 'Vsock / PodTunnel 传输', sublines: ['Firecracker/libkrun Vsock', 'gRPC / HTTP2 Connect'], tone: 'primary' },
      { id: 'ex-dae', x: 522, y: 58, w: 206, h: 68, title: 'Guest Daemon 核心服务', sublines: ['envd · execd · agentd', 'kata-agent (ttrpc)'], tone: 'forest' },
      { id: 'ex-jup', x: 770, y: 58, w: 156, h: 68, title: '代码解释器 & PTY', sublines: ['Jupyter Kernel Session', 'WebSocket 交互终端'], tone: 'terracotta' },
      { id: 'ex-mon', x: 270, y: 182, w: 458, h: 68, title: '资源采集、OOM 防护与时钟同步（Metrics / OOM Kill / Clock Sync）', sublines: ['envd OOM 监听与 cgroup 指标上报 · 快照唤醒后自动执行 guest 时钟重校准'], tone: 'dark' },
    ],
    edges: [
      { from: 'ex-sdk', to: 'ex-tran', fromSide: 'right', toSide: 'left', label: 'API / SSE 请求', tone: 'primary' },
      { from: 'ex-tran', to: 'ex-dae', fromSide: 'right', toSide: 'left', label: '安全通道解包', tone: 'forest' },
      { from: 'ex-dae', to: 'ex-jup', fromSide: 'right', toSide: 'left', label: '有状态执行', tone: 'terracotta' },
      { from: 'ex-dae', to: 'ex-mon', fromSide: 'bottom', toSide: 'top', label: '健康心跳上报', tone: 'dark' },
    ],
  },
  control_plane: {
    id: 'sbx-sub-ctrl',
    title: '图 6：多租户控制面、空闲休眠回收与 Kubernetes 声明式编排架构',
    caption:
      '生产级沙箱平台需解决高并发突增与僵尸沙箱成本失控：通过 Orchestrator 集群调度、Idle Pause 空闲自动休眠、WriteBehind 缓存队列及 K8s SandboxTemplate / WarmPool / SandboxClaim 实现全自动化治理。',
    width: 960,
    height: 290,
    groups: [
      { id: 'sg-cp', x: 16, y: 18, w: 928, h: 254, label: 'API Gateway → 生命周期控制面与资源池化调度层', tone: 'forest' },
    ],
    nodes: [
      { id: 'cp-api', x: 34, y: 58, w: 188, h: 68, title: '统一 Lifecycle API', sublines: ['Create / Pause / Resume', 'OpenSandbox / E2B API'], tone: 'primary' },
      { id: 'cp-pool', x: 270, y: 58, w: 204, h: 68, title: 'WarmPool & Claim 调度', sublines: ['SandboxClaimController', '缓存滞后重试与互斥认领'], tone: 'forest' },
      { id: 'cp-idle', x: 522, y: 58, w: 204, h: 68, title: 'Idle Pause 空闲休眠', sublines: ['idle_pause/sweeper.py', 'TTL 自动续期与释放'], tone: 'terracotta' },
      { id: 'cp-node', x: 768, y: 58, w: 158, h: 68, title: '宿主机 NodeAgent', sublines: ['e2b orchestrator', 'OpenSandbox nodeagent'], tone: 'dark' },
      { id: 'cp-obs', x: 270, y: 182, w: 456, h: 68, title: '可观测性与审计隔离（OTel Metrics + eBPF Audit + Drop Telemetry）', sublines: ['追踪沙箱冷启耗时、UFFD 命中率、出站阻断遥测与多租户资源配额'], tone: 'default' },
    ],
    edges: [
      { from: 'cp-api', to: 'cp-pool', fromSide: 'right', toSide: 'left', label: '模板认领', tone: 'forest' },
      { from: 'cp-pool', to: 'cp-idle', fromSide: 'right', toSide: 'left', label: '租约托管', tone: 'terracotta' },
      { from: 'cp-idle', to: 'cp-node', fromSide: 'right', toSide: 'left', label: '下发创建/冻结', tone: 'dark' },
      { from: 'cp-idle', to: 'cp-obs', fromSide: 'bottom', toSide: 'top', label: '遥测采集', dashed: true, tone: 'primary' },
    ],
  },
};

export const SANDBOX_FLOW_DIAGRAMS: Record<string, DiagramSpec> = {
  firecracker: {
    id: 'sbx-fw-firecracker',
    title: 'Firecracker 架构流：Jailer 双层加固 + 极简 VirtIO VMM + 内存快照恢复',
    caption: '对应源码 src/jailer/src/chroot.rs、src/vmm/src/builder.rs 与 persist.rs：通过 Jailer 执行 pivot_root、cgroup 与 seccomp BPF 限制，单 VM 仅模拟最少 VirtIO 设备，支持毫秒级内存快照与差异导出。',
    width: 920,
    height: 260,
    groups: [
      { id: 'g-fc', x: 16, y: 16, w: 888, h: 228, label: 'Firecracker MicroVM Architecture (Rust / Linux KVM)', tone: 'blue' },
    ],
    nodes: [
      { id: 'fc-j', x: 34, y: 66, w: 188, h: 66, title: 'Jailer 安全加固层', sublines: ['pivot_root + CLONE_NEWNS', 'cgroup & rlimit 降权启动'], tone: 'warn' },
      { id: 'fc-vmm', x: 270, y: 66, w: 194, h: 66, title: 'Rust KVM VMM 主进程', sublines: ['builder.rs · seccompiler', '静态编译 Seccomp 白名单'], tone: 'primary' },
      { id: 'fc-dev', x: 512, y: 66, w: 188, h: 66, title: '极简 VirtIO 设备层', sublines: ['virtio-net / blk / vsock', 'balloon 内存动态回收'], tone: 'forest' },
      { id: 'fc-snap', x: 744, y: 66, w: 144, h: 66, title: 'Snapshot 引擎', sublines: ['vmstate + mem', 'UFFD / Diff 快照'], tone: 'dark' },
      { id: 'fc-api', x: 270, y: 170, w: 430, h: 56, title: 'MMDS 元数据服务 + RateLimiter 令牌桶限速', sublines: ['单实例约 ~5MB 内存底噪、~125ms 冷启动，支撑高密度 Serverles 与 E2B'], tone: 'default' },
    ],
    edges: [
      { from: 'fc-j', to: 'fc-vmm', fromSide: 'right', toSide: 'left', label: '受限拉起', tone: 'warn' },
      { from: 'fc-vmm', to: 'fc-dev', fromSide: 'right', toSide: 'left', label: 'I/O 模拟', tone: 'forest' },
      { from: 'fc-dev', to: 'fc-snap', fromSide: 'right', toSide: 'left', label: '状态持久化', tone: 'dark' },
      { from: 'fc-vmm', to: 'fc-api', fromSide: 'bottom', toSide: 'top', label: 'Unix Socket API', tone: 'primary' },
    ],
  },
  gvisor: {
    id: 'sbx-fw-gvisor',
    title: 'gVisor (runsc) 架构流：Sentry 用户态内核拦截 + Gofer VFS + Netstack 网络栈',
    caption: '对应源码 runsc/boot/loader.go、pkg/sentry/fsimpl/gofer 与 pkg/tcpip/stack：无需 KVM 嵌套虚拟化，由 Go 编写的 Sentry 截获并仿真 Linux Syscall，配合 Gofer 文件代理与纯用户态 Netstack 隔绝宿主机内核。',
    width: 920,
    height: 260,
    groups: [
      { id: 'g-gv', x: 16, y: 16, w: 888, h: 228, label: 'gVisor Application Kernel (OCI Runtime: runsc)', tone: 'blue' },
    ],
    nodes: [
      { id: 'gv-app', x: 34, y: 66, w: 184, h: 66, title: '不可信 Agent 进程', sublines: ['Python / Node / Shell', '发出标准 Linux Syscalls'], tone: 'default' },
      { id: 'gv-sen', x: 268, y: 66, w: 200, h: 66, title: 'Sentry 用户态内核', sublines: ['Systrap / KVM Platform', '截获并独立实现 ~260+ 调用'], tone: 'primary' },
      { id: 'gv-gof', x: 518, y: 66, w: 184, h: 66, title: 'Gofer 文件系统代理', sublines: ['Lisafs 协议安全越界检查', '隔离宿主机磁盘与 /proc'], tone: 'forest' },
      { id: 'gv-net', x: 746, y: 66, w: 142, h: 66, title: 'gVisor Netstack', sublines: ['用户态 TCP/IP 栈', '内置 iptables 防火墙'], tone: 'terracotta' },
      { id: 'gv-host', x: 268, y: 170, w: 434, h: 56, title: '宿主机最小化系统调用白名单 + Save/Restore 检查点', sublines: ['Sentry 对宿主机仅发起受限约 68 个 Syscall，广泛用于 Modal 与 GKE Sandbox'], tone: 'dark' },
    ],
    edges: [
      { from: 'gv-app', to: 'gv-sen', fromSide: 'right', toSide: 'left', label: 'Systrap 拦截', tone: 'primary' },
      { from: 'gv-sen', to: 'gv-gof', fromSide: 'right', toSide: 'left', label: '文件 VFS RPC', tone: 'forest' },
      { from: 'gv-sen', to: 'gv-net', fromSide: 'right', toSide: 'bottom', label: '包转发', tone: 'terracotta', route: 'ortho-hv' },
      { from: 'gv-sen', to: 'gv-host', fromSide: 'bottom', toSide: 'top', label: '最小宿主调用', tone: 'dark' },
    ],
  },
  kata: {
    id: 'sbx-fw-kata',
    title: 'Kata Containers 架构流：runtime-rs Shim + Dragonball/CH VMM + kata-agent',
    caption: '对应源码 src/runtime-rs/crates/runtimes、hypervisor/dragonball 与 agent/src/kata：遵循 K8s CRI 与 OCI 标准，用独立轻量虚拟机包裹每个 Pod，内部通过 Hybrid-Vsock 连接 kata-agent 执行容器。',
    width: 920,
    height: 260,
    groups: [
      { id: 'g-kt', x: 16, y: 16, w: 888, h: 228, label: 'Kata Containers CRI Runtime (containerd-shim-kata-v2 / runtime-rs)', tone: 'forest' },
    ],
    nodes: [
      { id: 'kt-cri', x: 34, y: 66, w: 184, h: 66, title: 'Kubelet / containerd', sublines: ['RuntimeClass: kata', '标准 OCI Spec 生命周期'], tone: 'default' },
      { id: 'kt-rs', x: 268, y: 66, w: 196, h: 66, title: 'runtime-rs 控制核心', sublines: ['crates/resource 资源编排', 'crates/persist 热升级持久化'], tone: 'primary' },
      { id: 'kt-db', x: 514, y: 66, w: 190, h: 66, title: 'Dragonball / CH VMM', sublines: ['内置轻量 VMM 或 Cloud-HV', 'virtio-fs / block / vfio 直通'], tone: 'forest' },
      { id: 'kt-ag', x: 748, y: 66, w: 140, h: 66, title: 'kata-agent', sublines: ['Hybrid-Vsock ttrpc', 'Guest 内拉起容器'], tone: 'dark' },
      { id: 'kt-gpu', x: 268, y: 170, w: 436, h: 56, title: '机密计算（TDX / SEV-SNP）与 GPU VFIO 透传支持', sublines: ['在硬件隔离基础上兼顾 K8s 原生 CNI 网络、CSI 存储卷与 AI 算力透传'], tone: 'terracotta' },
    ],
    edges: [
      { from: 'kt-cri', to: 'kt-rs', fromSide: 'right', toSide: 'left', label: 'CRI Shim v2', tone: 'primary' },
      { from: 'kt-rs', to: 'kt-db', fromSide: 'right', toSide: 'left', label: '启动 VM', tone: 'forest' },
      { from: 'kt-db', to: 'kt-ag', fromSide: 'right', toSide: 'left', label: 'ttrpc 控制', tone: 'dark' },
      { from: 'kt-db', to: 'kt-gpu', fromSide: 'bottom', toSide: 'top', label: 'VFIO / 机密计算', tone: 'terracotta' },
    ],
  },
  libkrun: {
    id: 'sbx-fw-libkrun',
    title: 'libkrun 架构流：C 动态库嵌合 VMM + KVM/HVF 跨平台 + Virtio-fs + TSI 无网卡穿透',
    caption: '对应源码 src/libkrun/src/lib.rs、src/devices/src/virtio/fs 与 hvf/src/lib.rs：以 libkrun.so/.dylib 库形式被任意语言嵌入，在 Linux KVM 与 macOS Apple Silicon 上以库函数形态直接拉起 MicroVM。',
    width: 920,
    height: 260,
    groups: [
      { id: 'g-lk', x: 16, y: 16, w: 888, h: 228, label: 'libkrun Embeddable Hypervisor Library (C ABI + KVM / Apple HVF / WHP)', tone: 'terracotta' },
    ],
    nodes: [
      { id: 'lk-host', x: 34, y: 66, w: 184, h: 66, title: '宿主进程直接调用', sublines: ['krun_create_ctx() C ABI', 'Rust / Go / CLI 零守护进程'], tone: 'primary' },
      { id: 'lk-vmm', x: 268, y: 66, w: 194, h: 66, title: 'libkrunfw 内核绑定', sublines: ['Linux KVM / macOS HVF', '内置微内核镜像极速启动'], tone: 'terracotta' },
      { id: 'lk-fs', x: 512, y: 66, w: 190, h: 66, title: 'Virtio-fs 文件共享', sublines: ['devices/virtio/fs/device.rs', '零镜像打包直挂宿主机目录'], tone: 'forest' },
      { id: 'lk-tsi', x: 746, y: 66, w: 142, h: 66, title: 'TSI 无网卡流透传', sublines: ['Vsock 透明映射 AF_INET', '无需 TUN/TAP 权限'], tone: 'dark' },
      { id: 'lk-init', x: 268, y: 170, w: 434, h: 56, title: '进程即虚拟机范式（One Process = One MicroVM）+ Nitro Enclave', sublines: ['为 microsandbox 与 Podman Desktop 提供零后台 Daemon 的跨平台本地强隔离'], tone: 'default' },
    ],
    edges: [
      { from: 'lk-host', to: 'lk-vmm', fromSide: 'right', toSide: 'left', label: 'C API 配置', tone: 'primary' },
      { from: 'lk-vmm', to: 'lk-fs', fromSide: 'right', toSide: 'left', label: '共享目录', tone: 'forest' },
      { from: 'lk-fs', to: 'lk-tsi', fromSide: 'right', toSide: 'left', label: 'Socket 代理', tone: 'dark' },
      { from: 'lk-vmm', to: 'lk-init', fromSide: 'bottom', toSide: 'top', label: '进入 Guest', tone: 'terracotta' },
    ],
  },
  e2b: {
    id: 'sbx-fw-e2b',
    title: 'E2B 架构流：Template Builder + Firecracker Orchestrator + UFFD 懒加载 + Envd',
    caption: '对应 e2b-dev/runtime 源码 packages/orchestrator/pkg/sandbox/uffd 与 envd/internal/api：用 Firecracker 结合 Linux userfaultfd 实现 150ms 级模板拉起与 Pause/Resume 状态快照，Guest 内 envd 守护进程托管代码与终端。',
    width: 920,
    height: 270,
    groups: [
      { id: 'g-e2b', x: 16, y: 16, w: 888, h: 238, label: 'E2B Cloud Sandbox Stack (API · Orchestrator · Firecracker · Envd)', tone: 'blue' },
    ],
    nodes: [
      { id: 'e2b-sdk', x: 34, y: 66, w: 184, h: 66, title: 'E2B SDK / API 网关', sublines: ['Sandbox.create / pause', 'client-proxy 路由至节点'], tone: 'default' },
      { id: 'e2b-orch', x: 268, y: 66, w: 196, h: 66, title: 'Orchestrator 编排器', sublines: ['sandbox/uffd/uffd.go', '内存缺页预取与 NBD 块映射'], tone: 'primary' },
      { id: 'e2b-fc', x: 514, y: 66, w: 188, h: 66, title: 'Firecracker + 防火墙', sublines: ['network/firewall.go', 'NetNS + nftables 阻断内网'], tone: 'forest' },
      { id: 'e2b-envd', x: 746, y: 66, w: 142, h: 66, title: 'Guest envd 守护', sublines: ['PostFsfreeze 落盘', 'ConnectRPC 命令流'], tone: 'terracotta' },
      { id: 'e2b-snap', x: 268, y: 174, w: 434, h: 58, title: 'Template Cache + CoW Diff 增量导出（BeginCoWExport）', sublines: ['Pause 前先通过 envd 冻结 Rootfs，再对脏页位图做 CoW 增量快照上传对象存储'], tone: 'dark' },
    ],
    edges: [
      { from: 'e2b-sdk', to: 'e2b-orch', fromSide: 'right', toSide: 'left', label: '创建/唤醒', tone: 'primary' },
      { from: 'e2b-orch', to: 'e2b-fc', fromSide: 'right', toSide: 'left', label: '恢复 Snapshot', tone: 'forest' },
      { from: 'e2b-fc', to: 'e2b-envd', fromSide: 'right', toSide: 'left', label: 'RPC 控制', tone: 'terracotta' },
      { from: 'e2b-orch', to: 'e2b-snap', fromSide: 'bottom', toSide: 'top', label: 'CoW 差分快照', tone: 'dark' },
      { from: 'e2b-envd', to: 'e2b-snap', fromSide: 'bottom', toSide: 'right', label: 'FIFREEZE 一致性', dashed: true, tone: 'terracotta', route: 'ortho-vh' },
    ],
  },
  opensandbox: {
    id: 'sbx-fw-opensandbox',
    title: 'OpenSandbox 架构流：多后端生命周期面 + MITM 凭据保险库 + Bwrap/Execd',
    caption: '对应源码 server/opensandbox_server、components/egress 与 components/execd：将 Docker/K8s/MicroVM 抽象为统一生命周期 API，突出特点是出站侧 Active Credential Vault 密钥代填与 execd 内层 Bubblewrap+Jupyter 引擎。',
    width: 920,
    height: 270,
    groups: [
      { id: 'g-os', x: 16, y: 16, w: 888, h: 238, label: 'OpenSandbox Multi-Tier Sandbox Control Plane & Security Sidecars', tone: 'forest' },
    ],
    nodes: [
      { id: 'os-srv', x: 34, y: 66, w: 186, h: 66, title: 'Server & Idle Sweeper', sublines: ['lifecycle.py · idle_pause', 'Docker / K8s / E2B-Shim'], tone: 'primary' },
      { id: 'os-exec', x: 270, y: 66, w: 196, h: 66, title: 'execd 隔离与执行引擎', sublines: ['isolation/bwrap.go + seccomp', 'Jupyter + WebSocket PTY'], tone: 'forest' },
      { id: 'os-egr', x: 516, y: 66, w: 190, h: 66, title: 'Egress MITM + 凭据库', sublines: ['credential_vault_active.go', '动态政策同步与密钥代填'], tone: 'warn' },
      { id: 'os-ing', x: 748, y: 66, w: 140, h: 66, title: 'Ingress & K8s', sublines: ['BatchSandbox CRD', 'SandBoxSnapshot 池'], tone: 'dark' },
      { id: 'os-fs', x: 270, y: 174, w: 436, h: 58, title: 'MergedView Overlay 暂存写 + eBPF 审计遥测（drop_telemetry）', sublines: ['支持 Code / Browser / Desktop 多重运行时，兼顾 E2B 协议兼容与强企业合规审计'], tone: 'terracotta' },
    ],
    edges: [
      { from: 'os-srv', to: 'os-exec', fromSide: 'right', toSide: 'left', label: '生命周期指令', tone: 'primary' },
      { from: 'os-exec', to: 'os-egr', fromSide: 'right', toSide: 'left', label: '出站拦截/鉴权', tone: 'warn' },
      { from: 'os-srv', to: 'os-ing', fromSide: 'top', toSide: 'top', label: '集群池调度', dashed: true, tone: 'dark', route: 'curve-top', curveOffset: 26 },
      { from: 'os-exec', to: 'os-fs', fromSide: 'bottom', toSide: 'top', label: 'StagedWrite 暂存', tone: 'terracotta' },
    ],
  },
  microsandbox: {
    id: 'sbx-fw-microsandbox',
    title: 'microsandbox 架构流：libkrun 微虚机 + CapturePipeline 增量快照 + DNS 策略引擎',
    caption: '对应源码 crates/runtime/lib/checkpoint、crates/agentd 与 crates/network/lib/engine/dns：全栈 Rust 实现自托管强隔离沙箱，内置 32MB 内存对象打包快照、用户态 DNS/HTTP 策略引擎与开箱即用 MCP 服务。',
    width: 920,
    height: 270,
    groups: [
      { id: 'g-msb', x: 16, y: 16, w: 888, h: 238, label: 'microsandbox Self-Hosted Runtime (Rust · libkrun · OCI · MCP)', tone: 'terracotta' },
    ],
    nodes: [
      { id: 'msb-cli', x: 34, y: 66, w: 184, h: 66, title: 'CLI / SDK / MCP 入口', sublines: ['Sandboxfile 声明环境', 'Linux / macOS 一致体验'], tone: 'default' },
      { id: 'msb-run', x: 268, y: 66, w: 196, h: 66, title: 'Runtime + libkrun VMM', sublines: ['msb_krun 硬件虚拟化', 'OCI Rootfs 本地拉取直跑'], tone: 'primary' },
      { id: 'msb-ag', x: 514, y: 66, w: 186, h: 66, title: 'agentd 客体守护进程', sublines: ['vsock 通道 · mount_checkpoint', 'snapshot_patch 快速唤醒'], tone: 'forest' },
      { id: 'msb-net', x: 744, y: 66, w: 144, h: 66, title: '用户态网络引擎', sublines: ['DNS 拦截 & 策略', 'HTTP Deny 防护'], tone: 'warn' },
      { id: 'msb-ckpt', x: 268, y: 174, w: 432, h: 58, title: 'MemoryObjectSink 32MB 内存打包 + Mobility 跨节点迁移', sublines: ['crates/runtime/lib/checkpoint 实现并行压缩落盘，支持挂起恢复与开发态秒级调试'], tone: 'dark' },
    ],
    edges: [
      { from: 'msb-cli', to: 'msb-run', fromSide: 'right', toSide: 'left', label: '启动微虚机', tone: 'primary' },
      { from: 'msb-run', to: 'msb-ag', fromSide: 'right', toSide: 'left', label: 'Vsock 控制', tone: 'forest' },
      { from: 'msb-ag', to: 'msb-net', fromSide: 'right', toSide: 'left', label: '网络策略路由', tone: 'warn' },
      { from: 'msb-run', to: 'msb-ckpt', fromSide: 'bottom', toSide: 'top', label: '异步抓取内存对象', tone: 'dark' },
    ],
  },
  'k8s-agent-sandbox': {
    id: 'sbx-fw-k8s',
    title: 'K8s Agent Sandbox 架构流：SandboxTemplate + WarmPool 预热池 + Claim 秒级认领',
    caption: '对应 kubernetes-sigs/agent-sandbox 源码 api/v1beta1、extensions/controllers 与 clients/go/sandbox：通过 Kubernetes SIG 标准 CRD 管理有状态单例沙箱，利用 SandboxWarmPool 预先维持 gVisor/Kata 热 Pod 消除冷启。',
    width: 920,
    height: 270,
    groups: [
      { id: 'g-k8s', x: 16, y: 16, w: 888, h: 238, label: 'Kubernetes SIG Agent Sandbox Control Plane (CRDs & Controllers)', tone: 'blue' },
    ],
    nodes: [
      { id: 'k8s-tpl', x: 34, y: 66, w: 184, h: 66, title: 'SandboxTemplate', sublines: ['RuntimeClass: gvisor/kata', 'PVC 持久卷模板定义'], tone: 'default' },
      { id: 'k8s-wp', x: 268, y: 66, w: 196, h: 66, title: 'SandboxWarmPool', sublines: ['warmpool_controller.go', '预拉起待命 Pod 与副本预期'], tone: 'forest' },
      { id: 'k8s-clm', x: 514, y: 66, w: 188, h: 66, title: 'SandboxClaim 认领', sublines: ['sandboxclaim_controller.go', '互斥绑定热 Pod + TTL 过期'], tone: 'primary' },
      { id: 'k8s-sbx', x: 746, y: 66, w: 142, h: 66, title: 'Sandbox CRD 实例', sublines: ['稳定 Service DNS', '休眠(0副本)保 PVC'], tone: 'dark' },
      { id: 'k8s-gw', x: 268, y: 174, w: 434, h: 58, title: 'SandboxRouter + Gateway / PodTunnel 安全数据面访问', sublines: ['clients/go/sandbox 通过 Gateway 或 In-Cluster 隧道直连，配合 WriteBehind 队列防抖调谐'], tone: 'terracotta' },
    ],
    edges: [
      { from: 'k8s-tpl', to: 'k8s-wp', fromSide: 'right', toSide: 'left', label: '模版预热', tone: 'forest' },
      { from: 'k8s-wp', to: 'k8s-clm', fromSide: 'right', toSide: 'left', label: '亚秒级摘取', tone: 'primary' },
      { from: 'k8s-clm', to: 'k8s-sbx', fromSide: 'right', toSide: 'left', label: '移交所有权', tone: 'dark' },
      { from: 'k8s-sbx', to: 'k8s-gw', fromSide: 'bottom', toSide: 'right', label: '稳定路由', dashed: true, tone: 'terracotta', route: 'ortho-vh' },
    ],
  },
};
