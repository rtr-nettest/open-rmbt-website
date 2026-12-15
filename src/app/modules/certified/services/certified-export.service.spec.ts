import { provideHttpClient } from "@angular/common/http"
import { provideHttpClientTesting } from "@angular/common/http/testing"
import { TestBed } from "@angular/core/testing"
import { I18nStore } from "../../i18n/store/i18n.store"
import { MessageService } from "../../shared/services/message.service"
import { MainStore } from "../../shared/store/main.store"
import { CertifiedStoreService } from "../store/certified-store.service"
import { CertifiedExportService } from "./certified-export.service"

const certifiedStore = {
  dataForm: () => ({ firstName: "John" }),
  envForm: () => ({
    locationType: [true],
    testDevice: "Dev",
    testPictures: {},
  }),
}

describe("CertifiedExportService.getCertifiedFormData", () => {
  let service: CertifiedExportService

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CertifiedExportService,
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: I18nStore,
          useValue: { activeLang: "en", translate: (k: string) => k },
        },
        {
          provide: MainStore,
          useValue: {
            api: () => ({ url_statistic_server: "https://s.example" }),
            inProgress$: { next: () => {} },
          },
        },
        { provide: MessageService, useValue: { openSnackbar: () => {} } },
        { provide: CertifiedStoreService, useValue: certifiedStore },
      ],
    })
    service = TestBed.inject(CertifiedExportService)
  })

  it("assembles the certified form data", () => {
    const form = (
      service as unknown as {
        getCertifiedFormData: (loop: string) => FormData
      }
    ).getCertifiedFormData("L1")

    expect(form.get("loop_uuid")).toBe("L1")
    expect(form.get("first")).toBe("y")
    expect(form.get("test_device")).toBe("Dev")
    expect(form.get("first_name")).toBe("John")
    expect(form.has("location_type_0")).toBe(true)
  })

  it("skips the pdf export without a loop uuid", async () => {
    const result = await new Promise((resolve) =>
      service.exportCertifiedPdf(null).subscribe(resolve)
    )
    expect(result).toBeNull()
  })
})
