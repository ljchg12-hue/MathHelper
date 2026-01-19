import { useEffect, useRef, useState, useCallback, useId } from 'react'
import functionPlot from 'function-plot'
import Card from './Card'
import {
  convertToPlotFormat,
  calculateDomain,
  calculateRange,
  generateGraphTitle,
  isGraphable,
  extractVariables
} from '../utils/graphHelper'
import {
  analyzeGraph,
  naturalLanguageToExpression,
  checkGraphHelperStatus,
  type GraphAnalysis,
  type NaturalLanguageToExpression,
} from '../services/aiGraphHelper'

// ============================================
// 보안: function-plot 입력 검증 (unsafe-eval XSS 방지)
// ============================================
const DANGEROUS_GRAPH_PATTERNS = [
  /<script/i,
  /javascript:/i,
  /on\w+\s*=/i,
  /eval\s*\(/i,
  /Function\s*\(/i,
  /require\s*\(/i,
  /import\s*\(/i,
  /process\./i,
  /child_process/i,
  /\bexec\s*\(/i,
  /\bspawn\s*\(/i,
  /__proto__/i,
  /constructor\s*\[/i,
  /prototype/i
]

/**
 * function-plot에 전달하기 전 수식 검증
 * unsafe-eval 환경에서 XSS 공격 방지
 */
function sanitizeForGraph(expr: string): { safe: boolean; error?: string } {
  if (!expr || typeof expr !== 'string') {
    return { safe: false, error: '수식이 비어있습니다' }
  }

  // 길이 제한 (DoS 방지)
  if (expr.length > 500) {
    return { safe: false, error: '수식이 너무 깁니다 (최대 500자)' }
  }

  // 위험한 패턴 검사
  for (const pattern of DANGEROUS_GRAPH_PATTERNS) {
    if (pattern.test(expr)) {
      return { safe: false, error: '허용되지 않는 문자열이 포함되어 있습니다' }
    }
  }

  // 허용된 문자만 포함 확인 (수학 표현식 + 변수)
  // 허용: 숫자, 영문자, 수학연산자, 괄호, 공백, 점, 쉼표
  const allowedPattern = /^[0-9a-zA-Z\s\+\-\*\/\^\(\)\[\]\{\}\.\,\|\=\<\>\!\&\%\_]+$/
  if (!allowedPattern.test(expr)) {
    return { safe: false, error: '허용되지 않는 문자가 포함되어 있습니다' }
  }

  return { safe: true }
}

interface GraphViewProps {
  expression: string
  mode: string
  variable?: string
  result?: any
  show?: boolean
}

// ✅ v1.0.32: function-plot 옵션 타입 (공식 문서 기반)
interface FunctionPlotOptions {
  target: string | HTMLElement
  title?: string
  width?: number
  height?: number
  xAxis?: {
    label?: string
    domain?: [number, number]
  }
  yAxis?: {
    label?: string
    domain?: [number, number]
  }
  grid?: boolean
  disableZoom?: boolean
  data: Array<{
    fn: string
    sampler?: 'interval' | 'builtIn'
    graphType?: 'polyline' | 'scatter' | 'interval'
    nSamples?: number
    color?: string
    range?: [number, number]
  }>
  annotations?: Array<{
    x?: number
    y?: number
    text: string
  }>
}

export default function GraphView({
  expression,
  mode,
  variable = 'x',
  result,
  show = true
}: GraphViewProps) {
  const graphRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [debugInfo, setDebugInfo] = useState<string>('')

  // ✅ 고유 ID 생성 (React 18+)
  const uniqueId = useId()
  const containerId = `graph-container-${uniqueId.replace(/:/g, '')}`

  // ✅ v1.0.39: AI 그래프 도우미 상태
  const [aiAvailable, setAiAvailable] = useState(false)
  const [aiChecking, setAiChecking] = useState(true)
  const [showAnalysis, setShowAnalysis] = useState(false)
  const [graphAnalysis, setGraphAnalysis] = useState<GraphAnalysis | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [showNaturalInput, setShowNaturalInput] = useState(false)
  const [naturalInput, setNaturalInput] = useState('')
  const [isConverting, setIsConverting] = useState(false)
  const [convertedResult, setConvertedResult] = useState<NaturalLanguageToExpression | null>(null)

  // ✅ AI 상태 확인
  useEffect(() => {
    const checkAI = async () => {
      setAiChecking(true)
      try {
        const status = await checkGraphHelperStatus()
        setAiAvailable(status.available)
      } catch {
        setAiAvailable(false)
      }
      setAiChecking(false)
    }
    checkAI()
  }, [])

  // ✅ AI 그래프 분석
  const handleAnalyzeGraph = async () => {
    if (!expression || isAnalyzing) return

    setIsAnalyzing(true)
    setShowAnalysis(true)
    try {
      const analysis = await analyzeGraph(expression, variable)
      setGraphAnalysis(analysis)
    } catch (err) {
      console.error('그래프 분석 실패:', err)
      setGraphAnalysis(null)
    }
    setIsAnalyzing(false)
  }

  // ✅ 자연어 → 수식 변환
  const handleConvertNatural = async () => {
    if (!naturalInput.trim() || isConverting) return

    setIsConverting(true)
    try {
      const result = await naturalLanguageToExpression(naturalInput)
      setConvertedResult(result)
    } catch (err) {
      console.error('변환 실패:', err)
      setConvertedResult(null)
    }
    setIsConverting(false)
  }

  // ✅ v1.0.32: 그래프 렌더링 함수 (참조 자료 기반 재작성)
  const renderGraph = useCallback(() => {
    const container = graphRef.current
    if (!container) {
      console.warn('[GraphView] Container ref is null')
      return
    }

    // 이전 그래프 제거
    container.innerHTML = ''

    // 변수 추출
    const variables = extractVariables(expression)
    if (variables.length === 0) {
      setError(null)
      setDebugInfo('변수가 없는 상수 수식')
      return
    }

    // 그래프 가능 여부 확인
    if (!isGraphable(expression, mode)) {
      setError('이 수식은 그래프로 표현할 수 없습니다')
      return
    }

    try {
      setError(null)

      // ✅ v1.0.33: 보안 검증 (unsafe-eval XSS 방지)
      const originalCheck = sanitizeForGraph(expression)
      if (!originalCheck.safe) {
        setError(originalCheck.error || '수식 검증 실패')
        return
      }

      // ✅ 수식 변환 (function-plot 형식)
      const plotExpr = convertToPlotFormat(expression, variable)

      // ✅ v1.0.33: 변환된 수식도 재검증
      const convertedCheck = sanitizeForGraph(plotExpr)
      if (!convertedCheck.safe) {
        setError(convertedCheck.error || '변환된 수식 검증 실패')
        return
      }

      console.log('[GraphView] Original:', expression)
      console.log('[GraphView] Converted:', plotExpr)
      console.log('[GraphView] Security check: PASSED')
      setDebugInfo(`수식: ${plotExpr}`)

      // ✅ 범위 계산
      const domain = calculateDomain(expression)
      const range = calculateRange(expression)

      // ✅ 컨테이너 크기 (최소값 보장)
      const width = Math.max(container.clientWidth || 400, 300)
      const height = 400

      // ✅ v1.0.33: function-plot 라이브러리 로드 확인
      if (typeof functionPlot !== 'function') {
        console.error('[GraphView] functionPlot is not a function:', typeof functionPlot, functionPlot)
        throw new Error('그래프 라이브러리를 로드할 수 없습니다 (초기화 오류)')
      }

      // ✅ function-plot 옵션 (공식 문서 기반)
      const options: FunctionPlotOptions = {
        target: container,  // HTMLElement 직접 전달
        width,
        height,
        grid: true,
        disableZoom: false,
        xAxis: {
          label: variable,
          domain: domain
        },
        yAxis: {
          label: `f(${variable})`,
          domain: range
        },
        data: [
          {
            fn: plotExpr,
            // ✅ v1.0.34: sampler 옵션 제거 (기본값 사용으로 호환성 향상)
            graphType: 'polyline',
            color: '#2563eb'
          }
        ]
      }

      // ✅ solve 모드: 해를 점으로 표시
      if (mode === 'solve' && result?.solutions && result.solutions.length > 0) {
        options.annotations = result.solutions
          .filter((sol: any) => !isNaN(Number(sol)))
          .map((sol: any) => ({
            x: Number(sol),
            y: 0,
            text: `x=${Number(sol).toFixed(2)}`
          }))
      }

      // ✅ 그래프 렌더링
      console.log('[GraphView] Rendering with options:', options)
      functionPlot(options)
      console.log('[GraphView] Render success')

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err)
      console.error('[GraphView] Render error:', errorMsg)
      setError(`그래프 오류: ${errorMsg}`)
      setDebugInfo(`에러: ${errorMsg}`)
    }
  }, [expression, mode, variable, result])

  // ✅ 표시 상태 및 수식 변경 시 렌더링
  useEffect(() => {
    if (!show || !expression.trim()) return

    // DOM이 준비될 때까지 대기
    const timer = setTimeout(() => {
      renderGraph()
    }, 150)

    return () => clearTimeout(timer)
  }, [show, expression, mode, variable, result, renderGraph])

  // ✅ 윈도우 리사이즈 대응
  useEffect(() => {
    if (!show) return

    let resizeTimer: NodeJS.Timeout
    const handleResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        renderGraph()
      }, 250)
    }

    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      clearTimeout(resizeTimer)
    }
  }, [show, renderGraph])

  // ✅ 표시 조건
  if (!show) return null

  const variables = extractVariables(expression)
  if (variables.length === 0) return null

  return (
    <Card>
      <div className="space-y-3">
        {/* 헤더 */}
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
            📊 그래프
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {generateGraphTitle(expression, mode, variable)}
            </span>
            {/* AI 상태 표시 */}
            {!aiChecking && (
              <span className={`w-2 h-2 rounded-full ${aiAvailable ? 'bg-green-500' : 'bg-gray-400'}`}
                title={aiAvailable ? 'AI 사용 가능' : 'AI 미연결'} />
            )}
          </div>
        </div>

        {/* ✅ v1.0.39: AI 기능 버튼 */}
        {aiAvailable && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleAnalyzeGraph}
              disabled={isAnalyzing || !expression}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-all flex items-center gap-1 ${
                isAnalyzing
                  ? 'bg-gray-200 text-gray-500 cursor-wait'
                  : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 shadow-sm'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <span className="animate-spin">⏳</span> 분석 중...
                </>
              ) : (
                <>🤖 AI 그래프 분석</>
              )}
            </button>
            <button
              onClick={() => setShowNaturalInput(!showNaturalInput)}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${
                showNaturalInput
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-300'
              }`}
            >
              💬 자연어 입력
            </button>
          </div>
        )}

        {/* ✅ 자연어 입력 UI */}
        {showNaturalInput && aiAvailable && (
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg space-y-2">
            <p className="text-sm text-blue-800 dark:text-blue-300 font-medium">
              💬 자연어로 그래프 수식 입력
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={naturalInput}
                onChange={(e) => setNaturalInput(e.target.value)}
                placeholder="예: x의 제곱, 사인함수, 1/x 그래프"
                className="flex-1 px-3 py-2 border border-blue-300 dark:border-blue-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-blue-500"
                onKeyDown={(e) => e.key === 'Enter' && handleConvertNatural()}
              />
              <button
                onClick={handleConvertNatural}
                disabled={isConverting || !naturalInput.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium text-sm hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all"
              >
                {isConverting ? '변환 중...' : '변환'}
              </button>
            </div>
            {/* 변환 결과 */}
            {convertedResult && (
              <div className={`p-2 rounded-lg text-sm ${
                convertedResult.success
                  ? 'bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-700'
                  : 'bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700'
              }`}>
                {convertedResult.success ? (
                  <div className="space-y-1">
                    <p className="font-medium text-green-800 dark:text-green-300">
                      ✅ 변환 결과: <code className="bg-green-200 dark:bg-green-800 px-1 rounded">{convertedResult.expression}</code>
                    </p>
                    <p className="text-green-700 dark:text-green-400 text-xs">
                      {convertedResult.explanation}
                    </p>
                    {convertedResult.suggestions && convertedResult.suggestions.length > 0 && (
                      <p className="text-green-600 dark:text-green-500 text-xs">
                        💡 관련 수식: {convertedResult.suggestions.join(', ')}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-red-700 dark:text-red-400">
                    ❌ {convertedResult.explanation}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* ✅ 그래프 컨테이너 (항상 렌더링) */}
        <div
          id={containerId}
          ref={graphRef}
          className="w-full bg-white dark:bg-gray-800 rounded-lg border-2 border-gray-200 dark:border-gray-700 overflow-hidden"
          style={{
            minHeight: '400px',
            minWidth: '300px',
            position: 'relative'
          }}
        />

        {/* ✅ v1.0.39: AI 그래프 분석 결과 */}
        {showAnalysis && (
          <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-200 dark:border-purple-700 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-bold text-purple-800 dark:text-purple-300 flex items-center gap-2">
                🤖 AI 그래프 분석
              </h4>
              <button
                onClick={() => setShowAnalysis(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                ✕
              </button>
            </div>
            {isAnalyzing ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-pulse text-purple-600 dark:text-purple-400">
                  🔄 그래프 특성 분석 중...
                </div>
              </div>
            ) : graphAnalysis?.success ? (
              <div className="space-y-3 text-sm">
                {/* 함수 유형 */}
                <div className="flex items-start gap-2">
                  <span className="font-medium text-purple-700 dark:text-purple-300 min-w-[80px]">📌 함수 유형:</span>
                  <span className="text-gray-800 dark:text-gray-200">{graphAnalysis.characteristics.type}</span>
                </div>
                {/* 정의역/치역 */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="font-medium text-purple-700 dark:text-purple-300">📐 정의역:</span>
                    <p className="text-gray-700 dark:text-gray-300 text-xs mt-1">{graphAnalysis.characteristics.domain}</p>
                  </div>
                  <div>
                    <span className="font-medium text-purple-700 dark:text-purple-300">📏 치역:</span>
                    <p className="text-gray-700 dark:text-gray-300 text-xs mt-1">{graphAnalysis.characteristics.range}</p>
                  </div>
                </div>
                {/* 절편 */}
                {graphAnalysis.characteristics.intercepts.length > 0 && (
                  <div>
                    <span className="font-medium text-purple-700 dark:text-purple-300">📍 절편:</span>
                    <ul className="text-gray-700 dark:text-gray-300 text-xs mt-1 ml-4 list-disc">
                      {graphAnalysis.characteristics.intercepts.map((i, idx) => (
                        <li key={idx}>{i}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {/* 극값 */}
                {graphAnalysis.characteristics.extrema.length > 0 && (
                  <div>
                    <span className="font-medium text-purple-700 dark:text-purple-300">⛰️ 극값:</span>
                    <ul className="text-gray-700 dark:text-gray-300 text-xs mt-1 ml-4 list-disc">
                      {graphAnalysis.characteristics.extrema.map((e, idx) => (
                        <li key={idx}>{e}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {/* 점근선 */}
                {graphAnalysis.characteristics.asymptotes.length > 0 && (
                  <div>
                    <span className="font-medium text-purple-700 dark:text-purple-300">📉 점근선:</span>
                    <ul className="text-gray-700 dark:text-gray-300 text-xs mt-1 ml-4 list-disc">
                      {graphAnalysis.characteristics.asymptotes.map((a, idx) => (
                        <li key={idx}>{a}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {/* 대칭성 */}
                {graphAnalysis.characteristics.symmetry && (
                  <div className="flex items-start gap-2">
                    <span className="font-medium text-purple-700 dark:text-purple-300 min-w-[80px]">🔄 대칭성:</span>
                    <span className="text-gray-700 dark:text-gray-300">{graphAnalysis.characteristics.symmetry}</span>
                  </div>
                )}
                {/* 증감 */}
                {graphAnalysis.characteristics.behavior && (
                  <div>
                    <span className="font-medium text-purple-700 dark:text-purple-300">📈 증감:</span>
                    <p className="text-gray-700 dark:text-gray-300 text-xs mt-1">{graphAnalysis.characteristics.behavior}</p>
                  </div>
                )}
                {/* 종합 설명 */}
                <div className="mt-3 p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <p className="text-gray-800 dark:text-gray-200">{graphAnalysis.explanation}</p>
                </div>
                {/* 학습 팁 */}
                {graphAnalysis.tips && graphAnalysis.tips.length > 0 && (
                  <div className="p-2 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg">
                    <p className="text-yellow-800 dark:text-yellow-300 text-xs">
                      💡 {graphAnalysis.tips.join(' ')}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-red-600 dark:text-red-400 text-sm">
                ❌ 그래프 분석에 실패했습니다.
              </p>
            )}
          </div>
        )}

        {/* 에러 메시지 */}
        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-700 dark:text-red-400">
              ⚠️ {error}
            </p>
          </div>
        )}

        {/* 디버그 정보 (개발 모드) */}
        {process.env.NODE_ENV === 'development' && debugInfo && (
          <div className="text-xs text-gray-400 font-mono">
            {debugInfo}
          </div>
        )}

        {/* 안내 */}
        <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
          <p>💡 마우스 드래그: 이동 / 스크롤: 확대·축소</p>
          <p>📌 파란선: f({variable}) 그래프</p>
          {mode === 'solve' && result?.solutions?.length > 0 && (
            <p>🎯 점: 방정식의 해</p>
          )}
          {aiAvailable && (
            <p>🤖 AI 분석: 그래프 특성을 자동으로 분석합니다</p>
          )}
        </div>
      </div>
    </Card>
  )
}
