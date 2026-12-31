import type { CollectionEntry } from 'astro:content';

/**
 * Shared display labels for the `projects` collection `status` enum.
 */
export const PROJECT_STATUS_LABELS: Record<
  CollectionEntry<'projects'>['data']['status'],
  string
> = {
  building: 'Building Now',
  active: 'Active',
  maintained: 'Maintained',
  research: 'Research',
  archived: 'Archived',
};
