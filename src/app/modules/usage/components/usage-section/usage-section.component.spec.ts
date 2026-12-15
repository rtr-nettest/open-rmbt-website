import { ComponentFixture, TestBed } from "@angular/core/testing"
import { I18nStore } from "../../../i18n/store/i18n.store"
import { UsageSectionComponent } from "./usage-section.component"

const section = {
  sums: [
    { field: "a", sum: 30 },
    { field: "b", sum: 20 },
    { field: "c", sum: 10 },
  ],
  values: [
    { day: 1, values: [{ field: "a", value: 5 }, { field: "b", value: 3 }] },
    {
      day: 2,
      values: [
        { field: "a", value: 10 },
        { field: "b", value: 4 },
        { field: "c", value: 2 },
      ],
    },
  ],
}

describe("UsageSectionComponent (view model)", () => {
  let fixture: ComponentFixture<UsageSectionComponent>
  let component: UsageSectionComponent

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [UsageSectionComponent],
      providers: [
        {
          provide: I18nStore,
          useValue: { activeLang: "en", translate: (k: string) => k },
        },
      ],
    })
    // deliberately no detectChanges(): we exercise the computed view model,
    // not the <canvas> chart that the after-render effect draws.
    fixture = TestBed.createComponent(UsageSectionComponent)
    component = fixture.componentInstance
    fixture.componentRef.setInput("id", "chart1")
    fixture.componentRef.setInput("title", "Tests")
  })

  it("returns null without data", () => {
    expect(component.vm()).toBeNull()
  })

  it("builds descending rows with correct shares", () => {
    fixture.componentRef.setInput("data", section)
    const vm = component.vm()
    expect(vm?.rows).toHaveLength(3)
    expect(vm?.rows[0]).toMatchObject({ field: "a", count: 30, share: 50 })
    expect(vm?.rows[1].share).toBeCloseTo(33.33, 1)
  })

  it("maps each main field to a per-day dataset", () => {
    fixture.componentRef.setInput("data", section)
    const vm = component.vm()
    expect(vm?.datasets).toHaveLength(3)
    expect(vm?.datasets[0].data).toEqual([5, 10])
    expect(vm?.labels).toHaveLength(2)
  })

  it("derives KPI cards from the requested fields", () => {
    fixture.componentRef.setInput("data", section)
    fixture.componentRef.setInput("kpiFields", ["a"])
    expect(component.kpis()).toEqual([{ label: "a", value: "30" }])
  })

  it("includes the share column only when enabled", () => {
    fixture.componentRef.setInput("data", section)
    expect(component.columns()).toHaveLength(3)
    fixture.componentRef.setInput("showShare", false)
    expect(component.columns()).toHaveLength(2)
  })

  it("exposes rows as table data", () => {
    fixture.componentRef.setInput("data", section)
    expect(component.tableData().totalElements).toBe(3)
  })
})
