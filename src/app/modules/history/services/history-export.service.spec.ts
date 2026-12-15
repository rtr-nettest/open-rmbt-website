import { HttpClient, HttpParams } from "@angular/common/http"
import { HistoryExportService } from "./history-export.service"

// Expose the protected param builder for direct testing.
class TestableExport extends HistoryExportService {
  params(format: string, results: unknown[]) {
    return this.getExportParams(format, results as never)
  }
}

function makeService() {
  return new TestableExport(
    { activeLang: "en" } as never,
    {
      api: () => ({
        url_statistic_server: "https://stat.example",
        url_web_statistic_server: "https://web.example",
      }),
      inProgress$: { next: () => {} },
    } as never,
    { openSnackbar: () => {} } as never,
    {} as HttpClient
  )
}

describe("HistoryExportService.getExportParams", () => {
  it("uses open_test_uuid values when available", () => {
    const params = makeService().params("csv", [
      { openTestResponse: { open_test_uuid: "o1" } },
      { openTestResponse: { open_test_uuid: "o2" } },
    ]) as HttpParams
    expect(params.get("open_test_uuid")).toBe("o1,o2")
    expect(params.get("format")).toBe("csv")
    expect(params.get("max_results")).toBe("1000")
  })

  it("falls back to prefixed test_uuid values", () => {
    const params = makeService().params("xlsx", [
      { testUuid: "t1" },
      { testUuid: "t2" },
    ]) as HttpParams
    expect(params.get("test_uuid")).toBe("Tt1,Tt2")
    expect(params.has("open_test_uuid")).toBe(false)
  })
})
