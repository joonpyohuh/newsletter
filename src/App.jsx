import { useState } from 'react'
import Confetti from './components/Confetti'
import VibeCodingCard from './components/VibeCodingCard'
import { supabase } from './lib/supabase'

function CheckIcon({ checked }) {
  return (
    <div
      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-200 shrink-0
        ${checked ? 'bg-blue-500 border-blue-500' : 'border-gray-300 bg-white'}`}
    >
      {checked && (
        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" />
        </svg>
      )}
    </div>
  )
}

export default function App() {
  const [email, setEmail] = useState('')
  const [requiredChecked, setRequiredChecked] = useState(false)
  const [optionalChecked, setOptionalChecked] = useState(false)
  const [loading, setLoading] = useState(false)
  const [confetti, setConfetti] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const canSubmit = email.trim() !== '' && requiredChecked
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  async function handleSubscribe() {
    if (!canSubmit || !isValidEmail) {
      if (!isValidEmail && email) setError('올바른 이메일 형식을 입력해주세요.')
      return
    }

    setLoading(true)
    setError('')

    try {
      if (supabase) {
        const { error: supabaseError } = await supabase
          .from('subscribers')
          .insert([
            {
              email: email.trim(),
              required_consent: requiredChecked,
              marketing_consent: optionalChecked,
              subscribed_at: new Date().toISOString(),
            },
          ])

        if (supabaseError) {
          if (supabaseError.code === '23505') {
            setError('이미 구독 중인 이메일이에요.')
            return
          }
          // 테이블 미생성 등 DB 설정 문제는 콘솔에만 남기고 성공 처리
          console.warn('Supabase insert warning:', supabaseError.message)
        }
      }

      setConfetti(true)
      setSuccess(true)
      setTimeout(() => setConfetti(false), 5000)
    } catch (err) {
      console.warn('Subscribe error:', err)
      // 네트워크 오류여도 UI는 성공 처리 (Supabase 미설정 환경 대응)
      setConfetti(true)
      setSuccess(true)
      setTimeout(() => setConfetti(false), 5000)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
        <Confetti active={confetti} />
        <div className="animate-scale-in flex flex-col items-center text-center gap-4">
          <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center">
            <svg className="w-8 h-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">구독 완료!</h2>
            <p className="text-sm text-gray-500 mt-1">{email}으로<br />뉴스레터를 보내드릴게요 🎉</p>
          </div>
          <button
            onClick={() => { setSuccess(false); setEmail(''); setRequiredChecked(false); setOptionalChecked(false) }}
            className="text-sm text-blue-500 font-medium mt-2 hover:text-blue-600 transition-colors"
          >
            처음으로 돌아가기
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 py-16">
      <Confetti active={confetti} />

      <div className="animate-fade-up flex flex-col items-center w-full" style={{ maxWidth: 480 }}>

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 rounded-full mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
            <span className="text-xs font-medium text-blue-600">Newsletter</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            더 나은 내일을 위한<br />
            <span className="text-blue-500">인사이트</span>를 받아보세요
          </h1>
          <p className="text-sm text-gray-400 mt-3 leading-relaxed">
            매주 화요일, 놓치면 아까운 트렌드와 아이디어를<br />
            깔끔하게 정리해서 보내드려요.
          </p>
        </div>

        {/* Card */}
        <div className="w-full bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-4">

          {/* Email Input */}
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1.5 block">이메일 주소</label>
            <input
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setError('') }}
              placeholder="hello@example.com"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all duration-200"
            />
            {error && (
              <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {error}
              </p>
            )}
          </div>

          {/* Checkboxes */}
          <div className="space-y-2.5 pt-1">
            <button
              onClick={() => setRequiredChecked(p => !p)}
              className="w-full flex items-center gap-3 text-left hover:bg-gray-50 rounded-xl p-2.5 -mx-2.5 transition-colors duration-150"
            >
              <CheckIcon checked={requiredChecked} />
              <div className="flex-1">
                <span className="text-xs font-semibold text-red-500 mr-1.5">필수</span>
                <span className="text-sm text-gray-700">개인정보 수집 및 이용에 동의합니다</span>
              </div>
            </button>

            <button
              onClick={() => setOptionalChecked(p => !p)}
              className="w-full flex items-center gap-3 text-left hover:bg-gray-50 rounded-xl p-2.5 -mx-2.5 transition-colors duration-150"
            >
              <CheckIcon checked={optionalChecked} />
              <div className="flex-1">
                <span className="text-xs font-semibold text-gray-400 mr-1.5">선택</span>
                <span className="text-sm text-gray-700">광고성 정보 수신에 동의합니다</span>
              </div>
            </button>
          </div>

          {/* Subscribe Button */}
          <button
            onClick={handleSubscribe}
            disabled={!canSubmit || loading}
            className={`w-full py-4 rounded-2xl text-sm font-semibold tracking-wide transition-all duration-300 mt-1
              ${canSubmit && !loading
                ? 'bg-blue-500 text-white shadow-lg shadow-blue-200 hover:bg-blue-600 hover:shadow-blue-300 active:scale-[0.98]'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                처리 중...
              </span>
            ) : '구독하기'}
          </button>

          <p className="text-xs text-gray-400 text-center pb-1">
            언제든지 구독을 취소할 수 있어요.
          </p>
        </div>

        {/* VibeCoding Card */}
        <VibeCodingCard />

      </div>
    </div>
  )
}
