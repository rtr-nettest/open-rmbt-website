import { I18nStore } from "../../i18n/store/i18n.store"
import { SpeedFormatterService } from "./speed-formatter.service"

const i18n = {
  translate: (k: string) => k,
  activeLang: "en",
} as unknown as I18nStore

describe("SpeedFormatterService", () => {
  it("formats large kbit values as whole Mbps", () => {
    const formatter = new SpeedFormatterService(i18n, ["50000"], 0, 200000)
    expect(formatter.format(0, 0)).toBe("50 Mbps")
  })

  it("keeps two decimals for sub-Mbps values", () => {
    const formatter = new SpeedFormatterService(i18n, ["500"], 0, 200000)
    expect(formatter.format(0, 0)).toBe("0.50 Mbps")
  })

  it("uses kbps when the range is narrow", () => {
    const formatter = new SpeedFormatterService(i18n, ["100"], 0, 6000)
    expect(formatter.format(0, 0)).toBe("100.0 kbps")
  })

  it("returns an empty string for a missing label", () => {
    const formatter = new SpeedFormatterService(i18n, ["100"], 0, 6000)
    expect(formatter.format(0, 9)).toBe("")
  })
})
