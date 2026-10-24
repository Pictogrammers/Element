import { describe, expect, test, afterEach } from 'vitest';

import { Component, Prop, normalizeInt, normalizeBoolean } from "./element";

describe("inline attributes", () => {

  afterEach(() => {
    document.body.innerHTML = '';
  });

  let seen: any = null;

  @Component({
    selector: 'attr-comp',
    template: '<span></span>'
  })
  class AttrComp extends HTMLElement {
    @Prop() label: string = 'default';
    @Prop(normalizeInt) value: number = 0;
    @Prop(normalizeInt) maxValue: number = 1;
    @Prop(normalizeBoolean) active: boolean = false;

    connectedCallback() {
      seen = {
        label: this.label,
        value: this.value,
        maxValue: this.maxValue,
        active: this.active
      };
    }
  }

  test('inline attributes are bound in connectedCallback (parsed)', () => {
    seen = null;
    document.body.innerHTML = '<attr-comp label="hi" value="4" max-value="9" active></attr-comp>';
    expect(seen).toEqual({ label: 'hi', value: 4, maxValue: 9, active: true });
  });

  test('inline attributes are bound in connectedCallback (setAttribute)', () => {
    seen = null;
    const c = document.createElement('attr-comp');
    c.setAttribute('value', '4');
    c.setAttribute('max-value', '9');
    document.body.appendChild(c);
    expect(seen.value).toBe(4);
    expect(seen.maxValue).toBe(9);
  });

  test('defaults are kept without attributes', () => {
    seen = null;
    document.body.innerHTML = '<attr-comp></attr-comp>';
    expect(seen).toEqual({ label: 'default', value: 0, maxValue: 1, active: false });
  });
});
