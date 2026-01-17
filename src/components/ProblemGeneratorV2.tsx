/**
 * 기출문제 생성기 v2.1.0
 * - 학년별 문제 분류
 * - 다양한 문장 표현 (템플릿 시스템)
 * - 실생활 문장제 문제
 * - 문제 은행 + 동적 생성 하이브리드
 * - AI 문제 생성 (Ollama + qwen2.5-math)
 */

import { useState, useMemo, useCallback, useEffect } from 'react'
import Card from './Card'
import {
  ProblemCategory,
  Difficulty,
  GradeLevel,
  GradeGroup,
  GeneratedProblem,
  GRADE_INFO,
  CATEGORY_INFO,
  getCategoriesForGrade,
  getGradesByGroup,
} from '../types/problem'
import {
  PROBLEM_BANK,
  filterProblems,
  generateVariablesForProblem,
  applyVariables,
  BankProblem,
} from '../data/problemBank'
import {
  getGeneratorsByFilter,
  randomChoice,
  randomInt,
  applyQuestionVariation,
} from '../data/problemTemplates'
import {
  generateAIProblem,
  checkOllamaStatus,
} from '../services/aiProblemGenerator'

type ProblemSource = 'all' | 'bank' | 'dynamic' | 'ai'

interface OllamaStatus {
  connected: boolean
  hasModel: boolean
  checking: boolean
}

export default function ProblemGeneratorV2() {
  // 상태 관리
  const [gradeGroup, setGradeGroup] = useState<GradeGroup>('elementary')
  const [grade, setGrade] = useState<GradeLevel>('elementary_4')
  const [category, setCategory] = useState<ProblemCategory | 'all'>('all')
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [source, setSource] = useState<ProblemSource>('all')
  const [problem, setProblem] = useState<GeneratedProblem | null>(null)
  const [showSolution, setShowSolution] = useState(false)
  const [showHints, setShowHints] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // AI 관련 상태
  const [ollamaStatus, setOllamaStatus] = useState<OllamaStatus>({
    connected: false,
    hasModel: false,
    checking: true,
  })
  const [isGenerating, setIsGenerating] = useState(false)

  // Ollama 상태 확인 (컴포넌트 마운트 시)
  useEffect(() => {
    const checkOllama = async () => {
      setOllamaStatus(prev => ({ ...prev, checking: true }))
      try {
        const status = await checkOllamaStatus()
        setOllamaStatus({
          connected: status.connected,
          hasModel: status.hasModel,
          checking: false,
        })
      } catch {
        setOllamaStatus({
          connected: false,
          hasModel: false,
          checking: false,
        })
      }
    }
    checkOllama()
    // 30초마다 상태 재확인
    const interval = setInterval(checkOllama, 30000)
    return () => clearInterval(interval)
  }, [])

  // 학년 그룹별 학년 목록
  const gradeOptions = useMemo(() => getGradesByGroup(gradeGroup), [gradeGroup])

  // 선택된 학년에서 사용 가능한 카테고리
  const availableCategories = useMemo(() => getCategoriesForGrade(grade), [grade])

  // 학년 그룹 변경 시 학년 초기화
  const handleGradeGroupChange = (newGroup: GradeGroup) => {
    setGradeGroup(newGroup)
    const newGrades = getGradesByGroup(newGroup)
    if (newGrades.length > 0) {
      setGrade(newGrades[0])
    }
    setCategory('all')
  }

  // 학년 변경 시 카테고리 초기화
  const handleGradeChange = (newGrade: GradeLevel) => {
    setGrade(newGrade)
    const available = getCategoriesForGrade(newGrade)
    if (category !== 'all' && !available.includes(category as ProblemCategory)) {
      setCategory('all')
    }
  }

  // 문제 은행에서 문제 생성
  const generateFromBank = useCallback((): GeneratedProblem | null => {
    const filtered = filterProblems(
      category === 'all' ? undefined : category,
      grade,
      difficulty
    )

    if (filtered.length === 0) return null

    const bankProblem = randomChoice(filtered)
    const vars = generateVariablesForProblem(bankProblem)

    // 계산된 변수 추가
    const computedVars = computeVariables(bankProblem, vars)
    const allVars = { ...vars, ...computedVars }

    return {
      id: `gen_${Date.now()}`,
      category: bankProblem.category,
      type: bankProblem.type,
      grade: grade,
      difficulty: bankProblem.difficulty,
      question: applyVariables(bankProblem.question, allVars),
      solution: applyVariables(bankProblem.solution, allVars),
      steps: bankProblem.steps.map(step => applyVariables(step, allVars)),
      hints: bankProblem.hints,
      source: 'bank',
      bankId: bankProblem.id,
    }
  }, [category, grade, difficulty])

  // 동적 생성기에서 문제 생성
  const generateDynamic = useCallback((): GeneratedProblem | null => {
    const generators = getGeneratorsByFilter(
      category === 'all' ? undefined : category,
      grade,
      difficulty
    )

    if (generators.length === 0) return null

    const generator = randomChoice(generators)
    const generated = generator.generate()

    return {
      id: `dyn_${Date.now()}`,
      category: generator.category,
      type: 'word_problem',
      grade: grade,
      difficulty: generator.difficulty,
      question: generated.question,
      solution: generated.solution,
      steps: generated.steps,
      source: 'template',
    }
  }, [category, grade, difficulty])

  // 기존 수식 기반 문제 생성 (레거시 지원)
  const generateLegacy = useCallback((): GeneratedProblem | null => {
    const selectedCategory = category === 'all'
      ? randomChoice(availableCategories)
      : category

    const problem = generateLegacyProblem(selectedCategory, difficulty)
    if (!problem) return null

    return {
      id: `leg_${Date.now()}`,
      category: selectedCategory,
      type: 'calculation',
      grade: grade,
      difficulty: difficulty,
      question: problem.question,
      solution: problem.solution,
      steps: problem.steps,
      source: 'hybrid',
    }
  }, [category, difficulty, availableCategories, grade])

  // AI 문제 생성
  const generateFromAI = useCallback(async (): Promise<GeneratedProblem | null> => {
    if (!ollamaStatus.connected || !ollamaStatus.hasModel) {
      return null
    }

    const selectedCategory = category === 'all'
      ? randomChoice(availableCategories)
      : category

    try {
      const aiProblem = await generateAIProblem(grade, selectedCategory, difficulty)
      return aiProblem
    } catch (error) {
      console.error('AI 문제 생성 오류:', error)
      return null
    }
  }, [ollamaStatus, category, grade, difficulty, availableCategories])

  // 문제 생성
  const handleGenerate = useCallback(async () => {
    setShowSolution(false)
    setShowHints(false)
    setErrorMsg(null)

    let newProblem: GeneratedProblem | null = null

    // AI 생성
    if (source === 'ai') {
      if (!ollamaStatus.connected) {
        setErrorMsg('Ollama 서버에 연결되지 않았습니다. Ollama가 실행 중인지 확인하세요.')
        return
      }
      if (!ollamaStatus.hasModel) {
        setErrorMsg('qwen2.5-math 모델이 설치되지 않았습니다. "ollama pull qwen2.5-math:7b" 명령어로 설치하세요.')
        return
      }

      setIsGenerating(true)
      try {
        newProblem = await generateFromAI()
        if (!newProblem) {
          setErrorMsg('AI 문제 생성에 실패했습니다. 다시 시도해 주세요.')
          return
        }
      } finally {
        setIsGenerating(false)
      }
    } else if (source === 'bank') {
      newProblem = generateFromBank()
      if (!newProblem) {
        setErrorMsg('선택한 조건에 맞는 문장제 문제가 없습니다. 난이도나 학년을 변경해 보세요.')
        return
      }
    } else if (source === 'dynamic') {
      newProblem = generateDynamic()
      if (!newProblem) {
        setErrorMsg('선택한 조건에 맞는 응용 문제가 없습니다. 다른 카테고리를 선택해 보세요.')
        return
      }
    } else {
      // 'all' - 우선순위대로 시도
      newProblem = generateFromBank()
      if (!newProblem) {
        newProblem = generateDynamic()
      }
      if (!newProblem) {
        newProblem = generateLegacy()
      }
    }

    if (newProblem) {
      setProblem(newProblem)
    } else {
      setErrorMsg('문제를 생성할 수 없습니다. 다른 조건을 선택해 보세요.')
    }
  }, [source, ollamaStatus, generateFromAI, generateFromBank, generateDynamic, generateLegacy])

  // 난이도 색상
  const getDifficultyColor = (diff: Difficulty) => {
    switch (diff) {
      case 'easy': return 'bg-green-500'
      case 'medium': return 'bg-yellow-500'
      case 'hard': return 'bg-red-500'
    }
  }

  const getDifficultyBadge = (diff: Difficulty) => {
    switch (diff) {
      case 'easy': return 'bg-green-100 text-green-700'
      case 'medium': return 'bg-yellow-100 text-yellow-700'
      case 'hard': return 'bg-red-100 text-red-700'
    }
  }

  return (
    <Card>
      <div className="space-y-6">
        {/* 헤더 */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            📚 기출문제 생성기 v2.0
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            학년과 유형을 선택하고 다양한 문제를 생성하세요
          </p>
        </div>

        {/* 학년 그룹 선택 */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
            🏫 학교급
          </h3>
          <div className="flex gap-2">
            {(['elementary', 'middle', 'high'] as GradeGroup[]).map(group => (
              <button
                key={group}
                onClick={() => handleGradeGroupChange(group)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  gradeGroup === group
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {group === 'elementary' ? '초등학교' : group === 'middle' ? '중학교' : '고등학교'}
              </button>
            ))}
          </div>
        </div>

        {/* 학년 선택 */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
            📖 학년
          </h3>
          <div className="flex flex-wrap gap-2">
            {gradeOptions.map(g => (
              <button
                key={g}
                onClick={() => handleGradeChange(g)}
                className={`px-3 py-2 rounded-lg font-medium transition-all ${
                  grade === g
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {GRADE_INFO[g].shortName}
              </button>
            ))}
          </div>
        </div>

        {/* 카테고리 선택 */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
            📂 문제 유형
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <button
              onClick={() => setCategory('all')}
              className={`px-4 py-3 rounded-lg font-medium transition-all ${
                category === 'all'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              🎲 전체 랜덤
            </button>
            {availableCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-3 rounded-lg font-medium transition-all text-left ${
                  category === cat
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {CATEGORY_INFO[cat].icon} {CATEGORY_INFO[cat].name}
              </button>
            ))}
          </div>
        </div>

        {/* 난이도 선택 */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
            ⭐ 난이도
          </h3>
          <div className="flex gap-2">
            {(['easy', 'medium', 'hard'] as Difficulty[]).map(diff => (
              <button
                key={diff}
                onClick={() => setDifficulty(diff)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  difficulty === diff
                    ? `${getDifficultyColor(diff)} text-white shadow-md`
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {diff === 'easy' ? '쉬움' : diff === 'medium' ? '보통' : '어려움'}
              </button>
            ))}
          </div>
        </div>

        {/* 문제 출처 선택 */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
            🔄 문제 유형
          </h3>
          <div className="flex gap-2 flex-wrap">
            {[
              { id: 'all' as ProblemSource, name: '전체', desc: '모든 유형 혼합', icon: '🎯' },
              { id: 'bank' as ProblemSource, name: '문장제', desc: '실생활 문제', icon: '📖' },
              { id: 'dynamic' as ProblemSource, name: '응용', desc: '다양한 상황', icon: '✨' },
              { id: 'ai' as ProblemSource, name: 'AI 생성', desc: 'Ollama AI가 생성', icon: '🤖' },
            ].map(s => (
              <button
                key={s.id}
                onClick={() => setSource(s.id)}
                disabled={s.id === 'ai' && !ollamaStatus.connected}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  source === s.id
                    ? s.id === 'ai'
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-md'
                      : 'bg-teal-600 text-white shadow-md'
                    : s.id === 'ai' && !ollamaStatus.connected
                    ? 'bg-gray-200 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
                title={s.desc}
              >
                {s.icon} {s.name}
              </button>
            ))}
          </div>

          {/* Ollama 상태 표시 */}
          <div className="mt-2 flex items-center gap-2 text-sm">
            <span className={`w-2 h-2 rounded-full ${
              ollamaStatus.checking
                ? 'bg-yellow-400 animate-pulse'
                : ollamaStatus.connected && ollamaStatus.hasModel
                ? 'bg-green-500'
                : ollamaStatus.connected
                ? 'bg-yellow-500'
                : 'bg-red-500'
            }`} />
            <span className="text-gray-500 dark:text-gray-400">
              {ollamaStatus.checking
                ? 'Ollama 확인 중...'
                : ollamaStatus.connected && ollamaStatus.hasModel
                ? 'AI 준비됨 (qwen2.5-math)'
                : ollamaStatus.connected
                ? 'Ollama 연결됨 (모델 필요)'
                : 'Ollama 미연결'}
            </span>
            {!ollamaStatus.connected && !ollamaStatus.checking && (
              <button
                onClick={() => {
                  setOllamaStatus(prev => ({ ...prev, checking: true }))
                  checkOllamaStatus().then(status => {
                    setOllamaStatus({
                      connected: status.connected,
                      hasModel: status.hasModel,
                      checking: false,
                    })
                  })
                }}
                className="text-blue-500 hover:text-blue-600 text-xs underline"
              >
                다시 확인
              </button>
            )}
          </div>
        </div>

        {/* 문제 생성 버튼 */}
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className={`w-full py-4 font-bold rounded-xl shadow-lg transition-all transform ${
            isGenerating
              ? 'bg-gray-400 cursor-not-allowed'
              : source === 'ai'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white hover:scale-[1.02] active:scale-[0.98]'
              : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white hover:scale-[1.02] active:scale-[0.98]'
          }`}
        >
          {isGenerating ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              AI가 문제 생성 중...
            </span>
          ) : source === 'ai' ? (
            '🤖 AI 문제 생성하기'
          ) : (
            '🎲 문제 생성하기'
          )}
        </button>

        {/* 에러 메시지 */}
        {errorMsg && (
          <div className="p-4 bg-amber-50 dark:bg-amber-900/30 border-2 border-amber-200 dark:border-amber-700 rounded-xl animate-fadeIn">
            <p className="text-amber-700 dark:text-amber-300 font-medium">
              ⚠️ {errorMsg}
            </p>
          </div>
        )}

        {/* 생성된 문제 표시 */}
        {problem && (
          <div className="space-y-4 animate-fadeIn">
            {/* 문제 카드 */}
            <div className="p-6 bg-white dark:bg-gray-800 border-2 border-purple-200 dark:border-purple-700 rounded-xl shadow-sm">
              {/* 문제 정보 배지 */}
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                <span className="text-sm px-2 py-1 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200">
                  {GRADE_INFO[problem.grade].shortName}
                </span>
                <span className="text-sm px-2 py-1 rounded bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-200">
                  {CATEGORY_INFO[problem.category].icon} {CATEGORY_INFO[problem.category].name}
                </span>
                <span className={`text-sm px-2 py-1 rounded ${getDifficultyBadge(problem.difficulty)}`}>
                  {problem.difficulty === 'easy' ? '쉬움' : problem.difficulty === 'medium' ? '보통' : '어려움'}
                </span>
                <span className={`text-xs px-2 py-1 rounded ${
                  problem.source === 'ai'
                    ? 'bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 text-purple-600 dark:text-purple-400'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                }`}>
                  {problem.source === 'bank' ? '📖 문제은행' : problem.source === 'template' ? '✨ 동적생성' : problem.source === 'ai' ? '🤖 AI 생성' : '🔢 수식형'}
                </span>
              </div>

              {/* 문제 내용 */}
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-purple-600 dark:text-purple-400 mb-2">
                  📝 문제
                </h4>
                <p className="text-lg font-medium text-gray-900 dark:text-white whitespace-pre-wrap leading-relaxed">
                  {problem.question}
                </p>
              </div>

              {/* 힌트 버튼 */}
              {problem.hints && problem.hints.length > 0 && (
                <button
                  onClick={() => setShowHints(!showHints)}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline mb-3"
                >
                  💡 {showHints ? '힌트 숨기기' : '힌트 보기'}
                </button>
              )}

              {/* 힌트 표시 */}
              {showHints && problem.hints && (
                <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg mb-4">
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    💡 힌트: {problem.hints.join(' / ')}
                  </p>
                </div>
              )}
            </div>

            {/* 풀이 보기 버튼 */}
            <button
              onClick={() => setShowSolution(!showSolution)}
              className="w-full py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-medium rounded-lg transition-all"
            >
              {showSolution ? '🙈 풀이 숨기기' : '👁️ 풀이 보기'}
            </button>

            {/* 풀이 과정 */}
            {showSolution && (
              <div className="space-y-4 animate-fadeIn">
                {/* 정답 */}
                <div className="p-4 bg-green-50 dark:bg-green-900/30 border-2 border-green-200 dark:border-green-700 rounded-xl">
                  <h4 className="text-sm font-semibold text-green-700 dark:text-green-400 mb-2">
                    ✅ 정답
                  </h4>
                  <p className="text-xl font-bold text-green-800 dark:text-green-200 font-mono">
                    {problem.solution}
                  </p>
                </div>

                {/* 풀이 단계 */}
                <div className="p-4 bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl">
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                    📝 풀이 과정
                  </h4>
                  <ol className="space-y-3">
                    {problem.steps.map((step, idx) => (
                      <li key={idx} className="flex gap-3 items-start">
                        <span className="flex-shrink-0 w-7 h-7 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded-full flex items-center justify-center text-sm font-bold">
                          {idx + 1}
                        </span>
                        <span className="font-mono text-sm text-gray-700 dark:text-gray-300 flex-1 pt-1">
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  )
}

// 변수 계산 헬퍼 함수
function computeVariables(problem: BankProblem, vars: Record<string, number>): Record<string, number | string> {
  const computed: Record<string, number | string> = {}

  // 문제 ID에 따른 계산 로직
  switch (problem.id) {
    // ================================================================
    // 초등학교 1-2학년: 기초 덧셈/뺄셈
    // ================================================================
    case 'e1_add_001':
    case 'e1_add_002':
    case 'e1_add_003':
      computed['answer'] = vars['a'] + vars['b']
      break

    case 'e1_sub_001':
    case 'e1_sub_002':
      computed['answer'] = vars['a'] - vars['b']
      break

    case 'e1_sub_003': {
      // 오전/오후 판매
      const sold = vars['b'] + vars['c']
      computed['sold'] = sold
      computed['answer'] = vars['a'] - sold
      break
    }

    case 'e1_mixed_001': {
      // 오리 문제: 날아가고 새로 옴
      const afterLeave = vars['a'] - vars['b']
      computed['after_leave'] = afterLeave
      computed['answer'] = afterLeave + vars['c']
      break
    }

    // ================================================================
    // 초등학교 2-3학년: 곱셈/나눗셈
    // ================================================================
    case 'e2_mul_001':
    case 'e2_mul_002':
    case 'e2_mul_003':
      computed['answer'] = vars['a'] * vars['b']
      break

    case 'e2_div_001':
    case 'e2_div_002': {
      // 나눠 떨어지도록 조정
      const div = vars['b']
      const quo = Math.floor(vars['a'] / div)
      computed['a'] = div * quo
      computed['answer'] = quo
      break
    }

    case 'e2_div_003': {
      // 봉지 개수 (올림)
      const bags = Math.ceil(vars['a'] / vars['b'])
      // 나눠 떨어지도록 조정
      computed['a'] = bags * vars['b']
      computed['answer'] = bags
      break
    }

    // ================================================================
    // 초등학교 3-4학년: 복합 사칙연산
    // ================================================================
    case 'e3_mixed_001': {
      const ab = vars['a'] * vars['b']
      const cd = vars['c'] * vars['d']
      computed['ab'] = ab
      computed['cd'] = cd
      computed['answer'] = ab + cd
      break
    }

    case 'e3_mixed_002': {
      // 쇼핑 문제
      computed['answer'] = vars['b'] + vars['d']
      break
    }

    case 'e3_hard_001': {
      // 색종이 복합 문제: 곱셈 → 덧셈 → 나눗셈
      const total1 = vars['a'] * vars['b']
      const remainder = (total1 + vars['c']) % vars['d']
      const adjustedC = vars['c'] + (vars['d'] - remainder) % vars['d']
      const total2 = total1 + adjustedC
      computed['c'] = adjustedC
      computed['total1'] = total1
      computed['total2'] = total2
      computed['answer'] = total2 / vars['d']
      break
    }

    case 'e3_hard_002': {
      // 놀이공원 입장료: 곱셈 → 덧셈
      const childTotal = vars['a'] * vars['c']
      const adultTotal = vars['b'] * vars['d']
      computed['child_total'] = childTotal
      computed['adult_total'] = adultTotal
      computed['answer'] = childTotal + adultTotal
      break
    }

    case 'e3_hard_003': {
      // 과일 단가 비교: 나눗셈 → 뺄셈
      const applePrice = Math.ceil(vars['b'] / vars['a'])
      const pearPrice = Math.ceil(vars['d'] / vars['c'])
      computed['b'] = applePrice * vars['a']
      computed['d'] = pearPrice * vars['c']
      computed['apple_price'] = applePrice
      computed['pear_price'] = pearPrice
      computed['answer'] = Math.abs(pearPrice - applePrice)
      break
    }

    // ================================================================
    // 초등학교 4-5학년: 분수
    // ================================================================
    case 'e4_frac_001':
      computed['answer'] = vars['a'] + vars['b']
      break

    case 'e4_frac_002':
      computed['answer'] = vars['a'] - 3
      break

    case 'e4_frac_003':
      computed['answer'] = vars['a'] + vars['c']
      break

    case 'e5_frac_001': {
      // 용돈 분수 문제
      const savings = Math.floor(vars['c'] / vars['a'])
      const remaining = vars['c'] - savings
      computed['savings'] = savings
      computed['remaining'] = remaining
      computed['answer'] = Math.floor(remaining / vars['b'])
      break
    }

    case 'e5_frac_002': {
      // 리본 2/5 사용
      const used = (vars['a'] * 2) / 5
      computed['used'] = used
      computed['answer'] = vars['a'] - used
      break
    }

    // ================================================================
    // 초등학교 5-6학년: 소수
    // ================================================================
    case 'e5_dec_001':
      computed['answer'] = Math.round((vars['a'] + vars['b']) * 10) / 10
      break

    case 'e5_dec_002':
      computed['answer'] = Math.round(vars['a'] * vars['b'])
      break

    case 'e6_dec_001':
      computed['answer'] = Math.round((vars['a'] / vars['b']) * 100) / 100
      break

    // ================================================================
    // 초등학교 5-6학년: 비와 비율
    // ================================================================
    case 'e5_ratio_001': {
      const discount = Math.round(vars['a'] * vars['b'] / 100)
      computed['discount'] = discount
      computed['answer'] = vars['a'] - discount
      break
    }

    case 'e5_ratio_002':
    case 'e6_ratio_001': {
      const percent = Math.round((vars['b'] / vars['a']) * 1000) / 10
      computed['answer'] = percent
      break
    }

    case 'e6_ratio_002': {
      // 비율 문제: 3:2
      computed['answer'] = Math.round((vars['a'] * 2) / 3)
      break
    }

    // ================================================================
    // 초등학교 4-6학년: 기하학
    // ================================================================
    case 'e4_geo_001':
      computed['answer'] = vars['a'] * vars['b']
      break

    case 'e4_geo_002':
      computed['answer'] = vars['a'] * 4
      break

    case 'e5_geo_001': {
      const roomArea = vars['a'] * vars['a']
      const carpetArea = vars['b'] * vars['b']
      computed['room_area'] = roomArea
      computed['carpet_area'] = carpetArea
      computed['answer'] = roomArea - carpetArea
      break
    }

    case 'e5_geo_002':
      computed['answer'] = (vars['a'] * vars['b']) / 2
      break

    case 'e6_geo_001': {
      const aSquared = vars['a'] * vars['a']
      computed['a_squared'] = aSquared
      computed['answer'] = Math.round(3.14 * aSquared * 100) / 100
      break
    }

    case 'e6_geo_002':
      computed['answer'] = vars['a'] * vars['b'] * vars['c']
      break

    // ================================================================
    // 초등학교 5-6학년: 통계
    // ================================================================
    case 'e5_stat_001': {
      const sum = vars['a'] + vars['b'] + vars['c'] + vars['d']
      computed['sum'] = sum
      computed['answer'] = Math.round((sum / 4) * 10) / 10
      break
    }

    case 'e6_stat_001': {
      const sum = vars['a'] + vars['b'] + vars['c'] + vars['d'] + vars['e']
      computed['sum'] = sum
      computed['answer'] = Math.round((sum / 5) * 10) / 10
      break
    }

    // ================================================================
    // 중학교 1학년: 일차방정식
    // ================================================================
    case 'm1_lin_001':
      computed['answer'] = vars['b'] - vars['a']
      break

    case 'm1_lin_002': {
      // (x + a) * b = c
      // c는 계산으로 생성
      const x = randomInt(1, 10)
      const c = vars['b'] * (x + vars['a'])
      computed['c'] = c
      computed['divided'] = x + vars['a']
      computed['answer'] = x
      break
    }

    case 'm1_lin_003': {
      // 나이 문제: a + x = c(b + x)
      // (a - c*b) / (c - 1) = x
      const divisor = vars['c'] - 1
      if (divisor !== 0) {
        const x = Math.round((vars['a'] - vars['c'] * vars['b']) / divisor)
        if (x > 0) {
          computed['answer'] = x
        } else {
          computed['answer'] = Math.abs(x)
        }
      }
      break
    }

    case 'm1_lin_004': {
      // 연필/지우개 가격 문제 (단순화)
      const eraserPrice = 200
      const pencilPrice = eraserPrice + vars['d']
      const c = vars['a'] * pencilPrice + vars['b'] * eraserPrice
      computed['c'] = c
      computed['answer'] = pencilPrice
      break
    }

    case 'm1_lin_005': {
      // 걷기/뛰기 문제 (단순화)
      const runDist = 1 // km
      computed['answer'] = runDist
      break
    }

    // ================================================================
    // 중학교 1학년: 기하 (입체도형)
    // ================================================================
    case 'm1_geo_001': {
      const aSq = vars['a'] * vars['a']
      computed['a_sq'] = aSq
      computed['answer'] = Math.round(3.14 * aSq * vars['b'] * 100) / 100
      break
    }

    case 'm1_geo_002': {
      const aCubed = vars['a'] * vars['a'] * vars['a']
      computed['a_cubed'] = aCubed
      computed['answer'] = Math.round((4 / 3) * 3.14 * aCubed * 100) / 100
      break
    }

    case 'm1_geo_003': {
      const aSq = vars['a'] * vars['a']
      computed['a_sq'] = aSq
      computed['answer'] = 6 * aSq
      break
    }

    // ================================================================
    // 중학교 2학년: 연립방정식
    // ================================================================
    case 'm2_sim_001': {
      // 단순화된 연립방정식
      const applePrice = 500
      const pearPrice = 800
      const c = vars['a'] * applePrice + vars['b'] * pearPrice
      const f = vars['d'] * applePrice + vars['e'] * pearPrice
      computed['c'] = c
      computed['f'] = f
      computed['apple'] = applePrice
      computed['pear'] = pearPrice
      break
    }

    case 'm2_sim_002': {
      // 닭과 토끼
      // x + y = a, 2x + 4y = b
      // 2y = b - 2a, y = (b - 2a)/2
      const rabbit = (vars['b'] - 2 * vars['a']) / 2
      const chicken = vars['a'] - rabbit
      if (Number.isInteger(rabbit) && rabbit >= 0 && chicken >= 0) {
        computed['chicken'] = chicken
        computed['rabbit'] = rabbit
      } else {
        // 조정
        const newRabbit = Math.floor(vars['a'] / 3)
        const newChicken = vars['a'] - newRabbit
        computed['b'] = 2 * newChicken + 4 * newRabbit
        computed['chicken'] = newChicken
        computed['rabbit'] = newRabbit
      }
      break
    }

    case 'm2_sim_003': {
      // 두 수의 합, 큰수 = b*작은수 - c
      // x + y = a, x = by - c
      // by - c + y = a => y(b+1) = a + c => y = (a+c)/(b+1)
      const small = (vars['a'] + vars['c']) / (vars['b'] + 1)
      const big = vars['a'] - small
      computed['big'] = Math.round(big)
      computed['small'] = Math.round(small)
      break
    }

    // ================================================================
    // 중학교 2-3학년: 부등식
    // ================================================================
    case 'm2_ineq_001': {
      const quotient = Math.floor(vars['b'] / vars['a'])
      computed['quotient'] = quotient
      computed['answer'] = quotient
      break
    }

    case 'm2_ineq_002': {
      // x + a > b, x + a < c
      // b - a < x < c - a
      const lower = vars['b'] - vars['a']
      const upper = vars['c'] - vars['a']
      computed['lower'] = lower
      computed['upper'] = upper
      computed['answer'] = upper - lower - 1
      break
    }

    // ================================================================
    // 중학교 2-3학년: 확률
    // ================================================================
    case 'm2_prob_001': {
      const total = vars['a'] + vars['b'] + vars['c']
      computed['total'] = total
      computed['answer'] = `${vars['a']}/${total}`
      break
    }

    case 'm2_prob_002': {
      // 주사위 두 번, 합이 a인 경우
      const diceCases: Record<number, number> = {
        2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1
      }
      const favorable = diceCases[vars['a']] || 0
      computed['cases'] = `(${favorable}가지 조합)`
      computed['favorable'] = favorable
      computed['answer'] = `${favorable}/36`
      break
    }

    case 'm3_prob_001': {
      // 동전 3개, 앞면 a개 이상
      // a=1: 7/8, a=2: 4/8=1/2
      if (vars['a'] === 1) {
        computed['favorable'] = 7
        computed['answer'] = '7/8'
      } else {
        computed['favorable'] = 4
        computed['answer'] = '1/2'
      }
      break
    }

    // ================================================================
    // 중학교 3학년: 이차방정식
    // ================================================================
    case 'm3_quad_001': {
      // n(n+1) = a
      // 적절한 연속수 찾기
      const n = Math.floor(Math.sqrt(vars['a']))
      const product = n * (n + 1)
      computed['a'] = product
      computed['answer1'] = n
      computed['answer2'] = n + 1
      break
    }

    case 'm3_quad_002': {
      // x(x+a) = b
      // 적절한 세로 찾기
      const discriminant = vars['a'] * vars['a'] + 4 * vars['b']
      if (discriminant >= 0) {
        const x = (-vars['a'] + Math.sqrt(discriminant)) / 2
        if (x > 0) {
          computed['answer'] = Math.round(x)
        } else {
          computed['answer'] = 5 // 기본값
        }
      } else {
        computed['answer'] = 5
      }
      break
    }

    case 'm3_quad_003': {
      // at - 5t² = 0 => t(a - 5t) = 0 => t = a/5
      computed['answer'] = vars['a'] / 5
      break
    }

    // ================================================================
    // 고등학교 1학년: 수열
    // ================================================================
    case 'h1_seq_001': {
      const term = (vars['c'] - 1) * vars['b']
      computed['term'] = term
      computed['answer'] = vars['a'] + term
      break
    }

    case 'h1_seq_002': {
      const power = Math.pow(vars['b'], vars['c'] - 1)
      computed['power'] = power
      computed['answer'] = vars['a'] * power
      break
    }

    case 'h1_seq_003': {
      // Sn = n(2a + (n-1)d)/2
      const first = 2 * vars['a']
      const last = first + (vars['c'] - 1) * vars['b']
      computed['first'] = first
      computed['last'] = last
      computed['answer'] = (vars['c'] * (first + (vars['c'] - 1) * vars['b'])) / 2
      break
    }

    // ================================================================
    // 고등학교 1-2학년: 함수
    // ================================================================
    case 'h1_func_001': {
      const product = vars['a'] * vars['c']
      computed['product'] = product
      computed['answer'] = product + vars['b']
      break
    }

    case 'h1_func_002': {
      // x² - ax + b = 0
      // 근의 공식 또는 인수분해
      const discriminant = vars['a'] * vars['a'] - 4 * vars['b']
      if (discriminant >= 0) {
        const sqrt = Math.sqrt(discriminant)
        computed['answer1'] = (vars['a'] + sqrt) / 2
        computed['answer2'] = (vars['a'] - sqrt) / 2
      } else {
        computed['answer1'] = '허근'
        computed['answer2'] = '허근'
      }
      break
    }

    // ================================================================
    // 고등학교 2학년: 삼각함수
    // ================================================================
    case 'h2_trig_001': {
      // tan 값 맵핑
      const tanValues: Record<number, number> = {
        30: 0.577, 45: 1.0, 60: 1.732
      }
      const tanval = tanValues[vars['b']] || 1.0
      computed['tanval'] = tanval
      computed['answer'] = Math.round(vars['a'] * tanval * 10) / 10
      break
    }

    case 'h2_trig_002': {
      // sin²θ + cos²θ = 1
      // sinθ = a/b => cos²θ = 1 - (a/b)² = (b² - a²)/b²
      const aSq = vars['a'] * vars['a']
      const bSq = vars['b'] * vars['b']
      computed['a_sq'] = aSq
      computed['b_sq'] = bSq
      const cosVal = Math.sqrt(bSq - aSq) / vars['b']
      computed['answer'] = Math.round(cosVal * 1000) / 1000
      break
    }

    // ================================================================
    // 고등학교 2-3학년: 미적분
    // ================================================================
    case 'h2_calc_001': {
      const da = 3 * vars['a']
      const db = 2 * vars['b']
      computed['da'] = da
      computed['db'] = db
      computed['answer'] = `${da}x² + ${db}x - ${vars['c']}`
      break
    }

    case 'h3_calc_001': {
      computed['answer'] = `(${vars['a']}/3)x³ + (${vars['b']}/2)x² + ${vars['c']}x`
      break
    }

    // ================================================================
    // 고등학교 2학년: 벡터
    // ================================================================
    case 'h2_vec_001': {
      const prod1 = vars['a'] * vars['c']
      const prod2 = vars['b'] * vars['d']
      computed['prod1'] = prod1
      computed['prod2'] = prod2
      computed['answer'] = prod1 + prod2
      break
    }

    case 'h2_vec_002': {
      const aSq = vars['a'] * vars['a']
      const bSq = vars['b'] * vars['b']
      const sum = aSq + bSq
      computed['a_sq'] = aSq
      computed['b_sq'] = bSq
      computed['sum'] = sum
      computed['answer'] = Math.round(Math.sqrt(sum) * 1000) / 1000
      break
    }

    // ================================================================
    // 고등학교: 다항식
    // ================================================================
    case 'h1_poly_001': {
      computed['sum'] = vars['a'] + vars['b']
      computed['product'] = vars['a'] * vars['b']
      break
    }

    case 'h1_poly_002': {
      // x² + ax + b = (x+p)(x+q)
      // p + q = a, pq = b
      // 인수 찾기
      for (let p = 1; p <= vars['a']; p++) {
        const q = vars['a'] - p
        if (p * q === vars['b']) {
          computed['p'] = p
          computed['q'] = q
          break
        }
      }
      if (!computed['p']) {
        computed['p'] = 2
        computed['q'] = vars['a'] - 2
      }
      break
    }

    // ================================================================
    // 레거시 호환
    // ================================================================
    case 'arith_add_001':
    case 'arith_add_002':
      computed['answer'] = vars['a'] + vars['b']
      break
    case 'arith_sub_001':
      computed['answer'] = vars['a'] - vars['b']
      break
    case 'arith_mul_001':
      computed['answer'] = vars['a'] * vars['b']
      break
    case 'arith_mul_002':
      computed['ab'] = vars['a'] * vars['b']
      computed['cd'] = vars['c'] * vars['d']
      computed['answer'] = (vars['a'] * vars['b']) + (vars['c'] * vars['d'])
      break
    case 'arith_div_001': {
      const divisor = vars['b']
      const quotient = Math.floor(vars['a'] / divisor)
      computed['a'] = divisor * quotient
      computed['answer'] = quotient
      break
    }
    case 'arith_hard_001':
    case 'arith_hard_002':
    case 'arith_hard_003':
      // 이미 e3_hard_00x로 처리됨
      break
    case 'ratio_001':
      computed['discount'] = Math.round(vars['a'] * vars['b'] / 100)
      computed['answer'] = vars['a'] - Number(computed['discount'])
      break
    case 'ratio_002':
      computed['decimal'] = (vars['b'] / vars['a']).toFixed(2)
      computed['answer'] = ((vars['b'] / vars['a']) * 100).toFixed(1)
      break
    case 'frac_add_001':
      computed['answer'] = vars['a'] + vars['b']
      computed['simplified'] = simplifyFraction(vars['a'] + vars['b'], 8)
      break
    case 'geo_area_001':
      computed['answer'] = vars['a'] * vars['b']
      break
    case 'geo_area_002':
      computed['room_area'] = vars['a'] * vars['a']
      computed['carpet_area'] = vars['b'] * vars['b']
      computed['answer'] = (vars['a'] * vars['a']) - (vars['b'] * vars['b'])
      break
    case 'geo_circle_001':
      computed['a_squared'] = vars['a'] * vars['a']
      computed['answer'] = (3.14 * vars['a'] * vars['a']).toFixed(2)
      break
    case 'geo_volume_001':
      computed['answer'] = vars['a'] * vars['b'] * vars['c']
      break
    case 'stat_mean_001':
      computed['sum'] = vars['a'] + vars['b'] + vars['c'] + vars['d']
      computed['answer'] = ((vars['a'] + vars['b'] + vars['c'] + vars['d']) / 4).toFixed(1)
      break
    case 'prob_basic_001':
      computed['total'] = vars['a'] + vars['b'] + vars['c']
      computed['answer'] = `${vars['a']}/${vars['a'] + vars['b'] + vars['c']}`
      break
    case 'seq_word_001':
      computed['c_minus_1'] = vars['c'] - 1
      computed['product'] = (vars['c'] - 1) * vars['b']
      computed['answer'] = vars['a'] + (vars['c'] - 1) * vars['b']
      break

    default:
      // 기본 answer 계산 (a + b) - 새 문제에 대한 fallback
      if (vars['a'] !== undefined && vars['b'] !== undefined) {
        computed['answer'] = vars['a'] + vars['b']
      }
  }

  return computed
}

// 랜덤 정수 생성 헬퍼
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// 분수 약분 헬퍼
function simplifyFraction(numerator: number, denominator: number): string {
  const gcd = (a: number, b: number): number => b === 0 ? a : gcd(b, a % b)
  const divisor = gcd(numerator, denominator)
  const newNum = numerator / divisor
  const newDen = denominator / divisor
  return newDen === 1 ? String(newNum) : `${newNum}/${newDen}`
}

// 기존 수식 기반 문제 생성 (레거시)
function generateLegacyProblem(
  category: ProblemCategory,
  difficulty: Difficulty
): { question: string; solution: string; steps: string[] } | null {
  const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min

  switch (category) {
    case 'linear_equation': {
      if (difficulty === 'easy') {
        const a = rand(2, 5)
        const x = rand(1, 10)
        const b = rand(1, 10)
        const c = a * x + b
        return {
          question: applyQuestionVariation('solve', `${a}x + ${b} = ${c}`),
          solution: `x = ${x}`,
          steps: [
            `${a}x + ${b} = ${c}`,
            `${a}x = ${c - b}`,
            `x = ${x}`,
          ],
        }
      } else {
        const a = rand(2, 5)
        const x = rand(-5, 10)
        const b = rand(1, 10)
        const c = a * (x + b)
        return {
          question: applyQuestionVariation('solve', `${a}(x + ${b}) = ${c}`),
          solution: `x = ${x}`,
          steps: [
            `${a}(x + ${b}) = ${c}`,
            `x + ${b} = ${c / a}`,
            `x = ${x}`,
          ],
        }
      }
    }

    case 'quadratic_equation': {
      const r1 = rand(1, 5)
      let r2 = rand(1, 5)
      while (r2 === r1) r2 = rand(1, 5)
      const b = -(r1 + r2)
      const c = r1 * r2
      return {
        question: applyQuestionVariation('solve', `x² ${b >= 0 ? '+' : ''}${b}x ${c >= 0 ? '+' : ''}${c} = 0`),
        solution: `x = ${r1} 또는 x = ${r2}`,
        steps: [
          `x² ${b >= 0 ? '+' : ''}${b}x ${c >= 0 ? '+' : ''}${c} = 0`,
          `(x - ${r1})(x - ${r2}) = 0`,
          `x = ${r1} 또는 x = ${r2}`,
        ],
      }
    }

    case 'factorization': {
      const r1 = rand(1, 5)
      const r2 = rand(1, 5)
      const b = r1 + r2
      const c = r1 * r2
      return {
        question: applyQuestionVariation('factorize', `x² + ${b}x + ${c}`),
        solution: `(x + ${r1})(x + ${r2})`,
        steps: [
          `x² + ${b}x + ${c}`,
          `${r1} + ${r2} = ${b}, ${r1} × ${r2} = ${c}`,
          `(x + ${r1})(x + ${r2})`,
        ],
      }
    }

    case 'calculus': {
      const n = rand(2, 5)
      const a = rand(1, 5)
      return {
        question: applyQuestionVariation('find_derivative', `f(x) = ${a}x^${n}`),
        solution: `f'(x) = ${a * n}x^${n - 1}`,
        steps: [
          `미분 공식: d/dx(x^n) = nx^(n-1)`,
          `f'(x) = ${a}·${n}x^${n - 1}`,
          `= ${a * n}x^${n - 1}`,
        ],
      }
    }

    default:
      return null
  }
}
