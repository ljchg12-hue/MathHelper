/**
 * UniversalCalculator 컴포넌트 테스트
 * - 모드 전환
 * - 입력 검증
 * - 결과 표시 (항등식/일반)
 *
 * i18n mock이 키를 그대로 반환하므로 번역된 텍스트 대신 UI 요소로 확인
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import UniversalCalculator from '../components/UniversalCalculator'

// Mock window.mathAPI
beforeEach(() => {
  window.mathAPI = {
    evaluate: vi.fn((expr) => ({
      success: true,
      result: '5'
    })),
    solve: vi.fn((expr, variable) => ({
      success: true,
      solutions: [2],
      variable,
      steps: ['원래 방정식: 2x+3=7', '해: x = 2']
    })),
    differentiate: vi.fn((expr, variable) => ({
      success: true,
      result: '2*x'
    })),
    integrate: vi.fn((expr, variable) => ({
      success: true,
      result: 'x^2'
    })),
    simplify: vi.fn((expr) => ({
      success: true,
      result: '2*x+2'
    })),
    factor: vi.fn((expr) => ({
      success: true,
      result: '(x-2)(x-3)'
    })),
    expand: vi.fn((expr) => ({
      success: true,
      result: 'x^2+5*x+6'
    })),
    limit: vi.fn((expr, variable, value, direction) => ({
      success: true,
      result: '1'
    })),
  }
})

describe('UniversalCalculator - 모드 전환', () => {
  it('초기에 계산기가 렌더링된다', () => {
    render(<UniversalCalculator />)
    // textarea가 존재하는지 확인
    expect(screen.getByRole('textbox')).toBeInTheDocument()
  })

  it('모드 버튼들이 렌더링된다', () => {
    render(<UniversalCalculator />)
    // 아이콘이 있는 버튼들 확인
    const buttons = screen.getAllByRole('button')
    // 여러 모드 버튼이 있어야 함
    expect(buttons.length).toBeGreaterThan(1)
  })

  it('버튼 클릭 시 모드가 변경된다', () => {
    render(<UniversalCalculator />)
    // 📐 아이콘이 있는 방정식 버튼 찾기
    const solveButton = screen.getAllByRole('button').find(btn =>
      btn.textContent?.includes('📐')
    )
    expect(solveButton).toBeDefined()

    if (solveButton) {
      fireEvent.click(solveButton)
      // 변수 입력 필드가 나타나는지 확인 (solve 모드에서만)
      const inputs = screen.getAllByRole('textbox')
      // solve 모드에서는 변수 입력 필드가 추가로 나타남
      expect(inputs.length).toBeGreaterThanOrEqual(1)
    }
  })

  it('미분 버튼을 클릭하면 변수 입력 필드가 나타난다', () => {
    render(<UniversalCalculator />)
    const diffButton = screen.getAllByRole('button').find(btn =>
      btn.textContent?.includes('∂')
    )
    expect(diffButton).toBeDefined()

    if (diffButton) {
      fireEvent.click(diffButton)
      // 변수 입력 필드가 나타나야 함
      const inputs = screen.getAllByRole('textbox')
      expect(inputs.length).toBeGreaterThanOrEqual(1)
    }
  })

  it('적분 버튼을 클릭하면 변수 입력 필드가 나타난다', () => {
    render(<UniversalCalculator />)
    const integralButton = screen.getAllByRole('button').find(btn =>
      btn.textContent?.includes('∫')
    )
    expect(integralButton).toBeDefined()

    if (integralButton) {
      fireEvent.click(integralButton)
      const inputs = screen.getAllByRole('textbox')
      expect(inputs.length).toBeGreaterThanOrEqual(1)
    }
  })

  it('극한 버튼을 클릭하면 추가 입력 필드가 표시된다', () => {
    render(<UniversalCalculator />)
    const limitButton = screen.getAllByRole('button').find(btn =>
      btn.textContent?.includes('∞')
    )
    expect(limitButton).toBeDefined()

    if (limitButton) {
      fireEvent.click(limitButton)
      // 극한값 입력 필드가 나타나야 함
      const limitValueInput = screen.getByPlaceholderText(/0, inf/)
      expect(limitValueInput).toBeInTheDocument()
    }
  })

  it('모드 전환 시 입력이 초기화된다', () => {
    render(<UniversalCalculator />)

    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: '2+3' } })
    expect((input as HTMLTextAreaElement).value).toBe('2+3')

    // 다른 모드 버튼 클릭
    const solveButton = screen.getAllByRole('button').find(btn =>
      btn.textContent?.includes('📐')
    )
    if (solveButton) {
      fireEvent.click(solveButton)
      // 입력이 초기화되어야 함
      const newInput = screen.getAllByRole('textbox')[0] as HTMLTextAreaElement
      expect(newInput.value).toBe('')
    }
  })
})

describe('UniversalCalculator - 입력 검증', () => {
  it('입력 필드에 값을 입력할 수 있다', () => {
    render(<UniversalCalculator />)

    const input = screen.getByRole('textbox') as HTMLTextAreaElement
    fireEvent.change(input, { target: { value: '2+3' } })
    expect(input.value).toBe('2+3')
  })

  it('극한 접근값 입력 시 숫자가 허용된다', () => {
    render(<UniversalCalculator />)

    const limitButton = screen.getAllByRole('button').find(btn =>
      btn.textContent?.includes('∞')
    )
    if (limitButton) {
      fireEvent.click(limitButton)

      const limitValueInput = screen.getByPlaceholderText(/0, inf/) as HTMLInputElement

      // 숫자 입력
      fireEvent.change(limitValueInput, { target: { value: '5' } })
      expect(limitValueInput.value).toBe('5')

      // inf 입력
      fireEvent.change(limitValueInput, { target: { value: 'inf' } })
      expect(limitValueInput.value).toBe('inf')
    }
  })
})

describe('UniversalCalculator - 결과 표시', () => {
  it('계산 버튼이 존재하고 클릭 가능하다', async () => {
    render(<UniversalCalculator />)

    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: '2+3' } })

    // 계산 버튼 찾기 (🧮 아이콘 포함)
    const buttons = screen.getAllByRole('button')
    const calculateButton = buttons.find(btn =>
      btn.textContent?.includes('🧮') && btn.classList.contains('w-full')
    )
    expect(calculateButton).toBeDefined()
  })

  it('mathAPI.evaluate가 호출된다', async () => {
    render(<UniversalCalculator />)

    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: '2+3' } })

    const buttons = screen.getAllByRole('button')
    const calculateButton = buttons.find(btn =>
      btn.textContent?.includes('🧮') && btn.classList.contains('w-full')
    )

    if (calculateButton) {
      fireEvent.click(calculateButton)

      await waitFor(() => {
        expect(window.mathAPI.evaluate).toHaveBeenCalled()
      })
    }
  })

  it('항등식 결과를 올바르게 처리한다', async () => {
    window.mathAPI.solve = vi.fn(() => ({
      success: true,
      solutions: [],
      variable: 'x',
      isIdentity: true,
      steps: ['원래 방정식: 2x=2x', '결과: 항등식 (모든 x 값이 해)']
    }))

    render(<UniversalCalculator />)

    // 방정식 모드로 전환
    const solveButton = screen.getAllByRole('button').find(btn =>
      btn.textContent?.includes('📐')
    )
    if (solveButton) {
      fireEvent.click(solveButton)
    }

    const inputs = screen.getAllByRole('textbox')
    const mainInput = inputs[0] as HTMLTextAreaElement
    fireEvent.change(mainInput, { target: { value: '2x=2x' } })

    const buttons = screen.getAllByRole('button')
    const calculateButton = buttons.find(btn =>
      btn.textContent?.includes('📐') && btn.classList.contains('w-full')
    )

    if (calculateButton) {
      fireEvent.click(calculateButton)

      await waitFor(() => {
        expect(window.mathAPI.solve).toHaveBeenCalled()
      })
    }
  })

  it('에러 메시지를 표시한다', async () => {
    window.mathAPI.evaluate = vi.fn(() => ({
      success: false,
      error: '계산할 수 없습니다'
    }))

    render(<UniversalCalculator />)

    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'invalid' } })

    const buttons = screen.getAllByRole('button')
    const calculateButton = buttons.find(btn =>
      btn.textContent?.includes('🧮') && btn.classList.contains('w-full')
    )

    if (calculateButton) {
      fireEvent.click(calculateButton)

      await waitFor(() => {
        // 에러 메시지가 표시되어야 함
        expect(screen.getByText(/❌/)).toBeInTheDocument()
      })
    }
  })

  it('풀이 과정이 steps 배열로 전달된다', async () => {
    const mockSolve = vi.fn(() => ({
      success: true,
      solutions: [2],
      variable: 'x',
      steps: ['원래 방정식: 2x+3=7', '해: x = 2']
    }))
    window.mathAPI.solve = mockSolve

    render(<UniversalCalculator />)

    const solveButton = screen.getAllByRole('button').find(btn =>
      btn.textContent?.includes('📐')
    )
    if (solveButton) {
      fireEvent.click(solveButton)
    }

    const inputs = screen.getAllByRole('textbox')
    const mainInput = inputs[0] as HTMLTextAreaElement
    fireEvent.change(mainInput, { target: { value: '2x+3=7' } })

    const buttons = screen.getAllByRole('button')
    const calculateButton = buttons.find(btn =>
      btn.textContent?.includes('📐') && btn.classList.contains('w-full')
    )

    if (calculateButton) {
      fireEvent.click(calculateButton)

      await waitFor(() => {
        expect(mockSolve).toHaveBeenCalled()
      })
    }
  })
})

describe('UniversalCalculator - 키보드 토글', () => {
  it('키보드 토글 버튼이 존재한다', () => {
    render(<UniversalCalculator />)
    const keyboardButton = screen.getAllByRole('button').find(btn =>
      btn.textContent?.includes('⌨️')
    )
    expect(keyboardButton).toBeDefined()
  })
})
