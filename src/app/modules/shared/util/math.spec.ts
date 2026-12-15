import {
  formatBytes,
  formatNumber,
  median,
  roundMs,
  roundToSignificantDigits,
  speedLog,
} from "./math"

describe("math util", () => {
  describe("roundMs", () => {
    it("keeps two decimals for values below 10", () => {
      expect(roundMs(5.678)).toBe(5.68)
    })

    it("keeps one decimal for values below 100", () => {
      expect(roundMs(55.55)).toBe(55.6)
    })

    it("rounds to an integer for values of 100 or more", () => {
      expect(roundMs(123.4)).toBe(123)
    })
  })

  describe("roundToSignificantDigits", () => {
    it("keeps three decimals below 0.1", () => {
      expect(roundToSignificantDigits(0.0456)).toBe(0.046)
    })

    it("keeps two decimals below 1", () => {
      expect(roundToSignificantDigits(0.555)).toBe(0.56)
    })

    it("keeps one decimal below 10", () => {
      expect(roundToSignificantDigits(5.55)).toBe(5.6)
    })

    it("rounds to an integer at 10 or above", () => {
      expect(roundToSignificantDigits(55.5)).toBe(56)
    })
  })

  describe("speedLog", () => {
    it("returns -1 for missing input", () => {
      expect(speedLog(undefined)).toBe(-1)
      expect(speedLog(null as unknown as number)).toBe(-1)
    })

    it("maps 1 Mbps to 0.2", () => {
      expect(speedLog(1)).toBeCloseTo(0.2, 10)
    })

    it("clamps very high speeds to 1", () => {
      expect(speedLog(1_000_000)).toBe(1)
    })

    it("clamps very low speeds to 0", () => {
      expect(speedLog(0.00001)).toBe(0)
    })
  })

  describe("median", () => {
    it("returns 0 for an empty array", () => {
      expect(median([])).toBe(0)
    })

    it("returns the middle element for an odd-length array", () => {
      expect(median([3, 1, 2])).toBe(2)
    })

    it("averages the two middle elements for an even-length array", () => {
      expect(median([1, 2, 3, 4])).toBe(2.5)
    })

    it("does not mutate the input array", () => {
      const input = [3, 1, 2]
      median(input)
      expect(input).toEqual([3, 1, 2])
    })
  })

  describe("formatNumber", () => {
    it("uses a dot decimal separator for en", () => {
      expect(formatNumber(5.5, 1, "en")).toBe("5.5")
    })

    it("uses a comma decimal separator for de", () => {
      expect(formatNumber(5.5, 1, "de")).toBe("5,5")
    })

    it("pads to the requested number of fraction digits", () => {
      expect(formatNumber(5, 2, "en")).toBe("5.00")
    })
  })

  describe("formatBytes", () => {
    const t = { bytes: "B", KB: "KB", MB: "MB" }

    it("returns an empty string for null", () => {
      expect(formatBytes(null, t, "en")).toBe("")
    })

    it("formats sub-kilobyte values in bytes", () => {
      expect(formatBytes(500, t, "en")).toBe("500&nbsp;B")
    })

    it("scales into kilobytes", () => {
      expect(formatBytes(1500, t, "en")).toBe("1.5&nbsp;KB")
    })

    it("scales into megabytes", () => {
      expect(formatBytes(2_000_000, t, "en")).toBe("2&nbsp;MB")
    })
  })
})
