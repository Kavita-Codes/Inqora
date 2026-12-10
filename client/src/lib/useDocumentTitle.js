import { useEffect } from 'react'

export const useDocumentTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} · Inqora` : 'Inqora: Unified Multisearch Workspace'
  }, [title])
}
