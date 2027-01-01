'use client'

import { useId } from 'react'
import { dateLabel, number } from './archive.mjs'

const ink = '#2047a4'
const paper = '#fffcf1'
const steps = n => Array.from({ length: n }, (_, i) => i)
const nil = 'none'

function Rules({ x, y, width, height, count = 8, ...props }) {
  return <g stroke="currentColor" strokeWidth={1} opacity=".6" {...props}>
    {steps(count).map(i => <path key={i} d={`M${x} ${y + height * i / (count - 1)}h${width}`} />)}
  </g>
}

function Label({ x, y, size = 15, align = 'middle', heavy = false, children, ...props }) {
  return <text x={x} y={y} fill="currentColor" stroke={nil} fontSize={size}
    textAnchor={align} fontWeight={heavy ? 740 : 510} {...props}>{children}</text>
}

function Tick({ x, y, scale = 1, color = paper }) {
  return <path transform={`translate(${x} ${y}) scale(${scale})`} d="M-11 0l7 7 15-16"
    strokeLinejoin="round" stroke={color} strokeWidth={4} fill={nil}/>
}

function Book({ face, hatch }) {
  const digits = face.id
  return <g>
    {/* The second binding and its page block sit behind the selected copy. */}
    <g transform="matrix(.84 .14 -.17 .78 87 46)" fill={ink} stroke={paper} strokeWidth="2">
      <path d="M10 0H245V316H7Q-8 312-8 296V16Q-8 0 10 0Z" fill={hatch} />
      <path d="M8 10H238V306H8C-4 300-1 277 8 277Z" />
      <Rules x={10} y={281} width={227} height={21} count={6} />
      <rect width={247} height={279} x={-5} y={-1} rx={5} />
      <path d="M14 0v277M21 0v277M37 22H226V260H37Z" fill={nil} />
      <path d="M-6 22h20M-6 31h20M-6 239h20M-6 247h20" strokeWidth="4" />
    </g>
    <g transform="matrix(.99 -.24 .27 .86 109 74)" color={ink} stroke={paper} strokeWidth="2.6" strokeLinejoin="round">
      <path d="M1 17H247V315H-1Q-15 314-15 299V17Z" fill={hatch}/>
      <path d="M4 270H240V308H3Q-8 308-8 291T4 270Z" fill={paper}/>
      <Rules x={1} y={279} width={239} height={23} count={5} stroke={ink} opacity=".85" />
      <path d="M-15 15Q-15 0 1 0H248V272H0Q-15 272-15 294Z" fill={paper}/>
      <path d="M-15 15Q-15 0 1 0H19V272H0Q-15 272-15 294Z" fill={ink} />
      <path d="M-8 2v272M1 1v269M9 0v271" strokeWidth="1" opacity=".75" />
      <path d="M26 0v272" stroke={ink} strokeWidth="2" />
      <g fontFamily="Geist, sans-serif" letterSpacing="-1.5">
        <Label x={43} y={43} heavy size={37} align="start">The North</Label>
        <Label x={43} y={78} heavy size={41} align="start">Stair</Label>
      </g>
      <circle cx={183} cy={108} r={42} fill={ink} stroke={nil} />
      <Rules x={44} y={102} width={86} height={92} count={24} stroke={ink} strokeWidth="1.8" opacity="1"/>
      <path d="M43 187H74V168H106V149H138V130H170V111H202V92H233V200H43Z" fill={ink} stroke={paper} strokeWidth="4"/>
      <path d="M46 203L126 203L230 121V203" fill={paper} stroke={nil} />
      {steps(12).map(i => <path key={i} d={`M${130 + i*8.6} 201V${200-i*6.7}`} stroke={ink} strokeWidth="2.8"/>)}
      <g transform="translate(47 207)" stroke={ink}>
        <rect width={181} height={53} fill={paper} strokeWidth="1.4"/>
        {/* Six groups of bars echo the six digits; the text is the identifier. */}
        {digits.split('').map((d, i) => <g key={i} transform={`translate(${9 + i*27} 6)`}>
          {steps(5).map(j => <path key={j} d={`M${j*5.3} 0v17`} strokeWidth={(Number(d)+1)&(1<<j) ? 3.9 : 1.4}/>)}
        </g>)}
        <Label x={91} y={45} size={22} letterSpacing={4} heavy>{face.label}</Label>
      </g>
    </g>
    <path d="M396 221l52 34h27M407 220l-11 1 4 12" stroke={ink} strokeWidth={1.6}/>
    <path d="M413 232l35 23h27" strokeWidth={1.6}/>
    <Label x={473} y={248} size={14} align="end">ID</Label>
    <path d="M51 75H26V280H35M20 78l12-6M20 283l12-6" strokeWidth={1.4}/>
    <Label x={19} y={181} size={12} transform="rotate(-90 19 181)">2 COPIES</Label>
  </g>
}

function Beat({ face, pulse, hatch }) {
  const dots = face.values.map((n, i) => [68 + 92*i, n === null ? null : 255 - n*46])
  return <g>
    <Label x={39} y={38} align="start" size={14}>SPEED / m/s</Label>
    <Label x={461} y={38} align="end" size={14}>5 s</Label>
    <rect x={218} width={68} y={50} height={220} fill={hatch} stroke={nil} opacity=".48"/>
    {steps(5).map(i => <g key={i}>
      <path d={`M50 ${255-46*i}h410`} strokeWidth={i ? 1 : 2} opacity={i ? .6 : 1} strokeDasharray={i ? '2 6' : ''}/>
      <Label x={30} y={260-46*i}>{i}</Label>
    </g>)}
    {dots.map(([x,y],i) => {
      const prev = dots[i-1]
      return <g key={i}>
        {pulse === i && <rect x={x-32} y={49} width={64} height={221} stroke={nil} fill={paper} opacity=".25"/>}
        <path d={`M${x} 61V266`} strokeWidth={1} opacity=".7" strokeDasharray="4 6"/>
        {i>0 && y!==null && prev[1]!==null &&
          <path d={`M${prev.join(' ')}L${x} ${y}`} strokeWidth={4} />}
        <Label x={x} y={298} size={16}>0{i+1}</Label>
      </g>
    })}
    {dots.map(([x,y],i) => y===null ?
      <g key={i} fill={ink}><rect x={x-34} y={144} width={68} height={36} strokeDasharray="4 3" />
        <Label x={x} y={169} size={19} heavy>GAP</Label></g> :
      <g key={i}><circle cx={x} cy={y} r={i===2?16:10} fill={paper} stroke={ink} strokeWidth={2}/>
        {i===2 && <Label color={ink} x={x} y={y+7} size={21} heavy>0</Label>}</g>)}
    <path d="M68 321h368m-6-5 6 5-6 5" />
    <Label x={252} y={345} size={13}>ONE SECOND PER SLOT</Label>
  </g>
}

function Class({ face }) {
  return <g>
    <Label x={140} y={32} size={17} heavy>EAST · 13/20</Label>
    <Label x={362} y={32} size={17} heavy>WEST · 11/20</Label>
    <path d="M29 46h442M250 48V308M29 308H471" strokeWidth="1.4" />
    {face.rows.map((row,r) => <g key={r} transform={`translate(0 ${57+r*129})`}>
      <rect x={192} width={116} y={1} height={25} stroke={nil} fill={ink}/>
      <Label x={250} y={20} size={15}>{r ? 'RETAKES' : 'FIRST TESTS'}</Label>
      {['east','west'].map((room,c) => {
        const [m,n]=row[room], winner=row.leader.toLowerCase()===room
        return <g key={room} transform={`translate(${c===0 ? 140:362} 0)`}>
          {steps(n).map(i=><g key={i} transform={`translate(${-80+32*(i%5)} ${30+(n===5?17:0)+17*Math.floor(i/5)})`}>
            <rect x={2} y={2} width={26} height={12} strokeWidth={1.3} fill={i<m?paper:ink} />
          </g>)}
          {winner && <rect x={-88} y={88} width={176} height={29} fill={paper} stroke={nil}/>}
          <Label x={0} y={109} size={18} color={winner?ink:paper} heavy={winner}>{m}/{n} · {+(100*m/n).toFixed(1)}%</Label>
        </g>
      })}
    </g>)}
    <rect x={93} y={326} width={17} height={12} fill={paper}/>
    <Label x={123} y={338} size={14} align="start">PASS</Label>
    <rect x={232} y={326} width={17} height={12} />
    <Label x={262} y={338} size={14} align="start">DID NOT PASS</Label>
  </g>
}

function Power({ face, hatch }) {
  return <g>
    <path d="M44 101V64Q44 19 89 19H411Q456 19 456 64V101Z" fill={ink} />
    {steps(6).map(i => <circle key={i} cx={59+i%2*382} cy={64+Math.floor(i/2)*11} r={2} fill={paper} stroke={nil}/>)}
    {['0','0','1','8'].map((d,i) => <g key={i} transform={`translate(${92+i*53} 38)`}>
      <rect width={48} height={48} rx={3} fill={paper} stroke={nil} />
      <Label x={24} y={38} size={38} heavy color={ink}>{d}</Label>
      <path d="M0 24h48" stroke={ink} opacity=".6" strokeWidth="1.3"/>
    </g>)}
    <Label x={316} y={62} align="start" size={19} heavy>kWh</Label>
    <Label x={316} y={82} align="start" size={14}>IN 4 HRS</Label>
    <path d="M44 279H456M44 137H456" strokeWidth="1" strokeDasharray="3 4"/>
    <path d="M250 113V319" strokeWidth={2}/>
    {face.bins.map((bin, i) => <g key={i} transform={`translate(${56+i*102} 279)`}>
      <rect x={0} y={-bin*23.6} width={82} height={bin*23.6} fill={i<2 ? hatch : paper} strokeWidth={1.6}/>
      <rect x={20} y={-bin*11.8-16} width={42} height={32} stroke={nil} fill={i<2?ink:paper}/>
      <Label x={41} y={-bin*11.8+8} size={25} color={i<2?paper:ink} heavy>{bin}</Label>
      <Label x={41} y={26} size={17}>{3+i}–{4+i} pm</Label>
    </g>)}
    <path d="M244 315l6-6 6 6" />
    <Label x={250} y={338} size={15} heavy>5 pm · CLOSE</Label>
  </g>
}

function Sheet({ x, y, text, sub, highlight, hatch }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-55 10H56V98H-55Z" fill={hatch} strokeWidth={1.2}/>
    <path d="M-62 0H36L51 17V89H-62Z" fill={ink} strokeWidth={1.5}/>
    <path d="M36 0V17H51M-62 27H51" strokeWidth={1.5}/>
    <Label x={-52} y={19} size={14} align="start">{text}</Label>
    <rect x={-55} y={34} width={99} height={48} fill={highlight?paper:ink} stroke={nil}/>
    <Label x={-5} y={73} size={39} heavy color={highlight?ink:paper}>{sub}</Label>
  </g>
}

function Cell({ face, hatch }) {
  return <g>
    <path d="M250 80V120H111V146M250 120H390V146M111 216V274H390V216M250 274V289" strokeWidth={2.5}/>
    <path d="M105 137l6 6 6-6M384 137l6 6 6-6M244 282l6 6 6-6" />
    <Sheet x={255} y={15} text="BASE" sub={face.base} hatch={hatch}/>
    <Sheet x={116} y={148} text="EDIT 1" sub={7} highlight={face.base!==7} hatch={hatch}/>
    <Sheet x={395} y={148} text="EDIT 2" sub={9} highlight hatch={hatch}/>
    <g transform="translate(250 216)" strokeWidth={2.2}>
      <path d="M-19 17v-57q0-6 6-6h26q6 0 6 6v57M-19-6h38v9h-38zM-15 5v12M15 5v12"/>
      <path d="M-13-39V-14M0-39V-14M13-39V-14" strokeWidth={1.6}/>
    </g>
    <rect x={125} y={294} width={250} height={46} fill={paper}/>
    <Label x={250} y={325} size={23} color={ink} heavy>{face.value===null ? 'CHECK COUNT' : `${face.value} CHAIRS`}</Label>
  </g>
}

function Checklist({ face, hatch }) {
  return <g>
    <g transform="translate(24 58)">
      <rect x={10} y={10} width={262} height={204} fill={hatch} strokeWidth={1}/>
      <rect width={262} height={204} fill={ink}/>
      <path d="M0 32h262"/>
      {steps(3).map(i=><circle key={i} cx={15+i*15} cy={16} r={3} fill={paper} />)}
      <Label x={248} y={21} size={13} align="end">OPEN TAB</Label>
      {steps(3).map(i=><g key={i} transform={`translate(19 ${53+i*47})`}>
        <rect width={31} height={31} />
        {i===1?<><Tick x={15} y={16}/><Label x={45} align="start" y={22} size={19} heavy>Pack the cable</Label></>:
          <Rules x={45} y={10} width={i===2?123:152} height={10} count={2} strokeWidth={3}/>}
      </g>)}
    </g>
    <g transform="translate(414 177)">
      <path d="M-120 0h48m-9-8 9 8-9 8" strokeWidth={2.4}/>
      <path d="M-62-53H38L58-33V57H-62Z" strokeWidth={2} fill={ink}/>
      <path d="M-40-52v31h68v-31M10-46v17M-44 56V-7h85v63"/>
      <rect x={-17} y={7} width={31} height={31} />
      {face.result && <Tick x={-2} y={23}/>}
      <Label x={-2} y={88} size={15}>ON DISK</Label>
    </g>
    <path d="M19 305H480" strokeDasharray="2 6"/>
    <Label x={250} y={336} size={15} heavy>{face.written ? 'SAVE COMPLETE' : 'WRITE FAILED'}</Label>
  </g>
}

function Stream({ face, hatch }) {
  const water = 8 * face.rain
  return <g>
    <path d="M23 154L81 63L100 85L135 46L180 91L222 61L282 124L318 90L348 146Z" fill={hatch} strokeWidth={2}/>
    <path d="M68 83L81 63L95 80L82 76Z M111 72L135 46L160 71L137 64L129 73L124 66Z M196 82L222 61L244 85L222 76L213 81L210 74Z" fill={paper}/>
    <path d="M23 146Q78 130 113 143T208 144T332 143L337 290H23Z" fill={ink} stroke={nil}/>
    {[[53,107,41],[81,117,31],[103,107,49],[243,105,41],[273,97,54],[301,116,28],[320,100,53]].map(([x,y,h])=>
      <g key={x} transform={`translate(${x} ${y}) scale(${h/45})`}>
        <path d="M0 0L-12 24H-7L-16 38H16L7 24H12Z" fill={ink} strokeWidth={1.4}/>
        <path d="M0 29v16"/>
      </g>)}
    <path d="M23 162Q75 151 137 163T336 162" strokeWidth={2}/>
    {steps(22).map(i=><path key={i}
      d={`M${161+i*.88} 164 C ${253+i*1.6} ${175+i*.66}, ${118-i*3} ${186+i*.7}, ${111-i*2.8} ${201+i*1.3} S ${345+i*1.5} ${204+i*3.1}, ${274-i*12} 304`}
      strokeWidth={i%7===0?2:1} opacity={i===0||i===21?1:.7}/>)}
    {[[39,198,20],[24,226,19],[272,190,31],[301,217,25],[310,264,19],[20,265,22],[52,285,30]].map(([x,y,w],i)=>
      <Rules key={i} x={x} y={y} width={w} height={9} count={3}/>)}
    <path d="M356 55h98l-17 27v189q0 9-9 9h-44q-9 0-9-9V82Z" />
    <rect x={381} y={274-water} width={50} height={water} fill={paper} stroke={nil}/>
    {steps(21).map(i=><path key={i} d={`M${i%5===0?363:369} ${274-i*8}H376`}/>)}
    <path d="M348 114h121" strokeWidth={1.4} strokeDasharray="4 5"/>
    <Label x={446} y={108} size={14} align="start">20</Label>
    <Label x={405} y={313} size={22} heavy>{face.rain} mm</Label>
    <Label x={405} y={337} size={14}>48 HRS</Label>
  </g>
}

const drawings = { book: Book, beat: Beat, class: Class, meter: Power, cell: Cell, tick: Checklist, rain: Stream }

export default function Plate({ page, side, pulse, caption }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const Drawing = drawings[page.slug]
  return <div className="print-block">
    <div className="plate-top mono flex items-center justify-between">
      <span>FIG. {number(page.index+1)} / {side ? 'B' : 'A'}</span>
      <span>{dateLabel(page.date)} 2026</span>
    </div>
    <svg viewBox="0 0 500 360" aria-hidden="true" className="drawing mono" fill={nil} stroke={paper}
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" color={paper}>
      <defs>
        <pattern id={`hatch-${id}`} patternUnits="userSpaceOnUse" width={6} height={6} patternTransform="rotate(38)">
          <rect width={6} height={6} fill={ink} stroke={nil}/>
          <path d="M3 0v6" stroke={paper} strokeWidth={1.35}/>
        </pattern>
      </defs>
      <Drawing face={page.faces[side]} hatch={`url(#hatch-${id})`} pulse={pulse}/>
    </svg>
    <div className="plate-bottom mono flex items-center justify-between">
      <span aria-hidden="true" className="rule"/><span>{page.name}</span>
    </div>
    {caption}
  </div>
}
