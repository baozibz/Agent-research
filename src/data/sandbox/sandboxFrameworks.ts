import type {
  CapabilityDimension,
  EcosystemSupplement,
  ScenarioRecommendation,
  TrendInsight,
} from '../frameworks';

export type SandboxCategory = 'isolation-kernel' | 'agent-platform';

export type SandboxTaskId =
  | 'untrusted-code'
  | 'sub150ms-coldstart'
  | 'egress-credential-vault'
  | 'k8s-multitenant'
  | 'cross-platform-local'
  | 'stateful-pause-resume';

export interface SandboxFramework {
  id: string;
  name: string;
  shortName: string;
  repo: string;
  maintainer: string;
  license: string;
  language: string;
  category: SandboxCategory;
  categoryLabel: string;
  starTier: string;
  starCountNumeric: number;
  tagline: string;
  paradigm: string;
  paradigmAxisX: number; // 0 = 底层 VMM / 用户态内核, 100 = 全栈 Agent 编排控制面
  paradigmAxisY: number; // 0 = 单机嵌入 / 轻量本地, 100 = 强快照多租户云集群
  scores: {
    isolation: number;
    coldStart: number;
    filesystem: number;
    networkEgress: number;
    execProtocol: number;
    ecosystem: number;
    dx: number;
  };
  runtimeProfile: {
    isolationLayer: string;
    coldStartLatency: string;
    snapshotMechanism: string;
    networkControl: string;
    deploymentFootprint: string;
  };
  capabilities: {
    isolationModel: CapabilityDimension;
    snapshotAndBoot: CapabilityDimension;
    filesystemAndIo: CapabilityDimension;
    networkAndVault: CapabilityDimension;
    execAndControlPlane: CapabilityDimension;
  };
  functionalDetails: {
    kernelIsolation: string;
    coldStartAndSnapshot: string;
    filesystemAndPersistence: string;
    networkEgressAndVault: string;
    guestDaemonAndProtocol: string;
    orchestrationAndPool: string;
    observabilityAndLimits: string;
    crossPlatformAndGpu: string;
  };
  architectureSummary: string;
  architectureLayers: string[];
  codeSnippetTitle: string;
  codeSnippet: string;
  maturityAndDx: {
    ecosystemSummary: string;
    extensibility: string;
    dxHighlights: string[];
    knownFrictions: string[];
    productionRisk: string;
  };
  bestFor: string[];
  avoidWhen: string[];
}

export interface SandboxSubstrateBenchmark {
  id: string;
  name: string;
  category: string;
  isolationBoundary: string;
  coldStartAndMem: string;
  snapshotAndCow: string;
  syscallAndDevice: string;
  representativeSystems: string;
  idealScenario: string;
  limitations: string;
}

export interface SandboxFunctionalTopic {
  id:
    | 'isolation'
    | 'snapshot'
    | 'filesystem'
    | 'network_egress'
    | 'exec_protocol'
    | 'control_plane';
  title: string;
  shortTitle: string;
  subtitle: string;
  engineeringTakeaway: string;
  columns: string[];
  rows: {
    frameworkId: string;
    frameworkName: string;
    cells: string[];
  }[];
}

export interface SandboxTaskProfile {
  id: SandboxTaskId;
  label: string;
  shortDesc: string;
  keyRequirements: string;
  evaluations: Record<string, { score: number; reason: string }>;
}

export const SANDBOX_FRAMEWORKS: SandboxFramework[] = [
  {
    id: 'firecracker',
    name: 'Firecracker',
    shortName: 'Firecracker',
    repo: 'firecracker-microvm/firecracker',
    maintainer: 'Amazon Web Services',
    license: 'Apache-2.0',
    language: 'Rust (Linux KVM)',
    category: 'isolation-kernel',
    categoryLabel: '虚拟化与内核隔离底座',
    starTier: '38.3k Stars',
    starCountNumeric: 38300,
    tagline: 'AWS 开源的极简 KVM MicroVM VMM 黄金标准：~5MB 内存底噪、~125ms 冷启与 UFFD 内存快照底座',
    paradigm: '极简 Rust KVM VMM · VirtIO + Jailer + Snapshot/UFFD',
    paradigmAxisX: 11,
    paradigmAxisY: 70,
    scores: {
      isolation: 5.0,
      coldStart: 4.5,
      filesystem: 4.0,
      networkEgress: 4.0,
      execProtocol: 3.0,
      ecosystem: 5.0,
      dx: 3.5,
    },
    runtimeProfile: {
      isolationLayer: 'Linux KVM 独立 Guest 内核 + Jailer pivot_root/cgroup + Seccomp BPF',
      coldStartLatency: '~125ms 冷启，配合 UFFD 快照恢复可达 <50ms~100ms',
      snapshotMechanism: 'Full / Diff VMState + Guest RAM 快照（原生支持 Linux userfaultfd）',
      networkControl: 'VirtIO-Net TAP 网卡 + MMDS 元数据服务 + rx/tx RateLimiter',
      deploymentFootprint: '纯底层 VMM 单二进制（~5MB RAM 底噪，需 Linux KVM 与上层编排器）',
    },
    capabilities: {
      isolationModel: {
        summary: '独立 Guest 内核 + Jailer + 静态编译 Seccomp BPF',
        detail: '剔除传统 QEMU 百万行冗余外设代码，结合 Jailer unshare/pivot_root 达成 AWS Lambda 级多租户硬件隔离。',
        level: '硬件级隔离',
      },
      snapshotAndBoot: {
        summary: 'Full / Diff 快照 + 原生 UFFD 按需缺页映射',
        detail: 'src/vmm/src/persist.rs 原生集成 userfaultfd 句柄，允许上层编排器如 E2B 按需惰性拉取内存页。',
        level: '快照标杆',
      },
      filesystemAndIo: {
        summary: 'VirtIO-Block (io_uring) + 令牌桶限速',
        detail: '不支持 Virtio-fs 宿主机目录直挂，统一通过块设备（ext4 / NBD）提供高隔离度磁盘。',
        level: '块设备优先',
      },
      networkAndVault: {
        summary: 'TAP / RateLimiter + MMDS 哑元元数据拦截',
        detail: '提供干净 L2 TAP 网卡与网卡限流器；防火墙、NAT 与 Egress 凭据代填需宿主机 NetNS 外部构建。',
        level: '需上层 NetNS',
      },
      execAndControlPlane: {
        summary: 'Unix Socket REST API + VirtIO-Vsock 数据面通道',
        detail: '定位纯 VMM，不含集群调度器、用户态代码执行 API 或 OCI 镜像解包，通常作为 E2B/Fargate 基座。',
        level: '底层 VMM',
      },
    },
    functionalDetails: {
      kernelIsolation:
        '使用 Linux KVM 硬件虚拟化与极少 VirtIO 模拟设备收缩攻击面；Jailer 在启动 VMM 前执行 CLONE_NEWNS 挂载命名空间、pivot_root、drop capabilities 与 cgroup 配额隔离。',
      coldStartAndSnapshot:
        '无 BIOS/PCI 枚举开销，内核直接入口冷启约 125ms；Pause 后支持保存微虚机寄存器设备状态（vmstate）与稀疏内存快照（Full/Diff），配合 snapshot-editor 与 UFFD 实现高频毫秒克隆。',
      filesystemAndPersistence:
        '坚持块存储抽象（virtio-blk 支持 io_uring 与异步完成），由上层通过 devmapper、NBD 或稀疏文件实现写时复制；不内置 virtio-fs，从架构上规避宿主目录树并发访问漏洞。',
      networkEgressAndVault:
        '为每个 MicroVM 绑定独立 TAP 设备接入宿主机 NetNS，支持精确数据包与带宽令牌桶限流（RateLimiter），内置 MMDS 拦截标准云元数据端口以防密钥泄露。',
      guestDaemonAndProtocol:
        '不绑定特定 Guest OS 守护进程，提供高性能 VirtIO-Vsock 端口多路复用到宿主机 Unix Socket，方便 E2B envd 或自研 Agent 代理在无网卡环境下通信。',
      orchestrationAndPool:
        '单一进程严格托管一台 MicroVM，支持 VirtIO-Balloon 动态按需回收空闲内存页；集群节点调度、模板缓存与自动扩缩需由 E2B Orchestrator、Nomad 或 Fly Machines 完成。',
      observabilityAndLimits:
        '通过 Unix API 与 FIFO 日志管线输出细腻微虚机指标（启动延迟、缺页率、块设备与网卡延迟），结合 seccompiler 编译期静态审计系统调用白名单。',
      crossPlatformAndGpu:
        '仅原生支持 Linux KVM（x86_64 与 aarch64 裸金属或开启嵌套虚拟化的云主机）；出于极简安全原则有意不支持 PCI/GPU 直通与 macOS/Windows。',
    },
    architectureSummary:
      'Firecracker 是当今 AI 代码沙箱赛道底层事实上的虚拟机内核霸主：以约 5 万行 Rust 代码取代重型 QEMU，将硬件虚拟化的安全基线压低到 5MB 内存与百毫秒级响应。',
    architectureLayers: [
      'Jailer 安全沙箱器：chroot / pivot_root / cgroup / UID 降权前置启动',
      'Rust KVM VMM 主控：seccompiler BPF 过滤器、CPU 模板对齐、API Server',
      '极简 VirtIO 外设集：virtio-net / virtio-blk / virtio-vsock / balloon / MMDS',
      '持久化快照引擎：vmstate 序列化、Diff 内存快照、userfaultfd 外部缺页接入',
    ],
    codeSnippetTitle: 'src/jailer/src/chroot.rs — 剥离宿主机根目录与挂载空间加固',
    codeSnippet: `pub fn chroot(path: &Path) -> Result<(), JailerError> {
    SyscallReturnCode(unsafe { libc::unshare(libc::CLONE_NEWNS) })
        .into_empty_result()
        .map_err(JailerError::UnshareNewNs)?;
    // 切换挂载传播并执行 pivot_root，彻底移除对宿主机根文件系统的可达路径
}`,
    maturityAndDx: {
      ecosystemSummary: 'AWS Lambda、AWS Fargate、Fly.io 与 E2B 的核心基座，经历超大规模多租户生产验证。',
      extensibility: 'Unix Socket OpenAPI 规范与 Rust Crate 模块化设计清晰。',
      dxHighlights: [
        '安全审计记录极佳，Rust 内存安全 + 静态 Seccomp 双重收敛攻击面',
        'Diff 快照与 UFFD 支持使其成为 AI Agent 毫秒级 Fork/Resume 平台的最优底层',
      ],
      knownFrictions: [
        '云环境必须购买 Bare-Metal（裸金属）或明确开放嵌套 KVM 的实例才能运行',
        '缺乏开箱即用的 OCI 镜像解析、容器编排与目录透传（需 E2B/Kata 等外层封装）',
      ],
      productionRisk: '直接自建基于 Firecracker 的平台需自行解决 IP/TAP 网络池、NBD CoW 磁盘与 UFFD 缓存淘汰工程复杂度。',
    },
    bestFor: ['自研高密度商业 AI 代码沙箱平台（类 E2B 架构）', '裸金属 K8s 节点运行极高并发匿名代码执行'],
    avoidWhen: ['仅有普通公有云 VM（无 KVM 硬件嵌套权限）', '需要本地 macOS 开发直跑或 GPU 直通推理'],
  },
  {
    id: 'gvisor',
    name: 'gVisor (runsc)',
    shortName: 'gVisor',
    repo: 'gvisor/gvisor',
    maintainer: 'Google',
    license: 'Apache-2.0',
    language: 'Go (User-space Kernel)',
    category: 'isolation-kernel',
    categoryLabel: '虚拟化与内核隔离底座',
    starTier: '20.2k Stars',
    starCountNumeric: 20200,
    tagline: 'Google 开源的应用态用户内核（Sentry/Gofer/Netstack）：无 KVM 要求即可阻断容器内核逃逸，Modal 底座',
    paradigm: '用户态系统调用拦截内核 · OCI 零改动无缝接入 K8s',
    paradigmAxisX: 22,
    paradigmAxisY: 58,
    scores: {
      isolation: 4.5,
      coldStart: 4.5,
      filesystem: 4.0,
      networkEgress: 4.5,
      execProtocol: 4.0,
      ecosystem: 5.0,
      dx: 4.5,
    },
    runtimeProfile: {
      isolationLayer: 'Go Sentry 用户态内核拦截（Systrap / KVM）+ Gofer VFS 代理',
      coldStartLatency: '~100–250ms（标准 OCI 容器启动），Checkpoint Restore 可更快',
      snapshotMechanism: '原生 Checkpoint/Restore 冻结 Sentry 状态与内存（无需 CRIU）',
      networkControl: '纯 Go Netstack 用户态 TCP/IP 栈 + 内置 iptables 与 Conntrack',
      deploymentFootprint: '标准 OCI Runtime (runsc)，普通公有云 VM 即可零 KVM 运行',
    },
    capabilities: {
      isolationModel: {
        summary: 'Systrap 拦截全量系统调用，宿主机仅暴露 ~68 个安全调用',
        detail: '无需硬件虚拟化即可将容器内核漏洞（如 Dirty Pipe / io_uring 逃逸）隔绝在 Go Sentry 进程内。',
        level: '无 KVM 强隔离',
      },
      snapshotAndBoot: {
        summary: '原生 Save/Restore 与 fscheckpoint',
        detail: '支持冻结正在运行 Python/AI 进程的应用态内核内存、打开句柄与文件状态实现快速克隆。',
        level: '支持原生快照',
      },
      filesystemAndIo: {
        summary: 'Gofer 独立代理进程 + Lisafs / Overlay',
        detail: '容器磁盘访问需经 Gofer 跨进程仲裁校验，彻底屏蔽直接宿主机系统调用穿刺。',
        level: '安全代理 I/O',
      },
      networkAndVault: {
        summary: '全栈用户态 Go Netstack + 内置 iptables',
        detail: '数据包解析与防火墙完全运行于用户态，隔绝 Linux 内核网络协议栈 CVE 风险。',
        level: '用户态网络栈',
      },
      execAndControlPlane: {
        summary: '完全兼容 OCI / CRI (runtimeClassName: gvisor)',
        detail: '零改造插入 Docker 与 Kubernetes 集群，是 Modal 与 GKE Sandbox 大规模跑 AI 沙箱的关键基石。',
        level: 'OCI 原生标准',
      },
    },
    functionalDetails: {
      kernelIsolation:
        '通过 Systrap（新一代 seccomp trap+共享内存快速协同模式）或可选 KVM 平台截获 Guest 进程的全部 Linux 系统调用，在内存安全的 Go 代码内重建虚拟进程表、虚拟内存映射与信号队列。',
      coldStartAndSnapshot:
        '无需等待 Linux Guest 内核启动即可起容器，结合 runsc checkpoint / restore 可直接对已预热好 Python 依赖的 Sentry 实例拍照并发克隆，常被 Serverless AI 平台用于秒级拉起。',
      filesystemAndPersistence:
        '将容器文件系统拆为哨兵内的 VFS 与宿主侧隔离沙箱的 Gofer 进程（通过 Lisafs 协议通信）；高频元数据或大吞吐磁盘 I/O 开销高于原生内核，可结合 Directfs / Overlay 缓解。',
      networkEgressAndVault:
        '内置 Google 自研的纯 Go TCP/IP 协议栈 Netstack，不依赖宿主机内核处理 TCP 重组或 iptables 规则；结合 K8s Agent Sandbox 或外挂网络策略可彻底封锁跨 Pod 与 VPC 内网探测。',
      guestDaemonAndProtocol:
        '直接复用 OCI exec 与 Kubernetes CRI 终端协议，无需向基础容器镜像注入专有守护进程，任何 Docker Hub 镜像开箱即用。',
      orchestrationAndPool:
        '直接作为 containerd-shim-runsc-v1 注册为 Kubernetes RuntimeClass，与 K8s agent-sandbox、Pod 调度器及 HPA 完美协同。',
      observabilityAndLimits:
        '内置 Control RPC（cgroups/metrics/pprof/events），可在不进入容器内部的情况下采集精确系统调用频次、网络丢包与内存页分配分布。',
      crossPlatformAndGpu:
        '支持 Linux x86_64/ARM64，亮点是内置 nvproxy 支持安全透传 NVIDIA GPU 进沙箱执行 AI 模型推理；但不支持 macOS/Windows 原生运行。',
    },
    architectureSummary:
      'gVisor 解决了企业云端落地的最大痛点——“在普通虚拟机/容器节点上（无嵌套 KVM 权限）也能获得极高隔离强度”，并可直接兼容全部 Docker/K8s 工具链与 GPU nvproxy。',
    architectureLayers: [
      'OCI Shim (containerd-shim-runsc-v1) 与 runsc CLI 生命周期管理器',
      'Sentry 用户态内核：Systrap 系统调用截获、Linux64 仿真表、内存与调度器',
      'Gofer VFS 代理与 Overlay 层：Lisafs 跨界文件协议隔离宿主机路径',
      'Netstack 用户态网络引擎 & NVProxy GPU 安全代理模块',
    ],
    codeSnippetTitle: 'pkg/sentry/fsimpl/gofer/gofer.go — Gofer VFS 代理拦截直接宿主文件访问',
    codeSnippet: `// 所有沙箱内文件读写先进入 Sentry VFS，经 Lisafs RPC 转交受限 Gofer 进程打开宿主机描述符
func (fs *filesystem) getOrCreateInode(
    inoKey inoKey, fileType uint32, dontCache bool, ...
) *inode`,
    maturityAndDx: {
      ecosystemSummary: 'GKE Sandbox、Google Cloud Run、Modal 与 K8s Agent Sandbox 长期生产验证的支柱项目。',
      extensibility: '完整实现 OCI 标准与 Kubernetes RuntimeClass，接入零学习成本。',
      dxHighlights: [
        '不需要裸金属服务器，AWS EKS / 阿里云 ACK / GCP GKE 普通节点装好即可跑',
        '原汁原味兼容 Docker 镜像，并支持 nvproxy 安全跑 CUDA 负载',
      ],
      knownFrictions: [
        '重度高频系统调用（如大量小文件 compile、密集磁盘随机写）存在约 20%~40% 用户态切换损耗',
        '极少数冷门底层 Linux Syscall 或 ptrace 调试特性仍在持续补齐中',
      ],
      productionRisk: '编译大型 C++/Rust 仓库时建议配合 tmpfs 或 Directfs 优化文件跨边界耗时。',
    },
    bestFor: ['普通公有云 K8s 集群零改造成本强化 Agent 沙箱隔离', '需兼顾 GPU 安全代理（nvproxy）与高密 Serverless 跑批'],
    avoidWhen: ['极重度密集内核 I/O 构建场景（如百万级小文件源码编绎）', '强合规要求独立 Guest 内核硬件虚拟化隔离'],
  },
  {
    id: 'kata',
    name: 'Kata Containers',
    shortName: 'Kata',
    repo: 'kata-containers/kata-containers',
    maintainer: 'OpenInfra / CNCF',
    license: 'Apache-2.0',
    language: 'Rust (runtime-rs) / Go',
    category: 'isolation-kernel',
    categoryLabel: '虚拟化与内核隔离底座',
    starTier: '9.3k Stars',
    starCountNumeric: 9260,
    tagline: 'CNCF 旗舰硬件级虚拟化容器运行时：Rust runtime-rs + Dragonball VMM，兼顾 Pod 兼容性、机密计算与 GPU 直通',
    paradigm: 'OCI 硬件虚拟化容器标准 · K8s RuntimeClass + VFIO/TDX',
    paradigmAxisX: 34,
    paradigmAxisY: 82,
    scores: {
      isolation: 5.0,
      coldStart: 3.5,
      filesystem: 4.5,
      networkEgress: 4.5,
      execProtocol: 4.5,
      ecosystem: 4.5,
      dx: 4.0,
    },
    runtimeProfile: {
      isolationLayer: '独立 Guest Linux 内核 MicroVM（Dragonball / Cloud-Hypervisor / Firecracker）',
      coldStartLatency: '~350–650ms（搭配 VM Template / WarmPool 可优化至 <200ms）',
      snapshotMechanism: 'Shim 状态持久化热升级（sandbox_persist）+ VM Template 内存页共享',
      networkControl: 'TC-redirect / macvtap 直通 K8s CNI 网卡进 VM，复用 Cilium/Calico',
      deploymentFootprint: 'K8s 节点级 RuntimeClass（需裸金属或开启嵌套 KVM）',
    },
    capabilities: {
      isolationModel: {
        summary: '硬件虚拟化独立内核 + Intel TDX / AMD SEV-SNP 机密计算',
        detail: '每个 Pod 独占微虚机，支持从 VMM 逃逸到内存加密的全栈硬件级企业隔离。',
        level: '企业硬件级',
      },
      snapshotAndBoot: {
        summary: 'VM Template + runtime-rs 在线热升级',
        detail: '启动开销略高于 E2B 定制 UFFD，但通过 WarmPool 预先拉起即可对上层零感知。',
        level: 'Template 池化',
      },
      filesystemAndIo: {
        summary: 'Virtio-fs 与 Virtio-blk（OverlayBD / devmapper）双通道',
        detail: '灵活在共享代码目录与高性能块存储之间切换，完美挂载 K8s 标准 PVC。',
        level: '双引擎存储',
      },
      networkAndVault: {
        summary: '原生继承 K8s CNI 网络与 NetworkPolicy',
        detail: '无需另造一套独立防火墙，企业原有 Cilium eBPF / Istio 零信任网格无缝覆盖沙箱内流量。',
        level: 'CNI 无缝继承',
      },
      execAndControlPlane: {
        summary: 'Hybrid-Vsock + 轻量 ttrpc (kata-agent)',
        detail: '由 Rust 编写的轻量 kata-agent 替代臃肿 gRPC，无缝响应 K8s Exec、Attach 与 Metrics。',
        level: '标准 CRI V2',
      },
    },
    functionalDetails: {
      kernelIsolation:
        '新一代 runtime-rs 内置自研 Rust VMM Dragonball（亦可切换 Cloud-Hypervisor、Firecracker 或 QEMU），把每个 Pod 关进独立的 KVM 微虚机并支持 seccomp 与 SELinux 强制访问控制。',
      coldStartAndSnapshot:
        '默认从裁剪的 Guest Linux 内核拉起约 400ms 左右；生产环境中通常配合 VM Templating（跨实例 KSM/只读映射内核与 initrd）或 K8s WarmPool 实现亚秒级就绪。',
      filesystemAndPersistence:
        '同时维护 Virtio-fs（高速共享宿主挂载卷）与 Virtio-Block（直接映射 devmapper 或 OverlayBD 按需镜像块），完美支持复杂 AI 工具构建缓存与持久 PVC。',
      networkEgressAndVault:
        '利用 tc-redirect 或 macvtap 将 K8s Pod 网络命名空间的 veth 直接接管为 VM 内的 Virtio-Net 网卡，因此安全团队现有的 Cilium/Calico 出站规则天然生效。',
      guestDaemonAndProtocol:
        'Guest 内部运行的 kata-agent 通过轻量高效的 ttrpc 协议经由 Hybrid-Vsock 接收命令执行、多容器共享命名空间调度、标准输入输出流与实时探针。',
      orchestrationAndPool:
        '深度适配 containerd 与 Kubernetes RuntimeClass，OpenSandbox 与 K8s Agent Sandbox 均将其列为生产级微虚机隔离一等后端。',
      observabilityAndLimits:
        '支持 runtime-rs shim 在不重启沙箱的前提下持久化升级（persist crate），且原生向 Prometheus/kubelet 上报沙箱内真实容器与虚拟机双层指标。',
      crossPlatformAndGpu:
        '支持 Linux x86_64/ARM64/s390x，是业界极少数可借助 VFIO 安全直通全卡 GPU 并支持 Confidential Containers（TDX/SEV-SNP）防宿主机窥探的沙箱内核。',
    },
    architectureSummary:
      'Kata Containers 是将“云原生 K8s 生态完全体”与“独立虚拟机强安全边界”合二为一的标准答案，尤其适合既有大型 Kubernetes 平台或需要机密计算 / GPU 直通的企业级 Agent 集群。',
    architectureLayers: [
      'CRI Shim v2 (runtime-rs)：资源规划器、事件转发与 Shim 热升级持久化层',
      '内置 VMM 层：Dragonball (Rust) 或外挂 Cloud-Hypervisor / Firecracker',
      'VirtIO 传输层：Virtio-fs / Virtio-blk / Virtio-Net (CNI TC-redirect) / VFIO GPU',
      'Guest 执行内核：kata-agent (ttrpc over Hybrid-Vsock) 托管沙箱内所有子进程',
    ],
    codeSnippetTitle: 'src/runtime-rs/crates/hypervisor/src/dragonball/inner.rs — 内置 Rust 微虚机实例控制',
    codeSnippet: `// 新一代 runtime-rs 将 Dragonball VMM 库直接集成在 shim 进程中减少跳数
pub struct DragonballInner { ... }
// 通过 Hybrid-Vsock ttrpc 连接 Guest 内 kata-agent，兼顾 OCI 标准与 KVM 硬件隔离`,
    maturityAndDx: {
      ecosystemSummary: 'CNCF 毕业级生态基石，各大公有云（阿里云、Azure、AWS、红帽 OpenShift）均提供长期维护支持。',
      extensibility: '可灵活替换底层 Hypervisor（Dragonball/CH/Firecracker/QEMU）并接入任何 CNI/CSI 插件。',
      dxHighlights: [
        '对业务开发透明：继续编写 Dockerfile 与 K8s YAML 即可一键获得硬件微虚机隔离',
        '支持 VFIO GPU 直通与 Intel TDX/AMD SEV 机密算力沙箱',
      ],
      knownFrictions: [
        '单实例内存与启动底噪明显高于 Firecracker 定制（不适合轻量突发 10 万 QPS 函数级场景）',
        '节点部署依赖裸金属 KVM 硬件虚拟化与 containerd shim 配置调试',
      ],
      productionRisk: '如果未配置 WarmPool 或 VM Template，高并发突发场景下 ~500ms+ 冷启会累积明显延迟。',
    },
    bestFor: ['企业已有 K8s + CNI/Calico 安全网格并要求硬件级隔离', 'Agent 需要运行 GPU 算力任务或 TDX 机密计算环境'],
    avoidWhen: ['追求 <100ms 极限微函数并发冷启且无 K8s 集群负担', '仅能在无 KVM 的共享云虚拟机上运行'],
  },
  {
    id: 'libkrun',
    name: 'libkrun',
    shortName: 'libkrun',
    repo: 'libkrun/libkrun',
    maintainer: 'Sergio Lopez / Containers Org',
    license: 'Apache-2.0',
    language: 'Rust (C ABI Library)',
    category: 'isolation-kernel',
    categoryLabel: '虚拟化与内核隔离底座',
    starTier: '3.0k Stars',
    starCountNumeric: 2990,
    tagline: '“One Process = One MicroVM” 嵌入式 VMM 动态库：跨 Linux KVM 与 macOS HVF，自带 Virtio-fs 与无特权 TSI 网络',
    paradigm: '零 Daemon 嵌入式库式 Hypervisor · Virtio-fs + TSI',
    paradigmAxisX: 16,
    paradigmAxisY: 26,
    scores: {
      isolation: 4.5,
      coldStart: 5.0,
      filesystem: 5.0,
      networkEgress: 4.0,
      execProtocol: 3.5,
      ecosystem: 4.0,
      dx: 4.5,
    },
    runtimeProfile: {
      isolationLayer: 'Linux KVM / macOS Apple HVF / Windows WHP / Nitro Enclave 硬件隔离',
      coldStartLatency: '~60–150ms（跳过 BIOS，内存直接映射微内核 libkrunfw 启动）',
      snapshotMechanism: '基础库聚焦直接快启（内存增量快照由上层 microsandbox 协同拓展）',
      networkControl: 'TSI（透明 Socket 伪装）免 TUN/TAP 联网 或 标准 Virtio-Net',
      deploymentFootprint: '单一 .so / .dylib 动态库嵌入宿主进程，无任何后台特权 Daemon',
    },
    capabilities: {
      isolationModel: {
        summary: '跨三大 OS 硬件 Hypervisor（KVM / HVF / WHP）',
        detail: '唯一能在苹果 M 系列 MacBook 上以库函数形态直接拉起硬件微虚机的开源轻量化内核底座。',
        level: '跨端硬件隔离',
      },
      snapshotAndBoot: {
        summary: '内嵌裁剪微内核直启，跳过传统引导固件',
        detail: '如 SQLite 一样随 CLI 进程即开即关，百毫秒级别直接执行指定目标命令与 Agent 工作区。',
        level: '极速库式快启',
      },
      filesystemAndIo: {
        summary: '跨平台内置 Virtio-fs 目录直通引擎',
        detail: '无需打包 ext4 盘即可直接把本地代码仓以读写或只读模式挂载进 Guest，完美契合编码 Agent。',
        level: 'Virtio-fs 标杆',
      },
      networkAndVault: {
        summary: '首创 TSI（Transparent Socket Impersonation）',
        detail: '将沙箱内 TCP Socket 透明透传回宿主进程 Vsock，免Root/免虚拟网卡即可连网及被代理拦截。',
        level: '免特权 TSI',
      },
      execAndControlPlane: {
        summary: '标准 C ABI (krun_create_ctx / krun_start_enter)',
        detail: '无内置调度服务，专为被 Rust/Go/Python/CLI（如 Podman Machine、microsandbox）内嵌而生。',
        level: '嵌入式 C ABI',
      },
    },
    functionalDetails: {
      kernelIsolation:
        '通过 C ABI 向外部暴露构建与启动原语：在 Linux 下直接调用 /dev/kvm，在 macOS Apple Silicon 下调用 Apple 原生 Hypervisor.framework（需签名 entitlements），同时包含 AWS Nitro Enclave 后端抽象。',
      coldStartAndSnapshot:
        '随库绑定轻量化只读微内核包 libkrunfw，跳过 BIOS/UEFI 初始化阶段直接设置寄存器跳入内核执行用户指定入口；虽然官方上游专注快启而非快照，但其 Rust crate 结构极易被派生扩展快照流（如 microsandbox）。',
      filesystemAndPersistence:
        '在 devices/src/virtio/fs/ 内置全套跨平台 Virtio-fs 实现，能把本地项目文件夹零镜像打包开销地安全映射入微虚机根或子目录，兼具只读层防护与极低目录 I/O 延迟。',
      networkEgressAndVault:
        '标志性的 TSI（透明 Socket 伪装）机制直接在内核 AF_INET 层拦截 Socket 系统调用并经由 Virtio-Vsock 转交给宿主机代发连接——意味着普通非 Root 用户也能跑隔离网络并实现精准出站管控。',
      guestDaemonAndProtocol:
        '自带精简 init 在 Guest 拉起后直接通过 execve 启动传入的命令（krun_set_exec）或守护进程，通过 Console/Terminal/Vsock 通道和外层调用者直接互通流。',
      orchestrationAndPool:
        '推崇“进程即虚拟机”去中心化理念，没有独立服务端 Controller；适用于将桌面端 Coding Agent、本地 CLI MCP 插件或自托管微虚机框架的进程粒度隔离起来。',
      observabilityAndLimits:
        '通过标准进程级 CPU/Mem/Cgroup 与控制台串口事件实现清晰监控；宿主机视角看每只微虚机就是一个普通的 OS 子进程，可被 systemd 或上层框架无缝追踪。',
      crossPlatformAndGpu:
        '同时覆盖 Linux (x86_64/ARM64/RISC-V)、macOS (Apple Silicon HVF + 甚至支持 Vulkan GPU 虚拟渲染加速) 与 AWS Nitro Enclave。',
    },
    architectureSummary:
      'libkrun 是沙箱领域的 “SQLite”：把重度复杂的跨平台硬件虚拟化浓缩为几十个 C API，既解决了开发者本机（尤其是 macOS）与线上一致运行强隔离 AI 沙箱的刚需，又彻底摆脱了特权守护进程。',
    architectureLayers: [
      'C ABI 嵌入式接口层：krun_create_ctx / krun_set_root / krun_set_exec',
      '跨平台虚拟化引擎：Linux KVM (vstate.rs) / macOS Apple HVF (hvf) / Windows WHP',
      '嵌入式内设总线：跨平台 virtio-fs 文件共享、virtio-vsock 通道与 TSI 无网卡代理',
      '精简内核引导层：libkrunfw 内存映射直启跳过 BIOS，一键进入 Guest Init',
    ],
    codeSnippetTitle: 'src/libkrun/src/api/payload.rs — 以 C ABI 动态库形态直接配置并拉起微虚机',
    codeSnippet: `// 宿主进程直接调用动态库函数，无需连接任何 Dockerd 或 VMM Daemon
// krun_set_root(ctx_id, rootfs_path) + krun_set_exec(ctx_id, "/bin/agentd", argv, envp)
// 内部通过 Virtio-fs 直通目录，通过 TSI 透明代理 Socket 网络请求`,
    maturityAndDx: {
      ecosystemSummary: '红帽 / Fedora Containers 核心团队孵化，已在 Podman Desktop、muvm 与 microsandbox 中规模使用。',
      extensibility: 'C ABI 使 Python / Go / Rust / Node 均能通过 FFI 直接嵌入硬件微虚机。',
      dxHighlights: [
        '真正打破 macOS 与 Linux 沙箱不一致魔咒，本地开发本就能以硬件虚拟化隔离高危命令',
        'TSI 网络免 Root/TAP 配置，在开发机权限受限环境下极易部署',
      ],
      knownFrictions: [
        '上游原生库本身不直接包含云端多租户分布式集群调度与对象存储内存快照管理',
        'macOS 发行二进制必须签名 com.apple.security.hypervisor entitlement',
      ],
      productionRisk: '跨进程通信高度依赖 Vsock 或标准流，面向广域多租户 SaaS 建议直接使用基于它封装的 microsandbox。',
    },
    bestFor: ['跨 macOS 与 Linux 本地编码 Agent 强沙箱化运行', '自托管桌面端 / 轻量微虚机平台底座引擎'],
    avoidWhen: ['云上无嵌套 KVM 的通用宿主机环境（无法启用 KVM/HVF）', '需要现成 K8s CRD 运维套件与企业计费管控台'],
  },
  {
    id: 'e2b',
    name: 'E2B Sandbox',
    shortName: 'E2B',
    repo: 'e2b-dev/e2b · e2b-dev/runtime',
    maintainer: 'E2B (Foundry / Dev)',
    license: 'Apache-2.0',
    language: 'Go (Orchestrator/Envd) + TS/Py SDK',
    category: 'agent-platform',
    categoryLabel: 'AI Agent 沙箱编排与执行平台',
    starTier: '15.1k Stars (SDK)',
    starCountNumeric: 15100,
    tagline: 'AI Agent 代码沙箱事实标杆：Firecracker + UFFD ~150ms 冷启、Pause/Resume 内存快照与 Envd 执行守护',
    paradigm: 'Firecracker 分布式编排 · UFFD 懒加载 · Envd ConnectRPC',
    paradigmAxisX: 74,
    paradigmAxisY: 82,
    scores: {
      isolation: 5.0,
      coldStart: 5.0,
      filesystem: 4.5,
      networkEgress: 4.5,
      execProtocol: 5.0,
      ecosystem: 5.0,
      dx: 5.0,
    },
    runtimeProfile: {
      isolationLayer: '每沙箱独占 Firecracker MicroVM + 独立 NetNS + Cgroup',
      coldStartLatency: '~150ms（Template 快照配合 Linux userfaultfd UFFD 懒加载唤醒）',
      snapshotMechanism: 'UFFD 按需缺页预取 + BeginCoWExport Roaring Bitmap 脏页增量归档',
      networkControl: '预热 NetNS 池 + nftables 动态出站 CIDR 隔离 + HTTP Egress Proxy',
      deploymentFootprint: '分布式 Go 控制面 + Nomad/ClickHouse/GCP·AWS Bare-Metal/Self-host',
    },
    capabilities: {
      isolationModel: {
        summary: 'Firecracker KVM + 每实例独立 NetNS 与 NBD 块磁盘',
        detail: '将代码生成、Shell 与无头浏览器全数隔离在单租户独立微虚机中，完全遵循强多租户云安全边界。',
        level: '行业安全标杆',
      },
      snapshotAndBoot: {
        summary: 'userfaultfd (UFFD) + CoW 增量快照 (~150ms 启动)',
        detail: '沙箱暂停前通过 envd FIFREEZE 保证磁盘一致，再通过脏页位图压缩导出实现无缝 Pause/Resume。',
        level: '极速 UFFD 引擎',
      },
      filesystemAndIo: {
        summary: 'NBD 块映射差分 Rootfs + Envd 文件流监听',
        detail: '基础模板共享只读缓存，修改全部写入轻量 NBD 差分块设备，结合 SDK 文件 Watch 事件。',
        level: 'CoW 块差分',
      },
      networkAndVault: {
        summary: 'NetNS 池化 + nftables 防火墙 + 非 DNS UDP 统计拦截',
        detail: '严格阻止沙箱向内网私网段（RFC1918）发起扫描，并按模板配置精细 Allow/Deny CIDR 白名单。',
        level: '细粒度 nftables',
      },
      execAndControlPlane: {
        summary: 'Envd (ConnectRPC + PTY + ClockSync) + 丰富 JS/Py/ACP SDK',
        detail: 'SDK 直接集成 Code Interpreter、Filesystem、PTY、Template v2 构建器与各主流 Agent 适配生态。',
        level: '生态完整标杆',
      },
    },
    functionalDetails: {
      kernelIsolation:
        '在 e2b-dev/runtime 底层 Orchestrator 中为每个沙箱拉起 Firecracker 进程并配对专属 Linux Network Namespace 与 Chrooted 目录环境，天然具备硬件虚拟化内核屏障。',
      coldStartAndSnapshot:
        '核心绝招是把 Firecracker 快照与 Linux userfaultfd（UFFD）深度结合：唤醒实例时不等待把 2GB+ 内存全部读回 RAM，而是瞬间移交缺页拦截句柄，先热启动再边跑边通过 prefetch.go 预取高频页，做到 ~150ms 级可用响应。',
      filesystemAndPersistence:
        '通过自主维护的高并发 NBD（Network Block Device）模块挂载底层只读 Template Cache 与沙箱私有可写差分盘；当执行 sandbox.pause() 时，envd 先触发 PostFsfreeze (FIFREEZE) 锁盘刷写再保存块差异。',
      networkEgressAndVault:
        '依托预创建网络槽位池迅速分配 Veth/TAP，随后由 network/firewall.go 下发动态 nftables 链封堵宿主机内网与未授权外联；同时通过 egressproxy.go 分流管控出站流量。',
      guestDaemonAndProtocol:
        '驻留 Guest 内的轻量 Go 二进制 envd 提供统一 ConnectRPC/HTTP 接口：涵盖异步命令执行、伪终端 PTY、流式文件上传下载、目录变更监听以及醒来后自动修复系统单调时钟偏移（clock_linux.go）。',
      orchestrationAndPool:
        '架构分离 API 控制层、Client Proxy 流量接入层与 Node 级 Orchestrator，依托分布式 Template Cache 与本地缓存淘汰治理数千台并发沙箱调度与按 TTL 自动休眠。',
      observabilityAndLimits:
        '内嵌 ClickHouse 指标流水、OOM Kill 探测上报（envd/internal/host/oom.go）、Firecracker 进程精细 CPU/内存计数与主机负载准入控制（hostload admission）。',
      crossPlatformAndGpu:
        '开源基础设施原生面向 Linux KVM 裸金属/支持嵌套虚拟化的云环境（Terraform 支持 AWS/GCP）；客户端 SDK 与 CLI 全平台支持通过远程 API 构建自定义 Sandbox 模板。',
    },
    architectureSummary:
      'E2B 几乎定义了现代“AI Agent 云端代码沙箱”的产品形态与性能标准——它也是目前唯一把 Firecracker + UFFD 懒加载 + NBD + Envd 全套高难度内核级工程代码全量开源（e2b-dev/runtime）的代表。',
    architectureLayers: [
      '上层体验层：TypeScript / Python / ACP SDK、Template v2 CLI 与 Code Interpreter',
      '集群控制面：API Gateway、AuthService、Client Proxy 透明多端口反向代理',
      '单机编排引擎 (orchestrator)：Template Cache、UFFD 内存页后端、NBD 差分盘、nftables 池',
      'Guest 守护进程 (envd)：FIFREEZE 一致性冻结、ConnectRPC 执行流、PTY 与时钟同步',
    ],
    codeSnippetTitle: 'packages/orchestrator/pkg/sandbox/uffd/uffd.go — UFFD 缺页懒加载与 CoW 脏页导出',
    codeSnippet: `func (u *Uffd) Prefault(ctx context.Context, offset int64, data []byte) (bool, error)
func (u *Uffd) BeginCoWExport(
    _ context.Context, dirty *roaring.Bitmap, sink io.WriterAt,
) (*userfaultfd.CoWWindow, error)`,
    maturityAndDx: {
      ecosystemSummary: '拥有业界最成熟的开发者心智与 Agent 框架集成度，OpenHands、LangGraph、Cline、Codex 社区均首选适配 E2B 接口协议。',
      extensibility: 'OpenAPI 与 ConnectRPC 契约完整，支持自定义 Docker/Buildfile 转制 MicroVM Template。',
      dxHighlights: [
        'SDK 极度顺手，Sandbox.create() 几行代码即可获得完整代码执行、PTY 与预览域名',
        'Pause/Resume 状态保存与毫秒恢复使长周期 Agent 对话中断后零成本续跑',
      ],
      knownFrictions: [
        '私有化完整自托管（Self-host）基础设施涉足 Nomad/Consul/Terraform/Bare-Metal，小团队运维门槛明显偏高',
        '自建云底座仍强依赖裸金属 KVM 资源池配额管理',
      ],
      productionRisk: '自部署开源基础设施时务必做好 NBD/UFFD 缓存盘 IO 预算隔离与空闲沙箱强制 Pause TTL，否则成本与磁盘清理压力陡增。',
    },
    bestFor: ['全行业 AI Coding / Data Analysis 产品构建云端高并发沙箱', '需要亚秒级冷启与状态 Pause/Resume 的生产 Agent'],
    avoidWhen: ['小团队只想在单台常规云主机或 K8s 集群轻量化自部署（此时 microsandbox 或 OpenSandbox 更省心）'],
  },
  {
    id: 'opensandbox',
    name: 'OpenSandbox',
    shortName: 'OpenSandbox',
    repo: 'opensandbox-group/OpenSandbox',
    maintainer: 'OpenSandbox Group (Alibaba / Community)',
    license: 'Apache-2.0',
    language: 'Python (Server) + Go (Execd/Egress/K8s)',
    category: 'agent-platform',
    categoryLabel: 'AI Agent 沙箱编排与执行平台',
    starTier: '18.1k Stars',
    starCountNumeric: 18100,
    tagline: '全能企业级 AI 沙箱平台：多后端运行时 + MITM 凭据保险库（Secret 不落沙箱）+ Bwrap/Jupyter execd + IdlePause',
    paradigm: '统一控制面（Docker/K8s/MicroVM） · Active Credential Vault · E2B-Shim',
    paradigmAxisX: 88,
    paradigmAxisY: 58,
    scores: {
      isolation: 4.5,
      coldStart: 4.5,
      filesystem: 4.5,
      networkEgress: 5.0,
      execProtocol: 5.0,
      ecosystem: 4.5,
      dx: 5.0,
    },
    runtimeProfile: {
      isolationLayer: 'K8s (Kata/gVisor) / Docker + 内层 execd Bubblewrap & Seccomp 嵌套双防',
      coldStartLatency: '~65ms P50（依托 BatchSandbox Pool 池化与 FastSandbox 预热节点）',
      snapshotMechanism: 'K8s SandboxSnapshot + IdlePause Sweeper 空闲自动休眠与策略同步恢复',
      networkControl: 'MITM Egress Sidecar + Active Credential Vault 代理侧秘钥动态注入',
      deploymentFootprint: '极易起步（本地 Docker Compose 1 分钟跑通），平滑扩展至企业 K8s 集群',
    },
    capabilities: {
      isolationModel: {
        summary: '外层多 tier 后端 + 内层 execd Bubblewrap + Seccomp + eBPF 审计',
        detail: '首创企业纵深叠加：即便外层跑在容器或微虚机内，execd 执行未知命令行前可再嵌套 bwrap 视图隔离。',
        level: '多层纵深隔离',
      },
      snapshotAndBoot: {
        summary: 'BatchSandbox Pool + IdlePause 自动休眠与策略快照',
        detail: '由 Redis 驱动的 Sweeper 自动检测闲置沙箱并触发暂停，结合热池认领做到高并发极低延迟。',
        level: '热池 + 自动休眠',
      },
      filesystemAndIo: {
        summary: 'MergedView 视图与 StagedWrite 暂存写隔离',
        detail: 'execd 在文件层原生抽象统一合并视图与暂存写清理，兼顾高速分块上传与多子会话工作区防污染。',
        level: '分层视图控制',
      },
      networkAndVault: {
        summary: 'Active Credential Vault + MITM Egress Sidecar（行业领先）',
        detail: '彻底根治大模型提示注入窃取 API Key：沙箱内只有假凭据，代理在出口处实时验证域名再代填真密钥。',
        level: '零信任凭据代填',
      },
      execAndControlPlane: {
        summary: '全能 execd (Jupyter + PTY + Browser/Desktop) + e2b-shim',
        detail: '覆盖代码解释器、WebSocket PTY、桌面/浏览器环境及对 E2B SDK 协议的零成本兼容桥接。',
        level: '全场景多模态',
      },
    },
    functionalDetails: {
      kernelIsolation:
        '控制面按需对接本地 Docker、Kubernetes BatchSandbox（挂 Kata/gVisor）或 MicroVM 运行时；而在 Guest execd 内部，自带 pkg/isolation/bwrap.go、seccomp_gen.go 与 eBPF 系统调用审计，形成罕见的内外双层边界。',
      coldStartAndSnapshot:
        '凭借 Kubernetes Pool 资源预热与 BatchSandbox CRD 调度，创建接口 P50 可低至数十毫秒；当用户长时间不交互时，idle_pause/sweeper.py 会依据活跃心跳自动触发 Pause，恢复时连同出站策略同步还原。',
      filesystemAndPersistence:
        '不仅支持高效流式文件传输，更在 execd/pkg/isolation/ 实现了 MergedView、ConfinedView 与 StagedWrite 等高级机制，允许为不同会话阶段建立可回滚/白化（whiteout）的本地挂载视图。',
      networkEgressAndVault:
        '架构最大杀手锏在 components/egress/：通过 fastsandbox_mitm.go 与 credential_vault_active.go，将真实 GitHub/OpenAI/私有库 Token 锁死在宿主机 Vault 中；沙箱即使被攻击者完全 Shell 控制，也读不到真实 Key，且请求会被 fastsandbox_policy 精确卡死在白名单域名内。',
      guestDaemonAndProtocol:
        'Go 编写的 execd 同时囊括了 Jupyter Kernel 持久上下文执行（Variables/Matplotlib 图表）、WebSocket PTY 终端、SSE 异步流、以及针对 Browser/VNC/Desktop Agent 的专有镜像与组件。',
      orchestrationAndPool:
        '服务端 Python opensandbox_server 统一暴露清晰 REST API 与 CLI (opensandbox-cli)，并贴心提供 components/e2b-shim，令原有基于 E2B SDK 开发的应用平滑迁移至企业内网 OpenSandbox。',
      observabilityAndLimits:
        '内置 OpenTelemetry 指标链路、出站丢包遥测（drop_telemetry.go）、nodeagent 宿主机资源守护及完整的 OSEP 架构演进提案体系。',
      crossPlatformAndGpu:
        '本地单机开发可通过 Docker Desktop 一键兼容 macOS/Windows/Linux；集群侧支持 K8s GPU 与异构算力 Pod Pool 调度。',
    },
    architectureSummary:
      'OpenSandbox 是 2026 年企业内网自托管 AI 沙箱综合完成度最高的全栈方案：兼顾本地 Docker 秒级起步与 K8s 热池扩缩，更率先落地了 Active Credential Vault 零秘钥泄露出站代理 这一痛点刚需。',
    architectureLayers: [
      '接入兼容层：Unified Python/TS SDK、CLI、e2b-shim 与 MCP Server',
      '控制面 (opensandbox_server)：生命周期 API、IdlePause Sweeper、RenewIntent 调度',
      '集群编排 (kubernetes)：BatchSandbox CRD、Pool 预热池与 ImageCommitter',
      '数据与安全引擎：execd (Bwrap/Jupyter/PTY) + egress (MITM Vault 秘钥代填网关)',
    ],
    codeSnippetTitle: 'components/egress/credential_vault_active.go — 出站侧凭据保险库，杜绝沙箱内秘钥泄露',
    codeSnippet: `// 沙箱内仅可见临时占位符 Token，真实 Secret 锁死在宿主机 Egress Sidecar
func captureActiveVaultSnapshot(
    r *http.Request, store *credentialvault.Store,
) func(http.ResponseWriter)
// 配合 fastsandbox_mitm 按目标 Host 与 Fencing Revision 实时校验并代填认证头`,
    maturityAndDx: {
      ecosystemSummary: '社区热度飙升（18.1k+ Stars），治理采用公开 OSEP 规范与中立 CHARTER，文档与多语言 SDK 极其完备。',
      extensibility: 'Runtime 抽象清晰，可下挂 Docker、K8s AgentSandbox 或 Firecracker，且向上提供 E2B 兼容层。',
      dxHighlights: [
        '本地一条命令拉起 Server + Docker 即可开发调试，无需搭建庞大 Nomad 集群',
        '唯一开源自带 Active Credential Vault + Browser/Desktop 运行时 + E2B Shim 的统一平台',
      ],
      knownFrictions: [
        '全量组件较多（Server、Execd、Egress、Ingress、K8s Operator），生产级全启用需熟悉多组件协同部署',
        '若只用本地默认 Docker 模式（不配 Kata/gVisor），强安全隔离依赖内层 bwrap/seccomp 而非独立 Guest 内核',
      ],
      productionRisk: '生产环境建议将 K8s 后端明确绑定至 Kata 或 gVisor RuntimeClass，并强制开启 Egress Vault 拦截内网 IP 段。',
    },
    bestFor: ['企业内网/私有云一站式自托管 Code + Browser + Desktop Agent 沙箱', '强合规要求 API 密钥绝不进入沙箱内的零信任环境'],
    avoidWhen: ['只需要一个极简零运维单机 CLI 工具（可选用 microsandbox）', '完全不想运维控制面直接采购 SaaS Cloud API'],
  },
  {
    id: 'microsandbox',
    name: 'microsandbox',
    shortName: 'microsandbox',
    repo: 'superradcompany/microsandbox',
    maintainer: 'Superrad / ZeroCore',
    license: 'Apache-2.0',
    language: 'Rust (Runtime / Agentd / Network / Vsock)',
    category: 'agent-platform',
    categoryLabel: 'AI Agent 沙箱编排与执行平台',
    starTier: '9.3k Stars',
    starCountNumeric: 9290,
    tagline: '全栈 Rust 自托管 MicroVM 平台：libkrun 硬件强隔离 + <200ms 启动 + 32MB 对象分片快照 + DNS 拦截',
    paradigm: 'Self-Hosted libkrun MicroVM · 增量对象快照 · 原生 MCP',
    paradigmAxisX: 64,
    paradigmAxisY: 34,
    scores: {
      isolation: 4.5,
      coldStart: 5.0,
      filesystem: 4.5,
      networkEgress: 4.5,
      execProtocol: 4.5,
      ecosystem: 3.5,
      dx: 4.5,
    },
    runtimeProfile: {
      isolationLayer: 'libkrun (msb_krun) 硬件虚拟化独立 Guest 内核（Linux KVM + macOS HVF）',
      coldStartLatency: '<200ms 冷启动，支持内存对象分片增量快照与瞬间 Branch 回滚',
      snapshotMechanism: 'CapturePipeline 多线程 32MB MemoryObject 打包 + agentd snapshot_patch 恢复',
      networkControl: '纯用户态网络引擎：DnsInterceptor 域名拦截 + NamePolicy + HttpDeny 防护',
      deploymentFootprint: '零 Docker/K8s 重度依赖：单一 CLI/Server 二进制同时搞定本地开发与集群自托管',
    },
    capabilities: {
      isolationModel: {
        summary: 'libkrun MicroVM 硬件隔离 + agentd rlimit 二次收敛',
        detail: '无需安装 Docker Daemon 即可在本地 Mac 与生产 Linux KVM 上实现完全一致的硬件内核级隔离。',
        level: '本地+云端硬隔离',
      },
      snapshotAndBoot: {
        summary: '32MB MemoryObjectSink 并发抓拍 + snapshot_patch',
        detail: '在底层 libkrun 上补齐了企业级内存/挂载快照流水线，支持 msb branch 环境分支切换。',
        level: '增量内存快照',
      },
      filesystemAndIo: {
        summary: 'OCI 镜像直跑 + Virtio-fs + mount_checkpoint 一致性挂载',
        detail: '直接拉取 Docker Hub OCI 镜像并在 MicroVM 中挂载运行，结合 mobility 后端支持挂起前挂载对齐。',
        level: 'OCI + Virtio-fs',
      },
      networkAndVault: {
        summary: 'Rust 用户态 DNS Interceptor + NamePolicy + HttpDeny',
        detail: '不靠复杂宿主机 iptables 就能在网络引擎内截获域名解析，按规则拒绝敏感域名或恶意 HTTP 访问。',
        level: '用户态 DNS 策略',
      },
      execAndControlPlane: {
        summary: 'agentd Vsock 流 + Sandboxfile 声明式规范 + 原生 MCP',
        detail: '内置 MCP Server 供 Claude/OpenCode 直接调用，外加轻量 Sandboxfile 与多语言客户端 SDK。',
        level: '自托管+MCP 原生',
      },
    },
    functionalDetails: {
      kernelIsolation:
        '构建于改良版 libkrun（msb_krun）之上，每只沙箱即一台独立 Guest Linux 虚拟机；无需借助特权 Docker 引擎就能兼得容器般的轻快体积与虚拟机级别的核间壁垒。',
      coldStartAndSnapshot:
        '通过 crates/runtime/lib/checkpoint/ 构建高性能并行快照管线：将 Guest RAM 切分打包为 32MB 去重 MemoryObject，唤醒时结合内存缓存池与 Guest 端 snapshot_patch 快速重置熵池和时钟。',
      filesystemAndPersistence:
        '内置 crates/image 与 crates/filesystem 处理标准 OCI 镜像拉取解压、Overlay 盘层以及 mount_checkpoint.rs 对外挂目录的状态捕捉，保障沙箱挂起恢复前后工作目录无缝接续。',
      networkEgressAndVault:
        'crates/network/lib/engine/ 完全用 Rust 实现了沙箱网关网络引擎：包含 DNS 请求截获（dns/interceptor.rs）、域名策略决策（name_policy.rs）、响应改写以及 HTTP 层拒绝策略（http_deny.rs）。',
      guestDaemonAndProtocol:
        'Guest 内部由极低底噪的 Rust agentd 接管运行（包含 heartbeat.rs、exec_output.rs、tcp.rs 转发），宿主机通过全平台 crates/vsock/ 建立零 TCP 依赖的控制与命令交互流。',
      orchestrationAndPool:
        '提供简洁单机 Daemon 与 REST Control Server（runtime/lib/runner/control/server.rs），支持类似 Git 的沙箱状态分支管理、CPU 拓扑精细绑定及内置 MCP 服务直连主流 Agent。',
      observabilityAndLimits:
        '内置 metrics-collector 收集内存页利用、I/O 速率、检查点迁移预估及详尽的 boot_error 诊断渲染，提升自托管故障排错效率。',
      crossPlatformAndGpu:
        '最大亮点是开发者可用同一份 Sandboxfile 和命令在 macOS Apple Silicon (HVF) 与 Linux 生产机 (KVM) 获得完全一致的真实 MicroVM 硬件隔离体验。',
    },
    architectureSummary:
      'microsandbox 精准卡位“不愿买昂贵云 SaaS、也不想运维重型 E2B/Nomad 集群，但要求真实硬件隔离”的自托管开发者市场——尤其是一份 Rust 代码跨 Mac/Linux 并具备完整 32MB 内存增量快照。',
    architectureLayers: [
      '交互入口层：CLI (msb / Sandboxfile)、TS/Py/Rust SDK、原生 MCP Server',
      '运行时调度层 (crates/runtime)：CPU 拓扑规划、Control Server、32MB 并行快照管线',
      '网络与存储层：crates/network (DNS Interceptor/HTTP Deny) + OCI 镜像 / Mobility FS',
      '硬件微虚机层：msb_krun (KVM/HVF) ⇄ Virtio-Vsock ⇄ Guest agentd (PID 1)',
    ],
    codeSnippetTitle: 'crates/runtime/lib/checkpoint/capture_pipeline.rs — 并行 32MB 内存对象打包快照',
    codeSnippet: `pub(super) const MEMORY_OBJECT_PACK_SIZE: usize = 32 * 1024 * 1024;
pub(super) struct MemoryObjectSink {
    sender: Option<mpsc::SyncSender<Pack>>,
    completed: mpsc::Receiver<CompletedPack>,
}`,
    maturityAndDx: {
      ecosystemSummary: '开源自托管 MicroVM 新锐黑马（9.3k+ Stars），极受个人开发者、本地 Coding Agent 与私有团队青睐。',
      extensibility: 'OCI 镜像直跑、Sandboxfile 类似 Dockerfile，且自带 MCP 模式无缝挂载桌面端 Agent。',
      dxHighlights: [
        '一条命令安装启动，开发机 macOS 与线上 Linux 共享真实硬件虚拟化语义',
        '纯 Rust 实现无复杂外部依赖，相比搭建整套 E2B 集群部署门槛低一个数量级',
      ],
      knownFrictions: [
        '超大规模多节点分布式自动调度与 K8s 企业运维生态仍在快速演进中（偏单机/小集群自托管强）',
        '若要运行在无 KVM 的普通云服务器（如常规 AWS EC2 t3/c5）上仍受硬件嵌套限制',
      ],
      productionRisk: '生产高并发跨节点集群场景需配合自建路由网关与节点发现，并做好 /dev/kvm 设备节点权限配置。',
    },
    bestFor: ['中小团队自托管硬件级强隔离 Agent 沙箱（低运维成本）', '要求 Mac 开发与 Linux 生产体验一致的本地 Coding MCP 沙箱'],
    avoidWhen: ['需要现成万级 Pod K8s Operator 与多地域计费路由大集群', '宿主机无法启用 KVM 嵌套虚拟化'],
  },
  {
    id: 'k8s-agent-sandbox',
    name: 'K8s Agent Sandbox',
    shortName: 'K8s Sandbox',
    repo: 'kubernetes-sigs/agent-sandbox',
    maintainer: 'Kubernetes SIG Apps / Google',
    license: 'Apache-2.0',
    language: 'Go (Kubernetes CRDs & Controllers)',
    category: 'agent-platform',
    categoryLabel: 'AI Agent 沙箱编排与执行平台',
    starTier: '4.8k Stars',
    starCountNumeric: 4800,
    tagline: 'Kubernetes SIG 官方声明式 Agent 沙箱标准：WarmPool 亚秒认领 + 休眠保留 PVC + gVisor/Kata 无缝接驳',
    paradigm: 'K8s CRD 标准件 · SandboxWarmPool + SandboxClaim · Gateway 路由',
    paradigmAxisX: 94,
    paradigmAxisY: 72,
    scores: {
      isolation: 4.5,
      coldStart: 4.5,
      filesystem: 4.5,
      networkEgress: 4.5,
      execProtocol: 4.0,
      ecosystem: 5.0,
      dx: 4.0,
    },
    runtimeProfile: {
      isolationLayer: '标准解耦 runtimeClassName 注入（原生接驳 gVisor 或 Kata Containers）',
      coldStartLatency: '<500ms（通过 SandboxWarmPool + SandboxClaim 亚秒级摘取预热 Pod）',
      snapshotMechanism: 'WarmPool 预热池热替换 + Replicas: 0 冻结并持久保留 PVC 状态卷',
      networkControl: 'Headless Service 稳定身份 + K8s Gateway Router / PodTunnel + NetworkPolicy',
      deploymentFootprint: '标准 K8s Controller/Helm 部署，与既有一切云原生集群（GKE/EKS/ACK）融为一体',
    },
    capabilities: {
      isolationModel: {
        summary: '标准 RuntimeClass 挂载 gVisor / Kata，兼容企业合规基线',
        detail: '不另行发明私房沙箱技术，而是让平台工程团队沿用最信赖的 gVisor 或 Kata 安全内核。',
        level: 'K8s 安全规范',
      },
      snapshotAndBoot: {
        summary: 'SandboxWarmPool + SandboxClaim 原子热摘取',
        detail: '通过提前维持冷热平衡池消除拉镜像和启动 Pod 耗时，并发爆发下支持滞后退避与互斥独占认领。',
        level: 'WarmPool 亚秒启',
      },
      filesystemAndIo: {
        summary: 'PersistentVolumeClaimTemplate 跨休眠保留数据盘',
        detail: '把 Sandbox 从无状态 Pod 升级为有状态长寿命单例实体，Replicas 缩至 0 后 PVC 依然完整保留。',
        level: '有状态持久 PVC',
      },
      networkAndVault: {
        summary: '稳定 DNS 域名 + Gateway Router / PodTunnel 数据通路',
        detail: '兼容 Cilium/Calico K8s 网络策略，同时官方 SDK 自带 Gateway 外部代理路由与开发态隧道。',
        level: 'Gateway / CNI',
      },
      execAndControlPlane: {
        summary: 'WriteBehind 抗高并发队列 + TTL ShutdownTime 自动治理',
        detail: '专为大规模高频创建/销毁沙箱优化，提供 Go/Python Client 统一调用入口。',
        level: 'SIG 标准控制器',
      },
    },
    functionalDetails: {
      kernelIsolation:
        '作为 Kubernetes SIG-Apps 官方标准件，SandboxSpec.PodTemplate 允许为不同类型的 Agent 模板声明各异的 runtimeClassName（如代码安全执行走 gvisor / kata，普通浏览器爬行配细粒度 Seccomp）。',
      coldStartAndSnapshot:
        'extensions/controllers/sandboxwarmpool_controller.go 预先拉起并保持处于 Ready 状态的待命池；一旦 Agent 发起创建 SandboxClaim，控制器原子摘取最就绪 Pod 并转移 OwnerReference，绕过慢速容器调度冷启链。',
      filesystemAndPersistence:
        '普通 Deployment 无法给每个动态会话分配独立且可休眠保盘的磁盘；Sandbox CRD 原生管理 Pod 与其绑定 PersistentVolumeClaimTemplate 的全生命周期，缩容置零（休眠）后再次拉起仍能看到昨日的代码与依赖。',
      networkEgressAndVault:
        '依托 K8s Service 与 NetworkPolicy 为每个沙箱生成唯一稳定 FQDN 并锁定入/出站策略；同时项目在 clients/go/sandbox/ 与 router 中集成了一套轻量网关路由与 PodTunnel 穿透方案。',
      guestDaemonAndProtocol:
        '保持镜像高度纯净自由，官方提供配套 Go/Python 客户端、轻量执行入口接口，可与 OpenSandbox Control Plane 配合作为底层 K8s 调度基建使用（OpenSandbox 已实现原生集成）。',
      orchestrationAndPool:
        '控制器在生产级高并发调谐上做足了功课：引入 writebehind_requeue.go 缓解状态高频变更对 etcd/APIServer 的冲击，warmpool_expectations.go 严防并发抢占导致 Pod 过量创建，原生内置过期时间自动销毁。',
      observabilityAndLimits:
        '完整集成 K8s Events、Condition 状态机、ResourceQuota 与 LimitRange，完全复用平台团队既有的 Prometheus / Grafana 体系。',
      crossPlatformAndGpu:
        '作为纯粹基于 K8s API 的云原生控制面，天然横跨 GKE、EKS、AKS 及任意自建 K8s（x86/ARM），对 GPU Operator 节点资源请求（nvidia.com/gpu）开箱支持。',
    },
    architectureSummary:
      'Kubernetes SIG Agent Sandbox 补齐了云原生集群跑自主 AI Agent 缺失的最后一块核心拼图：用官方标准化的 WarmPool + 有状态单例 CRD + 稳定路由，把强隔离沙箱无缝纳入公司现有的 K8s 平台工程体系。',
    architectureLayers: [
      '扩展调度 CRDs：SandboxTemplate + SandboxWarmPool + SandboxClaim（亚秒认领与 TTL）',
      '核心有状态 CRD：Sandbox（Pod + 绑定 PVC 持久卷 + 休眠缩容置零）',
      '数据面接入：SandboxRouter + Kubernetes Gateway API + Go/Python clients/sandbox',
      '底座运行时：灵活插件式挂载 gVisor (runsc) 或 Kata Containers (Dragonball)',
    ],
    codeSnippetTitle: 'extensions/controllers/sandboxclaim_controller.go — WarmPool 热 Pod 原子认领与过期治理',
    codeSnippet: `func (r *SandboxClaimReconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error)
func (r *SandboxClaimReconciler) reconcileActive(
    ctx context.Context, claim *extensionsv1beta1.SandboxClaim,
) (*v1beta1.Sandbox, error) // 从 WarmPool 互斥摘取就绪 Pod，并校验 ShutdownTime TTL`,
    maturityAndDx: {
      ecosystemSummary: '由 Google 工程师主导在 Kubernetes SIG 推进孵化，OpenSandbox 等开源平台已将其视为标准 K8s 沙箱底座协议。',
      extensibility: '遵循标准 K8s Controller Runtime，支持结合任何 CNI、CSI 存储类及 gVisor/Kata RuntimeClass。',
      dxHighlights: [
        'K8s 平台团队无需维护一套独立调度系统（如 Nomad），全部收敛到标准 kubectl/CRD 与 GitOps',
        'WarmPool 与 WriteBehind 机制直接解决原生 K8s Deployment 跑 Agent 沙箱启动慢、状态不持久两大顽疾',
      ],
      knownFrictions: [
        '没有内建如 E2B UFFD 那样颗粒度的跨进程内存冻结热克隆与 MITM 凭据保险库，需上层搭配 OpenSandbox 或自行扩展镜像',
        '纯个人开发者本地开发若无 kind/minikube 集群会显得过重',
      ],
      productionRisk: 'WarmPool 预热副本数需随业务峰谷做弹性预测，否则闲置预热 Pod 会持续占用集群预留内存。',
    },
    bestFor: ['中大型公司已重度投资 Kubernetes + gVisor/Kata 安全合规体系的平台底座', '需要跨休眠长期保留 PVC 代码仓状态的有状态长周期沙箱'],
    avoidWhen: ['团队无专职 K8s 运维且只想在几台单机跑轻量微虚机（推荐 microsandbox）', '苛求跨进程 UFFD 内存热快照 Fork（推荐 E2B）'],
  },
];

export const SANDBOX_SUBSTRATE_BENCHMARKS: SandboxSubstrateBenchmark[] = [
  {
    id: 'firecracker-kvm',
    name: 'Firecracker KVM MicroVM',
    category: '硬件虚拟化 VMM',
    isolationBoundary: '独立 Guest Linux 内核 + EPT 页表 + Jailer pivot_root + Seccomp（最高隔离等级）',
    coldStartAndMem: '~125ms 冷启（UFFD 恢复 <100ms）；VMM 底噪 ~5MB RAM/实例',
    snapshotAndCow: '原生 Full/Diff RAM 快照 + Linux userfaultfd 懒加载缺页（E2B 核心）',
    syscallAndDevice: '仅模拟 4~5 个极简 VirtIO 设备，无 BIOS/GPU 透传，攻击面极小',
    representativeSystems: 'Firecracker · E2B Runtime · AWS Lambda',
    idealScenario: '高密度多租户不可信 AI 代码沙箱云平台、并发脉冲级 Pause/Resume',
    limitations: '必须 Linux KVM（裸金属/嵌套虚拟化）；无 macOS 本地运行支持、无 GPU 直通',
  },
  {
    id: 'gvisor-sentry',
    name: 'gVisor 用户态内核 (runsc)',
    category: '用户态系统调用拦截',
    isolationBoundary: 'Go Sentry 用户态重写 Linux 内核，宿主机仅暴露 ~68 个白名单 Syscall',
    coldStartAndMem: '~100–250ms 标准容器起速；支持原生 Sentry Checkpoint/Restore 快照',
    snapshotAndCow: '原生 runsc checkpoint/restore + Gofer OverlayFS；无需 KVM 硬件辅助',
    syscallAndDevice: '内置 Go Netstack 网络栈、Gofer/Lisafs VFS 与 nvproxy GPU 代理',
    representativeSystems: 'gVisor · K8s Agent Sandbox · Modal · GKE Sandbox',
    idealScenario: '普通公有云 K8s 虚拟机节点零改动强化沙箱边界、需要安全透传 GPU 跑推理',
    limitations: '密集系统调用/大量小文件编译存在 ~20–40% 切换开销；极冷门 Syscall 偶有兼容差异',
  },
  {
    id: 'kata-dragonball',
    name: 'Kata Containers (Dragonball)',
    category: 'OCI 硬件虚拟化容器',
    isolationBoundary: '每 Pod 独立 Guest 内核（Dragonball / CH / Firecracker），支持 TDX/SEV 机密计算',
    coldStartAndMem: '~350–650ms 冷启（搭配 WarmPool/Template <200ms）；实例底噪 ~60–120MB',
    snapshotAndCow: 'VM Template KSM 内存共享 + runtime-rs 在线热升级，完美挂载 K8s PVC',
    syscallAndDevice: 'Virtio-fs + Virtio-blk (OverlayBD) + TC-redirect 复用 CNI + VFIO GPU 直通',
    representativeSystems: 'Kata Containers · OpenSandbox K8s · K8s Agent Sandbox',
    idealScenario: '大型企业 K8s 生产集群兼顾 CNI/Calico 安全网格、GPU 直通与最高合规隔离',
    limitations: '冷启与单实例基础内存占比较 Firecracker 重，需要 KVM 裸金属/嵌套虚拟化支持',
  },
  {
    id: 'libkrun-hvf',
    name: 'libkrun 嵌入式 MicroVM',
    category: '跨平台嵌入式 Hypervisor',
    isolationBoundary: '独立微虚机内核，Linux 用 KVM、macOS 用 Apple HVF、支持 AWS Nitro',
    coldStartAndMem: '~60–180ms 内存映射微内核直启，无后台 Daemon；上层可扩展 32MB 对象快照',
    snapshotAndCow: '上游聚焦零引导极速快启；microsandbox 在其上实现 32MB 分片并行快照',
    syscallAndDevice: '跨端 Virtio-fs 直通本地工作区 + 首创 TSI 免特权 Root 透明 Socket 网络',
    representativeSystems: 'libkrun · microsandbox · Podman Machine',
    idealScenario: '本地 Mac 与生产 Linux 一致化强隔离编码沙箱、低运维成本单机/自托管平台',
    limitations: '需物理机 KVM/HVF 支持；未集成企业分布式 K8s 集群级调度编排器',
  },
  {
    id: 'bwrap-seccomp',
    name: 'Bubblewrap + Landlock + Seccomp',
    category: 'OS 命名空间内层微沙箱',
    isolationBoundary: '与宿主机共享内核（User/Mount/PID NS + Seccomp BPF），依赖宿主内核补丁',
    coldStartAndMem: '<15ms 毫秒拉起，几乎零额外内存底噪',
    snapshotAndCow: '无 VM 内存快照（需结合 OverlayFS/StagedWrite 或 Git Worktree 做文件回滚）',
    syscallAndDevice: '直接访问宿主核：I/O 零虚拟化损耗，常用于沙箱内部二次命令约束',
    representativeSystems: 'Bubblewrap · OpenSandbox execd · Codex CLI / DSH',
    idealScenario: '本地单用户 CLI Agent 高频轻量沙箱，或在容器/微虚机内部作嵌套子命令防线',
    limitations: '共享内核无法抵御未知 Linux 内核提权漏洞（0-day CVE），不建议直接裸跑公网匿名多租户代码',
  },
  {
    id: 'k8s-warmpool-overlay',
    name: 'K8s WarmPool + Overlay + UFFD',
    category: '云原生池化与状态编排底座',
    isolationBoundary: '策略与隔离解耦：调度层统一接驳 gVisor/Kata/E2B，网路侧集成 Egress MITM 代理',
    coldStartAndMem: '~65ms–300ms 池化认领就绪；IdlePause 自动休眠释放算力并保 PVC/镜像差异',
    snapshotAndCow: 'Pre-warmed Pod 池认领 + BatchSandbox/SandboxSnapshot 同步策略快照',
    syscallAndDevice: '支持 Egress Active Credential Vault（密钥不出Proxy）、Gateway 域名动态转发',
    representativeSystems: 'K8s Agent Sandbox · OpenSandbox · E2B Orchestrator',
    idealScenario: 'SaaS 与企业平台高并发突发流量（千级并发 Agent 并行编码、浏览器自动化）',
    limitations: '引入控制面运维组件（Controller/Redis/API），需针对空池预热成本做自动弹性伸缩调优',
  },
];

export const SANDBOX_FUNCTIONAL_TOPICS: SandboxFunctionalTopic[] = [
  {
    id: 'isolation',
    title: '内核隔离深度与逃逸攻击面对比',
    shortTitle: '内核隔离深度',
    subtitle: '深入剖析用户态内核（gVisor）vs 独立硬件微虚机内核（Firecracker/Kata/libkrun）vs 嵌套 Bwrap 各自截获的边界与防护重心。',
    engineeringTakeaway:
      '公网多租户/高危匿名代码执行应坚持 KVM MicroVM（Firecracker/Kata/libkrun）或无 KVM 条件下的 gVisor Sentry；纯粹 Bubblewrap 命名空间只适合作为本地可信环境或容器内层的第二道防线。',
    columns: ['代表项目', '核心隔离范式', '宿主机暴露边界', '提权防护与特权要求'],
    rows: [
      {
        frameworkId: 'firecracker',
        frameworkName: 'Firecracker',
        cells: ['Linux KVM 独立 Guest 内核', '仅极简 VirtIO 与静态编译 Seccomp BPF', 'Jailer unshare + pivot_root + drop caps，需 KVM'],
      },
      {
        frameworkId: 'gvisor',
        frameworkName: 'gVisor',
        cells: ['Go Sentry 用户态应用内核 (Systrap/KVM)', '宿主核仅暴露 ~68 个白名单系统调用', 'Go 内存安全拦截内核漏洞，普通云 VM 零 KVM 可跑'],
      },
      {
        frameworkId: 'kata',
        frameworkName: 'Kata Containers',
        cells: ['Dragonball/CH/Firecracker Pod 级虚机', '独立 Guest 内核 + Hybrid-Vsock', '支持 Intel TDX/SEV-SNP 机密计算与 SELinux'],
      },
      {
        frameworkId: 'libkrun',
        frameworkName: 'libkrun',
        cells: ['嵌入式进程级硬件微虚机（KVM/HVF）', '无宿主特权后台 Daemon，TSI 免网卡', 'macOS Apple HVF 原生签名 + Linux KVM'],
      },
      {
        frameworkId: 'e2b',
        frameworkName: 'E2B Sandbox',
        cells: ['每沙箱独占 Firecracker MicroVM', '独立 NetNS + Chrooted 工作区 + Cgroup', 'AWS/GCP Bare-Metal KVM 硬件级全隔离'],
      },
      {
        frameworkId: 'opensandbox',
        frameworkName: 'OpenSandbox',
        cells: ['多后端（Kata/gVisor/Docker）+ 内层 Bwrap', 'execd 动态生成 Seccomp + eBPF 行为审计', '内外双防：即便外层跑普通容器内层亦受限于 bwrap'],
      },
      {
        frameworkId: 'microsandbox',
        frameworkName: 'microsandbox',
        cells: ['msb_krun（libkrun）自托管微虚机', '独立 Guest 内核 + Vsock 控制面', '内部 agentd 叠加 rlimit 资源天花板限制'],
      },
      {
        frameworkId: 'k8s-agent-sandbox',
        frameworkName: 'K8s Agent Sandbox',
        cells: ['K8s 标准 RuntimeClass 声明式挂载', '按模板无缝注入 gVisor 或 Kata', '全面继承 K8s Pod Security Standard 与 Seccomp'],
      },
    ],
  },
  {
    id: 'snapshot',
    title: '冷启动优化、内存快照（UFFD）与 WarmPool 机制对比',
    shortTitle: '冷启与快照克隆',
    subtitle: 'AI Agent 从等待代码运行到恢复中断会话高度敏感启动延迟：拆解按需懒加载（UFFD）、对象分片与池化认领的工程差异。',
    engineeringTakeaway:
      'E2B 以 Linux userfaultfd（UFFD）懒加载做到 150ms 级连带整套 RAM 状态瞬间恢复，技术门槛最高但体验最佳；K8s 生态（OpenSandbox / Agent Sandbox）则利用 WarmPool 预热池实现极高稳定性的亚秒认领。',
    columns: ['代表项目', '典型冷启动 / 唤醒耗时', '内存与状态快照机制', '休眠与并发扩容策略'],
    rows: [
      {
        frameworkId: 'firecracker',
        frameworkName: 'Firecracker',
        cells: ['~125ms 冷启（快照唤醒 <50ms）', 'Full / Diff vmstate+mem + 原生 UFFD 支持', '配合 snapshot-editor 与 VirtIO-Balloon 扩缩内存'],
      },
      {
        frameworkId: 'gvisor',
        frameworkName: 'gVisor',
        cells: ['~100–250ms 容器启动', '原生 runsc checkpoint / restore 状态镜像', '无需 CRIU 即可序列化 Sentry 状态实现极速克隆'],
      },
      {
        frameworkId: 'kata',
        frameworkName: 'Kata Containers',
        cells: ['~350–650ms（池化后 <200ms）', 'VM Template 只读内存共享 + shim persist', '配合 K8s WarmPool 消除高并发启动长尾'],
      },
      {
        frameworkId: 'libkrun',
        frameworkName: 'libkrun',
        cells: ['~60–150ms 极速启动', '内置 libkrunfw 微内核跳过 BIOS 引导', '以“瞬起瞬毁”为主，内存快照由上层实现'],
      },
      {
        frameworkId: 'e2b',
        frameworkName: 'E2B Sandbox',
        cells: ['~150ms（UFFD 恢复唤醒）', 'UFFD 按需缺页预取 + CoW RoaringBitmap 增量导出', 'envd FIFREEZE 锁盘刷写后秒级 Pause/Resume'],
      },
      {
        frameworkId: 'opensandbox',
        frameworkName: 'OpenSandbox',
        cells: ['~65ms P50（热池分配）', 'SandboxSnapshot + 网络策略原子状态快照', 'Redis IdlePause Sweeper 检测空闲探针自动休眠'],
      },
      {
        frameworkId: 'microsandbox',
        frameworkName: 'microsandbox',
        cells: ['<200ms 本地/自托管冷启', '32MB MemoryObjectSink 并行抓拍 + snapshot_patch', '支持类似 Git 的环境 Branch 快照与快速回滚'],
      },
      {
        frameworkId: 'k8s-agent-sandbox',
        frameworkName: 'K8s Agent Sandbox',
        cells: ['<500ms（WarmPool 认领）', 'Replicas: 0 休眠缩容 + PVC 持久数据保留', 'WarmPoolExpectations 防过创建 + WriteBehind 队列'],
      },
    ],
  },
  {
    id: 'filesystem',
    title: '根文件系统、写时复制（CoW）与宿主机共享 VFS 对比',
    shortTitle: '文件系统与 CoW',
    subtitle: '编码与数据分析 Agent 高频读写仓库代码与安装依赖包，对比块存储（Virtio-blk/NBD）与代理/直通文件体系（Gofer/Virtio-fs）。',
    engineeringTakeaway:
      '多租户云平台首选 NBD/Block CoW 差分存储（彻底杜绝宿主机文件系统混用风险）；面向本地开发机或需要直接编辑大仓库的编码 Agent，libkrun/Kata 的 Virtio-fs 与 OpenSandbox MergedView 更高效。',
    columns: ['代表项目', 'Rootfs 与镜像方案', '宿主机文件交互与隔离边界', '持久化与一致冻结保障'],
    rows: [
      {
        frameworkId: 'firecracker',
        frameworkName: 'Firecracker',
        cells: ['ext4 块镜像（VirtIO-Block + io_uring）', '不支持宿主机目录透传，全走块设备隔离', 'RateLimiter 令牌桶严格防 IOPS 噪声邻居'],
      },
      {
        frameworkId: 'gvisor',
        frameworkName: 'gVisor',
        cells: ['OCI Overlay + Sentry 内存 VFS', 'Gofer 独立代理进程 (Lisafs 协议) 拦截宿主穿透', 'Directfs 按需加速受控路径读写，防符号链接逃逸'],
      },
      {
        frameworkId: 'kata',
        frameworkName: 'Kata Containers',
        cells: ['OverlayBD 按需块或 devmapper', 'Virtio-fs（共享）或 Virtio-blk（强隔）双选', '直接映射 K8s PVC/CSI 持久化企业存储卷'],
      },
      {
        frameworkId: 'libkrun',
        frameworkName: 'libkrun',
        cells: ['OCI 解压目录或本地工程目录', '内置跨端 Virtio-fs 零打包直挂本地仓库', '支持只读 Rootfs 保护（ReadOnlyFs）防篡改'],
      },
      {
        frameworkId: 'e2b',
        frameworkName: 'E2B Sandbox',
        cells: ['NBD (Network Block Device) + 缓存基座', 'Chrooted 路径校验 + envd 流式读写接口', '暂停前 envd PostFsfreeze 强刷确保盘面一致'],
      },
      {
        frameworkId: 'opensandbox',
        frameworkName: 'OpenSandbox',
        cells: ['OCI / OverlayBD 多层容器与虚机底座', 'execd MergedView 与 StagedWrite 分层视图', '内置 Whiteout 机制与高并发流式文件分块接口'],
      },
      {
        frameworkId: 'microsandbox',
        frameworkName: 'microsandbox',
        cells: ['OCI 镜像自动拉取 + Overlay 层', 'Virtio-fs + mobility 后端支持跨点挂载', 'mount_checkpoint 保障挂起前外部卷一致重挂'],
      },
      {
        frameworkId: 'k8s-agent-sandbox',
        frameworkName: 'K8s Agent Sandbox',
        cells: ['标准 OCI 容器镜像层', 'K8s PersistentVolumeClaimTemplate 强绑定', 'Pod 缩容至 0 休眠期间 PVC 盘面无损留存'],
      },
    ],
  },
  {
    id: 'network_egress',
    title: '零信任出站防火墙（Egress）与凭据代理架构对比',
    shortTitle: '网络出站与凭据',
    subtitle: '当大模型受提示注入攻击企图外泄环境变量里的 API Key 或扫描内网 VPC 时，各框架在网桥、协议栈与 Proxy 层的拦截设计。',
    engineeringTakeaway:
      '2026 年沙箱网络设计的最大分水岭是“Credential Vault 外置化”：OpenSandbox 把真实 Secret 留在宿主机 MITM Sidecar 动态代填；E2B 则依赖每实例 NetNS + nftables 从底层阻断私有网段扫描。',
    columns: ['代表项目', '网络数据面形态', '内网探测与外联白名单机制', 'API 凭据防泄露与端口预览'],
    rows: [
      {
        frameworkId: 'firecracker',
        frameworkName: 'Firecracker',
        cells: ['VirtIO-Net + 宿主机 TAP 网卡', '内置 MMDS 拦截 169.254.169.254 云元数据', '由上层 NetNS / nftables 完成出站过滤与限速'],
      },
      {
        frameworkId: 'gvisor',
        frameworkName: 'gVisor',
        cells: ['纯 Go 用户态 Netstack TCP/IP 栈', '用户态内置 iptables + conntrack 隔绝宿主网络核', '配合 K8s NetworkPolicy 严密管控 Pod 外出'],
      },
      {
        frameworkId: 'kata',
        frameworkName: 'Kata Containers',
        cells: ['TC-redirect / macvtap 接入 K8s CNI', '直接继承 Cilium eBPF / Calico 网络安全策略', '完全兼容企业既有 Service Mesh 与 Ingress'],
      },
      {
        frameworkId: 'libkrun',
        frameworkName: 'libkrun',
        cells: ['首创 TSI (Vsock 透传 Socket) 或 TAP', '无需 Root/CAP_NET_ADMIN，宿主进程可控出站', '适合受限本地桌面环境拦截不安全外连'],
      },
      {
        frameworkId: 'e2b',
        frameworkName: 'E2B Sandbox',
        cells: ['预分配 NetNS Slot 池 + TAP 网卡', 'nftables 动态下发 Allow/Deny CIDR 封锁私网', 'Egress Proxy 分流 + Client Proxy 透明域名映射'],
      },
      {
        frameworkId: 'opensandbox',
        frameworkName: 'OpenSandbox',
        cells: ['Egress Sidecar + Ingress Gateway', 'fastsandbox_policy 实时动态修订域名策略', 'Active Credential Vault MITM 代填真实 Secret'],
      },
      {
        frameworkId: 'microsandbox',
        frameworkName: 'microsandbox',
        cells: ['全 Rust 自研用户态虚拟网络引擎', '内置 DnsInterceptor + NamePolicy + HttpDeny', '无需写复杂宿主机 iptables 即可拦截恶意外联'],
      },
      {
        frameworkId: 'k8s-agent-sandbox',
        frameworkName: 'K8s Agent Sandbox',
        cells: ['Headless Service 唯一 FQDN + Gateway', '标准 K8s NetworkPolicy 防横向 VPC 探测', '官方内置 PodTunnel 与 Gateway Router 代理'],
      },
    ],
  },
  {
    id: 'exec_protocol',
    title: 'Guest 执行守护进程、有状态代码解释与终端流协议对比',
    shortTitle: '执行与终端协议',
    subtitle: '深入对比 envd、execd、agentd 与 kata-agent 如何承载 Jupyter 状态变量、WebSocket PTY 终端与实时文件流。',
    engineeringTakeaway:
      '底层 VMM（Firecracker/libkrun）只管起虚拟机，不负责好用的上层接口；真正决定 Agent 开发体验的是 Guest 内常驻的 Go/Rust 执行守护进程（如 E2B envd 的 ConnectRPC 与 OpenSandbox execd 的 Jupyter+PTY）。',
    columns: ['代表项目', 'Guest 内守护进程', '传输通道与 RPC 协议', '代码解释器 / PTY 与监控特性'],
    rows: [
      {
        frameworkId: 'firecracker',
        frameworkName: 'Firecracker',
        cells: ['不绑定内置 Daemon（由上层镜像提供）', 'VirtIO-Vsock 透明多路复用至 Unix Socket', '提供原生零网络开销的宿主-Guest 双向字节流通道'],
      },
      {
        frameworkId: 'gvisor',
        frameworkName: 'gVisor',
        cells: ['无镜像内置要求（Sentry 控制面托管）', 'runsc control Unix Socket + OCI CRI Exec', '镜像保持零侵入，通过控制面直采系统指标'],
      },
      {
        frameworkId: 'kata',
        frameworkName: 'Kata Containers',
        cells: ['kata-agent（极轻量 Rust 守护进程）', 'ttrpc over Hybrid-Vsock（比 gRPC 更省内存）', '支持单 Pod 多容器命名空间切换与实时标准流'],
      },
      {
        frameworkId: 'libkrun',
        frameworkName: 'libkrun',
        cells: ['精简内置 C init 直起目标进程', 'VirtIO-Console / Vsock 直连宿主机回调', '支持将单次命令或 agentd 当作 VM 主进程运行'],
      },
      {
        frameworkId: 'e2b',
        frameworkName: 'E2B Sandbox',
        cells: ['envd（Go 编写，集成入基础模板）', 'ConnectRPC / HTTP2 (49983 端口) 经代理路由', '含 Code Interpreter、PTY、WatchDir、OOM 及 ClockSync'],
      },
      {
        frameworkId: 'opensandbox',
        frameworkName: 'OpenSandbox',
        cells: ['execd（Go 全能运行引擎）+ e2b-shim', 'HTTP SSE 流式命令 + WebSocket PTY 终端', '原生集成 Jupyter Kernel 变量状态保持与桌面/浏览器支撑'],
      },
      {
        frameworkId: 'microsandbox',
        frameworkName: 'microsandbox',
        cells: ['agentd（Rust PID 1 接管初始化）', '全跨平台 Rust Vsock Stream + 内置 MCP', '原生 REPL 执行与精确分离标准错误/心跳保活'],
      },
      {
        frameworkId: 'k8s-agent-sandbox',
        frameworkName: 'K8s Agent Sandbox',
        cells: ['由用户镜像定制（可选内置 sandboxd）', 'SandboxRouter + Gateway / K8s API Exec', '面向长运行有状态会话解耦任何具体 Agent 运行时'],
      },
    ],
  },
  {
    id: 'control_plane',
    title: '多租户控制面、生命周期治理与运维复杂度对比',
    shortTitle: '控制面与扩缩容',
    subtitle: '从单人本机开发到万级并发 SaaS：评估调度队列防抖、僵尸沙箱空闲自动休眠、模板构建与运维心智成本。',
    engineeringTakeaway:
      '小团队求快与本地自托管首选 microsandbox 或 Docker 模式 OpenSandbox；已有 K8s 平台团队首选 K8s Agent Sandbox + OpenSandbox；专攻商业高密度无服务器代码 SaaS 可深入对标 E2B Orchestrator 架构。',
    columns: ['代表项目', '集群调度架构与状态存储', '僵尸实例治理与空闲休眠', '开发门槛与生产运维负载'],
    rows: [
      {
        frameworkId: 'firecracker',
        frameworkName: 'Firecracker',
        cells: ['单进程单 VM（无集群控制器）', '需外层编排器下发 Pause / Balloon 指令', '作为底层引擎引入，自建平台研发周期较长'],
      },
      {
        frameworkId: 'gvisor',
        frameworkName: 'gVisor',
        cells: ['标准 OCI Shim，直接依托 K8s 调度', '跟随 Pod 生命周期与 K8s HPA 缩放', 'K8s 集群装上 runsc 即用，几乎无新控制面学习成本'],
      },
      {
        frameworkId: 'kata',
        frameworkName: 'Kata Containers',
        cells: ['runtime-rs containerd Shim v2', '通过 K8s Pod 与 Template 生命周期联动', '需规划裸金属节点池及 VM 内核镜像版本发布'],
      },
      {
        frameworkId: 'libkrun',
        frameworkName: 'libkrun',
        cells: ['去中心化（嵌入式库随进程生灭）', '进程退出即同步彻底销毁微虚机及内存', '无中心单点运维负担，极适合作客户端内置隔离'],
      },
      {
        frameworkId: 'e2b',
        frameworkName: 'E2B Sandbox',
        cells: ['API + ClientProxy + Orchestrator + ClickHouse', 'TTL 定时 + Pause 内存落盘释放宿主内存', 'SDK 上手 5 分钟，但全栈开源私有部署运维极重'],
      },
      {
        frameworkId: 'opensandbox',
        frameworkName: 'OpenSandbox',
        cells: ['Python Server + K8s BatchSandbox/Docker', 'Redis 分布式锁 + IdlePause Sweeper 自动休眠', 'Docker Compose 单机极简调试，平滑迁移 K8s 集群'],
      },
      {
        frameworkId: 'microsandbox',
        frameworkName: 'microsandbox',
        cells: ['单 Rust 控制面二进制 + 本地状态数据库', '生命周期随会话/Branch 管理快速释放资源', '自托管部署体验最佳，一条命令跑通硬件虚拟化集群'],
      },
      {
        frameworkId: 'k8s-agent-sandbox',
        frameworkName: 'K8s Agent Sandbox',
        cells: ['K8s CRD Controllers + WriteBehind 队列', 'CRD 原生 ShutdownTime TTL 与 Replicas: 0', '完全符合 Kubernetes 标准运维范式，稳定性极高'],
      },
    ],
  },
];

export const SANDBOX_TASK_PROFILES: SandboxTaskProfile[] = [
  {
    id: 'untrusted-code',
    label: '公网不可信代码隔离',
    shortDesc: '匿名/用户或第三方不可信 Prompt 生成的任意 Shell/Python 代码强隔离执行，防内核逃逸。',
    keyRequirements: '独立 Guest 内核 / Sentry · Seccomp · 无特权暴露',
    evaluations: {
      firecracker: { score: 100, reason: 'KVM 硬件级独立内核与 Jailer 双层封锁，公网多租户最高安全基准。' },
      gvisor: { score: 92, reason: 'Go Sentry 截获全量系统调用并自研 Netstack，普通云节点即可实现强隔离。' },
      kata: { score: 98, reason: '硬件级独立微虚机内核加 TDX/SEV 支持，K8s 场景企业合规首选。' },
      libkrun: { score: 90, reason: '硬件 KVM/HVF 独立内核与 TSI，但在多租户网络审计层面依赖上层包裹。' },
      e2b: { score: 98, reason: '每只沙箱独占 Firecracker MicroVM 与 NetNS，经历了大规模在线编程攻击校验。' },
      opensandbox: { score: 92, reason: '支持挂载 Kata/gVisor，且内部 execd 额外再套一层 Bwrap+Seccomp 纵深防御。' },
      microsandbox: { score: 92, reason: '基于 libkrun 提供独立 Guest 内核，配合用户态 DNS 拦截防止越权执行。' },
      'k8s-agent-sandbox': { score: 90, reason: '通过 RuntimeClass 无缝对接 gVisor/Kata，直接继承 K8s 最高安全基线。' },
    },
  },
  {
    id: 'sub150ms-coldstart',
    label: '亚百毫秒高并发冷启动',
    shortDesc: 'Agent 每次对话调工具都要瞬间起沙箱并在数百毫秒内返回首行输出结果。',
    keyRequirements: 'UFFD 懒加载 / WarmPool 热池 / <200ms 唤醒',
    evaluations: {
      firecracker: { score: 92, reason: '~125ms 冷启且原生提供 UFFD 快照接口，高密度并发延迟极其稳定。' },
      gvisor: { score: 86, reason: '容器免 Guest 内核引导，配合 Sentry checkpoint 可较快唤醒。' },
      kata: { score: 70, reason: '默认冷启约 ~400–600ms，必须依赖外层 WarmPool 或 Template 才能缩至亚秒。' },
      libkrun: { score: 94, reason: '内存直接映射微内核跳过 BIOS 启动，单机可达 60~150ms 极速快启。' },
      e2b: { score: 100, reason: 'Template + UFFD 懒加载 + 预取管线实现业界标志性的 ~150ms 级全状态秒开。' },
      opensandbox: { score: 94, reason: '结合 BatchSandbox Pool 池化与 FastSandbox 引擎可压低创建 P50 至 ~65ms。' },
      microsandbox: { score: 92, reason: 'libkrun 快启加上 32MB MemoryObject 增量加载，自托管冷启 <200ms。' },
      'k8s-agent-sandbox': { score: 90, reason: '依托 SandboxWarmPool 预先维持 Ready 热 Pod，Claim 摘取可在亚秒级命中。' },
    },
  },
  {
    id: 'egress-credential-vault',
    label: '出站风控与零秘钥泄露',
    shortDesc: '防止 Agent 因提示注入访问内部 VPC、私网元数据或直接把环境变量中的 API Token 打印发往公网。',
    keyRequirements: 'RFC1918 阻断 · DNS 白名单 · Credential Vault 代填',
    evaluations: {
      firecracker: { score: 76, reason: '内置 MMDS 拦截云元数据，但详细域名防火墙与代理代填需外部开发。' },
      gvisor: { score: 86, reason: '用户态 Go Netstack 内置 iptables 防线，能有效隔绝宿主机网络核探测。' },
      kata: { score: 84, reason: '通过 tc-redirect 接入 K8s Cilium/Calico 实现网络策略，无原生秘钥代填。' },
      libkrun: { score: 78, reason: 'TSI 无网卡架构让宿主机轻松拦截连接，细粒度 HTTP 凭据替换需上层构建。' },
      e2b: { score: 90, reason: 'Orchestrator 原生 nftables 链默认封杀私网扫描并支持 Egress Proxy 分流。' },
      opensandbox: { score: 100, reason: '内置 Active Credential Vault + MITM Sidecar，真实 API Key 全程不进入沙箱内部。' },
      microsandbox: { score: 88, reason: 'Rust 自研网络引擎包含 DnsInterceptor、域名政策与 HttpDeny 拦截防护。' },
      'k8s-agent-sandbox': { score: 84, reason: '兼容标准 K8s NetworkPolicy 与 Gateway 出口策略控制。' },
    },
  },
  {
    id: 'k8s-multitenant',
    label: 'K8s 云原生与混合架构适配',
    shortDesc: '需无缝运行在已有 Kubernetes 集群（甚至无 KVM 的常规节点），统一纳管监控、CNI 网络与 PVC。',
    keyRequirements: 'CRI RuntimeClass · CRD 控制器 · CNI/PVC 兼容',
    evaluations: {
      firecracker: { score: 62, reason: '纯底层进程不兼容 OCI/CRI，直接进 K8s 必须通过 Kata 或复杂封装桥接。' },
      gvisor: { score: 98, reason: '标准 RuntimeClass (gvisor)，普通无 KVM 公有云 K8s 节点装上即用。' },
      kata: { score: 96, reason: '标准 CRI 运行时，无缝支持 K8s CNI、CSI 存储卷及 VFIO GPU 直通。' },
      libkrun: { score: 68, reason: '专为进程嵌入式设计，通过 Podman/krunkit 间接支持但非主流 K8s CRI 方案。' },
      e2b: { score: 74, reason: '默认调度体系基于 Nomad/自有编排，在常规 K8s 上全套重构适配成本高。' },
      opensandbox: { score: 94, reason: '自带成熟 Kubernetes BatchSandbox Operator、Pool 池以及原生 AgentSandbox 适配。' },
      microsandbox: { score: 70, reason: '主打无 K8s 的极简独立自托管运行模式，暂非标准 K8s CRD 编排体系。' },
      'k8s-agent-sandbox': { score: 100, reason: 'Kubernetes SIG 官方正统方案，提供完整 Sandbox/WarmPool/Claim/Router 标准 CRD。' },
    },
  },
  {
    id: 'cross-platform-local',
    label: '跨 Mac/Linux 本地自托管',
    shortDesc: '既能让开发者在 Apple Silicon MacBook 上零门槛硬件隔离调试，又能在生产 Linux 服务器部署。',
    keyRequirements: 'Apple HVF + Linux KVM · 零重型集群依赖',
    evaluations: {
      firecracker: { score: 45, reason: '仅支持 Linux KVM，macOS 本地必须借助一层 Linux 虚拟机才能运行。' },
      gvisor: { score: 52, reason: '仅支持 Linux 系统调用截获模型，macOS 下必须靠 Docker Desktop VM 间跑。' },
      kata: { score: 48, reason: '核心依赖 Linux KVM/containerd，面向服务器集群而非桌面端直跑。' },
      libkrun: { score: 100, reason: '同时原生封装 Linux KVM 与 macOS Apple HVF 并自带 Virtio-fs 目录直通。' },
      e2b: { score: 68, reason: 'SDK 跨全平台直连云端沙箱极爽，但基础设施私有引擎仅限 Linux 服务端跑。' },
      opensandbox: { score: 86, reason: 'Server+Docker 模式在 Mac/Windows/Linux 上可秒级拉起一致 API 做本地研发。' },
      microsandbox: { score: 98, reason: '依托 libkrun 实现“Mac 与生产 Linux 皆为真实微虚机”，单文件即启即用。' },
      'k8s-agent-sandbox': { score: 60, reason: '本地调试需拉起 kind/minikube 等轻量 K8s 集群，桌面端链路略重。' },
    },
  },
  {
    id: 'stateful-pause-resume',
    label: '长程会话 Pause / 断点续跑',
    shortDesc: '人类审批中断或跨天继续 Coding 任务时，保留内存进程/安装好的环境与代码工作区状态。',
    keyRequirements: 'Pause/Resume 快照 · 磁盘增量 · 空闲自动休眠',
    evaluations: {
      firecracker: { score: 92, reason: '底层提供全量/差异 RAM 与 vmstate 快照原语，是 Pause/Resume 的理想底座。' },
      gvisor: { score: 88, reason: 'runsc checkpoint 支持无 CRIU 保存运行态进程与句柄镜像。' },
      kata: { score: 78, reason: '依赖 K8s PVC 保磁盘及外层编排配合暂停，全量内存状态迁移机制尚较重。' },
      libkrun: { score: 68, reason: '聚焦快启快毁；持久化与环境休眠快照交给上层框架拓展。' },
      e2b: { score: 100, reason: 'envd FIFREEZE 配合 UFFD 增量 CoW 导出，支持数秒 Pause 与毫秒级 Resume。' },
      opensandbox: { score: 94, reason: '内置 IdlePause Sweeper 自动触发暂停，结合 SandboxSnapshot 同步保留策略状态。' },
      microsandbox: { score: 94, reason: 'CapturePipeline 支持 32MB 对象分片抓取与 Git 风格的环境分支/恢复。' },
      'k8s-agent-sandbox': { score: 92, reason: '支持将 Sandbox Replicas 缩为 0 释放算力，同时无损保留绑定 PVC 工作区盘。' },
    },
  },
];

export const SANDBOX_SCENARIO_RECOMMENDATIONS: ScenarioRecommendation[] = [
  {
    id: 'ai-cloud-saas',
    title: '场景一：对标商业 Code Interpreter / 编程 SaaS 云平台',
    context: '面向外部海量用户并发运行 LLM 生成脚本，核心诉求是 150ms 级秒开、高密度成本控制、Pause/Resume 断点恢复与硬件隔离。',
    primaryId: 'e2b',
    runnerUpId: 'firecracker',
    recommendedStorage: 'E2B Orchestrator + Firecracker KVM MicroVM + Linux UFFD + NBD 块差分',
    rationale:
      'E2B 开源架构验证了用 Firecracker 结合 UFFD 内存懒加载与 NBD CoW 磁盘是实现高并发 AI 沙箱“既强安全又毫秒恢复”的黄金路径；若自研私有云可直接使用或参考其 runtime 引擎层。',
    keyConstraints: ['Linux KVM 裸金属/嵌套实例', 'UFFD 脏页冷热淘汰', 'nftables 内网隔离防线'],
    pitfallToAvoid: '切忌在裸金属不设磁盘带宽 RateLimiter 与空闲 TTL，否则多租户并发 apt/pip/npm 构建会迅速打爆宿主机 NBD 缓存与存储空间。',
  },
  {
    id: 'enterprise-k8s-vault',
    title: '场景二：企业内网私有云全能沙箱（Code/Browser + 零秘钥泄露）',
    context: '企业内部研发、客服与运营 Agent 需调用公司内部 API/Git 或无头浏览器，严禁提示注入窃取真实密钥，同时期望接入既有 K8s 平台。',
    primaryId: 'opensandbox',
    runnerUpId: 'k8s-agent-sandbox',
    recommendedStorage: 'OpenSandbox + K8s AgentSandbox/Kata + Active Credential Vault MITM',
    rationale:
      'OpenSandbox 的 Egress Credential Vault 架构将真实 Token 留在沙箱外的宿主机代理侧实时替换注入，彻底切断秘钥泄露通道，同时内建 Jupyter/Browser/Desktop 与 e2b-shim。',
    keyConstraints: ['Active Credential Vault', 'K8s BatchSandbox/WarmPool', 'IdlePause 成本回收'],
    pitfallToAvoid: '生产部署切忌仅开启纯 Docker 默认容器模式就开放高危外网代码执行；K8s 节点务必明确配置 Kata 或 gVisor RuntimeClass。',
  },
  {
    id: 'k8s-standard-platform',
    title: '场景三：大型云原生基础架构部构建 K8s 统一沙箱底座',
    context: '团队重度使用 GKE/EKS/自建 K8s 与 Cilium/Gateway API，甚至节点不具备 KVM 硬件虚拟化权限，需标准化的有状态 Agent 沙箱规范。',
    primaryId: 'k8s-agent-sandbox',
    runnerUpId: 'gvisor',
    recommendedStorage: 'K8s Agent Sandbox (WarmPool/Claim CRDs) + gVisor (无 KVM) 或 Kata (有 KVM)',
    rationale:
      '借助 K8s SIG 官方 CRD 定义 SandboxWarmPool 与 SandboxClaim，无须再维护独立 Nomad/自研调度层；若云节点不支持嵌套 KVM 直接挂载 gVisor，若支持并需 GPU 直通则挂 Kata。',
    keyConstraints: ['K8s RuntimeClass: gvisor/kata', 'PVC 状态卷跨休眠保存', 'WriteBehind 防并发冲击'],
    pitfallToAvoid: '不可使用普通无状态 Deployment 跑持久 AI 沙箱，也不要未建 WarmPool 就直接按请求现场新建 Kata/gVisor Pod，否则启动长尾将超 2 秒以上。',
  },
  {
    id: 'selfhosted-simple-vm',
    title: '场景四：中小团队轻运维自托管 / Mac 与 Linux 同构本地沙箱',
    context: '团队不想维护庞大的 E2B Nomad 或完整 K8s Operator 栈，但依然坚持真实 MicroVM 硬件独立内核且希望本地 Mac 可直接调试。',
    primaryId: 'microsandbox',
    runnerUpId: 'libkrun',
    recommendedStorage: 'microsandbox (libkrun KVM/HVF + OCI + 32MB Checkpoint + MCP Server)',
    rationale:
      'microsandbox 把 libkrun 跨平台微虚机、OCI 镜像直跑、Rust 用户态 DNS 拦截与 32MB 对象内存快照封进极简自托管体验中，开发与自建成本降低一个数量级。',
    keyConstraints: ['macOS HVF / Linux KVM', 'Virtio-fs 目录直通', '原生 MCP 与 Sandboxfile'],
    pitfallToAvoid: '在普通无嵌套虚拟化的公有云虚拟机上无法直接开启 KVM，自托管服务器部署前务必先确认 /dev/kvm 可用。',
  },
  {
    id: 'heavy-gpu-confidential',
    title: '场景五：AI 算力密集型 / GPU 直通与机密计算（TDX/SEV）沙箱',
    context: 'Agent 需在隔离沙箱内直接调度 GPU 跑微调、视觉模型验证或运行强合规隐私数据（防宿主机管理员读取内存）。',
    primaryId: 'kata',
    runnerUpId: 'gvisor',
    recommendedStorage: 'Kata Containers (runtime-rs + VFIO / TDX) 或 gVisor (nvproxy)',
    rationale:
      'Firecracker 从架构上刻意屏蔽了 PCI/GPU 直通；而 Kata 借助 VFIO 与机密计算（TDX/SEV-SNP）支撑企业高密算力隔离，gVisor 则凭借 nvproxy 在常规云 GPU 节点实现安全轻量共享。',
    keyConstraints: ['NVIDIA VFIO / nvproxy', 'Intel TDX / AMD SEV-SNP', 'K8s GPU Operator'],
    pitfallToAvoid: '不要试图魔改 Firecracker 强行透传重型 GPU（违背其极简安全假定）；K8s 上 GPU 节点直接通过 Kata 或 gVisor nvproxy 接入更稳健。',
  },
];

export const SANDBOX_TREND_INSIGHTS: TrendInsight[] = [
  {
    id: 'trend-microvm-standard',
    index: '01',
    title: '“微虚机或用户态内核”取代裸 Docker 成为 AI 沙箱强制准入门槛',
    summary:
      '共享宿主机内核的普通容器已难以抵御 AI 自主探测提权（如 io_uring、Namespace 逃逸）。行业明确分化为三条可靠底线：有 KVM 用 Firecracker/Kata/libkrun 独立内核，无 KVM 则用 gVisor Sentry 截获系统调用。',
    evidence: 'E2B/microsandbox 全系硬件 MicroVM 化；K8s Agent Sandbox 官方默认示例直指 gVisor 与 Kata Containers。',
  },
  {
    id: 'trend-lazy-paging',
    index: '02',
    title: '从“镜像冷启动”全面迈向“UFFD 缺页懒加载 + WarmPool 池化”亚秒竞争',
    summary:
      '单纯优化内核引导只能把冷启压到 ~150ms 硬件极限，真正携带完整 Python/Node 运行时的微虚机恢复往往伴随数 GB 内存开销。UFFD 按需缺页加载与 K8s WarmPool 热认领正成为解决海量突发脉冲的主流范式。',
    evidence: 'e2b-dev/runtime UFFD CoW 导出管线、microsandbox 32MB MemoryObject 抓拍、kubernetes-sigs/agent-sandbox WarmPool CRD。',
  },
  {
    id: 'trend-egress-vault',
    index: '03',
    title: '安全防线重心由“入站防逃逸”大幅转向“出站防窃密与凭据保险库”',
    summary:
      '相比内核级逃逸，更常见的真实生产事故是 Agent 受网页/文件里的 Prompt Injection 诱导，通过合法 curl/Python 把容器环境变量中的 Key 发出外网。将真秘钥锁在 Egress MITM Sidecar 中成为 2026 新标配。',
    evidence: 'OpenSandbox components/egress/credential_vault_active.go 率先实战落地“沙箱零秘钥 + 代理动态代填”模式。',
  },
  {
    id: 'trend-k8s-convergence',
    index: '04',
    title: '协议层收敛向 E2B / OCI / K8s AgentSandbox 标准三足鼎立',
    summary:
      '上层框架（OpenCode、OpenHands、LangGraph）不再愿意为每家基础设施重写适配。开发者侧由 E2B SDK 与 OCI Sandboxfile 主导接口习惯，而云原生底座编排迅速向 kubernetes-sigs/agent-sandbox 收拢互操作。',
    evidence: 'OpenSandbox 同时内嵌 components/e2b-shim 向下兼容 E2B 协议，并在集群侧无缝集成 kubernetes-sigs/agent-sandbox。',
  },
];

export const SANDBOX_ECOSYSTEM_SUPPLEMENTS: EcosystemSupplement[] = [
  {
    name: 'Daytona',
    owner: 'Daytona (daytonaio/daytona)',
    positioning: '极速弹性 AI 代码工作区与商业云沙箱平台（71.2k Stars）',
    keyDifference: '早期开源并积攒极高开发者人气，提供 Lsp/Git/Daemon 一体化极快启动；需留意其核心生产引擎部分已转向商业闭源授权，选型纯开源自托管应优先评估 E2B/OpenSandbox/microsandbox。',
  },
  {
    name: 'Cloudflare Sandbox SDK',
    owner: 'Cloudflare (cloudflare/sandbox-sdk)',
    positioning: '依托 Durable Objects 与 Cloudflare 容器网络的边缘 AI 沙箱 SDK',
    keyDifference: '深度耦合 Cloudflare 边缘基础设施提供全局低延迟容器沙箱与有状态会话转发，不独立开源底层集群控制面，适合重度部署在 Cloudflare Workers 生态的应用。',
  },
  {
    name: 'Bubblewrap',
    owner: 'Containers Org (containers/bubblewrap)',
    positioning: 'Linux 非特权轻量 Namespace + Seccomp 命令行微沙箱基石工具',
    keyDifference: '无独立内核与集群功能，但启动 <15ms 零底噪，因此几乎被所有本地 CLI Agent（Codex/DSH）及云端 OpenSandbox execd 用作子进程内层二次沙箱封装。',
  },
  {
    name: 'Modal Sandbox',
    owner: 'Modal Labs (modal-client)',
    positioning: '基于自研高速分布式镜像文件系统与 gVisor Serverless 容器的托管 AI 算力沙箱',
    keyDifference: '典型托管商业云标杆：底层融合 gVisor 强隔离、全内存快照与海量 GPU 秒级弹性；虽开源客户端 SDK，但服务端极速文件系统调度引擎为闭源 SaaS。',
  },
  {
    name: 'Wasmtime (WASI 0.2)',
    owner: 'Bytecode Alliance',
    positioning: '亚毫秒级冷启动（<5ms）的 WebAssembly 能力安全计算沙箱运行时',
    keyDifference: '极致轻量、无进程概念即可跑数万实例，非常适合受限纯计算插件或纯 JS/Rust 算子扩展；但无法运行完整 Linux Shell、apt/pip 或多进程编程构建生态。',
  },
];
