import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Bi, Lang } from './data/chapter3'

export type LanguageMode = 'system' | Lang

const STORAGE_KEY = 'netarch.language-mode'

const bi = (zh: string, en: string): Bi => ({ zh, en })

export const ui = {
  skip: bi('跳到主要内容', 'Skip to content'),
  brand: {
    aria: bi('NetArch 第 3 章首页', 'NetArch Chapter 3 home'),
    word: bi('netarch', 'netarch'),
    subtitle: bi('第 03 章 · 网络体系结构', 'Chapter 03 · Network Architecture'),
  },
  language: {
    label: bi('语言', 'Language'),
    auto: bi('自动', 'Auto'),
    zh: bi('中文', '中文'),
    en: bi('English', 'English'),
    aria: bi('界面语言：跟随系统、中文或 English', 'Interface language: system, Chinese or English'),
    systemHint: bi('默认跟随系统语言', 'Follows system language by default'),
  },
  nav: {
    overview: bi('章节导览', 'Overview'),
    osi: bi('OSI 七层', 'OSI Seven'),
    encapsulation: bi('数据封装', 'Encapsulation'),
    tcpip: bi('TCP/IP', 'TCP/IP'),
    check: bi('知识自测', 'Self-check'),
    cta: bi('开始自测', 'Check yourself'),
    share: bi('分享', 'Share'),
    shareAria: bi('分享本章预览链接', 'Share this chapter’s preview links'),
    primaryAria: bi('主导航', 'Primary navigation'),
    openMenu: bi('打开菜单', 'Open menu'),
    closeMenu: bi('关闭菜单', 'Close menu'),
    note: bi('第 03 章 · 交互式网络体系结构学习页', 'Chapter 03 · Interactive network architecture study page'),
  },
  hero: {
    eyebrow: bi('第 03 章 / 网络体系结构', 'Chapter 03 / Network Architecture'),
    title: bi(
      '七层模型，\n一条数据包，\n讲清网络如何协作。',
      'Seven layers.\nOne packet.\nSee how networks cooperate.',
    ),
    lead: bi(
      '从分层设计与网络协议，到 OSI 七层、TCP/IP 四层和逐层封装：把第 3 章的知识点连成一张可以点、可以看、可以动手演示的网络地图。',
      'From layered design and protocols to the OSI seven-layer model, the TCP/IP stack and layer-by-layer encapsulation — an interactive map of Chapter 3 you can click, watch and step through.',
    ),
    primary: bi('探索 OSI 七层', 'Explore all seven layers'),
    secondary: bi('看一次完整封装', 'Watch a packet get encapsulated'),
    meta: [
      bi('3.1 分层与协议', '3.1 Layering & protocols'),
      bi('3.2 OSI 七层', '3.2 OSI seven layers'),
      bi('3.3 TCP/IP 四层', '3.3 TCP/IP four layers'),
      bi('3.4 模型比较', '3.4 Model comparison'),
    ],
    stats: [
      bi('OSI 层', 'OSI layers'),
      bi('TCP/IP 层', 'TCP/IP layers'),
      bi('封装阶段', 'Encapsulation stages'),
    ],
    console: {
      title: bi('数据包旅程', 'Packet transit'),
      hint: bi('点击任意层检查职责', 'Click any layer to inspect its role'),
      live: bi('实时演示', 'Live demo'),
      current: bi('当前层', 'Current layer'),
      pdu: bi('PDU', 'PDU'),
      header: bi('本层新增', 'Added here'),
      play: bi('暂停演示', 'Pause demo'),
      pause: bi('播放演示', 'Play demo'),
      sender: bi('发送端封装', 'Sender encapsulation'),
      receiver: bi('接收端解封装', 'Receiver decapsulation'),
      note: bi('数据每经过一层，就多一层“信封”。', 'Each layer adds another envelope around the data.'),
    },
  },
  overview: {
    eyebrow: bi('3.1 / 体系结构总览', '3.1 / Architecture overview'),
    title: bi('把整章装进一张网络地图', 'The whole chapter, on one network map'),
    lead: bi(
      '网络体系结构不是一堆名词，而是一种“把复杂通信拆开”的方法：分层负责分工，协议负责规则，接口负责衔接。',
      'Network architecture is not a list of terms. It is a way to decompose complex communication: layers divide the work, protocols define the rules and interfaces connect the pieces.',
    ),
    briefTitle: bi('章首导读', 'Chapter brief'),
    brief: bi(
      '一台主机要发出一条消息，背后可能同时发生编码、分段、寻址、选路、成帧和信号传输。没有任何一层能独自完成全部工作。第 3 章用分层模型把这件事拆成可理解、可实现、可排障的若干层。',
      'A single message may trigger encoding, segmentation, addressing, routing, framing and signalling at the same time. No layer can do the whole job alone. Chapter 3 uses layered models to make this understandable, implementable and debuggable.',
    ),
    objectivesTitle: bi('学习目标', 'Learning objectives'),
    qualityTitle: bi('素质目标', 'Professional habits'),
    cards: [
      {
        eyebrow: '3.1.1',
        title: bi('分层设计', 'Layered design'),
        text: bi(
          '把通信拆成若干层，每层只解决一类问题；上层使用下层服务，同层之间按协议对话。',
          'Split communication into layers, each solving one class of problem. Upper layers use lower-layer services; peer layers talk through protocols.',
        ),
        tag: bi('分工', 'Division of work'),
      },
      {
        eyebrow: '3.1.2',
        title: bi('网络协议', 'Network protocol'),
        text: bi(
          '协议是对等层之间的通信规则：语法规定格式，语义规定含义，时序规定顺序与节奏。',
          'A protocol is the rule set between peer layers: syntax defines format, semantics define meaning and timing defines order and pace.',
        ),
        tag: bi('规则', 'Rules'),
      },
      {
        eyebrow: '3.2 / 3.3',
        title: bi('体系结构', 'Architecture'),
        text: bi(
          'OSI 给出七层参考框架，TCP/IP 给出互联网实际使用的四层协议栈；两者共同描述“网络如何协作”。',
          'OSI provides the seven-layer reference framework; TCP/IP provides the four-layer stack the Internet actually uses. Together they describe how networks cooperate.',
        ),
        tag: bi('模型', 'Models'),
      },
    ],
    layering: {
      title: bi('为什么分层？', 'Why layers?'),
      lead: bi(
        '把“两个主机同层之间的逻辑对话”和“同一主机相邻层的服务调用”分开看，分层的思想就清楚了。',
        'Separate two ideas: peer layers on different hosts speak logically, while adjacent layers on one host provide services. That is the heart of layering.',
      ),
      peer: bi('对等通信', 'Peer dialogue'),
      service: bi('服务调用', 'Service chain'),
      hostA: bi('主机 A / 发送端', 'Host A / sender'),
      hostB: bi('主机 B / 接收端', 'Host B / receiver'),
      peerNote: bi('同层之间用协议进行逻辑通信，数据并不真的“飞”过去。', 'Peer layers communicate logically through a protocol; the data does not literally fly sideways.'),
      serviceNote: bi('每一层只使用下层提供的服务，并向上层提供服务。', 'Each layer uses the service below and provides a service above.'),
      media: bi('物理介质', 'Physical medium'),
      logical: bi('逻辑通信', 'Logical link'),
      serviceArrow: bi('服务', 'Service'),
    },
    protocol: {
      title: bi('协议的三个要素', 'Three elements of a protocol'),
      lead: bi('同样叫“协议”，至少要同时规定格式、含义和顺序。', 'A protocol must define format, meaning and order at the same time.'),
      syntax: bi('语法', 'Syntax'),
      syntaxText: bi('字段怎么排、用什么编码、报文多长。', 'How fields are arranged, encoded and sized.'),
      semantics: bi('语义', 'Semantics'),
      semanticsText: bi('每个字段是什么意思，收到后要做什么。', 'What each field means and what to do on receipt.'),
      timing: bi('时序', 'Timing'),
      timingText: bi('谁先发、何时回、超时怎么办。', 'Who speaks first, when to reply and what happens on timeout.'),
      message: bi('示例：SYN · seq=100 · window=4096', 'Example: SYN · seq=100 · window=4096'),
    },
  },
  layers: {
    eyebrow: bi('3.2 / OSI 参考模型', '3.2 / OSI reference model'),
    title: bi('七个角色，各管一段', 'Seven roles, one delivery'),
    lead: bi(
      '从应用层到物理层，每一层都只关心自己的职责，并通过首部与相邻层交接。点击左侧任意层，查看职责、协议、设备与原理动画。',
      'From application down to physical, every layer minds its own job and hands over through headers. Choose a layer to inspect its role, protocols, devices and animation.',
    ),
    listAria: bi('OSI 七层列表', 'OSI seven-layer list'),
    detail: bi('层详情', 'Layer detail'),
    core: bi('核心职责', 'Core role'),
    functions: bi('主要功能', 'Key functions'),
    pdu: bi('PDU', 'PDU'),
    protocols: bi('典型协议', 'Typical protocols'),
    devices: bi('常见设备', 'Typical devices'),
    address: bi('地址 / 标识', 'Address / identifier'),
    analogy: bi('一句话类比', 'Analogy'),
    exam: bi('考试 / 排障提示', 'Exam / troubleshooting note'),
    animation: bi('原理演示', 'How it works'),
    play: bi('播放动画', 'Play animation'),
    pause: bi('暂停动画', 'Pause animation'),
    note: bi('动画为原理示意，速度与真实网络无关。', 'Animations are illustrative; timing is not to scale.'),
    layerLabel: bi('第 {n} 层', 'Layer {n}'),
  },
  encapsulation: {
    eyebrow: bi('3.2.8 / 数据封装', '3.2.8 / Encapsulation'),
    title: bi('一次封装，五段旅程', 'One packet, five stages'),
    lead: bi(
      '发送端从上往下“套信封”，接收端从下往上“拆信封”。每一层只读自己这一层的首部，这就是分层解耦最直观的证据。',
      'The sender adds envelopes from top to bottom; the receiver removes them from bottom to top. Each layer reads only its own header — the clearest proof of decoupling.',
    ),
    encapsulate: bi('封装 · 发送端', 'Encapsulate · sender'),
    decapsulate: bi('解封装 · 接收端', 'Decapsulate · receiver'),
    step: bi('阶段', 'Stage'),
    of: bi('共 5 步', 'of 5'),
    previous: bi('上一步', 'Back'),
    next: bi('下一步', 'Next'),
    play: bi('播放', 'Play'),
    pause: bi('暂停', 'Pause'),
    reset: bi('重置', 'Reset'),
    current: bi('当前阶段', 'Current stage'),
    pdu: bi('PDU', 'PDU'),
    added: bi('本层新增', 'Added at this layer'),
    removed: bi('本层移除', 'Removed at this layer'),
    why: bi('为什么需要', 'Why it matters'),
    fields: bi('字段示意', 'Field layout'),
    note: bi('封装 / 解封装只在主机内部发生；路由器通常拆到网络层首部再重新封装链路帧。', 'Encapsulation / decapsulation happen inside hosts; routers usually strip to the network header and re-encapsulate a new link frame.'),
    stepLabels: [
      bi('应用数据', 'Application data'),
      bi('传输层分段', 'Transport segment'),
      bi('网络层分组', 'Network packet'),
      bi('数据链路帧', 'Data-link frame'),
      bi('物理比特', 'Physical bits'),
    ],
  },
  tcpip: {
    eyebrow: bi('3.3 / TCP/IP 参考模型', '3.3 / TCP/IP reference model'),
    title: bi('四层协议栈，互联网真正跑的那一套', 'Four layers that actually run the Internet'),
    lead: bi(
      'TCP/IP 不是“另一套 OSI”，而是工程实践中长出来的协议族：上层合并、网络接口层合并，留下最关键的寻址、传输和应用能力。',
      'TCP/IP is not “another OSI”. It is a protocol suite grown in engineering practice: upper layers merge, the interface layer merges, and the essential addressing, transport and application capabilities remain.',
    ),
    stackTitle: bi('TCP/IP 四层', 'The four TCP/IP layers'),
    osiTitle: bi('OSI 七层映射', 'OSI mapping'),
    clickHint: bi('点击 TCP/IP 层，查看它对应哪些 OSI 层', 'Click a TCP/IP layer to see which OSI layers it covers'),
    mapsTo: bi('对应 OSI', 'Maps to OSI'),
    core: bi('核心职责', 'Core role'),
    protocols: bi('核心协议', 'Core protocols'),
    pdu: bi('PDU', 'PDU'),
    compare: {
      eyebrow: bi('3.4 / 模型比较', '3.4 / Model comparison'),
      title: bi('OSI 是地图，TCP/IP 是道路', 'OSI is the map. TCP/IP is the road'),
      lead: bi(
        'OSI 更适合用来理解和设计“应该怎样分层”；TCP/IP 更适合解释“互联网实际怎样运行”。两者不是互相替代，而是两种观察同一件事的视角。',
        'OSI is better for understanding and designing how layers should work; TCP/IP is better for explaining how the Internet actually works. They are two views of the same problem, not replacements.',
      ),
      aspect: bi('比较维度', 'Aspect'),
      osi: bi('OSI 参考模型', 'OSI reference model'),
      tcpip: bi('TCP/IP 参考模型', 'TCP/IP reference model'),
      sameTitle: bi('相同点', 'What they share'),
      same: [
        bi('都采用分层结构，层与层之间通过接口交接。', 'Both use layers that meet at interfaces.'),
        bi('都支持对等层之间的逻辑通信。', 'Both support logical peer-to-peer communication.'),
        bi('都通过封装把控制信息逐层加上去。', 'Both add control information layer by layer through encapsulation.'),
      ],
      diffTitle: bi('关键差异', 'Key differences'),
      diff: [
        bi('OSI 七层，TCP/IP 四层；TCP/IP 把会话、表示、应用合并。', 'OSI has seven layers; TCP/IP has four and merges session, presentation and application.'),
        bi('OSI 是理论参考模型，TCP/IP 是事实标准和协议族。', 'OSI is a theoretical reference; TCP/IP is the de facto standard and protocol suite.'),
        bi('OSI 分层更细，适合教学与排障；TCP/IP 更贴近实现与部署。', 'OSI is finer-grained for teaching and troubleshooting; TCP/IP is closer to implementation and deployment.'),
      ],
      memory: bi(
        '一句话记忆：OSI 告诉你“网络应该分几层”，TCP/IP 告诉你“互联网实际怎么跑”。',
        'Remember: OSI tells you how many layers a network should have; TCP/IP tells you how the Internet actually runs.',
      ),
    },
  },
  check: {
    eyebrow: bi('CHECK / 知识自测', 'CHECK / Self-check'),
    title: bi('五道题，看看这章是否真的进脑子了', 'Five questions. Did Chapter 3 stick?'),
    lead: bi(
      '不记名、不上传、不计时。点选答案后立即看到解析；答错也不扣分，正好用来回看对应小节。',
      'No names, no uploads, no timer. Pick an answer to see the explanation immediately; wrong answers are just a pointer back to the section.',
    ),
    progress: bi('已答', 'Answered'),
    score: bi('得分', 'Score'),
    reset: bi('重新开始', 'Reset'),
    correct: bi('回答正确', 'Correct'),
    wrong: bi('再想想', 'Not quite'),
    explanation: bi('解析', 'Explanation'),
    yourAnswer: bi('你的答案', 'Your answer'),
    correctAnswer: bi('正确答案', 'Correct answer'),
    review: bi('回看对应小节', 'Review the section'),
    resultPerfect: bi('全对。你已经把七层职责、封装顺序和 TCP/IP 映射串起来了。', 'Perfect. You have connected the seven roles, the encapsulation order and the TCP/IP mapping.'),
    resultGood: bi('不错。错的题正好对应还需要回看的层。', 'Good. The ones you missed point to the layers worth revisiting.'),
    resultStart: bi('从 3.2 的七层职责开始，再回到封装顺序和 TCP/IP 映射。', 'Start with the seven layer roles in 3.2, then revisit encapsulation and the TCP/IP mapping.'),
    question: bi('第 {n} 题', 'Question {n}'),
    note: bi('答题状态只保存在当前页面，不会写入服务器。', 'Answer state stays on this page and is never sent to a server.'),
  },
  footer: {
    title: bi('第 3 章 · 网络体系结构', 'Chapter 3 · Network Architecture'),
    lead: bi(
      '依据《计算机网络技术基础》第 3 章目录整理并扩展：分层设计、网络协议、OSI 七层、TCP/IP 四层与模型比较。',
      'Organised and expanded from the Chapter 3 outline of Computer Network Technology Fundamentals: layered design, protocols, OSI, TCP/IP and model comparison.',
    ),
    note: bi('交互式学习页；动画为原理示意，不表示真实时序。', 'An interactive study page; animations are illustrative, not to scale.'),
    tags: [
      bi('3.1 分层', '3.1 Layers'),
      bi('3.2 OSI', '3.2 OSI'),
      bi('3.3 TCP/IP', '3.3 TCP/IP'),
      bi('3.4 比较', '3.4 Compare'),
    ],
    back: bi('回到顶部', 'Back to top'),
    share: bi('分享本章', 'Share this chapter'),
    lang: bi('语言默认跟随系统，可在顶部切换。', 'Language follows your system by default; switch it at the top.'),
  },
  share: {
    eyebrow: bi('本章预览 / CHAPTER PREVIEW', 'CHAPTER PREVIEW'),
    title: bi('把这一章分享出去。', 'Share this chapter.'),
    lead: bi(
      '扫描二维码，或复制链接发给同学。每个地址打开的都是同一份交互式章节。',
      'Scan the code or copy a link for a classmate. Every address opens the same interactive chapter.',
    ),
    scan: bi('扫码打开', 'Scan to open'),
    public: bi('公网网站', 'Public website'),
    publicHint: bi('任何网络', 'Works anywhere'),
    lan: bi('局域网', 'Local network'),
    lanHint: bi('同一 Wi-Fi', 'Same Wi-Fi'),
    local: bi('本机', 'This computer'),
    localHint: bi('仅本机', 'Only this PC'),
    thisWindow: bi('本窗口', 'This window'),
    localPreview: bi('本地预览', 'Local preview'),
    liveDeployment: bi('已部署网站', 'Live deployment'),
    copy: bi('复制链接', 'Copy link'),
    open: bi('打开链接', 'Open link'),
    copied: bi('已复制', 'Copied'),
    copiedStatus: bi('链接已复制', 'Link copied'),
    copyError: bi('复制失败，请选中上方地址手动复制', 'Copy failed — select the address above'),
    missingPublic: bi('连接到已部署的 Pages 站点后，这里会显示公网地址。', 'The public address appears here once this build is connected to the live Pages site.'),
    emptyTitle: bi('暂时没有可用的预览地址。', 'No preview address is available yet.'),
    emptyBody: bi('请先运行 Web 构建，再打开桌面端或部署到 Pages。', 'Run the web build, then open the desktop app or deploy to Pages.'),
    close: bi('关闭', 'Close'),
    closeAria: bi('关闭分享面板', 'Close share dialog'),
    entriesAria: bi('可用预览地址', 'Available preview links'),
    includes: bi('本章内容', 'In this chapter'),
    chapterItems: [
      bi('3.1 分层与协议', '3.1 Layering & protocols'),
      bi('3.2 OSI 七层', '3.2 OSI seven layers'),
      bi('3.3 TCP/IP 四层', '3.3 TCP/IP four layers'),
      bi('3.4 模型比较', '3.4 Model comparison'),
    ],
    note: bi('局域网链接只在程序运行时有效；公网链接来自已部署的网站。二维码在本机生成，不会上传任何内容。', 'LAN links work while this app is running; the public link is the deployed site. The QR is generated on-device and nothing is uploaded.'),
  },
  meta: {
    title: bi('网络体系结构 · 第 3 章 | OSI 七层与 TCP/IP 交互图解', 'Network Architecture · Chapter 3 | Interactive OSI & TCP/IP Guide'),
    description: bi(
      '第 3 章网络体系结构交互式学习页：分层设计、网络协议、OSI 七层、TCP/IP 四层、数据封装与模型比较。',
      'An interactive Chapter 3 guide to network architecture: layered design, protocols, the OSI seven-layer model, TCP/IP, encapsulation and model comparison.',
    ),
  },
}

function detectSystemLanguage(): Lang {
  if (typeof navigator === 'undefined') return 'zh'
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language]
  return languages.some((language) => language.toLowerCase().startsWith('zh')) ? 'zh' : 'en'
}

function readStoredMode(): LanguageMode {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'system' || stored === 'zh' || stored === 'en') return stored
  } catch {
    // Storage may be unavailable in private or embedded contexts.
  }
  return 'system'
}

type LocaleContextValue = {
  lang: Lang
  mode: LanguageMode
  systemLang: Lang
  setMode: (mode: LanguageMode) => void
  t: (value: Bi) => string
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<LanguageMode>(readStoredMode)
  const [systemLang, setSystemLang] = useState<Lang>(detectSystemLanguage)
  const lang = mode === 'system' ? systemLang : mode

  useEffect(() => {
    const onChange = () => setSystemLang(detectSystemLanguage())
    window.addEventListener('languagechange', onChange)
    return () => window.removeEventListener('languagechange', onChange)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
    document.title = ui.meta.title[lang]
    const description = document.querySelector('meta[name="description"]')
    if (description) description.setAttribute('content', ui.meta.description[lang])
  }, [lang])

  const setMode = (next: LanguageMode) => {
    setModeState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Ignore storage failures; the current session still updates.
    }
  }

  const value = useMemo<LocaleContextValue>(
    () => ({
      lang,
      mode,
      systemLang,
      setMode,
      t: (value: Bi) => value[lang],
    }),
    [lang, mode, systemLang],
  )

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useLocale() {
  const context = useContext(LocaleContext)
  if (!context) throw new Error('useLocale must be used inside LocaleProvider')
  return context
}
