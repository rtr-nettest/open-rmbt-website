import { BasicNetworkInfo } from "../dto/basic-network-info.dto"
import { TestVisualizationState } from "../dto/test-visualization-state.dto"
import { TestStore } from "./test.store"

describe("TestStore", () => {
  let store: TestStore

  beforeEach(() => {
    store = new TestStore()
  })

  it("starts with sensible default state", () => {
    expect(store.isRunning()).toBe(false)
    expect(store.shouldAbort()).toBe(false)
    expect(store.locationPermissionDenied()).toBe(false)
    expect(store.basicNetworkInfo()).toBeInstanceOf(BasicNetworkInfo)
    expect(store.visualization$.value).toBeInstanceOf(TestVisualizationState)
  })

  it("updates signal state", () => {
    store.isRunning.set(true)
    store.shouldAbort.set(true)
    expect(store.isRunning()).toBe(true)
    expect(store.shouldAbort()).toBe(true)
  })
})
