import { provideHttpClient } from "@angular/common/http"
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing"
import { TestBed } from "@angular/core/testing"
import { firstValueFrom } from "rxjs"
import { MainStore } from "../../shared/store/main.store"
import { StatisticsService } from "./statistics.service"

describe("StatisticsService", () => {
  let service: StatisticsService
  let httpMock: HttpTestingController

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        StatisticsService,
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: MainStore,
          useValue: {
            api: () => ({ url_web_statistic_server: "https://stat.example" }),
          },
        },
      ],
    })
    service = TestBed.inject(StatisticsService)
    httpMock = TestBed.inject(HttpTestingController)
  })

  afterEach(() => httpMock.verify())

  it("requests the data collector endpoint", () => {
    service.getBrowserData().subscribe()
    const req = httpMock.expectOne((r) =>
      r.url.endsWith("/RMBTControlServer/requestDataCollector")
    )
    expect(req.request.method).toBe("GET")
    req.flush({})
  })

  it("short-circuits a null statistics body without a request", async () => {
    const result = await firstValueFrom(service.getStatistics(null))
    expect(result).toEqual({})
  })

  it("normalises the statistics body and posts it", () => {
    service
      .getStatistics({
        country: "AT",
        province: -1,
        end_date: "2024-03-15",
      } as never)
      .subscribe()

    const req = httpMock.expectOne("https://stat.example/statistics")
    expect(req.request.method).toBe("POST")
    expect(req.request.body.country).toBeNull()
    expect(req.request.body.province).toBeNull()
    expect(req.request.body.end_date).toMatch(
      /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/
    )
    req.flush({})
  })

  it("keeps a non-AT country and a valid province", () => {
    service
      .getStatistics({ country: "DE", province: 3 } as never)
      .subscribe()
    const req = httpMock.expectOne("https://stat.example/statistics")
    expect(req.request.body.country).toBe("DE")
    expect(req.request.body.province).toBe(3)
    req.flush({})
  })
})
