// Writers that touch the DOM only when the value changed (render(p) is pure; these just skip redundant writes).
export class AttrSlot {
  private v = '';
  constructor(private el: Element, private name: string) {}
  set(v: string) {
    if (v !== this.v) { this.v = v; this.el.setAttribute(this.name, v); }
  }
}
export class Cls {
  private v: boolean | null = null;
  constructor(private el: Element, private name: string) {}
  set(on: boolean) {
    if (on !== this.v) { this.v = on; this.el.classList.toggle(this.name, on); }
  }
}
export class Slot {
  private v = '';
  constructor(private el: HTMLElement, private prop: 'transform' | 'opacity' | 'clipPath' | 'visibility' | 'strokeDashoffset') {}
  set(v: string) {
    if (v !== this.v) { this.v = v; this.el.style[this.prop] = v; }
  }
}
