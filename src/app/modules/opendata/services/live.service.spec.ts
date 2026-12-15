import { TestBed } from "@angular/core/testing"
import { of } from "rxjs"
import { OpendataService } from "./opendata.service"
import { LiveService } from "./live.service"

function recent(overrides: Record<string, unknown>) {
  return { time: "2024-01-01T10:00:00Z", ...overrides }
}

describe("LiveService", () => {
  let service: LiveService
  let getRecentMeasurements: ReturnType<typeof vi.fn>

  beforeEach(() => {
    getRecentMeasurements = vi.fn(() =>
      of({
        results: [
          recent({ lat: 1, long: 2, fences_count: 3 }),
          recent({ lat: 3, long: 4, fences_count: null }),
          recent({ lat: null, long: null }),
        ],
      })
    )
    TestBed.configureTestingModule({
      providers: [
        LiveService,
        { provide: OpendataService, useValue: { getRecentMeasurements } },
      ],
    })
    service = TestBed.inject(LiveService)
  })

  afterEach(() => service.watchMeasurements(false))

  it("does not fetch when watching is turned off", () => {
    service.watchMeasurements(false)
    expect(getRecentMeasurements).not.toHaveBeenCalled()
    expect(service.tableData()).toBeNull()
  })

  it("fills the table and keeps only geo-located rows on the map", async () => {
    service.watchMeasurements(true)
    await vi.waitFor(() => expect(service.tableData()).not.toBeNull())

    expect(service.tableData()?.content).toHaveLength(3)
    // only the two rows with lat & long are kept for the map
    expect(service.recentMeasurements()).toHaveLength(2)
  })

  it("flags coverage fences when requested", async () => {
    service.watchMeasurements(true, true)
    await vi.waitFor(() => expect(service.recentMeasurements().length).toBe(2))

    const flagged = service.recentMeasurements() as Array<{
      isFences?: boolean
    }>
    expect(flagged[0].isFences).toBe(true)
  })
})
