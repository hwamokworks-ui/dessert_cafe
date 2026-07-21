# CLAUDE.md — 핫한 디저트 가게 "오늘의 주문" 서비스

## 프로젝트 개요
React 기초 학습을 위한 실습 프로젝트. 손님이 메뉴를 담아 주문하고,
로그인한 사용자는 본인 주문을 조회할 수 있는 서비스.

## 기술 규칙 (항상 지킬 것)
- Vite + React (.jsx), JavaScript (TypeScript 아님)
- Tailwind CSS + shadcn/ui 사용
- Supabase (Auth + Database) 사용, 백엔드는 Supabase RLS로 처리
- 경로 별칭(@/)은 jsconfig.json + vite.config.js 기준으로 설정

## 범위 규칙
- 회원가입(signUp) + 로그인(signInWithPassword) 모두 구현 — shadcn Tabs로 전환
- 소셜 로그인, 비밀번호 찾기 등은 만들지 않음 (범위 밖)
- 결제 기능 없음 (주문 접수까지만)
- 메뉴는 `src/data/menu.js` 하드코딩 배열 — 메뉴 관리 화면 없음

## 권한 규칙 (항상 지킬 것)
- 역할은 손님/사장 둘뿐, `profiles.role` 컬럼으로 구분 (기본값 "손님", "사장" 승격은 UI 경로 없이 Supabase에서 수동 SQL로만)
- 손님이 남의 주문을 못 보게 막는 것도, 사장만 완료·삭제할 수 있게 막는 것도 전부 RLS 정책이 강제한다 — 화면에서 버튼/라우트를 숨기는 것만으로는 안 됨
  - SELECT: 손님은 `user_id = auth.uid()` 행만, 사장은 전체
  - INSERT: 손님은 `user_id`를 `auth.uid()`로만 (다른 사람 명의 주문 생성 불가)
  - UPDATE/DELETE: 손님은 불가(자기 주문 포함), 사장만 가능
- 자세한 표는 prd.md [회원·권한 설계] 참고

## 브랜드 규칙
- 대표 문구: "오늘 만든 디저트, 오늘 받는 즐거움"
- (톤/색상 등 추가 컨셉은 필요시 채워넣기)

## 코드 스타일
- 컴포넌트 단위로 pages/ 폴더에 분리
- 데이터(메뉴 등)는 data/ 폴더로 분리

## 대화 규칙
- 비밀번호 직접 저장/비교 코드 금지 (Supabase Auth 메서드만 사용)
- service_role key 우회 금지
