import { useEffect } from 'react'

const EDITABLE = ['INPUT', 'TEXTAREA', 'SELECT']

export const useSearchShortcut = (selector = '[data-search-input]') => {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
      const tag = document.activeElement?.tagName
      if (tag && EDITABLE.includes(tag)) return
      const target = document.querySelector(selector)
      if (target) {
        event.preventDefault()
        target.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selector])
}
