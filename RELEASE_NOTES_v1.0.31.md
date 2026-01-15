# MathHelper v1.0.31 Release Notes

**릴리즈 날짜**: 2026-01-15

---

## 🎯 주요 변경 사항

이번 릴리즈는 모의문제 생성기의 **수학적 정확성**을 대폭 개선했습니다.
6개의 버그를 수정하여 생성되는 모든 문제가 정확한 해를 갖도록 보장합니다.

---

## 🐛 버그 수정

### 1. 일차방정식 (Easy/Hard) - 정수 해 보장

**문제**: 랜덤 생성 시 비정수 해가 나올 수 있었음
**해결**: x를 먼저 결정한 후 c = ax + b로 계산하여 항상 정수 해 보장

```
Before: a=3, b=7, c=15 → x = (15-7)/3 = 2.67 ❌
After:  a=3, x=4, b=7 → c = 3×4+7 = 19, x = 4 ✅
```

### 2. 이차방정식 (Easy) - 중복근 방지

**문제**: r1 = r2가 될 수 있어 인수분해가 어려운 문제 생성
**해결**: `while (r2 === r1)` 루프로 두 근이 항상 다르도록 보장

```
Before: r1=3, r2=3 → (x-3)² = x² - 6x + 9 (중복근) ❌
After:  r1=3, r2=5 → (x-3)(x-5) = x² - 8x + 15 (서로 다른 근) ✅
```

### 3. 미적분 (Hard) - 합성함수 미분 공식 수정 ⚠️ CRITICAL

**문제**: 체인룰 계수 계산 오류 (`n × b × a` 대신 `n × a`)
**해결**: 올바른 미분 공식 적용

```
f(x) = (2x + 3)⁴
f'(x) = 4 × 2 × (2x + 3)³ = 8(2x + 3)³ ✅

Before (Wrong): 4 × 3 × 2 = 24 ❌
After (Correct): 4 × 2 = 8 ✅
```

### 4. 연립방정식 - 행렬식 ≠ 0 보장

**문제**: 행렬식이 0이 되면 해가 없거나 무한대
**해결**: `do-while (det === 0)` 루프로 유일해 존재 보장

```
2x2: det = ae - bd ≠ 0
3x3: det = a₁(b₂c₃ - c₂b₃) - b₁(a₂c₃ - c₂a₃) + c₁(a₂b₃ - b₂a₃) ≠ 0
```

### 5. 일차방정식 (Medium) - 0으로 나눔 방지

**문제**: ax + b = cx + d에서 a = c이면 0으로 나눔 발생
**해결**: `while (c === a)` 루프로 a ≠ c 보장

```
Before: 3x + 5 = 3x + 7 → divisor = 0 ❌
After:  3x + 5 = 5x + 7 → divisor = -2 ✅
```

### 6. 극한 계산 - 정밀도 향상

**문제**: 단일 epsilon으로 부정확한 근사값
**해결**: Richardson Extrapolation 방식으로 다중 epsilon 검사

```
Before: ε = 1e-6 (단일)
After:  ε = [1e-4, 1e-6, 1e-8, 1e-10] (다중 수렴 검사)
```

---

## ✅ 테스트 결과

| 테스트 항목 | 횟수 | 결과 |
|-------------|------|------|
| 일차방정식 easy 정수 해 | 10회 | ✅ PASS |
| 이차방정식 easy 중복근 방지 | 10회 | ✅ PASS |
| 합성함수 미분 공식 | 12회 | ✅ PASS |
| 2원 연립방정식 det ≠ 0 | 10회 | ✅ PASS |
| 3원 연립방정식 det ≠ 0 | 10회 | ✅ PASS |
| 일차방정식 hard 정수 해 | 10회 | ✅ PASS |
| 일차방정식 medium a ≠ c | 10회 | ✅ PASS |
| **총계** | **72회** | **100% PASS** |

---

## 📦 다운로드

| 플랫폼 | 파일명 | 크기 |
|--------|--------|------|
| Windows (Portable) | `MathHelper-v1.0.31-Windows-Portable.zip` | 106 MB |
| Linux (tar.gz) | `math-helper-gui-1.0.31.tar.gz` | 98 MB |
| Linux (deb) | `math-helper-gui_1.0.31_amd64.deb` | 72 MB |

---

## 🔄 업그레이드 방법

### Windows
1. 기존 폴더 삭제 (설정 파일은 유지됨)
2. 새 버전 압축 해제
3. `MathHelper.exe` 실행

### Linux (deb)
```bash
sudo dpkg -i math-helper-gui_1.0.31_amd64.deb
```

### Linux (tar.gz)
```bash
tar -xzf math-helper-gui-1.0.31.tar.gz
./math-helper-gui-1.0.31/math-helper-gui
```

---

## 📋 변경된 파일

- `package.json` - 버전 1.0.30 → 1.0.31
- `src/components/ProblemGenerator.tsx` - 5개 버그 수정
- `src/utils/nerdamerOps.ts` - 극한 정밀도 향상

---

## 🙏 기여자

- Bug fixes & testing: Claude Opus 4.5

---

**Full Changelog**: v1.0.30...v1.0.31
