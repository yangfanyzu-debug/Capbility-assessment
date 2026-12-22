import { describe, expect, it } from "vitest";
import { resolveSystemId } from "./resSystems";
import {
  buildExpIndex,
  buildOverviewViews,
  normalizeSystemName,
} from "./overview";
import type { ViewDef } from "./overview-config";
import { OVERVIEW_VIEWS } from "./overview-config";

const noId = () => "";

function viewWith(systems: string[]): ViewDef[] {
  return [
    {
      key: "demo",
      label: "演示视角",
      code: "DEMO VIEW",
      modules: [
        { name: "模块A", systems },
        { name: "模块B", systems: ["X1", "X2"] },
      ],
    },
  ];
}

describe("res.js 系统匹配", () => {
  it("按 system_name 匹配 system_id，忽略空格差异", () => {
    expect(resolveSystemId("S动卡空间")).toBe("DKKJ");
    expect(resolveSystemId("S MGM平台")).toBe("MGMP");
    expect(resolveSystemId("SMGM平台")).toBe("MGMP");
    expect(resolveSystemId("S积分账户")).toBe("CBS");
    expect(resolveSystemId("S卡券平台")).toBe("CCP");
    expect(resolveSystemId("S友车生活")).toBe("CLS");
    expect(resolveSystemId("S客户端数据监控系统")).toBe("APMS");
    expect(resolveSystemId("S外卡收单系统")).toBe("ACQ");
    expect(resolveSystemId("S广告数据分析系统")).toBe("ADMP");
    expect(resolveSystemId("S影票平台")).toBe("FTP");
    expect(resolveSystemId("S日志云平台")).toBe("LCP");
    expect(resolveSystemId("S应用级服务监控")).toBe("PM");
    expect(resolveSystemId("T项目管理工具")).toBe("PMT");
    expect(resolveSystemId("S测试管理和分析工具")).toBe("SAM");
    expect(resolveSystemId("S文件传输平台")).toBe("FSFT");
    expect(resolveSystemId("S信运链系统")).toBe("LKBC");
    expect(resolveSystemId("S服务总线")).toBe("SBCC");
    expect(resolveSystemId("S分布式数据库")).toBe("DDB");
    expect(resolveSystemId("S云存储平台")).toBe("DATABOX");
    expect(resolveSystemId("S中间件管控系统")).toBe("MDW");
    expect(resolveSystemId("S云服务平台")).toBe("CP");
    expect(resolveSystemId("S AI应用原生开发平台")).toBe("AIAP");
    expect(resolveSystemId("S设计管理和分析工具")).toBe("CCAS");
    expect(resolveSystemId("S参数管理平台")).toBe("SPMP");
    expect(resolveSystemId("S电子审批系统")).toBe("APEX");
    expect(resolveSystemId("S授信业务管理系统")).toBe("CRMS");
    expect(resolveSystemId("S授信欺诈风险防控系统")).toBe("FRPS");
    expect(resolveSystemId("T网络策略优化")).toBe("NPAS");
    expect(resolveSystemId("S机器人自动化")).toBe("RPA");
    expect(resolveSystemId("S卡产品服务系统")).toBe("CPS");
    expect(resolveSystemId("S信用卡中心档案管理系统")).toBe("ARC");
    expect(resolveSystemId("S培训内控管理系统")).toBe("ICTMS");
    expect(resolveSystemId("S IT外包管理系统")).toBe("TOMS");
    expect(resolveSystemId("S云计算运维平台")).toBe("DCOS");
    expect(resolveSystemId("T分中心座机录音系统")).toBe("UAP");
    expect(resolveSystemId("S中信对话工厂")).toBe("CBP");
    expect(resolveSystemId("S教练机器人（总行）")).toBe("CAAP");
    expect(resolveSystemId("S离线计算集群")).toBe("HDP");
    expect(resolveSystemId("S离线分析集群")).toBe("HDPARCH");
    expect(resolveSystemId("S天镜系统")).toBe("SKYLENS");
    expect(resolveSystemId("S模型应用集市")).toBe("MSFL");
    expect(resolveSystemId("S AI客户感知系统")).toBe("CEPS");
    expect(resolveSystemId("S信用卡数据仓库文件接口系统")).toBe("XDWS");
    expect(resolveSystemId("S监管集市")).toBe("UDM");
    expect(resolveSystemId("不存在的系统")).toBe("");
  });

  it("所有已配置视角的系统都能在 res.js 匹配到 system_id", () => {
    for (const view of OVERVIEW_VIEWS) {
      const names = view.modules.flatMap((mod) => mod.systems);
      const unmatched = names.filter((name) => !resolveSystemId(name));
      expect(unmatched, view.label).toEqual([]);
    }
  });

  it("大数据视角配置为 7 个略宽模块 46 个系统", () => {
    const view = OVERVIEW_VIEWS.find((item) => item.label === "大数据视角");
    expect(view).toBeDefined();
    expect(view!.modules).toHaveLength(7);
    expect(
      view!.modules.reduce((sum, mod) => sum + mod.systems.length, 0),
    ).toBe(46);
    expect(view!.modules.every((mod) => mod.size === "md")).toBe(true);
    expect(view!.modules.every((mod) => (mod.columns ?? 1) === 1)).toBe(true);
  });

  it("职能视角配置为 12 个模块 60 个系统，全部为单列模块", () => {
    const fnView = OVERVIEW_VIEWS.find((view) => view.label === "职能视角");
    expect(fnView).toBeDefined();
    expect(fnView!.modules).toHaveLength(12);
    expect(
      fnView!.modules.reduce((sum, mod) => sum + mod.systems.length, 0),
    ).toBe(60);
    expect(fnView!.modules.every((mod) => (mod.columns ?? 1) === 1)).toBe(true);
  });

  it("平台视角配置为 7 个模块 43 个系统，前四个为双列模块", () => {
    const platform = OVERVIEW_VIEWS[1];
    expect(platform.modules).toHaveLength(7);
    expect(
      platform.modules.reduce((sum, mod) => sum + mod.systems.length, 0),
    ).toBe(43);
    expect(platform.modules.map((mod) => mod.columns === 2)).toEqual([
      true,
      true,
      true,
      true,
      false,
      false,
      false,
    ]);
  });

  it("用户视角配置为 14 个模块 48 个系统，视角共 4 个", () => {
    expect(OVERVIEW_VIEWS.map((view) => view.label)).toEqual([
      "用户视角",
      "平台视角",
      "职能视角",
      "大数据视角",
    ]);
    const userView = OVERVIEW_VIEWS[0];
    expect(userView.modules).toHaveLength(14);
    expect(
      userView.modules.reduce((sum, mod) => sum + mod.systems.length, 0),
    ).toBe(48);
  });
});

describe("系统总览分组与异常排序", () => {
  it("名称归一化去掉所有空白", () => {
    expect(normalizeSystemName(" S MGM 平台 ")).toBe("SMGM平台");
  });

  it("按 system_name 聚合异常数，同名多条累加，并保留 systemId", () => {
    const index = buildExpIndex([
      { expNo: 2, systemId: "A", system_name: "S支付平台" },
      { expNo: 3, systemId: "A", system_name: "S支付平台 " },
      { expNo: "4", systemId: "B", system_name: "S 动卡空间" },
    ]);
    expect(index.byName.get("S支付平台")?.expNo).toBe(5);
    expect(index.byId.get("A")).toBe(5);
    expect(index.byName.get("S动卡空间")?.expNo).toBe(4);
    expect(index.byName.get("S动卡空间")?.systemId).toBe("B");
  });

  it("4 个及以下系统全部展示，不出现省略", () => {
    const views = buildOverviewViews(
      viewWith(["A", "B", "C", "D"]),
      noId,
      buildExpIndex([]),
    );
    const [mod] = views[0].modules;
    expect(mod.visible.map((item) => item.name)).toEqual(["A", "B", "C", "D"]);
    expect(mod.hasOverflow).toBe(false);
    expect(mod.overflow).toHaveLength(0);
  });

  it("超过 4 个系统时展示前 3 个，其余收进省略，并按异常数降序", () => {
    const views = buildOverviewViews(
      viewWith(["A", "B", "C", "D", "E"]),
      noId,
      buildExpIndex([
        { expNo: 0, systemId: "", system_name: "A" },
        { expNo: 7, systemId: "", system_name: "E" },
        { expNo: 2, systemId: "", system_name: "D" },
      ]),
    );
    const [mod] = views[0].modules;
    expect(mod.systems.map((item) => item.name)).toEqual([
      "E",
      "D",
      "A",
      "B",
      "C",
    ]);
    expect(mod.visible.map((item) => item.name)).toEqual(["E", "D", "A"]);
    expect(mod.overflow.map((item) => item.name)).toEqual(["B", "C"]);
    expect(mod.hasOverflow).toBe(true);
    expect(mod.hiddenExp).toBe(0);
  });

  it("被省略的系统有异常时会排到外面，并累计省略区异常数", () => {
    const views = buildOverviewViews(
      viewWith(["A", "B", "C", "D", "E", "F"]),
      noId,
      buildExpIndex([
        { expNo: 1, systemId: "", system_name: "A" },
        { expNo: 5, systemId: "", system_name: "F" },
        { expNo: 2, systemId: "", system_name: "E" },
        { expNo: 3, systemId: "", system_name: "B" },
      ]),
    );
    const [mod] = views[0].modules;
    expect(mod.visible.map((item) => item.name)).toEqual(["F", "B", "E"]);
    expect(mod.overflow.map((item) => item.name)).toEqual(["A", "C", "D"]);
    expect(mod.hiddenExp).toBe(1);
  });

  it("异常数相同时保持配置中的原始顺序，并汇总系统数与异常总数", () => {
    const views = buildOverviewViews(
      viewWith(["A", "B", "C", "D", "E"]),
      noId,
      buildExpIndex([
        { expNo: 2, systemId: "", system_name: "B" },
        { expNo: 2, systemId: "", system_name: "D" },
      ]),
    );
    const [mod] = views[0].modules;
    expect(mod.systems.map((item) => item.name)).toEqual([
      "B",
      "D",
      "A",
      "C",
      "E",
    ]);
    expect(views[0].systemCount).toBe(7);
    expect(views[0].expTotal).toBe(4);
  });

  it("双列模块：8 个系统全部展示，超过 8 个时展示 6 个 + 末行省略", () => {
    const doubleView = (systems: string[]): ViewDef[] => [
      {
        key: "double",
        label: "双列演示",
        code: "DOUBLE",
        modules: [{ name: "双列模块", columns: 2, systems }],
      },
    ];
    const eight = buildOverviewViews(
      doubleView(["A", "B", "C", "D", "E", "F", "G", "H"]),
      noId,
      buildExpIndex([]),
    )[0].modules[0];
    expect(eight.columns).toBe(2);
    expect(eight.visible.map((item) => item.name)).toEqual([
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
      "G",
      "H",
    ]);
    expect(eight.hasOverflow).toBe(false);

    const nine = buildOverviewViews(
      doubleView(["A", "B", "C", "D", "E", "F", "G", "H", "I"]),
      noId,
      buildExpIndex([{ expNo: 4, systemId: "", system_name: "I" }]),
    )[0].modules[0];
    expect(nine.systems.map((item) => item.name)).toEqual([
      "I",
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
      "G",
      "H",
    ]);
    expect(nine.visible.map((item) => item.name)).toEqual([
      "I",
      "A",
      "B",
      "C",
      "D",
      "E",
    ]);
    expect(nine.overflow.map((item) => item.name)).toEqual(["F", "G", "H"]);
    expect(nine.hasOverflow).toBe(true);
    expect(nine.hiddenExp).toBe(0);
  });

  it("占满 4 行的模块标记 fillsHeight，未占满的不标记", () => {
    const modules = buildOverviewViews(
      viewWith(["A", "B", "C", "D", "E", "F"]),
      noId,
      buildExpIndex([]),
    )[0].modules;
    expect(modules[0].fillsHeight).toBe(true);
    expect(modules[1].fillsHeight).toBe(false);
    expect(
      buildOverviewViews(viewWith(["A", "B", "C", "D"]), noId, buildExpIndex([]))[0]
        .modules[0].fillsHeight,
    ).toBe(true);
    expect(
      buildOverviewViews(viewWith(["A", "B", "C"]), noId, buildExpIndex([]))[0]
        .modules[0].fillsHeight,
    ).toBe(false);
  });

  it("system_name 未命中时按 systemId 兜底匹配异常数", () => {
    const views = buildOverviewViews(
      viewWith(["A"]),
      (name) => (name === "A" ? "SYS-A" : ""),
      buildExpIndex([
        { expNo: 9, systemId: "SYS-A", system_name: "另一个名称" },
      ]),
    );
    expect(views[0].modules[0].systems[0].expNo).toBe(9);
  });
});
