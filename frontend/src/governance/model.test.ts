import { describe, expect, it } from "vitest";
import {
  clusterMetrics,
  managedSystems,
  mapRows,
  profileForSystem,
  systemByName,
} from "./model";

describe("governance fixtures", () => {
  it("keeps the copied map and managed-system scope available in Vue", () => {
    const names = mapRows.flatMap((row) => row.groups.flatMap((group) => group.items.map(([name]) => name)));
    expect(names).toHaveLength(71);
    expect(managedSystems.map((system) => system.code)).toEqual(["PAY", "AUTH", "DPS"]);
  });

  it("opens a generic profile for systems without a detailed fixture", () => {
    const system = systemByName("S动卡空间");
    const profile = profileForSystem(system);
    expect(system.id).toMatch(/^map-/);
    expect(profile.components[0].clusters[0].servers).toHaveLength(6);
  });

  it("preserves the known GreatDB disk peak for the selected cluster", () => {
    const system = systemByName("S支付平台");
    const component = profileForSystem(system).components.find((item) => item.name === "GreatDB");
    expect(component).toBeDefined();
    const cluster = component!.clusters.find((item) => item.name === "pay-greatdb-prod");
    expect(cluster).toBeDefined();
    const metric = clusterMetrics(cluster!, component!.name, system.id).find((item) => item.server === "greatdb-010");
    expect(metric?.disk).toBe(87.6);
    expect(metric?.state).toBe("high");
  });
});
