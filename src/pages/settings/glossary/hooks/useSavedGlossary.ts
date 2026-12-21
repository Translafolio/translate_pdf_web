import { useQuery } from '@tanstack/react-query'
import { useCurrentUser } from '../../../../shared/hooks/useCurrentUser'
import { queryKeys } from '../../../../shared/utils/api/queryKeys'
import { EMPTY_SAVED_GLOSSARY, savedGlossaryStorage } from '../utils/savedGlossaryStorage'

/** Series and terms saved from this browser, newest first. */
export const useSavedGlossary = () => {
  const userId = useCurrentUser().data?.id ?? null
  const query = useQuery({
    queryKey: queryKeys.savedGlossary(userId ?? ''),
    queryFn: () => (userId ? savedGlossaryStorage.get(userId) : EMPTY_SAVED_GLOSSARY),
    enabled: userId !== null,
    staleTime: Number.POSITIVE_INFINITY,
  })
  return query.data ?? EMPTY_SAVED_GLOSSARY
}
