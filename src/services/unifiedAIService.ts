/**
 * 통합 AI 서비스 (v1.0.42 간소화)
 * GLM API 전용 - Ollama 제거
 */

import { glmService } from './glmService'

export type AIProvider = 'glm' | 'ollama' | 'auto'

export interface AIServiceStatus {
  glm: {
    available: boolean
    hasApiKey: boolean
    message: string
  }
  ollama: {
    available: boolean
    model: string
    message: string
  }
  currentProvider: AIProvider
  isOnline: boolean
}

export interface GenerateOptions {
  temperature?: number
  maxTokens?: number
  systemPrompt?: string
  provider?: AIProvider
}

/**
 * 통합 AI 서비스 클래스 (GLM 전용)
 */
class UnifiedAIService {
  /**
   * AI 서비스 상태 확인
   */
  async checkStatus(): Promise<AIServiceStatus> {
    const hasKey = glmService.hasApiKey()

    return {
      glm: {
        available: hasKey,
        hasApiKey: hasKey,
        message: hasKey ? 'API 키 설정됨' : 'API 키 미설정',
      },
      ollama: {
        available: false,
        model: 'disabled',
        message: 'Ollama 비활성화 (GLM 전용)',
      },
      currentProvider: 'glm',
      isOnline: hasKey,
    }
  }

  /**
   * 텍스트 생성
   */
  async generate(
    prompt: string,
    options: GenerateOptions = {}
  ): Promise<{ text: string; provider: AIProvider }> {
    if (!glmService.hasApiKey()) {
      throw new Error('GLM API 키가 설정되지 않았습니다. 설정에서 API 키를 입력해주세요.')
    }

    const text = await glmService.generate(prompt, {
      temperature: options.temperature,
      maxTokens: options.maxTokens,
      systemPrompt: options.systemPrompt,
    })

    return { text, provider: 'glm' }
  }

  /**
   * 채팅 형식 생성
   */
  async chat(
    messages: { role: 'user' | 'assistant' | 'system'; content: string }[],
    options: Omit<GenerateOptions, 'systemPrompt'> = {}
  ): Promise<{ text: string; provider: AIProvider }> {
    if (!glmService.hasApiKey()) {
      throw new Error('GLM API 키가 설정되지 않았습니다. 설정에서 API 키를 입력해주세요.')
    }

    const text = await glmService.chat(messages, options)
    return { text, provider: 'glm' }
  }

  /**
   * GLM API 키 설정
   */
  setGLMApiKey(apiKey: string): void {
    glmService.setApiKey(apiKey)
  }

  /**
   * GLM API 키 존재 여부
   */
  hasGLMApiKey(): boolean {
    return glmService.hasApiKey()
  }

  /**
   * GLM API 키 삭제
   */
  clearGLMApiKey(): void {
    glmService.clearApiKey()
  }

  /**
   * 선호 프로바이더 설정 (GLM 고정)
   */
  setPreferredProvider(_provider: AIProvider): void {
    // GLM 전용 모드
  }

  /**
   * 현재 선호 프로바이더 조회
   */
  getPreferredProvider(): AIProvider {
    return 'glm'
  }

  /**
   * Ollama 모델 목록 (비활성화)
   */
  async getOllamaModels(): Promise<string[]> {
    return []
  }

  /**
   * Ollama 모델 변경 (비활성화)
   */
  async setOllamaModel(_model: string): Promise<void> {
    // GLM 전용 모드
  }

  /**
   * 한국어 친화 모델 선택 (비활성화)
   */
  async selectKoreanFriendlyModel(): Promise<string> {
    return 'glm-4.7'
  }
}

// 싱글톤 인스턴스
export const unifiedAIService = new UnifiedAIService()

export default unifiedAIService
