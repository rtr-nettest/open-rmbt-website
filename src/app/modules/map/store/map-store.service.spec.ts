import { IMapInfo } from "../interfaces/map-info.interface"
import { MapStoreService } from "./map-store.service"

const mapInfo = {
  map_filters: [
    {
      icon: "MAP_FILTER_TECHNOLOGY",
      options: [{ default: true, params: { technology: "4G" } }],
    },
    {
      icon: "MAP_FILTER_PERIOD",
      options: [{ default: true, params: { period: 30 } }],
    },
  ],
} as unknown as IMapInfo

describe("MapStoreService", () => {
  it("starts with empty filters and basemap", () => {
    const store = new MapStoreService()
    expect(store.filters()).toBeNull()
    expect(store.basemap()).toBeNull()
  })

  it("initialises filters from the map info defaults", () => {
    const store = new MapStoreService()
    store.initFilters(mapInfo)

    const filters = store.filters()!
    expect(filters.networkMeasurementType).toBe("mobile/download")
    expect(filters.tiles).toBeTruthy()
    expect(filters.filters?.technology).toBe("4G")
    expect(filters.filters?.period).toBe(30)
  })
})
