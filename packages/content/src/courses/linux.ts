import { defineCourse, mc, sa } from '../authoring.js';

/** Linux: working confidently on the command line. */
export const linuxCourse = defineCourse({
  domain: 'linux',
  title: 'Linux: the command line and the system',
  units: [
    {
      slug: 'shell-basics',
      title: 'The shell and navigation',
      objective: 'Move around the file system and look at files from the command line.',
      exit: 'Navigates directories and lists, creates and views files.',
      minutes: 25,
      label: 'Shell basics',
      explanation:
        'The shell is a program that reads the commands you type and runs them. Linux organises files in one tree that starts at the root directory, written as a single slash. pwd prints your current directory, ls lists its contents, and cd changes directory. A path can be absolute, starting from the root, or relative to where you are; dot means the current directory and two dots mean its parent. mkdir creates a directory, touch creates an empty file, cat prints a file, and less lets you scroll through a long one. Pressing the tab key completes names, and the up arrow brings back earlier commands. Use man followed by a command name to read its manual.',
      example:
        'cd /var/log moves to an absolute path. cd .. goes up one level. ls -l shows details for each file. mkdir projects then cd projects creates and enters a new directory.',
      hint: 'pwd to see where you are, ls to look, cd to move.',
      points: ['one tree starting at the root slash', 'pwd, ls, cd', 'absolute versus relative paths', 'tab completes, man explains'],
      questions: [
        sa('Which command prints the directory you are currently in? (one word)', 'pwd', 'pwd'),
        sa('Which command changes the current directory? (one word)', 'cd', 'cd'),
        mc('What do two dots mean in a path?', 'the parent directory', ['the current directory', 'the home folder', 'a hidden file'], 'two dots go up one level', 'understanding'),
        mc('Which command lists the files in a directory?', 'ls', ['rm', 'mv', 'chmod'], 'ls lists', 'application'),
        mc('Where do you read the manual for a command?', 'with man followed by the command name', ['by deleting it', 'on a printed page only', 'with the cd command'], 'man shows the manual page', 'application'),
      ],
    },
    {
      slug: 'files-text',
      title: 'Working with files and text',
      objective: 'Copy, move, delete and search files and their contents.',
      exit: 'Copies, moves and removes files safely and searches text with grep.',
      minutes: 30,
      label: 'Files and text',
      explanation:
        'cp copies files, mv moves or renames them and rm removes them. rm does not use a recycle bin, so a removed file is gone; add the interactive flag when unsure and never run recursive removal with a wildcard you have not checked. Wildcards such as star match many names at once. grep searches inside files for lines matching a pattern, with flags to ignore case or search folders recursively. find searches for files by name, type or age. head and tail show the start and end of a file, and tail with the follow flag watches a log grow. wc counts lines and words. Together these small tools handle most everyday text work.',
      example:
        'grep -ri "timeout" /etc/app searches every file in a folder for the word, ignoring case. tail -f app.log keeps printing new log lines as they arrive.',
      hint: 'rm is permanent; check the wildcard before you press enter.',
      points: ['cp copies, mv moves or renames, rm removes permanently', 'wildcards match many names', 'grep searches text, find searches files', 'head, tail and wc inspect output'],
      questions: [
        sa('Which command searches inside files for lines matching a pattern? (one word)', 'grep', 'grep'),
        sa('Which command renames or moves a file? (one word)', 'mv', 'mv'),
        mc('Why be careful with rm?', 'removed files are not sent to a recycle bin', ['it is very slow', 'it copies files', 'it needs a password always'], 'deletion is permanent', 'application'),
        mc('Which command keeps showing new lines added to a log file?', 'tail -f', ['head -n 1', 'wc -l', 'cat -x'], 'follow mode', 'application'),
        mc('What does the find command do?', 'searches for files by name, type or age', ['searches text inside files only', 'changes passwords', 'installs software'], 'find locates files', 'understanding'),
      ],
    },
    {
      slug: 'pipes-redirection',
      title: 'Pipes and redirection',
      objective: 'Combine small commands into powerful one-line tools.',
      exit: 'Chains commands with pipes and redirects output to files.',
      minutes: 30,
      label: 'Pipes and redirection',
      explanation:
        'Every command has a standard input, a standard output and a standard error. The pipe character sends the output of one command into the input of the next, so small tools combine into pipelines. A single greater-than sign redirects output into a file, replacing its content; two of them append to the file. Error messages travel on a separate stream and can be redirected on their own. The sort command orders lines, uniq collapses repeated neighbours, and cut selects columns, so sort followed by uniq with a count answers many questions about a log. Knowing the streams lets you save results, discard noise and feed any tool from any other.',
      example:
        'cat access.log | cut -d " " -f 1 | sort | uniq -c | sort -rn | head shows the ten addresses that appear most often in a web log.',
      hint: 'Pipe passes output on; arrow writes it to a file.',
      points: ['stdin, stdout, stderr', 'pipe connects commands', 'greater-than overwrites, double appends', 'sort and uniq summarise'],
      questions: [
        sa('Which symbol sends the output of one command into the next? (one word)', 'pipe', 'the pipe symbol'),
        sa('What is the stream called where commands print normal results? (two words)', 'standard output', 'standard output'),
        mc('What does a single greater-than sign do?', 'writes output to a file, replacing its content', ['appends to the file', 'reads from a file', 'deletes the file'], 'overwrite', 'understanding'),
        mc('Which redirect adds to the end of a file?', 'a double greater-than sign', ['a single greater-than sign', 'a pipe', 'a dot'], 'append', 'understanding'),
        mc('To count how often each line occurs, which pair do you combine?', 'sort then uniq with count', ['cd then pwd', 'mv then rm', 'man then less'], 'uniq needs sorted input', 'application'),
      ],
    },
    {
      slug: 'permissions-users',
      title: 'Users, groups and permissions',
      objective: 'Read and change file permissions and understand privilege.',
      exit: 'Interprets a permission string and uses chmod and sudo appropriately.',
      minutes: 35,
      label: 'Permissions',
      explanation:
        'Linux is a multi-user system, and every file has an owner, a group and permissions for three audiences: the owner, the group and everyone else. Each audience can have read, write and execute rights, shown as letters r, w and x in the output of ls -l, and also as numbers where read is 4, write is 2 and execute is 1, so 7 means all three and 5 means read and execute. chmod changes permissions and chown changes the owner. The root user can do anything, so avoid working as root; use sudo to run a single command with elevated rights. Follow the principle of least privilege: give only the access that is needed, and never make a file writable by everyone just to silence an error.',
      example:
        'chmod 750 script.sh gives the owner all rights, the group read and execute, and everyone else nothing. sudo apt update runs one command as root without staying root.',
      hint: 'r=4, w=2, x=1: add them per audience.',
      points: ['owner, group, others', 'read, write, execute = 4, 2, 1', 'chmod changes permissions, chown the owner', 'least privilege; sudo for single commands'],
      questions: [
        sa('Which command changes the permissions of a file? (one word)', 'chmod', 'chmod'),
        sa('Which command runs a single command with administrator rights? (one word)', 'sudo', 'sudo'),
        mc('What number means read, write and execute together?', '7', ['1', '4', '2'], '4 plus 2 plus 1', 'application'),
        mc('What does chmod 640 give the owner?', 'read and write', ['execute only', 'nothing', 'every right including execution'], '6 is read plus write', 'application'),
        mc('Why avoid working as root all the time?', 'one mistake can damage the whole system', ['root is slower', 'root cannot read files', 'it uses more memory'], 'least privilege limits damage', 'understanding'),
      ],
    },
    {
      slug: 'processes',
      title: 'Processes and services',
      objective: 'See what is running, stop what should not be and manage services.',
      exit: 'Lists processes, sends signals and controls a service with systemctl.',
      minutes: 30,
      label: 'Processes',
      explanation:
        'A running program is a process with a number called its process id. ps lists processes and top or htop shows them live with their use of processor and memory. The kill command sends a signal to a process: the default asks it to terminate politely, while signal nine forces it to stop at once without cleanup, so try the polite way first. A command followed by an ampersand runs in the background, and jobs and fg manage background tasks of your shell. Long-running programs are usually services started at boot and controlled by systemd. systemctl status shows whether a service is running, and start, stop, restart and enable control it. Logs are read with journalctl.',
      example:
        'A web service stops responding. systemctl status web shows it failed, journalctl -u web shows the error, and systemctl restart web brings it back.',
      hint: 'Status first, logs second, restart third.',
      points: ['a process has a process id', 'ps and top show processes', 'kill sends signals; force only if needed', 'systemctl and journalctl manage services'],
      questions: [
        sa('Which command shows a live view of processes and their resource use? (one word)', 'top', 'top'),
        sa('Which command shows the logs of systemd services? (one word)', 'journalctl', 'journalctl'),
        mc('What does the default kill signal do?', 'asks the process to terminate politely', ['forces an instant stop', 'restarts the computer', 'deletes the program'], 'graceful termination first', 'understanding'),
        mc('Which command checks whether a service is running?', 'systemctl status', ['ls -l', 'cd service', 'mkdir service'], 'status reports the state', 'application'),
        mc('A service fails after an update. What should you check first?', 'its status and logs', ['the monitor cable', 'the keyboard layout', 'the wallpaper'], 'read the evidence before acting', 'application'),
      ],
    },
    {
      slug: 'packages-network',
      title: 'Packages and basic networking',
      objective: 'Install software and inspect network connectivity.',
      exit: 'Installs a package and diagnoses a connection with ping, curl and ss.',
      minutes: 30,
      label: 'Packages and network',
      explanation:
        'Linux software is installed from repositories with a package manager such as apt on Debian and Ubuntu or dnf on Fedora. update refreshes the list of available packages, install adds one and remove deletes it; installing from trusted repositories keeps software signed and updated. For networking, ip addr shows your addresses, ping tests whether a host answers, curl makes a web request and shows the reply, and ss lists open ports and connections. A basic diagnosis walks outward: is the interface up, can I reach the gateway, can I resolve names, can I reach the service. Firewalls decide what traffic is allowed, so a running service may still be unreachable if its port is blocked.',
      example:
        'sudo apt install nginx adds a web server. curl -I http://localhost checks that it answers. ss -tln confirms that port 80 is listening.',
      hint: 'Diagnose outward: interface, gateway, names, service.',
      points: ['apt or dnf install from repositories', 'ip addr, ping, curl, ss', 'diagnose step by step outward', 'firewalls can block a healthy service'],
      questions: [
        sa('Which command tests whether another host answers? (one word)', 'ping', 'ping'),
        sa('Which command makes a web request from the terminal? (one word)', 'curl', 'curl'),
        mc('What does a package manager do?', 'installs and updates software from repositories', ['edits photos', 'formats the keyboard', 'draws windows'], 'managed, signed software', 'understanding'),
        mc('Which command lists listening ports?', 'ss', ['cp', 'tr', 'ed'], 'ss shows sockets', 'application'),
        mc('A service is running but nobody can reach it. What could be the cause?', 'a firewall blocks its port', ['the file is too small', 'the shell is bash', 'the date is wrong'], 'running is not the same as reachable', 'application'),
      ],
    },
    {
      slug: 'shell-scripting',
      title: 'Shell scripting and automation',
      objective: 'Automate repeated work with safe, readable scripts.',
      exit: 'Writes a script with variables, a loop, a condition and error handling.',
      minutes: 35,
      label: 'Scripting',
      explanation:
        'A shell script is a file of commands that you can run again. It starts with a line naming the interpreter, and the file must be marked executable. Variables are assigned without spaces around the equals sign and read with a dollar sign; quote them so spaces in values do not split them. Conditions use if with tests, loops use for over a list, and the exit status of the last command, zero for success, drives decisions. Make scripts fail loudly by stopping at the first error and on unset variables. Add comments and meaningful names. Schedule scripts with cron, and test them on sample data before pointing them at real files because a script repeats mistakes at speed.',
      example:
        'A backup script sets a folder variable, loops over each file, copies it to a dated directory and exits with an error message if a copy fails. Cron runs it every night at two.',
      hint: 'Quote your variables and stop on the first error.',
      points: ['first line names the interpreter', 'quote variables', 'exit status zero means success', 'cron schedules; test before real data'],
      questions: [
        sa('What tool schedules scripts to run at set times? (one word)', 'cron', 'cron'),
        sa('What exit status number means a command succeeded? (number)', '0', 'zero'),
        mc('Why quote variables in a script?', 'so spaces in values do not split them', ['to make them red', 'to run faster', 'to hide them'], 'unquoted values break on spaces', 'understanding'),
        mc('Why should a script stop at the first error?', 'later steps could do harm on bad results', ['errors are pretty', 'it saves ink', 'it hides the log'], 'fail loudly', 'application'),
        mc('Before pointing a new script at real files you should', 'test it on sample data', ['run it as root', 'delete the backups', 'disable logging'], 'scripts repeat mistakes quickly', 'application'),
      ],
    },
  ],
});
