/**
 * AI 계산 도우미 서비스
 * Ollama + 한국어 지원 모델을 사용한 수학 계산 지원
 * (exaone3.5, qwen2.5 등 한국어 지원 모델 권장)
 *
 * 기능:
 * 1. 풀이 설명 - 계산 결과에 단계별 풀이 과정 설명
 * 2. 문장제 해석 - 자연어를 수식으로 변환
 * 3. 오류 도움 - 계산 실패 시 원인 분석 및 해결 방법 제시
 */

import { ollamaService } from './ollamaService'

export interface AIExplanation {
  success: boolean
  explanation: string
  steps: string[]
  tips?: string[]
}

export interface ParsedExpression {
  success: boolean
  expression: string
  variables: string[]
  explanation: string
  confidence: 'high' | 'medium' | 'low'
}

export interface ErrorAnalysis {
  success: boolean
  cause: string
  suggestions: string[]
  correctedExpression?: string
}

// 모드별 한국어 이름
const MODE_NAMES: Record<string, string> = {
  evaluate: '수식 계산',
  solve: '방정식 풀이',
  differentiate: '미분',
  integrate: '적분',
  simplify: '간소화',
  factor: '인수분해',
  expand: '전개',
  limit: '극한',
}

/**
 * 계산 결과에 대한 AI 풀이 설명 생성
 */
export async function explainSolution(
  input: string,
  mode: string,
  result: string,
  variable?: string
): Promise<AIExplanation> {
  const modeName = MODE_NAMES[mode] || mode

  const prompt = `당신은 친절한 수학 선생님입니다. 학생에게 풀이 과정을 쉽게 설명해주세요.

## ⚠️ 언어 규칙 (필수)
- 반드시 한국어로만 응답하세요
- 중국어, 일본어, 러시아어, 영어 사용 금지

## 문제
- 수식: ${input}
- 계산 유형: ${modeName}
${variable ? `- 변수: ${variable}` : ''}
- 결과: ${result}

## 요구사항
1. 초등학생도 이해할 수 있게 쉬운 말로 설명
2. 각 단계를 번호로 구분
3. 중요한 개념은 강조해서 설명
4. 비슷한 문제를 풀 때 도움이 되는 팁 포함

## 출력 형식
[설명]
(전체적인 풀이 설명)

[단계]
1단계: (설명)
2단계: (설명)
3단계: (설명)

[팁]
(문제 해결 팁)

지금 바로 설명해주세요.`

  try {
    const response = await ollamaService.generate(prompt, {
      temperature: 0.7,
      maxTokens: 1500,
    })

    return parseExplanationResponse(response)
  } catch (error) {
    console.error('AI 풀이 설명 실패:', error)
    return {
      success: false,
      explanation: 'AI 설명을 생성할 수 없습니다.',
      steps: [],
    }
  }
}

/**
 * 문장제 문제를 수식으로 변환
 */
export async function parseWordProblem(
  problem: string
): Promise<ParsedExpression> {
  const prompt = `당신은 수학 문제 해석 전문가입니다. 문장으로 된 수학 문제를 수식으로 변환해주세요.

## ⚠️ 언어 규칙 (필수)
- 반드시 한국어로만 응답하세요
- 중국어, 일본어, 러시아어, 영어 사용 금지

## 문장제 문제
${problem}

## 요구사항
1. 문제에서 수학적 관계를 파악
2. 적절한 변수 설정 (x, y 등)
3. 정확한 수식으로 변환
4. 변환 과정 설명

## 출력 형식
[수식]
(변환된 수식 - 계산기에 바로 입력 가능한 형태)

[변수]
(사용된 변수 목록, 쉼표로 구분)

[설명]
(변환 과정 설명)

[신뢰도]
(high/medium/low 중 하나)

## 예시
입력: "사과 3개와 배 5개를 합치면 몇 개?"
출력:
[수식]
3 + 5

[변수]
없음

[설명]
사과 3개와 배 5개를 더하는 단순 덧셈 문제입니다.

[신뢰도]
high

지금 문제를 분석해주세요.`

  try {
    const response = await ollamaService.generate(prompt, {
      temperature: 0.5,
      maxTokens: 1000,
    })

    return parseParsedExpressionResponse(response)
  } catch (error) {
    console.error('문장제 해석 실패:', error)
    return {
      success: false,
      expression: '',
      variables: [],
      explanation: 'AI 해석을 수행할 수 없습니다.',
      confidence: 'low',
    }
  }
}

/**
 * 계산 오류 분석 및 해결 방법 제시
 */
export async function analyzeError(
  input: string,
  mode: string,
  errorMessage: string,
  variable?: string
): Promise<ErrorAnalysis> {
  const modeName = MODE_NAMES[mode] || mode

  const prompt = `당신은 수학 오류 분석 전문가입니다. 계산 오류의 원인을 분석하고 해결 방법을 제시해주세요.

## ⚠️ 언어 규칙 (필수)
- 반드시 한국어로만 응답하세요
- 중국어, 일본어, 러시아어, 영어 사용 금지

## 오류 정보
- 입력 수식: ${input}
- 계산 유형: ${modeName}
${variable ? `- 변수: ${variable}` : ''}
- 오류 메시지: ${errorMessage}

## 요구사항
1. 오류의 정확한 원인 분석
2. 구체적인 해결 방법 제시
3. 가능하면 수정된 수식 제안

## 출력 형식
[원인]
(오류 발생 원인)

[해결방법]
1. (첫 번째 해결 방법)
2. (두 번째 해결 방법)

[수정된 수식]
(수정이 가능한 경우 수정된 수식, 불가능하면 "수정 불가")

지금 분석해주세요.`

  try {
    const response = await ollamaService.generate(prompt, {
      temperature: 0.6,
      maxTokens: 1000,
    })

    return parseErrorAnalysisResponse(response, input)
  } catch (error) {
    console.error('오류 분석 실패:', error)
    return {
      success: false,
      cause: 'AI 분석을 수행할 수 없습니다.',
      suggestions: ['입력을 다시 확인해주세요.'],
    }
  }
}

/**
 * AI 풀이 설명 응답 파싱
 */
function parseExplanationResponse(response: string): AIExplanation {
  try {
    const explanationMatch = response.match(/\[설명\]\s*([\s\S]*?)(?=\[단계\]|\[팁\]|$)/i)
    const stepsMatch = response.match(/\[단계\]\s*([\s\S]*?)(?=\[팁\]|$)/i)
    const tipsMatch = response.match(/\[팁\]\s*([\s\S]*?)$/i)

    const explanation = explanationMatch?.[1]?.trim() || response.trim()
    const stepsText = stepsMatch?.[1]?.trim() || ''
    const tipsText = tipsMatch?.[1]?.trim() || ''

    // 단계 파싱
    const steps = parseSteps(stepsText)

    // 팁 파싱
    const tips = tipsText ? [tipsText] : undefined

    return {
      success: true,
      explanation,
      steps,
      tips,
    }
  } catch (error) {
    return {
      success: false,
      explanation: response.trim(),
      steps: [],
    }
  }
}

/**
 * 문장제 해석 응답 파싱
 */
function parseParsedExpressionResponse(response: string): ParsedExpression {
  try {
    const expressionMatch = response.match(/\[수식\]\s*([\s\S]*?)(?=\[변수\]|\[설명\]|$)/i)
    const variablesMatch = response.match(/\[변수\]\s*([\s\S]*?)(?=\[설명\]|\[신뢰도\]|$)/i)
    const explanationMatch = response.match(/\[설명\]\s*([\s\S]*?)(?=\[신뢰도\]|$)/i)
    const confidenceMatch = response.match(/\[신뢰도\]\s*(high|medium|low)/i)

    const expression = expressionMatch?.[1]?.trim() || ''
    const variablesText = variablesMatch?.[1]?.trim() || ''
    const explanation = explanationMatch?.[1]?.trim() || ''
    const confidence = (confidenceMatch?.[1]?.toLowerCase() as 'high' | 'medium' | 'low') || 'low'

    // 변수 파싱
    const variables = variablesText && variablesText !== '없음'
      ? variablesText.split(/[,\s]+/).filter(v => /^[a-zA-Z]$/.test(v))
      : []

    if (!expression) {
      return {
        success: false,
        expression: '',
        variables: [],
        explanation: '수식을 추출할 수 없습니다.',
        confidence: 'low',
      }
    }

    return {
      success: true,
      expression,
      variables,
      explanation,
      confidence,
    }
  } catch (error) {
    return {
      success: false,
      expression: '',
      variables: [],
      explanation: '응답 파싱 실패',
      confidence: 'low',
    }
  }
}

/**
 * 오류 분석 응답 파싱
 */
function parseErrorAnalysisResponse(response: string, originalInput: string): ErrorAnalysis {
  try {
    const causeMatch = response.match(/\[원인\]\s*([\s\S]*?)(?=\[해결방법\]|$)/i)
    const suggestionsMatch = response.match(/\[해결방법\]\s*([\s\S]*?)(?=\[수정된 수식\]|$)/i)
    const correctedMatch = response.match(/\[수정된 수식\]\s*([\s\S]*?)$/i)

    const cause = causeMatch?.[1]?.trim() || '원인을 파악할 수 없습니다.'
    const suggestionsText = suggestionsMatch?.[1]?.trim() || ''
    const correctedText = correctedMatch?.[1]?.trim() || ''

    // 해결 방법 파싱
    const suggestions = suggestionsText
      .split(/\n/)
      .map(line => line.replace(/^\d+\.\s*/, '').trim())
      .filter(line => line.length > 0)

    if (suggestions.length === 0) {
      suggestions.push('입력 수식을 다시 확인해주세요.')
    }

    // 수정된 수식
    const correctedExpression = correctedText && correctedText !== '수정 불가' && correctedText !== originalInput
      ? correctedText
      : undefined

    return {
      success: true,
      cause,
      suggestions,
      correctedExpression,
    }
  } catch (error) {
    return {
      success: false,
      cause: '응답 파싱 실패',
      suggestions: ['입력을 다시 확인해주세요.'],
    }
  }
}

/**
 * 단계 텍스트 파싱
 */
function parseSteps(stepsText: string): string[] {
  const steps: string[] = []

  // "1단계:", "Step 1:", "1.", "①" 등의 패턴 찾기
  const stepPatterns = [
    /(\d+단계\s*[:：]\s*)([\s\S]*?)(?=\d+단계|$)/gi,
    /(Step\s*\d+\s*[:：]\s*)([\s\S]*?)(?=Step\s*\d+|$)/gi,
    /^(\d+\.\s*)(.*?)$/gm,
  ]

  for (const pattern of stepPatterns) {
    const matches = [...stepsText.matchAll(pattern)]
    if (matches.length >= 2) {
      for (const match of matches) {
        const step = match[2]?.trim() || match[0].replace(/^\d+[단계.:\s]+/i, '').trim()
        if (step) steps.push(step)
      }
      break
    }
  }

  // 패턴 매칭 실패시 줄 단위로 분리
  if (steps.length === 0) {
    const lines = stepsText.split('\n').filter(l => l.trim())
    for (const line of lines) {
      const cleaned = line.replace(/^\d+[.)단계:\s]+/i, '').trim()
      if (cleaned) steps.push(cleaned)
    }
  }

  return steps
}

/**
 * AI 계산 도우미 상태 확인
 */
export async function checkAIHelperStatus(): Promise<{
  available: boolean
  message: string
}> {
  try {
    const connected = await ollamaService.checkStatus()
    if (!connected) {
      return {
        available: false,
        message: 'Ollama 서버에 연결할 수 없습니다.',
      }
    }

    const models = await ollamaService.getModels()
    // 한국어 지원 모델 또는 수학 모델 확인 (대소문자 무시)
    const koreanPatterns = ['exaone', 'qwen2.5', 'gemma2', 'llama3']
    const mathPatterns = ['qwen2-math', 'qwen2.5-math']

    const hasKoreanModel = models.some(m => koreanPatterns.some(kp => m.toLowerCase().includes(kp.toLowerCase())))
    const hasMathModel = models.some(m => mathPatterns.some(mp => m.toLowerCase().includes(mp.toLowerCase())))

    if (!hasKoreanModel && !hasMathModel) {
      return {
        available: false,
        message: '호환 모델이 설치되지 않았습니다. (exaone3.5, qwen2.5 권장)',
      }
    }

    // 한국어 모델 자동 선택
    if (hasKoreanModel) {
      await ollamaService.selectKoreanFriendlyModel()
    }

    return {
      available: true,
      message: 'AI 도우미 사용 가능',
    }
  } catch {
    return {
      available: false,
      message: 'AI 상태 확인 실패',
    }
  }
}
