# 바다순환 — 폐어구 재활용 이력 추적

폐어구 QR 코드를 스캔해 수거부터 최종 검증까지 전주기 재활용 이력과 ESG 정보를 확인하는 모바일 웹 앱입니다.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/recycling-trace/src/` — 한글 모바일 웹 화면과 QR 스캐너
- `artifacts/api-server/src/routes/recycling.ts` — 제품·이력·현황 API
- `lib/db/src/schema/recycling.ts` — PostgreSQL 제품/8단계 이력 스키마
- `lib/db/src/seed.ts` — 30개 샘플 제품과 240개 단계 시드
- `lib/api-spec/openapi.yaml` — 재활용 도메인 API 계약의 원본

## Architecture decisions

- QR 코드는 제품의 고유 식별자이며, 제품 상세 조회 시 8단계 이력을 별도 테이블에서 조합합니다.
- QR 카메라 인식은 브라우저에서 `html5-qrcode`를 사용하고, 권한 거부·지원 불가 상황에는 수동 입력을 제공합니다.
- 재활용 요약과 목록은 생성된 API 훅을 통해 PostgreSQL 데이터와 연결합니다.

## Product

- 카메라 QR 스캔과 코드 직접 입력
- 제품 기본정보, 검증 완료 상태, 재활용률, ESG 인증 요약
- 수거·운반·선별·세척·파쇄·재생원료화·가공·최종 검증의 수직 타임라인

## User preferences

- 모든 화면 텍스트와 UI는 한글로 표시합니다.

## Gotchas

- API 계약을 변경하면 `pnpm --filter @workspace/api-spec run codegen`을 먼저 실행해야 합니다.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
