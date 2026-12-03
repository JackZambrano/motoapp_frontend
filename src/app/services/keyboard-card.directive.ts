import { AfterViewInit, Directive, ElementRef, NgZone, OnDestroy, inject } from '@angular/core';

@Directive({ selector: '[appKeyboardCard]', standalone: true })
export class KeyboardCardDirective implements AfterViewInit, OnDestroy {
  private card = inject(ElementRef<HTMLElement>).nativeElement;
  private zone = inject(NgZone);
  private viewport = window.visualViewport;
  private timer?: ReturnType<typeof setTimeout>;
  private focused?: HTMLElement;

  private update = () => {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const viewport = this.viewport;
      const parentRect = this.card.parentElement?.getBoundingClientRect();
      const keyboardOffset = this.focused && viewport && parentRect
        ? Math.max(0, parentRect.bottom - viewport.height - viewport.offsetTop)
        : 0;
      this.card.style.bottom = keyboardOffset ? `${keyboardOffset}px` : '';
      this.card.style.maxHeight = this.focused && viewport && parentRect
        ? `${Math.max(100, Math.min(parentRect.bottom, viewport.offsetTop + viewport.height) - parentRect.top)}px`
        : '';
      if (!this.focused) return;
      const cardRect = this.card.getBoundingClientRect();
      const fieldRect = this.focused.getBoundingClientRect();
      const visibleBottom = Math.min(cardRect.bottom, viewport ? viewport.offsetTop + viewport.height : window.innerHeight) - 16;
      if (fieldRect.bottom > visibleBottom) this.card.scrollTop += fieldRect.bottom - visibleBottom;
      else if (fieldRect.top < cardRect.top + 12) this.card.scrollTop -= cardRect.top + 12 - fieldRect.top;
    }, 100);
  };

  private focusIn = (event: FocusEvent) => {
    const target = event.composedPath().find((item): item is HTMLElement =>
      item instanceof HTMLElement && ['INPUT', 'TEXTAREA'].includes(item.tagName));
    if (!target) return;
    this.focused = target;
    this.update();
  };

  private focusOut = () => {
    this.focused = undefined;
    this.update();
  };

  ngAfterViewInit() {
    this.zone.runOutsideAngular(() => {
      this.card.addEventListener('focusin', this.focusIn);
      this.card.addEventListener('focusout', this.focusOut);
      this.viewport?.addEventListener('resize', this.update);
      this.viewport?.addEventListener('scroll', this.update);
    });
  }

  ngOnDestroy() {
    if (this.timer) clearTimeout(this.timer);
    this.card.removeEventListener('focusin', this.focusIn);
    this.card.removeEventListener('focusout', this.focusOut);
    this.viewport?.removeEventListener('resize', this.update);
    this.viewport?.removeEventListener('scroll', this.update);
    this.card.style.bottom = '';
    this.card.style.maxHeight = '';
  }
}
