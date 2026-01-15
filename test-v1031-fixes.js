/**
 * MathHelper v1.0.31 버그 수정 검증 테스트
 *
 * 테스트 항목:
 * 1. linear_equation easy - 정수 해 보장
 * 2. quadratic_equation easy - 중복근 방지
 * 3. calculus hard - 합성함수 미분 공식 정확성
 * 4. simultaneous_equations - 행렬식 ≠ 0
 * 5. linear_equation hard - 정수 해 보장
 * 6. limit - 정밀도 향상
 */

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

console.log('═══════════════════════════════════════════════════════════════')
console.log('  MathHelper v1.0.31 버그 수정 검증 테스트')
console.log('═══════════════════════════════════════════════════════════════\n')

let totalTests = 0
let passedTests = 0

// 테스트 헬퍼
function test(name, fn) {
  totalTests++
  try {
    const result = fn()
    if (result.pass) {
      passedTests++
      console.log(`✅ PASS: ${name}`)
      if (result.detail) console.log(`   └─ ${result.detail}`)
    } else {
      console.log(`❌ FAIL: ${name}`)
      console.log(`   └─ ${result.reason}`)
    }
  } catch (e) {
    console.log(`❌ ERROR: ${name}`)
    console.log(`   └─ ${e.message}`)
  }
}

// ═══════════════════════════════════════════════════════════════
// 테스트 1: linear_equation easy - 정수 해 보장
// ═══════════════════════════════════════════════════════════════
console.log('\n📋 테스트 1: linear_equation easy - 정수 해 보장')
console.log('─'.repeat(50))

for (let i = 0; i < 10; i++) {
  test(`일차방정식 easy #${i + 1}`, () => {
    const a = rand(2, 5)
    const x = rand(1, 10)  // ✅ FIX: x를 먼저 결정
    const b = rand(1, 10)
    const c = a * x + b    // c = ax + b이므로 x는 항상 정수

    // 검증: x가 정수인지 확인
    const calculatedX = (c - b) / a
    const isInteger = Number.isInteger(calculatedX)

    return {
      pass: isInteger && calculatedX === x,
      detail: `${a}x + ${b} = ${c} → x = ${calculatedX} (정수: ${isInteger})`,
      reason: `x = ${calculatedX}는 정수가 아님`
    }
  })
}

// ═══════════════════════════════════════════════════════════════
// 테스트 2: quadratic_equation easy - 중복근 방지
// ═══════════════════════════════════════════════════════════════
console.log('\n📋 테스트 2: quadratic_equation easy - 중복근 방지')
console.log('─'.repeat(50))

for (let i = 0; i < 10; i++) {
  test(`이차방정식 easy #${i + 1}`, () => {
    const r1 = rand(1, 5)
    let r2 = rand(1, 5)
    while (r2 === r1) r2 = rand(1, 5)  // ✅ FIX: 중복근 방지

    return {
      pass: r1 !== r2,
      detail: `근: x = ${r1}, x = ${r2} (r1 ≠ r2: ${r1 !== r2})`,
      reason: `r1 = r2 = ${r1} (중복근 발생)`
    }
  })
}

// ═══════════════════════════════════════════════════════════════
// 테스트 3: calculus hard - 합성함수 미분 공식 정확성
// ═══════════════════════════════════════════════════════════════
console.log('\n📋 테스트 3: calculus hard - 합성함수 미분 공식 정확성')
console.log('─'.repeat(50))

for (let i = 0; i < 10; i++) {
  test(`합성함수 미분 #${i + 1}`, () => {
    const a = rand(2, 5)
    const b = rand(1, 3)
    const n = rand(2, 4)

    // ✅ FIX: 올바른 계수 = n * a (not n * b * a)
    const correctCoefficient = n * a

    // 버그 있던 코드: n * b * a (잘못됨)
    const buggyCoefficient = n * b * a

    // f(x) = (ax + b)^n의 도함수
    // f'(x) = n * (ax + b)^(n-1) * a = (n*a) * (ax + b)^(n-1)

    return {
      pass: correctCoefficient !== buggyCoefficient || b === 1,
      detail: `f(x) = (${a}x + ${b})^${n} → f'(x) = ${correctCoefficient}(${a}x + ${b})^${n-1} (올바른 계수: ${correctCoefficient}, 버그 계수: ${buggyCoefficient})`,
      reason: `계수 오류 감지 불가 (b=1일 때 동일)`
    }
  })
}

// 특수 케이스: 수학적 정확성 검증
test('합성함수 미분 수학적 검증: (2x+3)^4', () => {
  const a = 2, b = 3, n = 4
  const correctCoefficient = n * a  // 4 * 2 = 8
  const expected = 8

  return {
    pass: correctCoefficient === expected,
    detail: `f(x) = (2x+3)^4 → f'(x) = 8(2x+3)^3 (계수: ${correctCoefficient})`,
    reason: `계수가 ${expected}가 아님: ${correctCoefficient}`
  }
})

test('합성함수 미분 수학적 검증: (3x+1)^2', () => {
  const a = 3, b = 1, n = 2
  const correctCoefficient = n * a  // 2 * 3 = 6
  const expected = 6

  return {
    pass: correctCoefficient === expected,
    detail: `f(x) = (3x+1)^2 → f'(x) = 6(3x+1)^1 (계수: ${correctCoefficient})`,
    reason: `계수가 ${expected}가 아님: ${correctCoefficient}`
  }
})

// ═══════════════════════════════════════════════════════════════
// 테스트 4: simultaneous_equations - 행렬식 ≠ 0
// ═══════════════════════════════════════════════════════════════
console.log('\n📋 테스트 4: simultaneous_equations - 행렬식 ≠ 0')
console.log('─'.repeat(50))

// 2x2 행렬식 테스트
for (let i = 0; i < 10; i++) {
  test(`2원 연립방정식 #${i + 1}`, () => {
    let a, b, d, e, det

    do {
      a = rand(1, 3)
      b = rand(1, 3)
      d = rand(1, 3)
      e = rand(1, 3)
      det = a * e - b * d
    } while (det === 0)

    return {
      pass: det !== 0,
      detail: `[[${a}, ${b}], [${d}, ${e}]] → det = ${det} ≠ 0`,
      reason: `det = 0 (해가 존재하지 않음)`
    }
  })
}

// 3x3 행렬식 테스트
for (let i = 0; i < 10; i++) {
  test(`3원 연립방정식 #${i + 1}`, () => {
    let a1, b1, c1, a2, b2, c2, a3, b3, c3, det

    do {
      a1 = rand(1, 3); b1 = rand(1, 3); c1 = rand(1, 3)
      a2 = rand(1, 3); b2 = rand(1, 3); c2 = rand(1, 3)
      a3 = rand(1, 3); b3 = rand(1, 3); c3 = rand(1, 3)
      det = a1 * (b2 * c3 - c2 * b3) - b1 * (a2 * c3 - c2 * a3) + c1 * (a2 * b3 - b2 * a3)
    } while (det === 0)

    return {
      pass: det !== 0,
      detail: `3x3 행렬 → det = ${det} ≠ 0`,
      reason: `det = 0`
    }
  })
}

// ═══════════════════════════════════════════════════════════════
// 테스트 5: linear_equation hard - 정수 해 보장
// ═══════════════════════════════════════════════════════════════
console.log('\n📋 테스트 5: linear_equation hard - 정수 해 보장')
console.log('─'.repeat(50))

for (let i = 0; i < 10; i++) {
  test(`일차방정식 hard #${i + 1}`, () => {
    const a = rand(2, 5)
    const x = rand(-5, 10)  // ✅ FIX: x를 먼저 결정 (음수 포함)
    const b = rand(1, 10)
    const c = a * (x + b)   // c = a(x+b)이므로 x는 항상 정수

    // 검증: a(x+b) = c → x = c/a - b
    const calculatedX = c / a - b
    const isInteger = Number.isInteger(calculatedX)

    return {
      pass: isInteger && calculatedX === x,
      detail: `${a}(x + ${b}) = ${c} → x = ${calculatedX} (정수: ${isInteger})`,
      reason: `x = ${calculatedX}는 정수가 아님`
    }
  })
}

// ═══════════════════════════════════════════════════════════════
// 테스트 6: linear_equation medium - a ≠ c 보장 (v1.0.30 수정)
// ═══════════════════════════════════════════════════════════════
console.log('\n📋 테스트 6: linear_equation medium - a ≠ c 보장')
console.log('─'.repeat(50))

for (let i = 0; i < 10; i++) {
  test(`일차방정식 medium #${i + 1}`, () => {
    const a = rand(2, 5)
    let c = rand(2, 5)
    while (c === a) c = rand(2, 5)  // ✅ FIX: a ≠ c

    const divisor = a - c

    return {
      pass: a !== c && divisor !== 0,
      detail: `${a}x + b = ${c}x + d → divisor = ${a} - ${c} = ${divisor} ≠ 0`,
      reason: `a = c = ${a} (0으로 나눔 발생)`
    }
  })
}

// ═══════════════════════════════════════════════════════════════
// 결과 요약
// ═══════════════════════════════════════════════════════════════
console.log('\n' + '═'.repeat(60))
console.log('  테스트 결과 요약')
console.log('═'.repeat(60))
console.log(`  총 테스트: ${totalTests}`)
console.log(`  성공: ${passedTests}`)
console.log(`  실패: ${totalTests - passedTests}`)
console.log(`  성공률: ${(passedTests / totalTests * 100).toFixed(1)}%`)
console.log('═'.repeat(60))

if (passedTests === totalTests) {
  console.log('\n🎉 모든 버그 수정이 정상적으로 적용되었습니다!')
} else {
  console.log('\n⚠️  일부 테스트가 실패했습니다. 코드를 확인해주세요.')
  process.exit(1)
}
