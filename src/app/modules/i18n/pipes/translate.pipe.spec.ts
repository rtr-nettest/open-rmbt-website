import { I18nStore } from "../store/i18n.store"
import { TranslatePipe } from "./translate.pipe"

function pipeWith(translations: Record<string, string>) {
  return new TranslatePipe({ translations } as unknown as I18nStore)
}

describe("TranslatePipe", () => {
  it("returns an empty string for a missing key", () => {
    expect(pipeWith({}).transform(null)).toBe("")
    expect(pipeWith({}).transform(undefined)).toBe("")
  })

  it("looks up a translation by key", () => {
    expect(pipeWith({ hello: "Hallo" }).transform("hello")).toBe("Hallo")
  })

  it("falls back to the key when there is no translation", () => {
    expect(pipeWith({}).transform("unknown")).toBe("unknown")
  })

  it("interpolates named arguments", () => {
    expect(
      pipeWith({ greeting: "Hallo %name" }).transform("greeting", {
        name: "Bob",
      })
    ).toBe("Hallo Bob")
  })
})
