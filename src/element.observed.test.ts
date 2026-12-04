import { describe, expect, test, afterEach } from 'vitest';

import { Component, Prop, normalizeInt, normalizeBoolean, selectComponent, getProps } from "./element";

describe("observed attributes", () => {

  afterEach(() => {
    document.body.innerHTML = '';
  });

  let renders: string[] = [];

  @Component({
    selector: 'observed-comp',
    template: '<span></span>'
  })
  class ObservedComp extends HTMLElement {
    @Prop() label: string = 'default';
    @Prop(normalizeInt) maxValue: number = 1;
    @Prop(normalizeBoolean) active: boolean = false;
    @Prop() items: any[] = [];

    render(changes: any) {
      renders.push(...Object.keys(changes));
    }
  }

  @Component({
    selector: 'observed-child',
    template: '<b></b>'
  })
  class ObservedChild extends ObservedComp {
    @Prop() extra: string = '';
  }

  test('observedAttributes are known before the first instance', () => {
    expect((customElements.get('observed-comp') as any).observedAttributes)
      .toEqual(['label', 'max-value', 'active', 'items']);
  });

  test('extended components observe parent and own attributes', () => {
    expect((customElements.get('observed-child') as any).observedAttributes)
      .toEqual(['label', 'max-value', 'active', 'items', 'extra']);
    // parent list is not mutated by the child
    expect((customElements.get('observed-comp') as any).observedAttributes)
      .toEqual(['label', 'max-value', 'active', 'items']);
  });

  test('getProps works before any instance exists', () => {
    expect(getProps('observed-child')).toEqual(['label', 'maxValue', 'active', 'items', 'extra']);
  });

  test('setAttribute after connect updates the prop and renders', () => {
    const c = document.createElement('observed-comp') as ObservedComp;
    document.body.appendChild(c);
    renders = [];
    c.setAttribute('label', 'hello');
    c.setAttribute('max-value', '9');
    expect(c.label).toBe('hello');
    expect(c.maxValue).toBe(9);
    expect(renders).toEqual(['label', 'maxValue']);
  });

  test('boolean attributes toggle with presence and "true" / "false"', () => {
    const c = document.createElement('observed-comp') as ObservedComp;
    document.body.appendChild(c);
    c.setAttribute('active', '');
    expect(c.active).toBe(true);
    c.setAttribute('active', 'false');
    expect(c.active).toBe(false);
    c.setAttribute('active', 'true');
    expect(c.active).toBe(true);
    c.removeAttribute('active');
    expect(c.active).toBe(false);
  });

  test('parsed attributes do not re-render or throw on upgrade', () => {
    renders = [];
    document.body.innerHTML = '<observed-comp label="hi" max-value="4" active="false"></observed-comp>';
    const c = document.querySelector('observed-comp') as ObservedComp;
    expect(c.label).toBe('hi');
    expect(c.maxValue).toBe(4);
    expect(c.active).toBe(false);
  });

  @Component({
    selector: 'observed-plain',
    template: '<span></span>'
  })
  class ObservedPlain extends HTMLElement {
    @Prop() readOnly: boolean = false;
    @Prop() width: number = 400;
    @Prop() label: string = '';
  }

  test('attributes are converted to the prop type without a normalizer', () => {
    const c = document.createElement('observed-plain') as ObservedPlain;
    document.body.appendChild(c);
    c.setAttribute('read-only', '');
    expect(c.readOnly).toBe(true);
    c.setAttribute('read-only', 'false');
    expect(c.readOnly).toBe(false);
    c.setAttribute('width', '12');
    expect(c.width).toBe(12);
    c.removeAttribute('width');
    expect(c.width).toBe(12);
    c.setAttribute('label', 'x');
    expect(c.label).toBe('x');
  });

  test('parsed attributes without a normalizer do not throw on upgrade', () => {
    document.body.innerHTML = '<observed-plain read-only width="5"></observed-plain>';
    const c = document.querySelector('observed-plain') as ObservedPlain;
    expect(c.readOnly).toBe(true);
    expect(c.width).toBe(5);
  });

  test('array props ignore attribute changes', () => {
    const c = document.createElement('observed-comp') as ObservedComp;
    document.body.appendChild(c);
    expect(() => c.setAttribute('items', 'nope')).not.toThrow();
    expect(c.items).toEqual([]);
  });
});

describe("normalizeBoolean", () => {
  test('returns real booleans', () => {
    expect(normalizeBoolean('')).toBe(true);
    expect(normalizeBoolean(true)).toBe(true);
    expect(normalizeBoolean('true')).toBe(true);
    expect(normalizeBoolean(false)).toBe(false);
    expect(normalizeBoolean('false')).toBe(false);
    expect(normalizeBoolean(null)).toBe(false);
    expect(normalizeBoolean(undefined)).toBe(false);
    // attribute presence like disabled="disabled"
    expect(normalizeBoolean('disabled')).toBe(true);
  });
});

describe("selectComponent", () => {

  afterEach(() => {
    document.body.innerHTML = '';
  });

  @Component({
    selector: 'select-parent',
    template: '<select-missing-child></select-missing-child>'
  })
  class SelectParent extends HTMLElement { }

  test('reports the missing import for an undefined child element', () => {
    document.body.appendChild(document.createElement('select-parent'));
    expect(() => selectComponent('select-parent'))
      .toThrow("Missing `import '../missingChild/missingChild';` in spec.ts file.");
  });
});
