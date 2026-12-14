window.__ModuleLoader__.load({
  id: '@local/dsh-panel-hotkeys',
  factory() {
    // Panels DSH renders with a stable anchor, plus where their buttons live.
    const KINDS = [
      { selector: '[data-approval-key]', confirm: 'last', cancel: 'first' },
      { selector: '[data-question-key]', confirm: 'footer-last', cancel: 'header-last' },
      { selector: '[data-plan-review-key]', confirm: 'last', cancel: 'second-last' },
    ]

    function isAnswerable(el) {
      if (el.closest('[inert]') !== null) return false
      if (el.closest('[hidden]') !== null) return false
      if (typeof el.checkVisibility === 'function') {
        return el.checkVisibility({ checkVisibilityCSS: true })
      }
      return true
    }

    function findPanel() {
      for (const kind of KINDS) {
        for (const el of document.querySelectorAll(kind.selector)) {
          if (isAnswerable(el)) return { el, kind }
        }
      }
      return null
    }

    function buttonsIn(scope) {
      return Array.from(scope.querySelectorAll('button'))
        .filter((b) => b instanceof HTMLButtonElement && !b.disabled)
    }

    function pickButton(panel, locator) {
      if (locator === 'header-last' || locator === 'footer-last' || locator === 'footer-second-last') {
        const scope = panel.el.querySelector(locator.startsWith('header') ? 'header' : 'footer')
        if (scope === null) return null
        const list = buttonsIn(scope)
        const index = locator === 'footer-second-last' ? list.length - 2 : list.length - 1
        return list[index] ?? null
      }
      const list = buttonsIn(panel.el)
      const index = locator === 'first' ? 0 : locator === 'second-last' ? list.length - 2 : list.length - 1
      return list[index] ?? null
    }

    function isEditable(target) {
      if (!(target instanceof Element)) return false
      if (target.closest('input, textarea, select') !== null) return true
      return target.closest('[contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]') !== null
    }

    function onKeyDown(event) {
      if (event.defaultPrevented || event.repeat) return
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
      if (event.isComposing || event.keyCode === 229) return
      if (event.key !== 'Enter' && event.key !== 'Escape') return
      if (isEditable(event.target)) return
      if (event.key === 'Enter' && event.target instanceof Element && event.target.closest('button, a[href], [role="button"]') !== null) return

      const panel = findPanel()
      if (panel === null) return
      // Focus already inside the panel: the harness answers it natively.
      if (panel.el.contains(document.activeElement)) return

      const button = pickButton(panel, event.key === 'Enter' ? panel.kind.confirm : panel.kind.cancel)
      if (button === null) return

      event.preventDefault()
      event.stopPropagation()
      button.click()
    }

    return {
      name: '@local/dsh-panel-hotkeys',
      apply(ctx) {
        ctx.effect(() => {
          document.addEventListener('keydown', onKeyDown, true)
          return () => document.removeEventListener('keydown', onKeyDown, true)
        }, 'dsh-panel-hotkeys keydown listener')
      },
    }
  },
})
