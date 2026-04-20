import { useState } from 'react'

export default function VibeCodingCard() {
  const [expanded, setExpanded] = useState(false)

  return (
    <div
      onClick={() => setExpanded(prev => !prev)}
      className="cursor-pointer mt-10 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden select-none"
      style={{ maxWidth: 480, width: '100%' }}
    >
      <div className="p-5 flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
          <span className="text-xl">⚡</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-gray-900">Vibe Coding이란?</p>
            <svg
              className={`w-4 h-4 text-gray-400 transition-transform duration-300 shrink-0 ${expanded ? 'rotate-180' : ''}`}
              fill="none" viewBox="0 0 24 24" stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">AI와 함께하는 새로운 개발 방식</p>
        </div>
      </div>

      <div
        className="transition-all duration-500 ease-in-out"
        style={{
          maxHeight: expanded ? '400px' : '0px',
          opacity: expanded ? 1 : 0,
        }}
      >
        <div className="px-5 pb-5 space-y-3">
          <div className="h-px bg-gray-100" />
          <p className="text-sm text-gray-600 leading-relaxed">
            <span className="font-semibold text-blue-600">Vibe Coding</span>은 AI와 자연스럽게 대화하듯 코드를 작성하는 개발 방식이에요. 복잡한 문법을 외우는 대신, 원하는 것을 말하면 AI가 코드로 구현해줍니다.
          </p>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {[
              { icon: '🤝', title: '협업', desc: 'AI가 페어 프로그래머' },
              { icon: '🚀', title: '속도', desc: '10배 빠른 개발' },
              { icon: '💡', title: '창의성', desc: '아이디어에 집중' },
              { icon: '📚', title: '학습', desc: '코드로 배우는 즐거움' },
            ].map(item => (
              <div key={item.title} className="rounded-xl bg-gray-50 p-3 flex gap-2 items-start">
                <span className="text-base">{item.icon}</span>
                <div>
                  <p className="text-xs font-semibold text-gray-800">{item.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400 text-center pt-1">
            이 뉴스레터는 Vibe Coding으로 만들었어요 ✨
          </p>
        </div>
      </div>
    </div>
  )
}
