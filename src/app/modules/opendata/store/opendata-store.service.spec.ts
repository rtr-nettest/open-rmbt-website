import { DEFAULT_FILTERS, OpendataStoreService } from "./opendata-store.service"

describe("OpendataStoreService", () => {
  it("starts with the default filters", () => {
    const store = new OpendataStoreService()
    expect(store.filters()).toBe(DEFAULT_FILTERS)
    expect(store.cursor()).toBe(0)
    expect(store.data()).toEqual([])
  })

  it("reset restores defaults and clears data", () => {
    const store = new OpendataStoreService()
    store.cursor.set(5)
    store.data.set([{ x: 1 } as never])
    store.filters.set({ max_results: 1 } as never)
    store.reset()
    expect(store.cursor()).toBe(0)
    expect(store.data()).toEqual([])
    expect(store.filters()).toBe(DEFAULT_FILTERS)
  })
})
