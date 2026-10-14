import { defineCourse, mc, sa } from '../authoring.js';

/** Networking: how computers find and talk to each other. */
export const networkingCourse = defineCourse({
  domain: 'networking',
  title: 'Networking: from cables to the web',
  units: [
    {
      slug: 'network-models',
      title: 'Layers and the network model',
      objective: 'Explain why networking is built in layers.',
      exit: 'Names the layers and what each is responsible for.',
      minutes: 25,
      label: 'Network layers',
      explanation:
        'Networks are built in layers so each layer can solve one problem and rely on the one below. A practical view has four layers. The link layer moves bits between devices on the same local network, for example over Ethernet or Wi-Fi. The internet layer, using IP, addresses machines and routes packets across many networks. The transport layer, using TCP or UDP, delivers data between programs and decides how reliable it is. The application layer holds protocols like HTTP, DNS and SMTP. Data is wrapped as it goes down the layers, a process called encapsulation, and unwrapped on the other side. Layering lets you replace Wi-Fi with cable without changing the web.',
      example:
        'Loading a page: HTTP forms the request, TCP splits it into segments and tracks delivery, IP addresses each packet, and Ethernet or Wi-Fi sends the frames to the next device.',
      hint: 'Link, internet, transport, application.',
      points: ['layers each solve one problem', 'link, internet (IP), transport (TCP/UDP), application', 'encapsulation wraps data going down', 'layers can be swapped independently'],
      questions: [
        sa('Which protocol addresses machines and routes packets across networks? (two words)', 'internet protocol', 'IP, the internet protocol'),
        sa('What is the process of wrapping data with a header at each layer called? (one word)', 'encapsulation', 'encapsulation'),
        mc('Which layer carries HTTP and DNS?', 'the application layer', ['the link layer', 'the cable', 'the power supply'], 'applications use these protocols', 'understanding'),
        mc('Why are networks built in layers?', 'each layer solves one problem and can change independently', ['to make them slower', 'to avoid addresses', 'to hide cables'], 'separation of concerns', 'understanding'),
        mc('Which layer decides how reliable delivery between programs is?', 'the transport layer', ['the link layer', 'the application layer', 'none'], 'TCP or UDP', 'application'),
      ],
    },
    {
      slug: 'ip-addressing',
      title: 'IP addresses and subnets',
      objective: 'Read IPv4 addresses and masks and tell public from private addresses.',
      exit: 'Calculates the network and host parts of an address with a CIDR prefix.',
      minutes: 35,
      label: 'IP addressing',
      explanation:
        'An IPv4 address is 32 bits written as four numbers from 0 to 255, such as 192.168.1.20. Part of it identifies the network and the rest identifies the host. A prefix length written after a slash says how many leading bits are the network part: slash 24 means the first 24 bits, so 192.168.1.0/24 holds 256 addresses, of which two are reserved for the network and the broadcast, leaving 254 for hosts. Devices on the same subnet talk directly; others go through a router. Private ranges such as 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16 are not routed on the internet, and NAT lets many private hosts share one public address. IPv6 uses 128 bits to solve address shortage.',
      example:
        'In 192.168.1.20/24 the network is 192.168.1.0 and hosts range from .1 to .254. A device at 192.168.2.5 is on a different subnet, so traffic to it must go through a router.',
      hint: 'The prefix length counts network bits; the rest are host bits.',
      points: ['IPv4 is 32 bits in four numbers', 'slash prefix gives the network size', 'private ranges and NAT', 'IPv6 has 128 bits'],
      questions: [
        sa('How many bits does an IPv4 address have? (number)', '32', '32 bits'),
        sa('What does NAT let many private hosts share? (two words)', 'public address', 'one public address'),
        mc('How many usable host addresses does a /24 network offer?', '254', ['256', '24', '1024'], 'two addresses are reserved', 'application'),
        mc('Which address is private?', '192.168.1.20', ['8.8.8.8', '1.1.1.1', '93.184.216.34'], 'it is in 192.168.0.0/16', 'application'),
        mc('Why was IPv6 created?', 'IPv4 addresses are running out', ['to slow the internet', 'to remove routers', 'to end DNS'], '128 bits give vast space', 'understanding'),
      ],
    },
    {
      slug: 'tcp-udp',
      title: 'TCP, UDP and ports',
      objective: 'Choose between reliable and fast transport and use ports correctly.',
      exit: 'Explains the TCP handshake and when UDP is the better choice.',
      minutes: 30,
      label: 'TCP and UDP',
      explanation:
        'A port number identifies a program on a machine, so one address can serve many services: 80 for HTTP, 443 for HTTPS, 22 for SSH and 53 for DNS. TCP provides a reliable ordered stream. It opens a connection with a three step handshake, numbers the data, acknowledges what arrives, resends what is lost and slows down when the network is congested. UDP just sends independent datagrams with no connection, no ordering and no resending, so it is lighter and faster. Choose TCP when every byte must arrive in order, as for web pages and file transfer, and UDP when speed matters more than perfection, as for live video, voice calls, games and DNS lookups.',
      example:
        'A web browser opens a TCP connection to port 443. A video call sends its audio over UDP because a late packet is useless, and resending it would only add delay.',
      hint: 'Need every byte in order: TCP. Need low delay: UDP.',
      points: ['ports identify programs', 'TCP: handshake, ordered, retransmits', 'UDP: no connection, fast, lossy', 'HTTPS 443, HTTP 80, SSH 22, DNS 53'],
      questions: [
        sa('Which port does HTTPS use by default? (number)', '443', 'port 443'),
        sa('Which transport protocol has no connection and no resending? (one word)', 'UDP', 'UDP'),
        mc('Which protocol suits a live voice call?', 'UDP', ['TCP', 'neither', 'FTP'], 'late data is useless, so skip resending', 'application'),
        mc('What does the TCP handshake do?', 'sets up a connection before data flows', ['encrypts the data', 'finds the DNS name', 'closes the port'], 'three steps to open', 'understanding'),
        mc('Why do ports exist?', 'to tell which program on a machine should receive data', ['to colour packets', 'to store files', 'to speed up cables'], 'many services share one address', 'understanding'),
      ],
    },
    {
      slug: 'dns',
      title: 'DNS: names to addresses',
      objective: 'Follow a DNS lookup and know the common record types.',
      exit: 'Explains resolution, caching and the A, AAAA, CNAME, MX and TXT records.',
      minutes: 30,
      label: 'DNS',
      explanation:
        'People use names but networks use addresses, and DNS translates between them. When your device needs a name it asks a recursive resolver, usually run by your provider. If the answer is not cached, the resolver asks a root server, then the server for the top level domain such as com, then the authoritative server for the domain, which gives the final answer. Every answer carries a time to live that says how long it may be cached, so changes take time to spread. Record types matter: A maps a name to an IPv4 address, AAAA to an IPv6 address, CNAME makes one name an alias of another, MX names the mail servers and TXT holds text such as verification codes.',
      example:
        'Opening example.com: the resolver checks its cache, finds nothing, asks the root and com servers, then the domain authoritative server, which returns an A record. The answer is cached for its time to live.',
      hint: 'Resolver asks, authoritative answers, TTL caches.',
      points: ['DNS maps names to addresses', 'resolver, root, TLD, authoritative', 'TTL controls caching', 'A, AAAA, CNAME, MX, TXT'],
      questions: [
        sa('Which DNS record maps a name to an IPv4 address? (one letter)', 'A', 'an A record'),
        sa('Which value controls how long a DNS answer may be cached? (three letters)', 'TTL', 'time to live'),
        mc('Which record names the mail servers of a domain?', 'MX', ['CNAME', 'AAAA', 'TXT'], 'MX means mail exchange', 'understanding'),
        mc('Why does a DNS change take time to spread?', 'old answers stay cached until their TTL ends', ['cables are slow', 'names are secret', 'routers sleep'], 'caching delays updates', 'understanding'),
        mc('Which server finally gives the authoritative answer?', 'the one responsible for the domain', ['your printer', 'any web browser', 'the keyboard'], 'it owns the records', 'application'),
      ],
    },
    {
      slug: 'http-tls',
      title: 'HTTP and TLS',
      objective: 'Read an HTTP exchange and explain how TLS protects it.',
      exit: 'Describes request and response parts and what HTTPS guarantees.',
      minutes: 30,
      label: 'HTTP and TLS',
      explanation:
        'HTTP is a request and response protocol. A request has a method, a path, headers and sometimes a body; a response has a status code, headers and a body. Headers carry metadata such as content type, cookies and caching rules. HTTP by itself is readable by anyone on the path. TLS, the protocol behind HTTPS, adds three guarantees: confidentiality because the traffic is encrypted, integrity because tampering is detected, and authentication because a certificate signed by a trusted authority proves the server is who it claims. During the TLS handshake the client and server agree on keys, then use fast symmetric encryption for the data. A certificate warning means one of these guarantees failed.',
      example:
        'A browser sends GET /index.html with a Host header and receives 200 with a content type header and the HTML body. Over HTTPS, an attacker on the same Wi-Fi sees only encrypted bytes.',
      hint: 'TLS gives secrecy, integrity and identity.',
      points: ['request: method, path, headers, body', 'response: status, headers, body', 'TLS: confidentiality, integrity, authentication', 'certificates prove identity'],
      questions: [
        sa('What proves to a browser that a server is who it claims to be? (one word)', 'certificate', 'a certificate'),
        sa('Which protocol adds encryption to HTTP? (three letters)', 'TLS', 'TLS'),
        mc('Which is part of an HTTP response?', 'a status code', ['an IP routing table', 'a power cable', 'a MAC filter'], 'responses begin with a status', 'understanding'),
        mc('What does TLS integrity protect against?', 'undetected tampering with the data', ['slow typing', 'weak colours', 'large images'], 'changes are detected', 'understanding'),
        mc('A browser shows a certificate warning. What does it mean?', 'one of the TLS guarantees may have failed', ['the page is faster', 'the cable is loose', 'the DNS is perfect'], 'do not ignore it', 'application'),
      ],
    },
    {
      slug: 'routing-switching',
      title: 'Switching, routing and NAT',
      objective: 'Explain how frames and packets reach their destination.',
      exit: 'Distinguishes switches from routers and describes default gateways.',
      minutes: 30,
      label: 'Switching and routing',
      explanation:
        'Inside one local network a switch forwards frames using MAC addresses, the hardware identifiers of network cards. It learns which device sits on which port and sends frames only where needed. To leave the local network, a device sends packets to its default gateway, which is a router. A router reads the destination IP address, looks it up in its routing table and forwards the packet to the next hop, and each router along the way does the same until the packet arrives. ARP finds the MAC address that matches an IP address on the local network. At home, the router also performs NAT and acts as a firewall. Tools such as traceroute show the hops a packet takes.',
      example:
        'Your laptop at 192.168.1.20 sends a packet to 8.8.8.8. It is not on the local subnet, so the laptop sends it to the gateway 192.168.1.1, and each router forwards it onward until it reaches the destination.',
      hint: 'Switches use MAC addresses; routers use IP addresses.',
      points: ['switch forwards by MAC address', 'router forwards by IP address', 'default gateway is the way out', 'ARP maps IP to MAC; traceroute shows hops'],
      questions: [
        sa('What kind of address does a switch use to forward frames? (one word)', 'MAC', 'the MAC address'),
        sa('What is the device called that a host sends traffic to when the destination is outside its subnet? (two words)', 'default gateway', 'the default gateway'),
        mc('Which device reads the destination IP and chooses the next hop?', 'a router', ['a switch', 'a cable', 'a keyboard'], 'routers connect networks', 'understanding'),
        mc('What does ARP do?', 'finds the MAC address for an IP address on the local network', ['encrypts traffic', 'names websites', 'compresses files'], 'link between IP and MAC', 'understanding'),
        mc('Which tool shows the path packets take to a destination?', 'traceroute', ['cat', 'mkdir', 'sort'], 'it lists each hop', 'application'),
      ],
    },
    {
      slug: 'troubleshooting-security',
      title: 'Troubleshooting and network security',
      objective: 'Diagnose connectivity step by step and apply basic defences.',
      exit: 'Follows a layered troubleshooting method and explains firewalls and VPNs.',
      minutes: 30,
      label: 'Troubleshooting and security',
      explanation:
        'Troubleshoot from the bottom up, or split the path in half. Is the cable or Wi-Fi connected? Do you have an IP address? Can you ping the gateway? Can you ping an outside address by number? Can you resolve a name? Can you reach the service on its port? The first step that fails shows the layer to investigate. Change one thing at a time and write down what you tried. For security, a firewall allows or blocks traffic by address, port and direction, and the default should be to deny and allow only what is needed. A VPN creates an encrypted tunnel to another network. Keep software updated, use strong authentication, and close ports you do not use.',
      example:
        'Pinging 8.8.8.8 works but pinging example.com fails, so connectivity is fine and the fault is name resolution. You check the DNS settings and find a wrong resolver address.',
      hint: 'The first failing step names the layer.',
      points: ['test from the bottom up, one step at a time', 'ping by number then by name separates DNS faults', 'firewalls deny by default', 'VPN is an encrypted tunnel'],
      questions: [
        sa('A ping to a numeric address works but a ping to a name fails. Which service is probably at fault? (three letters)', 'DNS', 'DNS'),
        sa('What should a firewall do by default with traffic that is not explicitly allowed? (one word)', 'deny', 'deny it'),
        mc('How should you troubleshoot?', 'one step at a time, noting each result', ['change everything at once', 'guess and reboot', 'ignore the logs'], 'a method finds the cause', 'application'),
        mc('What does a VPN provide?', 'an encrypted tunnel to another network', ['faster cables', 'free names', 'larger disks'], 'private traffic over a public network', 'understanding'),
        mc('Why close ports you do not use?', 'fewer open doors for attackers', ['to save paper', 'to speed up the monitor', 'to change the colour'], 'reduce attack surface', 'understanding'),
      ],
    },
  ],
});
