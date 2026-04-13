import { Directive, ElementRef, OnDestroy, OnInit, inject } from '@angular/core';
import { NgControl } from '@angular/forms';
import { Subscription } from 'rxjs';
import { startWith } from 'rxjs/operators';

/**
 * Toggles Bootstrap `is-invalid` on the host when the bound control is invalid and touched/dirty.
 * Rubric: custom directive.
 */
@Directive({
  selector: '[appMarkInvalid]',
  standalone: true,
})
export class MarkInvalidDirective implements OnInit, OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly ngControl = inject(NgControl, { optional: true });
  private sub?: Subscription;

  ngOnInit(): void {
    const c = this.ngControl?.control;
    if (!c) {
      return;
    }
    this.sub = c.statusChanges.pipe(startWith(c.status)).subscribe(() => {
      const invalid = c.invalid && (c.dirty || c.touched);
      this.el.nativeElement.classList.toggle('is-invalid', invalid);
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
