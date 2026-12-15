import { MatDialog } from "@angular/material/dialog"
import { MatSnackBar } from "@angular/material/snack-bar"
import { ScrollStrategyOptions } from "@angular/cdk/overlay"
import { TestBed } from "@angular/core/testing"
import { of } from "rxjs"
import { I18nStore } from "../../i18n/store/i18n.store"
import { MessageService } from "./message.service"

let afterClosedValue: unknown
const dialogOpen = vi.fn(() => ({ afterClosed: () => of(afterClosedValue) }))
const snackbarOpen = vi.fn()

function makeService() {
  TestBed.configureTestingModule({
    providers: [
      MessageService,
      { provide: MatSnackBar, useValue: { open: snackbarOpen } },
      { provide: MatDialog, useValue: { open: dialogOpen, closeAll: vi.fn() } },
      { provide: I18nStore, useValue: { translate: (t: string) => t } },
      { provide: ScrollStrategyOptions, useValue: { noop: () => ({}) } },
    ],
  })
  return TestBed.inject(MessageService)
}

describe("MessageService", () => {
  beforeEach(() => {
    dialogOpen.mockClear()
    snackbarOpen.mockClear()
  })

  it("opens a translated snackbar", () => {
    makeService().openSnackbar("hello")
    expect(snackbarOpen).toHaveBeenCalledWith(
      "hello",
      undefined,
      expect.objectContaining({ duration: 3000 })
    )
  })

  it("runs the confirm callback when the dialog is confirmed", () => {
    afterClosedValue = { confirmAction: true }
    const onConfirm = vi.fn()
    makeService().openConfirmDialog("sure?", onConfirm)
    expect(dialogOpen).toHaveBeenCalled()
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it("does not run the callback when the dialog is dismissed", () => {
    afterClosedValue = { confirmAction: false }
    const onConfirm = vi.fn()
    makeService().openConfirmDialog("sure?", onConfirm)
    expect(onConfirm).not.toHaveBeenCalled()
  })
})
