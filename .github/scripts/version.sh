#!/usr/bin/env bash
# Version rules of the release workflows: bash .github/scripts/version.sh COMMAND
#   stable             release.yml: drop the pre-release suffix and check the tag
#   beta               beta-release.yml: raise the version for the merged branch
#   differs-from-main  pull-request.yml: the package.json version must change
#   release-branch     release.yml: keep a release/vX.Y.Z branch at the released commit
#   sync-develop       release.yml: merge main back into develop
#   push REF           push HEAD to origin as REF, such as HEAD:refs/heads/main
#
# The workflows check out without keeping credentials in .git/config. Steps that
# fetch or push set GIT_TOKEN, which is given to git here, for this script only.
# The job conditions of release.yml and beta-release.yml match the messages of the
# version commits made here.
set -eo pipefail

# Checkouts keep no credentials, so that code run by the checks cannot read them.
# Only the git commands of this script authenticate, through the environment, with
# GIT_TOKEN from the calling step. No credential is written to disk.
if [[ -n "${GIT_TOKEN:-}" ]]; then
  export GIT_CONFIG_COUNT=1
  export GIT_CONFIG_KEY_0="http.${GITHUB_SERVER_URL:-https://github.com}/.extraheader"
  GIT_CONFIG_VALUE_0="AUTHORIZATION: basic $(printf 'x-access-token:%s' "$GIT_TOKEN" | base64 -w0)"
  export GIT_CONFIG_VALUE_0
fi

# "version" of the package.json given on stdin. Versions are 1.2.3, or 1.2.3-beta.4
# while develop is ahead of main.
read_version() {
  node -p 'JSON.parse(require("fs").readFileSync(0, "utf8")).version'
}

# The version in the checked out package.json.
current_version() {
  read_version < package.json
}

# Writes version $1 into package.json, changing only that line so the file keeps its
# layout.
write_version() {
  NEW_VERSION="$1" node -e '
    const fs = require("fs");
    const text = fs.readFileSync("package.json", "utf8");
    const next = text.replace(/("version":\s*")[^"]*(")/, `$1${process.env.NEW_VERSION}$2`);
    fs.writeFileSync("package.json", next);
  '
  [[ "$(current_version)" == "$1" ]] || { echo "::error::Could not set the version in package.json." >&2; exit 1; }
}

# Release part of a version without its pre-release suffix, as sortable text.
release_key() {
  local release="${1%%-*}" major minor patch
  IFS=. read -r major minor patch <<< "$release"
  printf '%05d%05d%05d' "$major" "$minor" "$patch"
}

# The release component a branch raises, from its Conventional Branch type.
branch_level() {
  case "$1" in
    feature/* | feat/*) echo minor ;;
    *) echo patch ;;
  esac
}

# The release that branch $1 leads to from the stable version $2.
branch_target() {
  local major minor patch
  IFS=. read -r major minor patch <<< "${2%%-*}"
  case "$(branch_level "$1")" in
    minor) echo "${major}.$((minor + 1)).0" ;;
    patch) echo "${major}.${minor}.$((patch + 1))" ;;
  esac
}

is_prerelease() {
  [[ "$1" == *-* ]]
}

# The beta number of 1.2.3-beta.4, or 0 for a version without one.
beta_number() {
  [[ "$1" =~ -beta\.([0-9]+)$ ]] && echo "${BASH_REMATCH[1]}" || echo 0
}

# Version $1 raised by $2: minor, patch, or beta. A release raise starts its beta
# at 1: 1.2.1-beta.2 minor -> 1.3.0-beta.1; 1.2.0 patch -> 1.2.1-beta.1. beta moves
# only the number: 1.2.1-beta.1 -> 1.2.1-beta.2.
bump_version() {
  local major minor patch release="${1%%-*}"
  IFS=. read -r major minor patch <<< "$release"
  case "$2" in
    minor) echo "${major}.$((minor + 1)).0-beta.1" ;;
    patch) echo "${major}.${minor}.$((patch + 1))-beta.1" ;;
    beta) echo "${release}-beta.$(($(beta_number "$1") + 1))" ;;
  esac
}

output() {
  echo "$1=$2" >> "$GITHUB_OUTPUT"
}

set_identity() {
  git config user.name "github-actions[bot]"
  git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
}

commit_version() {
  set_identity
  git add package.json
  git commit -m "$1"
}

# The commit is pushed to main by the workflow, after every check has passed.
stable() {
  local changed=false sha version tag existing commit

  version="$(current_version)"
  if is_prerelease "$version"; then
    version="${version%%-*}"
    write_version "$version"
    commit_version "chore: set stable version ${version}"
    changed=true
  fi
  sha="$(git rev-parse HEAD)"
  tag="v${version}"

  # A tag on this same commit is left by an earlier attempt and is reused.
  git fetch --force --tags origin
  for existing in $(git tag --list "$tag" "${tag}+*"); do
    commit="$(git rev-list -n 1 "$existing")"
    if [[ "$commit" != "$sha" ]]; then
      echo "::error::${existing} already points to ${commit}; bump the package.json version before releasing another commit."
      exit 1
    fi
  done

  output changed "$changed"
  output sha "$sha"
  output version "$version"
  output tag "$tag"
}

# Each merged pull request into develop publishes the next beta. The release
# component to raise comes from the merged branch type, as named by Conventional Branch
# (https://conventional-branch.github.io):
#   feature/*, feat/*  -> minor
#   anything else      -> patch (bugfix/, fix/, hotfix/, chore/, dependabot/)
# A beta of an equal or higher release is already open, so then only the beta
# number moves: 1.2.1-beta.1 -> 1.2.1-beta.2. Otherwise the release is raised as well:
# 1.2.0 -> 1.2.1-beta.1, 1.2.1-beta.2 -> 1.3.0-beta.1. A major release is not a branch type:
# set it by hand in package.json, such as 2.0.0-beta.1, and it is kept.
# A beta number already released from another commit is skipped; one released
# from this same commit is left by an earlier attempt and is reused.
beta() {
  local changed=false branch main_version current target tag
  git fetch --force --tags origin
  git fetch --no-tags origin main

  branch="${PR_HEAD_REF:-}"
  main_version="$(git show FETCH_HEAD:package.json | read_version)"
  current="$(current_version)"
  target="$(branch_target "$branch" "$main_version")"
  echo "Merged branch: ${branch:-none}; develop ${current}; main ${main_version}."

  if ! is_prerelease "$current" \
    || [[ "$(release_key "$current")" < "$(release_key "$target")" ]]; then
    current="$(bump_version "$current" "$(branch_level "$branch")")"
    changed=true
  fi
  while tag="v${current}" \
    && git show-ref --verify --quiet "refs/tags/${tag}" \
    && [[ "$(git rev-list -n 1 "$tag")" != "$(git rev-parse HEAD)" ]]; do
    current="$(bump_version "$current" beta)"
    changed=true
  done

  if [[ "$changed" == true ]]; then
    write_version "$current"
    commit_version "chore: bump beta version ${current}"
  fi
  output changed "$changed"
  output version "$current"
  output sha "$(git rev-parse HEAD)"
}

# Every stable version keeps a branch, such as release/v1.5.0, at the commit that was
# released, next to its tag. A re-run finds the branch already on this commit and keeps
# it; one on another commit is never moved.
release_branch() {
  local branch sha existing
  branch="release/v$(current_version)"
  sha="$(git rev-parse HEAD)"
  existing="$(git ls-remote --heads origin "refs/heads/${branch}" | cut -f1)"
  if [[ -z "$existing" ]]; then
    git push origin "HEAD:refs/heads/${branch}"
  elif [[ "$existing" != "$sha" ]]; then
    echo "::error::${branch} already points to ${existing}; bump the package.json version before releasing another commit."
    exit 1
  else
    echo "${branch} already points to ${sha}."
  fi
}

# Merges origin/main into the checked out develop. Only package.json can
# conflict, because main takes its code from develop: the stable version of main
# wins when develop has no newer release, such as 1.5.0 over 1.5.0b4, and develop's
# version stays when it already moved on to a newer one, such as 1.6.0b1.
merge_main() {
  local conflicts file main_version develop_version
  main_version="$(git show origin/main:package.json | read_version)"
  develop_version="$(current_version)"
  if git merge origin/main -m "chore: merge main ${main_version} into develop"; then
    return
  fi

  conflicts="$(git diff --name-only --diff-filter=U)"
  for file in $conflicts; do
    if [[ "$file" != "package.json" ]]; then
      git merge --abort
      echo "::error::Merging main into develop conflicts in ${file}. Merge main into develop by hand."
      exit 1
    fi
  done
  for file in $conflicts; do
    git checkout --ours -- "$file"
  done
  if [[ ! "$(release_key "$main_version")" < "$(release_key "$develop_version")" ]]; then
    write_version "$main_version"
  fi
  git add package.json
  git commit --no-edit
}

# main gets a stable version commit and the merges of develop that develop does not
# have, so every release brings main back into develop. The next merge into develop then
# starts the next beta from the stable version. A push that loses a race with another
# push to develop starts again from the new develop.
sync_develop() {
  local attempt
  set_identity
  for attempt in 1 2 3; do
    git fetch --no-tags origin \
      "+refs/heads/main:refs/remotes/origin/main" \
      "+refs/heads/develop:refs/remotes/origin/develop"
    if git merge-base --is-ancestor origin/main origin/develop; then
      echo "develop already has main."
      return
    fi
    git checkout --force --detach origin/develop
    merge_main
    if git push origin HEAD:refs/heads/develop; then
      return
    fi
    echo "::warning::develop changed while main was merged into it (attempt ${attempt} of 3)."
  done
  echo "::error::Could not push main into develop. Merge main into develop by hand."
  exit 1
}

differs_from_main() {
  local main_version pr_version
  git fetch --no-tags origin main
  main_version="$(git show FETCH_HEAD:package.json | read_version)"
  pr_version="$(current_version)"
  if [[ "$pr_version" == "$main_version" ]]; then
    echo "::error::Version ${pr_version} matches main. Bump the version in package.json."
    exit 1
  fi
}

push() {
  if [[ -z "$1" ]]; then
    echo "Usage: version.sh push REF" >&2
    exit 2
  fi
  git push origin "$1"
}

main() {
  case "$1" in
    stable) stable ;;
    beta) beta ;;
    differs-from-main) differs_from_main ;;
    release-branch) release_branch ;;
    sync-develop) sync_develop ;;
    push) push "$2" ;;
    *)
      echo "Unknown command: $1" >&2
      exit 2
      ;;
  esac
}

main "$@"; exit
