import { EMeasurementStatus } from "../constants/measurement-status.enum"
import { ETestLabels } from "../constants/test-labels.enum"
import { ETestStatuses } from "../constants/test-statuses.enum"
import { IMeasurementPhaseState } from "../interfaces/measurement-phase-state.interface"
import { TestVisualizationState } from "./test-visualization-state.dto"

function phase(overrides: Partial<IMeasurementPhaseState>): IMeasurementPhaseState {
  return {
    phase: EMeasurementStatus.DOWN,
    down: 0,
    up: 0,
    ping: 0,
    counter: 0,
    progress: 0,
  } as unknown as IMeasurementPhaseState
}

describe("TestVisualizationState", () => {
  it("initialises every phase with the right labels", () => {
    const state = new TestVisualizationState()
    expect(state.currentPhaseName).toBe(EMeasurementStatus.NOT_STARTED)
    expect(state.phases[EMeasurementStatus.PING].label).toBe(ETestLabels.PING)
    expect(state.phases[EMeasurementStatus.DOWN].label).toBe(
      ETestLabels.DOWNLOAD
    )
  })

  describe("from", () => {
    it("activates the new phase and finishes the previous one", () => {
      const initial = new TestVisualizationState()
      const next = TestVisualizationState.from(initial, {
        ...phase({}),
        phase: EMeasurementStatus.DOWN,
        down: 50,
        counter: 5,
      } as IMeasurementPhaseState)

      expect(next).not.toBe(initial)
      expect(next.currentPhaseName).toBe(EMeasurementStatus.DOWN)
      expect(next.phases[EMeasurementStatus.DOWN].counter).toBe(50)
      expect(next.phases[EMeasurementStatus.DOWN].container).toBe(
        ETestStatuses.ACTIVE
      )
      expect(next.phases[EMeasurementStatus.NOT_STARTED].container).toBe(
        ETestStatuses.DONE
      )
    })

    it("propagates the latest metrics to every phase", () => {
      const next = TestVisualizationState.from(new TestVisualizationState(), {
        ...phase({}),
        phase: EMeasurementStatus.UP,
        down: 40,
        up: 20,
        ping: 10,
      } as IMeasurementPhaseState)

      expect(next.phases[EMeasurementStatus.PING].down).toBe(40)
      expect(next.phases[EMeasurementStatus.DOWN].up).toBe(20)
    })

    it("marks the speed and ping phases done on SHOWING_RESULTS", () => {
      const next = TestVisualizationState.from(new TestVisualizationState(), {
        ...phase({}),
        phase: EMeasurementStatus.SHOWING_RESULTS,
      } as IMeasurementPhaseState)

      for (const p of [
        EMeasurementStatus.DOWN,
        EMeasurementStatus.UP,
        EMeasurementStatus.PING,
      ]) {
        expect(next.phases[p].container).toBe(ETestStatuses.DONE)
        expect(next.phases[p].progress).toBe(1)
      }
    })
  })
})
