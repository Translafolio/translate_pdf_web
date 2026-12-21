export const ACCOUNT_COPY = {
  title: 'Account',
  description: 'Your profile and the account itself.',
  profile: 'Profile',
  username: 'Username',
  email: 'Email',
  created: 'Member since',
  profileFailed: "Couldn't load your profile",
  retry: 'Try again',
  signOut: 'Sign out',
  signOutText: 'Sign out of this browser. Other devices stay signed in.',
  danger: 'Danger zone',
  deleteText:
    'Delete the account with its credentials, model settings, files, translations and cache. Series and glossary terms stay, because they are shared.',
  deleteButton: 'Delete account',
  dialogTitle: 'Delete your account?',
  dialogText: "This can't be undone. Type your password to confirm.",
  password: 'Password',
  cancel: 'Cancel',
  confirm: 'Delete my account',
  failed: "Couldn't delete the account",
} as const

export const DELETE_ACCOUNT_ERRORS = {
  passwordRequired: 'Enter your password.',
  passwordTooLong: 'Use at most 128 characters.',
} as const
