import { MeasurementResult } from "./measurement-result.dto"

describe("MeasurementResult static helpers", () => {
  describe("getPings", () => {
    it("returns an empty array without threads", () => {
      expect(MeasurementResult.getPings([])).toEqual([])
    })

    it("takes the last populated thread's pings sorted by time", () => {
      const pings = MeasurementResult.getPings([
        { pings: [{ time_ns: 3 }] },
        { pings: [{ time_ns: 2 }, { time_ns: 1 }] },
      ] as never)
      expect(pings.map((p) => p.time_ns)).toEqual([1, 2])
    })
  })

  describe("getShortestPing", () => {
    it("finds the smallest positive ping value", () => {
      expect(
        MeasurementResult.getShortestPing([
          { value: 50, value_server: 40 },
          { value: 30, value_server: 20 },
        ] as never)
      ).toBe(20)
    })

    it("ignores non-positive values", () => {
      expect(
        MeasurementResult.getShortestPing([
          { value: 0, value_server: 10 },
        ] as never)
      ).toBe(10)
    })
  })

  describe("getSpeedDetail", () => {
    it("returns an empty array without threads", () => {
      expect(MeasurementResult.getSpeedDetail([])).toEqual([])
    })

    it("builds download speed items per sample", () => {
      const detail = MeasurementResult.getSpeedDetail([
        {
          index: 0,
          down: { nsec: [100, 200], bytes: [1000, 2000] },
          up: { nsec: [], bytes: [] },
        },
      ] as never)
      expect(detail).toHaveLength(2)
      expect(detail[0].direction).toBe("download")
      expect(detail[0].bytes).toBe(1000)
    })
  })
})

describe("MeasurementResult constructor", () => {
  const registrationRequest = {
    language: "en",
    client: "RMBT",
    app_version: "2.0",
    uuid: "u1",
    model: "Pixel",
    platform: "Android",
    plattform: "Android",
    time: 123,
    timezone: "UTC",
    type: "MOBILE",
    user_server_selection: true,
    networkType: 4,
    operating_system: "Android",
    os_version: "14",
  }
  const registrationResponse = {
    test_numthreads: 3,
    test_token: "tok",
    test_uuid: "tu1",
    test_server_name: "S1",
    provider: "P",
    client_remote_ip: "1.2.3.4",
  }
  const threadResults = [
    {
      index: 0,
      client_version: "1.0",
      up: { bytes: [1], nsec: [1] },
      down: { bytes: [1000], nsec: [100] },
      pings: [{ time_ns: 1, value: 20, value_server: 20 }],
    },
  ]

  it("maps registration data and normalises speeds to kbit", () => {
    const result = new MeasurementResult(
      registrationRequest as never,
      registrationResponse as never,
      threadResults as never,
      { bytes: 1000, nsec: 1e9, speed: 50000 } as never,
      { bytes: 500, nsec: 1e9, speed: 10000 } as never
    )

    expect(result.client_uuid).toBe("u1")
    expect(result.model).toBe("Pixel")
    expect(result.test_uuid).toBe("tu1")
    expect(result.test_num_threads).toBe(3)
    expect(result.test_speed_download).toBe(50)
    expect(result.test_speed_upload).toBe(10)
    expect(result.user_server_selection).toBe(1)
    expect(result.num_threads_ul).toBe(1)
    expect(result.client_version).toBe("1.0")
    expect(result.measurement_server).toBe("S1")
    expect(result.test_ping_shortest).toBe(20)
  })
})
