import { challenges, listeningActivities, pronunciationSets, roleplays } from './data'
import type { AppState, ModuleKey } from './types'

export interface CatalogItem {
  module: ModuleKey
  id: string
  title: string
  meta: string
  href: string
}

export const catalog: CatalogItem[] = [
  ...listeningActivities.map((a) => ({ module: 'listening' as const, id: a.id, title: a.title, meta: `${a.level} · ${a.minutes} min`, href: `/listening/${a.id}` })),
  ...roleplays.map((r) => ({ module: 'speaking' as const, id: r.id, title: r.title, meta: `${r.level} · ${r.minutes} min`, href: `/speaking/${r.id}` })),
  ...pronunciationSets.map((p) => ({ module: 'pronunciation' as const, id: p.id, title: p.title, meta: p.type, href: `/pronunciation/${p.id}` })),
  ...challenges.map((c) => ({ module: 'challenge' as const, id: c.id, title: c.title, meta: `${c.minutes} min`, href: `/challenges/${c.id}` })),
]

export const catalogById = new Map(catalog.map((c) => [c.id, c]))

export const moduleLabel: Record<ModuleKey, string> = {
  listening: 'Listening',
  speaking: 'Speaking',
  pronunciation: 'Pronunciation',
  challenge: 'Challenge',
  vocabulary: 'Vocabulary',
}

/** Ids of catalog activities that are done (the vocab review is not a catalog item, so it never inflates "x/y"). */
export function completedIds(state: AppState): Set<string> {
  return new Set(state.attempts.map((a) => a.activityId).filter((id) => catalogById.has(id)))
}
