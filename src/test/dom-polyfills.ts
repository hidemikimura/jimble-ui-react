// jsdom に無い DOM API の最小限の代替（テスト専用）。
// <dialog> の showModal / close、Popover API、matchMedia、ResizeObserver。
if (typeof HTMLDialogElement !== 'undefined') {
  const proto = HTMLDialogElement.prototype
  if (!proto.showModal) {
    proto.showModal = function (this: HTMLDialogElement) {
      this.setAttribute('open', '')
    }
    proto.show = function (this: HTMLDialogElement) {
      this.setAttribute('open', '')
    }
  }
  if (!proto.close || !('__jbPolyfilled' in proto)) {
    Object.defineProperty(proto, '__jbPolyfilled', { value: true })
    proto.close = function (this: HTMLDialogElement, returnValue?: string) {
      if (!this.hasAttribute('open')) return
      if (returnValue !== undefined) this.returnValue = returnValue
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    }
  }
}
if (typeof HTMLElement !== 'undefined' && !('showPopover' in HTMLElement.prototype)) {
  Object.assign(HTMLElement.prototype, {
    showPopover(this: HTMLElement) {
      this.setAttribute('data-popover-open', '')
      this.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'open', oldState: 'closed' }))
    },
    hidePopover(this: HTMLElement) {
      if (!this.hasAttribute('data-popover-open')) return
      this.removeAttribute('data-popover-open')
      this.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'closed', oldState: 'open' }))
    },
    togglePopover(this: HTMLElement & { showPopover(): void; hidePopover(): void }) {
      if (this.hasAttribute('data-popover-open')) this.hidePopover()
      else this.showPopover()
    },
  })
  const origMatches = Element.prototype.matches
  Element.prototype.matches = function (this: Element, selector: string) {
    if (selector === ':popover-open') return this.hasAttribute('data-popover-open')
    return origMatches.call(this, selector)
  } as typeof Element.prototype.matches
}
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
      dispatchEvent: () => false,
    }) as MediaQueryList
}
if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
}

// jsdom（v31）は Popover API を持つが、スタイルの計算で :popover-open が一致せず、開いた popover も
// display: none のまま（中の要素は見えず、フォーカスもできない）。開いている間だけ属性を付けて表示扱いにする。
if (typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype) {
  const proto = HTMLElement.prototype
  if (!('__jbPopoverPatched' in proto)) {
    Object.defineProperty(proto, '__jbPopoverPatched', { value: true })
    const nativeShow = proto.showPopover
    const nativeHide = proto.hidePopover
    proto.showPopover = function (this: HTMLElement, ...args: unknown[]) {
      this.setAttribute('data-test-popover-open', '')
      ;(nativeShow as (...a: unknown[]) => void).apply(this, args)
    }
    proto.hidePopover = function (this: HTMLElement) {
      this.removeAttribute('data-test-popover-open')
      nativeHide.call(this)
    }
    const style = document.createElement('style')
    style.textContent = '[popover][data-test-popover-open] { display: block !important; }'
    document.head.append(style)
  }
}
