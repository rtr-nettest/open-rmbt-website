import { I18nStore } from "../../i18n/store/i18n.store"
import { PingFormatterService } from "./ping-formatter.service"

const i18n = { translate: (k: string) => k } as unknown as I18nStore

describe("PingFormatterService", () => {
  it("renders the label with a millis unit", () => {
    const formatter = new PingFormatterService(i18n, ["10", "20"], 0, 100)
    expect(formatter.format(0, 0)).toBe("10 millis")
    expect(formatter.format(0, 1)).toBe("20 millis")
  })

  it("returns an empty string for an out-of-range index", () => {
    const formatter = new PingFormatterService(i18n, ["10"], 0, 100)
    expect(formatter.format(0, 5)).toBe("")
  })
})
