import { ExternalLink } from 'lucide-react';
import type { MemoryFramework } from '../data/frameworks';
import type { AgentFramework } from '../data/agent/agentFrameworks';
import type { SandboxFramework } from '../data/sandbox/sandboxFrameworks';
import {
  SUBSYSTEM_IMPLEMENTATION_TABS,
  type SubsystemImplementationKey,
} from '../data/codeImplementations';
import {
  AGENT_SUBSYSTEM_IMPLEMENTATION_TABS,
  type AgentSubsystemImplementationKey,
} from '../data/agent/agentCodeImplementations';
import {
  SANDBOX_SUBSYSTEM_IMPLEMENTATION_TABS,
  type SandboxSubsystemImplementationKey,
} from '../data/sandbox/sandboxCodeImplementations';
import { FRAMEWORK_FLOW_DIAGRAMS } from '../data/diagrams';
import { AGENT_FLOW_DIAGRAMS } from '../data/agent/agentDiagrams';
import { SANDBOX_FLOW_DIAGRAMS } from '../data/sandbox/sandboxDiagrams';
import { getFrameworkLinks, parseSourceFileLinks } from '../data/frameworkLinks';
import { getAgentLinks, parseAgentSourceFileLinks } from '../data/agent/agentLinks';
import { getSandboxLinks, parseSandboxSourceFileLinks } from '../data/sandbox/sandboxLinks';
import {
  buildAgentSideBySideMatrix,
  buildSandboxSideBySideMatrix,
  buildSideBySideMatrix,
  findAgentCodeImplementation,
  findCodeImplementation,
  findSandboxCodeImplementation,
  type ReportTrack,
} from '../utils/reportLogic';
import { FlowDiagram } from './FlowDiagram';

interface FrameworkDeepDiveProps {
  track: ReportTrack;
  frameworks: (MemoryFramework | AgentFramework | SandboxFramework)[];
  selectedId: string;
  onSelectFramework: (id: string) => void;
  selectedSubsystem: string;
  onSelectSubsystem: (subsystem: string) => void;
  compareIds: string[];
  onToggleCompareId: (id: string) => void;
}

const MEMORY_SCORE_LABELS: { key: keyof MemoryFramework['scores']; label: string }[] = [
  { key: 'extraction', label: '写入抽取' },
  { key: 'retrieval', label: '检索精度' },
  { key: 'temporal', label: '时序冲突' },
  { key: 'storageFlex', label: '存储弹性' },
  { key: 'contextEfficiency', label: '省流效率' },
  { key: 'ecosystem', label: '生态成熟' },
  { key: 'dx', label: '开发体验' },
];

const AGENT_SCORE_LABELS: { key: keyof AgentFramework['scores']; label: string }[] = [
  { key: 'sandbox', label: '沙箱隔离' },
  { key: 'permission', label: '权限门控' },
  { key: 'scheduling', label: '调度循环' },
  { key: 'memory', label: '上下文记忆' },
  { key: 'multiAgent', label: '多智能体' },
  { key: 'ecosystem', label: '生态成熟' },
  { key: 'dx', label: '开发体验' },
];

const SANDBOX_SCORE_LABELS: { key: keyof SandboxFramework['scores']; label: string }[] = [
  { key: 'isolation', label: '隔离边界' },
  { key: 'coldStart', label: '冷启快照' },
  { key: 'filesystem', label: '文件 CoW' },
  { key: 'networkEgress', label: '出站防线' },
  { key: 'execProtocol', label: '守护协议' },
  { key: 'ecosystem', label: '生态成熟' },
  { key: 'dx', label: '开发体验' },
];

export function FrameworkDeepDive({
  track,
  frameworks,
  selectedId,
  onSelectFramework,
  selectedSubsystem,
  onSelectSubsystem,
  compareIds,
  onToggleCompareId,
}: FrameworkDeepDiveProps) {
  const isMemory = track === 'memory';
  const isAgent = track === 'agent';
  const active = frameworks.find((fw) => fw.id === selectedId) ?? frameworks[0];
  const activeLinks = isMemory
    ? getFrameworkLinks(active.id)
    : isAgent
      ? getAgentLinks(active.id)
      : getSandboxLinks(active.id);
  const activeDiagram = isMemory
    ? FRAMEWORK_FLOW_DIAGRAMS[active.id]
    : isAgent
      ? AGENT_FLOW_DIAGRAMS[active.id]
      : SANDBOX_FLOW_DIAGRAMS[active.id];

  const implTabs = isMemory
    ? SUBSYSTEM_IMPLEMENTATION_TABS
    : isAgent
      ? AGENT_SUBSYSTEM_IMPLEMENTATION_TABS
      : SANDBOX_SUBSYSTEM_IMPLEMENTATION_TABS;
  const activeCodeImpl = isMemory
    ? findCodeImplementation(active.id, selectedSubsystem as SubsystemImplementationKey)
    : isAgent
      ? findAgentCodeImplementation(active.id, selectedSubsystem as AgentSubsystemImplementationKey)
      : findSandboxCodeImplementation(active.id, selectedSubsystem as SandboxSubsystemImplementationKey);

  const activeSourceLinks = activeCodeImpl
    ? isMemory
      ? parseSourceFileLinks(active.id, activeCodeImpl.sourceFiles)
      : isAgent
        ? parseAgentSourceFileLinks(active.id, activeCodeImpl.sourceFiles)
        : parseSandboxSourceFileLinks(active.id, activeCodeImpl.sourceFiles)
    : [];

  const sideBySideRows = isMemory
    ? buildSideBySideMatrix(frameworks as MemoryFramework[], compareIds)
    : isAgent
      ? buildAgentSideBySideMatrix(frameworks as AgentFramework[], compareIds)
      : buildSandboxSideBySideMatrix(frameworks as SandboxFramework[], compareIds);

  const memoryFw = isMemory ? (active as MemoryFramework) : null;
  const agentFw = isAgent ? (active as AgentFramework) : null;
  const sandboxFw = !isMemory && !isAgent ? (active as SandboxFramework) : null;

  return (
    <section id="deep-dive" className="scroll-mt-20 border-b border-[#E5DFD3] py-14">
      <div className="mx-auto max-w-[1240px] px-6">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#1C1917] sm:text-3xl">
            {isMemory
              ? '03. 单体架构、存储底座与源码实现深度剖析'
              : isAgent
                ? '03. 单体架构、沙箱运行时与源码实现深度剖析'
                : '03. 单体架构、安全内核与源码实现深度剖析'}
          </h2>
          <p className="mt-2 max-w-[72ch] text-sm leading-relaxed text-[#57534E]">
            {isMemory
              ? '点选下方任意记忆系统，查看其架构流向图、PostgreSQL/Neo4j 存储剖析、8 项核心记忆子系统机制拆解、真实源码片段与开发体验（DX）评估。'
              : isAgent
                ? '点选下方任意开源 Agent 框架，查看其控制流架构图、隔离与权限机制剖析、核心模块源码路径与片段，以及开发体验（DX）评估。'
                : '点选下方任意沙箱与隔离引擎，查看其架构控制流图、内核边界与快照机制剖析、核心模块源码路径与代码片段，以及工程落地风险评估。'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={
            isMemory
              ? '选择要深度剖析的记忆系统'
              : isAgent
                ? '选择要深度剖析的 Agent 框架'
                : '选择要深度剖析的沙箱项目'
          }
          className="mt-6 flex flex-wrap gap-2 border-b border-[#E5DFD3] pb-4"
        >
          {frameworks.map((fw) => {
            const isActive = fw.id === active.id;
            return (
              <button
                key={fw.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectFramework(fw.id)}
                className={`rounded-md border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-[#1E3A8A] bg-[#1E3A8A] text-[#FBF9F5]'
                    : 'border-[#E5DFD3] bg-[#FFFFFF] text-[#44403C] hover:border-[#D6CEBE] hover:text-[#1C1917]'
                }`}
              >
                {fw.shortName}
              </button>
            );
          })}
        </div>

        <article className="mt-6 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-6 lg:p-8">
          <div className="flex flex-col gap-6 border-b border-[#E5DFD3] pb-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                <span>{active.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                {activeLinks ? (
                  <a
                    href={activeLinks.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono-tabular font-medium text-[#1E3A8A] hover:underline underline-offset-2"
                  >
                    <span>{active.repo}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="font-mono-tabular">{active.repo}</span>
                )}
                {activeLinks?.secondaryRepoUrl && (
                  <>
                    <span aria-hidden="true">·</span>
                    <a
                      href={activeLinks.secondaryRepoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono-tabular text-[#1E3A8A] hover:underline underline-offset-2"
                    >
                      <span>{activeLinks.secondaryRepoLabel ?? 'Archive'}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  </>
                )}
                {activeLinks && (
                  <>
                    <span aria-hidden="true">·</span>
                    <a
                      href={activeLinks.docsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#14532D] hover:underline underline-offset-2"
                    >
                      <span>{activeLinks.docsLabel}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>{active.maintainer}</span>
                <span aria-hidden="true">·</span>
                <span>{active.license}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{active.starTier}</span>
              </div>
              <h3 className="mt-2 font-editorial text-2xl font-semibold text-[#1C1917]">
                {active.name}
              </h3>
              <p className="mt-1.5 text-sm font-medium text-[#1E3A8A]">{active.tagline}</p>
              <p className="mt-3 text-sm leading-relaxed text-[#44403C]">
                {active.architectureSummary}
              </p>

              {memoryFw && (
                <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] p-3.5 text-xs sm:grid-cols-2">
                  <div>
                    <span className="font-semibold text-[#1C1917]">主推引擎：</span>
                    <span className="text-[#44403C]">{memoryFw.storageProfile.primaryEngine}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#1C1917]">部署形态：</span>
                    <span className="text-[#44403C]">{memoryFw.storageProfile.deploymentFootprint}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#1E3A8A]">PostgreSQL 适配：</span>
                    <span className="text-[#44403C]">{memoryFw.storageProfile.pgSupport}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#14532D]">Neo4j / 图引擎：</span>
                    <span className="text-[#44403C]">{memoryFw.storageProfile.neo4jSupport}</span>
                  </div>
                </div>
              )}

              {agentFw && (
                <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] p-3.5 text-xs sm:grid-cols-2">
                  <div>
                    <span className="font-semibold text-[#1C1917]">隔离机制：</span>
                    <span className="text-[#44403C]">{agentFw.runtimeProfile.isolationModel}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#1C1917]">部署形态：</span>
                    <span className="text-[#44403C]">{agentFw.runtimeProfile.deploymentFootprint}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#1E3A8A]">权限门控：</span>
                    <span className="text-[#44403C]">{agentFw.runtimeProfile.permissionModel}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#14532D]">调度与记忆：</span>
                    <span className="text-[#44403C]">{agentFw.runtimeProfile.schedulingModel}</span>
                  </div>
                </div>
              )}

              {sandboxFw && (
                <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] p-3.5 text-xs sm:grid-cols-2">
                  <div>
                    <span className="font-semibold text-[#1C1917]">隔离层与边界：</span>
                    <span className="text-[#44403C]">{sandboxFw.runtimeProfile.isolationLayer}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#1C1917]">冷启延迟特征：</span>
                    <span className="text-[#44403C]">{sandboxFw.runtimeProfile.coldStartLatency}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#1E3A8A]">快照机制：</span>
                    <span className="text-[#44403C]">{sandboxFw.runtimeProfile.snapshotMechanism}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#14532D]">出站网络控制：</span>
                    <span className="text-[#44403C]">{sandboxFw.runtimeProfile.networkControl}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="w-full shrink-0 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] p-4 lg:w-[320px]">
              <div className="text-xs font-semibold text-[#1C1917]">
                {isMemory
                  ? '记忆工程能力刻度（1–5）'
                  : isAgent
                    ? 'Agent 工程能力刻度（1–5）'
                    : '沙箱安全与运行能力刻度（1–5）'}
              </div>
              <div className="mt-3 space-y-2.5">
                {memoryFw &&
                  MEMORY_SCORE_LABELS.map(({ key, label }) => {
                    const val = memoryFw.scores[key];
                    return (
                      <div key={key} className="flex items-center gap-3 text-xs">
                        <span className="w-20 shrink-0 text-[#57534E]">{label}</span>
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E5DFD3]">
                          <div
                            className="h-full rounded-full bg-[#1E3A8A]"
                            style={{ width: `${(val / 5) * 100}%` }}
                          />
                        </div>
                        <span className="w-8 shrink-0 text-right font-mono-tabular font-semibold text-[#1C1917]">
                          {val}/5
                        </span>
                      </div>
                    );
                  })}
                {agentFw &&
                  AGENT_SCORE_LABELS.map(({ key, label }) => {
                    const val = agentFw.scores[key];
                    return (
                      <div key={key} className="flex items-center gap-3 text-xs">
                        <span className="w-20 shrink-0 text-[#57534E]">{label}</span>
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E5DFD3]">
                          <div
                            className="h-full rounded-full bg-[#1E3A8A]"
                            style={{ width: `${(val / 5) * 100}%` }}
                          />
                        </div>
                        <span className="w-8 shrink-0 text-right font-mono-tabular font-semibold text-[#1C1917]">
                          {val}/5
                        </span>
                      </div>
                    );
                  })}
                {sandboxFw &&
                  SANDBOX_SCORE_LABELS.map(({ key, label }) => {
                    const val = sandboxFw.scores[key];
                    return (
                      <div key={key} className="flex items-center gap-3 text-xs">
                        <span className="w-20 shrink-0 text-[#57534E]">{label}</span>
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E5DFD3]">
                          <div
                            className="h-full rounded-full bg-[#1E3A8A]"
                            style={{ width: `${(val / 5) * 100}%` }}
                          />
                        </div>
                        <span className="w-8 shrink-0 text-right font-mono-tabular font-semibold text-[#1C1917]">
                          {val}/5
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>

          {activeDiagram && <FlowDiagram spec={activeDiagram} className="mt-6" />}

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h4 className="text-sm font-semibold text-[#1C1917]">系统运行时分层架构</h4>
              <ol className="mt-3 divide-y divide-[#E5DFD3] border-t border-b border-[#E5DFD3]">
                {active.architectureLayers.map((layer, idx) => (
                  <li
                    key={layer}
                    className="flex items-start gap-3 py-3 text-xs leading-relaxed text-[#44403C]"
                  >
                    <span className="font-mono-tabular font-semibold text-[#1E3A8A]">
                      0{idx + 1}.
                    </span>
                    <span>{layer}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-6">
                <div className="mb-2 text-xs font-medium text-[#57534E]">
                  {active.codeSnippetTitle}
                </div>
                <pre className="overflow-x-auto rounded-md bg-[#1C1917] p-4 text-xs leading-relaxed text-[#FBF9F5]">
                  <code>{active.codeSnippet}</code>
                </pre>
              </div>
            </div>

            <div className="lg:col-span-7">
              <h4 className="text-sm font-semibold text-[#1C1917]">
                {isMemory
                  ? '核心记忆子系统精细拆解'
                  : isAgent
                    ? '核心 Agent 子系统精细拆解'
                    : '核心沙箱子系统精细拆解'}
              </h4>
              {memoryFw && (
                <div className="mt-3 divide-y divide-[#E5DFD3] rounded-md border border-[#E5DFD3] bg-[#FBF9F5]">
                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">1. 记忆分层建模与上下文注入</span>
                      <span className="text-xs font-medium text-[#1E3A8A]">
                        {memoryFw.capabilities.memoryModel.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {memoryFw.functionalDetails.memoryHierarchy}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">2. 写入抽取与实体消歧管线</span>
                      <span className="text-xs text-[#57534E]">
                        {memoryFw.capabilities.ingestion.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {memoryFw.functionalDetails.extractionPipeline}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">3. 新旧冲突消解与时序演化</span>
                      <span className="text-xs text-[#57534E]">
                        {memoryFw.capabilities.temporalAndConflict.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {memoryFw.functionalDetails.conflictAndTemporal}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">4. 多路召回、图扩展与重排融合</span>
                      <span className="text-xs text-[#57534E]">
                        {memoryFw.capabilities.retrieval.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {memoryFw.functionalDetails.retrievalAndReranking}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">5. 异步巩固、蒸馏与遗忘衰减</span>
                      <span className="text-xs text-[#57534E]">Consolidation & Decay</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {memoryFw.functionalDetails.consolidationAndDecay}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">6. 存储底座与索引设计细节</span>
                      <span className="text-xs text-[#57534E]">PG / Neo4j / Vector / FS</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {memoryFw.functionalDetails.storageAndIndexing}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">7. 多租户隔离与服务接口协议</span>
                      <span className="text-xs text-[#57534E]">
                        {memoryFw.capabilities.multiAgentAndIsolation.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {memoryFw.functionalDetails.isolationAndMultiAgent}；{memoryFw.functionalDetails.servingAndProtocols}
                    </p>
                  </div>
                </div>
              )}

              {agentFw && (
                <div className="mt-3 divide-y divide-[#E5DFD3] rounded-md border border-[#E5DFD3] bg-[#FBF9F5]">
                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">1. 执行沙箱与环境隔离模型</span>
                      <span className="text-xs font-medium text-[#1E3A8A]">
                        {agentFw.capabilities.sandbox.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {agentFw.functionalDetails.sandboxArchitecture}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">2. 权限审批、AST 防注入与护栏</span>
                      <span className="text-xs text-[#57534E]">
                        {agentFw.capabilities.permission.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {agentFw.functionalDetails.permissionPipeline}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">3. 主循环、定时调度与打断恢复</span>
                      <span className="text-xs text-[#57534E]">
                        {agentFw.capabilities.scheduling.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {agentFw.functionalDetails.taskScheduling}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">4. 上下文窗口压缩与会话记忆</span>
                      <span className="text-xs text-[#57534E]">
                        {agentFw.capabilities.memory.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {agentFw.functionalDetails.contextAndMemory}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">5. 多智能体协作与递归防线</span>
                      <span className="text-xs text-[#57534E]">
                        {agentFw.capabilities.multiAgent.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {agentFw.functionalDetails.multiAgentTopology}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">6. 扩展插件机制与 MCP / ACP 协议</span>
                      <span className="text-xs text-[#57534E]">Cordis / Hooks / MCP / RPC</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {agentFw.functionalDetails.extensibilityAndProtocol}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">7. 审计回放与部署资源开销</span>
                      <span className="text-xs text-[#57534E]">Observability & Footprint</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {agentFw.functionalDetails.observabilityAndRecovery}；{agentFw.functionalDetails.runtimeFootprint}
                    </p>
                  </div>
                </div>
              )}

              {sandboxFw && (
                <div className="mt-3 divide-y divide-[#E5DFD3] rounded-md border border-[#E5DFD3] bg-[#FBF9F5]">
                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">1. 内核隔离边界与逃逸防护</span>
                      <span className="text-xs font-medium text-[#1E3A8A]">
                        {sandboxFw.capabilities.isolationModel.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {sandboxFw.functionalDetails.kernelIsolation}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">2. 亚秒冷启动、UFFD 与快照恢复</span>
                      <span className="text-xs text-[#57534E]">
                        {sandboxFw.capabilities.snapshotAndBoot.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {sandboxFw.functionalDetails.coldStartAndSnapshot}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">3. 文件系统 CoW 与持久化</span>
                      <span className="text-xs text-[#57534E]">
                        {sandboxFw.capabilities.filesystemAndIo.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {sandboxFw.functionalDetails.filesystemAndPersistence}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">4. 出站网络隔离与凭据保险库</span>
                      <span className="text-xs text-[#57534E]">
                        {sandboxFw.capabilities.networkAndVault.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {sandboxFw.functionalDetails.networkEgressAndVault}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">5. Guest 守护进程与终端流协议</span>
                      <span className="text-xs text-[#57534E]">
                        {sandboxFw.capabilities.execAndControlPlane.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {sandboxFw.functionalDetails.guestDaemonAndProtocol}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">6. 控制面池化与自动休眠扩缩</span>
                      <span className="text-xs text-[#57534E]">Pool / IdleSweeper / CRD</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {sandboxFw.functionalDetails.orchestrationAndPool}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">7. 观测指标限流、跨平台与 GPU 直通</span>
                      <span className="text-xs text-[#57534E]">Telemetry · HVF · VFIO / TDX</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                      {sandboxFw.functionalDetails.observabilityAndLimits}；{sandboxFw.functionalDetails.crossPlatformAndGpu}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 border-t border-[#E5DFD3] pt-6">
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-semibold text-[#1C1917]">
                  对应子系统源码级实现剖析（{active.shortName}）
                </h4>
                <p className="mt-1 text-xs text-[#57534E]">
                  切换下方六大子系统，查看真实 GitHub 仓库文件路径、关键类/函数符号及底层代码摘录。
                </p>
              </div>
              <div
                role="tablist"
                aria-label={
                  isMemory
                    ? '选择要查看源码实现的记忆子系统'
                    : isAgent
                      ? '选择要查看源码实现的 Agent 子系统'
                      : '选择要查看源码实现的沙箱子系统'
                }
                className="flex flex-wrap gap-2"
              >
                {implTabs.map((tab) => {
                  const isActive = tab.key === (activeCodeImpl?.subsystem ?? selectedSubsystem);
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => onSelectSubsystem(tab.key)}
                      className={`rounded border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'border-[#1E3A8A] bg-[#1E3A8A] text-[#FBF9F5]'
                          : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#44403C] hover:border-[#D6CEBE] hover:text-[#1C1917]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {activeCodeImpl && (
              <div className="mt-4 grid grid-cols-1 gap-5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] p-5 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-6">
                  <div className="space-y-1">
                    <div className="text-[11px] font-medium text-[#57534E]">核心源码模块路径（点击直达仓库源码）</div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-tabular text-xs font-semibold text-[#1E3A8A]">
                      {activeSourceLinks.map((srcLink, idx) => (
                        <span key={`${active.id}-${srcLink.label}`} className="inline-flex items-center gap-1.5">
                          <a
                            href={srcLink.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 break-all hover:underline underline-offset-2"
                          >
                            <span>{srcLink.label}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                          {idx < activeSourceLinks.length - 1 && (
                            <span className="text-[#78716C]" aria-hidden="true">·</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1 border-t border-[#E5DFD3] pt-2.5">
                    <div className="text-[11px] font-medium text-[#57534E]">关键类 / 函数 / 类型符号</div>
                    <div className="font-mono-tabular text-xs text-[#1C1917] break-words">
                      {activeCodeImpl.coreSymbols}
                    </div>
                  </div>
                  <div className="space-y-1 border-t border-[#E5DFD3] pt-2.5">
                    <div className="text-[11px] font-medium text-[#57534E]">底层实现机理拆解</div>
                    <p className="text-xs leading-relaxed text-[#44403C]">
                      {activeCodeImpl.mechanism}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col lg:col-span-6">
                  <div className="mb-1.5 text-[11px] font-medium text-[#57534E]">
                    {activeCodeImpl.subsystemLabel} · 核心控制流代码片段
                  </div>
                  <pre className="max-h-[280px] flex-1 overflow-auto rounded-md bg-[#1C1917] p-4 text-xs leading-relaxed text-[#FBF9F5]">
                    <code>{activeCodeImpl.codeExcerpt}</code>
                  </pre>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[#E5DFD3] pt-6 md:grid-cols-2">
            <div>
              <h4 className="text-sm font-semibold text-[#14532D]">开发体验亮点与核心优势</h4>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#44403C]">
                {active.maturityAndDx.dxHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="font-mono-tabular text-[#14532D]">+</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <h5 className="mt-4 text-xs font-semibold text-[#1C1917]">最佳适用场景</h5>
              <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-[#57534E]">
                {active.bestFor.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-[#9A3412]">已知工程痛点与选型慎用场景</h4>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#44403C]">
                {active.maturityAndDx.knownFrictions.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="font-mono-tabular text-[#9A3412]">-</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <h5 className="mt-4 text-xs font-semibold text-[#1C1917]">不建议选用的情况</h5>
              <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-[#57534E]">
                {active.avoidWhen.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </article>

        <div id="side-by-side" className="mt-12 scroll-mt-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="font-editorial text-xl font-semibold text-[#1C1917]">
                {isMemory
                  ? '多系统横向并排对比台（默认：Mem0 · Hindsight · Graphiti）'
                  : isAgent
                    ? '多框架横向并排对比台（默认：OpenCode · DSH · Codex CLI）'
                    : '多沙箱横向并排对比台（默认：E2B · OpenSandbox · microsandbox）'}
              </h3>
              <p className="mt-1 text-xs text-[#57534E]">
                {isMemory
                  ? '自由勾选 2 至 4 个记忆系统，直接对比其存储引擎（PG vs Neo4j）、分层模型、写入抽取、双时态、召回融合与 DX 差异。'
                  : isAgent
                    ? '自由勾选 2 至 4 个 Agent 框架，直接对比其沙箱隔离、权限审批、任务调度、上下文记忆、多智能体与 DX 差异。'
                    : '自由勾选 2 至 4 个沙箱/隔离内核项目，直接对比其隔离边界、冷启动/UFFD 快照、文件 CoW、凭据防泄露与 DX 差异。'}
              </p>
            </div>

            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label={
                isMemory
                  ? '选择参与并排对比的记忆系统'
                  : isAgent
                    ? '选择参与并排对比的 Agent 框架'
                    : '选择参与并排对比的沙箱项目'
              }
            >
              {frameworks.map((fw) => {
                const selected = compareIds.includes(fw.id);
                return (
                  <button
                    key={fw.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onToggleCompareId(fw.id)}
                    className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'border-[#1E3A8A] bg-[#1E3A8A]/10 text-[#1E3A8A]'
                        : 'border-[#E5DFD3] bg-[#FFFFFF] text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {fw.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 overflow-x-auto rounded-lg border border-[#E5DFD3] bg-[#FFFFFF]">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                  <th className="w-44 px-4 py-3 font-semibold">对比维度</th>
                  {sideBySideRows[0]?.values.map((col) => (
                    <th key={col.frameworkId} className="px-4 py-3 font-semibold">
                      {col.frameworkName}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DFD3]">
                {sideBySideRows.map((row) => (
                  <tr key={row.key} className="align-top hover:bg-[#FBF9F5]">
                    <td className="bg-[#FBF9F5]/60 px-4 py-3 font-semibold text-[#1C1917]">
                      {row.dimension}
                    </td>
                    {row.values.map((cell) => (
                      <td key={cell.frameworkId} className="px-4 py-3 leading-relaxed text-[#44403C]">
                        <div>{cell.text}</div>
                        {typeof cell.score === 'number' && (
                          <div className="mt-1.5 font-mono-tabular text-[11px] font-semibold text-[#1E3A8A]">
                            评估刻度：{cell.score} / 5
                          </div>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
