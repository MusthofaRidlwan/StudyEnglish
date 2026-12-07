import { useEffect, useState } from 'react'

export function navigate(path: string) {
  if (window.location.hash !== '#' + path) window.location.hash = path
}

export function useRoute() {
  const [route, setRoute] = useState(() => window.location.hash.replace(/^#/, '') || '/home')
  useEffect(() => {
    const onChange = () => setRoute(window.location.hash.replace(/^#/, '') || '/home')
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}