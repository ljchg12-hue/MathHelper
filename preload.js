// ============================================
// 수학 엔진 로딩 및 에러 핸들링
// ============================================
console.log('[Preload] Starting math engine initialization...')

let math, nerdamer, robustMathOps
let initError = null

try {
  const { contextBridge } = require('electron')
  console.log('[Preload] Electron contextBridge loaded')

  // ✅ FIX v1.0.17: 직접 require()로 esbuild 번들링 가능하게 변경
  // sandbox: true 환경에서도 동작 (번들된 코드 사용)
  console.log('[Preload] Loading mathjs (bundled)...')
  const mathjs = require('mathjs')
  console.log('[Preload] mathjs loaded')

  console.log('[Preload] Loading nerdamer (bundled)...')
  nerdamer = require('nerdamer/all.min')  // ✅ FIX: Use all.min for complete bundle
  console.log('[Preload] nerdamer loaded (all.min)')

  // ✅ FIX: Expose nerdamer globally for parametricSolver.ts
  global.nerdamer = nerdamer
  globalThis.nerdamer = nerdamer
  console.log('[Preload] nerdamer exposed globally')

  // ✅ Phase 3: robustMathOps 로드 (다중 변수 지원)
  console.log('[Preload] Loading robustMathOps...')
  robustMathOps = require('./src/utils/robustMathOps')
  console.log('[Preload] robustMathOps loaded')

  const { create, all } = mathjs
  math = create(all)
  console.log('[Preload] Math engine initialized successfully')
} catch (error) {
  initError = error
  console.error('[Preload] Math engine initialization FAILED:', error)
  console.error('[Preload] Error stack:', error.stack)
}

// ============================================
// 0. 입력 검증 헬퍼 (보안 + 성능) - v1.0.33 강화
// ============================================

// 위험한 패턴 목록 (확장)
const DANGEROUS_PATTERNS = [
  // XSS 관련
  /<script/i,
  /javascript:/i,
  /on\w+\s*=/i,           // onclick=, onerror= 등
  /data:\s*text\/html/i,  // data URI XSS
  /vbscript:/i,

  // 코드 인젝션 관련
  /eval\s*\(/i,
  /Function\s*\(/i,
  /require\s*\(/i,
  /import\s*\(/i,         // dynamic import
  /import\s+/i,
  /export\s+/i,

  // Node.js 특화 공격
  /process\./i,
  /child_process/i,
  /\bexec\s*\(/i,
  /\bspawn\s*\(/i,
  /fs\./i,
  /path\./i,
  /os\./i,

  // 프로토타입 오염 공격
  /__proto__/i,
  /constructor\s*\[/i,
  /prototype\s*\[/i,
  /\[\s*['"]constructor['"]\s*\]/i,

  // 템플릿 리터럴 인젝션
  /\$\{/,
  /`.*\$\{.*`/,

  // 정규식 DoS (ReDoS)
  /\(\?\=/i,              // lookahead
  /\(\?!/i,               // negative lookahead
  /\(\?<=/i,              // lookbehind
  /\(\?<!/i               // negative lookbehind
]

// 중첩 깊이 검사용
function checkNestingDepth(expr, maxDepth = 50) {
  let depth = 0
  let maxFound = 0
  for (const char of expr) {
    if (char === '(' || char === '[' || char === '{') {
      depth++
      maxFound = Math.max(maxFound, depth)
    } else if (char === ')' || char === ']' || char === '}') {
      depth--
    }
  }
  return maxFound <= maxDepth
}

function validateInput(expr, maxLength = 1000) {
  // ✅ HIGH #3: 입력 타입 및 길이 제한 (DoS 방지)
  if (!expr || typeof expr !== 'string') {
    throw new Error('입력이 유효하지 않습니다')
  }
  if (expr.length > maxLength) {
    throw new Error(`입력이 너무 깁니다 (최대 ${maxLength}자)`)
  }

  // ✅ v1.0.33: 확장된 위험 패턴 검사
  for (const pattern of DANGEROUS_PATTERNS) {
    if (pattern.test(expr)) {
      console.warn('[validateInput] Blocked dangerous pattern:', pattern.source)
      throw new Error('허용되지 않는 문자가 포함되어 있습니다')
    }
  }

  // ✅ v1.0.33: 중첩 깊이 검사 (스택 오버플로우 방지)
  if (!checkNestingDepth(expr, 50)) {
    throw new Error('수식의 중첩 깊이가 너무 깊습니다 (최대 50단계)')
  }

  // ✅ MEDIUM #7: 복잡도 제한 (성능 최적화)
  const trimmed = expr.trim()
  const complexity = (trimmed.match(/[\+\-\*\/\^\(\)]/g) || []).length
  if (complexity > 200) {
    throw new Error('수식이 너무 복잡합니다. 더 간단한 수식으로 나누어 계산해주세요.')
  }

  // ✅ v1.0.33: null 바이트 검사
  if (trimmed.includes('\0')) {
    throw new Error('허용되지 않는 문자가 포함되어 있습니다')
  }

  return trimmed
}

/**
 * 변수명 전용 검증 (더 엄격)
 */
function validateVariable(variable, maxLength = 10) {
  if (!variable || typeof variable !== 'string') {
    throw new Error('변수명이 유효하지 않습니다')
  }
  if (variable.length > maxLength) {
    throw new Error(`변수명이 너무 깁니다 (최대 ${maxLength}자)`)
  }
  // 변수명은 영문자, 숫자, 언더스코어만 허용
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(variable)) {
    throw new Error('변수명은 영문자로 시작하고 영문자, 숫자, 언더스코어만 포함할 수 있습니다')
  }
  return variable
}

/**
 * 숫자 전용 검증
 */
function validateNumber(value, name = '값') {
  if (typeof value === 'number') {
    if (!isFinite(value)) {
      throw new Error(`${name}이(가) 유효한 숫자가 아닙니다`)
    }
    return value
  }
  if (typeof value === 'string') {
    const num = parseFloat(value)
    if (isNaN(num) || !isFinite(num)) {
      throw new Error(`${name}이(가) 유효한 숫자가 아닙니다`)
    }
    return num
  }
  throw new Error(`${name}이(가) 유효한 숫자가 아닙니다`)
}

// ============================================
// 1. 범용 계산 (MathJS) - v1.0.33: Rad/Deg 각도 단위 지원
// ============================================
/**
 * DEG 모드용 삼각함수 스코프 (각도 → 라디안 변환)
 */
function createDegreeScope() {
  const toRad = (deg) => deg * Math.PI / 180
  const toDeg = (rad) => rad * 180 / Math.PI

  return {
    // 기본 삼각함수 (DEG 입력)
    sin: (x) => Math.sin(toRad(x)),
    cos: (x) => Math.cos(toRad(x)),
    tan: (x) => Math.tan(toRad(x)),
    cot: (x) => 1 / Math.tan(toRad(x)),
    sec: (x) => 1 / Math.cos(toRad(x)),
    csc: (x) => 1 / Math.sin(toRad(x)),
    // 역삼각함수 (결과를 DEG로 변환)
    asin: (x) => toDeg(Math.asin(x)),
    acos: (x) => toDeg(Math.acos(x)),
    atan: (x) => toDeg(Math.atan(x)),
    atan2: (y, x) => toDeg(Math.atan2(y, x)),
    // 쌍곡선함수 (각도 단위 무관)
    sinh: Math.sinh,
    cosh: Math.cosh,
    tanh: Math.tanh,
    asinh: Math.asinh,
    acosh: Math.acosh,
    atanh: Math.atanh
  }
}

/**
 * @param {string} expr - 계산할 수식
 * @param {string} angleUnit - 각도 단위 ('rad' | 'deg', 기본값: 'rad')
 * @returns {{success: boolean, result?: string, error?: string, original?: string, steps?: string[], angleUnit?: string}}
 */
function evaluateExpression(expr, angleUnit = 'rad') {
  try {
    // ✅ HIGH #3: 입력 검증
    expr = validateInput(expr)

    // ✅ v1.0.35: 사용자 친화적 문법 변환 (확장)
    // sum(1~50) → sum(range(1, 51)) 변환
    expr = expr.replace(/sum\s*\(\s*(\d+)\s*~\s*(\d+)\s*\)/gi, (match, start, end) => {
      return `sum(range(${start}, ${parseInt(end) + 1}))`
    })
    // prod(1~10) → prod(range(1, 11)) 변환
    expr = expr.replace(/prod\s*\(\s*(\d+)\s*~\s*(\d+)\s*\)/gi, (match, start, end) => {
      return `prod(range(${start}, ${parseInt(end) + 1}))`
    })
    // n! → factorial(n) 변환 (예: 5! → factorial(5), (n+1)! → factorial(n+1))
    expr = expr.replace(/(\d+)!/g, 'factorial($1)')
    expr = expr.replace(/\(([^)]+)\)!/g, 'factorial($1)')
    // nPr(n,r) → permutations(n,r) 변환
    expr = expr.replace(/nPr\s*\(\s*(\d+)\s*,\s*(\d+)\s*\)/gi, 'permutations($1,$2)')
    expr = expr.replace(/P\s*\(\s*(\d+)\s*,\s*(\d+)\s*\)/g, 'permutations($1,$2)')
    // nCr(n,r) → combinations(n,r) 변환
    expr = expr.replace(/nCr\s*\(\s*(\d+)\s*,\s*(\d+)\s*\)/gi, 'combinations($1,$2)')
    expr = expr.replace(/C\s*\(\s*(\d+)\s*,\s*(\d+)\s*\)/g, 'combinations($1,$2)')
    // 암시적 곱셈: 2π → 2*pi, 2e → 2*e, 2( → 2*(
    expr = expr.replace(/(\d)(pi|e|π)(?![a-zA-Z])/gi, '$1*$2')
    expr = expr.replace(/(\d)\(/g, '$1*(')
    expr = expr.replace(/\)(\d)/g, ')*$1')
    expr = expr.replace(/\)(pi|e|π|[a-zA-Z])/gi, ')*$1')
    // π → pi 변환
    expr = expr.replace(/π/g, 'pi')
    // log₂(x) → log(x, 2), log₁₀(x) → log(x, 10) 변환
    expr = expr.replace(/log₂\s*\(/gi, 'log(')
    expr = expr.replace(/log₁₀\s*\(/gi, 'log10(')
    // ² → ^2, ³ → ^3 변환
    expr = expr.replace(/²/g, '^2')
    expr = expr.replace(/³/g, '^3')

    // ✅ Phase 2 Items 13-14: Edge case validation
    const exprLower = expr.toLowerCase()

    // Trigonometry edge cases
    if (exprLower.match(/tan\s*\(\s*90\s*\)/) || exprLower.match(/tan\s*\(\s*pi\s*\/\s*2\s*\)/)) {
      return {
        success: false,
        error: 'tan(90°) 또는 tan(π/2)는 정의되지 않습니다'
      }
    }
    if (exprLower.match(/tan\s*\(\s*270\s*\)/) || exprLower.match(/tan\s*\(\s*3\s*\*\s*pi\s*\/\s*2\s*\)/)) {
      return {
        success: false,
        error: 'tan(270°) 또는 tan(3π/2)는 정의되지 않습니다'
      }
    }

    // Logarithm edge cases
    if (exprLower.match(/log\s*\(\s*0\s*\)/) || exprLower.match(/ln\s*\(\s*0\s*\)/)) {
      return {
        success: false,
        error: 'log(0) 또는 ln(0)은 정의되지 않습니다'
      }
    }
    if (exprLower.match(/log\s*\(\s*-/) || exprLower.match(/ln\s*\(\s*-/)) {
      return {
        success: false,
        error: '음수의 로그는 정의되지 않습니다'
      }
    }

    // ✅ v1.0.33: DEG 모드일 때 각도 스코프 적용
    const scope = angleUnit === 'deg' ? createDegreeScope() : {}
    const result = math.evaluate(expr, scope)

    // Check for NaN or Infinity
    if (typeof result === 'number' && (!isFinite(result) || isNaN(result))) {
      return {
        success: false,
        error: '계산 결과가 너무 크거나 정의되지 않습니다. 수식을 확인해주세요.'
      }
    }

    // ✅ Phase 2 Item 15: Zero vector handling
    if (result && typeof result === 'object' && Array.isArray(result)) {
      const isZeroVector = result.every(x => x === 0)
      if (isZeroVector && (exprLower.includes('cross') || exprLower.includes('외적'))) {
        return {
          success: false,
          error: '영벡터는 외적을 정의할 수 없습니다'
        }
      }
    }

    // ✅ Phase 2 Item 16: Complex number division by zero
    if (result && typeof result === 'object' && result.re !== undefined && result.im !== undefined) {
      if (!isFinite(result.re) || !isFinite(result.im)) {
        return {
          success: false,
          error: '복소수 계산에서 0으로 나눌 수 없습니다'
        }
      }
    }

    const resultStr = typeof result === 'number'
      ? result.toFixed(6).replace(/\.?0+$/, '')
      : result.toString()

    return {
      success: true,
      result: resultStr,
      original: expr,
      angleUnit,
      steps: [
        `입력: ${expr}`,
        angleUnit === 'deg' ? '각도 단위: DEG (도)' : '각도 단위: RAD (라디안)',
        `결과: ${resultStr}`
      ]
    }
  } catch (error) {
    // ✅ MEDIUM #6: 사용자 친화적 에러 메시지
    const userMessage = error.message
      .replace(/Invalid left hand side of assignment operator/i, '등호(=)는 방정식 모드에서만 사용할 수 있습니다')
      .replace(/Unexpected token/i, '수식 형식이 올바르지 않습니다')
      .replace(/Undefined symbol/i, '알 수 없는 기호가 포함되어 있습니다')
      .replace(/Dimension mismatch/i, '행렬 크기가 맞지 않습니다')

    return {
      success: false,
      error: userMessage.length > 100 ? '계산할 수 없습니다. 수식을 확인해주세요.' : userMessage
    }
  }
}

// ============================================
// 2. 방정식 풀이 (robustMathOps - 다중 변수 지원)
// ============================================
/**
 * @param {string} equation - 풀이할 방정식 (예: "2x + 3 = 7")
 * @param {string} variable - 변수명 (기본값: 'x')
 * @param {Object<string, string>} parameterValues - 파라미터 값 (옵션)
 * @returns {{success: boolean, solutions?: Array, variable?: string, original?: string, steps?: string[], error?: string, isIdentity?: boolean, isContradiction?: boolean}}
 */
function solveEquation(equation, variable = 'x', parameterValues = {}) {
  try {
    // ✅ HIGH #3: 입력 검증
    equation = validateInput(equation)
    variable = validateInput(variable, 10) // 변수명 최대 10글자

    // ✅ Phase 3: robustMathOps.safeSolve 사용 (다중 변수 지원)
    if (robustMathOps) {
      console.log('[solveEquation] Using robustMathOps.safeSolve with parameters:', parameterValues)

      const result = robustMathOps.safeSolve(equation, {
        targetVariable: variable,
        parameterValues: parameterValues
      })

      if (result.success) {
        // value는 배열 형식
        const solutions = Array.isArray(result.value) ? result.value : [result.value]

        return {
          success: true,
          solutions,
          variable: result.metadata?.variableAnalysis?.primaryVariable || variable,
          original: equation,
          steps: result.steps,
          // 다중 변수 메타데이터 전달
          isParametric: result.metadata?.isParametric,
          generalSolution: result.metadata?.generalSolution,
          specificSolution: result.metadata?.specificSolution,
          parameters: result.metadata?.parameters
        }
      } else {
        throw new Error(result.value || '방정식을 풀 수 없습니다')
      }
    }

    // ✅ Fallback: robustMathOps 로드 실패 시 기존 로직
    console.warn('[solveEquation] robustMathOps not available, using legacy nerdamer')

    // "2x + 3 = 7" → "2x + 3 - (7)"
    let expr = equation.trim()

    if (expr.includes('=')) {
      const parts = expr.split('=')
      if (parts.length !== 2) {
        throw new Error('방정식 형식이 올바르지 않습니다')
      }
      expr = `(${parts[0].trim()}) - (${parts[1].trim()})`
    }

    // Nerdamer로 풀이
    const solution = nerdamer.solveEquations(expr, variable)

    // 결과 배열로 변환
    const solutions = Array.isArray(solution) ? solution : [solution]
    const results = solutions.map(sol => {
      try {
        const evaluated = nerdamer(sol).evaluate()
        const text = evaluated.text()
        const num = parseFloat(text)
        return isNaN(num) ? text : num
      } catch {
        return sol.toString()
      }
    })

    // ✅ HIGH #1: 항등식/모순 처리
    if (results.length === 0 || (results.length === 1 && results[0] === '')) {
      try {
        const simplified = nerdamer(expr).toString()
        if (simplified === '0' || simplified === 'null') {
          return {
            success: true,
            solutions: [],
            variable,
            original: equation,
            steps: [
              `원래 방정식: ${equation}`,
              `결과: 항등식 (모든 ${variable} 값이 해)`,
              '설명: 좌변과 우변이 항상 같습니다'
            ],
            isIdentity: true
          }
        } else {
          return {
            success: false,
            error: `모순된 방정식입니다 (해가 없음)`,
            isContradiction: true
          }
        }
      } catch {
        return {
          success: false,
          error: '방정식을 풀 수 없습니다'
        }
      }
    }

    // 풀이 과정 생성
    const steps = [
      `원래 방정식: ${equation}`,
      expr !== equation ? `변환: ${expr} = 0` : null,
      results.length === 1
        ? `해: ${variable} = ${results[0]}`
        : `해: ${variable} = ${results.join(', ')}`
    ].filter(Boolean)

    return {
      success: true,
      solutions: results,
      variable,
      original: equation,
      steps
    }
  } catch (error) {
    return {
      success: false,
      error: error.message || '방정식을 풀 수 없습니다'
    }
  }
}

// ============================================
// 3. 미분 (Nerdamer)
// ============================================
/**
 * @param {string} expr - 미분할 수식
 * @param {string} variable - 미분 변수 (기본값: 'x')
 * @param {number} order - 미분 차수 (기본값: 1)
 * @returns {{success: boolean, result?: string, error?: string, original?: string, variable?: string, order?: number, steps?: string[], engine?: string}}
 */
function differentiate(expr, variable = 'x', order = 1) {
  try {
    // ✅ v1.0.33: 강화된 입력 검증
    expr = validateInput(expr)
    variable = validateVariable(variable)
    order = validateNumber(order, '미분 차수')

    // 차수 범위 제한
    if (order < 1 || order > 10 || !Number.isInteger(order)) {
      throw new Error('미분 차수는 1~10 사이의 정수여야 합니다')
    }

    // ✅ FIX: nerdamer 1.4.2 전역 함수 사용 (체이닝 메서드 → 전역 함수)
    let result = expr

    // n차 미분
    for (let i = 0; i < order; i++) {
      result = nerdamer.diff(result, variable).toString()
    }

    const simplified = result

    const steps = [
      `원함수: f(${variable}) = ${expr}`,
      order === 1
        ? `1차 도함수: f'(${variable}) = ${simplified}`
        : `${order}차 도함수: f${'^'.repeat(order)}(${variable}) = ${simplified}`,
      '엔진: nerdamer'
    ]

    return {
      success: true,
      result: simplified,
      original: expr,
      variable,
      order,
      steps,
      engine: 'nerdamer'
    }
  } catch (nerdamerError) {
    // ✅ mathjs 폴백 시도
    try {
      console.warn('[differentiate] nerdamer 실패, mathjs 폴백:', nerdamerError.message)

      // mathjs로 미분 시도
      let parsed = math.parse(expr)

      for (let i = 0; i < order; i++) {
        parsed = math.derivative(parsed, variable)
      }

      const result = parsed.toString()

      return {
        success: true,
        result,
        original: expr,
        variable,
        order,
        steps: [
          `원함수: f(${variable}) = ${expr}`,
          order === 1
            ? `1차 도함수: f'(${variable}) = ${result}`
            : `${order}차 도함수: f${'^'.repeat(order)}(${variable}) = ${result}`,
          '엔진: mathjs (폴백)'
        ],
        engine: 'mathjs (fallback)'
      }
    } catch (mathjsError) {
      return {
        success: false,
        error: `미분할 수 없습니다 (nerdamer: ${nerdamerError.message}, mathjs: ${mathjsError.message})`
      }
    }
  }
}

// ============================================
// 4. 적분 (Nerdamer)
// ============================================
/**
 * @param {string} expr - 적분할 수식
 * @param {string} variable - 적분 변수 (기본값: 'x')
 * @param {boolean} definite - 정적분 여부 (기본값: false)
 * @param {number|null} lower - 정적분 하한 (기본값: null)
 * @param {number|null} upper - 정적분 상한 (기본값: null)
 * @returns {{success: boolean, result?: string, error?: string, definite?: boolean, bounds?: Array, steps?: string[]}}
 */
function integrate(expr, variable = 'x', definite = false, lower = null, upper = null) {
  try {
    // ✅ v1.0.33: 강화된 입력 검증
    expr = validateInput(expr)
    variable = validateVariable(variable)

    // 정적분 범위 검증
    if (definite) {
      if (lower !== null) lower = validateNumber(lower, '적분 하한')
      if (upper !== null) upper = validateNumber(upper, '적분 상한')
      if (lower !== null && upper !== null && lower >= upper) {
        throw new Error('적분 상한은 하한보다 커야 합니다')
      }
    }

    // ✅ Phase 2 Item 17: Check for common divergent integrals
    const exprLower = expr.toLowerCase()
    if (exprLower.includes('1/x') && definite && lower !== null && upper !== null) {
      const lowerNum = parseFloat(lower)
      const upperNum = parseFloat(upper)
      if ((lowerNum <= 0 && upperNum >= 0) || lowerNum === 0 || upperNum === 0) {
        return {
          success: false,
          error: '0을 포함하는 구간에서는 1/x를 적분할 수 없습니다.'
        }
      }
    }

    if (definite && lower !== null && upper !== null) {
      // 정적분
      const integral = nerdamer.integrate(expr, variable)
      const upperValue = nerdamer(integral.text()).evaluate({[variable]: upper})
      const lowerValue = nerdamer(integral.text()).evaluate({[variable]: lower})
      const result = nerdamer(upperValue).subtract(lowerValue).text()

      // ✅ Phase 2 Item 17: Check for infinite or undefined results
      if (result.includes('Infinity') || result.includes('undefined') || result.includes('NaN')) {
        return {
          success: false,
          error: '이 구간에서 적분할 수 없습니다. 적분 범위를 확인해주세요.'
        }
      }

      return {
        success: true,
        result,
        definite: true,
        bounds: [lower, upper],
        steps: [
          `피적분함수: ${expr}`,
          `적분 구간: [${lower}, ${upper}]`,
          `부정적분: ${integral.text()}`,
          `정적분: [${integral.text()}]_${lower}^${upper} = ${result}`
        ]
      }
    } else {
      // 부정적분
      const integral = nerdamer.integrate(expr, variable)
      const result = integral.text() + ' + C'

      return {
        success: true,
        result,
        definite: false,
        steps: [
          `피적분함수: ${expr}`,
          `부정적분: ∫${expr} d${variable} = ${result}`
        ]
      }
    }
  } catch (error) {
    return {
      success: false,
      error: error.message || '적분할 수 없습니다'
    }
  }
}

// ============================================
// 5. 식 간단히
// ============================================
/**
 * @param {string} expr - 간단히 할 수식
 * @returns {{success: boolean, result?: string, error?: string, original?: string, steps?: string[], engine?: string}}
 */
function simplifyExpression(expr) {
  try {
    // ✅ HIGH #3: 입력 검증 추가
    expr = validateInput(expr)

    // nerdamer.simplify() 사용 (체이닝 메서드 .simplify()는 동작하지만 일관성을 위해 유지)
    const simplified = nerdamer(expr).simplify().text()

    return {
      success: true,
      result: simplified,
      original: expr,
      steps: [
        `원래 식: ${expr}`,
        `간단히: ${simplified}`,
        '엔진: nerdamer'
      ],
      engine: 'nerdamer'
    }
  } catch (nerdamerError) {
    // ✅ mathjs 폴백 시도
    try {
      console.warn('[simplify] nerdamer 실패, mathjs 폴백:', nerdamerError.message)

      const parsed = math.parse(expr)
      const simplified = math.simplify(parsed).toString()

      return {
        success: true,
        result: simplified,
        original: expr,
        steps: [
          `원래 식: ${expr}`,
          `간단히: ${simplified}`,
          '엔진: mathjs (폴백)'
        ],
        engine: 'mathjs (fallback)'
      }
    } catch (mathjsError) {
      return {
        success: false,
        error: `간단히 할 수 없습니다 (nerdamer: ${nerdamerError.message}, mathjs: ${mathjsError.message})`
      }
    }
  }
}

// ============================================
// 6. 인수분해
// ============================================
/**
 * @param {string} expr - 인수분해할 수식
 * @returns {{success: boolean, result?: string, error?: string, original?: string, steps?: string[], engine?: string}}
 */
function factorExpression(expr) {
  try {
    // ✅ HIGH #3: 입력 검증 추가
    expr = validateInput(expr)

    // ✅ FIX: nerdamer 1.4.2 전역 함수 사용 (체이닝 메서드 → 전역 함수)
    const factored = nerdamer.factor(expr).toString()

    return {
      success: true,
      result: factored,
      original: expr,
      steps: [
        `원래 식: ${expr}`,
        `인수분해: ${factored}`,
        '엔진: nerdamer'
      ],
      engine: 'nerdamer'
    }
  } catch (nerdamerError) {
    // ✅ mathjs 폴백 시도
    try {
      console.warn('[factor] nerdamer 실패, mathjs 폴백:', nerdamerError.message)

      // mathjs는 직접적인 factor 함수를 제공하지 않으므로 simplify 사용
      const parsed = math.parse(expr)
      const simplified = math.simplify(parsed).toString()

      return {
        success: true,
        result: simplified,
        original: expr,
        steps: [
          `원래 식: ${expr}`,
          `간단히 (인수분해 대체): ${simplified}`,
          '엔진: mathjs (폴백 - simplify 사용)'
        ],
        engine: 'mathjs (fallback)',
        warning: 'mathjs는 인수분해를 지원하지 않아 simplify로 대체했습니다'
      }
    } catch (mathjsError) {
      return {
        success: false,
        error: `인수분해할 수 없습니다 (nerdamer: ${nerdamerError.message}, mathjs: ${mathjsError.message})`
      }
    }
  }
}

// ============================================
// 7. 전개
// ============================================
/**
 * @param {string} expr - 전개할 수식
 * @returns {{success: boolean, result?: string, error?: string, original?: string, steps?: string[], engine?: string}}
 */
function expandExpression(expr) {
  try {
    // ✅ HIGH #3: 입력 검증 추가
    expr = validateInput(expr)

    // ✅ FIX: nerdamer 1.4.2 전역 함수 사용 (체이닝 메서드 → 전역 함수)
    const expanded = nerdamer.expand(expr).toString()

    return {
      success: true,
      result: expanded,
      original: expr,
      steps: [
        `원래 식: ${expr}`,
        `전개: ${expanded}`,
        '엔진: nerdamer'
      ],
      engine: 'nerdamer'
    }
  } catch (nerdamerError) {
    // ✅ mathjs 폴백 시도
    try {
      console.warn('[expand] nerdamer 실패, mathjs 폴백:', nerdamerError.message)

      // mathjs로 전개 시도
      const parsed = math.parse(expr)
      const expanded = math.simplify(parsed, {}, { exactFractions: false }).toString()

      return {
        success: true,
        result: expanded,
        original: expr,
        steps: [
          `원래 식: ${expr}`,
          `전개 (simplify 사용): ${expanded}`,
          '엔진: mathjs (폴백)'
        ],
        engine: 'mathjs (fallback)'
      }
    } catch (mathjsError) {
      return {
        success: false,
        error: `전개할 수 없습니다 (nerdamer: ${nerdamerError.message}, mathjs: ${mathjsError.message})`
      }
    }
  }
}

// ============================================
// 8. 행렬 연산
// ============================================
/**
 * @param {string} operation - 연산 유형 ('det', 'inv', 'transpose', 'add', 'subtract', 'multiply', 'eigenvalues')
 * @param {Array<Array<number>>} matrixA - 첫 번째 행렬
 * @param {Array<Array<number>>|null} matrixB - 두 번째 행렬 (일부 연산에 필요)
 * @returns {{success: boolean, result?: any, error?: string, operation?: string, steps?: string[]}}
 */
function matrixCalculate(operation, matrixA, matrixB = null) {
  try {
    // ✅ HIGH #3: operation 파라미터 검증 추가
    if (typeof operation !== 'string' || operation.length > 50) {
      throw new Error('잘못된 연산 유형입니다')
    }

    // ✅ 배열 검증 추가
    if (!Array.isArray(matrixA) || matrixA.length === 0) {
      throw new Error('행렬 A가 유효하지 않습니다')
    }

    const A = math.matrix(matrixA)
    let result
    let steps = []

    switch (operation) {
      case 'det':
        result = math.det(A)
        steps = [
          '행렬식 계산',
          `det(A) = ${result}`
        ]
        break

      case 'inv':
        result = math.inv(A).toArray()
        steps = ['역행렬 계산 완료']
        break

      case 'transpose':
        result = math.transpose(A).toArray()
        steps = ['전치행렬 계산 완료']
        break

      case 'add':
        if (!matrixB) throw new Error('두 번째 행렬이 필요합니다')
        result = math.add(A, math.matrix(matrixB)).toArray()
        steps = ['행렬 덧셈 완료']
        break

      case 'subtract':
        if (!matrixB) throw new Error('두 번째 행렬이 필요합니다')
        result = math.subtract(A, math.matrix(matrixB)).toArray()
        steps = ['행렬 뺄셈 완료']
        break

      case 'multiply':
        if (!matrixB) throw new Error('두 번째 행렬이 필요합니다')
        result = math.multiply(A, math.matrix(matrixB)).toArray()
        steps = ['행렬 곱셈 완료']
        break

      case 'eigenvalues':
        const eigs = math.eigs(A)
        result = eigs.values.toArray()
        steps = ['고유값 계산 완료']
        break

      default:
        throw new Error('지원하지 않는 연산입니다')
    }

    return {
      success: true,
      result,
      operation,
      steps
    }
  } catch (error) {
    return {
      success: false,
      error: error.message
    }
  }
}

// ============================================
// 9. 통계 계산
// ============================================
/**
 * @param {Array<number>} data - 통계를 계산할 데이터 배열
 * @returns {{success: boolean, result?: object, error?: string, steps?: string[]}}
 */
function calculateStatistics(data) {
  try {
    // ✅ HIGH #3: 배열 검증 강화
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('데이터를 입력하세요')
    }

    // ✅ DoS 방지: 최대 데이터 개수 제한
    if (data.length > 10000) {
      throw new Error('데이터가 너무 많습니다 (최대 10000개)')
    }

    const numbers = data.map(x => parseFloat(x)).filter(x => !isNaN(x))
    if (numbers.length === 0) {
      throw new Error('유효한 숫자가 없습니다')
    }

    const mean = math.mean(numbers)
    const median = math.median(numbers)
    const std = math.std(numbers)
    const variance = math.variance(numbers)
    const min = math.min(numbers)
    const max = math.max(numbers)

    return {
      success: true,
      result: {
        mean: mean.toFixed(4),
        median: median.toFixed(4),
        std: std.toFixed(4),
        variance: variance.toFixed(4),
        min,
        max,
        count: numbers.length
      },
      steps: [
        `데이터 개수: ${numbers.length}`,
        `평균: ${mean.toFixed(4)}`,
        `중앙값: ${median.toFixed(4)}`,
        `표준편차: ${std.toFixed(4)}`,
        `분산: ${variance.toFixed(4)}`,
        `최솟값: ${min}, 최댓값: ${max}`
      ]
    }
  } catch (error) {
    return {
      success: false,
      error: error.message
    }
  }
}

// ============================================
// 10. 극한
// ============================================
/**
 * @param {string} expr - 극한을 계산할 수식
 * @param {string} variable - 변수명
 * @param {string|number} approach - 접근값 (숫자 또는 'infinity', '-infinity')
 * @param {string} direction - 방향 ('left', 'right', 'both') (기본값: 'both')
 * @returns {{success: boolean, result?: string, error?: string, steps?: string[]}}
 */
function calculateLimit(expr, variable, approach, direction = 'both') {
  try {
    // ✅ v1.0.33: 강화된 입력 검증
    expr = validateInput(expr)
    variable = validateVariable(variable)

    // direction 검증
    const validDirections = ['left', 'right', 'both']
    if (!validDirections.includes(direction)) {
      throw new Error('방향은 left, right, both 중 하나여야 합니다')
    }

    // Nerdamer는 극한을 직접 지원하지 않으므로 근사값 계산
    let result
    const approachNum = parseFloat(approach)

    if (isNaN(approachNum)) {
      // 무한대로 접근
      if (approach === 'infinity' || approach === 'inf') {
        // ✅ HIGH #2: 무한대 근사값 정확도 개선 (1000000 → 1e9)
        const largeValue = 1e9
        result = nerdamer(expr).evaluate({[variable]: largeValue}).text()
      } else if (approach === '-infinity' || approach === '-inf') {
        // ✅ MEDIUM #5: 음수 무한대 지원 추가
        const largeNegativeValue = -1e9
        result = nerdamer(expr).evaluate({[variable]: largeNegativeValue}).text()
      } else {
        throw new Error('접근값이 올바르지 않습니다')
      }
    } else {
      // ✅ HIGH #2: epsilon 정확도 개선 (0.0001 → 1e-6)
      const epsilon = 1e-6

      if (direction === 'left' || direction === 'both') {
        const leftVal = nerdamer(expr).evaluate({[variable]: approachNum - epsilon}).text()
        if (direction === 'left') {
          result = leftVal
        } else {
          const rightVal = nerdamer(expr).evaluate({[variable]: approachNum + epsilon}).text()
          // ✅ HIGH #2: 좌우극한 비교 시 부동소수점 오차 고려
          const leftNum = parseFloat(leftVal)
          const rightNum = parseFloat(rightVal)
          const converged = !isNaN(leftNum) && !isNaN(rightNum) && Math.abs(leftNum - rightNum) < epsilon * 10
          result = converged ? leftVal : `좌극한: ${leftVal}, 우극한: ${rightVal}`
        }
      } else {
        result = nerdamer(expr).evaluate({[variable]: approachNum + epsilon}).text()
      }
    }

    return {
      success: true,
      result,
      steps: [
        `함수: f(${variable}) = ${expr}`,
        `극한: lim(${variable} → ${approach}) f(${variable}) = ${result}`
      ]
    }
  } catch (error) {
    return {
      success: false,
      error: error.message
    }
  }
}

// ============================================
// contextBridge로 노출
// ============================================
try {
  const { contextBridge } = require('electron')

  if (initError) {
    // 초기화 실패 시 에러 함수 제공
    console.error('[Preload] Exposing error handlers due to init failure')
    contextBridge.exposeInMainWorld('mathAPI', {
      evaluate: () => ({ success: false, error: `수학 엔진 로드 실패: ${initError.message}` }),
      solve: () => ({ success: false, error: `수학 엔진 로드 실패: ${initError.message}` }),
      simplify: () => ({ success: false, error: `수학 엔진 로드 실패: ${initError.message}` }),
      factor: () => ({ success: false, error: `수학 엔진 로드 실패: ${initError.message}` }),
      expand: () => ({ success: false, error: `수학 엔진 로드 실패: ${initError.message}` }),
      differentiate: () => ({ success: false, error: `수학 엔진 로드 실패: ${initError.message}` }),
      integrate: () => ({ success: false, error: `수학 엔진 로드 실패: ${initError.message}` }),
      limit: () => ({ success: false, error: `수학 엔진 로드 실패: ${initError.message}` }),
      matrix: () => ({ success: false, error: `수학 엔진 로드 실패: ${initError.message}` }),
      statistics: () => ({ success: false, error: `수학 엔진 로드 실패: ${initError.message}` })
    })
  } else {
    // 정상 초기화 시 실제 함수 제공
    console.log('[Preload] Exposing mathAPI to main world')
    contextBridge.exposeInMainWorld('mathAPI', {
      // 기본 계산
      evaluate: evaluateExpression,

      // 방정식/식 조작
      solve: solveEquation,
      simplify: simplifyExpression,
      factor: factorExpression,
      expand: expandExpression,

      // 미적분
      differentiate,
      integrate,
      limit: calculateLimit,

      // 행렬
      matrix: matrixCalculate,

      // 통계
      statistics: calculateStatistics
    })
    console.log('[Preload] mathAPI exposed successfully')
  }
} catch (error) {
  console.error('[Preload] Failed to expose mathAPI:', error)
}
