import { nextTick, ref } from "vue";
export function useResultView() {
  const page = ref(1),
    q = ref(""),
    status = ref(""),
    moduleFilter = ref(""),
    idc = ref(""),
    systemFilter = ref("");
  let restoring = false;
  const snapshot = () => ({
    page: page.value,
    q: q.value,
    status: status.value,
    moduleFilter: moduleFilter.value,
    idc: idc.value,
    systemFilter: systemFilter.value,
  });
  const save = (id: string) => {
    if (id && !restoring)
      localStorage.setItem(`capacity.view.${id}`, JSON.stringify(snapshot()));
  };
  async function restore(id: string) {
    restoring = true;
    let stored: Record<string, unknown> = {};
    try {
      const parsed = JSON.parse(
        localStorage.getItem(`capacity.view.${id}`) || "{}",
      );
      if (parsed && typeof parsed === "object") stored = parsed;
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
    restoring = false;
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
    isRestoring: () => restoring,
  };
}
