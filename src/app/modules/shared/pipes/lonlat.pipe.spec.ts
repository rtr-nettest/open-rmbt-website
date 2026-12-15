import { LonlatPipe } from "./lonlat.pipe"

describe("LonlatPipe", () => {
  const pipe = new LonlatPipe()

  it("returns null for a missing value", () => {
    expect(pipe.transform(null)).toBeNull()
  })

  it("formats a [lon, lat] pair with hemisphere letters", () => {
    // value is [lon, lat]; positive lat -> N, positive lon -> E
    const result = pipe.transform([16.37, 48.21])
    expect(result).toContain("N")
    expect(result).toContain("E")
  })

  it("uses southern/western hemisphere letters for negative coordinates", () => {
    const result = pipe.transform([-58.38, -34.6])
    expect(result).toContain("S")
    expect(result).toContain("W")
  })
})
