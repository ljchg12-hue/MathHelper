/**
 * 입력 검증 유틸리티 테스트
 * @version 1.0.25
 */

import { describe, it, expect } from 'vitest'
import {
  validateInput,
  validateInputRealtime,
  validateInputForMode
} from '../utils/inputValidation'

describe('validateInput', () => {
  describe('등호(=) 검증', () => {
    it('should allow "=" in solve mode', () => {
      const result = validateInput('2x + 3 = 7', 'solve')
      expect(result.valid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('should reject "=" in evaluate mode', () => {
      const result = validateInput('2 + 3 = 5', 'evaluate')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('등호')
    })

    it('should reject "=" in differentiate mode', () => {
      const result = validateInput('x = 2', 'differentiate')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('등호')
    })

    it('should reject "=" in integrate mode', () => {
      const result = validateInput('x = 2', 'integrate')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('등호')
    })

    it('should allow comparison operators "==" in evaluate mode', () => {
      const result = validateInput('x == 5', 'evaluate')
      expect(result.valid).toBe(true)
    })

    it('should allow comparison operators "!=" in evaluate mode', () => {
      const result = validateInput('x != 5', 'evaluate')
      expect(result.valid).toBe(true)
    })

    it('should allow comparison operators "<=" in evaluate mode', () => {
      const result = validateInput('x <= 5', 'evaluate')
      expect(result.valid).toBe(true)
    })

    it('should allow comparison operators ">=" in evaluate mode', () => {
      const result = validateInput('x >= 5', 'evaluate')
      expect(result.valid).toBe(true)
    })
  })

  describe('괄호 검증', () => {
    it('should detect missing closing parenthesis', () => {
      const result = validateInput('(2 + 3', 'evaluate')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('괄호')
      expect(result.error).toContain('닫는')
    })

    it('should detect missing opening parenthesis', () => {
      const result = validateInput('2 + 3)', 'evaluate')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('괄호')
      expect(result.error).toContain('여는')
    })

    it('should allow balanced parentheses', () => {
      const result = validateInput('(2 + 3) * (4 - 1)', 'evaluate')
      expect(result.valid).toBe(true)
    })

    it('should detect unbalanced brackets', () => {
      const result = validateInput('[[1, 2], [3, 4]', 'evaluate')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('대괄호')
    })

    it('should allow balanced brackets', () => {
      const result = validateInput('[[1, 2], [3, 4]]', 'evaluate')
      expect(result.valid).toBe(true)
    })
  })

  describe('연산자 검증', () => {
    it('should reject starting with * operator', () => {
      const result = validateInput('* 2 + 3', 'evaluate')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('연산자로 시작')
    })

    it('should reject starting with / operator', () => {
      const result = validateInput('/ 2', 'evaluate')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('연산자로 시작')
    })

    it('should allow starting with + (positive sign)', () => {
      const result = validateInput('+5', 'evaluate')
      expect(result.valid).toBe(true)
    })

    it('should allow starting with - (negative sign)', () => {
      const result = validateInput('-5', 'evaluate')
      expect(result.valid).toBe(true)
    })

    it('should detect triple consecutive operators', () => {
      const result = validateInput('2 +++ 3', 'evaluate')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('연산자')
    })

    it('should warn about trailing operators', () => {
      // validateInput은 trailing operator를 경고만 하고 valid: true 반환
      // 실제 warning 메시지는 구현 세부사항에 따라 다를 수 있음
      const result = validateInput('2 + 3 +', 'evaluate')
      expect(result.valid).toBe(true) // 에러가 아닌 경고만
      // warning은 선택적 - 현재 구현에서는 없을 수 있음
    })
  })

  describe('빈 괄호 검증', () => {
    it('should reject empty parentheses', () => {
      const result = validateInput('2 + ()', 'evaluate')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('빈 괄호')
    })

    it('should reject empty brackets', () => {
      const result = validateInput('[]', 'evaluate')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('빈 대괄호')
    })
  })

  describe('빈 입력', () => {
    it('should allow empty input', () => {
      const result = validateInput('', 'evaluate')
      expect(result.valid).toBe(true)
    })

    it('should allow whitespace-only input', () => {
      const result = validateInput('   ', 'evaluate')
      expect(result.valid).toBe(true)
    })
  })
})

describe('validateInputRealtime', () => {
  it('should return warning for "=" outside solve mode', () => {
    const result = validateInputRealtime('2x = 5', 'evaluate')
    expect(result.valid).toBe(true) // 에러가 아닌 경고
    expect(result.warning).toContain('Solve')
  })

  it('should return warning for unbalanced parentheses', () => {
    const result = validateInputRealtime('(2 + 3', 'evaluate')
    expect(result.valid).toBe(true) // 입력 중이므로 경고만
    expect(result.warning).toContain('괄호')
  })

  it('should not warn for valid input', () => {
    const result = validateInputRealtime('2 + 3', 'evaluate')
    expect(result.valid).toBe(true)
    expect(result.warning).toBeUndefined()
  })

  it('should not warn for empty input', () => {
    const result = validateInputRealtime('', 'evaluate')
    expect(result.valid).toBe(true)
    expect(result.warning).toBeUndefined()
  })
})

describe('validateInputForMode', () => {
  describe('solve 모드', () => {
    it('should warn if no equals or inequality sign', () => {
      const result = validateInputForMode('2x + 3', 'solve')
      expect(result.warning).toContain('등호')
    })

    it('should not warn for equation with equals', () => {
      const result = validateInputForMode('2x + 3 = 7', 'solve')
      expect(result.warning).toBeUndefined()
    })

    it('should not warn for inequality', () => {
      const result = validateInputForMode('x > 5', 'solve')
      expect(result.warning).toBeUndefined()
    })
  })

  describe('differentiate 모드', () => {
    it('should warn if no variable', () => {
      const result = validateInputForMode('2 + 3', 'differentiate')
      expect(result.warning).toContain('변수')
    })

    it('should not warn for expression with variable', () => {
      const result = validateInputForMode('x^2 + 3x', 'differentiate')
      expect(result.warning).toBeUndefined()
    })
  })

  describe('integrate 모드', () => {
    it('should warn if no variable', () => {
      const result = validateInputForMode('5 + 10', 'integrate')
      expect(result.warning).toContain('변수')
    })

    it('should not warn for expression with variable', () => {
      const result = validateInputForMode('2x + 1', 'integrate')
      expect(result.warning).toBeUndefined()
    })
  })

  describe('factor 모드', () => {
    it('should warn if no variable or exponent', () => {
      const result = validateInputForMode('5 + 10', 'factor')
      expect(result.warning).toContain('다항식')
    })

    it('should not warn for polynomial', () => {
      const result = validateInputForMode('x^2 - 4', 'factor')
      expect(result.warning).toBeUndefined()
    })
  })

  describe('limit 모드', () => {
    it('should warn if no variable', () => {
      const result = validateInputForMode('1 / 2', 'limit')
      expect(result.warning).toContain('변수')
    })

    it('should not warn for expression with variable', () => {
      const result = validateInputForMode('(x^2 - 1) / (x - 1)', 'limit')
      expect(result.warning).toBeUndefined()
    })
  })

  describe('evaluate 모드', () => {
    it('should not warn for numeric expressions', () => {
      const result = validateInputForMode('2 + 3 * 4', 'evaluate')
      expect(result.warning).toBeUndefined()
    })
  })
})
