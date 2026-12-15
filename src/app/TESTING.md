# Unit testing

The app uses the Angular `@angular/build:unit-test` builder with the **vitest**
runner (jsdom environment). Tests live next to the code they cover as
`*.spec.ts` files.

## Running

```bash
npm test            # single run with coverage (text summary + html + lcov)
npm run test:watch  # watch mode
```

Coverage is measured over `src/app/**/*.ts` (see `coverageInclude` /
`coverageExclude` in `angular.json`). A minimum coverage threshold is enforced
in `angular.json` → `projects.*.architect.test.options.coverageThresholds`;
raise it as coverage grows so it acts as a regression guard.

## What is covered

The suite focuses on **behaviour that can be asserted in isolation**, not on
rendering chart.js / maplibre canvases:

- **Pure utilities** – `shared/util/*` (math, string, time, query-params, …).
- **Pipes** – translate, sprintf, tel, lonlat.
- **DTOs / value objects** – `SimpleHistoryResult`, `MeasurementResult`,
  `TestPhaseState`, `TestVisualizationState`, `MapInfoHash`, `Range`, …
- **Stores** – i18n / test / history / main / options / loop / certified /
  opendata signal stores.
- **Services** – classification, calc, ip, statistics, opendata, live,
  history, history-repository, history-export, message, geotracker,
  popup-content / fences-popup-content, formatters, certified-export.
- **The rmbtws integration** (critical path) – `RmbtwsDelegateService`
  (the callback surface the library drives) and `TestService` (the
  registration config sent to rmbtws, control-server selection, phase →
  progress mapping, failure beacons).
- **Component view-models** – component logic exercised through computed
  signals / inputs / setters without rendering the chart or map
  (`UsageSectionComponent`, `CellInfoComponent`).

## Patterns

- **Pure functions / DTOs**: import and call directly.
- **Signal stores / simple services**: `new TheService()` or
  `TestBed.inject(...)`, then assert signal values after mutations.
- **HTTP services**: `provideHttpClient()` + `provideHttpClientTesting()` and
  assert the outgoing request via `HttpTestingController`.
- **Services with heavy deps**: provide small object mocks via
  `{ provide: Dep, useValue: … }`. Keep the real `NgZone` (a fake one breaks
  Angular's change-detection scheduler).
- **Component view-models**: `TestBed.createComponent(X)` +
  `fixture.componentRef.setInput(...)`, then read the component's computed
  signals. Do **not** call `detectChanges()` for components whose
  `afterRenderEffect` draws to a `<canvas>` – reading the computed state keeps
  the test free of canvas/chart dependencies.

## Extending toward higher coverage

The untested remainder is dominated by render-bound components (maps, charts,
canvas gauges and screen components wired to many services). Meaningful
coverage there is better pursued with component/integration tests that render
and assert DOM, or e2e, rather than shallow "it renders" unit tests.
