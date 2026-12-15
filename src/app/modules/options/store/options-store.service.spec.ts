import { TestBed } from "@angular/core/testing"
import { OptionsStoreService } from "./options-store.service"

describe("OptionsStoreService", () => {
  beforeEach(() => {
    localStorage.clear()
    TestBed.configureTestingModule({})
  })

  it("starts from default options", () => {
    const store = TestBed.inject(OptionsStoreService)
    expect(store.ipVersion()).toBe("default")
    expect(store.disabledIpVersions()).toEqual([])
    expect(store.preferredServer()).toBe("default")
    expect(store.overrideMapServer()).toBe(false)
  })

  it("disabling the active IP version falls back to default", () => {
    const store = TestBed.inject(OptionsStoreService)
    store.ipVersion.set("ipv4")
    store.disableIpVersion("ipv4")
    expect(store.disabledIpVersions()).toContain("ipv4")
    expect(store.ipVersion()).toBe("default")
  })

  it("keeps the active version when a different one is disabled", () => {
    const store = TestBed.inject(OptionsStoreService)
    store.ipVersion.set("ipv4")
    store.disableIpVersion("ipv6")
    expect(store.ipVersion()).toBe("ipv4")
  })

  it("persists and reads options from localStorage", () => {
    const store = TestBed.inject(OptionsStoreService)
    store.preferredServer.set("srv-1")
    store.mapServerHost.set("maps.example")
    store.setOptions()
    expect(store.getOptions()).toMatchObject({
      preferredServer: "srv-1",
      mapServerHost: "maps.example",
    })
  })
})
