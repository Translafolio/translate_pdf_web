/** Labels used by shared UI components. Keep user-facing copy out of components. */
export const UI_LABELS = {
  close: 'Close',
  loading: 'Loading',
  retry: 'Try again',
  loadMore: 'Load more',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  search: 'Search',
  dropzoneAction: 'Choose a file',
  dropzoneActionMultiple: 'Choose files',
  dropzoneOr: 'or drag it here',
  dropzoneOrMultiple: 'or drag them here',
  dismiss: 'Dismiss',
  moreActions: 'More actions',
  searchIn: (label: string) => `Search ${label.toLowerCase()}`,
  noMatches: 'No matches',
  suggestions: (label: string) => `${label} suggestions`,
} as const
