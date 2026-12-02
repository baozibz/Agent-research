import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { useState, useEffect } from 'react';
import type {
  FunctionalSubsystemTopic,
  MemoryFramework,
  StorageEngineBenchmark,
} from '../data/frameworks';
import type {
  AgentFramework,
  AgentFunctionalTopic,
  AgentSandboxBenchmark,
} from '../data/agent/agentFrameworks';
import type {
  SandboxFramework,
  SandboxFunctionalTopic,
  SandboxSubstrateBenchmark,
} from '../data/sandbox/sandboxFrameworks';
import {
  CODE_IMPLEMENTATIONS,
  SUBSYSTEM_IMPLEMENTATION_TABS,
  type SubsystemImplementationKey,
} from '../data/codeImplementations';
import {
  AGENT_CODE_IMPLEMENTATIONS,
  AGENT_SUBSYSTEM_IMPLEMENTATION_TABS,
  type AgentSubsystemImplementationKey,
} from '../data/agent/agentCodeImplementations';
import {
  SANDBOX_CODE_IMPLEMENTATIONS,
  SANDBOX_SUBSYSTEM_IMPLEMENTATION_TABS,
  type SandboxSubsystemImplementationKey,
} from '../data/sandbox/sandboxCodeImplementations';
import { SUBSYSTEM_DIAGRAMS } from '../data/diagrams';
import { AGENT_SUBSYSTEM_DIAGRAMS } from '../data/agent/agentDiagrams';
import { SANDBOX_SUBSYSTEM_DIAGRAMS } from '../data/sandbox/sandboxDiagrams';
import { getFrameworkLinks, parseSourceFileLinks } from '../data/frameworkLinks';
import { getAgentLinks, parseAgentSourceFileLinks } from '../data/agent/agentLinks';
import { getSandboxLinks, parseSandboxSourceFileLinks } from '../data/sandbox/sandboxLinks';
import {
  findFunctionalTopicById,
  getAgentDiagramForImplSubsystem,
  getDiagramForImplSubsystem,
  getSandboxDiagramForImplSubsystem,
  mapAgentTopicToImplSubsystem,
  mapSandboxTopicToImplSubsystem,
  mapTopicToImplSubsystem,
  type ReportTrack,
} from '../utils/reportLogic';
import { FlowDiagram } from './FlowDiagram';

interface FunctionalDeepDiveProps {
  track: ReportTrack;
  frameworks: (MemoryFramework | AgentFramework | SandboxFramework)[];
  topics: (FunctionalSubsystemTopic | AgentFunctionalTopic | SandboxFunctionalTopic)[];
  storageBenchmarks: StorageEngineBenchmark[];
  sandboxBenchmarks: AgentSandboxBenchmark[];
  substrateBenchmarks: SandboxSubstrateBenchmark[];
  activeTopicId: string;
  onSelectTopic: (id: string) => void;
  onSelectFrameworkAndSubsystem: (frameworkId: string, subsystem?: string) => void;
}

export function FunctionalDeepDive({
  track,
  frameworks,
  topics,
  storageBenchmarks,
  sandboxBenchmarks,
  substrateBenchmarks,
  activeTopicId,
  onSelectTopic,
  onSelectFrameworkAndSubsystem,
}: FunctionalDeepDiveProps) {
  const isMemory = track === 'memory';
  const isAgent = track === 'agent';
  const [mode, setMode] = useState<'functional' | 'code'>('functional');
  const [activeImplKey, setActiveImplKey] = useState<string>(
    isMemory ? 'storage_engine' : isAgent ? 'sandbox' : 'isolation'
  );

  useEffect(() => {
    setActiveImplKey(isMemory ? 'storage_engine' : isAgent ? 'sandbox' : 'isolation');
  }, [isMemory, isAgent]);

  const activeTopic = isMemory
    ? findFunctionalTopicById(
        topics as FunctionalSubsystemTopic[],
        activeTopicId as FunctionalSubsystemTopic['id']
      )
    : isAgent
      ? ((topics as AgentFunctionalTopic[]).find((t) => t.id === activeTopicId) ??
          (topics as AgentFunctionalTopic[])[0])
      : ((topics as SandboxFunctionalTopic[]).find((t) => t.id === activeTopicId) ??
          (topics as SandboxFunctionalTopic[])[0]);

  const implTabs = isMemory
    ? SUBSYSTEM_IMPLEMENTATION_TABS
    : isAgent
      ? AGENT_SUBSYSTEM_IMPLEMENTATION_TABS
      : SANDBOX_SUBSYSTEM_IMPLEMENTATION_TABS;
  const activeImplTab =
    implTabs.find((t) => t.key === activeImplKey) ?? implTabs[0];

  const activeDiagram = isMemory
    ? SUBSYSTEM_DIAGRAMS[activeTopic.id]
    : isAgent
      ? AGENT_SUBSYSTEM_DIAGRAMS[activeTopic.id]
      : SANDBOX_SUBSYSTEM_DIAGRAMS[activeTopic.id];

  const activeImplDiagram = isMemory
    ? getDiagramForImplSubsystem(activeImplTab.key as SubsystemImplementationKey)
    : isAgent
      ? getAgentDiagramForImplSubsystem(activeImplTab.key as AgentSubsystemImplementationKey)
      : getSandboxDiagramForImplSubsystem(activeImplTab.key as SandboxSubsystemImplementationKey);

  const getLinks = (id: string) =>
    isMemory ? getFrameworkLinks(id) : isAgent ? getAgentLinks(id) : getSandboxLinks(id);
  const parseSrcLinks = (id: string, files: string) =>
    isMemory
      ? parseSourceFileLinks(id, files)
      : isAgent
        ? parseAgentSourceFileLinks(id, files)
        : parseSandboxSourceFileLinks(id, files);

  return (
    <section id="functional-subsystems" className="scroll-mt-20 border-b border-[#E5DFD3] bg-[#F3EFE7]/40 py-14">
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#1C1917] sm:text-3xl">
              {isMemory
                ? '02. 核心记忆机制、PG vs Neo4j 存储对比与源码实现深挖'
                : isAgent
                  ? '02. 核心机制、沙箱隔离基准与源码实现深挖'
                  : '02. 安全内核机制、隔离技术基准与源码实现深挖'}
            </h2>
            <p className="mt-2 max-w-[74ch] text-sm leading-relaxed text-[#57534E]">
              {isMemory
                ? '支持在“机制与存储对比”与“源码实现对照”之间自由切换：纵览记忆分层、写入抽取、PostgreSQL (pgvector/AGE) vs Neo4j/FalkorDB/FS 存储权衡、多路召回重排与后台巩固在各大开源仓库中的真实模块路径与控制流。'
                : isAgent
                  ? '支持在“机制与沙箱对比”与“源码实现对照”之间自由切换：深入对比 bwrap/Landlock/Seatbelt/Worktree/Docker/K8s 沙箱隔离、AST 权限网关、定时调度、上下文压缩与多智能体协同在各大开源仓中的真实实现路径。'
                  : '支持在“内核与快照对比”与“源码实现对照”之间自由切换：横向评测 MicroVM/gVisor/Kata/libkrun/bwrap/Wasm 六大隔离底座，深入拆解 UFFD 懒加载、NBD/Virtio-fs、Active Credential Vault 与 WarmPool 在真实仓中的代码实现。'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="深挖维度模式切换"
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'functional'}
              onClick={() => setMode('functional')}
              className={`rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'functional'
                  ? 'bg-[#1E3A8A] text-[#FBF9F5]'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {isMemory ? '机制与存储对比' : isAgent ? '机制与沙箱对比' : '内核与快照对比'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'code'}
              onClick={() => setMode('code')}
              className={`rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'code'
                  ? 'bg-[#1E3A8A] text-[#FBF9F5]'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              源码实现对照
            </button>
          </div>
        </div>

        {mode === 'functional' ? (
          <>
            <div
              role="tablist"
              aria-label={
                isMemory
                  ? '六大记忆系统核心专题'
                  : isAgent
                    ? '六大 Agent 框架核心专题'
                    : '六大沙箱引擎核心专题'
              }
              className="mt-6 flex flex-wrap gap-2"
            >
              {topics.map((topic) => {
                const isSelected = topic.id === activeTopic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => onSelectTopic(topic.id)}
                    className={`rounded-md border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'border-[#1E3A8A] bg-[#1E3A8A] text-[#FBF9F5]'
                        : 'border-[#E5DFD3] bg-[#FFFFFF] text-[#44403C] hover:border-[#D6CEBE] hover:text-[#1C1917]'
                    }`}
                  >
                    {topic.shortTitle}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-6">
              <div className="border-b border-[#E5DFD3] pb-4">
                <h3 className="font-editorial text-xl font-semibold text-[#1C1917]">
                  {activeTopic.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#57534E]">{activeTopic.subtitle}</p>
                <div className="mt-3 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-4 py-3 text-xs leading-relaxed text-[#1C1917]">
                  <span className="font-semibold text-[#1E3A8A]">核心工程结论：</span>
                  {activeTopic.engineeringTakeaway}
                </div>
              </div>

              {activeDiagram && (
                <div className="mt-5">
                  <FlowDiagram spec={activeDiagram} />
                </div>
              )}

              {isMemory && activeTopic.id === 'storage_pg_neo4j' && (
                <div className="mt-6 rounded-md border border-[#E5DFD3] bg-[#FBF9F5]/60 p-4">
                  <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <h4 className="font-editorial text-base font-semibold text-[#1C1917]">
                      业界主流存储底座架构横向基准对照（PostgreSQL vs Neo4j vs 专有向量 vs 文件系统）
                    </h4>
                    <span className="text-[11px] text-[#57534E]">6 大存储引擎能力矩阵</span>
                  </div>
                  <div className="overflow-x-auto rounded border border-[#E5DFD3] bg-[#FFFFFF]">
                    <table className="w-full min-w-[960px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                          <th className="w-44 px-3.5 py-2.5 font-semibold">存储底座方案</th>
                          <th className="px-3 py-2.5 font-semibold">核心数据模型</th>
                          <th className="px-3 py-2.5 font-semibold">向量与全文检索</th>
                          <th className="px-3 py-2.5 font-semibold">多跳图扩散能力</th>
                          <th className="px-3 py-2.5 font-semibold">一致性与运维开销</th>
                          <th className="px-3 py-2.5 font-semibold">代表框架与适用边界</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5DFD3]">
                        {storageBenchmarks.map((engine) => (
                          <tr key={engine.id} className="align-top hover:bg-[#FBF9F5]">
                            <td className="bg-[#FBF9F5]/70 px-3.5 py-3">
                              <div className="font-semibold text-[#1C1917]">{engine.name}</div>
                              <div className="mt-0.5 text-[11px] text-[#1E3A8A]">{engine.category}</div>
                            </td>
                            <td className="px-3 py-3 leading-relaxed text-[#44403C]">{engine.dataModel}</td>
                            <td className="px-3 py-3 leading-relaxed text-[#44403C]">{engine.vectorAndFullText}</td>
                            <td className="px-3 py-3 leading-relaxed text-[#44403C]">{engine.multiHopGraph}</td>
                            <td className="px-3 py-3 leading-relaxed text-[#44403C]">{engine.acidAndOps}</td>
                            <td className="px-3 py-3 leading-relaxed text-[#44403C]">
                              <div>
                                <span className="font-semibold text-[#14532D]">代表：</span>
                                {engine.representativeSystems}
                              </div>
                              <div className="mt-1">
                                <span className="font-semibold text-[#1C1917]">定位：</span>
                                {engine.idealScenario}
                              </div>
                              <div className="mt-1 text-[11px] text-[#9A3412]">
                                局限：{engine.limitations}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {isAgent && activeTopic.id === 'sandbox' && (
                <div className="mt-6 rounded-md border border-[#E5DFD3] bg-[#FBF9F5]/60 p-4">
                  <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <h4 className="font-editorial text-base font-semibold text-[#1C1917]">
                      主流执行沙箱与运行时隔离技术横向基准（bwrap / Seatbelt / Landlock / Worktree / Docker / K8s）
                    </h4>
                    <span className="text-[11px] text-[#57534E]">6 大隔离引擎能力矩阵</span>
                  </div>
                  <div className="overflow-x-auto rounded border border-[#E5DFD3] bg-[#FFFFFF]">
                    <table className="w-full min-w-[960px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                          <th className="w-44 px-3.5 py-2.5 font-semibold">沙箱技术方案</th>
                          <th className="px-3 py-2.5 font-semibold">隔离边界与机制</th>
                          <th className="px-3 py-2.5 font-semibold">启动与单命令开销</th>
                          <th className="px-3 py-2.5 font-semibold">网络与路径控制</th>
                          <th className="px-3 py-2.5 font-semibold">跨平台支持</th>
                          <th className="px-3 py-2.5 font-semibold">代表框架与适用边界</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5DFD3]">
                        {sandboxBenchmarks.map((engine) => (
                          <tr key={engine.id} className="align-top hover:bg-[#FBF9F5]">
                            <td className="bg-[#FBF9F5]/70 px-3.5 py-3">
                              <div className="font-semibold text-[#1C1917]">{engine.name}</div>
                              <div className="mt-0.5 text-[11px] text-[#1E3A8A]">{engine.category}</div>
                            </td>
                            <td className="px-3 py-3 leading-relaxed text-[#44403C]">{engine.isolationBoundary}</td>
                            <td className="px-3 py-3 leading-relaxed text-[#44403C]">{engine.startupOverhead}</td>
                            <td className="px-3 py-3 leading-relaxed text-[#44403C]">{engine.networkAndFsControl}</td>
                            <td className="px-3 py-3 leading-relaxed text-[#44403C]">{engine.crossPlatformSupport}</td>
                            <td className="px-3 py-3 leading-relaxed text-[#44403C]">
                              <div>
                                <span className="font-semibold text-[#14532D]">代表：</span>
                                {engine.representativeFrameworks}
                              </div>
                              <div className="mt-1">
                                <span className="font-semibold text-[#1C1917]">定位：</span>
                                {engine.idealScenario}
                              </div>
                              <div className="mt-1 text-[11px] text-[#9A3412]">
                                局限：{engine.limitations}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {!isMemory && !isAgent && activeTopic.id === 'isolation' && (
                <div className="mt-6 rounded-md border border-[#E5DFD3] bg-[#FBF9F5]/60 p-4">
                  <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <h4 className="font-editorial text-base font-semibold text-[#1C1917]">
                      主流沙箱隔离技术底座横向基准（MicroVM / 用户态内核 / OS 原生 / Wasm）
                    </h4>
                    <span className="text-[11px] text-[#57534E]">6 大隔离底座能力矩阵</span>
                  </div>
                  <div className="overflow-x-auto rounded border border-[#E5DFD3] bg-[#FFFFFF]">
                    <table className="w-full min-w-[960px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                          <th className="w-44 px-3.5 py-2.5 font-semibold">隔离技术底座</th>
                          <th className="px-3 py-2.5 font-semibold">隔离边界与攻击面</th>
                          <th className="px-3 py-2.5 font-semibold">冷启延迟与内存底噪</th>
                          <th className="px-3 py-2.5 font-semibold">快照与写时复制 (CoW)</th>
                          <th className="px-3 py-2.5 font-semibold">系统调用与设备透传</th>
                          <th className="px-3 py-2.5 font-semibold">代表项目与适用边界</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5DFD3]">
                        {substrateBenchmarks.map((engine) => (
                          <tr key={engine.id} className="align-top hover:bg-[#FBF9F5]">
                            <td className="bg-[#FBF9F5]/70 px-3.5 py-3">
                              <div className="font-semibold text-[#1C1917]">{engine.name}</div>
                              <div className="mt-0.5 text-[11px] text-[#1E3A8A]">{engine.category}</div>
                            </td>
                            <td className="px-3 py-3 leading-relaxed text-[#44403C]">{engine.isolationBoundary}</td>
                            <td className="px-3 py-3 leading-relaxed text-[#44403C]">{engine.coldStartAndMem}</td>
                            <td className="px-3 py-3 leading-relaxed text-[#44403C]">{engine.snapshotAndCow}</td>
                            <td className="px-3 py-3 leading-relaxed text-[#44403C]">{engine.syscallAndDevice}</td>
                            <td className="px-3 py-3 leading-relaxed text-[#44403C]">
                              <div>
                                <span className="font-semibold text-[#14532D]">代表：</span>
                                {engine.representativeSystems}
                              </div>
                              <div className="mt-1">
                                <span className="font-semibold text-[#1C1917]">定位：</span>
                                {engine.idealScenario}
                              </div>
                              <div className="mt-1 text-[11px] text-[#9A3412]">
                                局限：{engine.limitations}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="mt-5 overflow-x-auto rounded-md border border-[#E5DFD3]">
                <table className="w-full min-w-[920px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                      <th className="w-32 px-4 py-3 font-semibold">
                        {isMemory ? '记忆系统' : isAgent ? 'Agent 框架' : '沙箱项目'}
                      </th>
                      {activeTopic.columns.map((col) => (
                        <th key={col} className="px-3.5 py-3 font-semibold">
                          {col}
                        </th>
                      ))}
                      <th className="w-20 px-3 py-3 text-right font-semibold">详情</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5DFD3]">
                    {activeTopic.rows.map((row) => {
                      const links = getLinks(row.frameworkId);
                      return (
                        <tr key={row.frameworkId} className="align-top transition-colors hover:bg-[#FBF9F5]">
                          <td className="bg-[#FBF9F5]/60 px-4 py-3.5 font-semibold text-[#1C1917] whitespace-nowrap">
                            {links ? (
                              <a
                                href={links.repoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 hover:text-[#1E3A8A] hover:underline underline-offset-2"
                              >
                                <span>{row.frameworkName}</span>
                                <ExternalLink className="h-3 w-3 shrink-0 text-[#78716C]" aria-hidden="true" />
                              </a>
                            ) : (
                              row.frameworkName
                            )}
                          </td>
                          {row.cells.map((cell, idx) => (
                            <td
                              key={`${row.frameworkId}-${idx}`}
                              className="px-3.5 py-3.5 leading-relaxed text-[#44403C]"
                            >
                              {cell}
                            </td>
                          ))}
                          <td className="px-3 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                const mappedSub = isMemory
                                  ? mapTopicToImplSubsystem(activeTopic.id as FunctionalSubsystemTopic['id'])
                                  : isAgent
                                    ? mapAgentTopicToImplSubsystem(activeTopic.id as AgentFunctionalTopic['id'])
                                    : mapSandboxTopicToImplSubsystem(activeTopic.id as SandboxFunctionalTopic['id']);
                                onSelectFrameworkAndSubsystem(row.frameworkId, mappedSub);
                                document.getElementById('deep-dive')?.scrollIntoView({ behavior: 'smooth' });
                              }}
                              className="inline-flex items-center gap-1 rounded border border-[#E5DFD3] px-2 py-1 text-[11px] font-medium text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-[#FFFFFF] transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <span>源码</span>
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <>
            <div
              role="tablist"
              aria-label={
                isMemory
                  ? '六大记忆子系统源码实现专题'
                  : isAgent
                    ? '六大 Agent 子系统源码实现专题'
                    : '六大沙箱子系统源码实现专题'
              }
              className="mt-6 flex flex-wrap gap-2"
            >
              {implTabs.map((tab) => {
                const isSelected = tab.key === activeImplTab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveImplKey(tab.key)}
                    className={`rounded-md border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'border-[#1E3A8A] bg-[#1E3A8A] text-[#FBF9F5]'
                        : 'border-[#E5DFD3] bg-[#FFFFFF] text-[#44403C] hover:border-[#D6CEBE] hover:text-[#1C1917]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-6">
              <div className="border-b border-[#E5DFD3] pb-4">
                <h3 className="font-editorial text-xl font-semibold text-[#1C1917]">
                  {activeImplTab.label} ·{' '}
                  {isMemory ? '八大记忆系统' : isAgent ? '八大 Agent 框架' : '八大沙箱项目'}
                  仓库源码路径与实现机制对照
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                  聚焦维度：{activeImplTab.shortDesc}。点击任意源码路径即可直达上游 GitHub 仓库对应文件，点击右侧“代码”可跳转到单体剖析区查看核心代码摘录。
                </p>
              </div>

              {activeImplDiagram && (
                <div className="mt-5">
                  <FlowDiagram spec={activeImplDiagram} />
                </div>
              )}

              <div className="mt-5 overflow-x-auto rounded-md border border-[#E5DFD3]">
                <table className="w-full min-w-[840px] table-fixed border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                      <th className="w-[10%] px-3.5 py-3 font-semibold">
                        {isMemory ? '系统' : isAgent ? '框架' : '沙箱'}
                      </th>
                      <th className="w-[24%] px-3.5 py-3 font-semibold">核心源码模块路径（点击直达）</th>
                      <th className="w-[20%] px-3.5 py-3 font-semibold">关键类 / 函数 / 类型符号</th>
                      <th className="w-[39%] px-3.5 py-3 font-semibold">底层代码实现机制</th>
                      <th className="w-[7%] px-3 py-3 text-right font-semibold">片段</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5DFD3]">
                    {frameworks.map((fw) => {
                      const implMap = isMemory
                        ? CODE_IMPLEMENTATIONS
                        : isAgent
                          ? AGENT_CODE_IMPLEMENTATIONS
                          : SANDBOX_CODE_IMPLEMENTATIONS;
                      const detail = (implMap[fw.id] ?? []).find(
                        (item) => item.subsystem === activeImplTab.key
                      );
                      if (!detail) return null;
                      const links = getLinks(fw.id);
                      const sourceLinks = parseSrcLinks(fw.id, detail.sourceFiles);
                      return (
                        <tr key={fw.id} className="align-top transition-colors hover:bg-[#FBF9F5]">
                          <td className="bg-[#FBF9F5]/60 px-3.5 py-3.5 font-semibold text-[#1C1917] break-words">
                            {links ? (
                              <a
                                href={links.repoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 hover:text-[#1E3A8A] hover:underline underline-offset-2"
                              >
                                <span>{fw.shortName}</span>
                                <ExternalLink className="h-3 w-3 shrink-0 text-[#78716C]" aria-hidden="true" />
                              </a>
                            ) : (
                              fw.shortName
                            )}
                          </td>
                          <td className="px-3.5 py-3.5 font-mono-tabular text-[11px] leading-relaxed text-[#1E3A8A] break-all">
                            <div className="flex flex-col gap-1">
                              {sourceLinks.map((srcLink) => (
                                <a
                                  key={`${fw.id}-${srcLink.label}`}
                                  href={srcLink.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-start gap-1 hover:underline underline-offset-2"
                                >
                                  <span className="break-all">{srcLink.label}</span>
                                  <ExternalLink className="mt-0.5 h-2.5 w-2.5 shrink-0 opacity-75" aria-hidden="true" />
                                </a>
                              ))}
                            </div>
                          </td>
                          <td className="px-3.5 py-3.5 font-mono-tabular text-[11px] leading-relaxed text-[#1C1917] break-words">
                            {detail.coreSymbols}
                          </td>
                          <td className="px-3.5 py-3.5 leading-relaxed text-[#44403C] break-words">
                            {detail.mechanism}
                          </td>
                          <td className="px-3 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                onSelectFrameworkAndSubsystem(fw.id, activeImplTab.key);
                                document.getElementById('deep-dive')?.scrollIntoView({ behavior: 'smooth' });
                              }}
                              className="inline-flex items-center gap-1 rounded border border-[#E5DFD3] px-2 py-1 text-[11px] font-medium text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-[#FFFFFF] transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <span>代码</span>
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
