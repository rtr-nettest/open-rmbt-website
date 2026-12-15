import { SimpleHistoryResult } from "./simple-history-result.dto"

describe("SimpleHistoryResult.fromHistoryResponse", () => {
  it("parses numeric metrics and classifies them", () => {
    const result = SimpleHistoryResult.fromHistoryResponse({
      speed_download: "50000",
      speed_upload: "10000",
      ping: "20",
      time: "2024-01-01T10:00:00Z",
      test_uuid: "t1",
      loop_uuid: "l1",
      open_test_uuid: "o1",
      model: "Pixel 8",
      network_type: "LTE",
      status: "FINISHED",
      signal_strength: "-80",
      signal_classification: 3,
    })

    expect(result.download.value).toBe(50000)
    expect(result.upload.value).toBe(10000)
    expect(result.ping.value).toBe(20)
    expect(result.download.classification).not.toBeNull()
    expect(result.ping.classification).not.toBeNull()
    expect(result.testUuid).toBe("t1")
    expect(result.loopUuid).toBe("l1")
    expect(result.signal?.value).toBe(-80)
    expect(result.measurementDate).not.toBe("")
    expect(result.openTestResponse).toMatchObject({
      openTestUuid: "o1",
      device: "Pixel 8",
      networkType: "LTE",
      status: "FINISHED",
    })
  })

  it("maps missing metrics to null with no classification", () => {
    const result = SimpleHistoryResult.fromHistoryResponse({})

    expect(result.download.value).toBeNull()
    expect(result.download.classification).toBeNull()
    expect(result.upload.value).toBeNull()
    expect(result.ping.value).toBeNull()
    expect(result.measurementDate).toBe("")
    expect(result.signal?.value).toBe(0)
  })

  it("treats a blank speed string as null", () => {
    const result = SimpleHistoryResult.fromHistoryResponse({
      speed_download: "   ",
    })
    expect(result.download.value).toBeNull()
  })
})

describe("SimpleHistoryResult.fromOpenTestResponse", () => {
  it("maps the open-test fields and derives empty charts without curves", () => {
    const result = SimpleHistoryResult.fromOpenTestResponse(
      "u1",
      { loop_uuid: "l1" },
      {
        server_name: "Server A",
        download_kbit: 50000,
        upload_kbit: 10000,
        ping_ms: 20,
        public_ip_as_name: "AS123",
        ip_anonym: "1.2.3.x",
      } as never
    )

    expect(result.measurementServerName).toBe("Server A")
    expect(result.download.value).toBe(50000)
    expect(result.upload.value).toBe(10000)
    expect(result.ping.value).toBe(20)
    expect(result.download.chart).toEqual([])
    expect(result.providerName).toBe("AS123")
    expect(result.ipAddress).toBe("1.2.3.x")
    expect(result.testUuid).toBe("u1")
    expect(result.loopUuid).toBe("l1")
    expect(result.measurementDate).toBe("")
  })
})
