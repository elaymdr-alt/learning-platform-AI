import { defineCourse, mc, sa } from '../authoring.js';

/** Git and GitHub: tracking changes, working in branches and collaborating through pull requests. */
export const gitAndGithubCourse = defineCourse({
  domain: 'git-and-github',
  title: 'Git and GitHub: version control and collaboration',
  units: [
    {
      slug: 'version-control',
      title: 'Why version control',
      objective: 'Explain what version control gives a project and how Git stores history.',
      exit: 'Describes a commit as a saved snapshot and names three benefits of version control.',
      minutes: 20,
      label: 'Version control',
      explanation:
        'Version control records every change to a project so you can see what changed, who changed it, and why, and so you can go back to any earlier state. Git is a distributed system: every developer has a full copy of the history on their own machine, so most work needs no network. Git stores history as commits. A commit is a snapshot of the tracked files plus a message and a pointer to the commit before it. Because commits are linked this way, the history is a chain you can walk, compare and repair.',
      example:
        'You change a login page and break the site. With Git you run git log to find the last good commit and git restore or git revert to undo the change, instead of searching your files for what you edited.',
      hint: 'A commit is a labelled snapshot, not a list of edits.',
      points: ['history of every change', 'full local copy of the repository', 'a commit is a snapshot with a message', 'commits link to their parent'],
      questions: [
        sa('What do you call a saved snapshot of your project with a message in Git? (one word)', 'commit', 'a commit'),
        sa('Git keeps a full copy of the history on each developer machine. What word describes this kind of system? (one word)', 'distributed', 'distributed version control'),
        mc('What does a commit point back to?', 'the commit before it', ['the next commit', 'the remote server only', 'the working folder name'], 'each commit records its parent', 'understanding'),
        mc('Which is a benefit of version control?', 'you can return to an earlier state', ['files can never conflict', 'code runs faster', 'no backups are ever needed'], 'history makes undo possible', 'understanding'),
        mc('You broke the site with a recent change. What helps you find the last good state?', 'reading the commit history', ['deleting the project', 'copying files by hand', 'restarting the computer'], 'the log shows earlier snapshots', 'application'),
      ],
    },
    {
      slug: 'basic-workflow',
      title: 'The basic workflow: add, commit, status',
      objective: 'Use the three areas of Git and the commands that move changes between them.',
      exit: 'Stages and commits a change and checks the result with status and log.',
      minutes: 30,
      label: 'Basic workflow',
      explanation:
        'Git has three areas. The working directory holds the files you edit. The staging area, also called the index, holds the changes you have chosen for the next commit. The repository holds the committed history. git status shows what is modified and what is staged. git add moves chosen changes to the staging area. git commit records the staged changes as a new commit with a message. git log lists the commits. Staging lets you build small, focused commits instead of saving everything at once.',
      example:
        'You edit two files but only one is ready. git add app.js stages that file, git commit -m "Fix login redirect" records it, and git status still shows the other file as modified.',
      hint: 'Edit, stage with add, then commit; status tells you where you are.',
      points: ['working directory, staging area, repository', 'git add stages changes', 'git commit records staged changes', 'git status and git log show the state'],
      questions: [
        sa('Which command moves a change into the staging area? (one word)', 'add', 'git add'),
        sa('Which command shows which files are modified or staged? (one word)', 'status', 'git status'),
        mc('What does git commit record?', 'the staged changes', ['every file on the disk', 'only the commit message', 'the remote server'], 'only staged changes enter the commit', 'understanding'),
        mc('Why use the staging area?', 'to build small focused commits', ['to upload to GitHub', 'to delete old commits', 'to rename the branch'], 'you choose what goes in', 'understanding'),
        mc('Which command lists the history of commits?', 'git log', ['git push', 'git init', 'git clone'], 'log shows past commits', 'application'),
      ],
    },
    {
      slug: 'branches',
      title: 'Branches and merging',
      objective: 'Work on a separate line of development and bring it back with a merge.',
      exit: 'Creates a branch, commits on it and merges it into the main branch.',
      minutes: 30,
      label: 'Branches',
      explanation:
        'A branch is a movable pointer to a commit, so creating one is cheap and instant. Branches let you work on a feature or a fix without touching the stable main branch. git switch -c feature creates and moves to a new branch. When the work is ready you switch back to main and run git merge feature to combine the histories. If both branches changed the same lines, Git reports a merge conflict and marks both versions in the file; you edit the file to the final text, stage it and commit to finish the merge.',
      example:
        'You create the branch search-box, make three commits, switch to main and merge search-box. If main also changed the same line, you resolve the conflict markers by hand and commit.',
      hint: 'A branch is just a pointer, so branch freely.',
      points: ['a branch is a pointer to a commit', 'git switch -c creates and enters a branch', 'git merge combines branches', 'conflicts are resolved by editing then committing'],
      questions: [
        sa('What is the name for a movable pointer to a commit used to isolate work? (one word)', 'branch', 'a branch'),
        sa('Which command combines the history of one branch into the current one? (one word)', 'merge', 'git merge'),
        mc('Why create a branch for a new feature?', 'to work without disturbing the stable branch', ['to make the repository smaller', 'to avoid committing', 'to hide the work from teammates forever'], 'branches isolate changes', 'understanding'),
        mc('When does a merge conflict occur?', 'both branches changed the same lines', ['a branch has a long name', 'the commit message is empty', 'the network is slow'], 'Git cannot choose between two edits', 'understanding'),
        mc('How do you finish a merge with a conflict?', 'edit the file, stage it and commit', ['delete the repository', 'run git init again', 'rename the branch'], 'resolve then record the result', 'application'),
      ],
    },
    {
      slug: 'remotes',
      title: 'Remotes: clone, push and pull',
      objective: 'Share work through a remote repository on GitHub.',
      exit: 'Clones a repository, pushes a branch and pulls updates from a remote.',
      minutes: 30,
      label: 'Remotes',
      explanation:
        'A remote is another copy of the repository, usually hosted on GitHub. git clone copies a remote repository to your machine and sets it up as the remote named origin. git push uploads your local commits to a remote branch. git fetch downloads new commits without changing your files, while git pull fetches and then merges them into your current branch. If someone else pushed first, your push is rejected until you pull their commits. Pushing is how teammates and tools such as deployments see your work.',
      example:
        'You run git clone to get the project, commit a fix on a branch, run git push -u origin fix-title to publish it, and later git pull on main to receive your teammates updates.',
      hint: 'Push sends your commits out; pull brings others in.',
      points: ['origin is the default remote name', 'clone copies a remote', 'push uploads commits, pull downloads and merges', 'fetch downloads without merging'],
      questions: [
        sa('Which command copies a remote repository to your machine? (one word)', 'clone', 'git clone'),
        sa('What is the default name of the remote created by clone? (one word)', 'origin', 'origin'),
        mc('Which command uploads your local commits to the remote?', 'git push', ['git pull', 'git status', 'git add'], 'push publishes commits', 'understanding'),
        mc('What is the difference between fetch and pull?', 'pull also merges the fetched commits', ['fetch deletes files', 'pull only works offline', 'there is no difference'], 'fetch only downloads', 'understanding'),
        mc('Your push is rejected because a teammate pushed first. What do you do?', 'pull their commits, then push again', ['delete the remote', 'force push at once', 'clone into a new folder'], 'integrate first, then publish', 'application'),
      ],
    },
    {
      slug: 'pull-requests',
      title: 'Pull requests and code review',
      objective: 'Propose a change on GitHub and respond to review.',
      exit: 'Opens a pull request with a clear description and updates it after feedback.',
      minutes: 25,
      label: 'Pull requests',
      explanation:
        'A pull request is a proposal on GitHub to merge one branch into another. It shows the diff, the commits and a conversation. Teammates review the change, leave comments and approve or request changes. Automated checks such as tests can run on the pull request and must pass before merging. A good pull request is small, has a title and description that explain what changed and why, and links the related issue. To address feedback you push more commits to the same branch and the pull request updates itself.',
      example:
        'You push the branch fix-title and open a pull request: "Fix title overflow on mobile". A reviewer asks for a test. You add it, push, the checks pass and the reviewer approves.',
      hint: 'Small pull requests with a clear why get reviewed faster.',
      points: ['a pull request proposes merging a branch', 'reviewers comment and approve', 'checks run automatically', 'push more commits to update it'],
      questions: [
        sa('What does GitHub call a proposal to merge a branch into another? (two words)', 'pull request', 'a pull request'),
        sa('Which part of a pull request shows exactly what lines changed? (one word)', 'diff', 'the diff'),
        mc('How do you respond to review feedback?', 'push more commits to the same branch', ['open a new repository', 'close and forget it', 'rename the main branch'], 'the pull request updates itself', 'understanding'),
        mc('What makes a pull request easier to review?', 'it is small and explains why', ['it changes many unrelated files', 'it has no description', 'it skips the tests'], 'focus and context help reviewers', 'understanding'),
        mc('Why do automated checks run on a pull request?', 'to catch problems before merging', ['to make the diff longer', 'to delete old branches', 'to rename commits'], 'tests protect the main branch', 'application'),
      ],
    },
    {
      slug: 'undoing-changes',
      title: 'Undoing changes safely',
      objective: 'Choose the right command to undo work without losing history.',
      exit: 'Picks between restore, revert and reset for a given situation.',
      minutes: 30,
      label: 'Undoing changes',
      explanation:
        'Git offers several ways to undo, and the right one depends on how far the change has gone. git restore discards edits in your working files that are not committed. git revert makes a new commit that cancels an earlier commit, so shared history stays intact and it is safe on branches others use. git reset moves the branch pointer backwards and can discard commits, so use it only on work you have not shared. git stash saves uncommitted changes aside so you can switch tasks and bring them back later.',
      example:
        'A bad commit is already on main. You run git revert on that commit, which adds a new commit undoing it. You do not reset main, because teammates have already pulled it.',
      hint: 'If others already have the commit, revert; do not rewrite.',
      points: ['restore discards uncommitted edits', 'revert adds a cancelling commit', 'reset rewrites history, avoid on shared work', 'stash parks uncommitted work'],
      questions: [
        sa('Which command creates a new commit that cancels an earlier commit? (one word)', 'revert', 'git revert'),
        sa('Which command parks uncommitted changes aside for later? (one word)', 'stash', 'git stash'),
        mc('A bad commit is already on the shared main branch. What is the safest undo?', 'git revert', ['git reset on main', 'deleting the repository', 'editing the log by hand'], 'revert keeps shared history intact', 'application'),
        mc('Why is git reset risky on shared branches?', 'it rewrites history others already have', ['it is slow', 'it creates conflicts in the editor only', 'it cannot move the pointer'], 'teammates histories would diverge', 'understanding'),
        mc('What does git restore do to an edited, uncommitted file?', 'discards the edits', ['commits the edits', 'pushes the edits', 'renames the file'], 'it returns the file to the last commit', 'understanding'),
      ],
    },
    {
      slug: 'team-workflows',
      title: 'Team workflows and good habits',
      objective: 'Apply branching strategies and commit habits that keep a team productive.',
      exit: 'Writes a clear commit message and follows a feature-branch workflow.',
      minutes: 30,
      label: 'Team workflows',
      explanation:
        'Teams agree on a workflow so work does not collide. In the common feature-branch workflow, main always holds working code, each task gets its own short-lived branch, and changes reach main only through reviewed pull requests. Good commit messages start with a short imperative summary, such as "Add password reset email", and explain why in the body when needed. A gitignore file lists files Git should never track, such as build output and secrets. Never commit passwords or keys: once pushed they must be treated as leaked even if you delete them.',
      example:
        'You branch from main as add-reset-email, commit twice with clear messages, open a pull request, merge after approval and delete the branch. Your gitignore keeps the .env file out of the repository.',
      hint: 'Keep branches short-lived and never commit secrets.',
      points: ['main stays working', 'one short-lived branch per task', 'imperative commit messages that explain', 'gitignore keeps files out; never commit secrets'],
      questions: [
        sa('Which file lists the files Git must never track? (one word)', 'gitignore', 'the gitignore file'),
        sa('In the feature-branch workflow, which branch should always hold working code? (one word)', 'main', 'the main branch'),
        mc('Which commit message is best?', 'Add password reset email', ['stuff', 'fixed things again', 'WIP WIP WIP'], 'a short imperative summary says what changed', 'application'),
        mc('You accidentally pushed a password. What should you do?', 'treat it as leaked and replace it', ['ignore it', 'only delete the file', 'wait for someone to notice'], 'history keeps secrets even after deletion', 'application'),
        mc('Why keep feature branches short-lived?', 'to reduce merge conflicts', ['to save disk space', 'to avoid code review', 'to hide the work'], 'long branches drift away from main', 'understanding'),
      ],
    },
  ],
});
