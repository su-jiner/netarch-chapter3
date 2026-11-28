export type Lang = 'zh' | 'en'
export type Bi = { zh: string; en: string }

export type LayerId =
  | 'application'
  | 'presentation'
  | 'session'
  | 'transport'
  | 'network'
  | 'datalink'
  | 'physical'

export type OsiLayer = {
  id: LayerId
  number: number
  name: Bi
  short: Bi
  pdu: Bi
  summary: Bi
  functions: Bi[]
  protocols: string[]
  devices: Bi
  address: Bi
  analogy: Bi
  exam: Bi
  animation: Bi
}

export type TcpIpLayer = {
  id: 'application' | 'transport' | 'internet' | 'interface'
  number: number
  name: Bi
  short: Bi
  pdu: Bi
  summary: Bi
  functions: Bi[]
  protocols: string[]
  osi: LayerId[]
}

export type EncapsulationStep = {
  id: 'data' | 'segment' | 'packet' | 'frame' | 'bits'
  layer: LayerId
  name: Bi
  pdu: Bi
  added: Bi
  purpose: Bi
  fields: string[]
}

export type ComparisonRow = {
  aspect: Bi
  osi: Bi
  tcpip: Bi
}

export type QuizQuestion = {
  id: string
  question: Bi
  options: Bi[]
  answer: number
  explanation: Bi
}

const bi = (zh: string, en: string): Bi => ({ zh, en })

export const osiLayers: OsiLayer[] = [
  {
    id: 'application',
    number: 7,
    name: bi('应用层', 'Application layer'),
    short: bi('应用', 'Application'),
    pdu: bi('报文 / 应用数据', 'Message / application data'),
    summary: bi(
      '直接面向用户业务，为应用进程提供访问网络的窗口。',
      'The window between user applications and the network, providing network services to application processes.',
    ),
    functions: [
      bi('提供网页、文件、邮件、域名解析、远程登录等网络服务。', 'Provides web, file, mail, name-resolution and remote-login services.'),
      bi('定义应用进程之间交换报文的格式与交互规则。', 'Defines message formats and interaction rules between application processes.'),
      bi('把用户请求翻译成下层可以承载的数据，但不关心底层如何传输。', 'Turns user requests into data the lower layers can carry, without caring how it is transported.'),
    ],
    protocols: ['HTTP / HTTPS', 'DNS', 'SMTP / POP3 / IMAP', 'FTP', 'SSH / Telnet', 'SNMP'],
    devices: bi('应用网关、代理服务器、客户端与服务端软件', 'Application gateway, proxy, client and server software'),
    address: bi('域名 / URL、应用进程标识', 'Domain name / URL, application process identity'),
    analogy: bi('办事大厅的服务窗口：用户只在这里提出业务请求。', 'A service counter: users bring their requests here and do not need to know the back office.'),
    exam: bi(
      '应用层 PDU 常称“报文”；HTTP 默认 80、HTTPS 443、DNS 53。注意：端口号虽然由应用协议约定，端口寻址本身属于传输层。',
      'The application PDU is usually called a message. HTTP defaults to 80, HTTPS to 443 and DNS to 53. Port numbers are agreed by applications, but port addressing belongs to the transport layer.',
    ),
    animation: bi(
      '浏览器发出 HTTP 请求，DNS 先把域名解析成 IP，服务器返回响应。',
      'A browser sends an HTTP request; DNS resolves the name to an IP address and the server returns a response.',
    ),
  },
  {
    id: 'presentation',
    number: 6,
    name: bi('表示层', 'Presentation layer'),
    short: bi('表示', 'Presentation'),
    pdu: bi('数据', 'Data'),
    summary: bi(
      '处理数据的表示形式，让不同系统“说同一种语言”。',
      'Handles how data is represented so different systems can understand each other.',
    ),
    functions: [
      bi('编码与解码：ASCII、Unicode、UTF-8 等字符集转换。', 'Encoding and decoding: ASCII, Unicode and UTF-8 character-set conversion.'),
      bi('压缩与解压缩，减少传输的数据量。', 'Compression and decompression to reduce the volume of data sent.'),
      bi('加密与解密，为上层数据提供机密性保护。', 'Encryption and decryption to protect data confidentiality for upper layers.'),
      bi('格式转换，例如文本、图片、音视频的表示格式协商。', 'Format translation, such as negotiating text, image, audio and video representations.'),
    ],
    protocols: ['TLS / SSL', 'JPEG / MPEG / GIF', 'ASCII / Unicode', 'MIME', 'gzip'],
    devices: bi('无独立设备，通常由主机协议栈或应用库实现', 'No dedicated device; implemented by the host stack or application libraries'),
    address: bi('无独立地址，按数据语法 / 格式区分', 'No dedicated address; identified by data syntax / format'),
    analogy: bi('翻译官：把一种语言转换成对方能听懂的语言，内容含义不变。', 'An interpreter: converts one representation into another without changing the meaning.'),
    exam: bi(
      '表示层关注“语法”而不是“语义”；加密、压缩在 OSI 中归表示层，但 TCP/IP 把它们并入应用层实现。',
      'Presentation is about syntax, not semantics. In OSI, encryption and compression live here; TCP/IP folds them into the application layer.',
    ),
    animation: bi(
      '同一段文字先编码成字节，再压缩、加密；接收端按相反顺序解密、解压、解码。',
      'Text is encoded to bytes, compressed and encrypted; the receiver decrypts, decompresses and decodes in reverse.',
    ),
  },
  {
    id: 'session',
    number: 5,
    name: bi('会话层', 'Session layer'),
    short: bi('会话', 'Session'),
    pdu: bi('会话数据 / 报文', 'Session data / message'),
    summary: bi(
      '建立、维护和终止会话，管理“谁在什么时候说、说到哪里”。',
      'Establishes, maintains and ends sessions: who may speak, when, and from which checkpoint.',
    ),
    functions: [
      bi('建立、维持和释放应用进程之间的会话。', 'Establishes, maintains and releases sessions between application processes.'),
      bi('对话控制：单工、半双工、全双工，协调收发节奏。', 'Dialogue control: simplex, half-duplex and full-duplex coordination.'),
      bi('同步与检查点：长传输中断后可以从检查点恢复。', 'Synchronisation and checkpoints so a long transfer can resume after interruption.'),
      bi('会话恢复与令牌管理，避免双方同时抢占发言权。', 'Session recovery and token management to prevent both sides from speaking at once.'),
    ],
    protocols: ['RPC', 'NetBIOS', 'SIP', 'PPTP', 'SOCKS'],
    devices: bi('无独立设备，由主机软件 / 会话服务实现', 'No dedicated device; implemented by host software or a session service'),
    address: bi('会话标识 / Session ID', 'Session identifier / Session ID'),
    analogy: bi('会议主持人：控制发言顺序，并在会议纪要上做书签，断线后可继续。', 'A meeting host: controls the speaking order and bookmarks the minutes so the meeting can resume.'),
    exam: bi(
      '会话层管理会话，不负责端到端可靠传输；TCP/IP 没有独立的会话层，相关功能并入应用层。',
      'The session layer manages sessions, not end-to-end reliability. TCP/IP has no separate session layer; related functions move into the application layer.',
    ),
    animation: bi(
      '两端建立会话、轮流持有发言令牌；中途设置检查点，中断后从检查点继续。',
      'Two endpoints establish a session and pass a speaking token; a checkpoint lets them resume after an interruption.',
    ),
  },
  {
    id: 'transport',
    number: 4,
    name: bi('传输层', 'Transport layer'),
    short: bi('传输', 'Transport'),
    pdu: bi('TCP 报文段 / UDP 数据报', 'TCP segment / UDP datagram'),
    summary: bi(
      '提供进程到进程的端到端传输，把数据分段、复用并可靠地交付。',
      'Provides process-to-process, end-to-end delivery: segmentation, multiplexing and reliable transport.',
    ),
    functions: [
      bi('端口寻址与复用 / 分用：让一台主机上的多个进程共享网络。', 'Port addressing and multiplexing / demultiplexing: many processes share one host network stack.'),
      bi('分段与重组：把大块数据切成适合网络传输的段。', 'Segmentation and reassembly: split large data into transport-sized pieces.'),
      bi('连接建立、维护与释放；TCP 通过三次握手建立连接。', 'Connection setup, maintenance and release; TCP uses a three-way handshake.'),
      bi('可靠传输：确认、重传、排序、去重；UDP 则提供无连接尽力交付。', 'Reliable transfer with ACKs, retransmission, ordering and deduplication; UDP offers connectionless best-effort delivery.'),
      bi('流量控制与拥塞控制，避免发送方压垮接收方或网络。', 'Flow and congestion control so a sender does not overwhelm the receiver or the network.'),
    ],
    protocols: ['TCP', 'UDP', 'SCTP'],
    devices: bi('主要在主机的传输层实现；防火墙 / 网关可检查端口', 'Implemented mainly in the host transport layer; firewalls / gateways may inspect ports'),
    address: bi('端口号（0–65535）', 'Port number (0–65535)'),
    analogy: bi('快递员把包裹送到具体房间：IP 负责楼栋，端口负责房间。', 'A courier delivering to a specific room: IP finds the building, the port finds the room.'),
    exam: bi(
      'TCP 面向连接、可靠、字节流；UDP 无连接、尽最大努力、开销小。传输层是“端到端 / 进程到进程”，网络层是“主机到主机”。',
      'TCP is connection-oriented, reliable and byte-stream; UDP is connectionless, best-effort and lightweight. Transport is process-to-process; network is host-to-host.',
    ),
    animation: bi(
      '一条数据流被切成带序号的分段，接收端逐个确认并按序号重组；端口标签把数据交给正确进程。',
      'A data stream is split into numbered segments, acknowledged one by one and reassembled in order; port tags hand data to the right process.',
    ),
  },
  {
    id: 'network',
    number: 3,
    name: bi('网络层', 'Network layer'),
    short: bi('网络', 'Network'),
    pdu: bi('分组 / 数据包', 'Packet / datagram'),
    summary: bi(
      '用逻辑地址和路由选择，把分组从源主机跨越多个网络送到目的主机。',
      'Uses logical addressing and routing to move packets from source host to destination host across multiple networks.',
    ),
    functions: [
      bi('逻辑寻址：用 IP 地址标识主机和网络，而不是物理 MAC 地址。', 'Logical addressing: identifies hosts and networks with IP addresses rather than physical MAC addresses.'),
      bi('路由选择：根据路由表为分组选择下一跳。', 'Routing: chooses the next hop for a packet using a routing table.'),
      bi('分组转发：路由器逐跳转发，TTL 递减防止环路。', 'Packet forwarding: each router forwards hop by hop; TTL decreases to prevent loops.'),
      bi('分片与重组：不同链路 MTU 不一致时拆分分组。', 'Fragmentation and reassembly when link MTUs differ.'),
      bi('差错报告与拥塞控制：ICMP 报告不可达、超时等问题。', 'Error reporting and congestion control: ICMP reports unreachable hosts and timeouts.'),
    ],
    protocols: ['IP / IPv4 / IPv6', 'ICMP', 'IGMP', 'ARP', 'RIP / OSPF / BGP'],
    devices: bi('路由器、三层交换机、三层网关', 'Router, layer-3 switch, layer-3 gateway'),
    address: bi('IP 地址（逻辑地址）', 'IP address (logical address)'),
    analogy: bi('跨城市的邮政系统：根据目的地选择下一站，而不关心具体门牌。', 'An intercity postal system: chooses the next city based on the destination, not the house door.'),
    exam: bi(
      '网络层 PDU 是分组 / 数据包；路由器工作在网络层；IP 提供无连接、尽最大努力交付。ARP 做 IP→MAC 的解析，位于网络层与链路层边界。',
      'The network PDU is a packet; routers work at layer 3; IP is connectionless and best-effort. ARP resolves IP to MAC at the network/link boundary.',
    ),
    animation: bi(
      '分组从主机出发，经过多个路由器；每跳查路由表、TTL 减一，最终到达目的网络。',
      'A packet leaves the host and crosses several routers; each hop consults a routing table and decrements TTL until it reaches the destination network.',
    ),
  },
  {
    id: 'datalink',
    number: 2,
    name: bi('数据链路层', 'Data link layer'),
    short: bi('链路', 'Data link'),
    pdu: bi('帧（Frame）', 'Frame'),
    summary: bi(
      '把网络层分组封装成帧，在相邻节点之间可靠地传输，并管理共享介质。',
      'Encapsulates network packets into frames, moves them between adjacent nodes and manages shared media.',
    ),
    functions: [
      bi('成帧与帧同步：用帧头、帧尾界定一个完整的数据单元。', 'Framing and frame synchronisation: frame delimiters mark a complete unit of data.'),
      bi('物理寻址：用 MAC 地址标识同一链路上的网卡。', 'Physical addressing: MAC addresses identify NICs on the same link.'),
      bi('差错检测：用 CRC / FCS 发现传输错误；必要时重传。', 'Error detection with CRC / FCS; retransmission when required.'),
      bi('介质访问控制：CSMA/CD、CSMA/CA 等协调共享信道。', 'Medium access control: CSMA/CD, CSMA/CA and similar methods coordinate a shared channel.'),
      bi('流量控制与链路管理，保证相邻节点之间的节奏匹配。', 'Flow control and link management keep adjacent nodes in step.'),
    ],
    protocols: ['Ethernet / IEEE 802.3', 'PPP', 'HDLC', 'Wi-Fi 802.11 MAC', 'VLAN 802.1Q', 'STP'],
    devices: bi('交换机、网桥、网卡（NIC）', 'Switch, bridge, network interface card (NIC)'),
    address: bi('MAC 地址（物理地址）', 'MAC address (physical address)'),
    analogy: bi('同城快递按门牌号把包裹送到邻居，并检查包装有没有损坏。', 'A local courier delivers to a neighbour by street address and checks the parcel for damage.'),
    exam: bi(
      '数据链路层 PDU 是帧；交换机 / 网桥工作在第二层；CRC 只能检测错误，不能纠正错误。MAC 地址只在本链路有效。',
      'The data-link PDU is a frame; switches and bridges work at layer 2; CRC detects but does not correct errors. MAC addresses are meaningful only on the local link.',
    ),
    animation: bi(
      '一个帧带着源 / 目的 MAC、数据和 FCS 进入交换机；交换机查表转发，接收端用 FCS 校验。',
      'A frame carrying source / destination MAC, data and FCS enters a switch; the switch forwards by table and the receiver checks the FCS.',
    ),
  },
  {
    id: 'physical',
    number: 1,
    name: bi('物理层', 'Physical layer'),
    short: bi('物理', 'Physical'),
    pdu: bi('比特（Bit）', 'Bit'),
    summary: bi(
      '在传输介质上发送原始比特流，定义接口的机械、电气、功能和过程特性。',
      'Transmits raw bits over a medium and defines the mechanical, electrical, functional and procedural characteristics of the interface.',
    ),
    functions: [
      bi('比特传输：把 0 / 1 转换成电信号、光信号或无线电波。', 'Bit transmission: converts 0 / 1 into electrical, optical or radio signals.'),
      bi('编码与调制：曼彻斯特编码、NRZ、QAM 等，保证收发同步。', 'Encoding and modulation: Manchester, NRZ, QAM and others keep transmitter and receiver synchronised.'),
      bi('定义介质与接口：双绞线、光纤、同轴电缆、RJ-45、光纤接口。', 'Defines media and interfaces: twisted pair, fibre, coax, RJ-45 and optical connectors.'),
      bi('规定速率、距离、拓扑与引脚定义。', 'Specifies rates, distances, topologies and pin assignments.'),
    ],
    protocols: ['RS-232', 'V.35', 'RJ-45', '10BASE-T / 100BASE-TX', '1000BASE-T', 'DSL', 'Fibre standards'],
    devices: bi('中继器、集线器、线缆、连接器、网卡物理接口', 'Repeater, hub, cable, connector, NIC physical interface'),
    address: bi('无独立地址，只传输比特', 'No dedicated address; raw bits only'),
    analogy: bi('道路和铁路本身：不关心车里装什么，只负责把车送到下一站。', 'The road or railway itself: it does not care what the vehicle carries, only that it reaches the next stop.'),
    exam: bi(
      '物理层 PDU 是比特；中继器和集线器工作在物理层；物理层不识别帧、MAC 或 IP。注意“传输介质”属于物理层，而不是链路层。',
      'The physical PDU is a bit; repeaters and hubs work at layer 1; layer 1 does not understand frames, MAC or IP. Transmission media belong to the physical layer, not the data-link layer.',
    ),
    animation: bi(
      '0 / 1 比特流被编码成波形，沿着线缆或光纤传输；接收端按同样的时钟恢复比特。',
      'A 0 / 1 bit stream is encoded into a waveform and sent over cable or fibre; the receiver recovers the bits using the same clock.',
    ),
  },
]

export const tcpIpLayers: TcpIpLayer[] = [
  {
    id: 'application',
    number: 4,
    name: bi('应用层', 'Application layer'),
    short: bi('应用', 'Application'),
    pdu: bi('报文 / 数据', 'Message / data'),
    summary: bi(
      'TCP/IP 的最高层，直接为应用提供 HTTP、DNS、邮件、文件等服务，并合并了 OSI 的会话层、表示层和应用层。',
      'The top TCP/IP layer provides HTTP, DNS, mail and file services directly to applications, folding OSI session, presentation and application together.',
    ),
    functions: [
      bi('提供面向用户的网络应用协议。', 'Provides user-facing network application protocols.'),
      bi('处理会话管理、数据表示、加密压缩等上层功能。', 'Handles session management, data representation, encryption and compression.'),
      bi('定义应用进程之间的请求 / 响应交互。', 'Defines request / response interactions between application processes.'),
    ],
    protocols: ['HTTP / HTTPS', 'DNS', 'SMTP / POP3 / IMAP', 'FTP', 'SSH', 'SNMP'],
    osi: ['application', 'presentation', 'session'],
  },
  {
    id: 'transport',
    number: 3,
    name: bi('传输层', 'Transport layer'),
    short: bi('传输', 'Transport'),
    pdu: bi('TCP 报文段 / UDP 数据报', 'TCP segment / UDP datagram'),
    summary: bi(
      '负责端到端的进程通信，提供 TCP 的可靠连接或 UDP 的轻量无连接传输。',
      'Provides end-to-end process communication: reliable TCP connections or lightweight connectionless UDP.',
    ),
    functions: [
      bi('端口寻址与复用 / 分用。', 'Port addressing and multiplexing / demultiplexing.'),
      bi('分段、重组、确认、重传与排序。', 'Segmentation, reassembly, acknowledgement, retransmission and ordering.'),
      bi('流量控制、拥塞控制与连接管理。', 'Flow control, congestion control and connection management.'),
    ],
    protocols: ['TCP', 'UDP', 'SCTP'],
    osi: ['transport'],
  },
  {
    id: 'internet',
    number: 2,
    name: bi('网际层', 'Internet layer'),
    short: bi('网际', 'Internet'),
    pdu: bi('分组 / 数据包', 'Packet / datagram'),
    summary: bi(
      '用 IP 地址和路由把分组跨网络转发，是 TCP/IP 的“寻址与选路”核心。',
      'Forwards packets across networks using IP addresses and routing — the addressing and path-selection core of TCP/IP.',
    ),
    functions: [
      bi('IP 逻辑寻址与分组转发。', 'IP logical addressing and packet forwarding.'),
      bi('路由选择与拥塞 / 差错报告。', 'Routing, congestion and error reporting.'),
      bi('分片与重组，适配不同链路 MTU。', 'Fragmentation and reassembly across differing link MTUs.'),
    ],
    protocols: ['IP / IPv4 / IPv6', 'ICMP', 'IGMP', 'ARP', 'RIP / OSPF / BGP'],
    osi: ['network'],
  },
  {
    id: 'interface',
    number: 1,
    name: bi('网络接口层', 'Network interface layer'),
    short: bi('接口', 'Interface'),
    pdu: bi('帧 / 比特', 'Frame / bit'),
    summary: bi(
      '对应 OSI 的物理层和数据链路层，负责把 IP 分组封装成帧并在具体介质上发送。',
      'Maps to OSI physical and data-link layers: encapsulates IP packets into frames and sends them over a specific medium.',
    ),
    functions: [
      bi('成帧、MAC 寻址、差错检测。', 'Framing, MAC addressing and error detection.'),
      bi('介质访问控制与物理传输。', 'Medium access control and physical transmission.'),
      bi('连接具体网络硬件：以太网、Wi-Fi、PPP 等。', 'Interfaces with concrete hardware: Ethernet, Wi-Fi, PPP and more.'),
    ],
    protocols: ['Ethernet', 'Wi-Fi / 802.11', 'PPP', 'HDLC', 'ARP'],
    osi: ['datalink', 'physical'],
  },
]

export const encapsulationSteps: EncapsulationStep[] = [
  {
    id: 'data',
    layer: 'application',
    name: bi('应用层：产生数据', 'Application: create data'),
    pdu: bi('应用数据 / 报文', 'Application data / message'),
    added: bi('无', 'None'),
    purpose: bi('用户真正要传输的内容，例如 HTTP 请求、邮件正文、文件块。', 'The payload the user actually wants to send: an HTTP request, mail body or file block.'),
    fields: ['DATA'],
  },
  {
    id: 'segment',
    layer: 'transport',
    name: bi('传输层：分段并加端口', 'Transport: segment and add ports'),
    pdu: bi('报文段 / 数据报', 'Segment / datagram'),
    added: bi('TCP / UDP 首部：源端口、目的端口、序号、校验和', 'TCP / UDP header: source port, destination port, sequence number, checksum'),
    purpose: bi('让接收端把数据交给正确的进程，并支持可靠传输或轻量传输。', 'Lets the receiver hand data to the right process and supports reliable or lightweight transport.'),
    fields: ['TCP/UDP', 'Ports', 'Seq', 'DATA'],
  },
  {
    id: 'packet',
    layer: 'network',
    name: bi('网络层：加 IP 首部', 'Network: add the IP header'),
    pdu: bi('分组 / 数据包', 'Packet / datagram'),
    added: bi('IP 首部：源 IP、目的 IP、TTL、协议号', 'IP header: source IP, destination IP, TTL, protocol number'),
    purpose: bi('让分组跨网络寻址和路由，被逐跳转发到目的主机。', 'Enables logical addressing and routing so the packet can cross networks hop by hop.'),
    fields: ['IP', 'TCP/UDP', 'DATA'],
  },
  {
    id: 'frame',
    layer: 'datalink',
    name: bi('数据链路层：加 MAC 与 FCS', 'Data link: add MAC and FCS'),
    pdu: bi('帧', 'Frame'),
    added: bi('帧头：目的 / 源 MAC；帧尾：FCS 校验', 'Frame header: destination / source MAC; trailer: FCS'),
    purpose: bi('在同一链路上找到下一台设备，并检测传输错误。', 'Finds the next device on the local link and detects transmission errors.'),
    fields: ['MAC', 'IP', 'TCP/UDP', 'DATA', 'FCS'],
  },
  {
    id: 'bits',
    layer: 'physical',
    name: bi('物理层：变成比特流', 'Physical: turn into bits'),
    pdu: bi('比特', 'Bit'),
    added: bi('无协议首部；进行编码 / 调制', 'No protocol header; encoding / modulation'),
    purpose: bi('把整个帧转换成电、光或无线信号，沿介质发送。', 'Converts the whole frame into electrical, optical or radio signals for the medium.'),
    fields: ['01010110…'],
  },
]

export const comparisonRows: ComparisonRow[] = [
  {
    aspect: bi('层数', 'Layers'),
    osi: bi('7 层：应用、表示、会话、传输、网络、数据链路、物理', '7: application, presentation, session, transport, network, data link, physical'),
    tcpip: bi('4 层：应用、传输、网际、网络接口', '4: application, transport, internet, network interface'),
  },
  {
    aspect: bi('来源与定位', 'Origin and role'),
    osi: bi('ISO 提出的理论参考模型，强调“应该怎样分层”', 'An ISO theoretical reference model: how layers should be organised'),
    tcpip: bi('ARPANET / DoD 实践中形成的协议族，强调“互联网怎样工作”', 'A protocol suite born from ARPANET / DoD practice: how the Internet actually works'),
  },
  {
    aspect: bi('会话 / 表示层', 'Session / presentation'),
    osi: bi('独立两层，分别管理会话与数据表示', 'Two separate layers for sessions and data representation'),
    tcpip: bi('没有独立两层，相关功能并入应用层', 'No separate layers; functions are folded into the application layer'),
  },
  {
    aspect: bi('网络接口', 'Network interface'),
    osi: bi('物理层 + 数据链路层分开定义', 'Physical and data-link layers are defined separately'),
    tcpip: bi('合并为网络接口层，直接面向具体链路技术', 'Combined into one network-interface layer tied to concrete link technologies'),
  },
  {
    aspect: bi('协议关系', 'Protocol relationship'),
    osi: bi('通用参考框架，不绑定具体协议', 'A general framework, not tied to a specific protocol'),
    tcpip: bi('以 IP / TCP / UDP 等协议为中心，是事实标准', 'Centred on IP / TCP / UDP and is the de facto standard'),
  },
  {
    aspect: bi('适用场景', 'Best use'),
    osi: bi('教学、分层分析、协议设计与排障', 'Teaching, layered analysis, protocol design and troubleshooting'),
    tcpip: bi('真实互联网、工程部署、产品实现', 'The real Internet, engineering deployment and product implementation'),
  },
  {
    aspect: bi('记忆方式', 'Memory hook'),
    osi: bi('像一张“网络地图”，职责清晰、层数完整', 'A network map: complete and clearly separated'),
    tcpip: bi('像一张“行驶路线”，合并上层、直接可用', 'A driving route: merged upper layers, ready to use'),
  },
]

export const quizQuestions: QuizQuestion[] = [
  {
    id: 'q1',
    question: bi('哪一层负责逻辑寻址和路由选择？', 'Which layer handles logical addressing and routing?'),
    options: [bi('物理层', 'Physical layer'), bi('数据链路层', 'Data link layer'), bi('网络层', 'Network layer'), bi('传输层', 'Transport layer')],
    answer: 2,
    explanation: bi(
      '网络层用 IP 地址进行逻辑寻址，并通过路由表选择下一跳。',
      'The network layer uses IP addresses for logical addressing and selects the next hop from a routing table.',
    ),
  },
  {
    id: 'q2',
    question: bi('“帧（Frame）”是在哪一层形成的？', 'At which layer is a “frame” formed?'),
    options: [bi('应用层', 'Application layer'), bi('传输层', 'Transport layer'), bi('网络层', 'Network layer'), bi('数据链路层', 'Data link layer')],
    answer: 3,
    explanation: bi(
      '数据链路层把网络层分组封装成帧，并加入 MAC 地址和 FCS 校验。',
      'The data-link layer encapsulates a network packet into a frame, adding MAC addresses and an FCS.',
    ),
  },
  {
    id: 'q3',
    question: bi('TCP/IP 的应用层大致对应 OSI 的哪些层？', 'Which OSI layers does the TCP/IP application layer roughly correspond to?'),
    options: [bi('仅应用层', 'Application only'), bi('会话层 + 表示层 + 应用层', 'Session + presentation + application'), bi('传输层 + 网络层', 'Transport + network'), bi('物理层 + 数据链路层', 'Physical + data link')],
    answer: 1,
    explanation: bi(
      'TCP/IP 没有独立的会话层和表示层，把它们与应用层合并。',
      'TCP/IP has no separate session or presentation layer; those functions are merged into the application layer.',
    ),
  },
  {
    id: 'q4',
    question: bi('数据从应用层向下封装，正确的顺序是？', 'Which order is correct when data is encapsulated downward?'),
    options: [
      bi('数据 → 报文段 → 分组 → 帧 → 比特', 'Data → segment → packet → frame → bits'),
      bi('数据 → 帧 → 分组 → 报文段 → 比特', 'Data → frame → packet → segment → bits'),
      bi('比特 → 帧 → 分组 → 报文段 → 数据', 'Bits → frame → packet → segment → data'),
      bi('报文段 → 数据 → 帧 → 分组 → 比特', 'Segment → data → frame → packet → bits'),
    ],
    answer: 0,
    explanation: bi(
      '应用数据在传输层变成报文段，在网络层变成分组，在数据链路层变成帧，最后在物理层变成比特。',
      'Application data becomes a segment at transport, a packet at network, a frame at data link and finally bits at physical.',
    ),
  },
  {
    id: 'q5',
    question: bi('交换机主要工作在 OSI 的哪一层？', 'At which OSI layer does a switch primarily operate?'),
    options: [bi('物理层', 'Physical layer'), bi('数据链路层', 'Data link layer'), bi('网络层', 'Network layer'), bi('传输层', 'Transport layer')],
    answer: 1,
    explanation: bi(
      '交换机根据 MAC 地址转发帧，属于数据链路层设备；路由器才主要工作在网络层。',
      'A switch forwards frames by MAC address and is a data-link device; a router primarily works at the network layer.',
    ),
  },
]

export const learningObjectives: Bi[] = [
  bi('理解分层设计思想：每层向上提供服务，向下使用服务。', 'Understand layered design: each layer serves the layer above and uses the layer below.'),
  bi('掌握网络协议的三要素：语法、语义、时序。', 'Master the three elements of a network protocol: syntax, semantics and timing.'),
  bi('掌握 OSI 七层的功能、PDU、典型协议与设备。', 'Know the functions, PDUs, protocols and devices of all seven OSI layers.'),
  bi('理解 TCP/IP 四层模型及其与 OSI 的对应关系。', 'Understand the four-layer TCP/IP model and how it maps to OSI.'),
  bi('能完整描述数据的封装与解封装过程。', 'Describe the complete encapsulation and decapsulation process.'),
]

export const qualityGoals: Bi[] = [
  bi('系统思维：遇到网络问题时，按层定位而不是凭感觉猜测。', 'Systems thinking: locate network problems layer by layer instead of guessing.'),
  bi('规范意识：理解标准与协议的重要性，尊重互操作规则。', 'Standards awareness: value standards and protocols and respect interoperability.'),
  bi('协作意识：网络中每个层、每台设备都依赖彼此，排障需要分工与沟通。', 'Collaboration: every layer and device depends on others; troubleshooting needs teamwork.'),
]
