export type SandboxSubsystemImplementationKey =
  | 'isolation'
  | 'snapshot'
  | 'filesystem'
  | 'network_egress'
  | 'exec_protocol'
  | 'control_plane';

export interface SandboxCodeImplementationDetail {
  subsystem: SandboxSubsystemImplementationKey;
  subsystemLabel: string;
  sourceFiles: string;
  coreSymbols: string;
  mechanism: string;
  codeExcerpt: string;
}

export const SANDBOX_SUBSYSTEM_IMPLEMENTATION_TABS: {
  key: SandboxSubsystemImplementationKey;
  label: string;
  shortDesc: string;
}[] = [
  { key: 'isolation', label: '内核隔离与逃逸防护', shortDesc: 'KVM / Sentry / Seccomp / Jailer' },
  { key: 'snapshot', label: '快照克隆与冷启动', shortDesc: 'UFFD / Pause-Resume / WarmPool' },
  { key: 'filesystem', label: '文件系统与持久化', shortDesc: 'NBD / Gofer / Virtio-fs / PVC' },
  { key: 'network_egress', label: '网络出站与凭据代理', shortDesc: 'nftables / MITM Vault / TSI' },
  { key: 'exec_protocol', label: '执行守护与终端协议', shortDesc: 'envd / execd / agentd / ttrpc' },
  { key: 'control_plane', label: '控制面调度与扩缩容', shortDesc: 'Orchestrator / IdleSweeper / CRD' },
];

export const SANDBOX_CODE_IMPLEMENTATIONS: Record<string, SandboxCodeImplementationDetail[]> = {
  firecracker: [
    {
      subsystem: 'isolation',
      subsystemLabel: '内核隔离与逃逸防护',
      sourceFiles: 'src/jailer/src/chroot.rs · src/seccompiler/src/lib.rs · src/firecracker/src/seccomp.rs',
      coreSymbols: 'chroot() · CLONE_NEWNS · compile_bpf · SeccompLevel',
      mechanism:
        '生产部署时先由 Jailer 执行 unshare(CLONE_NEWNS)+pivot_root 剥离宿主机根目录、挂载只读 cgroup 与 UID/GID 降权；随后 VMM 内核按线程角色静态编译极简 Seccomp BPF 白名单，仅允许 KVM ioctl 与必要 I/O 调用。',
      codeExcerpt: `// src/jailer/src/chroot.rs
pub fn chroot(path: &Path) -> Result<(), JailerError> {
    SyscallReturnCode(unsafe { libc::unshare(libc::CLONE_NEWNS) })
        .into_empty_result()
        .map_err(JailerError::UnshareNewNs)?;
    // 切换挂载传播为 SLAVE 后 pivot_root 彻底卸载 old_root
}`,
    },
    {
      subsystem: 'snapshot',
      subsystemLabel: '快照克隆与冷启动',
      sourceFiles: 'src/vmm/src/persist.rs · src/snapshot-editor/src/edit_memory.rs · src/vmm/src/vmm_config/snapshot.rs',
      coreSymbols: 'MicrovmState · create_snapshot · restore_from_snapshot · Uffd',
      mechanism:
        '暂停所有 vCPU 并序列化设备状态与架构寄存器为 vmstate 文件，将 Guest 物理内存导出为全量/差分 mem 文件；恢复时原生支持通过 Linux userfaultfd (UFFD) 注册外部缺页处理器实现亚秒级懒加载唤醒。',
      codeExcerpt: `// src/vmm/src/persist.rs
use userfaultfd::{FeatureFlags, Uffd, UffdBuilder};
// Defines MicrovmState & snapshot/restore entrypoints
// 支持 SnapshotType::Full 与 SnapshotType::Diff 增量脏页快照，配合 snapshot-editor 离线重写`,
    },
    {
      subsystem: 'filesystem',
      subsystemLabel: '文件系统与持久化',
      sourceFiles: 'src/vmm/src/devices/virtio/block/device.rs · src/vmm/src/vmm_config/drive.rs · src/vmm/src/rate_limiter/mod.rs',
      coreSymbols: 'VirtioBlock · BlockDeviceConfig · RateLimiter',
      mechanism:
        '摒弃复杂块格式模拟，通过轻量 VirtIO-Block 直通宿主机 ext4 镜像文件，支持 io_uring 异步引擎、只读 Rootfs 与多附加盘挂载，并用令牌桶 RateLimiter 严格限制 IOPS 与磁盘带宽防 I/O 噪声邻居。',
      codeExcerpt: `// src/vmm/src/vmm_config/drive.rs & rate_limiter/mod.rs
// BlockDeviceConfig: drive_id / path_on_host / is_root_device / is_read_only
// 配合 RateLimiter 令牌桶限制 ops/s 与 bytes/s，杜绝单个沙箱打满宿主机磁盘带宽`,
    },
    {
      subsystem: 'network_egress',
      subsystemLabel: '网络出站与凭据代理',
      sourceFiles: 'src/vmm/src/devices/virtio/net/device.rs · src/vmm/src/mmds/persist.rs · src/vmm/src/vmm_config/net.rs',
      coreSymbols: 'Net · Tap · MmdsConfig · RateLimiter',
      mechanism:
        '通过 VirtIO-Net 绑定宿主机独立的 TAP 网卡，由上层编排器结合 NetNS/nftables 控制出入站；MMDS 服务在 VMM 内部拦截 169.254.169.254 请求并走 TCP/IP 栈校验，杜绝元数据泄露。',
      codeExcerpt: `// src/vmm/src/devices/virtio/net/device.rs
// 仅保留精简 VirtIO-Net 与 TAP 设备对接，带宽由 rx_rate_limiter / tx_rate_limiter 限流
// Guest 访问 MMDS (169.254.169.254) 由 VMM 内部哑元响应，不接触宿主机真实公有云 IMDS`,
    },
    {
      subsystem: 'exec_protocol',
      subsystemLabel: '执行守护与终端协议',
      sourceFiles: 'src/vmm/src/devices/virtio/vsock/device.rs · src/vmm/src/rpc_interface.rs · src/vmm/src/vmm_config/vsock.rs',
      coreSymbols: 'Vsock · VsockUnixBackend · VmmAction',
      mechanism:
        '不内置 SSH 或 Exec 守护进程，而是提供高性能 VirtIO-Vsock 设备桥接 Guest Socket 与宿主机 Unix Domain Socket（uds_path），供上层如 E2B envd 建立零网络依赖的安全控制通道。',
      codeExcerpt: `// src/vmm/src/devices/virtio/vsock/device.rs
// 通过 Virtio-Vsock 将 Guest 内 CID/Port 透明多路复用到宿主机 Unix Socket
// 即使彻底切断沙箱 TAP 网卡，宿主控制面仍可通过 Vsock 与 Guest 内执行守护通信`,
    },
    {
      subsystem: 'control_plane',
      subsystemLabel: '控制面调度与扩缩容',
      sourceFiles: 'src/vmm/src/builder.rs · src/vmm/src/devices/virtio/balloon/device.rs · src/vmm/src/vmm_config/balloon.rs',
      coreSymbols: 'build_microvm_for_boot · Balloon · ApiServer',
      mechanism:
        'Firecracker 本身定位为单 VM VMM 进程，对外暴露轻量 Unix Socket REST API（instance-actions/snapshot/balloon）；支持 VirtIO-Balloon 动态回收空闲 Guest 内存，集群池化调度交给 Nomad/K8s/Orchestrator。',
      codeExcerpt: `// src/vmm/src/builder.rs & devices/virtio/balloon/device.rs
// 单进程独占单微虚机，启动耗时 ~125ms、VMM 内存开销 <5MB
// Balloon 气球驱动支持运行时按统计指标热缩容未使用的 Guest 内存页`,
    },
  ],
  gvisor: [
    {
      subsystem: 'isolation',
      subsystemLabel: '内核隔离与逃逸防护',
      sourceFiles: 'runsc/boot/loader.go · pkg/sentry/syscalls/linux/linux64.go · pkg/sentry/kernel/kernel.go',
      coreSymbols: 'Loader · Linux64 · Systrap · Task',
      mechanism:
        '采用“应用态内核”路线：Go 实现的 Sentry 截获容器内进程发起的 Linux 系统调用（支持 Systrap/KVM 平台），在用户态独立模拟进程、内存与信号表，对宿主机仅发起极少白名单 Seccomp 系统调用。',
      codeExcerpt: `// pkg/sentry/syscalls/linux/linux64.go
// Linux64 syscall table intercepts guest syscalls in Sentry user-space kernel
// 宿主机内内核无需面对 300+ 高危容器 syscall（如 io_uring/bpf/userfaultfd）的直接攻击`,
    },
    {
      subsystem: 'snapshot',
      subsystemLabel: '快照克隆与冷启动',
      sourceFiles: 'runsc/cmd/checkpoint.go · runsc/boot/fscheckpoint.go · runsc/boot/restore.go',
      coreSymbols: 'Checkpoint · Restore · fscheckpoint',
      mechanism:
        '支持无需外部 CRIU 的原生 Save/Restore：通过 runsc checkpoint 冻结 Sentry 内核状态、文件描述符与内存页并落盘为状态镜像，结合 fscheckpoint 恢复时可将冷启收敛至百毫秒级。',
      codeExcerpt: `// runsc/cmd/checkpoint.go & runsc/boot/restore.go
// runsc checkpoint <container> --image-path=... 将 Sentry 内核与内存完整序列化
// runsc restore 直接从镜像重建应用态内核，无需重启 Guest Kernel`,
    },
    {
      subsystem: 'filesystem',
      subsystemLabel: '文件系统与持久化',
      sourceFiles: 'pkg/sentry/fsimpl/gofer/gofer.go · pkg/sentry/fsimpl/overlay/overlay.go · pkg/sentry/fsimpl/tmpfs/tmpfs.go',
      coreSymbols: 'filesystem · getOrCreateInode · Lisafs',
      mechanism:
        '容器内进程无法直接调用宿主机 openat() 访问磁盘，所有文件 I/O 需经 Sentry VFS 层转发给独立进程 Gofer（通过 Lisafs 协议或受限 Directfs），天然拦截路径穿越、符号链接逃逸与任意设备挂载。',
      codeExcerpt: `// pkg/sentry/fsimpl/gofer/gofer.go
// func (fs *filesystem) getOrCreateInode(inoKey inoKey, ...) *inode
// 容器所有文件访问经由 Gofer 独立进程代理，结合 OverlayFs 实现可写沙箱暂存层`,
    },
    {
      subsystem: 'network_egress',
      subsystemLabel: '网络出站与凭据代理',
      sourceFiles: 'pkg/tcpip/stack/iptables.go · pkg/tcpip/stack/conntrack.go · runsc/boot/network.go',
      coreSymbols: 'Stack · IPTables · ConnTrack',
      mechanism:
        '内置用纯 Go 从零编写的用户态 TCP/IP 网络栈 Netstack：所有 Socket 数据包均在 Sentry 用户态完成协议解析与 iptables/conntrack 规则校验，彻底隔离宿主机内核网络协议栈漏洞与 Raw Socket 嗅探。',
      codeExcerpt: `// pkg/tcpip/stack/iptables.go
// gVisor Netstack 在用户态完整实现 IPv4/IPv6/TCP/UDP/iptables，不经过宿主机内核路由表
// 即使沙箱内进程获得 root 权限伪造数据包，也无法探测宿主机内核网络状态`,
    },
    {
      subsystem: 'exec_protocol',
      subsystemLabel: '执行守护与终端协议',
      sourceFiles: 'pkg/sentry/control/proc.go · pkg/sentry/control/lifecycle.go · runsc/cmd/exec.go',
      coreSymbols: 'Proc · Lifecycle · Exec',
      mechanism:
        '通过 runsc control Unix Socket RPC 直接控制 Sentry 内的进程树（Exec、Signal、TTY 注入及指标采样），全面兼容标准 OCI runc exec 与 Kubernetes CRI 终端流协议。',
      codeExcerpt: `// pkg/sentry/control/proc.go & runsc/cmd/exec.go
// 通过 Sentry Control Server 直接在用户态内核拉起子进程与绑定 PTY，无需在镜像中预装守护进程`,
    },
    {
      subsystem: 'control_plane',
      subsystemLabel: '控制面调度与扩缩容',
      sourceFiles: 'runsc/container/container.go · runsc/cmd/create.go · pkg/sentry/control/metrics.go',
      coreSymbols: 'Container · Create · RuntimeClass: gvisor',
      mechanism:
        '作为标准 OCI 运行时（runsc / containerd-shim-runsc-v1），零修改无缝嵌入 Kubernetes RuntimeClass、Cloud Run 与 Modal 调度池，在无 KVM 嵌套权限的公有云普通虚拟机内即可规模化跑强隔离沙箱。',
      codeExcerpt: `// runsc/container/container.go
// 完全兼容 OCI runtime-spec 与 CRI：K8s 节点安装 runsc 后，Pod 指定 runtimeClassName: gvisor 即可启用`,
    },
  ],
  kata: [
    {
      subsystem: 'isolation',
      subsystemLabel: '内核隔离与逃逸防护',
      sourceFiles: 'src/runtime-rs/crates/hypervisor/src/dragonball/inner.rs · src/runtime-rs/crates/hypervisor/src/dragonball/seccomp.rs · src/runtime-rs/crates/hypervisor/src/selinux.rs',
      coreSymbols: 'DragonballInner · seccomp · Selinux',
      mechanism:
        '新一代纯 Rust runtime-rs 内置轻量级 Dragonball VMM（或驱动 Cloud-Hypervisor / Firecracker），每个 Pod 拥有独立 Guest Linux 内核与 Seccomp/SELinux 保护，兼容 Intel TDX 与 AMD SEV-SNP 机密计算。',
      codeExcerpt: `// src/runtime-rs/crates/hypervisor/src/dragonball/inner.rs
pub struct DragonballInner { ... }
// 将 VMM 直接以库模式运行于 containerd shim 进程空间内，减少 IPC 跳数并支持独立 Seccomp 隔离`,
    },
    {
      subsystem: 'snapshot',
      subsystemLabel: '快照克隆与冷启动',
      sourceFiles: 'src/runtime-rs/crates/persist/src/sandbox_persist.rs · src/runtime-rs/crates/hypervisor/src/hypervisor_persist.rs · src/dragonball/src/device_manager/persist.rs',
      coreSymbols: 'SandboxState · HypervisorState · persist',
      mechanism:
        '支持 VMM 持久化与 runtime shim 热升级（persist crate），在配置 Dragonball/Firecracker 时可结合 VM Template 共享只读内核与内存映像，将 Pod 级微虚机启动压缩至亚秒级。',
      codeExcerpt: `// src/runtime-rs/crates/persist/src/sandbox_persist.rs
// 序列化 SandboxState 与设备拓扑，支持在不杀死正在运行的沙箱 VM 下在线升级宿主机 Shim`,
    },
    {
      subsystem: 'filesystem',
      subsystemLabel: '文件系统与持久化',
      sourceFiles: 'src/runtime-rs/crates/resource/src/block_device.rs · src/dragonball/src/device_manager/fs_dev_mgr.rs · src/dragonball/src/device_manager/blk_dev_mgr.rs',
      coreSymbols: 'BlockDevice · FsDeviceManager · virtio-fs',
      mechanism:
        '支持 virtio-fs 目录直通共享以及高性能 Virtio-Block / 块存储直通（配合 containerd devmapper 或 OverlayBD），兼容标准 Kubernetes PersistentVolumeClaim (PVC) 与 EmptyDir。',
      codeExcerpt: `// src/dragonball/src/device_manager/fs_dev_mgr.rs & blk_dev_mgr.rs
// 同时提供 virtio-fs（适合高频小文件共享）与 virtio-blk（适合块设备级隔离与高速构建）`,
    },
    {
      subsystem: 'network_egress',
      subsystemLabel: '网络出站与凭据代理',
      sourceFiles: 'src/runtime-rs/crates/hypervisor/src/device/tap.rs · src/dragonball/src/device_manager/net_dev_mgr.rs · src/runtime-rs/crates/resource/src/manager.rs',
      coreSymbols: 'Tap · NetDeviceManager · ResourceManager',
      mechanism:
        '完整对接 Kubernetes CNI 网络模型（TC/macvtap 将 Pod NetNS 流量透明桥接进 VM 的 Virtio-Net TAP 设备），因此可直接复用 Cilium / Calico NetworkPolicy 控制微虚机出站策略。',
      codeExcerpt: `// src/runtime-rs/crates/hypervisor/src/device/tap.rs
// 通过 macvtap / tc-redirect 将宿主机 CNI veth 网卡直连 VM Virtio-Net，复用 K8s 原生 NetworkPolicy`,
    },
    {
      subsystem: 'exec_protocol',
      subsystemLabel: '执行守护与终端协议',
      sourceFiles: 'src/runtime-rs/crates/agent/src/kata/agent.rs · src/runtime-rs/crates/agent/src/sock/hybrid_vsock.rs · src/runtime-rs/crates/service/src/sandbox_service.rs',
      coreSymbols: 'KataAgent · HybridVsock · SandboxService',
      mechanism:
        'Guest 内部运行轻量 Rust 版 kata-agent，通过 Hybrid-Vsock（兼容原生 virtio-vsock 与 Unix socket 多路复用）基于低内存占用的 ttrpc 协议接收容器启停、Exec 与流式终端请求。',
      codeExcerpt: `// src/runtime-rs/crates/agent/src/kata/agent.rs
// 通过 Hybrid-Vsock + ttrpc (而非重型 gRPC) 与 Guest 内的 kata-agent 通讯，显著降低代理内存底噪`,
    },
    {
      subsystem: 'control_plane',
      subsystemLabel: '控制面调度与扩缩容',
      sourceFiles: 'src/runtime-rs/crates/runtimes/src/manager.rs · src/runtime-rs/crates/service/src/manager.rs · src/runtime-rs/crates/resource/src/manager_inner.rs',
      coreSymbols: 'RuntimeHandlerManager · ServiceManager · VFIO GPU',
      mechanism:
        '作为 CNCF 毕业项目与 OpenContainers CRI 一等公民，无缝衔接 Kubernetes 与 K8s Agent Sandbox（RuntimeClass: kata），同时是少数在微虚机内支持 GPU VFIO 直通跑推理/训练任务的运行时。',
      codeExcerpt: `// src/runtime-rs/crates/runtimes/src/manager.rs
// 标准 containerd shim v2 实现，支持通过 K8s RuntimeClass 按 Pod 粒度选择 Dragonball/CH/QEMU + GPU VFIO`,
    },
  ],
  libkrun: [
    {
      subsystem: 'isolation',
      subsystemLabel: '内核隔离与逃逸防护',
      sourceFiles: 'src/libkrun/src/lib.rs · src/libkrun/src/vmm/linux/vstate.rs · src/libkrun/src/vmm/macos/vstate.rs · src/aws_nitro/src/lib.rs',
      coreSymbols: 'krun_create_ctx · VmState · HVF · AwsNitro',
      mechanism:
        '架构上与传统 VMM 截然不同：将 KVM（Linux）、Apple Hypervisor.framework（macOS ARM64）与 WHP（Windows）封装为纯 C ABI 动态库 libkrun，实现“一个宿主机进程直接内嵌一台微虚机”，无特权后台 Daemon。',
      codeExcerpt: `// src/libkrun/src/lib.rs
// 提供标准 C ABI (krun_create_ctx / krun_set_vm_config / krun_start_enter)
// 在 Linux 用 KVM、在 macOS Apple Silicon 原生调用 Hypervisor.framework 硬件加速`,
    },
    {
      subsystem: 'snapshot',
      subsystemLabel: '快照克隆与冷启动',
      sourceFiles: 'src/libkrun/src/vmm/builder.rs · src/libkrun/src/vmm/vmm_config/kernel_bundle.rs · src/libkrun/src/vmm/vmm_config/firmware.rs',
      coreSymbols: 'build_microvm · KernelBundle · libkrunfw',
      mechanism:
        '不模拟 BIOS/UEFI 与冗余 PCI 总线，由动态库携带预裁剪的极小 Linux 内核（libkrunfw），直接从内存映射跳过引导加载器启动 Guest init，冷启动仅数十至百毫秒；内存快照则由上层 microsandbox 协同实现。',
      codeExcerpt: `// src/libkrun/src/vmm/vmm_config/kernel_bundle.rs
// 直接将编译内嵌的微内核镜像 (libkrunfw) 加载进 Guest RAM 并跳转入口，省去传统 BIOS 启动耗时`,
    },
    {
      subsystem: 'filesystem',
      subsystemLabel: '文件系统与持久化',
      sourceFiles: 'src/devices/src/virtio/fs/device.rs · src/devices/src/virtio/fs/filesystem.rs · src/devices/src/virtio/fs/read_only.rs',
      coreSymbols: 'Fs · PassthroughFs · ReadOnlyFs · virtio-fs',
      mechanism:
        '核心亮点是开箱即用的跨平台 Virtio-fs 实现：无需预先制作 ext4/qcow2 磁盘镜像，可直接将宿主机本地代码仓库或 OCI 解压目录以目录透传或只读模式高效挂载进 MicroVM 根文件系统。',
      codeExcerpt: `// src/devices/src/virtio/fs/device.rs
// 内置高并发 Virtio-fs FUSE 服务，支持 Linux / macOS 将本地工作区零拷贝透传给沙箱 Guest`,
    },
    {
      subsystem: 'network_egress',
      subsystemLabel: '网络出站与凭据代理',
      sourceFiles: 'src/devices/src/virtio/net/device.rs · src/devices/src/virtio/vsock/muxer.rs · src/devices/src/virtio/net/tap.rs',
      coreSymbols: 'Net · VsockMuxer · TSI (Transparent Socket Impersonation)',
      mechanism:
        '除标准 Virtio-Net（TAP/passt）外，首创 TSI（透明 Socket 伪装）：截获 Guest 内标准 TCP/UDP Socket 调用并通过 Virtio-Vsock 在宿主机用户态重建连接，无需宿主机 Root/CAP_NET_ADMIN 即可安全上网并受限于上层代理。',
      codeExcerpt: `// src/devices/src/virtio/vsock/muxer.rs
// TSI 将 Guest 内 AF_INET socket 调用透明映射到宿主机 Vsock，无需创建虚拟网卡或特权网桥`,
    },
    {
      subsystem: 'exec_protocol',
      subsystemLabel: '执行守护与终端协议',
      sourceFiles: 'src/libkrun/src/api/payload.rs · src/libkrun/src/vmm/terminal.rs · src/devices/src/virtio/console/device.rs',
      coreSymbols: 'krun_set_exec · Console · Terminal',
      mechanism:
        '内置精简 Guest init（init/init.c）及交互式 Console/Serial 设备：调用 krun_set_exec() 即可在 MicroVM 启动后直接 exec 目标脚本或 agentd 守护进程，标准输入输出自动透传回调用进程。',
      codeExcerpt: `// src/libkrun/src/api/payload.rs
// krun_set_exec(ctx_id, exec_path, argv, envp) 允许宿主机进程把单条命令或 agentd 当作 VM 主进程运行`,
    },
    {
      subsystem: 'control_plane',
      subsystemLabel: '控制面调度与扩缩容',
      sourceFiles: 'src/libkrun/src/api/vmm_builder.rs · src/libkrun/src/vmm/resources.rs · src/devices/src/virtio/balloon/device.rs',
      coreSymbols: 'krun_start_enter · VmResources · Balloon',
      mechanism:
        '作为底层“库式 Hypervisor”（类似 SQLite 之于数据库），自身不维护多租户调度队列，而是赋能 Podman Machine、krunkit 以及 microsandbox 等工具直接把硬件级隔离嵌入 CLI 与 SDK 进程内。',
      codeExcerpt: `// src/libkrun/src/api/vmm_builder.rs
// 以“零守护进程动态库”形态被 Rust/Go/C 直接链接，消除跨进程 RPC 协调复杂度`,
    },
  ],
  e2b: [
    {
      subsystem: 'isolation',
      subsystemLabel: '内核隔离与逃逸防护',
      sourceFiles: 'packages/orchestrator/pkg/sandbox/fc/process.go · packages/orchestrator/pkg/sandbox/fc/config.go · packages/orchestrator/pkg/sandbox/cgroup',
      coreSymbols: 'Process · FirecrackerConfig · cgroup',
      mechanism:
        '每个 E2B Sandbox 严格对应一台独立 Firecracker MicroVM，隔离在宿主机独立 Linux Network Namespace、Cgroup 配额与 Chrooted 文件环境中，确保不可信 AI 生成的任意系统调用与提权操作不波及宿主集群。',
      codeExcerpt: `// packages/orchestrator/pkg/sandbox/fc/process.go
// 为每个沙箱拉起独立 Firecracker VMM 进程并注入 NetNS / KVM 设备与 CPU/Mem Cgroup 限制`,
    },
    {
      subsystem: 'snapshot',
      subsystemLabel: '快照克隆与冷启动',
      sourceFiles: 'packages/orchestrator/pkg/sandbox/uffd/uffd.go · packages/orchestrator/pkg/sandbox/snapshot.go · packages/orchestrator/pkg/sandbox/resume_prefetch.go',
      coreSymbols: 'Uffd · BeginCoWExport · PrefetchData · Snapshot',
      mechanism:
        'E2B 标志性的 ~150ms 亚秒级冷启动与 Pause/Resume 核心机密：模板启动后截取内存快照；恢复时通过 Linux userfaultfd（UFFD）先瞬间启动 VM，再结合异步预取（prefetch）与写时复制 CoW 增量导出仅按需拉取活跃内存页。',
      codeExcerpt: `// packages/orchestrator/pkg/sandbox/uffd/uffd.go
func (u *Uffd) Start(ctx context.Context) error
func (u *Uffd) BeginCoWExport(_ context.Context, dirty *roaring.Bitmap, sink io.WriterAt) (*userfaultfd.CoWWindow, error)
// 基于 userfaultfd 懒加载与 roaring bitmap 脏页增量快照，实现百毫秒级唤醒与秒级 Pause`,
    },
    {
      subsystem: 'filesystem',
      subsystemLabel: '文件系统与持久化',
      sourceFiles: 'packages/orchestrator/pkg/sandbox/nbd/path_direct.go · packages/orchestrator/pkg/sandbox/rootfs · packages/envd/internal/api/fsfreeze.go',
      coreSymbols: 'nbd · rootfs · PostFsfreeze',
      mechanism:
        '使用 Linux NBD（Network Block Device）挂载可写差分 Rootfs，实现极低磁盘占用；在执行纯文件系统暂停前先调用 Guest 内 envd PostFsfreeze (FIFREEZE) 强制刷盘，避免快照前后状态撕裂。',
      codeExcerpt: `// packages/envd/internal/api/fsfreeze.go
// PostFsfreeze freezes the guest rootfs (FIFREEZE) so it is flushed to a
// consistent on-disk state before a filesystem-only pause.
func (a *API) PostFsfreeze(w http.ResponseWriter, r *http.Request)`,
    },
    {
      subsystem: 'network_egress',
      subsystemLabel: '网络出站与凭据代理',
      sourceFiles: 'packages/orchestrator/pkg/sandbox/network/firewall.go · packages/orchestrator/pkg/sandbox/network/egressproxy.go · packages/orchestrator/pkg/sandbox/network/pool.go',
      coreSymbols: 'Firewall · NewFirewall · egressproxy · Pool',
      mechanism:
        '通过预分配的 Network Slot 池为沙箱配置独立 NetNS，采用 nftables 动态下发允许/拒绝 CIDR 规则（默认拒绝内部私有网段防止 SSRF），并支持非 DNS UDP 拦截审计与 HTTP 出站代理分流。',
      codeExcerpt: `// packages/orchestrator/pkg/sandbox/network/firewall.go
func NewFirewall(netNSPath string, tapIf string, orchestratorInternalIP string,
    extraAllowedCIDRs []string, headFilter [][]expr.Any, nonDNSUDPMode NonDNSUDPMode) (*Firewall, error)
// 使用 nftables 实时锁定每个沙箱的 TAP 网卡出站流量并拦截私网横向扫描`,
    },
    {
      subsystem: 'exec_protocol',
      subsystemLabel: '执行守护与终端协议',
      sourceFiles: 'packages/envd/internal/api/upload.go · packages/envd/internal/api/clock_linux.go · e2b-sdk:packages/js-sdk/src/sandbox/index.ts',
      coreSymbols: 'envd · ConnectRPC · PTY · WatchDir',
      mechanism:
        'Guest 内部嵌入 Go 编写的轻量守护进程 envd（监听 49983 ConnectRPC/HTTP 端口），负责代码流式执行、PTY 交互终端、大文件流式上传下载、文件系统 Watch 以及快照恢复后的 Guest 时钟重校准（clock sync）。',
      codeExcerpt: `// packages/envd/internal/api/upload.go & host/metrics.go
// envd 通过 ConnectRPC/HTTP 流式提供命令执行、PTY 终端、目录监听与资源 OOM 上报`,
    },
    {
      subsystem: 'control_plane',
      subsystemLabel: '控制面调度与扩缩容',
      sourceFiles: 'packages/orchestrator/pkg/sandbox/sandbox.go · packages/orchestrator/pkg/sandbox/template/cache.go · packages/api/internal/authservice/service.go',
      coreSymbols: 'Sandbox · TemplateCache · Orchestrator',
      mechanism:
        '控制面分拆为 API Server、ClickHouse/Analytics 遥测、Client-Proxy 路由层及分布式 Orchestrator Node：Template Cache 跨节点热缓存基础镜像层，支撑数千并发 AI 沙箱弹性创建与自动 TTL 休眠回收。',
      codeExcerpt: `// packages/orchestrator/pkg/sandbox/sandbox.go & template/cache.go
// Orchestrator 统筹 Node 本地 TemplateCache、UFFD 内存页服务与 Firecracker 生命周期`,
    },
  ],
  opensandbox: [
    {
      subsystem: 'isolation',
      subsystemLabel: '内核隔离与逃逸防护',
      sourceFiles: 'components/execd/pkg/isolation/bwrap.go · components/execd/pkg/isolation/seccomp_gen.go · components/execd/pkg/ebpf/audit.go',
      coreSymbols: 'buildArgvWithLifecycle · seccomp_gen · eBPF Audit',
      mechanism:
        '面向企业多层防护：外层支持对接 Docker / Kubernetes（Kata / gVisor）/ MicroVM 运行时；而在沙箱内部 execd 执行命令行前可二次套用 Bubblewrap + 动态生成的 Seccomp BPF 实施子会话级隔离与 eBPF 行为审计。',
      codeExcerpt: `// components/execd/pkg/isolation/bwrap.go
func buildArgvWithLifecycle(...)
func bwrapNamespaceSegment(opts WrapOptions, useUserns bool) []string
// 在容器/微虚机内部再叠加 Bubblewrap 挂载视图与 seccomp_gen，降低子命令越界风险`,
    },
    {
      subsystem: 'snapshot',
      subsystemLabel: '快照克隆与冷启动',
      sourceFiles: 'kubernetes/apis/sandbox/v1alpha1/sandboxsnapshot_types.go · kubernetes/internal/controller/batchsandbox_pause_resume.go · components/egress/fastsandbox_policy_snapshot.go',
      coreSymbols: 'SandboxSnapshot · BatchSandbox Pause/Resume · Pool',
      mechanism:
        '基于 Kubernetes Pool 预热池与 FastSandbox / BatchSandbox CRD 实现亚百毫秒级冷启；支持在线 Pause/Resume 暂停恢复，同时连带对沙箱的网络策略快照（fastsandbox_policy_snapshot）做原子级状态持久化。',
      codeExcerpt: `// kubernetes/internal/controller/batchsandbox_pause_resume.go
// 协调 Kubernetes Pod 状态、存储卷与网络策略快照同步暂停与快速恢复`,
    },
    {
      subsystem: 'filesystem',
      subsystemLabel: '文件系统与持久化',
      sourceFiles: 'components/execd/pkg/isolation/merged_view.go · components/execd/pkg/isolation/staged_write.go · components/execd/pkg/web/controller/filesystem_upload.go',
      coreSymbols: 'MergedView · StagedWrite · FilesystemController',
      mechanism:
        '独具匠心的文件系统设计：通过 MergedView 与 StagedWrite 实现只读底座与写时暂存视图，配合 Whiteout 清理机制与高速分块 HTTP 文件上传下载接口，确保多 Agent 共享基础代码库时的写入不互相覆盖。',
      codeExcerpt: `// components/execd/pkg/isolation/merged_view.go & staged_write.go
// 实现沙箱工作目录的分层合并视图 (MergedView) 与暂存写 (StagedWrite) 安全清理`,
    },
    {
      subsystem: 'network_egress',
      subsystemLabel: '网络出站与凭据代理',
      sourceFiles: 'components/egress/credential_vault_active.go · components/egress/fastsandbox_mitm.go · components/egress/fastsandbox_policy.go',
      coreSymbols: 'captureActiveVaultSnapshot · fastsandbox_mitm · putRelayPolicy',
      mechanism:
        '业界领先的零信任凭据设计：Active Credential Vault + MITM Egress Sidecar。沙箱内环境变量仅注入占位符假 Token，出站请求经过 Egress Sidecar 时校验域名白名单并在代理层动态替换为真实 API 密钥，彻底防止提示注入窃密。',
      codeExcerpt: `// components/egress/credential_vault_active.go & fastsandbox_policy.go
func captureActiveVaultSnapshot(r *http.Request, store *credentialvault.Store) func(http.ResponseWriter)
func (s *fastSandboxPolicyServer) putRelayPolicy(...)
// 凭据不出宿主机控制侧：MITM 代理按目标域名策略动态替换 Authorization 头，零秘钥落入沙箱`,
    },
    {
      subsystem: 'exec_protocol',
      subsystemLabel: '执行守护与终端协议',
      sourceFiles: 'components/execd/pkg/web/controller/codeinterpreting.go · components/execd/pkg/web/controller/pty_ws.go · components/execd/pkg/web/controller/sse.go',
      coreSymbols: 'CodeInterpreting · PTY WebSocket · SSE Stream',
      mechanism:
        '自研 Go 守护进程 execd 同时支持有状态 Jupyter Python/Bash 内核执行、SSE 实时流式输出、WebSocket 交互式 PTY 终端及远程桌面/浏览器操控，并额外提供 e2b-shim 实现对 E2B SDK 协议的无缝兼容。',
      codeExcerpt: `// components/execd/pkg/web/controller/codeinterpreting.go & pty_ws.go
// 单一 execd 守护进程统筹 Jupyter 有状态 Kernel、SSE 命令流与 WebSocket PTY 会话`,
    },
    {
      subsystem: 'control_plane',
      subsystemLabel: '控制面调度与扩缩容',
      sourceFiles: 'server/opensandbox_server/api/lifecycle.py · server/opensandbox_server/integrations/idle_pause/sweeper.py · kubernetes/internal/controller/allocator.go',
      coreSymbols: 'lifecycle · IdlePause Sweeper · BatchSandbox Allocator',
      mechanism:
        '采用统一 FastAPI 控制面 + Kubernetes BatchSandbox CRD / NodeAgent：内置 Redis 分布式锁驱动的 IdlePause Sweeper 自动检测沙箱活跃探针并执行空闲休眠，支持海量批处理任务与多租户资源池分配。',
      codeExcerpt: `// server/opensandbox_server/integrations/idle_pause/sweeper.py
// 结合活动探针与租约续期 (renew_intent)，自动将闲置超过阈值的沙箱触发 Pause 释放算力`,
    },
  ],
  microsandbox: [
    {
      subsystem: 'isolation',
      subsystemLabel: '内核隔离与逃逸防护',
      sourceFiles: 'crates/runtime/lib/runner/mod.rs · crates/agentd/lib/rlimit.rs · crates/runtime/lib/runner/policy.rs',
      coreSymbols: 'Runner · msb_krun · Rlimit · Policy',
      mechanism:
        '全栈 Rust 构建：底层以改良版 libkrun (msb_krun) 为每只沙箱拉起独立 Guest 内核微虚机，无需 Docker 守护进程即拥有 KVM（Linux）/ HVF（macOS）硬件级隔离，并在 Guest agentd 内叠加进程级 rlimit 限制。',
      codeExcerpt: `// crates/runtime/lib/runner/policy.rs & agentd/lib/rlimit.rs
// 依托 libkrun 实现单沙箱独立 Guest Linux 内核，结合 guest 内 agentd rlimit 二次约束资源`,
    },
    {
      subsystem: 'snapshot',
      subsystemLabel: '快照克隆与冷启动',
      sourceFiles: 'crates/runtime/lib/checkpoint/capture_pipeline.rs · crates/runtime/lib/checkpoint/restore.rs · crates/agentd/lib/snapshot_patch.rs',
      coreSymbols: 'MemoryObjectSink · MEMORY_OBJECT_PACK_SIZE · restore · snapshot_patch',
      mechanism:
        '将 Guest 内存切分为 32MB MemoryObject 并通过多线程并发打包写入增量快照；唤醒时结合 agentd 的 snapshot_patch 与 network_reset 快速修补内存状态并重建路由，实现自托管硬件微虚机的毫秒级恢复。',
      codeExcerpt: `// crates/runtime/lib/checkpoint/capture_pipeline.rs
pub(super) const MEMORY_OBJECT_PACK_SIZE: usize = 32 * 1024 * 1024;
pub(super) struct MemoryObjectSink { sender: Option<mpsc::SyncSender<Pack>>, ... }
// 并行将 Guest 物理内存打包为 32MB 去重对象，结合本地内存缓存预算加速重复 Clone/Restore`,
    },
    {
      subsystem: 'filesystem',
      subsystemLabel: '文件系统与持久化',
      sourceFiles: 'crates/filesystem/lib/backends/mobility.rs · crates/agentd/lib/mount_checkpoint.rs · crates/runtime/lib/checkpoint/external_mounts.rs',
      coreSymbols: 'MobilityBackend · mount_checkpoint · ExternalMounts',
      mechanism:
        '支持标准 OCI 镜像层直接拉取与 Overlay 持久化 Rootfs，同时基于 Virtio-fs 与 mobility 后端支持工作区热挂载与快照期间挂载点一致性（mount_checkpoint.rs）恢复，无缝适配跨主机迁移与版本分支。',
      codeExcerpt: `// crates/agentd/lib/mount_checkpoint.rs & filesystem/lib/backends/mobility.rs
// 管理沙箱暂停与跨节点迁移前后的外部挂载卷重绑定与路径一致性校验`,
    },
    {
      subsystem: 'network_egress',
      subsystemLabel: '网络出站与凭据代理',
      sourceFiles: 'crates/network/lib/engine/dns/interceptor.rs · crates/network/lib/engine/dns/name_policy.rs · crates/network/lib/engine/http_deny.rs',
      coreSymbols: 'DnsInterceptor · NamePolicy · HttpDeny',
      mechanism:
        '自研用户态微虚机网络引擎：内置透明 DNS 拦截器（DnsInterceptor）、NamePolicy 域名白黑名单与 http_deny 防护引擎，可在不依赖复杂宿主机 iptables 规则的前提下于用户态完成出站过滤与本地预览代理。',
      codeExcerpt: `// crates/network/lib/engine/dns/interceptor.rs & name_policy.rs
// 在用户态直接截获并校验沙箱发出的 DNS 查询与 HTTP 目标域名，阻断非授权出站`,
    },
    {
      subsystem: 'exec_protocol',
      subsystemLabel: '执行守护与终端协议',
      sourceFiles: 'crates/agentd/lib/agent.rs · crates/vsock/lib/stream.rs · crates/agentd/lib/exec_output.rs',
      coreSymbols: 'Agentd · VsockStream · ExecOutput',
      mechanism:
        'Guest 内部由极轻量 Rust 进程 agentd 接管 PID 1 初始化，通过跨平台 Virtio-Vsock (crates/vsock) 直接接收来自宿主机 SDK、CLI（msb exe）及内置 MCP Server 的代码执行与交互 TTY 流。',
      codeExcerpt: `// crates/agentd/lib/agent.rs & vsock/lib/stream.rs
// 全栈 Rust 异步 Vsock 通讯流，支持毫秒级拉起 REPL/Shell 与精确隔离标准错误输出`,
    },
    {
      subsystem: 'control_plane',
      subsystemLabel: '控制面调度与扩缩容',
      sourceFiles: 'crates/runtime/lib/runner/control/server.rs · crates/cli/lib/commands/branch.rs · crates/runtime/lib/runner/cpu/planner.rs',
      coreSymbols: 'ControlServer · BranchCommand · CpuPlanner',
      mechanism:
        '主打“自托管极致简单”：单一静态二进制即包含 OCI 拉取、SQLite/状态管理、CPU 拓扑规划与 MCP Server，支持类似 Git 的 msb branch 环境分支与资源上限精准控制，开发者可在笔记本与生产服务器无缝切换。',
      codeExcerpt: `// crates/runtime/lib/runner/cpu/planner.rs & cli/lib/commands/branch.rs
// 零复杂 K8s 依赖即可运行企业自托管 MicroVM 集群，支持开发环境分支快照`,
    },
  ],
  'k8s-agent-sandbox': [
    {
      subsystem: 'isolation',
      subsystemLabel: '内核隔离与逃逸防护',
      sourceFiles: 'api/v1beta1/sandbox_types.go · controllers/sandbox_controller.go · clients/go/sandbox/operatingmode.go',
      coreSymbols: 'SandboxSpec · PodTemplate · RuntimeClassName',
      mechanism:
        '作为 Kubernetes SIG 官方标准化项目，本身不绑定单一底层引擎，而是通过 SandboxSpec.PodTemplate 声明式注入标准 runtimeClassName: gvisor 或 kata，把多租户安全边界标准化融入既有 K8s 集群安全基线。',
      codeExcerpt: `// api/v1beta1/sandbox_types.go
type Sandbox struct { metav1.TypeMeta; Spec SandboxSpec; Status SandboxStatus }
// PodTemplate 支持原生声明 runtimeClassName (gvisor / kata)、securityContext 与 seccompProfile`,
    },
    {
      subsystem: 'snapshot',
      subsystemLabel: '快照克隆与冷启动',
      sourceFiles: 'extensions/api/v1beta1/sandboxwarmpool_types.go · extensions/controllers/sandboxwarmpool_controller.go · extensions/controllers/sandboxclaim_controller.go',
      coreSymbols: 'SandboxWarmPool · SandboxClaimReconciler · adoptPod',
      mechanism:
        '通过 WarmPool 预热池模式解决 K8s Pod 拉起慢痛点：SandboxWarmPool 预先维护固定数量（已跑通 gVisor/Kata 与镜像初始化）的闲置热 Pod；Agent 请求到来创建 SandboxClaim 时亚秒级互斥摘取并移交所有权。',
      codeExcerpt: `// extensions/controllers/sandboxclaim_controller.go
func (r *SandboxClaimReconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error)
func (r *SandboxClaimReconciler) reconcileActive(ctx context.Context, claim *extensionsv1beta1.SandboxClaim) (*v1beta1.Sandbox, error)
// 亚秒级从 WarmPool 原子摘取预热 Pod 并转正为独占 Sandbox 实例，内建缓存滞后重试防冲突`,
    },
    {
      subsystem: 'filesystem',
      subsystemLabel: '文件系统与持久化',
      sourceFiles: 'api/v1beta1/sandbox_types.go · controllers/sandbox_controller.go · clients/go/sandbox/files.go',
      coreSymbols: 'PersistentVolumeClaimTemplate · Replicas: 0 · Files',
      mechanism:
        '区别于无状态 Deployment：Sandbox CRD 将每个有状态孤立 Pod 与其 PersistentVolumeClaimTemplate 强绑定；当沙箱缩放 Replicas: 0 休眠释放 CPU/RAM 时，底层 PVC 数据盘原样保留并在下次唤醒时无缝重挂。',
      codeExcerpt: `// api/v1beta1/sandbox_types.go
type PersistentVolumeClaimTemplate struct { ... }
// 每个 Sandbox 拥有独立且跨休眠/重启持久保存的 PVC 卷，支撑长周期 AI 编码状态延续`,
    },
    {
      subsystem: 'network_egress',
      subsystemLabel: '网络出站与凭据代理',
      sourceFiles: 'clients/go/sandbox/gateway.go · clients/go/sandbox/podtunnel.go · clients/go/sandbox/tunnel.go',
      coreSymbols: 'Gateway · PodTunnel · ServiceFQDN',
      mechanism:
        '每个 Sandbox 自动分配稳定 Headless Service 域名与 NetworkPolicy 隔离边界；客户端 SDK 可通过 Kubernetes Gateway API 外部路由器、In-Cluster Service 或开发态 PodTunnel 安全隧道接入沙箱内部端口。',
      codeExcerpt: `// clients/go/sandbox/gateway.go & podtunnel.go
// 通过 K8s Gateway Router / PodTunnel 透明打通外部 Agent 服务与集群内部隔离开的沙箱 Pod`,
    },
    {
      subsystem: 'exec_protocol',
      subsystemLabel: '执行守护与终端协议',
      sourceFiles: 'clients/go/sandbox/commands.go · clients/go/sandbox/process.go · clients/go/sandbox/incluster.go',
      coreSymbols: 'SandboxClient · Commands · Process · Tunnel',
      mechanism:
        '控制面专注 Pod 编排并保持数据面解耦：官方 Go/Python Client 通过内置轻量 sandboxd/Router 端口代理执行 commands.go 命令、文件传输与进程生命周期控制，可搭配任何镜像（Python、Chrome、VS Code Server）。',
      codeExcerpt: `// clients/go/sandbox/commands.go & client.go
// 提供标准 Go/Python Client 与 SandboxRouter，解耦集群基础设施与上层 Exec/MCP 协议`,
    },
    {
      subsystem: 'control_plane',
      subsystemLabel: '控制面调度与扩缩容',
      sourceFiles: 'controllers/writebehind_requeue.go · extensions/controllers/warmpool_expectations.go · extensions/api/v1beta1/sandboxclaim_types.go',
      coreSymbols: 'WriteBehind · WarmPoolExpectations · Lifecycle.ShutdownTime',
      mechanism:
        '专为 K8s 高并发场景锤炼：内置 WriteBehind 队列防止高频状态更新击穿 APIServer、WarmPoolExpectations 精确防止并发多创建 Pod，并在 CRD 原生支持 ShutdownTime TTL 自动过期休眠或销毁僵尸沙箱。',
      codeExcerpt: `// extensions/controllers/sandboxclaim_controller.go & controllers/writebehind_requeue.go
func (r *SandboxClaimReconciler) checkExpiration(claim *extensionsv1beta1.SandboxClaim) (bool, time.Duration)
// 原生支持声明式过期自动回收、WarmPool 预期统计与 APIServer 防抖批调度`,
    },
  ],
};

export function getSandboxCodeImplementations(
  frameworkId: string
): SandboxCodeImplementationDetail[] {
  return SANDBOX_CODE_IMPLEMENTATIONS[frameworkId] ?? [];
}

