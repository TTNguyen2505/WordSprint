# Git Workflow and Jira Integration Standards

This document defines branch naming, commit message conventions, Jira
integration, and collaboration through GitHub Pull Requests (PRs).

The workflow uses **short-lived task branches created from `main` and
merged directly back into `main`**. Each Jira task should normally be
implemented in its own branch and reviewed through a PR.

In the examples, `<KEY>` is the Jira project key, such as `OOP`. Replace
it with the actual project key.

## 1. Branch Naming Standards

### 1.1. Branch name format

``` text
<type>/<KEY>-<task-number>-<short-description>
```

Use lowercase kebab-case for the description.

### 1.2. Branch types

  --------------------------------------------------------------------------------------
  Branch type             Purpose                 Example
  ----------------------- ----------------------- --------------------------------------
  `feature`               Develop a new feature   `feature/OOP-12-add-player-movement`

  `bugfix`                Fix a bug               `bugfix/OOP-15-fix-null-pointer`

  `refactor`              Refactor the codebase   `refactor/OOP-18-simplify-game-loop`

  `docs`                  Update documentation    `docs/OOP-21-update-readme`

  `chore`                 Maintenance,            `chore/OOP-25-configure-ci`
                          configuration, or
                          tooling work
  --------------------------------------------------------------------------------------

### 1.3. Rules

-   Every task branch must include its Jira project key and task number.
-   Use lowercase kebab-case for the description.
-   Keep branch names concise and descriptive.
-   Do not use spaces or unnecessary special characters.
-   Create a separate branch for each task.
-   Create task branches from the latest `main` branch.
-   Do not create permanent integration branches for epics. Related
    tasks are organized in Jira; each task is integrated into `main`
    through its own PR.

## 2. Switching Branches and Managing Uncommitted Changes

Use `git switch` to change branches:

``` bash
git switch <branch-name>
```

If you have uncommitted changes and need to switch branches, temporarily
save them with `git stash`:

``` bash
git stash
git switch <branch-name>
```

After returning to your task branch, restore the changes:

``` bash
git stash pop
```

Commit changes when they are in a suitable state to be recorded. Avoid
mixing unrelated task changes in the same branch.

## 3. Commit Message Standards

### 3.1. Format

``` text
[<KEY>-<task-number>] <type>(<scope>): <short-description>
```

Where:

-   `<KEY>-<task-number>` is the Jira issue key.
-   `<type>` describes the kind of change.
-   `<scope>` identifies the affected component or area. It is optional
    when unnecessary.
-   `<short-description>` briefly describes the change.

### 3.2. Commit types

  -----------------------------------------------------------------------
  Type                                Meaning
  ----------------------------------- -----------------------------------
  `feat`                              Add a new feature.

  `fix`                               Fix a bug.

  `refactor`                          Restructure code without changing
                                      externally observable behavior.

  `docs`                              Add or update documentation.

  `style`                             Change formatting or code style
                                      without changing logic.

  `perf`                              Improve performance.

  `chore`                             Perform maintenance, configuration,
                                      or tooling work.

  `test`                              Add or update tests.
  -----------------------------------------------------------------------

### 3.3. Scope

The scope should identify the affected component, for example: `ui`,
`viewmodel`, `model`, `service`, `gameplay`, or `build`.

Choose short, consistent scope names that match the project's structure.

### 3.4. Commit message examples

``` text
[OOP-12] feat(gameplay): add player movement
[OOP-15] fix(viewmodel): handle null player state
[OOP-18] refactor(game-loop): simplify update logic
[OOP-21] docs: update project README
[OOP-25] chore(build): configure CI workflow
```

### 3.5. Jira integration with Smart Commits

If the project uses Jira Smart Commits, commit messages may include Jira
commands to log work, update issue status, or add comments. The
supported syntax depends on the project's Jira configuration.

Examples:

``` text
[OOP-12] #comment Implemented player movement
[OOP-12] #time 2h Implement player movement
[OOP-12] #transition In Progress Implement player movement
```

Only use Smart Commit commands supported and enabled by the project's
Jira configuration.

## 4. Rebase and Conflict Resolution

Before opening a PR, update your task branch with the latest `main`
branch:

``` bash
git fetch origin
git switch <your-task-branch>
git rebase origin/main
```

If conflicts occur:

1.  Open the files reported by Git as conflicted.

2.  Edit the files to resolve each conflict and remove the conflict
    markers.

3.  Mark the resolved files:

    ``` bash
    git add <resolved-file>
    ```

4.  Continue the rebase:

    ``` bash
    git rebase --continue
    ```

5.  If you need to cancel the rebase and return to the state before it
    started:

    ``` bash
    git rebase --abort
    ```

**Important:** Do not rebase a shared branch that other team members are
using unless the team has explicitly coordinated it. Rebasing changes
commit history. If you have already pushed your task branch and then
rebase it, you may need to update the remote branch with
`--force-with-lease`, if permitted by the team's policy. Do not use
plain `--force`.

## 5. Merge Strategy

Use **Squash and Merge** for task PRs targeting `main`, unless the
repository maintainers have established a different policy.

Squash and Merge combines the commits from a task branch into one commit
on `main`. This keeps the main branch history concise and makes each
merged PR correspond to one commit.

Before merging:

-   Ensure the PR has the required approvals.
-   Ensure required CI checks pass.
-   Ensure the task branch is up to date with `main`, according to
    repository policy.
-   Use a squash commit message that follows the project's commit
    message convention and references the Jira issue.

Example squash commit message:

``` text
[OOP-20] feat(gameplay): implement gameplay view model and countdown timer
```

After the PR is merged, delete the task branch.

## 6. Pull Request Standards

When creating a Pull Request on GitHub:

- Set the **base branch** to `main`.
- Set the **compare branch** to your task branch.
- Complete the PR template so reviewers can identify the Jira task, its parent epic, the change, and the required verification.
- Link the Jira task and, when applicable, its parent epic.
- Include a related GitHub issue if the project tracks GitHub issues in parallel.
- Describe how the change was tested.
- Respond to review comments and update the PR as needed.

Use the following template:

```markdown
## Jira Tracking
- **Jira Task:** [OOP-XX](https://your-domain.atlassian.net/browse/OOP-XX)
- **Parent Epic:** [OOP-YY](https://your-domain.atlassian.net/browse/OOP-YY) <!-- Optional: remove if not applicable -->
- **Related GitHub Issue:** N/A <!-- Or Closes #123 if tracking GitHub issues in parallel -->

## Description
<!-- Briefly summarize what changes were made and why. -->


## Type of Change
<!-- Check [x] all applicable options -->
- [ ] `feat`: New feature (React UI, Qt desktop shell, or C++/SQLite functionality)
- [ ] `fix`: Bug fix in the React frontend, Qt/C++ application, or local data handling
- [ ] `refactor`: Code refactoring without changing behavior
- [ ] `perf`: Performance improvement (frontend rendering, Qt WebEngine, or SQLite)
- [ ] `docs`: Documentation updates (LaTeX report, README, or technical docs)
- [ ] `chore`: Build, tooling, assets, or formatting updates (pnpm, Vite, CMake, or Qt)
- [ ] `!` BREAKING CHANGE (changes that alter existing APIs or architecture)

## Visual Changes (React / QML)
<!-- Attach before/after screenshots or a short demo clip for React or QML changes. Write N/A for backend or logic-only tasks. -->
- *N/A*

## Validation
<!-- List the exact checks run and their results. Use N/A when a check is unrelated to this change. -->
- Frontend (`cd frontend`): `pnpm lint`, `pnpm format:check`, `pnpm build` — *N/A*
- Desktop app (repository root): `cmake --build build --config Release` — *N/A*
- C++/QML formatting (`clang-format` / `qmlformat`, when applicable) — *N/A*
- SQLite or gameplay checks (when applicable) — *N/A*

## Checklist
<!-- Check [x] all items before requesting a review -->
- [ ] **PR Title** follows the Jira convention: `[OOP-XX] <type>(<scope>): <description>` (e.g., `[OOP-13] feat(ui): build design system tokens`)
- [ ] Rebased onto the latest `main` branch prior to pushing
- [ ] React/JavaScript and CSS changes pass the applicable pnpm lint and format checks
- [ ] C++ and QML changes follow the applicable `clang-format` and `qmlformat` conventions
- [ ] Applicable frontend and/or Qt desktop builds were run and their results are recorded above
- [ ] No new compiler warnings, browser console errors, QML warnings, or SQLite/data-integrity issues introduced
```
## 7. Daily Workflow

### Step 1. Update the local `main` branch

Fetch the latest remote references and fast-forward your local `main`:

``` bash
git fetch origin
git switch main
git pull --ff-only origin main
```

### Step 2. Create a branch for the Jira task

Create a new task branch from the updated `main`:

``` bash
git switch -c feature/<KEY>-<task-number>-<short-description>
```

Use the appropriate branch type, such as `bugfix`, `refactor`, `docs`,
or `chore`, when the task is not a feature.

### Step 3. Implement the task

-   Focus on the assigned Jira task.
-   Keep all changes related to that task on the same branch.
-   Avoid including unrelated changes.

### Step 4. Review changes before committing

Inspect the working tree and review both unstaged and staged changes:

``` bash
git status
git diff
git diff --staged
```

### Step 5. Commit changes

Stage the relevant files and create a commit using the agreed format:

``` bash
git add <file-or-directory>
git commit -m "[<KEY>-<task-number>] feat(<scope>): <description>"
```

### Step 6. Rebase onto the latest `main`

Before opening the PR, incorporate the latest changes from `main`:

``` bash
git fetch origin
git rebase origin/main
```

Resolve any conflicts and continue the rebase as described in Section 4.

### Step 7. Push the task branch

Push the branch to the remote repository:

``` bash
git push -u origin <branch-name>
```

If you have rebased a branch that was already pushed, follow the team's
policy. If permitted, use:

``` bash
git push --force-with-lease
```

### Step 8. Open a Pull Request targeting `main`

Create a PR on GitHub with:

-   Base branch: `main`
-   Compare branch: your task branch
-   A descriptive title and completed PR template
-   A link to the relevant Jira issue
-   Testing details and any relevant screenshots

Request review from the appropriate team members.

### Step 9. Merge and clean up

After approval and successful required checks:

1.  Squash and Merge the PR into `main`.
2.  Delete the remote task branch.
3.  Update your local `main` before starting another task.
4.  Check the Jira issue and update its status according to the
    project's process.

## 8. Workflow Summary

The standard branch lifecycle is:

``` text
main
  |
  | create task branch
  v
feature/<KEY>-<task-number>-<description>
  |
  | implement, commit, and rebase onto latest main
  v
Pull Request (base: main)
  |
  | review and CI checks
  v
Squash and Merge
  |
  v
main
  |
  | delete task branch
  v
Ready for the next task
```

Every task is integrated directly into `main` through a reviewed PR.
There is no intermediate epic or integration branch in this workflow.
