import { generateIndexesOfLength } from "./array"

describe("generateIndexesOfLength", () => {
  it("creates a zero-based sequence of the requested length", () => {
    expect(generateIndexesOfLength(3)).toEqual([0, 1, 2])
  })

  it("starts from the given index", () => {
    expect(generateIndexesOfLength(3, 5)).toEqual([5, 6, 7])
  })

  it("returns an empty array for length 0", () => {
    expect(generateIndexesOfLength(0)).toEqual([])
  })
})
