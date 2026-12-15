import { patchToLocaleString } from "./number"

describe("patchToLocaleString", () => {
  let original: typeof Number.prototype.toLocaleString

  beforeEach(() => {
    original = Number.prototype.toLocaleString
  })

  afterEach(() => {
    Number.prototype.toLocaleString = original
  })

  it("maps the 'en' locale to an en-CH dot decimal", () => {
    patchToLocaleString()
    expect((5.5).toLocaleString("en")).toBe("5.5")
  })

  it("maps the 'de' locale to a de-AT comma decimal", () => {
    patchToLocaleString()
    expect((5.5).toLocaleString("de")).toBe("5,5")
  })

  it("falls back to native behaviour when no locale is given", () => {
    const native = original.call(1234.5)
    patchToLocaleString()
    expect((1234.5).toLocaleString()).toBe(native)
  })

  it("accepts a locale array and uses the first entry", () => {
    patchToLocaleString()
    expect((5.5).toLocaleString(["en"])).toBe("5.5")
  })
})
