import dayjs from "dayjs"
import { adjustTimePeriod } from "./time"

describe("adjustTimePeriod", () => {
  it("leaves small periods (<= 7) untouched", () => {
    const period: [number, string] = [5, "days"]
    adjustTimePeriod(period, dayjs("2024-03-15"))
    expect(period[0]).toBe(5)
  })

  it("converts a ~1-month period into its exact day count (mid-month)", () => {
    const period: [number, string] = [30, "days"]
    adjustTimePeriod(period, dayjs("2024-03-15"))
    expect(period[0]).toBe(29)
  })

  it("snaps to the end of month when the end date is a month end", () => {
    const period: [number, string] = [30, "days"]
    adjustTimePeriod(period, dayjs("2024-03-31"))
    expect(period[0]).toBe(31)
  })
})
