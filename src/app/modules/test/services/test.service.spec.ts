import { TestBed } from "@angular/core/testing"
import { BehaviorSubject } from "rxjs"
import { EMeasurementStatus } from "../constants/measurement-status.enum"
import { UUID } from "../constants/strings"
import { GeoTrackerService } from "./geotracker.service"
import { LoopStoreService } from "../../loop/store/loop-store.service"
import { MainStore } from "../../shared/store/main.store"
import { OptionsStoreService } from "../../options/store/options-store.service"
import { environment } from "../../../../environments/environment"
import { TestService } from "./test.service"

type Private = {
  getConfig: (o?: { referrer?: string }) => Record<string, unknown>
  getControlProxy: () => string
}

describe("TestService", () => {
  let service: TestService
  let loopStore: LoopStoreService
  let optionsStore: OptionsStoreService

  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem(UUID, "client-1")
    TestBed.configureTestingModule({
      providers: [
        TestService,
        {
          provide: GeoTrackerService,
          useValue: { startGeoTracking: vi.fn(), stopGeoTracking: vi.fn() },
        },
        {
          provide: MainStore,
          useValue: {
            gitInfo: { version: "2.11.1" },
            api: () => ({
              control_ipv4_only: "c4.example",
              control_ipv6_only: "c6.example",
            }),
            error$: new BehaviorSubject(null),
          },
        },
      ],
    })
    service = TestBed.inject(TestService)
    loopStore = TestBed.inject(LoopStoreService)
    optionsStore = TestBed.inject(OptionsStoreService)
  })

  describe("getConfig", () => {
    it("includes the client uuid, ping interval and app version", () => {
      const config = (service as unknown as Private).getConfig()
      expect(config["uuid"]).toBe("client-1")
      expect(config["doPingIntervalMilliseconds"]).toBe(1000)
      expect(config["device"]).toBe("Webpage 2.11.1")
    })

    it("passes the referrer through as a registration parameter", () => {
      const config = (service as unknown as Private).getConfig({
        referrer: "https://ref.example",
      })
      expect(
        (config["additionalRegistrationParameters"] as Record<string, unknown>)[
          "referrer"
        ]
      ).toBe("https://ref.example")
    })

    it("adds loop-mode info when loop mode is enabled", () => {
      loopStore.isLoopModeEnabled.set(true)
      loopStore.maxTestsAllowed.set(5)
      const config = (service as unknown as Private).getConfig()
      const params = config["additionalRegistrationParameters"] as Record<
        string,
        { max_tests: number }
      >
      expect(params["loopmode_info"].max_tests).toBe(5)
    })
  })

  describe("getControlProxy", () => {
    it("defaults to the environment base url", () => {
      expect((service as unknown as Private).getControlProxy()).toBe(
        environment.api.baseUrl
      )
    })

    it("switches to the ipv6-only host when ipv6 is selected", () => {
      optionsStore.ipVersion.set("ipv6")
      expect((service as unknown as Private).getControlProxy()).toBe(
        "https://c6.example"
      )
    })

    it("switches to the ipv4-only host when ipv4 is selected", () => {
      optionsStore.ipVersion.set("ipv4")
      expect((service as unknown as Private).getControlProxy()).toBe(
        "https://c4.example"
      )
    })
  })

  describe("getProgressSegment", () => {
    it("maps phases and progress to an overall percentage", () => {
      expect(service.getProgressSegment(EMeasurementStatus.INIT, 1)).toBe(1)
      expect(service.getProgressSegment(EMeasurementStatus.PING, 0)).toBe(15)
      expect(service.getProgressSegment(EMeasurementStatus.DOWN, 1)).toBe(66)
      expect(service.getProgressSegment(EMeasurementStatus.END, 1)).toBe(100)
      expect(service.getProgressSegment(EMeasurementStatus.ERROR, 1)).toBe(0)
    })

    it("caps the upload phase below completion", () => {
      expect(service.getProgressSegment(EMeasurementStatus.UP, 1)).toBe(99)
    })
  })

  describe("failure beacons", () => {
    let sendBeacon: ReturnType<typeof vi.fn>

    beforeEach(() => {
      sendBeacon = vi.fn()
      Object.defineProperty(navigator, "sendBeacon", {
        value: sendBeacon,
        configurable: true,
      })
    })

    it("reports a failed test", () => {
      service.sendFail("t1")
      expect(sendBeacon).toHaveBeenCalledTimes(1)
      const [, payload] = sendBeacon.mock.calls[0]
      expect(JSON.parse(payload)).toMatchObject({
        test_uuid: "t1",
        failed: true,
        uuid: "client-1",
      })
    })

    it("reports an aborted test", () => {
      service.sendAbort("t2")
      const [, payload] = sendBeacon.mock.calls[0]
      expect(JSON.parse(payload)).toMatchObject({ test_uuid: "t2", aborted: true })
    })
  })
})
