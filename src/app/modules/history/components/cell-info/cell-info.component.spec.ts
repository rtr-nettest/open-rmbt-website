import { I18nStore } from "../../../i18n/store/i18n.store"
import { ISimpleHistorySignal } from "../../interfaces/simple-history-result.interface"
import { CellInfoComponent } from "./cell-info.component"

const i18n = {
  activeLang: "en",
  translate: (k: string) => k,
} as unknown as I18nStore

function nullSignal(overrides: Partial<ISimpleHistorySignal>): ISimpleHistorySignal {
  return {
    signal_strength: null,
    lte_rsrp: null,
    timing_advance: null,
    lte_rsrq: null,
    lte_snr: null,
    nr_rsrp: null,
    nr_rsrq: null,
    nr_snr: null,
    network_type: "LTE",
    ...overrides,
  } as unknown as ISimpleHistorySignal
}

describe("CellInfoComponent", () => {
  let component: CellInfoComponent

  beforeEach(() => {
    component = new CellInfoComponent(i18n)
  })

  it("renders a plain dBm signal row", () => {
    component.parameters = nullSignal({ signal_strength: -80 })
    expect(component.rows).toHaveLength(1)
    expect(component.rows[0]).toBe("-80 dBm")
  })

  it("renders RSRQ with its abbreviation and unit", () => {
    component.parameters = nullSignal({ lte_rsrq: -10 })
    expect(component.rows[0]).toContain("RSRQ")
    expect(component.rows[0]).toContain("-10 dB")
  })

  it("builds a 5G cell-info row with a deep link", () => {
    component.parameters = {
      cellInfoHeader: true,
      cell_info_5G: {
        nci: 123,
        pci: 45,
        tac: 67,
        nrarfcn: 100,
        band: "n78",
      },
    } as unknown as ISimpleHistorySignal

    expect(component.rows[0].startsWith("5G:")).toBe(true)
    expect(component.rows[0]).toContain("NCI")
    expect(component.rows[0]).toContain("cell_location_id=123")
  })
})
