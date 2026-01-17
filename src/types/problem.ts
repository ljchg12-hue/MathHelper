/**
 * 문제 생성기 타입 정의
 * v2.0.0 - 학년별 분류, 템플릿 시스템, 문제 은행 지원
 */

// 학년 레벨 정의
export type GradeLevel =
  | 'elementary_1' | 'elementary_2' | 'elementary_3'
  | 'elementary_4' | 'elementary_5' | 'elementary_6'
  | 'middle_1' | 'middle_2' | 'middle_3'
  | 'high_1' | 'high_2' | 'high_3'

// 학년 그룹
export type GradeGroup = 'elementary' | 'middle' | 'high'

// 문제 카테고리
export type ProblemCategory =
  | 'arithmetic'           // 사칙연산 (초등)
  | 'fraction'             // 분수 (초등)
  | 'decimal'              // 소수 (초등)
  | 'ratio'                // 비와 비율 (초등)
  | 'linear_equation'      // 일차방정식
  | 'quadratic_equation'   // 이차방정식
  | 'geometry'             // 기하학
  | 'statistics'           // 통계
  | 'factorization'        // 인수분해
  | 'prime'                // 소수
  | 'simultaneous_equations' // 연립방정식
  | 'polynomial'           // 다항식
  | 'inequality'           // 부등식
  | 'probability'          // 확률
  | 'matrix'               // 행렬
  | 'exponent'             // 지수/로그
  | 'trigonometry'         // 삼각함수
  | 'sequence'             // 수열
  | 'vector'               // 벡터
  | 'complex_number'       // 복소수
  | 'calculus'             // 미분/적분

// 난이도
export type Difficulty = 'easy' | 'medium' | 'hard'

// 문제 유형
export type ProblemType =
  | 'calculation'    // 계산형
  | 'word_problem'   // 문장제
  | 'proof'          // 증명형
  | 'graph'          // 그래프형
  | 'fill_blank'     // 빈칸 채우기

// 문제 템플릿 인터페이스
export interface ProblemTemplate {
  id: string
  category: ProblemCategory
  type: ProblemType
  grades: GradeLevel[]
  difficulty: Difficulty
  // 문제 텍스트 템플릿 (변수는 {{var}} 형식)
  questionTemplates: string[]
  // 풀이 과정 템플릿
  solutionTemplate: string[]
  // 변수 생성 함수 (난이도에 따라 범위 조절)
  generateVariables: (difficulty: Difficulty) => Record<string, number | string>
  // 정답 계산 함수
  calculateAnswer: (vars: Record<string, number | string>) => string
  // 힌트 (선택)
  hints?: string[]
  // 관련 공식 ID
  relatedFormulas?: string[]
}

// 문제 은행 항목
export interface BankProblem {
  id: string
  category: ProblemCategory
  type: ProblemType
  grades: GradeLevel[]
  difficulty: Difficulty
  question: string
  solution: string
  steps: string[]
  hints?: string[]
  tags?: string[]
  // 변형 가능한 숫자 위치 (동적 변형용)
  variablePositions?: {
    placeholder: string
    min: number
    max: number
    isInteger: boolean
  }[]
}

// 생성된 문제
export interface GeneratedProblem {
  id: string
  category: ProblemCategory
  type: ProblemType
  grade: GradeLevel
  difficulty: Difficulty
  question: string
  solution: string
  steps: string[]
  hints?: string[]
  source: 'template' | 'bank' | 'hybrid' | 'ai'
  templateId?: string
  bankId?: string
}

// 학년 정보
export interface GradeInfo {
  id: GradeLevel
  group: GradeGroup
  name: string
  shortName: string
  order: number
}

// 카테고리 정보
export interface CategoryInfo {
  id: ProblemCategory
  name: string
  icon: string
  availableGrades: GradeLevel[]
  description: string
}

// 학년 데이터
export const GRADE_INFO: Record<GradeLevel, GradeInfo> = {
  elementary_1: { id: 'elementary_1', group: 'elementary', name: '초등학교 1학년', shortName: '초1', order: 1 },
  elementary_2: { id: 'elementary_2', group: 'elementary', name: '초등학교 2학년', shortName: '초2', order: 2 },
  elementary_3: { id: 'elementary_3', group: 'elementary', name: '초등학교 3학년', shortName: '초3', order: 3 },
  elementary_4: { id: 'elementary_4', group: 'elementary', name: '초등학교 4학년', shortName: '초4', order: 4 },
  elementary_5: { id: 'elementary_5', group: 'elementary', name: '초등학교 5학년', shortName: '초5', order: 5 },
  elementary_6: { id: 'elementary_6', group: 'elementary', name: '초등학교 6학년', shortName: '초6', order: 6 },
  middle_1: { id: 'middle_1', group: 'middle', name: '중학교 1학년', shortName: '중1', order: 7 },
  middle_2: { id: 'middle_2', group: 'middle', name: '중학교 2학년', shortName: '중2', order: 8 },
  middle_3: { id: 'middle_3', group: 'middle', name: '중학교 3학년', shortName: '중3', order: 9 },
  high_1: { id: 'high_1', group: 'high', name: '고등학교 1학년', shortName: '고1', order: 10 },
  high_2: { id: 'high_2', group: 'high', name: '고등학교 2학년', shortName: '고2', order: 11 },
  high_3: { id: 'high_3', group: 'high', name: '고등학교 3학년', shortName: '고3', order: 12 },
}

// 카테고리 정보
export const CATEGORY_INFO: Record<ProblemCategory, CategoryInfo> = {
  arithmetic: {
    id: 'arithmetic',
    name: '사칙연산',
    icon: '➕',
    availableGrades: ['elementary_1', 'elementary_2', 'elementary_3', 'elementary_4'],
    description: '덧셈, 뺄셈, 곱셈, 나눗셈'
  },
  fraction: {
    id: 'fraction',
    name: '분수',
    icon: '½',
    availableGrades: ['elementary_3', 'elementary_4', 'elementary_5', 'elementary_6'],
    description: '분수의 덧셈, 뺄셈, 곱셈, 나눗셈'
  },
  decimal: {
    id: 'decimal',
    name: '소수',
    icon: '0.1',
    availableGrades: ['elementary_4', 'elementary_5', 'elementary_6'],
    description: '소수의 연산'
  },
  ratio: {
    id: 'ratio',
    name: '비와 비율',
    icon: '📊',
    availableGrades: ['elementary_5', 'elementary_6', 'middle_1'],
    description: '비, 비율, 백분율'
  },
  linear_equation: {
    id: 'linear_equation',
    name: '일차방정식',
    icon: '📏',
    availableGrades: ['middle_1', 'middle_2'],
    description: '일차방정식의 풀이'
  },
  quadratic_equation: {
    id: 'quadratic_equation',
    name: '이차방정식',
    icon: '📐',
    availableGrades: ['middle_3', 'high_1'],
    description: '이차방정식의 풀이'
  },
  geometry: {
    id: 'geometry',
    name: '기하학',
    icon: '🔷',
    availableGrades: ['elementary_3', 'elementary_4', 'elementary_5', 'elementary_6', 'middle_1', 'middle_2', 'middle_3', 'high_1'],
    description: '도형의 넓이, 부피, 각도'
  },
  statistics: {
    id: 'statistics',
    name: '통계',
    icon: '📈',
    availableGrades: ['elementary_5', 'elementary_6', 'middle_1', 'middle_2', 'middle_3', 'high_1', 'high_2'],
    description: '평균, 중앙값, 분산, 표준편차'
  },
  factorization: {
    id: 'factorization',
    name: '인수분해',
    icon: '🔨',
    availableGrades: ['middle_3', 'high_1'],
    description: '다항식의 인수분해'
  },
  prime: {
    id: 'prime',
    name: '소수',
    icon: '🔢',
    availableGrades: ['elementary_5', 'elementary_6', 'middle_1'],
    description: '소수 판별, 소인수분해'
  },
  simultaneous_equations: {
    id: 'simultaneous_equations',
    name: '연립방정식',
    icon: '⚖️',
    availableGrades: ['middle_2', 'middle_3'],
    description: '연립방정식의 풀이'
  },
  polynomial: {
    id: 'polynomial',
    name: '다항식',
    icon: '📦',
    availableGrades: ['middle_2', 'middle_3', 'high_1'],
    description: '다항식의 전개와 연산'
  },
  inequality: {
    id: 'inequality',
    name: '부등식',
    icon: '⚡',
    availableGrades: ['middle_2', 'middle_3', 'high_1'],
    description: '부등식의 풀이'
  },
  probability: {
    id: 'probability',
    name: '확률',
    icon: '🎲',
    availableGrades: ['middle_2', 'middle_3', 'high_1', 'high_2'],
    description: '경우의 수, 확률'
  },
  matrix: {
    id: 'matrix',
    name: '행렬',
    icon: '🔷',
    availableGrades: ['high_1', 'high_2'],
    description: '행렬의 연산, 행렬식'
  },
  exponent: {
    id: 'exponent',
    name: '지수/로그',
    icon: '📉',
    availableGrades: ['high_1', 'high_2'],
    description: '지수함수, 로그함수'
  },
  trigonometry: {
    id: 'trigonometry',
    name: '삼각함수',
    icon: '📐',
    availableGrades: ['high_1', 'high_2', 'high_3'],
    description: '삼각비, 삼각함수'
  },
  sequence: {
    id: 'sequence',
    name: '수열',
    icon: '🔗',
    availableGrades: ['high_1', 'high_2'],
    description: '등차수열, 등비수열'
  },
  vector: {
    id: 'vector',
    name: '벡터',
    icon: '➡️',
    availableGrades: ['high_1', 'high_2'],
    description: '벡터의 연산'
  },
  complex_number: {
    id: 'complex_number',
    name: '복소수',
    icon: '🌀',
    availableGrades: ['high_2', 'high_3'],
    description: '복소수의 연산'
  },
  calculus: {
    id: 'calculus',
    name: '미분/적분',
    icon: '∫',
    availableGrades: ['high_2', 'high_3'],
    description: '미분, 적분'
  },
}

// 유틸리티 함수: 학년에 맞는 카테고리 필터링
export function getCategoriesForGrade(grade: GradeLevel): ProblemCategory[] {
  return (Object.keys(CATEGORY_INFO) as ProblemCategory[]).filter(
    cat => CATEGORY_INFO[cat].availableGrades.includes(grade)
  )
}

// 유틸리티 함수: 학년 그룹 가져오기
export function getGradesByGroup(group: GradeGroup): GradeLevel[] {
  return (Object.keys(GRADE_INFO) as GradeLevel[]).filter(
    grade => GRADE_INFO[grade].group === group
  )
}
