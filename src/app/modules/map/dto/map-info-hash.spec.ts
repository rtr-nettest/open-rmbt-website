import { IMapInfo } from "../interfaces/map-info.interface"
import { MapInfoHash } from "./map-info-hash"

const mapInfo = {
  map_filters: [
    {
      icon: "MAP_FILTER_TECHNOLOGY",
      options: [
        { default: false, params: { technology: "all" } },
        { default: true, params: { technology: "4G" } },
      ],
    },
    {
      icon: "MAP_FILTER_PERIOD",
      options: [{ params: { period: 30 } }],
    },
    {
      icon: "MAP_FILTER_CARRIER",
      depends_on: {},
      options: [{ default: true, params: { provider: "OpX" } }],
    },
    {
      options: [{ default: true, params: { statistical_method: "median" } }],
    },
  ],
} as unknown as IMapInfo

describe("MapInfoHash", () => {
  it("indexes filters by icon and routes special cases", () => {
    const hash = new MapInfoHash(mapInfo)
    expect(hash.get("MAP_FILTER_TECHNOLOGY")).toBeTruthy()
    // a non-mobile carrier filter is stored under PROVIDER
    expect(hash.get("PROVIDER")).toBeTruthy()
    // an icon-less filter with a statistical_method option becomes STATISTICS
    expect(hash.get("STATISTICS")).toBeTruthy()
  })

  it("returns the explicitly default option's params", () => {
    const hash = new MapInfoHash(mapInfo)
    expect(hash.getDefaultValueOf("MAP_FILTER_TECHNOLOGY")).toEqual({
      technology: "4G",
    })
  })

  it("falls back to the first option when none is default", () => {
    const hash = new MapInfoHash(mapInfo)
    expect(hash.getDefaultValueOf("MAP_FILTER_PERIOD")).toEqual({ period: 30 })
  })

  it("returns undefined for an unknown key", () => {
    const hash = new MapInfoHash(mapInfo)
    expect(hash.getDefaultValueOf("OVERLAY_TYPE")).toBeUndefined()
  })
})
