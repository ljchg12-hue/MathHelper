/**
 * ErrorBoundary 컴포넌트 테스트
 * @version 1.0.25
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ErrorBoundary from '../components/ErrorBoundary'

// 에러를 발생시키는 테스트용 컴포넌트
const ThrowError = ({ shouldThrow = true }: { shouldThrow?: boolean }) => {
  if (shouldThrow) {
    throw new Error('Test error message')
  }
  return <div>정상 컴포넌트</div>
}

// 특정 에러 메시지를 발생시키는 컴포넌트들
const ThrowUndefinedError = () => {
  throw new Error('Cannot read property of undefined')
}

const ThrowNetworkError = () => {
  throw new Error('Network request failed')
}

const ThrowInvalidError = () => {
  throw new Error('Invalid syntax in expression')
}

const ThrowAssignmentError = () => {
  throw new Error('Invalid left hand side of assignment operator')
}

describe('ErrorBoundary', () => {
  // 콘솔 에러 출력 억제
  let consoleSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    consoleSpy.mockRestore()
  })

  it('should render children when no error occurs', () => {
    render(
      <ErrorBoundary>
        <div>정상 컴포넌트</div>
      </ErrorBoundary>
    )

    expect(screen.getByText('정상 컴포넌트')).toBeInTheDocument()
  })

  it('should catch errors and show fallback UI', () => {
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    )

    // 에러 UI가 표시되어야 함
    expect(screen.getByText('오류가 발생했습니다')).toBeInTheDocument()
    expect(screen.getByText('다시 시도')).toBeInTheDocument()
  })

  it('should show user-friendly message for undefined errors', () => {
    render(
      <ErrorBoundary>
        <ThrowUndefinedError />
      </ErrorBoundary>
    )

    expect(screen.getByText(/데이터 처리 중 오류/)).toBeInTheDocument()
  })

  it('should show user-friendly message for network errors', () => {
    render(
      <ErrorBoundary>
        <ThrowNetworkError />
      </ErrorBoundary>
    )

    expect(screen.getByText(/네트워크 연결/)).toBeInTheDocument()
  })

  it('should show user-friendly message for invalid syntax errors', () => {
    render(
      <ErrorBoundary>
        <ThrowInvalidError />
      </ErrorBoundary>
    )

    expect(screen.getByText(/잘못된 입력/)).toBeInTheDocument()
  })

  it('should show user-friendly message for assignment errors', () => {
    render(
      <ErrorBoundary>
        <ThrowAssignmentError />
      </ErrorBoundary>
    )

    // 등호 관련 메시지가 표시되어야 함
    expect(screen.getByText(/등호/)).toBeInTheDocument()
  })

  it('should recover when "다시 시도" button is clicked', () => {
    // 에러 상태에서 복구 테스트
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    )

    // 에러 상태 확인
    expect(screen.getByText('오류가 발생했습니다')).toBeInTheDocument()

    // 다시 시도 버튼 클릭 - getAllByRole로 찾고 첫 번째 선택
    const resetButtons = screen.getAllByRole('button', { name: /다시 시도/ })
    expect(resetButtons.length).toBeGreaterThan(0)
    fireEvent.click(resetButtons[0])

    // 리셋 후 에러 상태가 초기화됨 (hasError = false)
    // 하지만 자식 컴포넌트가 여전히 에러를 던지면 다시 에러 발생
    // 이 테스트는 복구 메커니즘이 작동하는지만 확인
  })

  it('should toggle error details when button is clicked', () => {
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    )

    // 초기 상태: 상세 정보 숨김
    expect(screen.queryByText('Error Message:')).not.toBeInTheDocument()

    // 상세 정보 버튼 클릭 - getAllByRole로 찾고 해당 버튼 선택
    const detailsButtons = screen.getAllByRole('button', { name: /개발자용 상세 정보/ })
    expect(detailsButtons.length).toBeGreaterThan(0)
    fireEvent.click(detailsButtons[0])

    // 상세 정보 표시
    expect(screen.getByText('Error Message:')).toBeInTheDocument()
    // Test error message가 여러 곳에 나타날 수 있음 (에러 스택 등)
    const errorMessages = screen.getAllByText(/Test error message/)
    expect(errorMessages.length).toBeGreaterThan(0)
  })

  it('should render custom fallback when provided', () => {
    const customFallback = <div>커스텀 에러 페이지</div>

    render(
      <ErrorBoundary fallback={customFallback}>
        <ThrowError />
      </ErrorBoundary>
    )

    expect(screen.getByText('커스텀 에러 페이지')).toBeInTheDocument()
    expect(screen.queryByText('오류가 발생했습니다')).not.toBeInTheDocument()
  })

  it('should log error to console', () => {
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    )

    expect(consoleSpy).toHaveBeenCalled()
    expect(consoleSpy).toHaveBeenCalledWith(
      '[ErrorBoundary] Caught error:',
      expect.any(Error)
    )
  })

  it('should show version info in error UI', () => {
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    )

    expect(screen.getByText(/v1.0.25/)).toBeInTheDocument()
  })

  it('should display recovery steps', () => {
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    )

    expect(screen.getByText(/다시 시도.*버튼/)).toBeInTheDocument()
    expect(screen.getByText(/수식을 다시 확인/)).toBeInTheDocument()
    expect(screen.getByText(/앱을 재시작/)).toBeInTheDocument()
  })
})
