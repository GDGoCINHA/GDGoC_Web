'use client'

import { memo, useId, useState } from 'react'
import { MousePointerClick, Presentation } from 'lucide-react'

export const shortcuts = ['스터디 · 세미나', '해커톤', 'GOAT 프로젝트', '네트워킹'] as const
export type Shortcut = 0 | 1 | 2 | 3

const marks = [
  <path key="code" d="M-18 -17-38 0l20 17M18 -17 38 0 18 17M7 -27-7 27" />,
  <path key="terminal" d="m-29 -21 22 21-22 21M4 21H31" />,
  <g key="branch">
    <circle cx="-19" cy="-23" r="8" />
    <circle cx="-19" cy="23" r="8" />
    <circle cx="19" cy="-23" r="8" />
    <path d="M-19-15v30M19-15C19 8-19-7-19 15" />
  </g>,
  <path key="hash" d="M-10-29-19 29M19-29 10 29M-28-11H31M-31 11H28" />
]
const colors = [
  'var(--color-blue)',
  'var(--color-red)',
  'var(--color-green)',
  'var(--color-yellow)'
]

function Legend({ index }: { index: Shortcut }) {
  return (
    <g
      stroke={index === 3 ? 'var(--color-black)' : 'white'}
      fill="none"
      strokeWidth="9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {marks[index]}
    </g>
  )
}

export function KeyIcon({ index, seminar }: { index: Shortcut; seminar?: boolean }) {
  return (
    <span className="keyicon" aria-hidden style={{ background: colors[index] }}>
      {seminar ? (
        <Presentation strokeWidth={2} />
      ) : (
        <svg viewBox="-50 -50 100 100">
          <Legend index={index} />
        </svg>
      )}
    </span>
  )
}

// 키와 받침대를 같은 평면에 투영한다. 명암 단계는 네 가지 브랜드 색에서 파생한다.
const plane = 'matrix(.94 .405 -.73 .565 0 0)'
const projection: [Shortcut, number, number][] = [
  [1, -69, -69],
  [3, 69, -69],
  [0, -69, 69],
  [2, 69, 69]
]
const shade = (c: string, d: number) =>
  `color-mix(in srgb, ${c}, ${d < 0 ? 'black' : 'white'} ${Math.abs(d)}%)`

function Gradient({
  id,
  stops,
  side = false
}: {
  id: string
  stops: [number, string, number?][]
  side?: boolean
}) {
  return (
    <linearGradient
      id={id}
      x1={side ? 0.055 : 0}
      y1={side ? 0.845 : 1}
      x2={side ? 0.945 : 1}
      y2={side ? 0.155 : 0}
    >
      {stops.map(([offset, color, opacity]) => (
        <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />
      ))}
    </linearGradient>
  )
}

function Layer({
  y,
  w,
  r,
  fill,
  stroke,
  thickness = 1,
  shadow,
  focus
}: {
  y: number
  w: number
  r: number
  fill: string
  stroke?: string
  thickness?: number
  shadow?: string
  focus?: boolean
}) {
  return (
    <rect
      transform={`translate(0 ${y}) ${plane}`}
      x={-w / 2}
      y={-w / 2}
      width={w}
      height={w}
      rx={r}
      fill={fill}
      stroke={stroke}
      strokeWidth={thickness}
      filter={shadow}
      className={focus ? 'focusline' : undefined}
    />
  )
}
function Stack({
  y,
  n,
  w,
  r,
  fill,
  taper = 0
}: {
  y: number
  n: number
  w: number
  r: number
  fill: string
  taper?: number
}) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <Layer
          key={i}
          y={y - i * 1.35}
          w={w - taper * i}
          r={r}
          fill={fill}
          stroke={fill}
          thickness={2.3}
        />
      ))}
    </>
  )
}

// 포커스와 포인터 이동으로 바뀌는 것은 안내 문구뿐이다. 도형은 다시 만들지 않는다.
const KeyboardArt = memo(function KeyboardArt({
  select,
  hint
}: {
  select: (index: Shortcut) => void
  hint: (index: Shortcut | null) => void
}) {
  const prefix = 'pad' + useId().replace(/:/g, '')
  const paint = (name: string) => `url(#${prefix}${name})`
  return (
    <svg
      className="keyboard"
      viewBox="0 0 600 462"
      role="group"
      aria-label="활동별 바로가기 키보드"
    >
      <defs>
        <Gradient
          id={prefix + 'wall'}
          side
          stops={[
            [0, '#232529'],
            [0.035, '#45484b'],
            [0.11, '#36383b'],
            [0.5, '#28292c'],
            [0.55, '#303135'],
            [0.58, '#1c1d20'],
            [0.94, '#17191b'],
            [0.99, '#303235'],
            [1, '#151719']
          ]}
        />
        <Gradient
          id={prefix + 'plate'}
          stops={[
            [0, '#53555a'],
            [0.36, '#333437'],
            [0.81, '#252629'],
            [1, '#414347']
          ]}
        />
        <Gradient
          id={prefix + 'shine'}
          stops={[
            [0, 'white', 0.52],
            [0.35, 'white', 0.23],
            [0.72, 'white', 0.04],
            [1, 'white', 0.18]
          ]}
        />
        <filter id={prefix + 'floor'} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id={prefix + 'contact'} x="-45%" y="-45%" width="190%" height="190%">
          <feGaussianBlur stdDeviation="4.5" />
        </filter>
        {colors.map((color, i) => {
          const mix = (d: number) => shade(color, d)
          const mid = mix(-9),
            dark = mix(-28),
            deep = mix(-49)
          return (
            <g key={color}>
              <Gradient
                id={prefix + 'side' + i}
                side
                stops={[
                  [0, deep],
                  [0.035, mid],
                  [0.1, dark],
                  [0.49, dark],
                  [0.54, mid],
                  [0.555, mid],
                  [0.595, dark],
                  [0.65, deep],
                  [0.955, deep],
                  [1, dark]
                ]}
              />
              <Gradient
                id={prefix + 'key' + i}
                stops={[
                  [0, mix(12)],
                  [0.3, color],
                  [0.72, color],
                  [1, mix(13)]
                ]}
              />
              <Gradient
                id={prefix + 'lip' + i}
                stops={[
                  [0, mix(35)],
                  [0.3, mix(10)],
                  [0.7, mid],
                  [1, mix(9)]
                ]}
              />
            </g>
          )
        })}
      </defs>
      <path
        d="M38 61h10m-5 -5v10M552 61h10m-5 -5v10M38 405h10m-5 -5v10M552 405h10m-5 -5v10"
        stroke="var(--color-gray-500)"
        opacity=".66"
      />
      <g transform="translate(300 232)">
        <g filter={paint('floor')} opacity=".8">
          <Layer y={56} w={298} r={34} fill="black" />
        </g>
        <Stack y={49} n={7} w={287} r={28} fill="#101012" />
        <Stack y={42} n={4} w={303} r={25} fill={paint('wall')} />
        <Layer y={36} w={307} r={26} fill="#111214" />
        <Stack y={33} n={25} w={310} r={28} fill={paint('wall')} />
        <Layer
          y={-1}
          w={310}
          r={28}
          fill={paint('plate')}
          stroke={paint('shine')}
          thickness={1.8}
        />
        <Layer y={-2} w={289} r={19} fill="#101113" stroke="#656669" />
        <Layer y={-2} w={282} r={18} fill="#17181b" stroke="#070708" thickness={2} />
        <g transform="matrix(.94 .405 0 1 -88 108)">
          <rect x="-6" y="-4" width="56" height="9" rx="4" fill="#141414" />
          {colors.map((color, i) => (
            <rect key={i} x={i * 12 + 0.3} y="-.8" width="8" height="2.8" fill={color} rx="1.2" />
          ))}
        </g>
        <g transform="matrix(.73 -.565 0 1 155 74)">
          <rect
            x="-21"
            y="-6"
            width="42"
            height="13"
            rx="6.5"
            stroke="#505155"
            strokeWidth="1.2"
            fill="#070707"
          />
          <rect x="-14" y="-.7" width="28" height="2.5" rx="1.25" fill="#53555a" />
          <circle cx="-30" r="1.8" />
          <circle cx="30" r="1.8" />
        </g>
        {projection.map(([i, x, y]) => (
          <g key={i} transform={`translate(${x * 0.94 - y * 0.73} ${x * 0.405 + y * 0.565})`}>
            <Layer y={0} w={136} r={16} fill="black" shadow={paint('contact')} />
            <Layer y={-5} w={130} r={16} fill="#09090a" />
            <g
              className="key"
              role="button"
              aria-haspopup="dialog"
              aria-label={shortcuts[i] + ' 소개'}
              tabIndex={0}
              onMouseEnter={() => hint(i)}
              onMouseLeave={() => hint(null)}
              onFocus={() => hint(i)}
              onBlur={() => hint(null)}
              onClick={() => select(i)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  if (!e.repeat) select(i)
                }
              }}
            >
              <g className="cap">
                <Stack y={-8} n={4} w={131} r={16} fill={shade(colors[i], -52)} />
                <Stack y={-13} n={32} w={131} r={17} fill={paint('side' + i)} taper={0.465} />
                <Layer
                  y={-56}
                  w={116.7}
                  r={17}
                  fill={paint('lip' + i)}
                  stroke={paint('lip' + i)}
                  thickness={1.5}
                />
                <Layer
                  y={-58}
                  w={114}
                  r={17}
                  fill={paint('lip' + i)}
                  stroke={paint('shine')}
                  thickness={1.5}
                />
                <Layer y={-59} w={110} r={16} fill={paint('key' + i)} stroke={paint('shine')} />
                <Layer y={-60} w={114} r={17} fill="none" focus />
                <g transform={`translate(0 -59) ${plane} scale(1.03)`}>
                  <Legend index={i} />
                </g>
              </g>
            </g>
          </g>
        ))}
      </g>
    </svg>
  )
})

export default function ActivityKeyboard({ onSelect }: { onSelect: (index: Shortcut) => void }) {
  const [hover, setHover] = useState<Shortcut | null>(null)
  return (
    <div className="art">
      <KeyboardArt select={onSelect} hint={setHover} />
      <div className="tip" aria-hidden>
        <MousePointerClick className="i" />
        {hover === null ? '키를 눌러 활동을 살펴보세요' : shortcuts[hover] + ' 살펴보기'}
      </div>
    </div>
  )
}
