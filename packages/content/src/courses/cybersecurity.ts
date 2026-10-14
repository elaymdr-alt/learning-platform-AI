import { defineCourse, mc, sa } from '../authoring.js';

/** Cybersecurity: protecting systems and data with sound fundamentals. */
export const cybersecurityCourse = defineCourse({
  domain: 'cybersecurity',
  title: 'Cybersecurity: fundamentals of defence',
  units: [
    {
      slug: 'security-principles',
      title: 'Core security principles',
      objective: 'Apply the CIA triad and basic design principles to a system.',
      exit: 'Names the goal threatened by a given attack and the principle that limits it.',
      minutes: 25,
      label: 'Security principles',
      explanation:
        'Security aims to protect three properties, known as the CIA triad. Confidentiality means only authorised people can read data. Integrity means data is not changed without permission. Availability means the system works when needed. Good designs follow a few principles. Least privilege gives every user and program only the access it needs. Defence in depth stacks several controls so one failure does not mean a breach. Fail securely means errors deny access rather than grant it. Do not rely on secrecy of design alone. Security is about managing risk, which combines how likely a threat is with how much damage it could do, so protect the most valuable assets first.',
      example:
        'A ransomware attack encrypts files and so hits availability. A leaked customer list hits confidentiality. An attacker changing a bank balance hits integrity.',
      hint: 'Ask which of the three properties an attack breaks.',
      points: ['confidentiality, integrity, availability', 'least privilege', 'defence in depth', 'risk is likelihood times impact'],
      questions: [
        sa('Which property means data is not changed without permission? (one word)', 'integrity', 'integrity'),
        sa('Which principle gives users only the access they need? (two words)', 'least privilege', 'least privilege'),
        mc('Ransomware that locks files mainly attacks which property?', 'availability', ['confidentiality', 'integrity only', 'none'], 'users cannot reach their data', 'application'),
        mc('What is defence in depth?', 'several layered controls so one failure is not fatal', ['one very strong wall', 'no controls', 'hiding the design'], 'layering reduces single points of failure', 'understanding'),
        mc('How is risk usually described?', 'likelihood combined with impact', ['colour of the server', 'number of files', 'age of the user'], 'protect high value assets first', 'understanding'),
      ],
    },
    {
      slug: 'threats-attacks',
      title: 'Common threats and attacks',
      objective: 'Recognise the attacks that cause most real incidents.',
      exit: 'Identifies phishing, malware, injection and denial of service and their defences.',
      minutes: 30,
      label: 'Threats and attacks',
      explanation:
        'Most incidents come from a small set of techniques. Phishing tricks a person into giving credentials or running malware, using urgency and a believable sender. Malware is malicious software such as viruses, trojans, ransomware and spyware. Injection attacks, such as SQL injection, send crafted input that changes the meaning of a command. Cross-site scripting runs an attacker script in another user browser. A denial of service attack overwhelms a system with traffic so real users cannot reach it. Credential stuffing reuses passwords leaked elsewhere. Social engineering exploits human trust rather than software flaws. Knowing the common patterns lets you place the right defence in front of each.',
      example:
        'An email claims your account will close in one hour and links to a login page that looks right but sits on the wrong domain. Checking the address and not entering the password stops the phishing attack.',
      hint: 'Urgency and a strange link are phishing warning signs.',
      points: ['phishing targets people', 'malware: virus, trojan, ransomware, spyware', 'injection and cross-site scripting target software', 'denial of service attacks availability'],
      questions: [
        sa('Which attack tricks a person with a fake message into revealing credentials? (one word)', 'phishing', 'phishing'),
        sa('Which type of malware encrypts files and demands payment? (one word)', 'ransomware', 'ransomware'),
        mc('What does a denial of service attack target?', 'availability', ['confidentiality', 'integrity', 'colour'], 'it overwhelms the system', 'understanding'),
        mc('Which sign suggests a phishing email?', 'a demand to act in one hour through an odd link', ['a polite greeting', 'a correct domain you typed yourself', 'no links'], 'urgency and strange addresses', 'application'),
        mc('What is credential stuffing?', 'trying passwords leaked elsewhere on other sites', ['guessing the weather', 'copying a website design', 'removing a virus'], 'reused passwords are dangerous', 'understanding'),
      ],
    },
    {
      slug: 'authentication-passwords',
      title: 'Authentication, passwords and MFA',
      objective: 'Protect accounts with strong, unique credentials and a second factor.',
      exit: 'Explains why a password manager and multi-factor authentication matter.',
      minutes: 30,
      label: 'Accounts and MFA',
      explanation:
        'Most breaches begin with a stolen or guessed credential. A strong password is long, unique for every site and hard to guess; length matters more than odd symbols, and a passphrase of several random words works well. Nobody can remember dozens of unique passwords, so use a password manager. Multi-factor authentication adds a second proof, such as a code from an app, a hardware key or a fingerprint, so a stolen password alone is not enough. Hardware keys also resist phishing. Prefer app or key based codes over text messages, which can be intercepted. Services should store only salted slow hashes of passwords and lock or slow repeated failed attempts.',
      example:
        'You reuse one password on a forum and your email. The forum is breached, and attackers try the same password on your email. With multi-factor authentication enabled on the email they are still blocked.',
      hint: 'Unique, long, in a manager, plus a second factor.',
      points: ['length and uniqueness beat complexity', 'use a password manager', 'MFA adds a second proof', 'hardware keys resist phishing'],
      questions: [
        sa('What tool lets you keep a different strong password for every site? (two words)', 'password manager', 'a password manager'),
        sa('What does MFA stand for? (three words)', 'multi-factor authentication', 'multi factor authentication'),
        mc('Why is reusing a password dangerous?', 'one breach exposes every account that shares it', ['it is slower to type', 'sites forbid it', 'it expires'], 'attackers try leaked passwords elsewhere', 'application'),
        mc('Which second factor resists phishing best?', 'a hardware security key', ['a code read aloud by phone', 'a reused password', 'a security question'], 'it checks the real site', 'understanding'),
        mc('Which password is stronger?', 'a long passphrase of random words', ['password1', 'the pet name', 'your birth year'], 'length and randomness', 'application'),
      ],
    },
    {
      slug: 'cryptography-basics',
      title: 'Cryptography basics',
      objective: 'Tell hashing, symmetric and asymmetric encryption apart and use each correctly.',
      exit: 'Chooses the right primitive for storing passwords, protecting files and signing data.',
      minutes: 35,
      label: 'Cryptography',
      explanation:
        'Cryptography offers different tools for different jobs. A hash function turns data into a fixed length fingerprint that cannot be reversed; it is used to check integrity and, with salt and a slow algorithm, to store passwords. Symmetric encryption uses one secret key to both lock and unlock, and is fast, so it protects bulk data, but the key must be shared safely. Asymmetric encryption uses a pair: a public key anyone may have and a private key kept secret. It solves key exchange and enables digital signatures, where the private key signs and the public key verifies. In practice protocols combine them, as TLS does. Never invent your own algorithm; use well reviewed libraries and keep keys out of source code.',
      example:
        'To send a large file safely, you encrypt it with a fast symmetric key and then encrypt that key with the recipient public key. Only the recipient private key can recover it.',
      hint: 'Hash to fingerprint, symmetric for speed, asymmetric for exchange and signatures.',
      points: ['hash: one way fingerprint', 'symmetric: one shared key, fast', 'asymmetric: public and private keys', 'never roll your own cryptography'],
      questions: [
        sa('Which kind of function produces a fixed length fingerprint that cannot be reversed? (one word)', 'hash', 'a hash function'),
        sa('In asymmetric cryptography, which key must be kept secret? (one word)', 'private', 'the private key'),
        mc('Which approach uses one shared secret key for locking and unlocking?', 'symmetric encryption', ['hashing', 'public signing', 'compression'], 'fast but needs safe key sharing', 'understanding'),
        mc('What is a digital signature made with?', 'the private key, checked with the public key', ['the public key, checked by anyone with the same key', 'a hash alone', 'a password'], 'proves who signed', 'understanding'),
        mc('Why should you not design your own encryption algorithm?', 'well reviewed libraries are far safer', ['it is illegal everywhere', 'it is always faster', 'computers refuse it'], 'subtle flaws go unnoticed', 'application'),
      ],
    },
    {
      slug: 'secure-development',
      title: 'Secure software development',
      objective: 'Prevent the most common web vulnerabilities while writing code.',
      exit: 'Applies input validation, output encoding, parameterised queries and dependency hygiene.',
      minutes: 35,
      label: 'Secure development',
      explanation:
        'Most vulnerabilities come from a few mistakes. Treat all input as untrusted and validate it. Use parameterised queries to prevent SQL injection. Encode output for the place it is shown to prevent cross-site scripting. Check authorisation on every request, since broken access control is the most common flaw in web applications. Keep secrets such as keys and passwords out of the repository and load them from the environment or a secret store. Use well maintained dependencies and update them, because known flaws in libraries are a common way in. Add security checks to the build, review code for risky patterns and log security events without logging secrets. The OWASP Top 10 lists the issues to learn first.',
      example:
        'A comment form stores whatever text it receives. When the page shows comments, it encodes them, so a script tag typed by an attacker appears as harmless text instead of running.',
      hint: 'Validate in, encode out, check access, patch dependencies.',
      points: ['validate input, encode output', 'parameterised queries', 'authorisation on every request', 'keep secrets out of code; update dependencies'],
      questions: [
        sa('Which vulnerability lets an attacker run a script in another user browser? (three words)', 'cross-site scripting', 'cross site scripting or XSS'),
        sa('Which list names the most critical web application risks, published by a foundation? (one word)', 'OWASP', 'the OWASP Top 10'),
        mc('How do you prevent SQL injection?', 'use parameterised queries', ['join strings into the query', 'hide the database name', 'trust the user'], 'parameters are data, not code', 'application'),
        mc('Where should an API key be stored?', 'in the environment or a secret store, not the repository', ['in the source code', 'in the page HTML', 'in a public gist'], 'secrets in git leak', 'application'),
        mc('Why keep dependencies updated?', 'known flaws in old libraries are a common way in', ['updates remove all code', 'old versions are faster always', 'it changes the colours'], 'patching closes known holes', 'understanding'),
      ],
    },
    {
      slug: 'network-system-hardening',
      title: 'Hardening systems and networks',
      objective: 'Reduce the attack surface of servers and networks.',
      exit: 'Applies patching, minimal services, firewalls, backups and logging.',
      minutes: 30,
      label: 'Hardening',
      explanation:
        'Hardening means making a system harder to attack by removing what it does not need. Install security updates promptly, because attackers exploit known flaws within days. Run only the services you need and close every other port. Use a firewall with a default deny rule, restrict administrative access to trusted addresses and use keys rather than passwords for remote login. Give each service its own low-privilege account. Encrypt sensitive data at rest and in transit. Keep tested backups, ideally one offline copy, since backups are the best defence against ransomware. Collect logs centrally and watch for failed logins and unusual activity. Segment networks so a compromised machine cannot reach everything.',
      example:
        'A new server is installed with only SSH and the web service enabled, key based login, automatic security updates, a firewall allowing ports 22 and 443, and nightly backups copied to a separate location.',
      hint: 'Less exposed, patched, monitored, and recoverable.',
      points: ['patch quickly', 'minimal services and default deny firewall', 'keys instead of passwords for remote login', 'tested backups, logs and segmentation'],
      questions: [
        sa('What is the process of reducing a system attack surface by removing unneeded features called? (one word)', 'hardening', 'hardening'),
        sa('What is the best defence against ransomware that destroys your files? (one word)', 'backups', 'tested backups'),
        mc('Why close ports and stop services you do not use?', 'each one is a possible way in', ['they use paper', 'they slow the monitor', 'they change the logs colour'], 'smaller attack surface', 'understanding'),
        mc('Why use keys rather than passwords for remote login?', 'keys are far harder to guess or steal by brute force', ['keys are shorter to type', 'passwords are illegal', 'keys need no security'], 'strong cryptographic proof', 'application'),
        mc('What is the purpose of network segmentation?', 'a compromised machine cannot reach everything', ['to make cables longer', 'to speed up email', 'to avoid firewalls'], 'limits the blast radius', 'understanding'),
      ],
    },
    {
      slug: 'incident-response',
      title: 'Incident response and awareness',
      objective: 'Respond calmly and methodically when something goes wrong.',
      exit: 'Follows the phases of incident response and builds personal security habits.',
      minutes: 25,
      label: 'Incident response',
      explanation:
        'Incidents will happen, so prepare. Incident response has phases: preparation, detection, containment, eradication, recovery and lessons learned. First notice that something is wrong through alerts or reports. Contain the problem by isolating the affected machine or account so it cannot spread, but do not destroy evidence. Eradicate the cause, for example remove malware or close the hole, then recover systems from known good backups and confirm they behave. Afterwards write a blameless review of what happened and what will change. Know whom to tell and keep contact details ready. Personal habits matter too: report suspicious messages, lock your screen, update devices and never paste secrets into chats.',
      example:
        'An employee clicks a phishing link. The account is disabled and the laptop isolated, the password is reset and sessions revoked, the malware is removed, and the team learns to check sender addresses.',
      hint: 'Contain first, preserve evidence, learn after.',
      points: ['preparation, detection, containment, eradication, recovery, lessons', 'isolate without destroying evidence', 'restore from good backups', 'blameless review'],
      questions: [
        sa('Which phase of incident response stops the problem from spreading? (one word)', 'containment', 'containment'),
        sa('What kind of review looks at what happened without blaming individuals? (one word)', 'blameless', 'a blameless review'),
        mc('What should you avoid while containing an incident?', 'destroying evidence', ['isolating the machine', 'telling the right people', 'writing notes'], 'evidence explains the cause', 'application'),
        mc('How do you recover a system after malware?', 'restore from known good backups and verify', ['ignore it', 'reuse the infected files', 'turn off logging'], 'return to a trusted state', 'application'),
        mc('Which personal habit improves security?', 'reporting suspicious messages', ['sharing passwords', 'disabling updates', 'pasting secrets into chats'], 'early reports limit damage', 'understanding'),
      ],
    },
  ],
});
