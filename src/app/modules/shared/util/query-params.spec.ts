import {
  filtersFromSearch,
  queryParamsFromFilters,
  searchFromFilters,
} from "./query-params"

describe("queryParamsFromFilters", () => {
  it("skips null, undefined and empty values", () => {
    expect(
      queryParamsFromFilters({ a: "1", b: null, c: undefined, d: "" })
    ).toEqual([["a", "1"]])
  })

  it("rewrites _from suffixes into range filters", () => {
    expect(queryParamsFromFilters({ speed_from: 10 })).toEqual([
      ["speed[]", ">10"],
    ])
  })

  it("rewrites _to suffixes into range filters", () => {
    expect(queryParamsFromFilters({ speed_to: 100 })).toEqual([
      ["speed[]", "<100"],
    ])
  })

  it("expands arrays into repeated [] keys", () => {
    expect(queryParamsFromFilters({ cat: ["a", "b"] })).toEqual([
      ["cat[]", "a"],
      ["cat[]", "b"],
    ])
  })

  it("applies a conversion for the matching key", () => {
    expect(
      queryParamsFromFilters({ x: 5 }, { x: (v: number) => v * 2 })
    ).toEqual([["x", 10]])
  })
})

describe("searchFromFilters", () => {
  it("builds a URL-encoded query string", () => {
    expect(searchFromFilters({ a: "x y", b: "2" })).toBe("a=x%20y&b=2")
  })
})

describe("filtersFromSearch", () => {
  it("parses plain key/value pairs", () => {
    expect(filtersFromSearch("a=b")).toEqual({ a: "b" })
  })

  it("parses a > range back into a _from filter", () => {
    expect(filtersFromSearch("speed[]=>10")).toEqual({ speed_from: "10" })
  })

  it("parses a < range back into a _to filter", () => {
    expect(filtersFromSearch("speed[]=<100")).toEqual({ speed_to: "100" })
  })

  it("round-trips a mix of filters", () => {
    const filters = { type: "mobile", speed_from: "5", speed_to: "50" }
    const search = searchFromFilters(filters)
    expect(filtersFromSearch(search)).toEqual(filters)
  })
})
