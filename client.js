window.__ModuleLoader__.load({
  id: '@local/dsh-link-router',
  factory(require) {
    const REVIEW_PREFIX = 'dsh-resource://forge-review/'
    const PULL_REQUEST_PATH = /^\/([^/]+)\/([^/]+)\/pull\/(\d+)(?:\/.*)?$/

    function pullRequestUrl(href) {
      let url
      try {
        url = new URL(href)
      } catch {
        return undefined
      }
      if (url.protocol !== 'https:') return undefined
      if (url.hostname !== 'github.com' && url.hostname !== 'www.github.com') return undefined
      const match = PULL_REQUEST_PATH.exec(url.pathname)
      if (match === null) return undefined
      return `https://github.com/${match[1]}/${match[2]}/pull/${match[3]}`
    }

    function isIosStandalone() {
      if (typeof window === 'undefined' || typeof navigator === 'undefined') return false
      const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
        || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
      if (!iOS || typeof window.matchMedia !== 'function') return false
      return window.matchMedia('(display-mode: standalone)').matches
    }

    return {
      inject: ['sidebarRight'],
      apply(ctx) {
        const standalone = isIosStandalone()

        function handOffUrl(url) {
          if (!standalone || typeof url !== 'string' || !/^https?:\/\//.test(url)) return false
          let target
          try {
            target = new URL(url)
          } catch {
            return false
          }
          if (target.protocol !== 'https:') return false
          window.location.href = `x-safari-${target.href}`
          return true
        }

        function openInForge(href) {
          const url = pullRequestUrl(href)
          if (url === undefined) return false
          if (ctx.get('sidebarRightTabs')?.get('forge-review') === undefined) return false
          try {
            ctx.sidebarRight.openResource(`${REVIEW_PREFIX}${encodeURIComponent(url)}`)
            return true
          } catch {
            return false
          }
        }

        function openInSafari(href) {
          return handOffUrl(href)
        }

        function onClick(event) {
          if (event.defaultPrevented) return
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          const target = event.target
          const anchor = target instanceof Element ? target.closest('a[href]') : null
          if (anchor === null || anchor.hasAttribute('download')) return
          const href = anchor.href
          if (typeof href !== 'string' || !/^https?:\/\//.test(href)) return
          const explicitOpen = anchor.closest('[data-forge-review-detail] header') !== null
          if ((!explicitOpen && openInForge(href)) || openInSafari(href)) {
            event.preventDefault()
            event.stopPropagation()
          }
        }

        ctx.effect(() => {
          document.addEventListener('click', onClick, true)
          return () => { document.removeEventListener('click', onClick, true) }
        }, 'link-router: link clicks')

        if (standalone) {
          const nativeOpen = window.open
          const routeOpen = function (...args) {
            const url = args[0]
            if (typeof url === 'string' && handOffUrl(url)) return null
            if (url instanceof URL && handOffUrl(url.href)) return null
            return nativeOpen.apply(this, args)
          }
          window.open = routeOpen
          ctx.effect(() => () => {
            if (window.open === routeOpen) window.open = nativeOpen
          }, 'link-router: window.open')
        }
      },
    }
  },
})
