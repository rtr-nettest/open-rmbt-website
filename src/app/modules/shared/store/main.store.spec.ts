import { TestBed } from "@angular/core/testing"
import { OptionsStoreService } from "../../options/store/options-store.service"
import { MainStore } from "./main.store"

let overrideMap = false
let mapHost = ""

const optionsMock = {
  overrideMapServer: () => overrideMap,
  mapServerHost: () => mapHost,
}

function settingsWith(urls: Record<string, unknown>) {
  return { settings: [{ urls }], error: [] } as never
}

describe("MainStore.api", () => {
  let store: MainStore

  beforeEach(() => {
    overrideMap = false
    mapHost = ""
    TestBed.configureTestingModule({
      providers: [
        MainStore,
        { provide: OptionsStoreService, useValue: optionsMock },
      ],
    })
    store = TestBed.inject(MainStore)
  })

  it("exposes undefined endpoints before settings arrive", () => {
    expect(store.api().url_ipv4_check).toBeUndefined()
    expect(store.api().cloud).toBeUndefined()
  })

  it("passes through endpoints including the alternative IP-check arrays", () => {
    store.settings.set(
      settingsWith({
        url_ipv4_check: "https://ipv4",
        url_ipv6_check: "https://ipv6",
        url_alternative_ipv4_check: ["https://alt4"],
        url_alternative_ipv6_check: ["https://alt6"],
        url_map_server: "https://c01.netztest.at/RMBTMapServer",
      })
    )

    const api = store.api()
    expect(api.url_ipv4_check).toBe("https://ipv4")
    expect(api.url_alternative_ipv4_check).toEqual(["https://alt4"])
    expect(api.url_alternative_ipv6_check).toEqual(["https://alt6"])
    expect(api.url_map_server).toBe("https://c01.netztest.at/RMBTMapServer")
    expect(api.cloud).toBe("https://c01.netztest.at")
  })

  it("rewrites the map-server host when the override is enabled", () => {
    overrideMap = true
    mapHost = "myhost"
    store.settings.set(
      settingsWith({
        url_map_server: "https://c01.netztest.at/RMBTMapServer",
      })
    )

    const api = store.api()
    expect(api.url_map_server).toBe("https://myhost/RMBTMapServer")
    expect(api.cloud).toBe("https://myhost")
  })

  it("ignores the override when no host is configured", () => {
    overrideMap = true
    mapHost = "   "
    store.settings.set(
      settingsWith({
        url_map_server: "https://c01.netztest.at/RMBTMapServer",
      })
    )

    expect(store.api().url_map_server).toBe(
      "https://c01.netztest.at/RMBTMapServer"
    )
  })
})
