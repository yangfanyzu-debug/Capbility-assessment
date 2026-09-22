import { nextTick, ref } from "vue";
export function useResultView() {
  const page = ref(1),
    q = ref(""),
    status = ref(""),
    moduleFilter = ref(""),
    idc = ref(""),
    systemFilter = ref("");
  const restoring = ref(false);
  const snapshot = () => ({
    page: page.value,
    q: q.value,
    status: status.value,
    moduleFilter: moduleFilter.value,
    idc: idc.value,
    systemFilter: systemFilter.value,
  });
  const save = (id: string) => {
    if (id && !restoring.value)
      localStorage.setItem(`capacity.view.${id}`, JSON.stringify(snapshot()));
  };
  async function restore(id: string) {
    restoring.value = true;
    let stored: Record<string, unknown> = {};
    try {
      const parsed = JSON.parse(
        localStorage.getItem(`capacity.view.${id}`) || "{}",
      );
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed))
        stored = parsed as Record<string, unknown>;
    } catch {
      /* Ignore invalid local view state. */
    }
    page.value =
      typeof stored.page === "number" && stored.page >= 1
        ? Math.floor(stored.page)
        : 1;
    for (const [key, target] of Object.entries({
      q,
      status,
      moduleFilter,
      idc,
      systemFilter,
    }))
      target.value =
        typeof stored[key] === "string" ? (stored[key] as string) : "";
    await nextTick();
    await nextTick();
    restoring.value = false;
  }
  return {
    page,
    q,
    status,
    moduleFilter,
    idc,
    systemFilter,
    save,
    restore,
    isRestoring: () => restoring.value,
  };
}
