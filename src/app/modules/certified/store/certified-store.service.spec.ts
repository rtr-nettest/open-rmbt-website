import { TestBed } from "@angular/core/testing"
import { I18nStore } from "../../i18n/store/i18n.store"
import { CertifiedStoreService } from "./certified-store.service"

describe("CertifiedStoreService", () => {
  let store: CertifiedStoreService

  beforeEach(() => {
    sessionStorage.clear()
    // jsdom has no CacheStorage; the persistence effect needs a stub.
    vi.stubGlobal("caches", {
      open: async () => ({
        keys: async () => [],
        delete: () => {},
        put: () => {},
        match: async () => undefined,
      }),
    })
    TestBed.configureTestingModule({
      providers: [{ provide: I18nStore, useValue: { activeLang: "en" } }],
    })
    store = TestBed.inject(CertifiedStoreService)
  })

  afterEach(() => vi.unstubAllGlobals())

  it("builds five ordered breadcrumbs", () => {
    expect(store.breadcrumbs().map((b) => b.label)).toEqual([
      "Info",
      "Data",
      "Environment",
      "Measurement",
      "Result",
    ])
  })

  it("marks the active step and prior steps as visited", () => {
    store.activeBreadcrumbIndex.set(2)
    const crumbs = store.breadcrumbs()
    expect(crumbs[2].active).toBe(true)
    expect(crumbs[1].visited).toBe(true)
    expect(crumbs[4].visited).toBe(false)
  })

  it("adds and removes test pictures on the env form", () => {
    store.envForm.set({ testPictures: {} } as never)
    const file = new File(["x"], "a.png", { type: "image/png" })
    store.addFile("u1", file)
    expect(store.envForm()!.testPictures!["u1"]).toBe(file)
    store.deleteFile("u1")
    expect(store.envForm()!.testPictures!["u1"]).toBeUndefined()
  })

  it("reset clears every form and flag", () => {
    store.dataForm.set({} as never)
    store.isReady.set(true)
    store.reset()
    expect(store.dataForm()).toBeNull()
    expect(store.envForm()).toBeNull()
    expect(store.isReady()).toBe(false)
    expect(store.isDataFormValid()).toBe(false)
  })
})
