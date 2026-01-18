/**
 * AI 수학 문제 생성기
 * Ollama + qwen2-math:7b를 사용한 한국식 수학 문제 생성
 */

import { ollamaService } from './ollamaService'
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

// 카테고리별 한국어 이름 및 설명
const CATEGORY_DESCRIPTIONS: Record<ProblemCategory, { name: string; examples: string }> = {
  arithmetic: { name: '사칙연산', examples: '덧셈, 뺄셈, 곱셈, 나눗셈' },
  fraction: { name: '분수', examples: '분수의 덧셈, 뺄셈, 곱셈, 나눗셈' },
  decimal: { name: '소수', examples: '소수의 계산, 소수점 연산' },
  ratio: { name: '비와 비율', examples: '비율, 백분율, 할인 계산' },
  geometry: { name: '도형', examples: '넓이, 둘레, 부피 계산' },
  statistics: { name: '통계', examples: '평균, 중앙값, 최빈값' },
  linear_equation: { name: '일차방정식', examples: 'ax + b = c 형태의 방정식' },
  quadratic_equation: { name: '이차방정식', examples: 'ax² + bx + c = 0 형태' },
  simultaneous_equations: { name: '연립방정식', examples: '두 개 이상의 방정식' },
  inequality: { name: '부등식', examples: '부등호를 포함한 식' },
  probability: { name: '확률', examples: '경우의 수, 확률 계산' },
  sequence: { name: '수열', examples: '등차수열, 등비수열' },
  function: { name: '함수', examples: '일차함수, 이차함수' },
  trigonometry: { name: '삼각함수', examples: 'sin, cos, tan' },
  calculus: { name: '미적분', examples: '미분, 적분' },
  vector: { name: '벡터', examples: '벡터의 연산, 내적' },
  polynomial: { name: '다항식', examples: '다항식의 전개, 인수분해' },
  factorization: { name: '인수분해', examples: '공통인수, 완전제곱식' },
  logarithm: { name: '로그', examples: '로그의 성질, 계산' },
  complex_number: { name: '복소수', examples: '복소수의 연산' },
  matrix: { name: '행렬', examples: '행렬의 연산, 역행렬' },
  limit: { name: '극한', examples: '수열의 극한, 함수의 극한' },
}

// 난이도별 설명
const DIFFICULTY_DESCRIPTIONS: Record<Difficulty, string> = {
  easy: '기본 개념을 확인하는 쉬운 문제',
  medium: '응용력이 필요한 보통 난이도 문제',
  hard: '심화 사고력이 필요한 어려운 문제',
}

export interface AIGeneratedProblem {
  question: string
  answer: string
  solution: string
  steps: string[]
  hints?: string[]
}

/**
 * AI를 사용하여 수학 문제 생성
 */
export async function generateAIProblem(
  grade: GradeLevel,
  category: ProblemCategory,
  difficulty: Difficulty
): Promise<GeneratedProblem | null> {
  const gradeName = GRADE_NAMES[grade]
  const categoryInfo = CATEGORY_DESCRIPTIONS[category]
  const difficultyDesc = DIFFICULTY_DESCRIPTIONS[difficulty]

  const prompt = buildPrompt(gradeName, categoryInfo, difficultyDesc, difficulty)

  try {
    const response = await ollamaService.generate(prompt, {
      temperature: 0.8,
      maxTokens: 1500,
    })

    const parsed = parseAIResponse(response)
    if (!parsed) return null

    return {
      id: `ai_${Date.now()}`,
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
 * 프롬프트 빌드
 */
function buildPrompt(
  gradeName: string,
  categoryInfo: { name: string; examples: string },
  difficultyDesc: string,
  difficulty: Difficulty
): string {
  return `당신은 한국 수학 교육 전문가입니다. 다음 조건에 맞는 수학 문제를 1개 만들어주세요.

## ⚠️ 언어 규칙 (필수)
- **반드시 한국어로만 응답하세요**
- 중국어(汉字), 일본어(ひらがな), 러시아어(кириллица), 영어 사용 금지
- 모든 텍스트는 한글, 숫자, 수학기호만 사용
- 이름: 민수, 지영, 철수, 영희, 수진 등 한국식 이름만 사용

## 조건
- 대상: ${gradeName}
- 유형: ${categoryInfo.name} (${categoryInfo.examples})
- 난이도: ${difficulty === 'easy' ? '쉬움' : difficulty === 'medium' ? '보통' : '어려움'} - ${difficultyDesc}

## 요구사항
1. 반드시 실생활 상황을 담은 문장제 문제로 작성
2. 한국 학생들에게 친숙한 상황 사용 (학교, 마트, 운동회, 소풍, 급식 등)
3. 한국식 이름 사용 (민수, 지영, 철수, 영희, 수진 등)
4. 숫자는 계산하기 적절한 값 사용
5. 풀이 과정을 단계별로 상세히 설명

## 출력 형식 (반드시 이 형식을 따라주세요)
[문제]
(문제 내용)

[정답]
(정답)

[풀이]
1단계: (설명)
2단계: (설명)
3단계: (설명)

[힌트]
(문제 해결을 위한 힌트)

지금 바로 문제를 만들어주세요.`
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

    const question = questionMatch[1].trim()
    const answer = answerMatch[1].trim()
    const solutionText = solutionMatch ? solutionMatch[1].trim() : ''
    const hintText = hintMatch ? hintMatch[1].trim() : ''

    // 풀이 단계 파싱
    const steps = parseSteps(solutionText)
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

  return {
    question,
    answer,
    solution: remaining,
    steps: parseSteps(remaining),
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
 * Ollama 연결 상태 확인
 */
export async function checkOllamaStatus(): Promise<{
  connected: boolean
  hasModel: boolean
  models: string[]
  selectedModel?: string
}> {
  const connected = await ollamaService.checkStatus()
  if (!connected) {
    return { connected: false, hasModel: false, models: [] }
  }

  const models = await ollamaService.getModels()

  // 한국어 지원 모델 또는 수학 모델 확인 (대소문자 무시)
  const koreanPatterns = ['exaone', 'qwen2.5', 'gemma2', 'llama3']
  const mathPatterns = ['qwen2-math', 'qwen2.5-math']

  const hasKoreanModel = models.some(m => koreanPatterns.some(kp => m.toLowerCase().includes(kp.toLowerCase())))
  const hasMathModel = models.some(m => mathPatterns.some(mp => m.toLowerCase().includes(mp.toLowerCase())))
  const hasModel = hasKoreanModel || hasMathModel

  // 한국어 모델 우선 자동 선택
  let selectedModel: string | undefined
  if (hasKoreanModel) {
    selectedModel = await ollamaService.selectKoreanFriendlyModel() || undefined
  }

  return { connected, hasModel, models, selectedModel }
}

/**
 * 여러 문제 한 번에 생성
 */
export async function generateMultipleProblems(
  grade: GradeLevel,
  category: ProblemCategory,
  difficulty: Difficulty,
  count: number = 3
): Promise<GeneratedProblem[]> {
  const problems: GeneratedProblem[] = []

  for (let i = 0; i < count; i++) {
    const problem = await generateAIProblem(grade, category, difficulty)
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
