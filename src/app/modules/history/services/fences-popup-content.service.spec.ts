import { TestBed } from "@angular/core/testing"
import { of } from "rxjs"
import { I18nStore } from "../../i18n/store/i18n.store"
import { FencesPopupContentService } from "./fences-popup-content.service"

type WithAtPoint = {
  getAtPoint: (
    m: Record<string, unknown>,
    t: (k: string) => string
  ) => string
}

describe("FencesPopupContentService", () => {
  let service: FencesPopupContentService

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        FencesPopupContentService,
        {
          provide: I18nStore,
          useValue: {
            activeLang: "en",
            translate: (k: string) => k,
            getLocalizedHtml: () => of("ping={{ping}}"),
          },
        },
      ],
    })
    service = TestBed.inject(FencesPopupContentService)
  })

  describe("getAtPoint", () => {
    const t = (k: string) => k

    it("combines duration and radius", () => {
      expect(
        (service as unknown as WithAtPoint).getAtPoint(
          { duration_ms: 3000, radius: 15 },
          t
        )
      ).toBe("3 s / 15 m")
    })

    it("shows only the available part", () => {
      expect(
        (service as unknown as WithAtPoint).getAtPoint({ duration_ms: 3000 }, t)
      ).toBe("3 s")
    })

    it("falls back to Unknown when nothing is known", () => {
      expect(
        (service as unknown as WithAtPoint).getAtPoint({}, t)
      ).toBe("Unknown")
    })
  })

  it("renders a wrapped fences popup with the ping value", async () => {
    const html = await service.getPopupContent([
      {
        avg_ping_ms: 20,
        fence_time: "2024-01-01",
        duration_ms: 3000,
        radius: 15,
        signal: -80,
        technology_id: 1,
      },
    ])
    expect(html).toContain("app-popup-wrapper")
    expect(html).toContain("20 millis")
  })
})
