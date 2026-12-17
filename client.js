window.__ModuleLoader__.load({
  id: '@local/dsh-links',
  factory() {
    function parseHttps(href) {
      if (typeof href !== 'string' || !href.startsWith('https://')) return null
      try {
        return new URL(href)
      } catch {
        return null
      }
    }

    function openInForge(ctx, url, anchor) {
      if (url.hostname !== 'github.com' && url.hostname !== 'www.github.com') return false
      const path = url.pathname.match(/^\/[^/]+\/[^/]+\/pull\/\d+(?=\/|$)/)?.[0]
      if (!path || anchor.closest('[data-forge-review-detail] header')) return false
      if (ctx.get('sidebarRightTabs')?.get('forge-review') === undefined) return false

      const target = encodeURIComponent(`https://github.com${path}`)
      try {
        ctx.sidebarRight.openResource(`dsh-resource://forge-review/${target}`)
        return true
      } catch {
        return false
      }
    }

    function setupSafari(ctx) {
      const ios = /iPad|iPhone|iPod/.test(navigator.userAgent)
        || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
      if (!ios || !window.matchMedia?.('(display-mode: standalone)').matches) return

      function openInSafari(url) {
        window.location.href = `x-safari-${url.href}`
        return true
      }

      ctx.effect(() => {
        const nativeOpen = window.open
        function routeOpen(...args) {
          const href = args[0] instanceof URL ? args[0].href : args[0]
          const url = parseHttps(href)
          if (!url) return nativeOpen.apply(this, args)
          openInSafari(url)
          return null
        }
        window.open = routeOpen
        return () => {
          if (window.open === routeOpen) window.open = nativeOpen
        }
      }, 'links: window.open')
      return openInSafari
    }

    return {
      inject: ['sidebarRight'],
      apply(ctx) {
        const openInSafari = setupSafari(ctx)

        function onClick(event) {
          if (event.defaultPrevented || event.button !== 0) return
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          if (!(event.target instanceof Element)) return
          const anchor = event.target.closest('a[href]')
          if (!anchor || anchor.hasAttribute('download')) return
          const url = parseHttps(anchor.href)
          if (!url) return

          if (openInForge(ctx, url, anchor) || openInSafari?.(url)) {
            event.preventDefault()
            event.stopPropagation()
          }
        }

        ctx.effect(() => {
          document.addEventListener('click', onClick, true)
          return () => document.removeEventListener('click', onClick, true)
        }, 'links: link clicks')
      },
    }
  },
})
