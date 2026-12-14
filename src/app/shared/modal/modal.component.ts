import { Component, Input, Output, EventEmitter, ElementRef, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import A11yDialog from 'a11y-dialog';

@Component({
  selector: 'otp-modal',
  templateUrl: 'modal.component.html',
  styleUrls: ['modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  // a11y-dialog makes the host the dialog (role, aria-modal, aria-hidden); it just needs a name.
  host: { '[attr.aria-label]': 'title' }
})

export class ModalComponent implements OnInit, OnDestroy {

  dialog: A11yDialog;
  private _opened = false;

  @Input() title: string;
  @Input() closeable = true;

  @Input()
  set opened(opened: boolean) {
    this._opened = opened;
    if (this.dialog) {
      this.dialog[opened ? 'show' : 'hide']();
    }
  }

  get opened() {
    return this._opened;
  }

  @Output() closed: EventEmitter<void> = new EventEmitter<void>();

  constructor(private elementRef: ElementRef) {}

  ngOnInit(): void {
    this.dialog = new A11yDialog(this.elementRef.nativeElement);

    // a11y-dialog closes the dialog on ESC by itself, without going through `opened`.
    // Left alone, the consumer's flag stays true, so the next `opened = true` isn't a
    // change and the modal never reopens. The guard keeps the closures we initiate
    // ourselves — where `opened` is already false — from emitting a second time.
    this.dialog.on('hide', this.onHide);
  }

  ngOnDestroy(): void {
    // Not destroy(): it swaps the host element for a clone. Hide (drops the focus/keydown
    // listeners) and remove the document click listener the constructor added.
    this.dialog.off('hide', this.onHide);
    this.dialog.hide();
    document.removeEventListener('click', this.dialog['handleTriggerClicks'], true);
  }

  private onHide = () => {
    if (this._opened) {
      this.close();
    }
  };

  close() {
    this.closed.emit();
  }

}
