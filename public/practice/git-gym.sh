#!/usr/bin/env bash
# Git gym: ten small repositories with a problem, for practising with real Git.
#
#   bash git-gym.sh list         show the rooms
#   bash git-gym.sh start 3      build room 3 (again) and show its task
#   bash git-gym.sh task 3       show the task again
#   bash git-gym.sh check 3      look at your solution
#   bash git-gym.sh project      check the final project; run it inside the project's folder
#
# It only writes inside the folder git-gym, next to this script. It never
# changes your global Git settings, and only "project" uses the network.
set -u

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)" || exit 1
gym="${here:?}/git-gym"
failed=0

names=(
  "The forgotten file"
  "The committed secret"
  "Two titles"
  "The rejected push"
  "The wrong branch"
  "The deleted branch"
  "Five messy commits"
  "The commit that broke it"
  "Undo in public"
  "Rebase and push again"
)

task() {
  case "$1" in
    1) echo 'The last commit has a typo in its message, and the file about.html was forgotten.
Put both right, so that there is still only ONE commit after "Start the site".
The message should be: Add the about page' ;;
    2) echo 'The file .env was committed. Take it out of Git, but keep it in the folder,
and make sure that it cannot be added again. Commit that.
(In real life, you would also replace the key.)' ;;
    3) echo 'Merge the branch feature/subtitle into main. Both changed the title.
The first line of index.html should be: <h1>Corner Shop, fresh every day</h1>' ;;
    4) echo 'Try to push. Someone else was faster. Get their commit, put yours on top
WITHOUT a merge commit, and push. Do not use --force.' ;;
    5) echo 'The two newest commits belong on a new branch named feature/search, not on main.
Move them there. Main should end with "Add the footer".' ;;
    6) echo 'Yesterday there was a branch named feature/export. Someone deleted it.
Find its last commit, "Finish the export", and bring the branch back.' ;;
    7) echo 'You are on feature/cart. Turn its five messy commits into ONE commit with the
message "Add the cart". The files must stay exactly as they are now.' ;;
    8) echo 'bash test.sh fails, and it worked at the commit with the tag good.
Find the commit that broke it with git bisect. Give that commit the tag broken-here,
and go back to main. Tip: git bisect run bash test.sh' ;;
    9) echo 'The commit "Raise the prices" is wrong, and it is on the server already.
Undo it without changing the history, keep everything that came later, and push.' ;;
    10) echo 'You are on feature/menu, and it was pushed already. Main has a new commit.
Rebase your branch onto the newest main. There will be a conflict in menu.txt:
keep both dishes, Salad first and Cake second. Then update the server in a safe way.' ;;
  esac
}

# ── helpers for building ──
commit() { git add -A && git commit -q -m "$1"; }
server() { # a bare repository in the gym plays the part of GitHub
  git init -q --bare "$gym/server-$1.git"
  git --git-dir="$gym/server-$1.git" symbolic-ref HEAD refs/heads/main
  git remote add origin "$gym/server-$1.git"
  git push -q -u origin main 2>/dev/null
}
colleague() { # colleague <room> <message> <file> <text>: someone else pushes to main
  git clone -q "$gym/server-$1.git" "$gym/colleague-$1"
  (
    cd "$gym/colleague-$1" || exit 1
    git config user.name Maya
    git config user.email maya@example.com
    git config commit.gpgsign false
    printf '%b' "$4" > "$3"
    commit "$2"
    git push -q 2>/dev/null
  )
}

build() {
  case "$1" in
    1) echo '<h1>Shop</h1>' > index.html; commit "Start the site"
       echo '<a href="about.html">About</a>' >> index.html; commit "Ad teh about page"
       echo '<h1>About us</h1>' > about.html ;;
    2) echo 'API_KEY=not-a-real-key' > .env; echo 'start();' > app.js; commit "Start the app" ;;
    3) echo '<h1>Shop</h1>' > index.html; commit "Start the site"
       git checkout -q -b feature/subtitle; echo '<h1>Shop, fresh every day</h1>' > index.html; commit "Add a subtitle"
       git checkout -q main; echo '<h1>Corner Shop</h1>' > index.html; commit "Use the full name" ;;
    4) echo 'Soup' > menu.txt; commit "Start the menu"; server 4
       colleague 4 "Add the prices" prices.txt 'Soup 5\n'
       echo 'Tea' > drinks.txt; commit "Add the drinks" ;;
    5) echo 'home' > index.html; commit "Start the site"; echo 'footer' > footer.html; commit "Add the footer"
       echo 'box' > search.html; commit "Add the search box"; echo 'find();' > search.js; commit "Make the search work" ;;
    6) echo 'home' > index.html; commit "Start the site"
       git checkout -q -b feature/export; echo 'rows' > export.js; commit "Start the export"
       echo 'download' >> export.js; commit "Finish the export"
       git checkout -q main; git branch -q -D feature/export ;;
    7) echo 'home' > index.html; commit "Start the site"; git checkout -q -b feature/cart
       for step in "cart" "wip" "fix" "fix again" "really works now"; do echo "$step" >> cart.js; commit "$step"; done ;;
    8) printf '#!/bin/sh\n# the price with tax must be 120\n[ "$(cat price.txt)" = 120 ]\n' > test.sh
       echo 120 > price.txt; commit "Start the shop"; git tag good
       for page in 1 2 3 4 5 6 7 8 9 10 11 12; do
         echo "page $page" > "page-$page.txt"
         if [ "$page" = 8 ]; then echo 20 > price.txt; fi
         commit "Add page $page"
       done ;;
    9) echo '10' > prices.txt; commit "Start the shop"; echo '100' > prices.txt; commit "Raise the prices"
       echo '9 to 5' > hours.txt; commit "Add the opening hours"; server 9 ;;
    10) printf 'Soup\nPasta\n' > menu.txt; commit "Start the menu"; server 10
       git checkout -q -b feature/menu; printf 'Soup\nPasta\nCake\n' > menu.txt; commit "Add a dessert"
       git push -q -u origin feature/menu 2>/dev/null
       colleague 10 "Add a salad" menu.txt 'Soup\nPasta\nSalad\n' ;;
  esac
}

# ── helpers for checking ──
ok() { # ok "what should be true" command…
  local label="$1"; shift
  if "$@" >/dev/null 2>&1; then echo "  ✓ $label"; else echo "  ✗ $label"; failed=1; fi
}
same() { [ "$1" = "$2" ]; }
not() { ! "$@"; }
count() { git rev-list --count "$1" 2>/dev/null; }
subject() { git log -1 --format=%s "$1" 2>/dev/null; }
subjects() { git log --format=%s "$1" 2>/dev/null | tr '\n' '|'; }
has() { git cat-file -e "$1" 2>/dev/null; }
content() { git show "$1" 2>/dev/null; }
straight() { [ -z "$(git rev-list --merges "$1")" ]; }
finished() { # no merge or rebase is waiting
  ! has MERGE_HEAD && [ ! -d "$(git rev-parse --git-path rebase-merge)" ] && [ ! -d "$(git rev-parse --git-path rebase-apply)" ]
}

check() {
  case "$1" in
    1) ok "there are exactly two commits" same "$(count main)" 2
       ok "the message is right" same "$(subject main)" "Add the about page"
       ok "about.html is in the commit" has main:about.html ;;
    2) ok ".env is not in the newest commit" not has main:.env
       ok ".env is still in the folder" test -f .env
       ok "Git ignores .env" git check-ignore -q .env
       ok ".gitignore is committed" has main:.gitignore ;;
    3) ok "the merge is finished" finished
       ok "feature/subtitle is part of main" git merge-base --is-ancestor feature/subtitle main
       ok "the title has both parts" same "$(content main:index.html | head -n 1)" "<h1>Corner Shop, fresh every day</h1>" ;;
    4) git fetch -q
       ok "the server has your commit on top of theirs" same "$(subjects origin/main)" "Add the drinks|Add the prices|Start the menu|"
       ok "the history is a straight line" straight origin/main
       ok "your main is the same as the server" same "$(git rev-parse main)" "$(git rev-parse origin/main)" ;;
    5) ok "main ends with \"Add the footer\"" same "$(subject main)" "Add the footer"
       ok "feature/search has both commits" same "$(subjects main..feature/search)" "Make the search work|Add the search box|" ;;
    6) ok "feature/export exists again" has feature/export
       ok "it has both commits" same "$(subjects main..feature/export)" "Finish the export|Start the export|" ;;
    7) ok "one commit after main" same "$(count main..feature/cart)" 1
       ok "the message is right" same "$(subject feature/cart)" "Add the cart"
       ok "cart.js still has all five lines" same "$(content feature/cart:cart.js | wc -l | tr -d ' ')" 5 ;;
    8) ok "broken-here marks the right commit" same "$(subject broken-here)" "Add page 8"
       ok "the search has ended" not test -f "$(git rev-parse --git-path BISECT_LOG)"
       ok "you are on main" same "$(git rev-parse --abbrev-ref HEAD)" main ;;
    9) git fetch -q
       ok "the price on the server is 10 again" same "$(content origin/main:prices.txt)" 10
       ok "the opening hours are still there" has origin/main:hours.txt
       ok "no commit was removed" same "$(git log --format=%s origin/main | grep -cE '^(Start the shop|Raise the prices|Add the opening hours)$')" 3 ;;
    10) git fetch -q
       ok "the rebase is finished" finished
       ok "your commit is on top of the newest main" same "$(subjects feature/menu)" "Add a dessert|Add a salad|Start the menu|"
       ok "both dishes are there, in order" same "$(content feature/menu:menu.txt | tr '\n' '|')" "Soup|Pasta|Salad|Cake|"
       ok "the server has the new version" same "$(git rev-parse feature/menu)" "$(git rev-parse origin/feature/menu)" ;;
  esac
}

room() { # sets $n, the number of the room
  n="${1:-}"
  [[ "$n" =~ ^([1-9]|10)$ ]] || { echo "Which room? Choose a number from 1 to 10." >&2; exit 1; }
}

case "${1:-list}" in
  list)
    for i in "${!names[@]}"; do printf '%3d  %s\n' "$((i + 1))" "${names[$i]}"; done
    echo
    echo "Begin with: bash git-gym.sh start 1" ;;
  start)
    room "${2:-}"
    # begin again from nothing: only this room, inside the folder git-gym
    rm -rf "${gym:?}/room-${n:?}" "${gym:?}/server-${n:?}.git" "${gym:?}/colleague-${n:?}"
    mkdir -p "$gym/room-$n" && cd "$gym/room-$n" || exit 1
    git init -q && git symbolic-ref HEAD refs/heads/main || exit 1
    # a name and settings for this folder only, so that every computer behaves the same
    git config user.name "Gym"
    git config user.email "gym@example.com"
    git config commit.gpgsign false
    git config tag.gpgsign false
    git config core.autocrlf false
    git config core.hooksPath /dev/null
    build "$n"
    echo "Room $n: ${names[$((n - 1))]}"
    echo
    task "$n"
    echo
    echo "Go there with:  cd \"$gym/room-$n\""
    echo "Then check:     bash \"$here/git-gym.sh\" check $n" ;;
  task) room "${2:-}"; task "$n" ;;
  check)
    room "${2:-}"
    cd "$gym/room-$n" 2>/dev/null || { echo "Build it first: bash git-gym.sh start $n" >&2; exit 1; }
    echo "Room $n: ${names[$((n - 1))]}"
    check "$n"
    echo
    if [ "$failed" = 0 ]; then echo "Solved! Can you do it again without looking anything up?"
    else echo "Not yet. To begin again: bash git-gym.sh start $n"; fi
    exit "$failed" ;;
  project)
    [ -f site/terms.json ] || { echo "Run this inside the folder of your team-glossary." >&2; exit 1; }
    git fetch -q --tags origin 2>/dev/null
    git rev-parse -q --verify origin/main >/dev/null || { echo "There is no origin/main yet. Push your project first." >&2; exit 1; }
    echo "Final project, as it is on GitHub:"
    for f in README.md LICENSE CONTRIBUTING.md .github/pull_request_template.md .github/workflows/test.yml .github/workflows/deploy.yml; do
      ok "$f is there" has "origin/main:$f"
    done
    ok "the README has your address instead of YOU" not git grep -qw YOU origin/main -- README.md
    ok "at least five terms" test "$(content origin/main:site/terms.json | grep -c '"term"')" -ge 5
    ok "no conflict markers are left" not git grep -qE '^(<{7}|>{7}) ' origin/main -- site
    ok "at least five merged pull requests" test "$(git log --format=%s origin/main | grep -cE '\(#[0-9]+\)$|^Merge pull request #')" -ge 5
    ok "version v1.0.0 is tagged" has v1.0.0
    ok "version v1.0.1 is tagged, after the emergency" has v1.0.1
    echo
    echo "Reviews, issues and the live site cannot be seen from here. Check those yourself."
    exit "$failed" ;;
  *) sed -n '2,11p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac
