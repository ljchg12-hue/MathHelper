/**
 * AI 수학 문제 생성기 v2.0
 * 통합 AI 서비스 사용 (GLM API 메인, Ollama 폴백)
 * 한국 교육과정 기반 시험 유형 문제 생성
 */

import { unifiedAIService, AIProvider } from './unifiedAIService'
import { ProblemCategory, Difficulty, GradeLevel, GeneratedProblem } from '../types/problem'

// 학년별 한국어 이름
const GRADE_NAMES: Record<GradeLevel, string> = {
  elementary_1: '초등학교 1학년',
  elementary_2: '초등학교 2학년',
  elementary_3: '초등학교 3학년',
  elementary_4: '초등학교 4학년',
  elementary_5: '초등학교 5학년',
  elementary_6: '초등학교 6학년',
  middle_1: '중학교 1학년',
  middle_2: '중학교 2학년',
  middle_3: '중학교 3학년',
  high_1: '고등학교 1학년',
  high_2: '고등학교 2학년',
  high_3: '고등학교 3학년',
}

// 카테고리별 한국어 이름 및 교육과정 설명
const CATEGORY_DESCRIPTIONS: Record<ProblemCategory, {
  name: string
  examples: string
  curriculum: string  // 한국 교육과정 연계
}> = {
  arithmetic: {
    name: '사칙연산',
    examples: '덧셈, 뺄셈, 곱셈, 나눗셈',
    curriculum: '초등 1~4학년 기초 연산'
  },
  fraction: {
    name: '분수',
    examples: '분수의 덧셈, 뺄셈, 곱셈, 나눗셈',
    curriculum: '초등 3~6학년 분수 단원'
  },
  decimal: {
    name: '소수',
    examples: '소수의 계산, 소수점 연산',
    curriculum: '초등 4~6학년 소수 단원'
  },
  ratio: {
    name: '비와 비율',
    examples: '비율, 백분율, 할인 계산',
    curriculum: '초등 5~6학년, 중1 비와 비율'
  },
  geometry: {
    name: '도형',
    examples: '넓이, 둘레, 부피 계산',
    curriculum: '초등~중등 도형 영역'
  },
  statistics: {
    name: '통계',
    examples: '평균, 중앙값, 최빈값, 표준편차',
    curriculum: '초등~고등 확률과 통계'
  },
  linear_equation: {
    name: '일차방정식',
    examples: 'ax + b = c 형태의 방정식',
    curriculum: '중학교 1학년 방정식 단원'
  },
  quadratic_equation: {
    name: '이차방정식',
    examples: 'ax² + bx + c = 0 형태',
    curriculum: '중학교 3학년 이차방정식'
  },
  simultaneous_equations: {
    name: '연립방정식',
    examples: '두 개 이상의 방정식 연립',
    curriculum: '중학교 2학년 연립방정식'
  },
  inequality: {
    name: '부등식',
    examples: '일차부등식, 연립부등식',
    curriculum: '중학교 2~3학년 부등식'
  },
  probability: {
    name: '확률',
    examples: '경우의 수, 확률 계산',
    curriculum: '중등~고등 확률'
  },
  sequence: {
    name: '수열',
    examples: '등차수열, 등비수열, 급수',
    curriculum: '고등학교 수학 수열 단원'
  },
  function: {
    name: '함수',
    examples: '일차함수, 이차함수, 합성함수',
    curriculum: '중등~고등 함수 영역'
  },
  trigonometry: {
    name: '삼각함수',
    examples: 'sin, cos, tan, 삼각방정식',
    curriculum: '고등학교 삼각함수'
  },
  calculus: {
    name: '미적분',
    examples: '미분, 적분, 극한',
    curriculum: '고등학교 미적분'
  },
  vector: {
    name: '벡터',
    examples: '벡터의 연산, 내적, 외적',
    curriculum: '고등학교 기하와 벡터'
  },
  polynomial: {
    name: '다항식',
    examples: '다항식의 전개, 인수분해',
    curriculum: '중등~고등 대수'
  },
  factorization: {
    name: '인수분해',
    examples: '공통인수, 완전제곱식, 인수정리',
    curriculum: '중3~고1 인수분해'
  },
  logarithm: {
    name: '로그',
    examples: '로그의 성질, 로그방정식',
    curriculum: '고등학교 지수와 로그'
  },
  complex_number: {
    name: '복소수',
    examples: '복소수의 연산, 극형식',
    curriculum: '고등학교 복소수'
  },
  matrix: {
    name: '행렬',
    examples: '행렬의 연산, 역행렬, 행렬식',
    curriculum: '고등학교 행렬'
  },
  limit: {
    name: '극한',
    examples: '수열의 극한, 함수의 극한',
    curriculum: '고등학교 미적분 극한'
  },
  prime: {
    name: '소수',
    examples: '소수 판별, 소인수분해, 최대공약수, 최소공배수',
    curriculum: '초등 5~6학년, 중1 소수와 소인수분해'
  },
  exponent: {
    name: '지수/로그',
    examples: '지수법칙, 지수함수, 로그함수, 지수방정식',
    curriculum: '고등학교 지수와 로그'
  },
}

// 한국 시험 유형별 문제 스타일
const KOREAN_EXAM_STYLES = {
  elementary: {
    types: ['단원평가', '기말고사', '학력평가'],
    features: ['그림/표 활용', '실생활 연계', '단계적 사고'],
    names: ['민수', '지영', '철수', '영희', '수진', '현우', '서연', '지훈', '하은', '도윤'],
    places: ['학교', '마트', '공원', '도서관', '집', '운동장', '교실', '급식실'],
  },
  middle: {
    types: ['중간고사', '기말고사', '학력평가', '수학경시대회'],
    features: ['문제 해결력', '추론', '응용'],
    names: ['민준', '서현', '지훈', '예린', '도윤', '하영', '성민', '유진'],
    contexts: ['과학실험', '동아리활동', '체육대회', '현장학습', '방과후수업'],
  },
  high: {
    types: ['모의고사', '수능', '학력평가', '내신'],
    features: ['복합적 사고', '심층 추론', '실전 적용'],
    formats: ['객관식', '단답형', '서술형'],
  },
}

export interface AIGeneratedProblem {
  question: string
  answer: string
  solution: string
  steps: string[]
  hints?: string[]
}

export interface GenerationResult {
  problem: GeneratedProblem | null
  provider: AIProvider
  error?: string
}

/**
 * AI를 사용하여 수학 문제 생성
 */
export async function generateAIProblem(
  grade: GradeLevel,
  category: ProblemCategory,
  difficulty: Difficulty,
  options?: {
    provider?: AIProvider
    examStyle?: string
  }
): Promise<GeneratedProblem | null> {
  const gradeName = GRADE_NAMES[grade]
  const categoryInfo = CATEGORY_DESCRIPTIONS[category]

  const prompt = buildKoreanExamPrompt(grade, gradeName, categoryInfo, difficulty, options?.examStyle)

  try {
    const result = await unifiedAIService.generate(prompt, {
      temperature: 0.8,
      maxTokens: 2000,
      provider: options?.provider,
      systemPrompt: '당신은 한국 교육과정에 정통한 수학 교육 전문가입니다. 한국 학생들에게 적합한 수학 문제를 만듭니다. 반드시 한국어로만 응답하세요.',
    })

    const parsed = parseAIResponse(result.text)
    if (!parsed) return null

    return {
      id: `ai_${Date.now()}_${result.provider}`,
      category,
      type: 'word_problem',
      grade,
      difficulty,
      question: parsed.question,
      solution: parsed.answer,
      steps: parsed.steps,
      hints: parsed.hints,
      source: 'ai',
    }
  } catch (error) {
    console.error('AI 문제 생성 실패:', error)
    return null
  }
}

/**
 * 한국 시험 유형 프롬프트 빌드
 */
function buildKoreanExamPrompt(
  grade: GradeLevel,
  gradeName: string,
  categoryInfo: { name: string; examples: string; curriculum: string },
  difficulty: Difficulty,
  examStyle?: string
): string {
  // 학년별 시험 유형 결정
  const isElementary = grade.startsWith('elementary')
  const isMiddle = grade.startsWith('middle')
  const isHigh = grade.startsWith('high')

  let examContext = ''
  let styleGuide = ''
  let names: string[] = []

  if (isElementary) {
    const style = KOREAN_EXAM_STYLES.elementary
    examContext = examStyle || style.types[Math.floor(Math.random() * style.types.length)]
    styleGuide = `- 문제 특징: ${style.features.join(', ')}`
    names = style.names
  } else if (isMiddle) {
    const style = KOREAN_EXAM_STYLES.middle
    examContext = examStyle || style.types[Math.floor(Math.random() * style.types.length)]
    styleGuide = `- 문제 특징: ${style.features.join(', ')}`
    names = style.names
  } else if (isHigh) {
    const style = KOREAN_EXAM_STYLES.high
    examContext = examStyle || style.types[Math.floor(Math.random() * style.types.length)]
    styleGuide = `- 문제 특징: ${style.features.join(', ')}\n- 출제 형식: ${style.formats.join(', ')}`
  }

  const difficultyKorean = difficulty === 'easy' ? '기본' : difficulty === 'medium' ? '보통' : '심화'
  const difficultyDesc = difficulty === 'easy'
    ? '기본 개념을 확인하는 문제 (정답률 70~80%)'
    : difficulty === 'medium'
    ? '응용력이 필요한 문제 (정답률 50~70%)'
    : '심층 사고력이 필요한 문제 (정답률 30~50%)'

  return `당신은 한국 수학 교육과정 전문가입니다. 다음 조건에 맞는 ${examContext} 유형의 수학 문제를 1개 만들어주세요.

## ⚠️ 언어 규칙 (필수)
- **반드시 한국어로만 응답하세요**
- 중국어(汉字), 일본어(ひらがな), 러시아어(кириллица), 영어 단어 사용 금지
- 모든 텍스트는 한글, 숫자, 수학기호만 사용

## ⚠️ 수학 표기 규칙 (필수)
- **LaTeX 문법 절대 금지**: $, \\begin, \\end, \\frac, \\sqrt, \\sum, \\int, \\pmatrix, \\cases 등 사용 금지
- 유니코드 수학기호 사용: ², ³, ⁴, ×, ÷, √, π, ∑, ∫, ≤, ≥, ≠, ±, ∞
- 분수 표기: "2/3" 또는 "3분의 2" 형태로 작성
- 제곱: x² (위첨자 유니코드), 세제곱: x³
- 루트: √2, √3, ³√8 형태
- 연립방정식: 각 식을 줄바꿈으로 나열 (예: "2x + y = 5" 줄바꿈 "4x - 3y = -5")
- 행렬: 각 행을 줄바꿈으로 나열, 요소는 공백으로 구분

## 조건
- 대상: ${gradeName}
- 단원: ${categoryInfo.name} (${categoryInfo.curriculum})
- 내용: ${categoryInfo.examples}
- 난이도: ${difficultyKorean} - ${difficultyDesc}
- 시험 유형: ${examContext}
${styleGuide}

## 한국 시험 문제 작성 규칙
1. 실제 한국 ${examContext}에 출제되는 형식과 문체 사용
2. 문제 상황은 한국 학생들에게 친숙한 맥락 사용
   ${names.length > 0 ? `- 등장인물 예시: ${names.slice(0, 4).join(', ')} 등` : ''}
3. 계산이 깔끔하게 떨어지는 숫자 사용
4. ${isHigh ? '수능/모의고사 스타일의 간결하고 명확한 문장' : '교과서 스타일의 친근한 문장'}
5. 풀이 과정은 ${isHigh ? '논리적이고 체계적으로' : '학생 눈높이에 맞게 상세히'}

## 출력 형식 (반드시 이 형식을 따라주세요)
[문제]
(문제 내용 - ${isHigh ? '수능 스타일' : '서술형'})

[정답]
(정답 - 단위 포함)

[풀이]
1단계: (설명)
2단계: (설명)
3단계: (설명)
${difficulty === 'hard' ? '4단계: (설명)' : ''}

[힌트]
(문제 해결을 위한 핵심 힌트)

지금 바로 한국 ${examContext} 스타일의 문제를 만들어주세요.`
}

/**
 * LaTeX → 유니코드 변환 (후처리)
 * AI가 LaTeX를 출력하더라도 유니코드로 변환
 */
function convertLatexToUnicode(text: string): string {
  if (!text) return text

  let result = text

  // $ 구분자 제거 (인라인 수식)
  result = result.replace(/\$([^$]+)\$/g, '$1')

  // \\begin{...} \\end{...} 블록 처리
  result = result.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (_, content) => {
    return content
      .replace(/\\\\/g, '\n')
      .replace(/&/g, ' ')
      .trim()
  })

  result = result.replace(/\\begin\{pmatrix\}([\s\S]*?)\\end\{pmatrix\}/g, (_, content) => {
    return content
      .replace(/\\\\/g, '\n')
      .replace(/&/g, ' ')
      .trim()
  })

  result = result.replace(/\\begin\{bmatrix\}([\s\S]*?)\\end\{bmatrix\}/g, (_, content) => {
    return content
      .replace(/\\\\/g, '\n')
      .replace(/&/g, ' ')
      .trim()
  })

  // 분수: \frac{a}{b} → a/b
  result = result.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1/$2')

  // 루트: \sqrt{x} → √x, \sqrt[3]{x} → ³√x
  result = result.replace(/\\sqrt\[3\]\{([^}]+)\}/g, '³√$1')
  result = result.replace(/\\sqrt\[4\]\{([^}]+)\}/g, '⁴√$1')
  result = result.replace(/\\sqrt\{([^}]+)\}/g, '√$1')

  // 지수: x^{2} → x², x^2 → x²
  result = result.replace(/\^{2}/g, '²')
  result = result.replace(/\^{3}/g, '³')
  result = result.replace(/\^{4}/g, '⁴')
  result = result.replace(/\^{n}/g, 'ⁿ')
  result = result.replace(/\^2(?![0-9])/g, '²')
  result = result.replace(/\^3(?![0-9])/g, '³')
  result = result.replace(/\^4(?![0-9])/g, '⁴')

  // 아래첨자: x_{1} → x₁
  result = result.replace(/_{1}/g, '₁')
  result = result.replace(/_{2}/g, '₂')
  result = result.replace(/_{3}/g, '₃')
  result = result.replace(/_1(?![0-9])/g, '₁')
  result = result.replace(/_2(?![0-9])/g, '₂')
  result = result.replace(/_3(?![0-9])/g, '₃')

  // 그리스 문자
  result = result.replace(/\\alpha/g, 'α')
  result = result.replace(/\\beta/g, 'β')
  result = result.replace(/\\gamma/g, 'γ')
  result = result.replace(/\\delta/g, 'δ')
  result = result.replace(/\\theta/g, 'θ')
  result = result.replace(/\\pi/g, 'π')
  result = result.replace(/\\sigma/g, 'σ')
  result = result.replace(/\\omega/g, 'ω')

  // 수학 연산자
  result = result.replace(/\\times/g, '×')
  result = result.replace(/\\div/g, '÷')
  result = result.replace(/\\pm/g, '±')
  result = result.replace(/\\mp/g, '∓')
  result = result.replace(/\\cdot/g, '·')
  result = result.replace(/\\leq/g, '≤')
  result = result.replace(/\\geq/g, '≥')
  result = result.replace(/\\neq/g, '≠')
  result = result.replace(/\\approx/g, '≈')
  result = result.replace(/\\equiv/g, '≡')
  result = result.replace(/\\infty/g, '∞')
  result = result.replace(/\\sum/g, '∑')
  result = result.replace(/\\int/g, '∫')
  result = result.replace(/\\prod/g, '∏')
  result = result.replace(/\\rightarrow/g, '→')
  result = result.replace(/\\leftarrow/g, '←')
  result = result.replace(/\\Rightarrow/g, '⇒')
  result = result.replace(/\\Leftarrow/g, '⇐')

  // 기타 LaTeX 명령어 정리
  result = result.replace(/\\text\{([^}]+)\}/g, '$1')
  result = result.replace(/\\mathrm\{([^}]+)\}/g, '$1')
  result = result.replace(/\\mathbf\{([^}]+)\}/g, '$1')
  result = result.replace(/\\left/g, '')
  result = result.replace(/\\right/g, '')
  result = result.replace(/\\\\/g, '\n')
  result = result.replace(/\\,/g, ' ')
  result = result.replace(/\\;/g, ' ')
  result = result.replace(/\\quad/g, '  ')
  result = result.replace(/\\qquad/g, '    ')

  // 중괄호 정리
  result = result.replace(/\{([^{}]+)\}/g, '$1')

  return result.trim()
}

/**
 * AI 응답 파싱
 */
function parseAIResponse(response: string): AIGeneratedProblem | null {
  try {
    // [문제], [정답], [풀이], [힌트] 섹션 추출
    const questionMatch = response.match(/\[문제\]\s*([\s\S]*?)(?=\[정답\]|\[풀이\]|$)/i)
    const answerMatch = response.match(/\[정답\]\s*([\s\S]*?)(?=\[풀이\]|\[힌트\]|$)/i)
    const solutionMatch = response.match(/\[풀이\]\s*([\s\S]*?)(?=\[힌트\]|$)/i)
    const hintMatch = response.match(/\[힌트\]\s*([\s\S]*?)$/i)

    if (!questionMatch || !answerMatch) {
      // 대체 파싱 시도
      return parseAlternativeFormat(response)
    }

    // LaTeX → 유니코드 변환 적용
    const question = convertLatexToUnicode(questionMatch[1].trim())
    const answer = convertLatexToUnicode(answerMatch[1].trim())
    const solutionText = solutionMatch ? convertLatexToUnicode(solutionMatch[1].trim()) : ''
    const hintText = hintMatch ? convertLatexToUnicode(hintMatch[1].trim()) : ''

    // 풀이 단계 파싱
    const steps = parseSteps(solutionText).map(step => convertLatexToUnicode(step))
    const hints = hintText ? [hintText] : undefined

    return {
      question,
      answer,
      solution: solutionText,
      steps,
      hints,
    }
  } catch (error) {
    console.error('AI 응답 파싱 실패:', error)
    return null
  }
}

/**
 * 대체 형식 파싱 (AI가 다른 형식으로 응답한 경우)
 */
function parseAlternativeFormat(response: string): AIGeneratedProblem | null {
  const lines = response.split('\n').filter(l => l.trim())

  if (lines.length < 2) return null

  // 첫 번째 의미 있는 문장을 문제로
  let question = ''
  let answerStartIdx = -1

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (line.includes('?') || line.includes('구하') || line.includes('얼마')) {
      question = line
      answerStartIdx = i + 1
      break
    }
  }

  if (!question && lines.length > 0) {
    question = lines[0]
    answerStartIdx = 1
  }

  // 나머지를 풀이로
  const remaining = lines.slice(answerStartIdx).join('\n')

  // 숫자로 끝나는 줄 찾기 (정답일 가능성)
  const answerLine = lines.find(l => /\d+(\.\d+)?[개원점명마리cm²m³%]?\s*$/.test(l.trim()))
  const answer = answerLine?.trim() || '정답 확인 필요'

  // LaTeX → 유니코드 변환 적용
  return {
    question: convertLatexToUnicode(question),
    answer: convertLatexToUnicode(answer),
    solution: convertLatexToUnicode(remaining),
    steps: parseSteps(remaining).map(step => convertLatexToUnicode(step)),
  }
}

/**
 * 풀이 단계 파싱
 */
function parseSteps(solutionText: string): string[] {
  const steps: string[] = []

  // "1단계:", "Step 1:", "1.", "①" 등의 패턴 찾기
  const stepPatterns = [
    /(\d+단계\s*[:：]\s*)([\s\S]*?)(?=\d+단계|$)/gi,
    /(Step\s*\d+\s*[:：]\s*)([\s\S]*?)(?=Step\s*\d+|$)/gi,
    /^(\d+\.\s*)(.*?)$/gm,
    /(①|②|③|④|⑤)\s*(.*?)(?=①|②|③|④|⑤|$)/g,
  ]

  for (const pattern of stepPatterns) {
    const matches = [...solutionText.matchAll(pattern)]
    if (matches.length >= 2) {
      for (const match of matches) {
        const step = match[2]?.trim() || match[0].trim()
        if (step) steps.push(step)
      }
      break
    }
  }

  // 패턴 매칭 실패시 줄 단위로 분리
  if (steps.length === 0) {
    const lines = solutionText.split('\n').filter(l => l.trim())
    for (const line of lines) {
      const cleaned = line.replace(/^\d+[.)\]]\s*/, '').trim()
      if (cleaned) steps.push(cleaned)
    }
  }

  return steps.length > 0 ? steps : ['풀이 과정을 확인하세요.']
}

/**
 * AI 서비스 상태 확인
 */
export async function checkAIStatus(): Promise<{
  available: boolean
  provider: AIProvider
  message: string
}> {
  console.log('[AIProblemGen] checkAIStatus called')
  try {
    const status = await unifiedAIService.checkStatus()
    console.log('[AIProblemGen] Status result:', {
      isOnline: status.isOnline,
      glmAvailable: status.glm.available,
      glmHasKey: status.glm.hasApiKey,
      ollamaAvailable: status.ollama.available,
      currentProvider: status.currentProvider,
    })

    if (!status.isOnline) {
      console.log('[AIProblemGen] AI offline')
      return {
        available: false,
        provider: 'auto',
        message: 'AI 서비스에 연결할 수 없습니다.',
      }
    }

    const result = {
      available: true,
      provider: status.currentProvider,
      message: status.glm.available
        ? 'GLM API 연결됨'
        : status.ollama.available
        ? `Ollama 연결됨 (${status.ollama.model})`
        : 'AI 서비스 사용 가능',
    }
    console.log('[AIProblemGen] Returning:', result)
    return result
  } catch (error) {
    console.error('[AIProblemGen] checkAIStatus error:', error)
    return {
      available: false,
      provider: 'auto',
      message: 'AI 상태 확인 실패',
    }
  }
}

/**
 * 여러 문제 한 번에 생성
 */
export async function generateMultipleProblems(
  grade: GradeLevel,
  category: ProblemCategory,
  difficulty: Difficulty,
  count: number = 3,
  options?: {
    provider?: AIProvider
    examStyle?: string
  }
): Promise<GeneratedProblem[]> {
  const problems: GeneratedProblem[] = []

  for (let i = 0; i < count; i++) {
    const problem = await generateAIProblem(grade, category, difficulty, options)
    if (problem) {
      problems.push(problem)
    }
    // 연속 요청 간 짧은 대기
    if (i < count - 1) {
      await new Promise(resolve => setTimeout(resolve, 500))
    }
  }

  return problems
}

/**
 * 특정 시험 유형으로 문제 생성
 */
export async function generateExamTypeProblem(
  grade: GradeLevel,
  category: ProblemCategory,
  difficulty: Difficulty,
  examType: '수능' | '모의고사' | '내신' | '학력평가' | '단원평가'
): Promise<GeneratedProblem | null> {
  return generateAIProblem(grade, category, difficulty, { examStyle: examType })
}
