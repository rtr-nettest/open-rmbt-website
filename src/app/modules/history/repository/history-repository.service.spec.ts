import { provideHttpClient } from "@angular/common/http"
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing"
import { TestBed } from "@angular/core/testing"
import { I18nStore } from "../../i18n/store/i18n.store"
import { MainStore } from "../../shared/store/main.store"
import { UUID } from "../../test/constants/strings"
import { HistoryRepositoryService } from "./history-repository.service"

describe("HistoryRepositoryService", () => {
  let service: HistoryRepositoryService
  let httpMock: HttpTestingController

  beforeEach(() => {
    localStorage.clear()
    TestBed.configureTestingModule({
      providers: [
        HistoryRepositoryService,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: I18nStore, useValue: { activeLang: "en" } },
        {
          provide: MainStore,
          useValue: {
            api: () => ({
              url_statistic_server: "https://stat.example",
              url_web_statistic_server: "https://web.example",
            }),
          },
        },
      ],
    })
    service = TestBed.inject(HistoryRepositoryService)
    httpMock = TestBed.inject(HttpTestingController)
  })

  afterEach(() => httpMock.verify())

  it("returns null for an open result without a uuid", async () => {
    expect(await service.getOpenResult({ openTestUuid: "" } as never)).toBeNull()
  })

  it("fetches an open result by uuid", async () => {
    const p = service.getOpenResult({ openTestUuid: "o1" } as never)
    const req = httpMock.expectOne("https://stat.example/opentests/o1")
    expect(req.request.method).toBe("GET")
    req.flush({ ok: true })
    expect(await p).toEqual({ ok: true })
  })

  it("unwraps the first testresult entry", async () => {
    const p = service.getResult({ testUuid: "t1" } as never)
    const req = httpMock.expectOne((r) => r.url.endsWith("/testresult"))
    expect(req.request.method).toBe("POST")
    req.flush({ testresult: [{ speed: 1 }] })
    expect(await p).toEqual({ speed: 1 })
  })

  it("returns an empty history when no client uuid is stored", async () => {
    expect(await service.getHistory()).toEqual([])
  })

  it("maps history entries into SimpleHistoryResult DTOs", async () => {
    localStorage.setItem(UUID, "client-uuid")
    const p = service.getHistory({ paginator: { offset: 0, limit: 10 } })
    const req = httpMock.expectOne((r) => r.url.endsWith("/history"))
    expect(req.request.body.uuid).toBe("client-uuid")
    req.flush({ history: [{ speed_download: "50000" }], error: [] })
    const result = await p
    expect(result).toHaveLength(1)
    expect(result[0]?.download?.value).toBe(50000)
  })

  it("throws when the history response carries an error", async () => {
    localStorage.setItem(UUID, "client-uuid")
    const p = service.getHistory()
    const req = httpMock.expectOne((r) => r.url.endsWith("/history"))
    req.flush({ history: [], error: ["bad"] })
    await expect(p).rejects.toThrow("bad")
  })

  it("builds the coverage request from coordinates", () => {
    service.getCoverages(16.3, 48.2).subscribe()
    const req = httpMock.expectOne(
      "https://web.example/coverage?long=16.3&lat=48.2"
    )
    expect(req.request.method).toBe("GET")
    req.flush({})
  })

  it("includes a sync code when syncing history", () => {
    localStorage.setItem(UUID, "client-uuid")
    service.syncHistory("CODE123").subscribe()
    const req = httpMock.expectOne((r) => r.url.endsWith("/sync"))
    expect(req.request.body.sync_code).toBe("CODE123")
    req.flush({})
  })
})
