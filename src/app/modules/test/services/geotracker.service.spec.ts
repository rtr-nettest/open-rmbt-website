import { GeoTrackerService } from "./geotracker.service"

describe("GeoTrackerService", () => {
  let service: GeoTrackerService
  let originalDescriptor: PropertyDescriptor | undefined
  let mockGeo: {
    getCurrentPosition: ReturnType<typeof vi.fn>
    watchPosition: ReturnType<typeof vi.fn>
    clearWatch: ReturnType<typeof vi.fn>
  }

  const setGeolocation = (value: unknown) => {
    Object.defineProperty(navigator, "geolocation", {
      value,
      configurable: true,
    })
  }

  beforeEach(() => {
    service = new GeoTrackerService()
    originalDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "geolocation"
    )
    mockGeo = {
      getCurrentPosition: vi.fn((success) =>
        success({
          coords: { latitude: 48.2, longitude: 16.3, accuracy: 5 },
          timestamp: 1700000000000,
        })
      ),
      watchPosition: vi.fn(() => 42),
      clearWatch: vi.fn(),
    }
    setGeolocation(mockGeo)
  })

  afterEach(() => {
    if (originalDescriptor) {
      Object.defineProperty(navigator, "geolocation", originalDescriptor)
    } else {
      delete (navigator as { geolocation?: unknown }).geolocation
    }
  })

  it("reports an error when permission is denied", async () => {
    const onError = vi.fn()
    await service.startGeoTracking(onError, vi.fn(), () => true)
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ message: "Geolocation permission denied" })
    )
    expect(mockGeo.getCurrentPosition).not.toHaveBeenCalled()
  })

  it("reports an error when geolocation is unsupported", async () => {
    setGeolocation(undefined)
    const onError = vi.fn()
    await service.startGeoTracking(onError, vi.fn(), () => false)
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ message: "Geolocation not supported" })
    )
  })

  it("maps a position into coordinate data and starts a watcher", async () => {
    const onData = vi.fn()
    await service.startGeoTracking(vi.fn(), onData, () => false)
    expect(onData).toHaveBeenCalledWith(
      expect.objectContaining({
        geo_lat: 48.2,
        geo_long: 16.3,
        accuracy: 5,
        provider: "Browser",
      })
    )
    expect(mockGeo.watchPosition).toHaveBeenCalled()
  })

  it("clears the active watcher on stop", async () => {
    await service.startGeoTracking(vi.fn(), vi.fn(), () => false)
    service.stopGeoTracking()
    expect(mockGeo.clearWatch).toHaveBeenCalledWith(42)
  })
})
