import { capitalize, deHtmlize, pad, truncate } from "./string"

describe("truncate", () => {
  it("returns the text unchanged when within the limit", () => {
    expect(truncate("short", 10)).toBe("short")
  })

  it("cuts back to the last whole word and appends an ellipsis", () => {
    expect(truncate("hello world foo", 8)).toBe("hello…")
  })

  it("hard-cuts when there is no space to break on", () => {
    expect(truncate("abcdefgh", 5)).toBe("abcde…")
  })
})

describe("pad", () => {
  it("left-pads with zeros up to the given length", () => {
    expect(pad(5, 3)).toBe("005")
  })

  it("leaves numbers already at or above the length untouched", () => {
    expect(pad(123, 2)).toBe("123")
  })
})

describe("deHtmlize", () => {
  it("strips markup and returns the text content", () => {
    expect(deHtmlize("<b>hi</b> there")).toBe("hi there")
  })

  it("returns plain text as-is", () => {
    expect(deHtmlize("plain")).toBe("plain")
  })
})

describe("capitalize", () => {
  it("upper-cases the first character", () => {
    expect(capitalize("foo")).toBe("Foo")
  })

  it("returns falsy input unchanged", () => {
    expect(capitalize("")).toBe("")
  })
})
