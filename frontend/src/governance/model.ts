import fixtures from "./fixtures.json";

export interface GovernanceSystem {
  id: string;
  code: string;
  name: string;
  domain: string;
  risk: number;
  waste: number;
  skew: number;
  priority: number;
  level: string;
  hint: string;
  low?: number;
  high?: number;
  normal?: number;
  total?: number;
}

export interface Cluster {
  name: string;
  level: string;
  summary: string;
  servers: string[];
  clusterRole?: string;
}

export interface Component {
  name: string;
  role: string;
  clusters: Cluster[];
}

export interface Profile {
  components: Component[];
}

export interface Recommendation {
  id: string;
  title: string;
  target: string;
  body: string;
  cluster: string;
  jiraNo: string;
  cicdNo: string;
}

export interface GovernanceTask {
  id: string;
  title: string;
  owner: string;
  stage: number;
  status: string;
  workOrder: string;
  workStatus: string;
  action: string;
}

export interface Verification {
  ticket: string;
  title: string;
  day: string;
  status: string;
  beforeCpu: string;
  afterCpu: string;
  memory: string;
  alerts: string;
  conclusion: string;
}

export interface GovernanceSummary {
  recommendations: Recommendation[];
  tasks: GovernanceTask[];
  verification: Verification;
}

export interface SystemDetail {
  component: string;
  subject: string;
  notes: Record<string, string>;
  stats: [string, string][];
  nodes: [string, number, string][];
  spread: string;
  cause: string;
  body: string;
  decision: string;
}

export interface MapGroup {
  name: string;
  items: [string, number?][];
}

export interface MapRow {
  label: string;
  code: string;
  groups: MapGroup[];
}

export interface ResourceEquipment {
  name: string;
  count: string;
  spec: string;
  comp: string;
}

export interface ResourceApplication {
  title: string;
  reason: string;
  business: string;
  scenario: string;
  system: string;
  type: string;
  equip: ResourceEquipment[];
}

export interface ModuleOption {
  label: string;
  value?: string;
  children?: ModuleOption[];
}

export interface ServerMetric {
  server: string;
  ip: string;
  role: string;
  spec: string;
  cpu: number;
  mem: number;
  disk: number;
  focus: "cpu" | "disk";
  focusValue: number;
  state: "low" | "normal" | "high";
}

export const systems = fixtures.systems as GovernanceSystem[];
export const managedSystems = fixtures.managedSystems as GovernanceSystem[];
export const systemDetails = fixtures.systemDetails as unknown as Record<
  string,
  SystemDetail
>;
export const systemProfiles = fixtures.systemProfiles as Record<
  string,
  Profile
>;
export const governanceSummaries = fixtures.overviewGovernance as Record<
  string,
  GovernanceSummary
>;
export const mapRows = fixtures.governanceMapRows as unknown as MapRow[];
export const resourceApplications = fixtures.wzApps as Record<
  string,
  ResourceApplication
>;
export const moduleOptions = fixtures.wzModuleMenu as ModuleOption[];
export const historyPeaks = fixtures.wzHistPeaks as Record<
  string,
  { cpu: number; mem: number; disk: number }
>;
export const recommendedParams = fixtures.wzRecs as Record<
  string,
  { type: string; cpu: number; mem: number; count: number; countMax: number }
>;

export function systemByName(name: string): GovernanceSystem {
  const known = systems.find((system) => system.name === name);
  if (known) return known;
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return {
    id: `map-${hash.toString(36)}`,
    code: "SYS",
    name,
    domain: "治理地图系统",
    risk: 36,
    waste: 28,
    skew: 31,
    priority: 42,
    level: "P3",
    hint: "容量画像待持续完善",
  };
}

export function systemById(id: string): GovernanceSystem {
  return (
    systems.find((system) => system.id === id) ||
    mapRows
      .flatMap((row) => row.groups.flatMap((group) => group.items))
      .map(([name]) => systemByName(name))
      .find((system) => system.id === id) ||
    managedSystems[0]
  );
}

export function profileForSystem(system: GovernanceSystem): Profile {
  if (systemProfiles[system.id]) return systemProfiles[system.id];
  const prefix = system.id.replace(/^map-/, "sys-");
  const servers = (name: string, count: number) =>
    Array.from(
      { length: count },
      (_, index) => `${prefix}-${name}-${String(index + 1).padStart(2, "0")}`,
    );
  return {
    components: [
      {
        name: "Java 应用",
        role: "核心业务服务",
        clusters: [
          {
            name: `${prefix}-app-prod`,
            level: "P2",
            summary: "6 台 · 8C16G · 负载稳定",
            servers: servers("app", 6),
          },
          {
            name: `${prefix}-batch-prod`,
            level: "P2",
            summary: "4 台 · 8C16G · 待治理",
            servers: servers("batch", 4),
          },
        ],
      },
      {
        name: "Redis",
        role: "业务缓存与会话",
        clusters: [
          {
            name: `${prefix}-redis-prod`,
            level: "P3",
            summary: "4 台 · 8C32G · 低利用",
            servers: servers("redis", 4),
          },
        ],
      },
      {
        name: "Nginx",
        role: "统一入口与流量转发",
        clusters: [
          {
            name: `${prefix}-nginx-prod`,
            level: "P2",
            summary: "4 台 · 8C16G · 负载稳定",
            servers: servers("nginx", 4),
          },
        ],
      },
    ],
  };
}

export function serverMetric(
  server: string,
  index: number,
  cluster: Cluster,
  componentName: string,
  systemId: string,
): ServerMetric {
  const seed = [...server].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  let cpu = 18 + ((seed + index * 7) % 49);
  let mem = 27 + ((seed + index * 11) % 45);
  let disk = 35 + ((seed + index * 13) % 54);
  if (/低利用|可降配/.test(cluster.summary)) {
    cpu = 16 + ((seed + index * 3) % 18);
    mem = 20 + ((seed + index * 5) % 17);
  }
  if (/高水位/.test(cluster.summary)) disk = 82 + ((seed + index) % 8);
  const known = systemDetails[systemId]?.nodes.find(
    ([host]) => host === server,
  )?.[1];
  if (known !== undefined) {
    if (systemId === "payment" && componentName === "GreatDB") disk = known;
    else cpu = known;
  }
  const focus = componentName === "GreatDB" ? "disk" : "cpu";
  const focusValue = focus === "disk" ? disk : cpu;
  const state =
    focusValue >= 82
      ? "high"
      : focusValue <= 35 || /低利用|可降配/.test(cluster.summary)
        ? "low"
        : "normal";
  return {
    server,
    ip: `10.${(seed % 12) + 20}.${(seed % 83) + 10}.${(index + 11) * 3}`,
    role: index === 0 ? "主节点" : index === 1 ? "备用节点" : "工作节点",
    spec: cluster.summary.match(/\d+C\d+G/)?.[0] || "8C16G",
    cpu,
    mem,
    disk,
    focus,
    focusValue,
    state,
  };
}

export function clusterMetrics(
  cluster: Cluster,
  componentName: string,
  systemId: string,
): ServerMetric[] {
  return cluster.servers.map((server, index) =>
    serverMetric(server, index, cluster, componentName, systemId),
  );
}

export function capacityLabel(state: ServerMetric["state"]): string {
  return { low: "低使用率", normal: "合理", high: "高使用率" }[state];
}
