import { CalcService } from "./calc.service"

describe("CalcService.getOverallPings", () => {
  const svc = CalcService.I

  it("returns an empty array for missing input", () => {
    expect(svc.getOverallPings(undefined)).toEqual([])
    expect(svc.getOverallPings([])).toEqual([])
  })

  it("drops the zero-time sample and rebases the timeline to zero", () => {
    const pings = svc.getOverallPings([
      { time_elapsed: 0, ping_ms: 10 },
      { time_elapsed: 100, ping_ms: 20 },
      { time_elapsed: 200, ping_ms: 30 },
    ] as never)

    expect(pings).toHaveLength(2)
    expect(pings[0].time_ns).toBe(0)
    expect(pings[0].value).toBe(20 * 1e6)
    expect(pings[1].time_ns).toBe(100 * 1e6)
  })
})

describe("CalcService.getOverallResultsFromSpeedCurve", () => {
  const svc = CalcService.I

  it("returns an empty array for missing input", () => {
    expect(svc.getOverallResultsFromSpeedCurve(undefined)).toEqual([])
    expect(svc.getOverallResultsFromSpeedCurve([])).toEqual([])
  })

  it("maps the raw curve directly when no step is given", () => {
    const result = svc.getOverallResultsFromSpeedCurve(
      [{ bytes_total: 1000, time_elapsed: 1000, speed: 5 }] as never,
      0
    )
    expect(result).toEqual([{ bytes: 1000, nsec: 1e9, speed: 5 }])
  })

  it("accumulates stepped results starting from a zero point", () => {
    const result = svc.getOverallResultsFromSpeedCurve(
      [
        { bytes_total: 1000, time_elapsed: 100 },
        { bytes_total: 3000, time_elapsed: 200 },
      ] as never,
      100
    )

    expect(result).toHaveLength(3)
    expect(result[0]).toEqual({ bytes: 0, nsec: 0, speed: 0 })
    expect(result[1].bytes).toBe(1000)
    expect(result[2].bytes).toBe(3000)
    expect(result[2].speed).toBe(160000)
  })

  it("fills long transfer gaps with zero-speed entries", () => {
    const result = svc.getOverallResultsFromSpeedCurve(
      [
        { bytes_total: 1000, time_elapsed: 100 },
        { bytes_total: 2000, time_elapsed: 2000 },
      ] as never,
      100
    )

    // zero point + first result + 2 gap fillers + second result
    expect(result).toHaveLength(5)
    expect(result.filter((r) => r.speed === 0).length).toBeGreaterThanOrEqual(3)
  })
})
