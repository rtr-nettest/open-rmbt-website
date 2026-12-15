import { TestBed } from "@angular/core/testing"
import { LoopStoreService } from "./loop-store.service"

describe("LoopStoreService", () => {
  let store: LoopStoreService

  beforeEach(() => {
    TestBed.configureTestingModule({})
    store = TestBed.inject(LoopStoreService)
  })

  it("exposes four ordered breadcrumbs", () => {
    const crumbs = store.breadcrumbs()
    expect(crumbs).toHaveLength(4)
    expect(crumbs.map((c) => c.label)).toEqual([
      "Info",
      "Settings",
      "Measurement",
      "Result",
    ])
  })

  it("marks the active step and the ones before it as visited", () => {
    store.activeBreadcrumbIndex.set(2)
    const crumbs = store.breadcrumbs()
    expect(crumbs[2].active).toBe(true)
    expect(crumbs[0].visited).toBe(true)
    expect(crumbs[1].visited).toBe(true)
    expect(crumbs[3].visited).toBe(false)
  })

  it("derives the full interval in milliseconds", () => {
    store.testIntervalMinutes.set(5)
    expect(store.fullTestIntervalMs()).toBe(300000)
    store.testIntervalMinutes.set(0)
    expect(store.fullTestIntervalMs()).toBeNull()
  })

  it("has no estimated end time while loop mode is disabled", () => {
    expect(store.estimatedEndTime()).toBeNull()
  })

  it("estimates an end time in the future once enabled", () => {
    store.isLoopModeEnabled.set(true)
    store.testIntervalMinutes.set(5)
    store.maxTestsAllowed.set(3)
    expect(store.estimatedEndTime()).toBeGreaterThan(Date.now() - 1)
  })
})
