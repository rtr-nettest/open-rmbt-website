import { ILocale } from "../interfaces/locale.interface"
import { I18nStore } from "./i18n.store"

const locale = (code: string) => ({ code } as unknown as ILocale)

describe("I18nStore", () => {
  let store: I18nStore

  beforeEach(() => {
    store = new I18nStore()
  })

  it("defaults to empty language codes and translations", () => {
    expect(store.activeLang).toBe("")
    expect(store.defaultLang).toBe("")
    expect(store.availableLangs).toEqual([])
    expect(store.translations).toEqual({})
  })

  it("exposes available locale codes after they are set", () => {
    store.setAvailableLocales([locale("en"), locale("de")])
    expect(store.availableLangs).toEqual(["en", "de"])
    expect(store.availableLocales).toHaveLength(2)
  })

  it("tracks the default locale code", () => {
    store.setDefaultLocale(locale("de"))
    expect(store.defaultLang).toBe("de")
    expect(store.defaultLocale?.code).toBe("de")
  })

  it("translates known keys and falls back to the key otherwise", () => {
    store.setTranslations({ hello: "Hallo" })
    expect(store.translate("hello")).toBe("Hallo")
    expect(store.translate("missing")).toBe("missing")
  })

  it("emits the current translations through the observable", () => {
    store.setTranslations({ a: "b" })
    let emitted: Record<string, string> | undefined
    store.getTranslations().subscribe((t) => (emitted = t))
    expect(emitted).toEqual({ a: "b" })
  })
})
