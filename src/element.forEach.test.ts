import { describe, expect, test, beforeEach, afterEach } from 'vitest';

import {
  Component, Prop, Part, forEach,
  getProps, selectComponent,
} from "./element";

describe("forEach", () => {

  const HELLO_ITEM = 'hello-item';

  @Component({
    selector: HELLO_ITEM,
    template: '<span part="count"></span>'
  })
  class HelloItem extends HTMLElement {
    @Prop() index: number;
    @Prop() count: number = 0;
    @Part() $count: HTMLSpanElement;

    render() {
      this.$count.textContent = `${this.count}`;
    }
  }

  const HELLO_WORLD = 'hello-world';

  @Component({
    selector: HELLO_WORLD,
    template: '<div part="list"></div>'
  })
  class HelloWorld extends HTMLElement {
    @Prop() items: any[] = [];
    @Part() $list: HTMLDivElement;

    connectedCallback() {
      forEach({
        container: this.$list,
        items: this.items,
        type() {
          return HelloItem;
        }
      })
    }
  }

  beforeEach(() => {
    var c = document.createElement(HELLO_WORLD);
    document.body.appendChild(c);
  });

  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  test('should be registered', () => {
    expect(customElements.get(HELLO_ITEM)).toBeDefined();
    expect(customElements.get(HELLO_WORLD)).toBeDefined();
  });

  test("initial render", () => {
    const component = selectComponent<HelloWorld>(HELLO_WORLD);
    const { $list } = component;
    expect($list.children.length).toBe(0);
  });

  test("items.fill", () => {
    const component = selectComponent<HelloWorld>(HELLO_WORLD);
    const { $list } = component;
    component.items = [{ count: 1, bar: 'hmm' }];
    expect($list.children.length).toBe(1);
    const item = $list.children[0] as HelloItem;
    expect(item.$count.textContent).toBe('1');
    component.items.fill({ count: 2, foo: 'hmm' });
    expect($list.children.length).toBe(1);
    expect(item.$count.textContent).toBe('2');
    expect(($list.children[0] as HelloItem).index).toBe(0);
  });

  test("items.pop", () => {
    const component = selectComponent<HelloWorld>(HELLO_WORLD);
    const { $list } = component;
    component.items = [{ count: 1 }, { count: 2 }];
    expect($list.children.length).toBe(2);
    expect(($list.children[0] as HelloItem).index).toBe(0);
    expect(($list.children[1] as HelloItem).index).toBe(1);
    component.items.pop();
    expect($list.children.length).toBe(1);
    expect(($list.children[0] as HelloItem).count).toBe(1);
    expect(($list.children[0] as HelloItem).index).toBe(0);
  });

  test("items.push", () => {
    const component = selectComponent<HelloWorld>(HELLO_WORLD);
    const { $list } = component;
    component.items = [{ count: 9 }];
    expect($list.children.length).toBe(1);
    expect(($list.children[0] as HelloItem).count).toBe(9);
    expect(($list.children[0] as HelloItem).index).toBe(0);
    component.items.push({ count: 1 });
    expect($list.children.length).toBe(2);
    expect(($list.children[0] as HelloItem).count).toBe(9);
    expect(($list.children[1] as HelloItem).count).toBe(1);
    expect(($list.children[0] as HelloItem).index).toBe(0);
    expect(($list.children[1] as HelloItem).index).toBe(1);
  });

  test("items.shift", () => {
    const component = selectComponent<HelloWorld>(HELLO_WORLD);
    const { $list } = component;
    component.items = [{ count: 1 }, { count: 2 }];
    expect($list.children.length).toBe(2);
    component.items.shift();
    expect($list.children.length).toBe(1);
    expect(($list.children[0] as HelloItem).count).toBe(2);
    expect(($list.children[0] as HelloItem).index).toBe(0);
  });

  test("items.unshift", () => {
    const component = selectComponent<HelloWorld>(HELLO_WORLD);
    const { $list } = component;
    component.items = [{ count: 9 }];
    expect($list.children.length).toBe(1);
    component.items.unshift({ count: 1 });
    expect($list.children.length).toBe(2);
    expect(($list.children[0] as HelloItem).count).toBe(1);
    expect(($list.children[1] as HelloItem).count).toBe(9);
    expect(($list.children[0] as HelloItem).index).toBe(0);
    expect(($list.children[1] as HelloItem).index).toBe(1);
  });

  test("items.splice", () => {
    const component = selectComponent<HelloWorld>(HELLO_WORLD);
    const { $list } = component;
    component.items = [{ count: 6 }, { count: 7 }, { count: 9 }];
    expect($list.children.length).toBe(3);
    component.items.splice(1, 1, { count: 77 }, { count: 88 });
    expect($list.children.length).toBe(4);
    expect(($list.children[0] as HelloItem).count).toBe(6);
    expect(($list.children[1] as HelloItem).count).toBe(77);
    expect(($list.children[2] as HelloItem).count).toBe(88);
    expect(($list.children[3] as HelloItem).count).toBe(9);
    expect(($list.children[0] as HelloItem).index).toBe(0);
    expect(($list.children[1] as HelloItem).index).toBe(1);
    expect(($list.children[2] as HelloItem).index).toBe(2);
    expect(($list.children[3] as HelloItem).index).toBe(3);
  });

  test("items.sort", () => {
    const component = selectComponent<HelloWorld>(HELLO_WORLD);
    const { $list } = component;
    component.items = [{ count: 3 }, { count: 1 }, { count: 2 }];
    expect($list.children.length).toBe(3);
    component.items.sort((a: any, b: any) => a.count - b.count);
    expect($list.children.length).toBe(3);
    expect(($list.children[0] as HelloItem).count).toBe(1);
    expect(($list.children[1] as HelloItem).count).toBe(2);
    expect(($list.children[2] as HelloItem).count).toBe(3);
    expect(($list.children[0] as HelloItem).index).toBe(0);
    expect(($list.children[1] as HelloItem).index).toBe(1);
    expect(($list.children[2] as HelloItem).index).toBe(2);
  });

  test("items.push item reactivity", () => {
    const component = selectComponent<HelloWorld>(HELLO_WORLD);
    component.items.push({ count: 0 });
    const { $list } = component;
    component.items[0].count = 2;
    const firstItem = $list.children[0] as HelloItem;
    expect(firstItem.count).toBe(2);
    expect(firstItem.index).toBe(0);
    const { $count } = firstItem;
    expect($count.textContent).toBe('2');
  });

});

describe("forEach null type", () => {

  const HELLO_NULL_ITEM = 'hello-null-item';

  @Component({
    selector: HELLO_NULL_ITEM,
    template: '<span part="count"></span>'
  })
  class HelloNullItem extends HTMLElement {
    @Prop() index: number;
    @Prop() count: number = 0;
    @Part() $count: HTMLSpanElement;

    render() {
      this.$count.textContent = `${this.count}`;
    }
  }

  const HELLO_NULL_WORLD = 'hello-null-world';

  @Component({
    selector: HELLO_NULL_WORLD,
    template: '<div part="list"></div>'
  })
  class HelloNullWorld extends HTMLElement {
    @Prop() items: any[] = [];
    @Part() $list: HTMLDivElement;

    connectedCallback() {
      forEach({
        container: this.$list,
        items: this.items,
        type(item) {
          return item.hidden ? null : HelloNullItem;
        }
      });
    }
  }

  beforeEach(() => {
    var c = document.createElement(HELLO_NULL_WORLD);
    document.body.appendChild(c);
  });

  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  test('initial render skips null-typed items', () => {
    const component = selectComponent<HelloNullWorld>(HELLO_NULL_WORLD);
    const { $list } = component;
    component.items = [{ count: 1 }, { count: 2, hidden: true }, { count: 3 }];
    expect($list.children.length).toBe(2);
    expect(($list.children[0] as HelloNullItem).count).toBe(1);
    expect(($list.children[1] as HelloNullItem).count).toBe(3);
    expect(($list.children[0] as HelloNullItem).index).toBe(0);
    expect(($list.children[1] as HelloNullItem).index).toBe(1);
  });

  test('indices are contiguous among rendered items', () => {
    const component = selectComponent<HelloNullWorld>(HELLO_NULL_WORLD);
    const { $list } = component;
    component.items = [
      { count: 1 },
      { count: 2, hidden: true },
      { count: 3 },
      { count: 4, hidden: true },
      { count: 5 },
    ];
    expect($list.children.length).toBe(3);
    expect(($list.children[0] as HelloNullItem).index).toBe(0);
    expect(($list.children[1] as HelloNullItem).index).toBe(1);
    expect(($list.children[2] as HelloNullItem).index).toBe(2);
  });

  test('push of null-typed item does not render', () => {
    const component = selectComponent<HelloNullWorld>(HELLO_NULL_WORLD);
    const { $list } = component;
    component.items = [{ count: 1 }];
    expect($list.children.length).toBe(1);
    component.items.push({ count: 2, hidden: true });
    expect($list.children.length).toBe(1);
    component.items.push({ count: 3 });
    expect($list.children.length).toBe(2);
    expect(($list.children[1] as HelloNullItem).count).toBe(3);
    expect(($list.children[1] as HelloNullItem).index).toBe(1);
  });

  test('pop of null-typed last item does not remove from DOM', () => {
    const component = selectComponent<HelloNullWorld>(HELLO_NULL_WORLD);
    const { $list } = component;
    component.items = [{ count: 1 }, { count: 2, hidden: true }];
    expect($list.children.length).toBe(1);
    component.items.pop();
    expect($list.children.length).toBe(1);
    expect(($list.children[0] as HelloNullItem).count).toBe(1);
  });

  test('pop of rendered last item removes it from DOM', () => {
    const component = selectComponent<HelloNullWorld>(HELLO_NULL_WORLD);
    const { $list } = component;
    component.items = [{ count: 1, hidden: true }, { count: 2 }];
    expect($list.children.length).toBe(1);
    component.items.pop();
    expect($list.children.length).toBe(0);
  });

  test('shift of null-typed first item does not change DOM', () => {
    const component = selectComponent<HelloNullWorld>(HELLO_NULL_WORLD);
    const { $list } = component;
    component.items = [{ count: 1, hidden: true }, { count: 2 }];
    expect($list.children.length).toBe(1);
    component.items.shift();
    expect($list.children.length).toBe(1);
    expect(($list.children[0] as HelloNullItem).count).toBe(2);
    expect(($list.children[0] as HelloNullItem).index).toBe(0);
  });

  test('splice removing null-typed item does not change DOM', () => {
    const component = selectComponent<HelloNullWorld>(HELLO_NULL_WORLD);
    const { $list } = component;
    component.items = [{ count: 1 }, { count: 2, hidden: true }, { count: 3 }];
    expect($list.children.length).toBe(2);
    component.items.splice(1, 1);
    expect($list.children.length).toBe(2);
    expect(($list.children[0] as HelloNullItem).count).toBe(1);
    expect(($list.children[1] as HelloNullItem).count).toBe(3);
  });

  test('replacement preserves rendered nodes around null-typed items', () => {
    const component = selectComponent<HelloNullWorld>(HELLO_NULL_WORLD);
    const { $list } = component;
    const a = { count: 1 };
    const hidden = { count: 2, hidden: true };
    const c = { count: 3 };
    component.items = [a, hidden, c];
    expect($list.children.length).toBe(2);
    const $c = $list.children[1];
    component.items = [hidden, c, { count: 4 }];
    expect($list.children.length).toBe(2);
    expect($list.children[0]).toBe($c);
    expect(($list.children[1] as HelloNullItem).count).toBe(4);
    expect(($list.children[0] as HelloNullItem).index).toBe(0);
    expect(($list.children[1] as HelloNullItem).index).toBe(1);
  });

});

describe("forEach array replacement", () => {

  const HELLO_SWAP_ITEM = 'hello-swap-item';

  @Component({
    selector: HELLO_SWAP_ITEM,
    template: '<span part="count"></span>'
  })
  class HelloSwapItem extends HTMLElement {
    @Prop() index: number;
    @Prop() count: number = 0;
    @Part() $count: HTMLSpanElement;

    render() {
      this.$count.textContent = `${this.count}`;
    }
  }

  const HELLO_SWAP_WORLD = 'hello-swap-world';

  let createLog: number[] = [];
  let disconnectLog: number[] = [];

  @Component({
    selector: HELLO_SWAP_WORLD,
    template: '<div part="list"></div>'
  })
  class HelloSwapWorld extends HTMLElement {
    @Prop() items: any[] = [];
    @Part() $list: HTMLDivElement;

    connectedCallback() {
      forEach({
        container: this.$list,
        items: this.items,
        type() { return HelloSwapItem; },
        create(_, item) { createLog.push((item as any).count); },
        disconnect(_, item) { disconnectLog.push((item as any).count); }
      });
    }
  }

  beforeEach(() => {
    createLog = [];
    disconnectLog = [];
    document.body.appendChild(document.createElement(HELLO_SWAP_WORLD));
  });

  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  test('reuses DOM nodes for items present in both arrays', () => {
    const component = selectComponent<HelloSwapWorld>(HELLO_SWAP_WORLD);
    const { $list } = component;
    const a = { count: 1 };
    const b = { count: 2 };
    const c = { count: 3 };
    component.items = [a, b, c];
    const $a = $list.children[0];
    const $c = $list.children[2];
    createLog = [];
    component.items = [a, c];
    expect($list.children.length).toBe(2);
    expect($list.children[0]).toBe($a);
    expect($list.children[1]).toBe($c);
    expect(createLog).toEqual([]);
    expect(disconnectLog).toEqual([2]);
    expect(($list.children[0] as HelloSwapItem).index).toBe(0);
    expect(($list.children[1] as HelloSwapItem).index).toBe(1);
  });

  test('creates elements only for added items', () => {
    const component = selectComponent<HelloSwapWorld>(HELLO_SWAP_WORLD);
    const { $list } = component;
    const a = { count: 1 };
    component.items = [a];
    const $a = $list.children[0];
    createLog = [];
    component.items = [a, { count: 2 }];
    expect($list.children.length).toBe(2);
    expect($list.children[0]).toBe($a);
    expect(($list.children[1] as HelloSwapItem).count).toBe(2);
    expect(createLog).toEqual([2]);
    expect(disconnectLog).toEqual([]);
  });

  test('inserts added items between preserved nodes', () => {
    const component = selectComponent<HelloSwapWorld>(HELLO_SWAP_WORLD);
    const { $list } = component;
    const a = { count: 1 };
    const c = { count: 3 };
    component.items = [a, c];
    const $a = $list.children[0];
    const $c = $list.children[1];
    component.items = [a, { count: 2 }, c];
    expect($list.children.length).toBe(3);
    expect($list.children[0]).toBe($a);
    expect(($list.children[1] as HelloSwapItem).count).toBe(2);
    expect($list.children[2]).toBe($c);
    expect(($list.children[0] as HelloSwapItem).index).toBe(0);
    expect(($list.children[1] as HelloSwapItem).index).toBe(1);
    expect(($list.children[2] as HelloSwapItem).index).toBe(2);
  });

  test('reorders preserved nodes without recreating them', () => {
    const component = selectComponent<HelloSwapWorld>(HELLO_SWAP_WORLD);
    const { $list } = component;
    const a = { count: 1 };
    const b = { count: 2 };
    component.items = [a, b];
    const $a = $list.children[0];
    const $b = $list.children[1];
    createLog = [];
    component.items = [b, a];
    expect($list.children.length).toBe(2);
    expect($list.children[0]).toBe($b);
    expect($list.children[1]).toBe($a);
    expect(createLog).toEqual([]);
    expect(disconnectLog).toEqual([]);
    expect(($list.children[0] as HelloSwapItem).index).toBe(0);
    expect(($list.children[1] as HelloSwapItem).index).toBe(1);
  });

  test('replacement with same content is a no-op for the DOM', () => {
    const component = selectComponent<HelloSwapWorld>(HELLO_SWAP_WORLD);
    const { $list } = component;
    const a = { count: 1 };
    const b = { count: 2 };
    component.items = [a, b];
    const $a = $list.children[0];
    const $b = $list.children[1];
    createLog = [];
    component.items = [a, b];
    expect($list.children.length).toBe(2);
    expect($list.children[0]).toBe($a);
    expect($list.children[1]).toBe($b);
    expect(createLog).toEqual([]);
    expect(disconnectLog).toEqual([]);
  });

  test('filter-style replacement preserves remaining nodes', () => {
    const component = selectComponent<HelloSwapWorld>(HELLO_SWAP_WORLD);
    const { $list } = component;
    component.items = [{ count: 1 }, { count: 2 }, { count: 3 }];
    const $one = $list.children[0];
    const $three = $list.children[2];
    createLog = [];
    component.items = component.items.filter((item: any) => item.count !== 2);
    expect($list.children.length).toBe(2);
    expect($list.children[0]).toBe($one);
    expect($list.children[1]).toBe($three);
    expect(createLog).toEqual([]);
    expect(disconnectLog).toEqual([2]);
  });

  test('items stay reactive after filter-style replacement', () => {
    const component = selectComponent<HelloSwapWorld>(HELLO_SWAP_WORLD);
    const { $list } = component;
    component.items = [{ count: 1 }, { count: 2 }];
    component.items = component.items.filter((item: any) => item.count !== 2);
    component.items[0].count = 9;
    const item = $list.children[0] as HelloSwapItem;
    expect(item.count).toBe(9);
    expect(item.$count.textContent).toBe('9');
  });

  test('binding stays live after replacement', () => {
    const component = selectComponent<HelloSwapWorld>(HELLO_SWAP_WORLD);
    const { $list } = component;
    const a = { count: 1 };
    component.items = [a];
    component.items = [a, { count: 2 }];
    component.items.push({ count: 3 });
    expect($list.children.length).toBe(3);
    component.items[0].count = 9;
    expect(($list.children[0] as HelloSwapItem).count).toBe(9);
  });

  test('removed then re-added item renders and stays reactive', () => {
    const component = selectComponent<HelloSwapWorld>(HELLO_SWAP_WORLD);
    const { $list } = component;
    const a = { count: 1 };
    component.items = [a];
    component.items = [];
    expect($list.children.length).toBe(0);
    component.items = [a];
    expect($list.children.length).toBe(1);
    component.items[0].count = 5;
    expect(($list.children[0] as HelloSwapItem).count).toBe(5);
  });

  test('assigning the items proxy to itself throws and keeps the binding', () => {
    const component = selectComponent<HelloSwapWorld>(HELLO_SWAP_WORLD);
    const { $list } = component;
    component.items = [{ count: 1 }];
    expect(() => {
      component.items = component.items;
    }).toThrow('Setting an array to itself is not allowed.');
    component.items.push({ count: 2 });
    expect($list.children.length).toBe(2);
  });

});

describe("forEach nested", () => {

  const HELLO_RECURSIVE = 'hello-recursive';

  @Component({
    selector: HELLO_RECURSIVE,
    template: '<div part="label"></div><div part="list"></div>'
  })
  class HelloRecursive extends HTMLElement {
    @Prop() label: string = '';
    @Prop() items: any[] = [];

    @Part() $label: HTMLDivElement;
    @Part() $list: HTMLDivElement;

    connectedCallback() {
      forEach({
        container: this.$list,
        items: this.items,
        type() {
          return HelloRecursive;
        }
      })
    }

    render(changes: any) {
      if (changes.label) {
        this.$label.textContent = this.label;
      }
    }
  }

  beforeEach(() => {
    var c = document.createElement(HELLO_RECURSIVE);
    document.body.appendChild(c);
  });

  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  test('should be registered', () => {
    expect(customElements.get(HELLO_RECURSIVE)).toBeDefined();
  });

  test("items with nested items", () => {
    const component = selectComponent<HelloRecursive>(HELLO_RECURSIVE);
    const { $list } = component;
    component.items = [{
      label: 'Item 1',
      items: [{ label: 'Sub Item' }]
    }];
    expect($list.children.length).toBe(1);
    const { $list: $subList } = $list.children[0] as HelloRecursive;
    expect($subList.children.length).toBe(1);
    component.items[0].items[0].label = 'updated sub item';
    const { $label: $subLabel } = $subList.children[0] as HelloRecursive;
    expect($subLabel.textContent).toBe('updated sub item');
  });

});

describe("forEach double binding", () => {

  const HELLO_MULTI_ITEM = 'hello-multi-item';

  @Component({
    selector: HELLO_MULTI_ITEM,
    template: '<div part="label"></div>'
  })
  class HelloMultiItem extends HTMLElement {
    @Prop() label: string = '';

    @Part() $label: HTMLDivElement;

    render(changes: any) {
      if (changes.label) {
        this.$label.textContent = this.label;
      }
    }
  }

  const HELLO_MULTI = 'hello-multi';

  @Component({
    selector: HELLO_MULTI,
    template: '<div part="list"></div>'
  })
  class HelloMulti extends HTMLElement {
    @Prop() items: any[] = [];

    @Part() $list: HTMLDivElement;

    connectedCallback() {
      forEach({
        container: this.$list,
        items: this.items,
        type() {
          return HelloMultiItem;
        }
      });
    }
  }

  beforeEach(() => {
    var c1 = document.createElement(HELLO_MULTI);
    document.body.appendChild(c1);
    var c2 = document.createElement(HELLO_MULTI);
    document.body.appendChild(c2);
  });

  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  test('should be registered', () => {
    expect(customElements.get(HELLO_MULTI)).toBeDefined();
    expect(customElements.get(HELLO_MULTI_ITEM)).toBeDefined();
  });

  test("bind the same data to 2 components", () => {
    const singleton = [{
      label: 'Hello World 1!'
    }];
    const components = Array.from(document.querySelectorAll(HELLO_MULTI)) as HelloMulti[];
    const c1 = components[0];
    const c2 = components[1];
    c1.$list.dataset.test = 'first';
    c2.$list.dataset.test = 'second';
    components.forEach((component) => {
      component.items = singleton;
    });
    // Verify item rendered
    const c1_1 = c1.$list.children[0] as HelloMultiItem;
    expect(c1_1.$label.textContent).toBe('Hello World 1!');
    const c2_1 = c2.$list.children[0] as HelloMultiItem;
    expect(c2_1.$label.textContent).toBe('Hello World 1!');
    // Push 1 more item
    c1.items.push({
      label: 'Hello World 2!'
    });
    // Verify rendered new item
    const c1_2 = c1.$list.children[1] as HelloMultiItem;
    expect(c1_2.$label.textContent).toBe('Hello World 2!');
    const c2_2 = c2.$list.children[1] as HelloMultiItem;
    expect(c2_2.$label.textContent).toBe('Hello World 2!');
  });

});

describe("forEach id alias", () => {

  const HELLO_ID_ITEM = 'hello-id-item';

  @Component({
    selector: HELLO_ID_ITEM,
    template: '<span part="label"></span>'
  })
  class HelloIdItem extends HTMLElement {
    @Prop() index: number;
    @Prop() itemId: string = '';
    @Prop() label: string = '';
    @Part() $label: HTMLSpanElement;

    render(changes: any) {
      if (changes.label) {
        this.$label.textContent = this.label;
      }
    }
  }

  const HELLO_ID_WORLD = 'hello-id-world';

  @Component({
    selector: HELLO_ID_WORLD,
    template: '<div part="list"></div>'
  })
  class HelloIdWorld extends HTMLElement {
    @Prop() items: any[] = [];
    @Part() $list: HTMLDivElement;

    connectedCallback() {
      forEach({
        container: this.$list,
        items: this.items,
        type() { return HelloIdItem; }
      });
    }
  }

  beforeEach(() => {
    document.body.appendChild(document.createElement(HELLO_ID_WORLD));
  });

  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  test('data `id` maps to component `itemId` on initial render', () => {
    const component = selectComponent<HelloIdWorld>(HELLO_ID_WORLD);
    component.items = [{ id: 'abc', label: 'Hello' }];
    const item = component.$list.children[0] as HelloIdItem;
    expect(item.itemId).toBe('abc');
    expect(item.label).toBe('Hello');
  });

  test('data `id` maps to component `itemId` on push', () => {
    const component = selectComponent<HelloIdWorld>(HELLO_ID_WORLD);
    component.items.push({ id: 'xyz', label: 'World' });
    const item = component.$list.children[0] as HelloIdItem;
    expect(item.itemId).toBe('xyz');
  });

  test('reactive update to data `id` propagates to component `itemId`', () => {
    const component = selectComponent<HelloIdWorld>(HELLO_ID_WORLD);
    component.items = [{ id: 'foo', label: 'Test' }];
    const item = component.$list.children[0] as HelloIdItem;
    expect(item.itemId).toBe('foo');
    component.items[0].id = 'bar';
    expect(item.itemId).toBe('bar');
  });

  test('fill with `id` updates component `itemId`', () => {
    const component = selectComponent<HelloIdWorld>(HELLO_ID_WORLD);
    component.items = [{ id: 'a', label: 'first' }];
    component.items.fill({ id: 'b', label: 'second' });
    const item = component.$list.children[0] as HelloIdItem;
    expect(item.itemId).toBe('b');
    expect(item.label).toBe('second');
  });

  test('explicit `itemId` in data takes precedence over aliased `id`', () => {
    const component = selectComponent<HelloIdWorld>(HELLO_ID_WORLD);
    component.items = [{ id: 'ignored', itemId: 'explicit', label: 'Test' }];
    const item = component.$list.children[0] as HelloIdItem;
    expect(item.itemId).toBe('explicit');
  });

});

describe("forEach disconnect", () => {

  const HELLO_DC_ITEM = 'hello-dc-item';

  @Component({
    selector: HELLO_DC_ITEM,
    template: '<span part="label"></span>'
  })
  class HelloDcItem extends HTMLElement {
    @Prop() index: number;
    @Prop() label: string = '';
    @Part() $label: HTMLSpanElement;

    render(changes: any) {
      if (changes.label) {
        this.$label.textContent = this.label;
      }
    }
  }

  const HELLO_DC_WORLD = 'hello-dc-world';

  let disconnectLog: { el: HTMLElement; label: string }[] = [];

  @Component({
    selector: HELLO_DC_WORLD,
    template: '<div part="list"></div>'
  })
  class HelloDcWorld extends HTMLElement {
    @Prop() items: any[] = [];
    @Part() $list: HTMLDivElement;

    connectedCallback() {
      forEach({
        container: this.$list,
        items: this.items,
        type() { return HelloDcItem; },
        disconnect($item, item) {
          disconnectLog.push({ el: $item, label: (item as any).label });
        }
      });
    }
  }

  beforeEach(() => {
    disconnectLog = [];
    document.body.appendChild(document.createElement(HELLO_DC_WORLD));
  });

  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  test('pop fires disconnect for last rendered item', () => {
    const component = selectComponent<HelloDcWorld>(HELLO_DC_WORLD);
    component.items = [{ label: 'a' }, { label: 'b' }];
    expect(component.$list.children.length).toBe(2);
    component.items.pop();
    expect(disconnectLog.length).toBe(1);
    expect(disconnectLog[0].label).toBe('b');
    expect(component.$list.children.length).toBe(1);
  });

  test('shift fires disconnect for first rendered item', () => {
    const component = selectComponent<HelloDcWorld>(HELLO_DC_WORLD);
    component.items = [{ label: 'a' }, { label: 'b' }];
    component.items.shift();
    expect(disconnectLog.length).toBe(1);
    expect(disconnectLog[0].label).toBe('a');
    expect(component.$list.children.length).toBe(1);
    expect((component.$list.children[0] as HelloDcItem).label).toBe('b');
  });

  test('splice fires disconnect for each deleted item', () => {
    const component = selectComponent<HelloDcWorld>(HELLO_DC_WORLD);
    component.items = [{ label: 'a' }, { label: 'b' }, { label: 'c' }];
    component.items.splice(0, 2);
    expect(disconnectLog.length).toBe(2);
    expect(disconnectLog[0].label).toBe('a');
    expect(disconnectLog[1].label).toBe('b');
    expect(component.$list.children.length).toBe(1);
    expect((component.$list.children[0] as HelloDcItem).label).toBe('c');
  });

  test('disconnect receives the element before it is removed', () => {
    const component = selectComponent<HelloDcWorld>(HELLO_DC_WORLD);
    component.items = [{ label: 'a' }];
    component.items.pop();
    expect(disconnectLog[0].el).toBeInstanceOf(HTMLElement);
    expect(disconnectLog[0].el.isConnected).toBe(false);
  });

  test('swap (full replace) fires disconnect for all previous items', () => {
    const component = selectComponent<HelloDcWorld>(HELLO_DC_WORLD);
    component.items = [{ label: 'a' }, { label: 'b' }];
    component.items = [{ label: 'c' }];
    expect(disconnectLog.length).toBe(2);
    expect(disconnectLog.map(d => d.label)).toEqual(['a', 'b']);
    expect(component.$list.children.length).toBe(1);
    expect((component.$list.children[0] as HelloDcItem).label).toBe('c');
  });

});

describe("forEach private Prop", () => {

  const HELLO_PRIV_ITEM = 'hello-priv-item';

  @Component({
    selector: HELLO_PRIV_ITEM,
    template: '<span part="count"></span>'
  })
  class HelloPrivItem extends HTMLElement {
    @Prop() index: number;
    @Prop() count: number = 0;
    @Part() $count: HTMLSpanElement;

    render() {
      this.$count.textContent = `${this.count}`;
    }
  }

  const HELLO_PRIV_WORLD = 'hello-priv-world';

  @Component({
    selector: HELLO_PRIV_WORLD,
    template: '<div part="list"></div>'
  })
  class HelloPrivWorld extends HTMLElement {
    @Prop() #items: any[] = [];
    @Part() $list: HTMLDivElement;

    connectedCallback() {
      forEach({
        container: this.$list,
        items: this.#items,
        type() { return HelloPrivItem; }
      });
    }

    push(item: any) { this.#items.push(item); }
    pop() { this.#items.pop(); }
    shift() { this.#items.shift(); }
    splice(start: number, deleteCount: number, ...newItems: any[]) {
      (this.#items as any).splice(start, deleteCount, ...newItems);
    }
    updateItem(index: number, key: string, value: any) {
      (this.#items as any)[index][key] = value;
    }
  }

  beforeEach(() => {
    document.body.appendChild(document.createElement(HELLO_PRIV_WORLD));
  });

  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  test('should be registered', () => {
    expect(customElements.get(HELLO_PRIV_WORLD)).toBeDefined();
  });

  test('push adds element to DOM', () => {
    const component = selectComponent<HelloPrivWorld>(HELLO_PRIV_WORLD);
    component.push({ count: 5 });
    expect(component.$list.children.length).toBe(1);
    expect((component.$list.children[0] as HelloPrivItem).count).toBe(5);
    expect((component.$list.children[0] as HelloPrivItem).index).toBe(0);
  });

  test('multiple pushes render in order', () => {
    const component = selectComponent<HelloPrivWorld>(HELLO_PRIV_WORLD);
    component.push({ count: 1 });
    component.push({ count: 2 });
    expect(component.$list.children.length).toBe(2);
    expect((component.$list.children[0] as HelloPrivItem).count).toBe(1);
    expect((component.$list.children[1] as HelloPrivItem).count).toBe(2);
  });

  test('pop removes last element from DOM', () => {
    const component = selectComponent<HelloPrivWorld>(HELLO_PRIV_WORLD);
    component.push({ count: 1 });
    component.push({ count: 2 });
    component.pop();
    expect(component.$list.children.length).toBe(1);
    expect((component.$list.children[0] as HelloPrivItem).count).toBe(1);
  });

  test('shift removes first element and updates indices', () => {
    const component = selectComponent<HelloPrivWorld>(HELLO_PRIV_WORLD);
    component.push({ count: 1 });
    component.push({ count: 2 });
    component.shift();
    expect(component.$list.children.length).toBe(1);
    expect((component.$list.children[0] as HelloPrivItem).count).toBe(2);
    expect((component.$list.children[0] as HelloPrivItem).index).toBe(0);
  });

  test('splice inserts and removes elements', () => {
    const component = selectComponent<HelloPrivWorld>(HELLO_PRIV_WORLD);
    component.push({ count: 1 });
    component.push({ count: 3 });
    component.splice(1, 0, { count: 2 });
    expect(component.$list.children.length).toBe(3);
    expect((component.$list.children[0] as HelloPrivItem).count).toBe(1);
    expect((component.$list.children[1] as HelloPrivItem).count).toBe(2);
    expect((component.$list.children[2] as HelloPrivItem).count).toBe(3);
  });

  test('item reactivity works through private proxy', () => {
    const component = selectComponent<HelloPrivWorld>(HELLO_PRIV_WORLD);
    component.push({ count: 0 });
    const item = component.$list.children[0] as HelloPrivItem;
    component.updateItem(0, 'count', 7);
    expect(item.count).toBe(7);
  });

});
