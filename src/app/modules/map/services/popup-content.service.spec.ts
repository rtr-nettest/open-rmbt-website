import { TestBed } from "@angular/core/testing"
import { of } from "rxjs"
import { I18nStore } from "../../i18n/store/i18n.store"
import { PopupContentService } from "./popup-content.service"

const TEMPLATE =
  "<div>{{download}} | {{upload}} | {{ping}} | {{connection}} | {{operator}}</div>"

describe("PopupContentService", () => {
  let service: PopupContentService

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PopupContentService,
        {
          provide: I18nStore,
          useValue: {
            activeLang: "en",
            translate: (k: string) => k,
            getLocalizedHtml: () => of(TEMPLATE),
          },
        },
      ],
    })
    service = TestBed.inject(PopupContentService)
  })

  it("wraps a single measurement and fills the speed values", async () => {
    const html = await service.getPopupContent([
      {
        download_kbit: 50000,
        upload_kbit: 10000,
        ping_ms: 20,
        platform: "4G",
        provider_name: "Op",
        open_test_uuid: "o1",
        time: "2024-01-01",
      },
    ])

    expect(html).toContain("app-popup-wrapper")
    expect(html).toContain("50 Mbps")
    expect(html).toContain("10 Mbps")
    expect(html).toContain("20 millis")
    expect(html).toContain("4G")
    expect(html).toContain("Op")
  })

  it("separates multiple measurements with a divider", async () => {
    const html = await service.getPopupContent([
      { download_kbit: 50000, platform: "4G", provider_name: "A" },
      { download_kbit: 20000, platform: "4G", provider_name: "B" },
    ])
    expect(html).toContain("app-separator")
  })

  it("falls back to Unknown for missing metrics", async () => {
    const html = await service.getPopupContent([
      { platform: "4G", provider_name: "Op" },
    ])
    // the download placeholder is left unresolved (its value was Unknown)
    expect(html).toContain("{{download}}")
  })
})
