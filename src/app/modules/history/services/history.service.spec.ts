import { TestBed } from "@angular/core/testing"
import { BehaviorSubject, firstValueFrom, of } from "rxjs"
import { I18nStore } from "../../i18n/store/i18n.store"
import { MainStore } from "../../shared/store/main.store"
import { HistoryRepositoryService } from "../repository/history-repository.service"
import { HistoryStore } from "../store/history.store"
import { HistoryService } from "./history.service"

const repoMock = {
  getHistory: vi.fn(),
  syncHistory: vi.fn(),
}

function hist(overrides: Record<string, unknown>) {
  return overrides as never
}

describe("HistoryService", () => {
  let service: HistoryService
  let store: HistoryStore

  beforeEach(() => {
    repoMock.getHistory.mockReset()
    repoMock.syncHistory.mockReset()
    TestBed.configureTestingModule({
      providers: [
        HistoryService,
        { provide: HistoryRepositoryService, useValue: repoMock },
        {
          provide: I18nStore,
          useValue: { translate: (k: string) => k, getTranslations: () => of({}) },
        },
        { provide: MainStore, useValue: { error$: new BehaviorSubject(null) } },
      ],
    })
    service = TestBed.inject(HistoryService)
    store = TestBed.inject(HistoryStore)
  })

  it("returns an empty list without a paginator limit", async () => {
    expect(await firstValueFrom(service.getFullMeasurementHistory({}))).toEqual(
      []
    )
  })

  it("merges fetched history into the store", async () => {
    repoMock.getHistory.mockResolvedValue([hist({ testUuid: "t1" })])
    const result = await firstValueFrom(
      service.getFullMeasurementHistory({ paginator: { offset: 0, limit: 10 } })
    )
    expect(result).toHaveLength(1)
    expect(store.history$.value).toHaveLength(1)
  })

  it("resets the history store", () => {
    store.history$.next([hist({ testUuid: "t1" })])
    service.resetMeasurementHistory()
    expect(store.history$.value).toEqual([])
    expect(store.paginator().offset).toBe(0)
  })

  it("sorts after resetting and runs the callback", () => {
    const cb = vi.fn()
    service.sortMeasurementHistory(
      { active: "download", direction: "asc" },
      cb
    )
    expect(cb).toHaveBeenCalledTimes(1)
    expect(store.sort()).toEqual({ active: "download", direction: "asc" })
  })

  it("keeps only the matching loop in getLoopHistory", async () => {
    repoMock.getHistory.mockResolvedValue([
      hist({ loopUuid: "L1", testUuid: "t1" }),
      hist({ loopUuid: "L2", testUuid: "t2" }),
    ])
    const result = await firstValueFrom(service.getLoopHistory("L1"))
    expect(result.content).toHaveLength(1)
    expect(result.totalElements).toBe(1)
  })

  describe("syncHistory", () => {
    it("returns the sync code on success", async () => {
      repoMock.syncHistory.mockReturnValue(
        of({ error: [], sync: [{ sync_code: "ABC", msg_text: "" }] })
      )
      expect(await firstValueFrom(service.syncHistory())).toBe("ABC")
    })

    it("prefers a message text when present", async () => {
      repoMock.syncHistory.mockReturnValue(
        of({ error: [], sync: [{ msg_text: "Already linked" }] })
      )
      expect(await firstValueFrom(service.syncHistory("CODE"))).toBe(
        "Already linked"
      )
    })

    it("throws on a sync error", async () => {
      repoMock.syncHistory.mockReturnValue(of({ error: ["bad code"], sync: [] }))
      await expect(firstValueFrom(service.syncHistory("CODE"))).rejects.toThrow(
        "bad code"
      )
    })
  })

  it("groups loop results with a header row", () => {
    const grouped = (
      service as unknown as {
        groupResults: (
          h: unknown[],
          open: string[]
        ) => Array<Record<string, unknown>>
      }
    ).groupResults(
      [
        { loopUuid: "L1", testUuid: "t1", measurementDate: "2024-01-01" },
        { loopUuid: "L1", testUuid: "t2", measurementDate: "2024-01-02" },
      ],
      ["L1"]
    )
    // header + two rows
    expect(grouped).toHaveLength(3)
    expect(grouped[0]["groupHeader"]).toBe("2024-01-01")
    expect(grouped[1]["hidden"]).toBe(false)
  })
})
