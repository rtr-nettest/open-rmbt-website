import { BasicNetworkInfo } from "../dto/basic-network-info.dto"
import { ICoords } from "../interfaces/coords.interface"
import { RmbtwsDelegateService } from "./rmbtws-delegate.service"

function coords(overrides: Partial<ICoords>): ICoords {
  return {
    geo_lat: 0,
    geo_long: 0,
    accuracy: 1,
    tstamp: 0,
    provider: "Browser",
    precise: true,
    ...overrides,
  } as ICoords
}

describe("RmbtwsDelegateService", () => {
  it("forwards network info to the setter as BasicNetworkInfo", () => {
    const setFunc = vi.fn()
    const delegate = new RmbtwsDelegateService(setFunc)

    delegate.updateInfo("Server A", "1.2.3.4", "Provider", "t1", "o1")

    expect(setFunc).toHaveBeenCalledTimes(1)
    const arg = setFunc.mock.calls[0][0]
    expect(arg).toBeInstanceOf(BasicNetworkInfo)
    expect(arg).toMatchObject({
      serverName: "Server A",
      ipAddress: "1.2.3.4",
      providerName: "Provider",
      testUuid: "t1",
      openTestUuid: "o1",
    })
  })

  describe("location", () => {
    it("returns undefined when no location is known", () => {
      const delegate = new RmbtwsDelegateService(vi.fn())
      expect(delegate.getLocation()).toBeUndefined()
    })

    it("returns the latest position as [lon, lat]", () => {
      const delegate = new RmbtwsDelegateService(vi.fn())
      delegate.setLocation(coords({ geo_lat: 48.2, geo_long: 16.3 }))
      expect(delegate.getLocation()).toEqual([16.3, 48.2])
    })

    it("returns undefined when the latest position lacks coordinates", () => {
      const delegate = new RmbtwsDelegateService(vi.fn())
      delegate.setLocation(coords({ geo_lat: 0, geo_long: 0 }))
      expect(delegate.getLocation()).toBeUndefined()
    })
  })

  describe("getGeoResults", () => {
    it("drops imprecise positions", () => {
      const delegate = new RmbtwsDelegateService(vi.fn())
      delegate.setLocation(coords({ precise: false, geo_lat: 1 }))
      expect(delegate.getGeoResults()).toEqual([])
    })

    it("removes consecutive duplicate positions", () => {
      const delegate = new RmbtwsDelegateService(vi.fn())
      delegate.setLocation(coords({ geo_lat: 1, geo_long: 1 }))
      delegate.setLocation(coords({ geo_lat: 1, geo_long: 1 }))
      delegate.setLocation(coords({ geo_lat: 2, geo_long: 2 }))

      const results = delegate.getGeoResults()
      expect(results).toHaveLength(2)
      expect(results[0].geo_lat).toBe(1)
      expect(results[1].geo_lat).toBe(2)
    })

    it("filters interleaved imprecise duplicates", () => {
      const delegate = new RmbtwsDelegateService(vi.fn())
      delegate.setLocation(coords({ geo_lat: 1, geo_long: 1 }))
      delegate.setLocation(coords({ precise: false, geo_lat: 9 }))
      delegate.setLocation(coords({ geo_lat: 1, geo_long: 1 }))

      expect(delegate.getGeoResults()).toHaveLength(1)
    })
  })
})
