import {
  ClassificationService,
  THRESHOLD_DOWNLOAD,
  THRESHOLD_PING,
} from "./classification.service"

describe("ClassificationService.classify", () => {
  const svc = ClassificationService.I

  it("rates bigger-is-better values on a 1-4 scale", () => {
    expect(svc.classify(200000, [...THRESHOLD_DOWNLOAD], "biggerBetter")).toBe(4)
    expect(svc.classify(50000, [...THRESHOLD_DOWNLOAD], "biggerBetter")).toBe(3)
    expect(svc.classify(7000, [...THRESHOLD_DOWNLOAD], "biggerBetter")).toBe(2)
    expect(svc.classify(1000, [...THRESHOLD_DOWNLOAD], "biggerBetter")).toBe(1)
  })

  it("rates smaller-is-better values on a 1-4 scale", () => {
    expect(svc.classify(5, [...THRESHOLD_PING], "smallerBetter")).toBe(4)
    expect(svc.classify(20, [...THRESHOLD_PING], "smallerBetter")).toBe(3)
    expect(svc.classify(50, [...THRESHOLD_PING], "smallerBetter")).toBe(2)
    expect(svc.classify(100, [...THRESHOLD_PING], "smallerBetter")).toBe(1)
  })

  it("returns the worst class for undefined values", () => {
    expect(svc.classify(undefined, [...THRESHOLD_DOWNLOAD], "biggerBetter")).toBe(
      1
    )
  })
})

describe("ClassificationService icons", () => {
  const svc = ClassificationService.I

  it("maps phase classes to coloured icons", () => {
    expect(svc.getPhaseIconByClass("down", 1)).toContain("phase-down-red")
    expect(svc.getPhaseIconByClass("up", 4)).toContain("phase-up-deep-green")
    expect(svc.getPhaseIconByClass("ping")).toBe(
      '<i class="app-icon--phase app-icon--phase-ping"></i>'
    )
  })

  it("renders signal icons with and without a metric", () => {
    expect(svc.getSignalIconByClass(3)).toContain("svg-traffic-light-3")
    expect(svc.getSignalIconByClass(3, "lte")).toContain("svg-lte-3")
    expect(svc.getSignalIconByClass(0)).toContain("svg-empty")
    expect(svc.getSignalIconByClass(5)).toContain("svg-empty")
  })

  it("renders qoe icons by category", () => {
    expect(svc.getQoeIconByCategory()).toBe('<i class="app-icon--phase"></i>')
    expect(svc.getQoeIconByCategory("good")).toContain("app-icon--phase-good")
  })
})
