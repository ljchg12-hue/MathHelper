/**
 * GLM-4.7 API 서비스 (v1.0.42 재개발)
 * ZhiPu AI의 GLM-4.7 모델을 사용한 AI 서비스
 *
 * 수정사항 v1.0.42:
 * - Base URL 수정: https://api.z.ai/api/anthropic (공식 문서 기준)
 * - 엔드포인트 수정: /v1/messages
 * - 상세 에러 로깅 추가
 * - Rate Limit 간소화
 */

import { getItem, setItem } from '../utils/safeStorage'

// API 설정 인터페이스
export interface GLMConfig {
  apiKey: string
  model: string
  baseUrl: string
  timeout: number
  maxTokens: number
}

// Anthropic API 응답 인터페이스
interface AnthropicResponse {
  id: string
  type: string
  role: string
  model: string
  content: {
    type: string
    text: string
  }[]
  stop_reason: string
  usage: {
    input_tokens: number
    output_tokens: number
  }
}

// 에러 응답 인터페이스
interface APIErrorResponse {
  error?: {
    type?: string
    message?: string
  }
  msg?: string
  message?: string
  detail?: string
}

// AI 설정 저장 키
const AI_SETTINGS_KEY = 'math-helper-ai-settings'

// 기본 설정 (z.ai 공식 문서 기준)
const DEFAULT_CONFIG: GLMConfig = {
  apiKey: '',
  model: 'glm-4.7',
  baseUrl: 'https://api.z.ai/api/anthropic',  // 공식 문서: /v1 없음
  timeout: 60000,  // 60초 (넉넉하게)
  maxTokens: 2048,
}

// Anthropic API 버전
const ANTHROPIC_VERSION = '2023-06-01'

// Rate Limit 설정 (간소화)
const RATE_LIMIT = {
  maxRetries: 2,           // 재시도 2회
  retryDelay: 3000,        // 3초 대기
  minInterval: 1000,       // 최소 1초 간격
}

// 간단한 난독화 (Base64 + XOR)
const OBFUSCATION_KEY = 'MathHelper2026'

function obfuscate(text: string): string {
  if (!text) return ''
  const xored = text.split('').map((char, i) =>
    String.fromCharCode(char.charCodeAt(0) ^ OBFUSCATION_KEY.charCodeAt(i % OBFUSCATION_KEY.length))
  ).join('')
  return btoa(xored)
}

function deobfuscate(encoded: string): string {
  if (!encoded) return ''
  try {
    const xored = atob(encoded)
    return xored.split('').map((char, i) =>
      String.fromCharCode(char.charCodeAt(0) ^ OBFUSCATION_KEY.charCodeAt(i % OBFUSCATION_KEY.length))
    ).join('')
  } catch {
    return ''
  }
}

/**
 * GLM 서비스 클래스 (v1.0.42 재개발)
 */
class GLMService {
  private config: GLMConfig = { ...DEFAULT_CONFIG }
  private isInitialized = false
  private lastRequestTime = 0
  private lastError: string | null = null

  constructor() {
    console.log('[GLM v1.0.42] Service initializing...')
    this.loadConfig()
    console.log('[GLM v1.0.42] Initialized, hasApiKey:', this.hasApiKey())
  }

  /**
   * 설정 로드
   */
  private loadConfig(): void {
    const saved = getItem<{
      apiKey: string
      model?: string
      timeout?: number
      maxTokens?: number
    }>(AI_SETTINGS_KEY)

    if (saved?.apiKey) {
      this.config = {
        ...DEFAULT_CONFIG,
        apiKey: deobfuscate(saved.apiKey),
        model: saved.model || DEFAULT_CONFIG.model,
        timeout: saved.timeout || DEFAULT_CONFIG.timeout,
        maxTokens: saved.maxTokens || DEFAULT_CONFIG.maxTokens,
      }
      this.isInitialized = !!this.config.apiKey
    }
  }

  /**
   * API 키 설정 및 저장
   */
  setApiKey(apiKey: string): void {
    console.log('[GLM] Setting API key, length:', apiKey?.length || 0)
    this.config.apiKey = apiKey
    this.isInitialized = !!apiKey
    this.lastError = null
    this.saveConfig()
  }

  /**
   * 설정 강제 재로드
   */
  reloadConfig(): void {
    this.loadConfig()
  }

  /**
   * 설정 저장
   */
  private saveConfig(): void {
    setItem(AI_SETTINGS_KEY, {
      apiKey: obfuscate(this.config.apiKey),
      model: this.config.model,
      timeout: this.config.timeout,
      maxTokens: this.config.maxTokens,
    })
  }

  /**
   * API 키 존재 여부
   */
  hasApiKey(): boolean {
    return !!this.config.apiKey
  }

  /**
   * 서비스 준비 여부
   */
  isReady(): boolean {
    return this.isInitialized
  }

  /**
   * 마지막 에러 조회
   */
  getLastError(): string | null {
    return this.lastError
  }

  /**
   * 현재 설정 조회 (API 키 마스킹)
   */
  getConfig(): Omit<GLMConfig, 'apiKey'> & { hasApiKey: boolean } {
    return {
      model: this.config.model,
      baseUrl: this.config.baseUrl,
      timeout: this.config.timeout,
      maxTokens: this.config.maxTokens,
      hasApiKey: this.hasApiKey(),
    }
  }

  /**
   * API 상태 확인 (API 호출 없음 - 키 존재만 확인)
   */
  async checkStatus(): Promise<boolean> {
    return this.hasApiKey()
  }

  /**
   * 요청 간격 제어
   */
  private async throttle(): Promise<void> {
    const now = Date.now()
    const elapsed = now - this.lastRequestTime
    if (elapsed < RATE_LIMIT.minInterval) {
      await new Promise(resolve => setTimeout(resolve, RATE_LIMIT.minInterval - elapsed))
    }
    this.lastRequestTime = Date.now()
  }

  /**
   * API 요청 실행
   */
  private async makeRequest(
    messages: { role: string; content: string }[],
    systemPrompt: string,
    maxTokens: number
  ): Promise<string> {
    // 요청 URL 구성 (z.ai 공식: baseUrl + /v1/messages)
    const requestUrl = `${this.config.baseUrl}/v1/messages`

    console.log('[GLM] Request URL:', requestUrl)
    console.log('[GLM] Model:', this.config.model)
    console.log('[GLM] Messages count:', messages.length)

    const requestBody = {
      model: this.config.model,
      system: systemPrompt,
      messages: messages,
      max_tokens: maxTokens,
    }

    console.log('[GLM] Request body:', JSON.stringify(requestBody, null, 2))

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout)

    try {
      const response = await fetch(requestUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.config.apiKey,
          'anthropic-version': ANTHROPIC_VERSION,
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      console.log('[GLM] Response status:', response.status)
      console.log('[GLM] Response headers:', Object.fromEntries(response.headers.entries()))

      // 에러 응답 처리
      if (!response.ok) {
        const errorText = await response.text()
        console.error('[GLM] Error response body:', errorText)

        let errorData: APIErrorResponse = {}
        try {
          errorData = JSON.parse(errorText)
        } catch {
          errorData = { message: errorText }
        }

        const errorMessage =
          errorData.error?.message ||
          errorData.msg ||
          errorData.message ||
          errorData.detail ||
          `HTTP ${response.status}: ${response.statusText}`

        this.lastError = errorMessage
        throw new Error(errorMessage)
      }

      // 성공 응답 파싱
      const data: AnthropicResponse = await response.json()
      console.log('[GLM] Response data:', JSON.stringify(data, null, 2))

      if (!data.content || data.content.length === 0) {
        throw new Error('API 응답에 내용이 없습니다.')
      }

      this.lastError = null
      return data.content[0].text

    } catch (error) {
      clearTimeout(timeoutId)

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          this.lastError = '요청 시간 초과 (60초)'
          throw new Error(this.lastError)
        }
        this.lastError = error.message
        throw error
      }

      this.lastError = 'Unknown error'
      throw new Error(this.lastError)
    }
  }

  /**
   * 텍스트 생성 (재시도 포함)
   */
  async generate(
    prompt: string,
    options: {
      temperature?: number
      maxTokens?: number
      systemPrompt?: string
    } = {}
  ): Promise<string> {
    if (!this.hasApiKey()) {
      throw new Error('API 키가 설정되지 않았습니다.')
    }

    const {
      maxTokens = this.config.maxTokens,
      systemPrompt = '당신은 친절한 수학 선생님입니다. 항상 한국어로 응답하세요.',
    } = options

    const messages = [{ role: 'user', content: prompt }]

    // 재시도 로직
    let lastError: Error | null = null
    for (let attempt = 0; attempt <= RATE_LIMIT.maxRetries; attempt++) {
      try {
        await this.throttle()
        console.log(`[GLM] Attempt ${attempt + 1}/${RATE_LIMIT.maxRetries + 1}`)
        return await this.makeRequest(messages, systemPrompt, maxTokens)
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error')
        console.error(`[GLM] Attempt ${attempt + 1} failed:`, lastError.message)

        // 429 에러만 재시도
        if (lastError.message.includes('429') && attempt < RATE_LIMIT.maxRetries) {
          console.log(`[GLM] Waiting ${RATE_LIMIT.retryDelay}ms before retry...`)
          await new Promise(resolve => setTimeout(resolve, RATE_LIMIT.retryDelay))
          continue
        }

        // 다른 에러는 즉시 throw
        throw lastError
      }
    }

    throw lastError || new Error('API 요청 실패')
  }

  /**
   * 채팅 형식 생성
   */
  async chat(
    messages: { role: 'user' | 'assistant' | 'system'; content: string }[],
    options: {
      temperature?: number
      maxTokens?: number
    } = {}
  ): Promise<string> {
    if (!this.hasApiKey()) {
      throw new Error('API 키가 설정되지 않았습니다.')
    }

    const { maxTokens = this.config.maxTokens } = options

    // system 메시지 분리
    let systemPrompt = '당신은 친절한 수학 선생님입니다. 항상 한국어로 응답하세요.'
    const chatMessages = messages.filter(m => {
      if (m.role === 'system') {
        systemPrompt = m.content
        return false
      }
      return true
    })

    // 재시도 로직
    let lastError: Error | null = null
    for (let attempt = 0; attempt <= RATE_LIMIT.maxRetries; attempt++) {
      try {
        await this.throttle()
        return await this.makeRequest(chatMessages, systemPrompt, maxTokens)
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error')

        if (lastError.message.includes('429') && attempt < RATE_LIMIT.maxRetries) {
          await new Promise(resolve => setTimeout(resolve, RATE_LIMIT.retryDelay))
          continue
        }

        throw lastError
      }
    }

    throw lastError || new Error('API 요청 실패')
  }

  /**
   * 연결 테스트 (실제 API 호출)
   */
  async testConnection(): Promise<{ success: boolean; message: string; details?: string }> {
    if (!this.hasApiKey()) {
      return { success: false, message: 'API 키가 설정되지 않았습니다.' }
    }

    try {
      console.log('[GLM] Testing connection...')
      const response = await this.generate('안녕', { maxTokens: 10 })
      console.log('[GLM] Test response:', response)
      return {
        success: true,
        message: 'API 연결 성공!',
        details: `응답: ${response.substring(0, 50)}...`
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      console.error('[GLM] Connection test failed:', message)
      return {
        success: false,
        message: `연결 실패: ${message}`,
        details: this.lastError || undefined
      }
    }
  }

  /**
   * API 키 삭제
   */
  clearApiKey(): void {
    this.config.apiKey = ''
    this.isInitialized = false
    this.lastError = null
    this.saveConfig()
  }

  /**
   * 모델 변경
   */
  setModel(model: string): void {
    this.config.model = model
    this.saveConfig()
  }

  /**
   * 상태 캐시 초기화 (deprecated - no-op)
   */
  clearStatusCache(): void {
    // v1.0.42: no-op
  }
}

// 싱글톤 인스턴스
export const glmService = new GLMService()

export default glmService
