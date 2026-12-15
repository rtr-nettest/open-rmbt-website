import { setGoBackLocation } from "./nav"

describe("setGoBackLocation", () => {
  it("replaces the current history entry with the given url", () => {
    const spy = vi
      .spyOn(globalThis.history, "replaceState")
      .mockImplementation(() => {})
    setGoBackLocation("/en/history")
    expect(spy).toHaveBeenCalledWith(null, "", "/en/history")
    spy.mockRestore()
  })
})
