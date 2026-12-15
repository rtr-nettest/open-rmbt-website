import { BasicNetworkInfo } from "./basic-network-info.dto"

describe("BasicNetworkInfo", () => {
  it("uses placeholder defaults", () => {
    const info = new BasicNetworkInfo()
    expect(info.serverName).toBe("-")
    expect(info.ipAddress).toBe("-")
    expect(info.providerName).toBe("-")
    expect(info.testUuid).toBeUndefined()
  })

  it("accepts explicit values", () => {
    const info = new BasicNetworkInfo("S1", "1.2.3.4", "Provider", "t1")
    expect(info.serverName).toBe("S1")
    expect(info.ipAddress).toBe("1.2.3.4")
    expect(info.providerName).toBe("Provider")
    expect(info.testUuid).toBe("t1")
  })
})
