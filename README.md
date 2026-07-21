# 핫한 디저트 가게 "오늘의 주문"

오늘 판매하는 메뉴를 보여주고, 회원가입한 손님이 메뉴를 담아 주문하면 손님은 "내 주문"에서 자기 주문 상태를, 사장은 관리 화면에서 전체 주문을 확인하는 서비스. React 기초 학습용 실습 프로젝트입니다.

> 오늘 만든 디저트, 오늘 받는 즐거움

## 기술 스택

- Vite + React (JavaScript, `.jsx`)
- Tailwind CSS v4 + shadcn/ui (style: `base-nova`, primitives: `@base-ui/react`)
- Supabase (Auth + Postgres, RLS로 권한 처리)
- react-router-dom (클라이언트 라우팅)

## 시작하기

```bash
npm install
cp .env.local.example .env.local   # 값을 채운 뒤
npm run dev
```

`.env.local`에 필요한 값:

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

## 라우트 / 페이지

| 경로 | 파일 | 설명 |
|---|---|---|
| `/` | `src/pages/OrderPage.jsx` | 메뉴 목록 + 장바구니 + 주문서. 비로그인 시 "로그인하고 주문하기" 클릭하면 `/auth`로 이동 |
| `/auth` | `src/pages/AuthPage.jsx` | shadcn Tabs로 로그인 / 회원가입 전환 |
| `/my` | `src/pages/MyOrdersPage.jsx` | 로그인한 사용자의 주문 내역 (최신순) |
| `/admin` | `src/pages/AdminPage.jsx` | 사장 전체 주문 관리 — 아직 미구현 (스텁) |

메뉴 데이터는 DB가 아니라 `src/data/menu.js`에 하드코딩되어 있습니다 (메뉴 관리 화면 없음).

## 인증 / 세션 관리

- `src/lib/supabase.js` — `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`로 Supabase 클라이언트 생성
- `src/context/AuthContext.jsx` — 앱 전체에 세션을 공급하는 `AuthProvider` + `useAuth()` 훅
  - 마운트 시 `supabase.auth.getSession()`으로 초기 세션 로드
  - `supabase.auth.onAuthStateChange()`로 로그인/로그아웃/토큰 갱신을 자동 반영
- `AuthPage.jsx`에서 `signUp` / `signInWithPassword`로 회원가입·로그인, 성공 시 `/`로 이동, 실패 시 에러 메시지 표시
- 비밀번호는 Supabase Auth 메서드로만 처리 — 직접 저장·비교하는 코드 없음, `service_role` key 미사용

## 데이터 모델 — `orders` 테이블

`supabase/sql/001_create_orders.sql`

| 컬럼 | 타입 | 제약 |
|---|---|---|
| `id` | bigint | PK, identity |
| `user_id` | uuid | NOT NULL, FK → `auth.users(id)` |
| `pickup_time` | text | NOT NULL |
| `items` | text | NOT NULL — 예: `크루아상 x2, 쑥라떼 x1` |
| `total_price` | int8 | NOT NULL |
| `status` | text | NOT NULL, 기본값 `'접수'`, `check (status in ('접수','완료'))` |
| `created_at` | timestamptz | NOT NULL, 기본값 `now()` |

## 권한 — Row Level Security

역할은 `profiles.role` 컬럼으로 손님(기본값)/사장 둘만 존재하며, 사장 승격은 UI 경로 없이 Supabase에서 수동 SQL로만 이루어집니다. 화면에서 버튼·라우트를 숨기는 것이 아니라 **RLS 정책이 직접 강제**합니다.

| 정책 | 파일 | 내용 |
|---|---|---|
| RLS 활성화 | `001_create_orders.sql` | `alter table orders enable row level security` |
| `orders_insert_own` | `002_orders_insert_policy.sql` | `authenticated` 역할이 `auth.uid() = user_id`인 행만 INSERT 가능 (다른 사람 명의 주문 생성 불가) |
| `orders_select_own` | `003_orders_select_policy.sql` | `authenticated` 역할이 `auth.uid() = user_id`인 행만 SELECT 가능 (내 주문만 조회) |

아직 없음: 사장의 전체 조회(SELECT) 정책, UPDATE(완료 처리)·DELETE 정책 — `AdminPage.jsx` 구현과 함께 추가 예정.

## 디자인

- `src/index.css`에서 shadcn 테마 변수(`--primary`, `--background` 등)로 색상을 관리 — 현재 블루 톤
- 간격은 8px 배수 체계(`gap-2`, `gap-4`, `gap-6`, `gap-8` 등)로 통일, 반응형 브레이크포인트(`sm:`, `lg:`)로 좌우 패딩 단계적 확장
- `--radius: 0.35rem`으로 각진 모서리

## 만들지 않는 것 (범위 제외)

- 결제 기능, 소셜 로그인, 비밀번호 찾기/변경
- 메뉴 관리 화면, 재고/품절 관리
