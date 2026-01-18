/**
 * Ollama API 서비스
 * qwen2-math:7b 모델을 사용한 수학 문제 생성
 */

export interface OllamaResponse {
  model: string
  created_at: string
  response: string
  done: boolean
}

export interface OllamaConfig {
  baseUrl: string
  model: string
  timeout: number
}

// 한국어 지원 모델 우선순위 (설치된 모델 중 자동 선택)
// 검색 키워드 (대소문자 무시, 부분 매칭)
const KOREAN_MODEL_PATTERNS = [
  'exaone',      // LG AI 한국어 특화 (최우선) - exaone-3.5, exaone3.5, exaone4.0 등
  'qwen2.5',     // 다국어 지원
  'gemma2',      // Google 다국어
  'llama3',      // Meta 다국어
]

const DEFAULT_CONFIG: OllamaConfig = {
  baseUrl: 'http://localhost:11434',
  model: 'exaone3.5:7.8b',  // 한국어 지원 모델 (기본값)
  timeout: 60000, // 60초
}

class OllamaService {
  private config: OllamaConfig

  constructor(config: Partial<OllamaConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
  }

  /**
   * Ollama 서버 상태 확인
   */
  async checkStatus(): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.baseUrl}/api/tags`, {
        method: 'GET',
        signal: AbortSignal.timeout(30000), // 30초로 증가 (모델 로딩 대기)
      })
      return response.ok
    } catch (error) {
      console.warn('[OllamaService] 상태 확인 실패:', error instanceof Error ? error.message : error)
      return false
    }
  }

  /**
   * 설치된 모델 목록 가져오기
   */
  async getModels(): Promise<string[]> {
    try {
      const response = await fetch(`${this.config.baseUrl}/api/tags`, {
        signal: AbortSignal.timeout(30000),
      })
      if (!response.ok) {
        console.warn('[OllamaService] 모델 목록 가져오기 실패:', response.status, response.statusText)
        return []
      }
      const data = await response.json()
      const models = data.models?.map((m: { name: string }) => m.name) || []
      console.log('[OllamaService] 사용 가능한 모델:', models)
      return models
    } catch (error) {
      console.warn('[OllamaService] 모델 목록 에러:', error instanceof Error ? error.message : error)
      return []
    }
  }

  /**
   * 특정 모델이 설치되어 있는지 확인
   */
  async hasModel(modelName: string): Promise<boolean> {
    const models = await this.getModels()
    return models.some(m => m.includes(modelName))
  }

  /**
   * 텍스트 생성 (스트리밍 없이)
   */
  async generate(prompt: string, options: {
    model?: string
    temperature?: number
    maxTokens?: number
  } = {}): Promise<string> {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout)

    try {
      const response = await fetch(`${this.config.baseUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: options.model || this.config.model,
          prompt,
          stream: false,
          options: {
            temperature: options.temperature ?? 0.7,
            num_predict: options.maxTokens ?? 2048,
          },
        }),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status}`)
      }

      const data: OllamaResponse = await response.json()
      return data.response
    } catch (error) {
      clearTimeout(timeoutId)
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Ollama 요청 시간 초과')
      }
      throw error
    }
  }

  /**
   * 모델 변경
   */
  setModel(model: string) {
    this.config.model = model
  }

  /**
   * 베이스 URL 변경 (원격 서버 사용 시)
   */
  setBaseUrl(url: string) {
    this.config.baseUrl = url
  }

  /**
   * 한국어 지원 모델 자동 선택
   * 설치된 모델 중 한국어 지원 모델을 우선순위에 따라 선택
   */
  async selectKoreanFriendlyModel(): Promise<string | null> {
    const availableModels = await this.getModels()
    console.log('[OllamaService] 사용 가능한 모델:', availableModels)

    // 우선순위대로 한국어 지원 모델 검색 (대소문자 무시)
    for (const pattern of KOREAN_MODEL_PATTERNS) {
      const found = availableModels.find(m => m.toLowerCase().includes(pattern.toLowerCase()))
      if (found) {
        console.log('[OllamaService] 한국어 지원 모델 선택:', found)
        this.setModel(found)
        return found
      }
    }

    // 한국어 모델 없으면 첫 번째 사용 가능한 모델 사용
    if (availableModels.length > 0) {
      console.warn('[OllamaService] 한국어 모델 없음, 첫 번째 모델 사용:', availableModels[0])
      this.setModel(availableModels[0])
      return availableModels[0]
    }

    console.warn('[OllamaService] 사용 가능한 모델 없음')
    return null
  }

  /**
   * 현재 설정된 모델 가져오기
   */
  getModel(): string {
    return this.config.model
  }
}

// 싱글톤 인스턴스
export const ollamaService = new OllamaService()

export default OllamaService
