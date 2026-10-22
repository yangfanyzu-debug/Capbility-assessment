export type CurrentResources = Partial<
  Record<"Total" | "cpu" | "disk" | "memory", number | string>
>;
export interface AssessmentSummary {
  current_resources?: CurrentResources;
  index: number;
  recommendation: Record<string, string>;
  status: string;
  note: string;
  warnings: string[];
  last_dates: Record<string, string | null>;
}
export interface AssessmentResult extends AssessmentSummary {
  charts: Chart[];
  reference: string | null;
  peers: string[];
}
export interface Options {
  profile_concurrency: number;
  capacity_concurrency: number;
  profile_timeout: number;
  capacity_timeout: number;
  collection_interval: number;
  collection_retries: number;
  transport_retries: number;
  transport_delay: number;
  stale_days: number;
}
export interface System {
  系统ID: string;
  系统名称: string;
  板块: string;
  系统重要性级别: string;
}
export interface ResultRow {
  job_id: string;
  run_id: string;
  system_id: string;
  system_name: string;
  module: string;
  cluster: string;
  idc: string;
  count: number;
  specs: Record<string, number>;
  recommendation: Record<string, string>;
  assessments?: AssessmentSummary[];
  assessment_count?: number;
  current_resources?: CurrentResources;
  status: string;
  note: string;
  warnings: string[];
  collection_round: number;
  requests: number;
  next_at: number | null;
  evaluated_at: number | null;
  mode: string;
  source: string;
  last_dates: Record<string, string | null>;
  origin_job_id: string | null;
}
export interface Run {
  id: string;
  system_id: string;
  system_name: string;
  source: string;
  status: string;
  note: string;
  parent_id: string | null;
  created: number;
  options: Options;
  profile_job_id: string | null;
}
export interface Activity {
  created: number;
  status: string;
  active: boolean;
  run_id: string;
}
export interface TaskProgress {
  completed: number;
  total: number;
  percent: number;
  known: boolean;
}
export interface TaskStage {
  key: string;
  label: string;
  index: number;
}
export interface SystemTask {
  id: string;
  system_id: string;
  system_name: string;
  mode: string;
  source: string;
  status: string;
  note: string;
  created: number;
  updated: number;
  parent_id: string | null;
  active: boolean;
  stage: TaskStage;
  progress: TaskProgress;
  counts: Record<string, number>;
}
export interface ClusterTask {
  job_id: string;
  cluster: string;
  status: string;
  note: string;
  requests: number;
  collection_round: number;
  next_at: number | null;
  evaluated_at: number | null;
  idcs: string[];
  machine_count: number;
  recommendation: Record<string, string>;
  assessments?: AssessmentSummary[];
  assessment_count?: number;
  rows: ResultRow[];
}
export interface ComponentTask {
  module: string;
  status: string;
  progress: TaskProgress;
  counts: Record<string, number>;
  clusters: ClusterTask[];
  skipped: boolean;
}
export interface SystemTaskDetail extends SystemTask {
  options: Options;
  profile_job_id: string | null;
  components: ComponentTask[];
}
export interface Batch {
  outcome: string;
  job_ids: string[];
  id: string;
  created: number;
  mode: string;
  active: boolean;
  counts: Record<string, number>;
  runs: Run[];
  filters: { modules: string[]; idcs: string[] };
  rows: ResultRow[];
  total: number;
}
export interface HistoryItem {
  outcome: string;
  counts: Record<string, number>;
  profile_failures: number;
  supplementary: boolean;
  system_names: string[];
  id: string;
  created: number;
  mode: string;
  systems: string[];
  active: boolean;
}
export interface Point {
  date: string;
  value: number | null;
}
export interface Chart {
  key: string;
  label: string;
  unit: string;
  points: Point[];
  valid_count: number;
  last_date: string | null;
  warnings: string[];
}
export interface Detail {
  assessments?: AssessmentResult[];
  rows: ResultRow[];
  kind: string;
  charts: Chart[];
  reference: string | null;
  peers: string[];
  options: Options;
  parent_id: string | null;
  request_payload: Record<string, unknown>;
  fallback_response: {
    excerpt: string;
    bytes: number;
    truncated: boolean;
  } | null;
}
export interface RequestLog {
  id: number;
  started: number;
  finished: number | null;
  http_status: number | null;
  outcome: string;
  message: string;
  attempt: number;
  collection_round: number;
  request_payload: Record<string, unknown> | null;
  response_excerpt: string | null;
  response_bytes: number | null;
  response_truncated: boolean | null;
  error_stage: string | null;
  error_type: string | null;
}
