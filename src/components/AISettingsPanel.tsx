/**
 * AI 설정 패널 (v1.0.42 개선)
 * GLM API 키 설정 및 AI 서비스 상태 확인
 *
 * 수정사항 v1.0.42:
 * - testConnection 메서드 사용
 * - 상세 에러 메시지 표시
 * - 불필요한 API 호출 제거
 */

import { useState, useEffect } from 'react'
import Card from './Card'
import { glmService } from '../services/glmService'

interface TestResult {
  success: boolean
  message: string
  details?: string
}

export default function AISettingsPanel() {
  const [apiKey, setApiKey] = useState('')
  const [hasApiKey, setHasApiKey] = useState(false)
  const [loading, setLoading] = useState(false)
  const [testResult, setTestResult] = useState<TestResult | null>(null)
  const [showApiKey, setShowApiKey] = useState(false)

  // 초기 상태 확인 (API 호출 없음)
  useEffect(() => {
    setHasApiKey(glmService.hasApiKey())
  }, [])

  // API 키 저장 및 테스트
  const handleSaveApiKey = async () => {
    if (!apiKey.trim()) {
      setTestResult({ success: false, message: 'API 키를 입력해주세요.' })
      return
    }

    setLoading(true)
    setTestResult(null)

    try {
      // API 키 저장
      glmService.setApiKey(apiKey.trim())

      // 연결 테스트
      const result = await glmService.testConnection()

      if (result.success) {
        setTestResult({
          success: true,
          message: result.message,
          details: result.details
        })
        setHasApiKey(true)
        setApiKey('') // 입력 필드 초기화
      } else {
        setTestResult({
          success: false,
          message: result.message,
          details: result.details
        })
        // 실패 시 API 키 삭제
        glmService.clearApiKey()
        setHasApiKey(false)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'API 키 저장 실패'
      setTestResult({
        success: false,
        message,
        details: glmService.getLastError() || undefined
      })
      glmService.clearApiKey()
      setHasApiKey(false)
    }

    setLoading(false)
  }

  // API 키 삭제
  const handleClearApiKey = () => {
    glmService.clearApiKey()
    setHasApiKey(false)
    setTestResult({ success: true, message: 'API 키가 삭제되었습니다.' })
  }

  // AI 테스트
  const handleTestAI = async () => {
    setLoading(true)
    setTestResult(null)

    try {
      const response = await glmService.generate(
        '1 + 1 = ? 간단히 답만 말해주세요.',
        { maxTokens: 50 }
      )

      setTestResult({
        success: true,
        message: '테스트 성공!',
        details: `응답: "${response.substring(0, 100)}${response.length > 100 ? '...' : ''}"`
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'AI 테스트 실패'
      setTestResult({
        success: false,
        message,
        details: glmService.getLastError() || undefined
      })
    }

    setLoading(false)
  }

  // 연결 재테스트
  const handleRetest = async () => {
    setLoading(true)
    setTestResult(null)

    const result = await glmService.testConnection()
    setTestResult({
      success: result.success,
      message: result.message,
      details: result.details
    })

    setLoading(false)
  }

  const config = glmService.getConfig()

  return (
    <Card>
      <div className="space-y-6">
        {/* 헤더 */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">AI 설정</h2>
          <p className="text-gray-600">GLM API 연결을 설정합니다 (v1.0.42)</p>
        </div>

        {/* 현재 상태 */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-gray-800">서비스 상태</h3>

          <div
            className={`p-4 rounded-lg flex items-center justify-between ${
              hasApiKey
                ? 'bg-green-50 border border-green-200'
                : 'bg-gray-50 border border-gray-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">
                {hasApiKey ? '🟢' : '⚪'}
              </span>
              <div>
                <div className="font-medium">GLM API (z.ai)</div>
                <div className="text-sm text-gray-600">
                  {hasApiKey ? 'API 키 설정됨' : 'API 키 미설정'}
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  모델: {config.model} | URL: {config.baseUrl}
                </div>
              </div>
            </div>
            {hasApiKey && (
              <button
                onClick={handleRetest}
                disabled={loading}
                className="px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 text-sm rounded transition-all disabled:opacity-50"
              >
                {loading ? '테스트 중...' : '연결 테스트'}
              </button>
            )}
          </div>
        </div>

        {/* GLM API 키 설정 */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-gray-800">API 키 설정</h3>

          {hasApiKey ? (
            <div className="space-y-2">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-green-700">API 키가 저장되어 있습니다</span>
                  <button
                    onClick={handleClearApiKey}
                    className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-700 text-sm rounded transition-all"
                  >
                    삭제
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative">
                <input
                  type={showApiKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="z.ai API 키를 입력하세요"
                  className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && apiKey.trim() && !loading) {
                      handleSaveApiKey()
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showApiKey ? '🙈' : '👁️'}
                </button>
              </div>

              <button
                onClick={handleSaveApiKey}
                disabled={loading || !apiKey.trim()}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? '연결 테스트 중...' : 'API 키 저장 및 테스트'}
              </button>

              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-800">
                  <strong>API 키 발급:</strong>{' '}
                  <a
                    href="https://z.ai/manage-apikey/apikey-list"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-blue-600"
                  >
                    z.ai 대시보드
                  </a>
                  에서 발급받으세요.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 테스트 결과 */}
        {testResult && (
          <div
            className={`p-4 rounded-lg ${
              testResult.success
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
            }`}
          >
            <div className="flex items-start gap-2">
              <span>{testResult.success ? '✅' : '❌'}</span>
              <div className="flex-1">
                <div className={testResult.success ? 'text-green-700' : 'text-red-700'}>
                  {testResult.message}
                </div>
                {testResult.details && (
                  <div className="text-xs text-gray-600 mt-2 p-2 bg-white/50 rounded font-mono break-all">
                    {testResult.details}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* AI 테스트 버튼 */}
        {hasApiKey && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-800">AI 테스트</h3>
            <button
              onClick={handleTestAI}
              disabled={loading}
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '테스트 중...' : 'AI 응답 테스트 (1+1=?)'}
            </button>
          </div>
        )}

        {/* 안내 */}
        <div className="p-4 bg-gray-50 border-l-4 border-gray-400 rounded">
          <p className="text-sm text-gray-700">
            <strong>사용 안내</strong>
            <br />
            • GLM-4.7 모델 사용 (z.ai 제공)
            <br />
            • API 키는 로컬에 암호화되어 저장됩니다
            <br />
            • 문제 발생 시 개발자 도구(F12)에서 콘솔 로그를 확인하세요
          </p>
        </div>
      </div>
    </Card>
  )
}
