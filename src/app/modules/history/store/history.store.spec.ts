import { environment } from "../../../../environments/environment"
import { HistoryStore } from "./history.store"

describe("HistoryStore", () => {
  let store: HistoryStore

  beforeEach(() => {
    store = new HistoryStore()
  })

  it("initialises the paginator from environment defaults", () => {
    expect(store.paginator().offset).toBe(0)
    expect(store.paginator().limit).toBe(
      environment.loopModeDefaults.max_tests
    )
  })

  it("sorts by measurement date descending by default", () => {
    expect(store.sort()).toEqual({
      active: "measurementDate",
      direction: "desc",
    })
  })

  it("starts with empty collections and flags", () => {
    expect(store.history$.value).toEqual([])
    expect(store.simpleHistoryResult$.value).toBeNull()
    expect(store.openLoops$.value).toEqual([])
    expect(store.includeFailed()).toBe(false)
  })
})
