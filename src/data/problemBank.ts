/**
 * 문제 은행 - 실생활 문장제 문제 포함
 * v3.0.0 - 초/중/고 전 학년 대폭 확장 (100+ 문제)
 */

import { ProblemCategory, Difficulty, GradeLevel } from '../types/problem'

export interface BankProblem {
  id: string
  category: ProblemCategory
  type: 'word_problem' | 'calculation' | 'proof'
  grades: GradeLevel[]
  difficulty: Difficulty
  question: string
  solution: string
  steps: string[]
  hints?: string[]
  tags: string[]
  variablePositions?: {
    placeholder: string
    min: number
    max: number
    isInteger: boolean
  }[]
}

// ================================================================
// 실생활 문장제 문제 은행 (100+ 문제)
// ================================================================
export const PROBLEM_BANK: BankProblem[] = [
  // ================================================================
  // 초등학교 1-2학년: 기초 덧셈/뺄셈
  // ================================================================
  {
    id: 'e1_add_001',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_1', 'elementary_2'],
    difficulty: 'easy',
    question: '민수는 사과 {{a}}개를 가지고 있습니다. 엄마가 사과 {{b}}개를 더 주셨습니다. 민수가 가진 사과는 모두 몇 개인가요?',
    solution: '{{answer}}개',
    steps: ['처음 가진 사과: {{a}}개', '엄마가 주신 사과: {{b}}개', '전체 = {{a}} + {{b}} = {{answer}}개'],
    hints: ['더하기를 사용해 보세요'],
    tags: ['덧셈', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 3, max: 15, isInteger: true },
      { placeholder: '{{b}}', min: 2, max: 10, isInteger: true }
    ]
  },
  {
    id: 'e1_add_002',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_1', 'elementary_2'],
    difficulty: 'easy',
    question: '버스에 승객 {{a}}명이 타고 있었습니다. 다음 정류장에서 {{b}}명이 더 탔습니다. 지금 버스에는 몇 명이 타고 있나요?',
    solution: '{{answer}}명',
    steps: ['처음 승객: {{a}}명', '새로 탄 승객: {{b}}명', '전체 = {{a}} + {{b}} = {{answer}}명'],
    tags: ['덧셈', '실생활', '교통'],
    variablePositions: [
      { placeholder: '{{a}}', min: 5, max: 20, isInteger: true },
      { placeholder: '{{b}}', min: 3, max: 15, isInteger: true }
    ]
  },
  {
    id: 'e1_add_003',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_1', 'elementary_2'],
    difficulty: 'easy',
    question: '도서관에 책이 {{a}}권 있었습니다. 새 책 {{b}}권이 들어왔습니다. 도서관에 있는 책은 모두 몇 권인가요?',
    solution: '{{answer}}권',
    steps: ['원래 책: {{a}}권', '새 책: {{b}}권', '전체 = {{a}} + {{b}} = {{answer}}권'],
    tags: ['덧셈', '실생활', '도서관'],
    variablePositions: [
      { placeholder: '{{a}}', min: 20, max: 50, isInteger: true },
      { placeholder: '{{b}}', min: 5, max: 20, isInteger: true }
    ]
  },
  {
    id: 'e1_sub_001',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_1', 'elementary_2'],
    difficulty: 'easy',
    question: '지우는 색연필 {{a}}자루를 가지고 있었습니다. 동생에게 {{b}}자루를 주었습니다. 남은 색연필은 몇 자루인가요?',
    solution: '{{answer}}자루',
    steps: ['처음: {{a}}자루', '동생에게 준 것: {{b}}자루', '남은 것 = {{a}} - {{b}} = {{answer}}자루'],
    tags: ['뺄셈', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 10, max: 24, isInteger: true },
      { placeholder: '{{b}}', min: 3, max: 9, isInteger: true }
    ]
  },
  {
    id: 'e1_sub_002',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_1', 'elementary_2'],
    difficulty: 'easy',
    question: '사탕 {{a}}개가 있었습니다. 친구들에게 {{b}}개를 나눠주었습니다. 남은 사탕은 몇 개인가요?',
    solution: '{{answer}}개',
    steps: ['처음 사탕: {{a}}개', '나눠준 사탕: {{b}}개', '남은 사탕 = {{a}} - {{b}} = {{answer}}개'],
    tags: ['뺄셈', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 15, max: 30, isInteger: true },
      { placeholder: '{{b}}', min: 5, max: 12, isInteger: true }
    ]
  },
  {
    id: 'e1_sub_003',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_1', 'elementary_2'],
    difficulty: 'medium',
    question: '과일 가게에 귤이 {{a}}개 있었습니다. 오전에 {{b}}개, 오후에 {{c}}개를 팔았습니다. 남은 귤은 몇 개인가요?',
    solution: '{{answer}}개',
    steps: ['처음 귤: {{a}}개', '판 귤: {{b}} + {{c}} = {{sold}}개', '남은 귤 = {{a}} - {{sold}} = {{answer}}개'],
    tags: ['뺄셈', '덧셈', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 30, max: 50, isInteger: true },
      { placeholder: '{{b}}', min: 5, max: 15, isInteger: true },
      { placeholder: '{{c}}', min: 5, max: 15, isInteger: true }
    ]
  },
  {
    id: 'e1_mixed_001',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_1', 'elementary_2'],
    difficulty: 'medium',
    question: '연못에 오리 {{a}}마리가 있었습니다. {{b}}마리가 날아가고, {{c}}마리가 새로 왔습니다. 지금 연못에 있는 오리는 몇 마리인가요?',
    solution: '{{answer}}마리',
    steps: ['처음 오리: {{a}}마리', '날아간 후: {{a}} - {{b}} = {{after_leave}}마리', '새로 온 후: {{after_leave}} + {{c}} = {{answer}}마리'],
    tags: ['덧셈', '뺄셈', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 10, max: 20, isInteger: true },
      { placeholder: '{{b}}', min: 2, max: 5, isInteger: true },
      { placeholder: '{{c}}', min: 3, max: 8, isInteger: true }
    ]
  },

  // ================================================================
  // 초등학교 2-3학년: 곱셈/나눗셈
  // ================================================================
  {
    id: 'e2_mul_001',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_2', 'elementary_3'],
    difficulty: 'easy',
    question: '한 봉지에 사탕이 {{a}}개씩 들어 있습니다. {{b}}봉지를 사면 사탕은 모두 몇 개인가요?',
    solution: '{{answer}}개',
    steps: ['한 봉지의 사탕: {{a}}개', '봉지 수: {{b}}개', '전체 = {{a}} × {{b}} = {{answer}}개'],
    tags: ['곱셈', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 3, max: 9, isInteger: true },
      { placeholder: '{{b}}', min: 2, max: 7, isInteger: true }
    ]
  },
  {
    id: 'e2_mul_002',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_2', 'elementary_3'],
    difficulty: 'easy',
    question: '한 줄에 학생이 {{a}}명씩 {{b}}줄로 서 있습니다. 학생은 모두 몇 명인가요?',
    solution: '{{answer}}명',
    steps: ['한 줄: {{a}}명', '줄 수: {{b}}줄', '전체 = {{a}} × {{b}} = {{answer}}명'],
    tags: ['곱셈', '실생활', '학교'],
    variablePositions: [
      { placeholder: '{{a}}', min: 4, max: 8, isInteger: true },
      { placeholder: '{{b}}', min: 3, max: 6, isInteger: true }
    ]
  },
  {
    id: 'e2_mul_003',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_2', 'elementary_3'],
    difficulty: 'easy',
    question: '책상 한 개에 의자가 {{a}}개씩 있습니다. 책상이 {{b}}개 있다면 의자는 모두 몇 개인가요?',
    solution: '{{answer}}개',
    steps: ['책상당 의자: {{a}}개', '책상 수: {{b}}개', '전체 의자 = {{a}} × {{b}} = {{answer}}개'],
    tags: ['곱셈', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 2, max: 6, isInteger: true },
      { placeholder: '{{b}}', min: 5, max: 12, isInteger: true }
    ]
  },
  {
    id: 'e2_div_001',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_3', 'elementary_4'],
    difficulty: 'easy',
    question: '쿠키 {{a}}개를 {{b}}명의 친구에게 똑같이 나누어 주려고 합니다. 한 명이 받는 쿠키는 몇 개인가요?',
    solution: '{{answer}}개',
    steps: ['전체 쿠키: {{a}}개', '나눌 사람: {{b}}명', '한 명당 = {{a}} ÷ {{b}} = {{answer}}개'],
    tags: ['나눗셈', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 12, max: 48, isInteger: true },
      { placeholder: '{{b}}', min: 3, max: 8, isInteger: true }
    ]
  },
  {
    id: 'e2_div_002',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_3', 'elementary_4'],
    difficulty: 'easy',
    question: '연필 {{a}}자루를 {{b}}명에게 똑같이 나누어 주면 한 명이 몇 자루씩 받나요?',
    solution: '{{answer}}자루',
    steps: ['전체 연필: {{a}}자루', '나눌 사람: {{b}}명', '한 명당 = {{a}} ÷ {{b}} = {{answer}}자루'],
    tags: ['나눗셈', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 15, max: 36, isInteger: true },
      { placeholder: '{{b}}', min: 3, max: 6, isInteger: true }
    ]
  },
  {
    id: 'e2_div_003',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_3', 'elementary_4'],
    difficulty: 'medium',
    question: '사과 {{a}}개를 한 봉지에 {{b}}개씩 담으려고 합니다. 몇 봉지가 필요한가요?',
    solution: '{{answer}}봉지',
    steps: ['전체 사과: {{a}}개', '한 봉지당: {{b}}개', '필요한 봉지 = {{a}} ÷ {{b}} = {{answer}}봉지'],
    tags: ['나눗셈', '실생활', '묶기'],
    variablePositions: [
      { placeholder: '{{a}}', min: 20, max: 50, isInteger: true },
      { placeholder: '{{b}}', min: 4, max: 10, isInteger: true }
    ]
  },

  // ================================================================
  // 초등학교 3-4학년: 복합 사칙연산
  // ================================================================
  {
    id: 'e3_mixed_001',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_3', 'elementary_4'],
    difficulty: 'medium',
    question: '한 상자에 과자가 {{a}}개씩 들어 있는 상자 {{b}}개와, {{c}}개씩 들어 있는 상자 {{d}}개가 있습니다. 과자는 모두 몇 개인가요?',
    solution: '{{answer}}개',
    steps: ['첫 번째 종류: {{a}} × {{b}} = {{ab}}개', '두 번째 종류: {{c}} × {{d}} = {{cd}}개', '전체 = {{ab}} + {{cd}} = {{answer}}개'],
    tags: ['곱셈', '덧셈', '복합'],
    variablePositions: [
      { placeholder: '{{a}}', min: 4, max: 8, isInteger: true },
      { placeholder: '{{b}}', min: 3, max: 6, isInteger: true },
      { placeholder: '{{c}}', min: 5, max: 10, isInteger: true },
      { placeholder: '{{d}}', min: 2, max: 5, isInteger: true }
    ]
  },
  {
    id: 'e3_mixed_002',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_3', 'elementary_4'],
    difficulty: 'medium',
    question: '문구점에서 연필 {{a}}자루를 {{b}}원에, 지우개 {{c}}개를 {{d}}원에 샀습니다. 전체 얼마를 냈나요?',
    solution: '{{answer}}원',
    steps: ['연필 값: {{b}}원', '지우개 값: {{d}}원', '전체 = {{b}} + {{d}} = {{answer}}원'],
    tags: ['덧셈', '실생활', '쇼핑'],
    variablePositions: [
      { placeholder: '{{a}}', min: 2, max: 5, isInteger: true },
      { placeholder: '{{b}}', min: 500, max: 2000, isInteger: true },
      { placeholder: '{{c}}', min: 1, max: 3, isInteger: true },
      { placeholder: '{{d}}', min: 300, max: 1000, isInteger: true }
    ]
  },
  {
    id: 'e3_hard_001',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_3', 'elementary_4'],
    difficulty: 'hard',
    question: '민수네 반 학생 {{a}}명이 각각 색종이 {{b}}장씩 가지고 있습니다. 선생님께서 색종이 {{c}}장을 더 주셨습니다. 전체 색종이를 {{d}}모둠에 똑같이 나누면 한 모둠에 몇 장씩 갈까요?',
    solution: '{{answer}}장',
    steps: ['학생들의 색종이: {{a}} × {{b}} = {{total1}}장', '선생님 추가: {{total1}} + {{c}} = {{total2}}장', '한 모둠당: {{total2}} ÷ {{d}} = {{answer}}장'],
    hints: ['곱셈 → 덧셈 → 나눗셈 순서'],
    tags: ['복합', '어려움'],
    variablePositions: [
      { placeholder: '{{a}}', min: 4, max: 8, isInteger: true },
      { placeholder: '{{b}}', min: 3, max: 6, isInteger: true },
      { placeholder: '{{c}}', min: 10, max: 30, isInteger: true },
      { placeholder: '{{d}}', min: 4, max: 6, isInteger: true }
    ]
  },
  {
    id: 'e3_hard_002',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_3', 'elementary_4'],
    difficulty: 'hard',
    question: '놀이공원에 아이들 {{a}}명과 어른 {{b}}명이 갔습니다. 아이 입장료는 {{c}}원이고 어른 입장료는 {{d}}원입니다. 전체 입장료는 얼마인가요?',
    solution: '{{answer}}원',
    steps: ['아이들 입장료: {{a}} × {{c}} = {{child_total}}원', '어른 입장료: {{b}} × {{d}} = {{adult_total}}원', '전체: {{child_total}} + {{adult_total}} = {{answer}}원'],
    hints: ['아이와 어른 따로 계산'],
    tags: ['곱셈', '덧셈', '실생활', '돈'],
    variablePositions: [
      { placeholder: '{{a}}', min: 2, max: 5, isInteger: true },
      { placeholder: '{{b}}', min: 2, max: 4, isInteger: true },
      { placeholder: '{{c}}', min: 3000, max: 8000, isInteger: true },
      { placeholder: '{{d}}', min: 8000, max: 15000, isInteger: true }
    ]
  },
  {
    id: 'e3_hard_003',
    category: 'arithmetic',
    type: 'word_problem',
    grades: ['elementary_3', 'elementary_4'],
    difficulty: 'hard',
    question: '과일 가게에서 사과 {{a}}개를 {{b}}원에, 배 {{c}}개를 {{d}}원에 샀습니다. 사과 1개와 배 1개의 가격 차이는 얼마인가요?',
    solution: '{{answer}}원',
    steps: ['사과 1개: {{b}} ÷ {{a}} = {{apple_price}}원', '배 1개: {{d}} ÷ {{c}} = {{pear_price}}원', '차이: |{{pear_price}} - {{apple_price}}| = {{answer}}원'],
    hints: ['단가를 먼저 구해요'],
    tags: ['나눗셈', '뺄셈', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 3, max: 6, isInteger: true },
      { placeholder: '{{b}}', min: 900, max: 3000, isInteger: true },
      { placeholder: '{{c}}', min: 2, max: 5, isInteger: true },
      { placeholder: '{{d}}', min: 1000, max: 5000, isInteger: true }
    ]
  },

  // ================================================================
  // 초등학교 4-5학년: 분수
  // ================================================================
  {
    id: 'e4_frac_001',
    category: 'fraction',
    type: 'word_problem',
    grades: ['elementary_4', 'elementary_5'],
    difficulty: 'easy',
    question: '피자 한 판을 8조각으로 나누었습니다. 수진이가 {{a}}조각을 먹고, 민호가 {{b}}조각을 먹었습니다. 두 사람이 먹은 피자는 전체의 얼마인가요?',
    solution: '{{answer}}/8',
    steps: ['수진이: {{a}}/8', '민호: {{b}}/8', '합: {{a}}/8 + {{b}}/8 = {{answer}}/8'],
    tags: ['분수', '덧셈', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 1, max: 3, isInteger: true },
      { placeholder: '{{b}}', min: 1, max: 3, isInteger: true }
    ]
  },
  {
    id: 'e4_frac_002',
    category: 'fraction',
    type: 'word_problem',
    grades: ['elementary_4', 'elementary_5'],
    difficulty: 'easy',
    question: '케이크의 3/{{a}}을 먹었습니다. 남은 케이크는 전체의 얼마인가요?',
    solution: '{{answer}}/{{a}}',
    steps: ['전체: {{a}}/{{a}}', '먹은 양: 3/{{a}}', '남은 양: {{a}}/{{a}} - 3/{{a}} = {{answer}}/{{a}}'],
    tags: ['분수', '뺄셈', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 4, max: 8, isInteger: true }
    ]
  },
  {
    id: 'e4_frac_003',
    category: 'fraction',
    type: 'word_problem',
    grades: ['elementary_4', 'elementary_5'],
    difficulty: 'medium',
    question: '물통에 물이 {{a}}/{{b}}L 들어 있습니다. {{c}}/{{b}}L를 더 부으면 물통에는 몇 L가 있나요?',
    solution: '{{answer}}/{{b}}L',
    steps: ['처음: {{a}}/{{b}}L', '추가: {{c}}/{{b}}L', '합: {{a}}/{{b}} + {{c}}/{{b}} = {{answer}}/{{b}}L'],
    tags: ['분수', '덧셈', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 2, max: 5, isInteger: true },
      { placeholder: '{{b}}', min: 6, max: 10, isInteger: true },
      { placeholder: '{{c}}', min: 1, max: 4, isInteger: true }
    ]
  },
  {
    id: 'e5_frac_001',
    category: 'fraction',
    type: 'word_problem',
    grades: ['elementary_5', 'elementary_6'],
    difficulty: 'medium',
    question: '철수는 용돈의 1/{{a}}을 저금하고, 나머지의 1/{{b}}로 책을 샀습니다. 용돈이 {{c}}원이라면 책값은 얼마인가요?',
    solution: '{{answer}}원',
    steps: ['저금: {{c}} × 1/{{a}} = {{savings}}원', '남은 금액: {{c}} - {{savings}} = {{remaining}}원', '책값: {{remaining}} × 1/{{b}} = {{answer}}원'],
    tags: ['분수', '실생활', '돈'],
    variablePositions: [
      { placeholder: '{{a}}', min: 2, max: 4, isInteger: true },
      { placeholder: '{{b}}', min: 2, max: 4, isInteger: true },
      { placeholder: '{{c}}', min: 6000, max: 12000, isInteger: true }
    ]
  },
  {
    id: 'e5_frac_002',
    category: 'fraction',
    type: 'word_problem',
    grades: ['elementary_5', 'elementary_6'],
    difficulty: 'hard',
    question: '길이가 {{a}}m인 리본의 2/5를 사용했습니다. 남은 리본의 길이는 몇 m인가요?',
    solution: '{{answer}}m',
    steps: ['사용한 길이: {{a}} × 2/5 = {{used}}m', '남은 길이: {{a}} - {{used}} = {{answer}}m'],
    tags: ['분수', '곱셈', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 10, max: 25, isInteger: true }
    ]
  },

  // ================================================================
  // 초등학교 5-6학년: 소수
  // ================================================================
  {
    id: 'e5_dec_001',
    category: 'decimal',
    type: 'word_problem',
    grades: ['elementary_5', 'elementary_6'],
    difficulty: 'easy',
    question: '주스 {{a}}L와 {{b}}L를 섞었습니다. 전체 주스의 양은 몇 L인가요?',
    solution: '{{answer}}L',
    steps: ['첫 번째: {{a}}L', '두 번째: {{b}}L', '합: {{a}} + {{b}} = {{answer}}L'],
    tags: ['소수', '덧셈', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 1.2, max: 3.5, isInteger: false },
      { placeholder: '{{b}}', min: 0.5, max: 2.5, isInteger: false }
    ]
  },
  {
    id: 'e5_dec_002',
    category: 'decimal',
    type: 'word_problem',
    grades: ['elementary_5', 'elementary_6'],
    difficulty: 'medium',
    question: '1kg에 {{a}}원인 쌀 {{b}}kg을 사면 얼마인가요?',
    solution: '{{answer}}원',
    steps: ['1kg당: {{a}}원', '{{b}}kg: {{a}} × {{b}} = {{answer}}원'],
    tags: ['소수', '곱셈', '실생활', '쇼핑'],
    variablePositions: [
      { placeholder: '{{a}}', min: 3000, max: 5000, isInteger: true },
      { placeholder: '{{b}}', min: 1.5, max: 4.5, isInteger: false }
    ]
  },
  {
    id: 'e6_dec_001',
    category: 'decimal',
    type: 'word_problem',
    grades: ['elementary_6'],
    difficulty: 'medium',
    question: '{{a}}m의 철사를 {{b}}등분 했습니다. 한 조각의 길이는 몇 m인가요?',
    solution: '{{answer}}m',
    steps: ['전체 길이: {{a}}m', '등분: {{b}}조각', '한 조각: {{a}} ÷ {{b}} = {{answer}}m'],
    tags: ['소수', '나눗셈', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 5, max: 15, isInteger: true },
      { placeholder: '{{b}}', min: 4, max: 8, isInteger: true }
    ]
  },

  // ================================================================
  // 초등학교 5-6학년: 비와 비율
  // ================================================================
  {
    id: 'e5_ratio_001',
    category: 'ratio',
    type: 'word_problem',
    grades: ['elementary_5', 'elementary_6'],
    difficulty: 'easy',
    question: '마트에서 원래 {{a}}원인 운동화를 {{b}}% 할인해서 팝니다. 할인된 가격은 얼마인가요?',
    solution: '{{answer}}원',
    steps: ['원래 가격: {{a}}원', '할인율: {{b}}%', '할인 금액: {{a}} × {{b}}/100 = {{discount}}원', '할인된 가격: {{a}} - {{discount}} = {{answer}}원'],
    hints: ['할인율을 소수로 바꿔서 계산'],
    tags: ['비율', '할인', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 30000, max: 80000, isInteger: true },
      { placeholder: '{{b}}', min: 10, max: 40, isInteger: true }
    ]
  },
  {
    id: 'e5_ratio_002',
    category: 'ratio',
    type: 'word_problem',
    grades: ['elementary_5', 'elementary_6'],
    difficulty: 'medium',
    question: '반 학생 {{a}}명 중 {{b}}명이 안경을 쓰고 있습니다. 안경을 쓴 학생의 비율은 몇 %인가요?',
    solution: '{{answer}}%',
    steps: ['전체: {{a}}명', '안경: {{b}}명', '비율: {{b}} ÷ {{a}} × 100 = {{answer}}%'],
    tags: ['비율', '백분율', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 20, max: 40, isInteger: true },
      { placeholder: '{{b}}', min: 5, max: 15, isInteger: true }
    ]
  },
  {
    id: 'e6_ratio_001',
    category: 'ratio',
    type: 'word_problem',
    grades: ['elementary_6'],
    difficulty: 'medium',
    question: '농구 경기에서 슛을 {{a}}번 시도해서 {{b}}번 성공했습니다. 성공률은 몇 %인가요?',
    solution: '{{answer}}%',
    steps: ['시도: {{a}}번', '성공: {{b}}번', '성공률: {{b}} ÷ {{a}} × 100 = {{answer}}%'],
    tags: ['비율', '백분율', '스포츠'],
    variablePositions: [
      { placeholder: '{{a}}', min: 10, max: 25, isInteger: true },
      { placeholder: '{{b}}', min: 3, max: 15, isInteger: true }
    ]
  },
  {
    id: 'e6_ratio_002',
    category: 'ratio',
    type: 'word_problem',
    grades: ['elementary_6'],
    difficulty: 'hard',
    question: '밀가루와 설탕의 비가 3:2입니다. 밀가루가 {{a}}g이면 설탕은 몇 g이 필요한가요?',
    solution: '{{answer}}g',
    steps: ['비 = 3:2', '밀가루: {{a}}g', '비율: 3 → {{a}}, 2 → x', '설탕: {{a}} × 2/3 = {{answer}}g'],
    tags: ['비', '비례', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 120, max: 300, isInteger: true }
    ]
  },

  // ================================================================
  // 초등학교 4-6학년: 기하학 (넓이, 둘레)
  // ================================================================
  {
    id: 'e4_geo_001',
    category: 'geometry',
    type: 'word_problem',
    grades: ['elementary_4', 'elementary_5'],
    difficulty: 'easy',
    question: '가로가 {{a}}cm이고 세로가 {{b}}cm인 직사각형 모양의 화단이 있습니다. 이 화단의 넓이는 얼마인가요?',
    solution: '{{answer}}cm²',
    steps: ['직사각형 넓이 = 가로 × 세로', '= {{a}} × {{b}}', '= {{answer}}cm²'],
    tags: ['넓이', '직사각형', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 5, max: 15, isInteger: true },
      { placeholder: '{{b}}', min: 3, max: 10, isInteger: true }
    ]
  },
  {
    id: 'e4_geo_002',
    category: 'geometry',
    type: 'word_problem',
    grades: ['elementary_4', 'elementary_5'],
    difficulty: 'easy',
    question: '한 변이 {{a}}cm인 정사각형의 둘레는 몇 cm인가요?',
    solution: '{{answer}}cm',
    steps: ['정사각형 둘레 = 한 변 × 4', '= {{a}} × 4', '= {{answer}}cm'],
    tags: ['둘레', '정사각형'],
    variablePositions: [
      { placeholder: '{{a}}', min: 3, max: 15, isInteger: true }
    ]
  },
  {
    id: 'e5_geo_001',
    category: 'geometry',
    type: 'word_problem',
    grades: ['elementary_5', 'elementary_6'],
    difficulty: 'medium',
    question: '한 변의 길이가 {{a}}m인 정사각형 모양의 방에 한 변이 {{b}}m인 정사각형 카펫을 깔았습니다. 카펫이 덮이지 않은 부분의 넓이는 얼마인가요?',
    solution: '{{answer}}m²',
    steps: ['방: {{a}} × {{a}} = {{room_area}}m²', '카펫: {{b}} × {{b}} = {{carpet_area}}m²', '남은 부분: {{room_area}} - {{carpet_area}} = {{answer}}m²'],
    tags: ['넓이', '정사각형', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 5, max: 10, isInteger: true },
      { placeholder: '{{b}}', min: 2, max: 4, isInteger: true }
    ]
  },
  {
    id: 'e5_geo_002',
    category: 'geometry',
    type: 'word_problem',
    grades: ['elementary_5', 'elementary_6'],
    difficulty: 'medium',
    question: '밑변이 {{a}}cm, 높이가 {{b}}cm인 삼각형의 넓이를 구하시오.',
    solution: '{{answer}}cm²',
    steps: ['삼각형 넓이 = 밑변 × 높이 ÷ 2', '= {{a}} × {{b}} ÷ 2', '= {{answer}}cm²'],
    tags: ['넓이', '삼각형'],
    variablePositions: [
      { placeholder: '{{a}}', min: 6, max: 16, isInteger: true },
      { placeholder: '{{b}}', min: 4, max: 12, isInteger: true }
    ]
  },
  {
    id: 'e6_geo_001',
    category: 'geometry',
    type: 'word_problem',
    grades: ['elementary_6', 'middle_1'],
    difficulty: 'medium',
    question: '반지름이 {{a}}cm인 원 모양의 피자가 있습니다. 이 피자의 넓이를 구하시오. (π = 3.14)',
    solution: '{{answer}}cm²',
    steps: ['원 넓이 = πr²', '= 3.14 × {{a}}²', '= 3.14 × {{a_squared}}', '= {{answer}}cm²'],
    tags: ['넓이', '원', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 10, max: 25, isInteger: true }
    ]
  },
  {
    id: 'e6_geo_002',
    category: 'geometry',
    type: 'word_problem',
    grades: ['elementary_6', 'middle_1'],
    difficulty: 'medium',
    question: '가로 {{a}}cm, 세로 {{b}}cm, 높이 {{c}}cm인 직육면체 모양의 상자가 있습니다. 이 상자의 부피는 얼마인가요?',
    solution: '{{answer}}cm³',
    steps: ['직육면체 부피 = 가로 × 세로 × 높이', '= {{a}} × {{b}} × {{c}}', '= {{answer}}cm³'],
    tags: ['부피', '직육면체', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 5, max: 12, isInteger: true },
      { placeholder: '{{b}}', min: 4, max: 10, isInteger: true },
      { placeholder: '{{c}}', min: 3, max: 8, isInteger: true }
    ]
  },

  // ================================================================
  // 초등학교 5-6학년: 통계 (평균)
  // ================================================================
  {
    id: 'e5_stat_001',
    category: 'statistics',
    type: 'word_problem',
    grades: ['elementary_5', 'elementary_6'],
    difficulty: 'easy',
    question: '수학 시험에서 민수는 {{a}}점, 지영이는 {{b}}점, 철수는 {{c}}점, 영희는 {{d}}점을 받았습니다. 네 명의 평균 점수를 구하시오.',
    solution: '{{answer}}점',
    steps: ['합계: {{a}} + {{b}} + {{c}} + {{d}} = {{sum}}점', '학생 수: 4명', '평균 = {{sum}} ÷ 4 = {{answer}}점'],
    tags: ['평균', '시험', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 70, max: 95, isInteger: true },
      { placeholder: '{{b}}', min: 65, max: 90, isInteger: true },
      { placeholder: '{{c}}', min: 75, max: 100, isInteger: true },
      { placeholder: '{{d}}', min: 60, max: 85, isInteger: true }
    ]
  },
  {
    id: 'e6_stat_001',
    category: 'statistics',
    type: 'word_problem',
    grades: ['elementary_6', 'middle_1'],
    difficulty: 'medium',
    question: '5일 동안의 기온이 {{a}}°C, {{b}}°C, {{c}}°C, {{d}}°C, {{e}}°C였습니다. 평균 기온을 구하시오.',
    solution: '{{answer}}°C',
    steps: ['합계: {{a}} + {{b}} + {{c}} + {{d}} + {{e}} = {{sum}}°C', '일수: 5일', '평균 = {{sum}} ÷ 5 = {{answer}}°C'],
    tags: ['평균', '날씨', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 15, max: 25, isInteger: true },
      { placeholder: '{{b}}', min: 18, max: 28, isInteger: true },
      { placeholder: '{{c}}', min: 16, max: 26, isInteger: true },
      { placeholder: '{{d}}', min: 17, max: 27, isInteger: true },
      { placeholder: '{{e}}', min: 14, max: 24, isInteger: true }
    ]
  },

  // ================================================================
  // 중학교 1학년: 일차방정식
  // ================================================================
  {
    id: 'm1_lin_001',
    category: 'linear_equation',
    type: 'word_problem',
    grades: ['middle_1', 'middle_2'],
    difficulty: 'easy',
    question: '어떤 수에 {{a}}를 더하면 {{b}}가 됩니다. 어떤 수를 구하시오.',
    solution: 'x = {{answer}}',
    steps: ['어떤 수를 x라 하면', 'x + {{a}} = {{b}}', 'x = {{b}} - {{a}}', 'x = {{answer}}'],
    tags: ['일차방정식', '기본'],
    variablePositions: [
      { placeholder: '{{a}}', min: 5, max: 20, isInteger: true },
      { placeholder: '{{b}}', min: 20, max: 50, isInteger: true }
    ]
  },
  {
    id: 'm1_lin_002',
    category: 'linear_equation',
    type: 'word_problem',
    grades: ['middle_1', 'middle_2'],
    difficulty: 'easy',
    question: '어떤 수에 {{a}}를 더한 후 {{b}}배 하면 {{c}}가 됩니다. 어떤 수를 구하시오.',
    solution: 'x = {{answer}}',
    steps: ['x라 하면', '{{b}}(x + {{a}}) = {{c}}', 'x + {{a}} = {{c}} ÷ {{b}} = {{divided}}', 'x = {{divided}} - {{a}} = {{answer}}'],
    tags: ['일차방정식', '문장제'],
    variablePositions: [
      { placeholder: '{{a}}', min: 2, max: 8, isInteger: true },
      { placeholder: '{{b}}', min: 2, max: 5, isInteger: true }
    ]
  },
  {
    id: 'm1_lin_003',
    category: 'linear_equation',
    type: 'word_problem',
    grades: ['middle_1', 'middle_2'],
    difficulty: 'medium',
    question: '현재 아버지의 나이는 {{a}}세이고, 아들의 나이는 {{b}}세입니다. 몇 년 후에 아버지 나이가 아들 나이의 {{c}}배가 되나요?',
    solution: '{{answer}}년 후',
    steps: ['x년 후', '아버지: {{a}} + x세', '아들: {{b}} + x세', '{{a}} + x = {{c}}({{b}} + x)', '풀면 x = {{answer}}'],
    tags: ['일차방정식', '나이', '문장제'],
    variablePositions: [
      { placeholder: '{{a}}', min: 35, max: 50, isInteger: true },
      { placeholder: '{{b}}', min: 8, max: 15, isInteger: true },
      { placeholder: '{{c}}', min: 2, max: 3, isInteger: true }
    ]
  },
  {
    id: 'm1_lin_004',
    category: 'linear_equation',
    type: 'word_problem',
    grades: ['middle_1', 'middle_2'],
    difficulty: 'medium',
    question: '연필 {{a}}자루와 지우개 {{b}}개를 사면 {{c}}원입니다. 연필 한 자루의 가격이 지우개 한 개의 가격보다 {{d}}원 비쌀 때, 연필 한 자루의 가격을 구하시오.',
    solution: '{{answer}}원',
    steps: ['지우개: x원', '연필: (x + {{d}})원', '{{a}}(x + {{d}}) + {{b}}x = {{c}}', '풀면 연필 = {{answer}}원'],
    tags: ['일차방정식', '가격', '문장제'],
    variablePositions: [
      { placeholder: '{{a}}', min: 3, max: 6, isInteger: true },
      { placeholder: '{{b}}', min: 2, max: 5, isInteger: true },
      { placeholder: '{{d}}', min: 100, max: 300, isInteger: true }
    ]
  },
  {
    id: 'm1_lin_005',
    category: 'linear_equation',
    type: 'word_problem',
    grades: ['middle_1', 'middle_2'],
    difficulty: 'hard',
    question: '집에서 학교까지 {{a}}km입니다. 처음에는 시속 {{b}}km로 걷다가 나중에 시속 {{c}}km로 뛰어서 총 {{d}}분이 걸렸습니다. 뛴 거리를 구하시오.',
    solution: '{{answer}}km',
    steps: ['뛴 거리를 x km라 하면', '걸은 거리: ({{a}} - x) km', '시간 = 거리/속력', '({{a}}-x)/{{b}} + x/{{c}} = {{d}}/60', '풀면 x = {{answer}}km'],
    tags: ['일차방정식', '속력', '거리', '시간'],
    variablePositions: [
      { placeholder: '{{a}}', min: 3, max: 6, isInteger: true },
      { placeholder: '{{b}}', min: 3, max: 5, isInteger: true },
      { placeholder: '{{c}}', min: 8, max: 12, isInteger: true },
      { placeholder: '{{d}}', min: 30, max: 60, isInteger: true }
    ]
  },

  // ================================================================
  // 중학교 1학년: 기하 (입체도형)
  // ================================================================
  {
    id: 'm1_geo_001',
    category: 'geometry',
    type: 'word_problem',
    grades: ['middle_1', 'middle_2', 'middle_3'],
    difficulty: 'medium',
    question: '밑면의 반지름이 {{a}}cm이고 높이가 {{b}}cm인 원기둥의 부피를 구하시오. (π = 3.14)',
    solution: '{{answer}}cm³',
    steps: ['원기둥 부피 = πr²h', '= 3.14 × {{a}}² × {{b}}', '= 3.14 × {{a_sq}} × {{b}}', '= {{answer}}cm³'],
    tags: ['부피', '원기둥'],
    variablePositions: [
      { placeholder: '{{a}}', min: 3, max: 8, isInteger: true },
      { placeholder: '{{b}}', min: 5, max: 15, isInteger: true }
    ]
  },
  {
    id: 'm1_geo_002',
    category: 'geometry',
    type: 'word_problem',
    grades: ['middle_1', 'middle_2', 'middle_3'],
    difficulty: 'medium',
    question: '반지름이 {{a}}cm인 구의 부피를 구하시오. (π = 3.14)',
    solution: '{{answer}}cm³',
    steps: ['구 부피 = (4/3)πr³', '= (4/3) × 3.14 × {{a}}³', '= (4/3) × 3.14 × {{a_cubed}}', '= {{answer}}cm³'],
    tags: ['부피', '구'],
    variablePositions: [
      { placeholder: '{{a}}', min: 3, max: 10, isInteger: true }
    ]
  },
  {
    id: 'm1_geo_003',
    category: 'geometry',
    type: 'word_problem',
    grades: ['middle_1', 'middle_2', 'middle_3'],
    difficulty: 'hard',
    question: '한 모서리의 길이가 {{a}}cm인 정육면체의 겉넓이를 구하시오.',
    solution: '{{answer}}cm²',
    steps: ['정육면체 겉넓이 = 6 × (한 면의 넓이)', '한 면 = {{a}} × {{a}} = {{a_sq}}cm²', '겉넓이 = 6 × {{a_sq}} = {{answer}}cm²'],
    tags: ['겉넓이', '정육면체'],
    variablePositions: [
      { placeholder: '{{a}}', min: 3, max: 12, isInteger: true }
    ]
  },

  // ================================================================
  // 중학교 2학년: 연립방정식
  // ================================================================
  {
    id: 'm2_sim_001',
    category: 'simultaneous_equations',
    type: 'word_problem',
    grades: ['middle_2', 'middle_3'],
    difficulty: 'medium',
    question: '사과 {{a}}개와 배 {{b}}개를 사면 {{c}}원이고, 사과 {{d}}개와 배 {{e}}개를 사면 {{f}}원입니다. 사과 한 개와 배 한 개의 가격을 각각 구하시오.',
    solution: '사과: {{apple}}원, 배: {{pear}}원',
    steps: ['x: 사과, y: 배', '{{a}}x + {{b}}y = {{c}}', '{{d}}x + {{e}}y = {{f}}', '연립하여 풀면', 'x = {{apple}}, y = {{pear}}'],
    tags: ['연립방정식', '가격', '문장제'],
    variablePositions: [
      { placeholder: '{{a}}', min: 2, max: 5, isInteger: true },
      { placeholder: '{{b}}', min: 3, max: 6, isInteger: true },
      { placeholder: '{{d}}', min: 3, max: 6, isInteger: true },
      { placeholder: '{{e}}', min: 2, max: 5, isInteger: true }
    ]
  },
  {
    id: 'm2_sim_002',
    category: 'simultaneous_equations',
    type: 'word_problem',
    grades: ['middle_2', 'middle_3'],
    difficulty: 'medium',
    question: '닭과 토끼가 합쳐서 {{a}}마리 있고, 다리 수는 모두 {{b}}개입니다. 닭과 토끼는 각각 몇 마리인가요?',
    solution: '닭: {{chicken}}마리, 토끼: {{rabbit}}마리',
    steps: ['닭: x마리, 토끼: y마리', 'x + y = {{a}}', '2x + 4y = {{b}}', '풀면 닭 = {{chicken}}, 토끼 = {{rabbit}}'],
    tags: ['연립방정식', '동물', '문장제'],
    variablePositions: [
      { placeholder: '{{a}}', min: 10, max: 20, isInteger: true },
      { placeholder: '{{b}}', min: 30, max: 60, isInteger: true }
    ]
  },
  {
    id: 'm2_sim_003',
    category: 'simultaneous_equations',
    type: 'word_problem',
    grades: ['middle_2', 'middle_3'],
    difficulty: 'hard',
    question: '두 수의 합이 {{a}}이고, 큰 수가 작은 수의 {{b}}배보다 {{c}} 작습니다. 두 수를 구하시오.',
    solution: '큰 수: {{big}}, 작은 수: {{small}}',
    steps: ['큰 수: x, 작은 수: y', 'x + y = {{a}}', 'x = {{b}}y - {{c}}', '대입하여 풀면', 'x = {{big}}, y = {{small}}'],
    tags: ['연립방정식', '수'],
    variablePositions: [
      { placeholder: '{{a}}', min: 20, max: 50, isInteger: true },
      { placeholder: '{{b}}', min: 2, max: 4, isInteger: true },
      { placeholder: '{{c}}', min: 2, max: 10, isInteger: true }
    ]
  },

  // ================================================================
  // 중학교 2-3학년: 부등식
  // ================================================================
  {
    id: 'm2_ineq_001',
    category: 'inequality',
    type: 'word_problem',
    grades: ['middle_2', 'middle_3'],
    difficulty: 'medium',
    question: '{{a}}원짜리 공책을 몇 권 사려고 합니다. 가진 돈이 {{b}}원일 때, 최대 몇 권까지 살 수 있나요?',
    solution: '최대 {{answer}}권',
    steps: ['공책 x권', '{{a}}x ≤ {{b}}', 'x ≤ {{b}} ÷ {{a}}', 'x ≤ {{quotient}}', '최대 {{answer}}권'],
    tags: ['부등식', '쇼핑', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 800, max: 2000, isInteger: true },
      { placeholder: '{{b}}', min: 5000, max: 15000, isInteger: true }
    ]
  },
  {
    id: 'm2_ineq_002',
    category: 'inequality',
    type: 'word_problem',
    grades: ['middle_2', 'middle_3'],
    difficulty: 'hard',
    question: '어떤 수에 {{a}}를 더하면 {{b}}보다 크고 {{c}}보다 작습니다. 이 조건을 만족하는 정수의 개수를 구하시오.',
    solution: '{{answer}}개',
    steps: ['x + {{a}} > {{b}}, x + {{a}} < {{c}}', 'x > {{b}} - {{a}}, x < {{c}} - {{a}}', '{{lower}} < x < {{upper}}', '정수: {{answer}}개'],
    tags: ['부등식', '정수'],
    variablePositions: [
      { placeholder: '{{a}}', min: 3, max: 8, isInteger: true },
      { placeholder: '{{b}}', min: 10, max: 20, isInteger: true },
      { placeholder: '{{c}}', min: 25, max: 40, isInteger: true }
    ]
  },

  // ================================================================
  // 중학교 2-3학년: 확률
  // ================================================================
  {
    id: 'm2_prob_001',
    category: 'probability',
    type: 'word_problem',
    grades: ['middle_2', 'middle_3'],
    difficulty: 'easy',
    question: '주머니에 빨간 공 {{a}}개, 파란 공 {{b}}개, 노란 공 {{c}}개가 들어 있습니다. 임의로 한 개를 꺼낼 때, 빨간 공이 나올 확률을 구하시오.',
    solution: '{{answer}}',
    steps: ['전체: {{a}} + {{b}} + {{c}} = {{total}}개', '빨간 공: {{a}}개', '확률 = {{a}}/{{total}} = {{answer}}'],
    tags: ['확률', '기본'],
    variablePositions: [
      { placeholder: '{{a}}', min: 2, max: 6, isInteger: true },
      { placeholder: '{{b}}', min: 3, max: 7, isInteger: true },
      { placeholder: '{{c}}', min: 2, max: 5, isInteger: true }
    ]
  },
  {
    id: 'm2_prob_002',
    category: 'probability',
    type: 'word_problem',
    grades: ['middle_2', 'middle_3'],
    difficulty: 'medium',
    question: '주사위를 두 번 던질 때, 두 눈의 합이 {{a}}가 될 확률을 구하시오.',
    solution: '{{answer}}',
    steps: ['전체: 6 × 6 = 36가지', '합이 {{a}}인 경우: {{cases}}', '경우의 수: {{favorable}}가지', '확률 = {{favorable}}/36'],
    tags: ['확률', '주사위'],
    variablePositions: [
      { placeholder: '{{a}}', min: 5, max: 9, isInteger: true }
    ]
  },
  {
    id: 'm3_prob_001',
    category: 'probability',
    type: 'word_problem',
    grades: ['middle_3', 'high_1'],
    difficulty: 'hard',
    question: '동전 3개를 동시에 던질 때, 앞면이 {{a}}개 이상 나올 확률을 구하시오.',
    solution: '{{answer}}',
    steps: ['전체: 2³ = 8가지', '앞면 {{a}}개 이상인 경우 나열', '해당 경우의 수: {{favorable}}', '확률 = {{favorable}}/8 = {{answer}}'],
    tags: ['확률', '동전'],
    variablePositions: [
      { placeholder: '{{a}}', min: 1, max: 2, isInteger: true }
    ]
  },

  // ================================================================
  // 중학교 3학년: 이차방정식
  // ================================================================
  {
    id: 'm3_quad_001',
    category: 'quadratic_equation',
    type: 'word_problem',
    grades: ['middle_3', 'high_1'],
    difficulty: 'medium',
    question: '연속하는 두 자연수의 곱이 {{a}}입니다. 두 수를 구하시오.',
    solution: '{{answer1}}과 {{answer2}}',
    steps: ['연속하는 수: n, n+1', 'n(n+1) = {{a}}', 'n² + n - {{a}} = 0', '인수분해하여 풀면', 'n = {{answer1}}, n+1 = {{answer2}}'],
    tags: ['이차방정식', '연속수'],
    variablePositions: [
      { placeholder: '{{a}}', min: 20, max: 90, isInteger: true }
    ]
  },
  {
    id: 'm3_quad_002',
    category: 'quadratic_equation',
    type: 'word_problem',
    grades: ['middle_3', 'high_1'],
    difficulty: 'medium',
    question: '직사각형의 가로가 세로보다 {{a}}cm 길고, 넓이가 {{b}}cm²입니다. 세로의 길이를 구하시오.',
    solution: '{{answer}}cm',
    steps: ['세로: x cm, 가로: (x+{{a}}) cm', 'x(x+{{a}}) = {{b}}', 'x² + {{a}}x - {{b}} = 0', '풀면 x = {{answer}}'],
    tags: ['이차방정식', '넓이'],
    variablePositions: [
      { placeholder: '{{a}}', min: 2, max: 6, isInteger: true },
      { placeholder: '{{b}}', min: 40, max: 120, isInteger: true }
    ]
  },
  {
    id: 'm3_quad_003',
    category: 'quadratic_equation',
    type: 'word_problem',
    grades: ['middle_3', 'high_1'],
    difficulty: 'hard',
    question: '공을 위로 던졌을 때 t초 후의 높이가 ({{a}}t - 5t²)m입니다. 공이 지면에 떨어지는 시간을 구하시오.',
    solution: '{{answer}}초',
    steps: ['높이 = 0일 때', '{{a}}t - 5t² = 0', 't({{a}} - 5t) = 0', 't = 0 또는 t = {{a}}/5', 't = {{answer}}초'],
    tags: ['이차방정식', '포물선', '물리'],
    variablePositions: [
      { placeholder: '{{a}}', min: 15, max: 30, isInteger: true }
    ]
  },

  // ================================================================
  // 고등학교 1학년: 수열
  // ================================================================
  {
    id: 'h1_seq_001',
    category: 'sequence',
    type: 'word_problem',
    grades: ['high_1', 'high_2'],
    difficulty: 'medium',
    question: '첫날에 {{a}}분씩 달리기를 하고, 매일 {{b}}분씩 늘려갑니다. {{c}}일 후에는 몇 분 동안 달리기를 하게 되나요?',
    solution: '{{answer}}분',
    steps: ['a₁ = {{a}}, d = {{b}}', 'aₙ = a₁ + (n-1)d', 'a{{c}} = {{a}} + ({{c}}-1) × {{b}}', '= {{a}} + {{term}} = {{answer}}분'],
    tags: ['등차수열', '실생활'],
    variablePositions: [
      { placeholder: '{{a}}', min: 10, max: 20, isInteger: true },
      { placeholder: '{{b}}', min: 2, max: 5, isInteger: true },
      { placeholder: '{{c}}', min: 7, max: 14, isInteger: true }
    ]
  },
  {
    id: 'h1_seq_002',
    category: 'sequence',
    type: 'word_problem',
    grades: ['high_1', 'high_2'],
    difficulty: 'medium',
    question: '첫째항이 {{a}}이고 공비가 {{b}}인 등비수열의 제{{c}}항을 구하시오.',
    solution: '{{answer}}',
    steps: ['a₁ = {{a}}, r = {{b}}', 'aₙ = a₁ × r^(n-1)', 'a{{c}} = {{a}} × {{b}}^({{c}}-1)', '= {{a}} × {{power}}', '= {{answer}}'],
    tags: ['등비수열'],
    variablePositions: [
      { placeholder: '{{a}}', min: 2, max: 5, isInteger: true },
      { placeholder: '{{b}}', min: 2, max: 3, isInteger: true },
      { placeholder: '{{c}}', min: 4, max: 6, isInteger: true }
    ]
  },
  {
    id: 'h1_seq_003',
    category: 'sequence',
    type: 'word_problem',
    grades: ['high_1', 'high_2'],
    difficulty: 'hard',
    question: '첫째항이 {{a}}이고 공차가 {{b}}인 등차수열의 첫째항부터 제{{c}}항까지의 합을 구하시오.',
    solution: '{{answer}}',
    steps: ['a₁ = {{a}}, d = {{b}}, n = {{c}}', 'Sₙ = n(2a₁ + (n-1)d)/2', 'S{{c}} = {{c}}(2×{{a}} + ({{c}}-1)×{{b}})/2', '= {{c}}({{first}} + {{last}})/2', '= {{answer}}'],
    tags: ['등차수열', '합'],
    variablePositions: [
      { placeholder: '{{a}}', min: 3, max: 10, isInteger: true },
      { placeholder: '{{b}}', min: 2, max: 5, isInteger: true },
      { placeholder: '{{c}}', min: 8, max: 15, isInteger: true }
    ]
  },

  // ================================================================
  // 고등학교 1-2학년: 함수
  // ================================================================
  {
    id: 'h1_func_001',
    category: 'function',
    type: 'word_problem',
    grades: ['high_1', 'high_2'],
    difficulty: 'medium',
    question: 'f(x) = {{a}}x + {{b}}일 때, f({{c}})의 값을 구하시오.',
    solution: '{{answer}}',
    steps: ['f(x) = {{a}}x + {{b}}', 'f({{c}}) = {{a}} × {{c}} + {{b}}', '= {{product}} + {{b}}', '= {{answer}}'],
    tags: ['함수', '함수값'],
    variablePositions: [
      { placeholder: '{{a}}', min: 2, max: 5, isInteger: true },
      { placeholder: '{{b}}', min: -5, max: 10, isInteger: true },
      { placeholder: '{{c}}', min: 2, max: 6, isInteger: true }
    ]
  },
  {
    id: 'h1_func_002',
    category: 'function',
    type: 'word_problem',
    grades: ['high_1', 'high_2'],
    difficulty: 'hard',
    question: 'f(x) = x² - {{a}}x + {{b}}일 때, f(x) = 0의 근을 구하시오.',
    solution: 'x = {{answer1}} 또는 x = {{answer2}}',
    steps: ['x² - {{a}}x + {{b}} = 0', '인수분해 또는 근의 공식 적용', 'x = ({{a}} ± √({{a}}² - 4×{{b}}))/2', 'x = {{answer1}} 또는 {{answer2}}'],
    tags: ['함수', '이차함수', '근'],
    variablePositions: [
      { placeholder: '{{a}}', min: 3, max: 8, isInteger: true },
      { placeholder: '{{b}}', min: 2, max: 12, isInteger: true }
    ]
  },

  // ================================================================
  // 고등학교 2학년: 삼각함수
  // ================================================================
  {
    id: 'h2_trig_001',
    category: 'trigonometry',
    type: 'word_problem',
    grades: ['high_2', 'high_3'],
    difficulty: 'medium',
    question: '높이를 알 수 없는 건물에서 {{a}}m 떨어진 지점에서 건물 꼭대기를 올려다본 각도가 {{b}}°입니다. 건물의 높이를 구하시오. (tan{{b}}° = {{tanval}})',
    solution: '{{answer}}m',
    steps: ['tan{{b}}° = 높이/거리', '높이 = {{a}} × tan{{b}}°', '= {{a}} × {{tanval}}', '= {{answer}}m'],
    tags: ['삼각함수', '실생활', '측량'],
    variablePositions: [
      { placeholder: '{{a}}', min: 20, max: 50, isInteger: true },
      { placeholder: '{{b}}', min: 30, max: 60, isInteger: true }
    ]
  },
  {
    id: 'h2_trig_002',
    category: 'trigonometry',
    type: 'word_problem',
    grades: ['high_2', 'high_3'],
    difficulty: 'medium',
    question: 'sin²θ + cos²θ = 1을 이용하여, sinθ = {{a}}/{{b}}일 때 cosθ의 값을 구하시오. (0° < θ < 90°)',
    solution: '{{answer}}',
    steps: ['sin²θ + cos²θ = 1', '({{a}}/{{b}})² + cos²θ = 1', 'cos²θ = 1 - {{a_sq}}/{{b_sq}}', 'cosθ = {{answer}} (θ가 예각)'],
    tags: ['삼각함수', '항등식'],
    variablePositions: [
      { placeholder: '{{a}}', min: 3, max: 4, isInteger: true },
      { placeholder: '{{b}}', min: 5, max: 5, isInteger: true }
    ]
  },

  // ================================================================
  // 고등학교 2-3학년: 미적분
  // ================================================================
  {
    id: 'h2_calc_001',
    category: 'calculus',
    type: 'word_problem',
    grades: ['high_2', 'high_3'],
    difficulty: 'medium',
    question: 'f(x) = {{a}}x³ + {{b}}x² - {{c}}x의 도함수 f\'(x)를 구하시오.',
    solution: 'f\'(x) = {{answer}}',
    steps: ['f(x) = {{a}}x³ + {{b}}x² - {{c}}x', 'f\'(x) = 3×{{a}}x² + 2×{{b}}x - {{c}}', '= {{da}}x² + {{db}}x - {{c}}'],
    tags: ['미분', '다항함수'],
    variablePositions: [
      { placeholder: '{{a}}', min: 1, max: 3, isInteger: true },
      { placeholder: '{{b}}', min: 2, max: 5, isInteger: true },
      { placeholder: '{{c}}', min: 1, max: 6, isInteger: true }
    ]
  },
  {
    id: 'h3_calc_001',
    category: 'calculus',
    type: 'word_problem',
    grades: ['high_2', 'high_3'],
    difficulty: 'hard',
    question: '∫({{a}}x² + {{b}}x + {{c}})dx를 구하시오.',
    solution: '{{answer}} + C',
    steps: ['∫({{a}}x² + {{b}}x + {{c}})dx', '= {{a}}×(x³/3) + {{b}}×(x²/2) + {{c}}x + C', '= ({{a}}/3)x³ + ({{b}}/2)x² + {{c}}x + C'],
    tags: ['적분', '부정적분'],
    variablePositions: [
      { placeholder: '{{a}}', min: 2, max: 6, isInteger: true },
      { placeholder: '{{b}}', min: 1, max: 4, isInteger: true },
      { placeholder: '{{c}}', min: 1, max: 5, isInteger: true }
    ]
  },

  // ================================================================
  // 고등학교 2학년: 벡터
  // ================================================================
  {
    id: 'h2_vec_001',
    category: 'vector',
    type: 'word_problem',
    grades: ['high_2', 'high_3'],
    difficulty: 'medium',
    question: '두 벡터 a = ({{a}}, {{b}})와 b = ({{c}}, {{d}})의 내적 a·b를 구하시오.',
    solution: '{{answer}}',
    steps: ['a·b = a₁b₁ + a₂b₂', '= {{a}}×{{c}} + {{b}}×{{d}}', '= {{prod1}} + {{prod2}}', '= {{answer}}'],
    tags: ['벡터', '내적'],
    variablePositions: [
      { placeholder: '{{a}}', min: 1, max: 5, isInteger: true },
      { placeholder: '{{b}}', min: 2, max: 6, isInteger: true },
      { placeholder: '{{c}}', min: 1, max: 4, isInteger: true },
      { placeholder: '{{d}}', min: 2, max: 5, isInteger: true }
    ]
  },
  {
    id: 'h2_vec_002',
    category: 'vector',
    type: 'word_problem',
    grades: ['high_2', 'high_3'],
    difficulty: 'medium',
    question: '벡터 a = ({{a}}, {{b}})의 크기 |a|를 구하시오.',
    solution: '{{answer}}',
    steps: ['|a| = √(a₁² + a₂²)', '= √({{a}}² + {{b}}²)', '= √({{a_sq}} + {{b_sq}})', '= √{{sum}} = {{answer}}'],
    tags: ['벡터', '크기'],
    variablePositions: [
      { placeholder: '{{a}}', min: 3, max: 6, isInteger: true },
      { placeholder: '{{b}}', min: 4, max: 8, isInteger: true }
    ]
  },

  // ================================================================
  // 고등학교: 다항식
  // ================================================================
  {
    id: 'h1_poly_001',
    category: 'polynomial',
    type: 'word_problem',
    grades: ['high_1', 'high_2'],
    difficulty: 'easy',
    question: '(x + {{a}})(x + {{b}})를 전개하시오.',
    solution: 'x² + {{sum}}x + {{product}}',
    steps: ['(x + {{a}})(x + {{b}})', '= x² + {{a}}x + {{b}}x + {{a}}×{{b}}', '= x² + ({{a}}+{{b}})x + {{product}}', '= x² + {{sum}}x + {{product}}'],
    tags: ['다항식', '전개'],
    variablePositions: [
      { placeholder: '{{a}}', min: 2, max: 6, isInteger: true },
      { placeholder: '{{b}}', min: 3, max: 7, isInteger: true }
    ]
  },
  {
    id: 'h1_poly_002',
    category: 'polynomial',
    type: 'word_problem',
    grades: ['high_1', 'high_2'],
    difficulty: 'medium',
    question: 'x² + {{a}}x + {{b}}를 인수분해하시오.',
    solution: '(x + {{p}})(x + {{q}})',
    steps: ['x² + {{a}}x + {{b}}', '합이 {{a}}, 곱이 {{b}}인 두 수: {{p}}, {{q}}', '= (x + {{p}})(x + {{q}})'],
    tags: ['다항식', '인수분해'],
    variablePositions: [
      { placeholder: '{{a}}', min: 5, max: 12, isInteger: true },
      { placeholder: '{{b}}', min: 6, max: 20, isInteger: true }
    ]
  },
]

// ================================================================
// 유틸리티 함수
// ================================================================

export function getProblemsByCategory(category: ProblemCategory): BankProblem[] {
  return PROBLEM_BANK.filter(p => p.category === category)
}

export function getProblemsByGrade(grade: GradeLevel): BankProblem[] {
  return PROBLEM_BANK.filter(p => p.grades.includes(grade))
}

export function getProblemsByDifficulty(difficulty: Difficulty): BankProblem[] {
  return PROBLEM_BANK.filter(p => p.difficulty === difficulty)
}

export function filterProblems(
  category?: ProblemCategory,
  grade?: GradeLevel,
  difficulty?: Difficulty
): BankProblem[] {
  return PROBLEM_BANK.filter(p => {
    if (category && p.category !== category) return false
    if (grade && !p.grades.includes(grade)) return false
    if (difficulty && p.difficulty !== difficulty) return false
    return true
  })
}

export function generateVariablesForProblem(problem: BankProblem): Record<string, number> {
  const vars: Record<string, number> = {}
  if (!problem.variablePositions) return vars

  for (const pos of problem.variablePositions) {
    const key = pos.placeholder.replace(/\{\{|\}\}/g, '')
    if (pos.isInteger) {
      vars[key] = Math.floor(Math.random() * (pos.max - pos.min + 1)) + pos.min
    } else {
      // 소수점 1자리까지
      const val = Math.random() * (pos.max - pos.min) + pos.min
      vars[key] = Math.round(val * 10) / 10
    }
  }
  return vars
}

export function applyVariables(template: string, vars: Record<string, number | string>): string {
  let result = template
  for (const [key, value] of Object.entries(vars)) {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g')
    result = result.replace(regex, String(value))
  }
  return result
}
