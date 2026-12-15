import { provideHttpClient } from "@angular/common/http"
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing"
import { TestBed } from "@angular/core/testing"
import { Router } from "@angular/router"
import { I18nStore } from "../../i18n/store/i18n.store"
import { MainStore } from "../../shared/store/main.store"
import { OpendataStoreService } from "../store/opendata-store.service"
import { OpendataService } from "./opendata.service"

describe("OpendataService", () => {
  let service: OpendataService
  let httpMock: HttpTestingController

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        OpendataService,
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: MainStore,
          useValue: {
            api: () => ({
              url_web_statistic_server: "https://stat.example",
              url_web_recent_server: "https://recent.example",
            }),
          },
        },
        { provide: I18nStore, useValue: { activeLang: "en" } },
        { provide: OpendataStoreService, useValue: {} },
        { provide: Router, useValue: { navigateByUrl: () => {} } },
      ],
    })
    service = TestBed.inject(OpendataService)
    httpMock = TestBed.inject(HttpTestingController)
  })

  afterEach(() => httpMock.verify())

  it("requests recent statistics", () => {
    service.getRecentStats().subscribe()
    const req = httpMock.expectOne(
      "https://stat.example/opentests/statistics"
    )
    expect(req.request.method).toBe("GET")
    req.flush({})
  })

  it("requests recent measurements and toggles the fences flag", () => {
    service.getRecentMeasurements().subscribe()
    const plain = httpMock.expectOne((r) =>
      r.url.startsWith("https://recent.example?_=")
    )
    expect(plain.request.url).not.toContain("include_fences")
    plain.flush({})

    service.getRecentMeasurements(true).subscribe()
    const withFences = httpMock.expectOne((r) =>
      r.url.includes("include_fences=true")
    )
    withFences.flush({})
  })

  it("builds the histogram url with and without filters", () => {
    service.getHistogram({ phase: "download" as never }).subscribe()
    httpMock
      .expectOne("https://stat.example/opentests/histogram?measurement=download")
      .flush({})

    service
      .getHistogram({
        phase: "download" as never,
        filters: { cat_technology: "4G" } as never,
      })
      .subscribe()
    const req = httpMock.expectOne((r) =>
      r.url.startsWith(
        "https://stat.example/opentests/histogram?measurement=download&"
      )
    )
    expect(req.request.url).toContain("cat_technology")
    req.flush({})
  })

  it("requests intraday data", () => {
    service.getIntraday().subscribe()
    httpMock
      .expectOne("https://stat.example/opentests/intraday")
      .flush([])
  })

  it("converts kbit range filters to the wire format when searching", () => {
    service.search({ download_kbit_from: 50 } as never).subscribe()
    const req = httpMock.expectOne((r) =>
      r.url.includes("download_kbit%5B%5D=%3E50000")
    )
    expect(req.request.method).toBe("GET")
    req.flush({})
  })
})
