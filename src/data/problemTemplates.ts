/**
 * 문제 템플릿 시스템 - 다양한 문장 표현 지원
 * v2.0.0 - 동적 문제 생성
 */

import { Difficulty, ProblemCategory, GradeLevel } from '../types/problem'

// 질문 문장 변형 템플릿
export const QUESTION_VARIATIONS: Record<string, string[]> = {
  calculate: [
    '{{expr}}을(를) 계산하시오.',
    '{{expr}}의 값을 구하시오.',
    '{{expr}}은(는) 얼마인가?',
    '다음을 계산하여라: {{expr}}',
    '{{expr}}을(를) 풀어보시오.',
  ],
  solve: [
    '{{expr}}을(를) 풀이하시오.',
    '{{expr}}의 해를 구하시오.',
    '{{expr}}을(를) 만족하는 값을 구하시오.',
    '다음 방정식을 풀어라: {{expr}}',
    '{{expr}}에서 미지수의 값은?',
  ],
  find_area: [
    '넓이를 구하시오.',
    '면적은 얼마인가?',
    '넓이를 계산하여라.',
    '이 도형의 넓이를 구하시오.',
    '면적을 구하시오.',
  ],
  find_volume: [
    '부피를 구하시오.',
    '체적은 얼마인가?',
    '부피를 계산하여라.',
    '이 입체도형의 부피를 구하시오.',
  ],
  factorize: [
    '{{expr}}을(를) 인수분해하시오.',
    '{{expr}}을(를) 인수분해하여라.',
    '다음을 인수분해하시오: {{expr}}',
    '{{expr}}의 인수분해 결과는?',
  ],
  find_probability: [
    '확률을 구하시오.',
    '확률은 얼마인가?',
    '~할 확률을 구하여라.',
    '이 사건이 일어날 확률은?',
  ],
  find_derivative: [
    '{{expr}}을(를) 미분하시오.',
    '{{expr}}의 도함수를 구하시오.',
    'f\'(x)를 구하시오.',
    '다음 함수를 미분하여라: {{expr}}',
  ],
  find_integral: [
    '{{expr}}을(를) 적분하시오.',
    '{{expr}}의 부정적분을 구하시오.',
    '∫{{expr}}dx를 구하시오.',
    '다음을 적분하여라: {{expr}}',
  ],
}

// 단위 표현
export const UNITS = {
  length: ['cm', 'm', 'mm', 'km'],
  area: ['cm²', 'm²', 'mm²'],
  volume: ['cm³', 'm³', 'L', 'mL'],
  weight: ['g', 'kg', 'mg'],
  time: ['초', '분', '시간'],
  money: ['원', '달러', '유로'],
  count: ['개', '명', '마리', '송이', '자루', '권'],
}

// 실생활 맥락 (문장제 문제용)
export const REAL_LIFE_CONTEXTS = {
  shopping: [
    { item: '사과', unit: '개', priceRange: [500, 1500] },
    { item: '배', unit: '개', priceRange: [1000, 2000] },
    { item: '연필', unit: '자루', priceRange: [300, 800] },
    { item: '지우개', unit: '개', priceRange: [200, 500] },
    { item: '공책', unit: '권', priceRange: [500, 1500] },
    { item: '색연필', unit: '자루', priceRange: [500, 1200] },
    { item: '책', unit: '권', priceRange: [10000, 25000] },
    { item: '과자', unit: '봉지', priceRange: [800, 2000] },
    { item: '음료수', unit: '병', priceRange: [1000, 2500] },
    { item: '빵', unit: '개', priceRange: [1500, 4000] },
  ],
  distance: [
    { place: '학교', distance: [500, 2000] },
    { place: '도서관', distance: [300, 1500] },
    { place: '공원', distance: [200, 1000] },
    { place: '마트', distance: [400, 1200] },
    { place: '병원', distance: [1000, 3000] },
  ],
  time: [
    { activity: '숙제', duration: [30, 120] },
    { activity: '운동', duration: [20, 60] },
    { activity: '독서', duration: [15, 90] },
    { activity: '게임', duration: [30, 60] },
    { activity: '식사', duration: [20, 40] },
  ],
  people: [
    { name: '민수', gender: 'male' },
    { name: '지영', gender: 'female' },
    { name: '철수', gender: 'male' },
    { name: '영희', gender: 'female' },
    { name: '수진', gender: 'female' },
    { name: '민호', gender: 'male' },
    { name: '지우', gender: 'neutral' },
    { name: '서연', gender: 'female' },
    { name: '준서', gender: 'male' },
    { name: '하은', gender: 'female' },
  ],
}

// 랜덤 선택 유틸리티
export function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// 질문 변형 적용
export function applyQuestionVariation(type: keyof typeof QUESTION_VARIATIONS, expr: string): string {
  const variations = QUESTION_VARIATIONS[type]
  if (!variations) return expr
  const template = randomChoice(variations)
  return template.replace('{{expr}}', expr)
}

// 실생활 맥락 생성
export function generateShoppingContext() {
  const item = randomChoice(REAL_LIFE_CONTEXTS.shopping)
  const quantity = randomInt(2, 10)
  const price = randomInt(item.priceRange[0], item.priceRange[1])
  return { ...item, quantity, price }
}

export function generatePersonContext(count: number = 1) {
  const shuffled = [...REAL_LIFE_CONTEXTS.people].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

// 동적 문제 생성기 인터페이스
export interface DynamicProblemGenerator {
  category: ProblemCategory
  grades: GradeLevel[]
  difficulty: Difficulty
  generate: () => {
    question: string
    solution: string
    steps: string[]
  }
}

// 사칙연산 문제 생성기
export const arithmeticGenerators: DynamicProblemGenerator[] = [
  // 덧셈 문장제 (초등 1-2)
  {
    category: 'arithmetic',
    grades: ['elementary_1', 'elementary_2'],
    difficulty: 'easy',
    generate: () => {
      const person = randomChoice(REAL_LIFE_CONTEXTS.people)
      const item = randomChoice(REAL_LIFE_CONTEXTS.shopping)
      const a = randomInt(3, 15)
      const b = randomInt(2, 10)
      const answer = a + b

      const templates = [
        `${person.name}는 ${item.item} ${a}${item.unit}를 가지고 있습니다. 친구가 ${b}${item.unit}를 더 주었습니다. ${person.name}가 가진 ${item.item}은 모두 몇 ${item.unit}인가요?`,
        `바구니에 ${item.item}이 ${a}${item.unit} 있었습니다. ${b}${item.unit}를 더 넣으면 모두 몇 ${item.unit}가 되나요?`,
        `${person.name}가 ${item.item} ${a}${item.unit}를 샀습니다. 그 다음 날 ${b}${item.unit}를 더 샀습니다. ${person.name}가 산 ${item.item}은 모두 몇 ${item.unit}인가요?`,
      ]

      return {
        question: randomChoice(templates),
        solution: `${answer}${item.unit}`,
        steps: [
          `처음: ${a}${item.unit}`,
          `추가: ${b}${item.unit}`,
          `합계: ${a} + ${b} = ${answer}${item.unit}`,
        ],
      }
    },
  },
  // 뺄셈 문장제 (초등 1-2)
  {
    category: 'arithmetic',
    grades: ['elementary_1', 'elementary_2'],
    difficulty: 'easy',
    generate: () => {
      const person = randomChoice(REAL_LIFE_CONTEXTS.people)
      const item = randomChoice(REAL_LIFE_CONTEXTS.shopping)
      const a = randomInt(10, 24)
      const b = randomInt(3, Math.min(9, a - 1))
      const answer = a - b

      const templates = [
        `${person.name}는 ${item.item} ${a}${item.unit}를 가지고 있었습니다. 동생에게 ${b}${item.unit}를 주었습니다. 남은 ${item.item}은 몇 ${item.unit}인가요?`,
        `${item.item}이 ${a}${item.unit} 있었습니다. ${b}${item.unit}를 먹으면 남은 것은 몇 ${item.unit}인가요?`,
        `버스에 승객 ${a}명이 타고 있었습니다. 다음 정류장에서 ${b}명이 내렸습니다. 지금 버스에는 몇 명이 타고 있나요?`,
      ]

      return {
        question: randomChoice(templates),
        solution: `${answer}${item.unit === '명' ? '명' : item.unit}`,
        steps: [
          `처음: ${a}`,
          `빼기: ${b}`,
          `남은 것: ${a} - ${b} = ${answer}`,
        ],
      }
    },
  },
  // 곱셈 문장제 (초등 2-3)
  {
    category: 'arithmetic',
    grades: ['elementary_2', 'elementary_3'],
    difficulty: 'easy',
    generate: () => {
      const item = randomChoice(REAL_LIFE_CONTEXTS.shopping)
      const a = randomInt(3, 9)
      const b = randomInt(2, 7)
      const answer = a * b

      const templates = [
        `한 봉지에 ${item.item}이 ${a}${item.unit}씩 들어 있습니다. ${b}봉지를 사면 ${item.item}은 모두 몇 ${item.unit}인가요?`,
        `한 줄에 ${a}명씩 ${b}줄로 줄을 섰습니다. 줄을 선 사람은 모두 몇 명인가요?`,
        `${item.item} ${a}${item.unit}가 든 상자가 ${b}개 있습니다. ${item.item}은 모두 몇 ${item.unit}인가요?`,
      ]

      return {
        question: randomChoice(templates),
        solution: `${answer}${item.unit === '명' ? '명' : item.unit}`,
        steps: [
          `한 묶음: ${a}`,
          `묶음 수: ${b}`,
          `전체: ${a} × ${b} = ${answer}`,
        ],
      }
    },
  },
  // 나눗셈 문장제 (초등 3-4)
  {
    category: 'arithmetic',
    grades: ['elementary_3', 'elementary_4'],
    difficulty: 'easy',
    generate: () => {
      const item = randomChoice(REAL_LIFE_CONTEXTS.shopping)
      const b = randomInt(3, 8)
      const answer = randomInt(3, 10)
      const a = b * answer // 나눠 떨어지도록

      const templates = [
        `${item.item} ${a}${item.unit}를 ${b}명에게 똑같이 나누어 주려고 합니다. 한 명이 받는 ${item.item}은 몇 ${item.unit}인가요?`,
        `길이가 ${a}cm인 리본을 ${b}등분 하려고 합니다. 한 조각의 길이는 몇 cm인가요?`,
        `${a}개의 구슬을 ${b}개씩 봉지에 담으려고 합니다. 몇 봉지가 필요한가요?`,
      ]

      return {
        question: randomChoice(templates),
        solution: `${answer}`,
        steps: [
          `전체: ${a}`,
          `나눌 수: ${b}`,
          `결과: ${a} ÷ ${b} = ${answer}`,
        ],
      }
    },
  },
]

// 비율/할인 문제 생성기
export const ratioGenerators: DynamicProblemGenerator[] = [
  {
    category: 'ratio',
    grades: ['elementary_5', 'elementary_6'],
    difficulty: 'easy',
    generate: () => {
      const item = randomChoice(REAL_LIFE_CONTEXTS.shopping)
      const originalPrice = Math.floor(randomInt(20, 80) / 5) * 5000 // 5000원 단위
      const discountPercent = randomInt(1, 4) * 10 // 10%, 20%, 30%, 40%
      const discount = originalPrice * discountPercent / 100
      const finalPrice = originalPrice - discount

      return {
        question: `마트에서 원래 ${originalPrice.toLocaleString()}원인 ${item.item}을 ${discountPercent}% 할인하여 팝니다. 할인된 가격은 얼마인가요?`,
        solution: `${finalPrice.toLocaleString()}원`,
        steps: [
          `원래 가격: ${originalPrice.toLocaleString()}원`,
          `할인율: ${discountPercent}%`,
          `할인 금액: ${originalPrice.toLocaleString()} × ${discountPercent}/100 = ${discount.toLocaleString()}원`,
          `할인 가격: ${originalPrice.toLocaleString()} - ${discount.toLocaleString()} = ${finalPrice.toLocaleString()}원`,
        ],
      }
    },
  },
]

// 모든 동적 생성기 모음
export const ALL_GENERATORS: DynamicProblemGenerator[] = [
  ...arithmeticGenerators,
  ...ratioGenerators,
]

// 조건에 맞는 생성기 필터링
export function getGeneratorsByFilter(
  category?: ProblemCategory,
  grade?: GradeLevel,
  difficulty?: Difficulty
): DynamicProblemGenerator[] {
  return ALL_GENERATORS.filter(gen => {
    if (category && gen.category !== category) return false
    if (grade && !gen.grades.includes(grade)) return false
    if (difficulty && gen.difficulty !== difficulty) return false
    return true
  })
}
