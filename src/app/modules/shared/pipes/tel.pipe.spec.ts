import { TelPipe } from "./tel.pipe"

describe("TelPipe", () => {
  const pipe = new TelPipe()

  it("builds a tel: URI from the part after the plus and strips non-digits", () => {
    expect(pipe.transform("+43 1 234 5678")).toBe("tel:+4312345678")
  })

  it("keeps only digits from a formatted number", () => {
    expect(pipe.transform("+43 (0) 1/234-56")).toBe("tel:+430123456")
  })
})
