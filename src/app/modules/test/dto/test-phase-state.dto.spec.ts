import { EMeasurementStatus } from "../constants/measurement-status.enum"
import { TestPhaseState } from "./test-phase-state.dto"

describe("TestPhaseState", () => {
  it("initialises with neutral default values", () => {
    const state = new TestPhaseState()
    expect(state.counter).toBe(-1)
    expect(state.down).toBe(-1)
    expect(state.phase).toBe(EMeasurementStatus.NOT_STARTED)
    expect(state.pings).toEqual([])
  })

  it("applies partial options via the constructor", () => {
    const state = new TestPhaseState({ down: 50, counter: 2 })
    expect(state.down).toBe(50)
    expect(state.counter).toBe(2)
  })

  it("builds a speed chart from overall results using a log scale", () => {
    const state = new TestPhaseState()
    state.setChartFromOverallSpeed([{ bytes: 0, nsec: 1e9, speed: 1e7 }])
    // nsec 1e9 -> 1s on x; speed 10 Mbps -> speedLog(10) = 0.4
    expect(state.chart).toEqual([{ x: 1, y: 0.4 }])
  })

  it("builds a ping chart with server latency in ms", () => {
    const state = new TestPhaseState()
    state.setChartFromPings([
      { time_ns: 1e6, value: 0, value_server: 2e7 } as never,
    ])
    expect(state.chart).toHaveLength(1)
    expect(state.chart?.[0].y).toBe(20)
  })

  it("does not extend the chart before the counter is set", () => {
    const state = new TestPhaseState()
    state.extendSpeedChart()
    expect(state.chart).toBeUndefined()
  })

  it("appends a log-scaled point when extending the chart", () => {
    const state = new TestPhaseState({ counter: 2, duration: 5, chart: [] })
    state.extendSpeedChart()
    expect(state.chart).toHaveLength(1)
    // speedLog(2) ≈ 0.26
    expect(state.chart?.[0].y).toBeCloseTo(0.26, 2)
  })
})
