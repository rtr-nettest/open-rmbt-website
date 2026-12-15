import { TestBed } from "@angular/core/testing"
import { of } from "rxjs"
import { ConnectivityService } from "../../test/services/connectivity.service"
import { TestStore } from "../../test/store/test.store"
import { OptionsStoreService } from "../../options/store/options-store.service"
import { I18nStore } from "../../i18n/store/i18n.store"
import { MainStore } from "../store/main.store"
import { NOT_AVAILABLE } from "../constants/strings"
import { IpResponse } from "../interfaces/ip-response.interface"
import { IpService } from "./ip.service"

const mainStoreMock = {
  api: () => ({
    url_ipv4_check: "https://ipv4.example",
    url_alternative_ipv4_check: ["https://alt4.example"],
    url_ipv6_check: "https://ipv6.example",
    url_alternative_ipv6_check: [],
  }),
  settings: () => ({ settings: [{ uuid: undefined }] }),
}

const i18nMock = {
  translate: (key: string) => (key === "varying" ? "Varying" : key),
}

function makeService() {
  TestBed.configureTestingModule({
    providers: [
      IpService,
      { provide: MainStore, useValue: mainStoreMock },
      { provide: I18nStore, useValue: i18nMock },
      { provide: OptionsStoreService, useValue: { disableIpVersion: vi.fn() } },
      {
        provide: TestStore,
        useValue: {
          isRunning: () => false,
          basicNetworkInfo: () => ({ testUuid: undefined }),
        },
      },
      {
        provide: ConnectivityService,
        useValue: { isOnline: () => true, isOnline$: of(true) },
      },
    ],
  })
  return TestBed.inject(IpService)
}

// resolveIpDisplay is private; exercising it directly is the clearest way to
// pin down the varying-IP display rules the start page relies on.
function resolve(service: IpService, responses: (IpResponse | null)[]) {
  return (
    service as unknown as {
      resolveIpDisplay: (r: (IpResponse | null)[]) => {
        display: string
        isProxy: boolean
      }
    }
  ).resolveIpDisplay(responses)
}

describe("IpService.resolveIpDisplay", () => {
  let service: IpService

  beforeEach(() => {
    service = makeService()
  })

  it("reports NOT_AVAILABLE when nothing responded", () => {
    expect(resolve(service, [])).toEqual({
      display: NOT_AVAILABLE,
      isProxy: false,
    })
    expect(resolve(service, [null, null]).display).toBe(NOT_AVAILABLE)
  })

  it("shows a single IP and the primary's proxy flag when all agree", () => {
    expect(
      resolve(service, [{ v: "4", ip: "1.2.3.4", is_proxy: true }])
    ).toEqual({ display: "1.2.3.4", isProxy: true })
    expect(
      resolve(service, [
        { v: "4", ip: "1.2.3.4", is_proxy: false },
        { v: "4", ip: "1.2.3.4" },
      ]).isProxy
    ).toBe(false)
  })

  it("lists distinct sorted IPs with the 'Varying' label when they differ", () => {
    const result = resolve(service, [
      { v: "4", ip: "5.6.7.8", is_proxy: true },
      { v: "4", ip: "1.2.3.4" },
    ])
    expect(result.display).toBe("Varying: 1.2.3.4 5.6.7.8")
    expect(result.isProxy).toBe(true)
  })

  it("only flags a proxy when the primary server reported one", () => {
    const result = resolve(service, [
      { v: "4", ip: "1.2.3.4" },
      { v: "4", ip: "5.6.7.8", is_proxy: true },
    ])
    expect(result.display).toBe("Varying: 1.2.3.4 5.6.7.8")
    expect(result.isProxy).toBe(false)
  })

  it("ignores the proxy flag when the primary did not respond", () => {
    const result = resolve(service, [
      null,
      { v: "4", ip: "1.2.3.4", is_proxy: true },
    ])
    expect(result).toEqual({ display: "1.2.3.4", isProxy: false })
  })
})

describe("IpService.getIpV4All", () => {
  let service: IpService

  beforeEach(() => {
    service = makeService()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("queries the primary and alternative servers in order", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => ({
        json: async () => ({
          v: "4",
          ip: url.includes("alt") ? "5.6.7.8" : "1.2.3.4",
        }),
      }))
    )

    const responses = await service.getIpV4All()
    expect(responses).toHaveLength(2)
    expect(responses[0]?.ip).toBe("1.2.3.4")
    expect(responses[1]?.ip).toBe("5.6.7.8")
  })

  it("keeps non-responding servers as null in place", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("alt")) {
          throw new Error("timeout")
        }
        return { json: async () => ({ v: "4", ip: "1.2.3.4" }) }
      })
    )

    const responses = await service.getIpV4All()
    expect(responses[0]?.ip).toBe("1.2.3.4")
    expect(responses[1]).toBeNull()
  })
})
