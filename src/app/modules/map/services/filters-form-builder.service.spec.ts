import { FormGroup } from "@angular/forms"
import { MapStoreService } from "../store/map-store.service"
import { MapInfoHash } from "../dto/map-info-hash"
import { FiltersFormBuilderService } from "./filters-form-builder.service"

// Concrete subclass so the abstract builder's shared control helpers can be
// exercised in isolation.
class TestBuilder extends FiltersFormBuilderService {
  constructor(protected store: MapStoreService) {
    super()
  }
  build() {
    return new FormGroup({})
  }
}

function builderWith(filters: unknown, defaults: Record<string, unknown>) {
  const store = { filters: () => filters } as unknown as MapStoreService
  const mapInfo = {
    getDefaultValueOf: (key: string) => defaults[key],
  } as unknown as MapInfoHash
  return { builder: new TestBuilder(store), mapInfo }
}

describe("FiltersFormBuilderService", () => {
  it("creates a disabled empty control", () => {
    const { builder } = builderWith(undefined, {})
    const control = builder.disable()
    expect(control.disabled).toBe(true)
    expect(control.value).toBe("")
  })

  it("prefers the stored filter value for the operator control", () => {
    const { builder, mapInfo } = builderWith(
      { filters: { operator: "stored" } },
      { MAP_FILTER_CARRIER: { operator: "default" } }
    )
    expect(builder.getOperatorControl(mapInfo).value).toBe("stored")
  })

  it("falls back to the map default when there is no stored value", () => {
    const { builder, mapInfo } = builderWith(undefined, {
      MAP_FILTER_CARRIER: { operator: "default" },
    })
    expect(builder.getOperatorControl(mapInfo).value).toBe("default")
  })

  it("falls back to null when neither is present", () => {
    const { builder, mapInfo } = builderWith(undefined, {})
    expect(builder.getProviderControl(mapInfo).value).toBeNull()
  })
})
