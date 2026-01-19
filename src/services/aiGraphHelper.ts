/**
 * AI 그래프 도우미 서비스 v1.0
 * 통합 AI 서비스 사용 (GLM API 메인, Ollama 폴백)
 *
 * 기능:
 * 1. 그래프 분석 - 함수의 특성(극값, 점근선, 교점 등) AI 분석
 * 2. 자연어 → 수식 변환 - "x제곱 그려줘" → "x^2"
 */

import { unifiedAIService } from './unifiedAIService'

export interface GraphAnalysis {
  success: boolean
  characteristics: {
    type: string           // 함수 유형 (다항함수, 지수함수 등)
    domain: string         // 정의역
    range: string          // 치역
    intercepts: string[]   // 절편
    extrema: string[]      // 극값
    asymptotes: string[]   // 점근선
    symmetry: string       // 대칭성
    behavior: string       // 함수의 행동 (증가/감소)
  }
  explanation: string      // 종합 설명
  tips?: string[]          // 학습 팁
}

export interface NaturalLanguageToExpression {
  success: boolean
  expression: string       // 변환된 수식
  explanation: string      // 변환 과정 설명
  confidence: 'high' | 'medium' | 'low'
  suggestions?: string[]   // 관련 수식 제안
}

export interface AIGraphStatus {
  available: boolean
  message: string
  provider?: string
}

/**
 * 그래프 함수 분석
 * 주어진 수식의 그래프 특성을 AI로 분석
 */
export async function analyzeGraph(
  expression: string,
  variable: string = 'x'
): Promise<GraphAnalysis> {
  const prompt = `당신은 수학 그래프 분석 전문가입니다. 주어진 함수를 분석하여 그래프의 특성을 설명해주세요.

## ⚠️ 언어 규칙 (필수)
- 반드시 한국어로만 응답하세요
- 중국어, 일본어, 러시아어, 영어 사용 금지

## 분석할 함수
y = ${expression} (변수: ${variable})

## 분석 항목
1. 함수 유형 (다항함수, 유리함수, 지수함수, 로그함수, 삼각함수 등)
2. 정의역 (Domain)
3. 치역 (Range)
4. 절편 (x절편, y절편)
5. 극값 (극대값, 극소값)
6. 점근선 (수직, 수평, 사선)
7. 대칭성 (원점대칭, y축대칭, 없음)
8. 증가/감소 구간

## 출력 형식
[함수유형]
(함수 종류)

[정의역]
(정의역 설명)

[치역]
(치역 설명)

[절편]
- x절편: (값들)
- y절편: (값)

[극값]
- 극대: (있으면 좌표)
- 극소: (있으면 좌표)

[점근선]
- 수직: (있으면 x= 값)
- 수평: (있으면 y= 값)
- 사선: (있으면 y= 식)

[대칭성]
(대칭 유형)

[증감]
(증가/감소 구간)

[종합설명]
(함수 그래프의 전체적인 특징을 2-3문장으로 설명)

[학습팁]
(이 함수를 이해하는데 도움이 되는 팁)

지금 분석을 시작하세요.`

  try {
    const result = await unifiedAIService.generate(prompt, {
      temperature: 0.5,
      maxTokens: 1500,
    })

    return parseGraphAnalysisResponse(result.text, expression)
  } catch (error) {
    console.error('그래프 분석 실패:', error)
    return {
      success: false,
      characteristics: {
        type: '분석 불가',
        domain: '',
        range: '',
        intercepts: [],
        extrema: [],
        asymptotes: [],
        symmetry: '',
        behavior: '',
      },
      explanation: 'AI 그래프 분석을 수행할 수 없습니다.',
    }
  }
}

/**
 * 자연어를 수식으로 변환
 * "x의 제곱을 그려줘" → "x^2"
 */
export async function naturalLanguageToExpression(
  naturalText: string
): Promise<NaturalLanguageToExpression> {
  const prompt = `당신은 수학 수식 변환 전문가입니다. 자연어로 된 수학 표현을 계산기에서 사용할 수 있는 수식으로 변환해주세요.

## ⚠️ 언어 규칙 (필수)
- 반드시 한국어로만 응답하세요
- 중국어, 일본어, 러시아어, 영어 사용 금지

## 입력
"${naturalText}"

## 변환 규칙
- 수식은 mathjs/nerdamer 형식으로 출력
- 제곱: ^ (예: x^2)
- 제곱근: sqrt() (예: sqrt(x))
- 지수함수: exp() 또는 e^x
- 로그: log() (자연로그), log10() (상용로그)
- 삼각함수: sin(), cos(), tan(), etc.
- 절대값: abs()
- 분수: / (예: 1/x)
- 곱셈: * (생략 가능하지만 명시 권장)
- 파이: pi
- 자연상수: e

## 출력 형식
[수식]
(변환된 수식 - 계산기에 바로 입력 가능한 형태)

[설명]
(변환 과정 설명)

[신뢰도]
(high/medium/low 중 하나)

[관련수식]
(비슷한 수식 2-3개 제안, 쉼표로 구분)

## 예시
입력: "x의 제곱"
출력:
[수식]
x^2

[설명]
"x의 제곱"은 x를 2번 곱한 것으로, x^2로 표현합니다.

[신뢰도]
high

[관련수식]
x^3, 2*x^2, (x+1)^2

지금 변환을 시작하세요.`

  try {
    const result = await unifiedAIService.generate(prompt, {
      temperature: 0.3,
      maxTokens: 800,
    })

    return parseNaturalLanguageResponse(result.text)
  } catch (error) {
    console.error('자연어 변환 실패:', error)
    return {
      success: false,
      expression: '',
      explanation: 'AI 변환을 수행할 수 없습니다.',
      confidence: 'low',
    }
  }
}

/**
 * AI 그래프 도우미 상태 확인
 */
export async function checkGraphHelperStatus(): Promise<AIGraphStatus> {
  try {
    const status = await unifiedAIService.checkStatus()

    if (!status.isOnline) {
      return {
        available: false,
        message: 'AI 서비스에 연결할 수 없습니다.',
      }
    }

    if (status.glm.available) {
      return {
        available: true,
        message: 'GLM API 연결됨',
        provider: 'glm',
      }
    }

    if (status.ollama.available) {
      return {
        available: true,
        message: `Ollama 연결됨 (${status.ollama.model})`,
        provider: 'ollama',
      }
    }

    return {
      available: false,
      message: 'AI 서비스 사용 불가',
    }
  } catch {
    return {
      available: false,
      message: 'AI 상태 확인 실패',
    }
  }
}

/**
 * 그래프 분석 응답 파싱
 */
function parseGraphAnalysisResponse(response: string, expression: string): GraphAnalysis {
  try {
    const typeMatch = response.match(/\[함수유형\]\s*([^\[]*)/i)
    const domainMatch = response.match(/\[정의역\]\s*([^\[]*)/i)
    const rangeMatch = response.match(/\[치역\]\s*([^\[]*)/i)
    const interceptsMatch = response.match(/\[절편\]\s*([^\[]*)/i)
    const extremaMatch = response.match(/\[극값\]\s*([^\[]*)/i)
    const asymptotesMatch = response.match(/\[점근선\]\s*([^\[]*)/i)
    const symmetryMatch = response.match(/\[대칭성\]\s*([^\[]*)/i)
    const behaviorMatch = response.match(/\[증감\]\s*([^\[]*)/i)
    const explanationMatch = response.match(/\[종합설명\]\s*([^\[]*)/i)
    const tipsMatch = response.match(/\[학습팁\]\s*([^\[]*)/i)

    // 절편 파싱
    const interceptsText = interceptsMatch?.[1]?.trim() || ''
    const intercepts = interceptsText
      .split('\n')
      .map(line => line.replace(/^[-•]\s*/, '').trim())
      .filter(line => line.length > 0)

    // 극값 파싱
    const extremaText = extremaMatch?.[1]?.trim() || ''
    const extrema = extremaText
      .split('\n')
      .map(line => line.replace(/^[-•]\s*/, '').trim())
      .filter(line => line.length > 0 && !line.includes('없'))

    // 점근선 파싱
    const asymptotesText = asymptotesMatch?.[1]?.trim() || ''
    const asymptotes = asymptotesText
      .split('\n')
      .map(line => line.replace(/^[-•]\s*/, '').trim())
      .filter(line => line.length > 0 && !line.includes('없'))

    // 팁 파싱
    const tipsText = tipsMatch?.[1]?.trim() || ''
    const tips = tipsText ? [tipsText] : undefined

    return {
      success: true,
      characteristics: {
        type: typeMatch?.[1]?.trim() || '알 수 없음',
        domain: domainMatch?.[1]?.trim() || '모든 실수',
        range: rangeMatch?.[1]?.trim() || '모든 실수',
        intercepts,
        extrema,
        asymptotes,
        symmetry: symmetryMatch?.[1]?.trim() || '없음',
        behavior: behaviorMatch?.[1]?.trim() || '',
      },
      explanation: explanationMatch?.[1]?.trim() || `y = ${expression} 함수입니다.`,
      tips,
    }
  } catch (error) {
    return {
      success: false,
      characteristics: {
        type: '파싱 오류',
        domain: '',
        range: '',
        intercepts: [],
        extrema: [],
        asymptotes: [],
        symmetry: '',
        behavior: '',
      },
      explanation: response.trim(),
    }
  }
}

/**
 * 자연어 변환 응답 파싱
 */
function parseNaturalLanguageResponse(response: string): NaturalLanguageToExpression {
  try {
    const expressionMatch = response.match(/\[수식\]\s*([^\[]*)/i)
    const explanationMatch = response.match(/\[설명\]\s*([^\[]*)/i)
    const confidenceMatch = response.match(/\[신뢰도\]\s*(high|medium|low)/i)
    const suggestionsMatch = response.match(/\[관련수식\]\s*([^\[]*)/i)

    const expression = expressionMatch?.[1]?.trim() || ''
    const explanation = explanationMatch?.[1]?.trim() || ''
    const confidence = (confidenceMatch?.[1]?.toLowerCase() as 'high' | 'medium' | 'low') || 'low'

    // 관련 수식 파싱
    const suggestionsText = suggestionsMatch?.[1]?.trim() || ''
    const suggestions = suggestionsText
      ? suggestionsText.split(/[,\n]/).map(s => s.trim()).filter(s => s.length > 0)
      : undefined

    if (!expression) {
      return {
        success: false,
        expression: '',
        explanation: '수식을 추출할 수 없습니다.',
        confidence: 'low',
      }
    }

    return {
      success: true,
      expression,
      explanation,
      confidence,
      suggestions,
    }
  } catch (error) {
    return {
      success: false,
      expression: '',
      explanation: '응답 파싱 실패',
      confidence: 'low',
    }
  }
}
