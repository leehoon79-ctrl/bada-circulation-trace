---
name: Zod codegen compatibility
description: Orval's generated Zod schemas may emit APIs unavailable in the workspace-pinned Zod release.
---

When the workspace pins Zod 3.x, Orval can generate `zod.int()` for OpenAPI `integer` schemas even though that function is unavailable. Prefer representing non-critical integer identifiers/counts as OpenAPI `number` until the generator/runtime versions are aligned.

**Why:** Code generation itself succeeds, but the chained library typecheck fails afterward, blocking every downstream package.

**How to apply:** If generated `lib/api-zod/src/generated/api.ts` contains `zod.int()` and the pinned Zod version lacks it, adjust the API contract or explicitly align the generator and Zod versions before regenerating.