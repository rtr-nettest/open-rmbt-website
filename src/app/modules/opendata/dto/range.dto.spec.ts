import { Range } from "./range.dto"

describe("Range", () => {
  it("stores its bounds and defaults min to 0", () => {
    const range = new Range("0", "100", "ms")
    expect(range.from).toBe("0")
    expect(range.to).toBe("100")
    expect(range.unit).toBe("ms")
    expect(range.min).toBe(0)
  })

  it("accepts an explicit minimum", () => {
    expect(new Range("1", "9", "Mbps", 1).min).toBe(1)
  })
})
