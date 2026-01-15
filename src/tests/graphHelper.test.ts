/**
 * graphHelper.ts 유닛 테스트
 * ✅ v1.0.34: 그래프 변환 로직 검증
 */
import { describe, it, expect } from 'vitest'
import {
  extractVariables,
  isGraphable,
  convertToPlotFormat,
  calculateDomain,
  calculateRange,
  generateGraphTitle
} from '../utils/graphHelper'

describe('graphHelper', () => {
  describe('extractVariables', () => {
    it('단일 변수 추출', () => {
      expect(extractVariables('x^2')).toEqual(['x'])
      expect(extractVariables('y + 1')).toEqual(['y'])
    })

    it('다중 변수 추출', () => {
      expect(extractVariables('x + y')).toEqual(['x', 'y'])
    })

    it('수학 함수 제외', () => {
      expect(extractVariables('sin(x)')).toEqual(['x'])
      expect(extractVariables('cos(x) + tan(y)')).toEqual(['x', 'y'])
      expect(extractVariables('log(x) + exp(y)')).toEqual(['x', 'y'])
    })

    it('상수만 있는 경우 빈 배열', () => {
      expect(extractVariables('2 + 3')).toEqual([])
      expect(extractVariables('sin(pi)')).toEqual([])
    })

    it('빈 문자열', () => {
      expect(extractVariables('')).toEqual([])
    })
  })

  describe('isGraphable', () => {
    it('단일 변수 수식은 그래프 가능', () => {
      expect(isGraphable('x^2', 'evaluate')).toBe(true)
      expect(isGraphable('sin(x)', 'evaluate')).toBe(true)
    })

    it('상수만 있는 수식은 그래프 불가', () => {
      expect(isGraphable('2 + 3', 'evaluate')).toBe(false)
    })

    it('빈 수식은 그래프 불가', () => {
      expect(isGraphable('', 'evaluate')).toBe(false)
      expect(isGraphable('   ', 'evaluate')).toBe(false)
    })
  })

  describe('convertToPlotFormat', () => {
    it('sin(x) 변환 - 삼각함수 보존', () => {
      expect(convertToPlotFormat('sin(x)', 'x')).toBe('sin(x)')
    })

    it('cos(x) 변환', () => {
      expect(convertToPlotFormat('cos(x)', 'x')).toBe('cos(x)')
    })

    it('tan(x) 변환', () => {
      expect(convertToPlotFormat('tan(x)', 'x')).toBe('tan(x)')
    })

    it('log(x) 변환', () => {
      expect(convertToPlotFormat('log(x)', 'x')).toBe('log(x)')
    })

    it('sqrt(x) 변환', () => {
      expect(convertToPlotFormat('sqrt(x)', 'x')).toBe('sqrt(x)')
    })

    it('암묵적 곱셈 변환: 2x → 2*x', () => {
      expect(convertToPlotFormat('2x', 'x')).toBe('2*x')
    })

    it('암묵적 곱셈 변환: 2sin(x) → 2*sin(x)', () => {
      expect(convertToPlotFormat('2sin(x)', 'x')).toBe('2*sin(x)')
    })

    it('암묵적 곱셈 변환: (x+1)(x-1) → (x+1)*(x-1)', () => {
      expect(convertToPlotFormat('(x+1)(x-1)', 'x')).toBe('(x+1)*(x-1)')
    })

    it('함수 정의 형식 처리: y=sin(x) → sin(x)', () => {
      expect(convertToPlotFormat('y=sin(x)', 'x')).toBe('sin(x)')
    })

    it('함수 정의 형식 처리: f(x)=x^2 → x^2', () => {
      expect(convertToPlotFormat('f(x)=x^2', 'x')).toBe('x^2')
    })

    it('방정식 형식 처리: x^2-4=0 → x^2-4', () => {
      expect(convertToPlotFormat('x^2-4=0', 'x')).toBe('x^2-4')
    })

    it('특수 문자 변환: π → pi', () => {
      expect(convertToPlotFormat('sin(π)', 'x')).toBe('sin(pi)')
    })

    it('ln → log 변환', () => {
      expect(convertToPlotFormat('ln(x)', 'x')).toBe('log(x)')
    })

    it('복합 수식: 2x^2 + 3sin(x)', () => {
      expect(convertToPlotFormat('2x^2 + 3sin(x)', 'x')).toBe('2*x^2+3*sin(x)')
    })

    it('빈 문자열은 변수 반환', () => {
      expect(convertToPlotFormat('', 'x')).toBe('x')
    })
  })

  describe('calculateDomain', () => {
    it('삼각함수는 [-2π, 2π] 범위', () => {
      const domain = calculateDomain('sin(x)')
      expect(domain[0]).toBeCloseTo(-2 * Math.PI, 5)
      expect(domain[1]).toBeCloseTo(2 * Math.PI, 5)
    })

    it('로그함수는 양수 범위', () => {
      const domain = calculateDomain('log(x)')
      expect(domain[0]).toBeGreaterThan(0)
    })

    it('기본값은 [-10, 10]', () => {
      expect(calculateDomain('x^2')).toEqual([-10, 10])
    })
  })

  describe('calculateRange', () => {
    it('sin/cos는 [-2, 2] 범위', () => {
      expect(calculateRange('sin(x)')).toEqual([-2, 2])
      expect(calculateRange('cos(x)')).toEqual([-2, 2])
    })

    it('tan은 [-10, 10] 범위', () => {
      expect(calculateRange('tan(x)')).toEqual([-10, 10])
    })

    it('기본값은 [-10, 10]', () => {
      expect(calculateRange('x^2')).toEqual([-10, 10])
    })
  })

  describe('generateGraphTitle', () => {
    it('미분 모드', () => {
      expect(generateGraphTitle('x^2', 'differentiate', 'x')).toBe("f'(x)")
    })

    it('적분 모드', () => {
      expect(generateGraphTitle('x^2', 'integrate', 'x')).toBe('∫f(x)dx')
    })

    it('solve 모드', () => {
      expect(generateGraphTitle('x^2=4', 'solve', 'x')).toBe('근 탐색: x^2=4')
    })

    it('기본 모드', () => {
      expect(generateGraphTitle('x^2', 'evaluate', 'x')).toBe('f(x) = x^2')
    })

    it('긴 수식 축약', () => {
      const longExpr = 'x^10 + x^9 + x^8 + x^7 + x^6 + x^5'
      const title = generateGraphTitle(longExpr, 'evaluate', 'x')
      expect(title.length).toBeLessThan(longExpr.length + 10)
      expect(title).toContain('...')
    })
  })
})
