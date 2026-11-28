import { motion, useReducedMotion } from 'framer-motion'
import { osiLayers, type LayerId } from '../data/chapter3'
import { useLocale, ui } from '../i18n'

type LayerAnimationProps = {
  layerId: LayerId
  playing: boolean
}

const WARM = '#d8bb9f'
const MUTED = '#ae886f'
const SIGNAL = '#93c9c2'
const DIM = '#9a8776'

export function LayerAnimation({ layerId, playing }: LayerAnimationProps) {
  const { t } = useLocale()
  const reduce = useReducedMotion() ?? false
  const active = playing && !reduce
  const layer = osiLayers.find((item) => item.id === layerId) ?? osiLayers[0]

  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0710]">
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] px-3.5 py-2.5">
        <span className="text-[8px] font-semibold uppercase tracking-[0.18em] text-sand/75">
          {t(ui.layers.animation)} · L{layer.number}
        </span>
        <span className="font-mono text-[8px] text-faint/55">{t(layer.pdu)}</span>
      </div>
      <div className="relative h-[188px] overflow-hidden">
        <svg viewBox="0 0 560 230" className="h-full w-full" role="img" aria-label={t(layer.animation)}>
          <defs>
            <pattern id={`grid-${layerId}`} width="28" height="28" patternUnits="userSpaceOnUse">
              <path d="M28 0H0V28" fill="none" stroke="#d8bb9f" strokeOpacity="0.055" />
            </pattern>
            <linearGradient id={`fade-${layerId}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={SIGNAL} stopOpacity="0" />
              <stop offset="0.5" stopColor={SIGNAL} stopOpacity="0.6" />
              <stop offset="1" stopColor={SIGNAL} stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="560" height="230" fill={`url(#grid-${layerId})`} />
          <Scene physical={layerId === 'physical'} datalink={layerId === 'datalink'} network={layerId === 'network'} transport={layerId === 'transport'} session={layerId === 'session'} presentation={layerId === 'presentation'} application={layerId === 'application'} active={active} />
        </svg>
      </div>
      <p className="border-t border-white/[0.06] px-3.5 py-3 text-[9.5px] leading-relaxed text-muted/75">
        {t(layer.animation)}
      </p>
    </div>
  )
}

type SceneProps = {
  physical: boolean
  datalink: boolean
  network: boolean
  transport: boolean
  session: boolean
  presentation: boolean
  application: boolean
  active: boolean
}

function Scene({ physical, datalink, network, transport, session, presentation, application, active }: SceneProps) {
  if (physical) return <PhysicalScene active={active} />
  if (datalink) return <DataLinkScene active={active} />
  if (network) return <NetworkScene active={active} />
  if (transport) return <TransportScene active={active} />
  if (session) return <SessionScene active={active} />
  if (presentation) return <PresentationScene active={active} />
  if (application) return <ApplicationScene active={active} />
  return <PhysicalScene active={active} />
}

function PhysicalScene({ active }: { active: boolean }) {
  return (
    <g>
      <text x="34" y="36" fill={DIM} fontSize="9" letterSpacing="1.6">TX · 0101</text>
      <text x="474" y="36" fill={DIM} fontSize="9" letterSpacing="1.6">RX · 0101</text>
      <path d="M38 152H522" stroke={MUTED} strokeOpacity="0.35" />
      <path d="M38 170H522" stroke={MUTED} strokeOpacity="0.12" />
      <path
        d="M38 160 C 70 96, 100 224, 132 160 S 196 96, 228 160 S 292 224, 324 160 S 388 96, 420 160 S 484 224, 522 160"
        fill="none"
        stroke={SIGNAL}
        strokeOpacity="0.58"
        strokeWidth="1.5"
        strokeDasharray="5 4"
      />
      {active && (
        <motion.g
          animate={{ x: [0, 484] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'linear' }}
        >
          <circle cx="38" cy="160" r="4" fill={SIGNAL} />
        </motion.g>
      )}
      <g fill={WARM} fontFamily="monospace" fontSize="11">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => (
          <motion.text
            key={index}
            x={78 + index * 55}
            y={72}
            textAnchor="middle"
            animate={active ? { opacity: [0.2, 0.9, 0.2], y: [72, 64, 72] } : undefined}
            transition={{ duration: 2.4, delay: index * 0.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            {index % 2 ? '0' : '1'}
          </motion.text>
        ))}
      </g>
      <g>
        <rect x="34" y="190" width="70" height="22" rx="5" fill="#20191f" stroke="#d8bb9f" strokeOpacity="0.14" />
        <text x="69" y="205" textAnchor="middle" fill={DIM} fontSize="8">NIC PHY</text>
        <rect x="456" y="190" width="70" height="22" rx="5" fill="#20191f" stroke="#d8bb9f" strokeOpacity="0.14" />
        <text x="491" y="205" textAnchor="middle" fill={DIM} fontSize="8">NIC PHY</text>
      </g>
      <text x="280" y="220" textAnchor="middle" fill={DIM} fontSize="8" letterSpacing="1.1">ENCODE / MODULATE → MEDIUM → SAMPLE / DECODE</text>
    </g>
  )
}

function DataLinkScene({ active }: { active: boolean }) {
  return (
    <g>
      <NodeBox x={28} y={58} w={112} h={94} label="SWITCH" sub="L2" />
      <NodeBox x={420} y={58} w={112} h={94} label="NIC" sub="L2" />
      <path d="M140 105H420" stroke={MUTED} strokeOpacity="0.3" />
      <text x="280" y="43" textAnchor="middle" fill={DIM} fontSize="8" letterSpacing="1.2">LOCAL LINK · FRAME</text>
      <motion.g
        animate={active ? { x: [-105, 185] } : { x: 185 }}
        transition={active ? { duration: 4.2, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' } : undefined}
      >
        <g transform="translate(160 78)">
          <rect width="205" height="56" rx="7" fill="#151218" stroke={SIGNAL} strokeOpacity="0.55" />
          <rect width="205" height="15" rx="7" fill={SIGNAL} fillOpacity="0.1" />
          <text x="9" y="11" fill={SIGNAL} fontSize="7">DEST MAC</text>
          <text x="76" y="11" fill={SIGNAL} fontSize="7">SRC MAC</text>
          <text x="137" y="11" fill={SIGNAL} fontSize="7">TYPE</text>
          <text x="9" y="30" fill={WARM} fontSize="7">AA:BB:CC:DD:EE:FF</text>
          <text x="76" y="30" fill={WARM} fontSize="7">11:22:33:44:55:66</text>
          <text x="168" y="30" fill={WARM} fontSize="7">0x0800</text>
          <rect x="9" y="36" width="135" height="12" rx="2" fill="#d8bb9f" fillOpacity="0.08" />
          <text x="16" y="45" fill={WARM} fontSize="7">IP PACKET / PAYLOAD</text>
          <rect x="158" y="36" width="38" height="12" rx="2" fill={SIGNAL} fillOpacity="0.1" />
          <text x="168" y="45" fill={SIGNAL} fontSize="7">FCS</text>
        </g>
      </motion.g>
      <text x="280" y="166" textAnchor="middle" fill={DIM} fontSize="8">DEST MAC · SRC MAC · TYPE · DATA · FCS</text>
      <g>
        <circle cx="552" cy="50" r="13" fill={SIGNAL} fillOpacity="0.08" stroke={SIGNAL} strokeOpacity="0.3" />
        <text x="552" y="53" textAnchor="middle" fill={SIGNAL} fontSize="8">✓</text>
      </g>
      <text x="552" y="76" textAnchor="middle" fill={DIM} fontSize="7">CRC</text>
    </g>
  )
}

function NetworkScene({ active }: { active: boolean }) {
  const nodes = [
    { x: 62, y: 172, label: 'HOST' },
    { x: 188, y: 72, label: 'R1' },
    { x: 330, y: 166, label: 'R2' },
    { x: 472, y: 76, label: 'DST' },
    { x: 188, y: 170, label: 'R3' },
  ]
  return (
    <g>
      <path d="M62 172L188 72L330 166L472 76M188 72L188 170L330 166M188 170L330 166" stroke={MUTED} strokeOpacity="0.24" fill="none" />
      <path d="M62 172L188 72L330 166L472 76" stroke={SIGNAL} strokeOpacity="0.35" strokeDasharray="4 4" fill="none" />
      {nodes.map((node) => (
        <g key={node.label}>
          <circle cx={node.x} cy={node.y} r={node.label === 'HOST' || node.label === 'DST' ? 22 : 16} fill="#121016" stroke={node.label === 'HOST' || node.label === 'DST' ? WARM : SIGNAL} strokeOpacity={node.label === 'R3' ? 0.15 : 0.55} />
          <text x={node.x} y={node.y + 3} textAnchor="middle" fill={node.label === 'R3' ? DIM : WARM} fontSize="8">{node.label}</text>
        </g>
      ))}
      {active && (
        <motion.g
          animate={{ x: [0, 126, 268, 410], y: [0, -100, -6, -96] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <circle cx="62" cy="172" r="4.5" fill={SIGNAL} />
        </motion.g>
      )}
      <g fill={DIM} fontSize="7">
        <text x="128" y="112">TTL 64</text>
        <text x="254" y="110">TTL 63</text>
        <text x="392" y="111">TTL 62</text>
      </g>
      <text x="280" y="219" textAnchor="middle" fill={DIM} fontSize="8" letterSpacing="1.2">LOGICAL ADDRESS · ROUTE TABLE · NEXT HOP</text>
    </g>
  )
}

function TransportScene({ active }: { active: boolean }) {
  return (
    <g>
      <text x="32" y="34" fill={DIM} fontSize="9" letterSpacing="1.5">SENDER : APP</text>
      <text x="420" y="34" fill={DIM} fontSize="9" letterSpacing="1.5">RECEIVER : APP</text>
      <rect x="24" y="48" width="118" height="104" rx="8" fill="#151218" stroke="#d8bb9f" strokeOpacity="0.18" />
      <text x="38" y="67" fill={WARM} fontSize="7">STREAM</text>
      <rect x="38" y="80" width="88" height="9" rx="2" fill={WARM} fillOpacity="0.12" />
      <rect x="38" y="95" width="88" height="9" rx="2" fill={WARM} fillOpacity="0.12" />
      <rect x="38" y="110" width="88" height="9" rx="2" fill={WARM} fillOpacity="0.12" />
      <rect x="38" y="125" width="62" height="9" rx="2" fill={WARM} fillOpacity="0.12" />
      <g>
        {[0, 1, 2].map((index) => (
          <motion.g
            key={index}
            animate={active ? { x: [0, 286], opacity: [0, 1, 1, 0] } : { x: 286, opacity: 1 }}
            transition={active ? { duration: 3.6, delay: index * 0.45, repeat: Infinity, ease: 'easeInOut' } : undefined}
          >
            <g transform={`translate(176 ${78 + index * 30})`}>
              <rect width="112" height="22" rx="5" fill="#151218" stroke={SIGNAL} strokeOpacity="0.35" />
              <text x="8" y="14" fill={SIGNAL} fontSize="7">SEQ {index + 1}</text>
              <text x="55" y="14" fill={WARM} fontSize="7">PORTS</text>
            </g>
          </motion.g>
        ))}
      </g>
      <rect x="462" y="78" width="80" height="88" rx="8" fill="#151218" stroke={SIGNAL} strokeOpacity="0.25" />
      <text x="502" y="96" textAnchor="middle" fill={SIGNAL} fontSize="7">REASSEMBLE</text>
      <g stroke={SIGNAL} strokeOpacity="0.35">
        {[0, 1, 2].map((index) => (
          <path key={index} d={`M${528} ${112 + index * 12}H${548}`} />
        ))}
      </g>
      <motion.path
        d="M446 182H168"
        stroke={WARM}
        strokeOpacity="0.4"
        strokeDasharray="3 4"
        fill="none"
        animate={active ? { opacity: [0, 0.8, 0] } : { opacity: 0.4 }}
        transition={active ? { duration: 3.2, repeat: Infinity, ease: 'easeInOut' } : undefined}
      />
      <text x="307" y="194" textAnchor="middle" fill={DIM} fontSize="7">ACK · WINDOW · RETRANSMIT</text>
      <text x="280" y="217" textAnchor="middle" fill={DIM} fontSize="8" letterSpacing="1.2">PROCESS → PROCESS · TCP / UDP · PORT</text>
    </g>
  )
}

function SessionScene({ active }: { active: boolean }) {
  return (
    <g>
      <NodeBox x={28} y={82} w={112} h={84} label="HOST A" sub="SESSION" />
      <NodeBox x={420} y={82} w={112} h={84} label="HOST B" sub="SESSION" />
      <path d="M140 126H420" stroke={SIGNAL} strokeOpacity="0.4" strokeDasharray="5 5" />
      <motion.g
        animate={active ? { x: [0, 280] } : { x: 280 }}
        transition={active ? { duration: 2.8, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' } : undefined}
      >
        <circle cx="140" cy="126" r="4" fill={SIGNAL} />
      </motion.g>
      <g fill={DIM} fontSize="7">
        <text x="198" y="116">TOKEN →</text>
        <text x="360" y="143">← TOKEN</text>
      </g>
      <g>
        {[0, 1, 2].map((index) => (
          <g key={index}>
            <circle cx={188 + index * 44} cy={182} r="5" fill={index === 2 && active ? SIGNAL : '#20191f'} stroke={SIGNAL} strokeOpacity="0.3" />
            <text x={188 + index * 44} y={200} textAnchor="middle" fill={DIM} fontSize="6.5">CK{index + 1}</text>
          </g>
        ))}
        <path d="M188 182H276" stroke={DIM} strokeOpacity="0.18" />
        <text x="280" y="184" fill={DIM} fontSize="7">CHECKPOINT</text>
      </g>
      <text x="280" y="219" textAnchor="middle" fill={DIM} fontSize="8" letterSpacing="1.2">ESTABLISH · DIALOGUE · SYNCHRONISE · RELEASE</text>
    </g>
  )
}

function PresentationScene({ active }: { active: boolean }) {
  return (
    <g>
      <Card x={24} y={70} w={104} h={82} title="PLAIN" body="HELLO" />
      <Arrow x1={134} x2={176} y={111} active={active} delay={0.1} />
      <Card x={180} y={70} w={104} h={82} title="ENCODE" body="01001000" />
      <Arrow x1={290} x2={332} y={111} active={active} delay={0.5} />
      <Card x={336} y={70} w={104} h={82} title="COMPRESS" body="H·E·L·L·O" small />
      <Arrow x1={446} x2={488} y={111} active={active} delay={0.9} />
      <g>
        <rect x="494" y="70" width="42" height="82" rx="7" fill="#151218" stroke={SIGNAL} strokeOpacity="0.3" />
        <text x="515" y="101" textAnchor="middle" fill={SIGNAL} fontSize="16">⌁</text>
        <text x="515" y="128" textAnchor="middle" fill={SIGNAL} fontSize="7">CIPHER</text>
      </g>
      <motion.path
        d="M515 162C500 176 480 182 456 176"
        fill="none"
        stroke={WARM}
        strokeOpacity="0.4"
        strokeDasharray="3 4"
        animate={active ? { opacity: [0, 0.8, 0] } : { opacity: 0.4 }}
        transition={active ? { duration: 3, repeat: Infinity, ease: 'easeInOut' } : undefined}
      />
      <text x="280" y="202" textAnchor="middle" fill={DIM} fontSize="8" letterSpacing="1.1">TRANSLATE · COMPRESS · ENCRYPT · DECODE AT RECEIVER</text>
      <text x="280" y="218" textAnchor="middle" fill={DIM} fontSize="7" letterSpacing="0.9">SENDER → RECEIVER</text>
    </g>
  )
}

function ApplicationScene({ active }: { active: boolean }) {
  return (
    <g>
      <rect x="26" y="66" width="152" height="104" rx="9" fill="#151218" stroke={WARM} strokeOpacity="0.2" />
      <rect x="38" y="78" width="128" height="12" rx="3" fill={WARM} fillOpacity="0.1" />
      <text x="46" y="87" fill={DIM} fontSize="7">BROWSER</text>
      <rect x="38" y="98" width="84" height="30" rx="4" fill={WARM} fillOpacity="0.06" />
      <text x="48" y="112" fill={WARM} fontSize="8">GET /chapter-3</text>
      <text x="48" y="123" fill={DIM} fontSize="7">HTTP/1.1</text>
      <rect x="38" y="138" width="128" height="9" rx="2" fill={SIGNAL} fillOpacity="0.1" />
      <text x="46" y="145" fill={SIGNAL} fontSize="6.5">RESPONSE 200 · HTML</text>
      <g>
        <rect x="382" y="56" width="154" height="116" rx="9" fill="#151218" stroke={SIGNAL} strokeOpacity="0.28" />
        <text x="459" y="76" textAnchor="middle" fill={SIGNAL} fontSize="7" letterSpacing="1">SERVER</text>
        <rect x="398" y="90" width="120" height="13" rx="3" fill={SIGNAL} fillOpacity="0.08" />
        <text x="406" y="100" fill={WARM} fontSize="7">HTTP RESPONSE</text>
        <rect x="398" y="112" width="120" height="12" rx="3" fill={WARM} fillOpacity="0.08" />
        <text x="406" y="121" fill={WARM} fontSize="7">HTML / JSON / CSS</text>
        <text x="459" y="151" textAnchor="middle" fill={DIM} fontSize="7">APPLICATION DATA</text>
      </g>
      <g>
        <circle cx="286" cy="58" r="24" fill="#151218" stroke={MUTED} strokeOpacity="0.25" />
        <text x="286" y="55" textAnchor="middle" fill={WARM} fontSize="8">DNS</text>
        <text x="286" y="66" textAnchor="middle" fill={DIM} fontSize="6.5">NAME → IP</text>
      </g>
      <Arrow x1={180} x2={378} y={118} active={active} delay={0.2} label="HTTP REQUEST →" />
      <motion.path
        d="M378 145H182"
        fill="none"
        stroke={SIGNAL}
        strokeOpacity="0.4"
        strokeDasharray="4 4"
        animate={active ? { opacity: [0, 0.8, 0] } : { opacity: 0.4 }}
        transition={active ? { duration: 3.2, repeat: Infinity, ease: 'easeInOut' } : undefined}
      />
      <text x="280" y="158" textAnchor="middle" fill={SIGNAL} fontSize="7">← HTTP RESPONSE</text>
      <text x="280" y="218" textAnchor="middle" fill={DIM} fontSize="8" letterSpacing="1.1">USER SERVICE · HTTP · DNS · SMTP · FTP</text>
    </g>
  )
}

function NodeBox({ x, y, w, h, label, sub }: { x: number; y: number; w: number; h: number; label: string; sub: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="8" fill="#151218" stroke={WARM} strokeOpacity="0.18" />
      <text x={x + w / 2} y={y + h / 2 - 4} textAnchor="middle" fill={WARM} fontSize="9">{label}</text>
      <text x={x + w / 2} y={y + h / 2 + 8} textAnchor="middle" fill={DIM} fontSize="7">{sub}</text>
    </g>
  )
}

function Card({ x, y, w, h, title, body, small = false }: { x: number; y: number; w: number; h: number; title: string; body: string; small?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="8" fill="#151218" stroke={WARM} strokeOpacity="0.18" />
      <text x={x + 10} y={y + 18} fill={DIM} fontSize="7">{title}</text>
      <text x={x + w / 2} y={y + 48} textAnchor="middle" fill={WARM} fontSize={small ? 7 : 13}>{body}</text>
      <rect x={x + 10} y={y + h - 20} width={w - 20} height="5" rx="2" fill={SIGNAL} fillOpacity="0.15" />
    </g>
  )
}

function Arrow({ x1, x2, y, active, delay = 0, label }: { x1: number; x2: number; y: number; active: boolean; delay?: number; label?: string }) {
  return (
    <g>
      <path d={`M${x1} ${y}H${x2}`} stroke={SIGNAL} strokeOpacity="0.3" />
      <circle
        r="3"
        cx={x2}
        cy={y}
        fill={SIGNAL}
        opacity={active ? 1 : 0.35}
        className={active ? 'animate-pulse' : undefined}
        style={active ? { animationDelay: `${delay}s` } : undefined}
      />
      {label && <text x={(x1 + x2) / 2} y={y - 7} textAnchor="middle" fill={DIM} fontSize="7">{label}</text>}
    </g>
  )
}
