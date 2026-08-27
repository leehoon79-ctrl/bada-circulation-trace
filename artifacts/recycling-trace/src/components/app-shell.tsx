import { Anchor, CircleHelp, ScanLine, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useHealthCheck } from '@workspace/api-client-react';

export function AppShell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [showHelp, setShowHelp] = useState(false);
  const { data: health, isError } = useHealthCheck();
  const isHome = location === '/';

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link href="/" className="flex items-center gap-3" data-testid="link-home">
          <span className="brand-mark" aria-hidden="true"><Anchor size={18} strokeWidth={2.4} /></span>
          <span>
            <span className="brand-name block text-[16px]">바다순환</span>
            <span className="eyebrow block mt-0.5">수거 · 이력</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className={`h-1.5 w-1.5 rounded-full ${isError ? 'bg-destructive' : 'bg-[hsl(var(--secondary))]'}`} />
            {isError ? '연결 확인 필요' : health ? '기록소 연결됨' : '기록소 확인 중'}
          </span>
          {!isHome && (
            <Link href="/" className="button-quiet min-h-9 px-3 text-xs" data-testid="link-scan-home">
              <ScanLine size={15} /> 새로 스캔
            </Link>
          )}
          <button className="button-quiet min-h-9 w-9 p-0" aria-label="도움말" onClick={() => setShowHelp((current) => !current)} data-testid="button-help">
            <CircleHelp size={17} />
          </button>
        </div>
        {showHelp && <div className="panel absolute right-5 top-[58px] z-30 w-[260px] p-4 text-xs shadow-lg sm:right-8" role="dialog" aria-label="도움말"><p className="font-bold">현장 확인 안내</p><p className="mt-2 leading-5 text-muted-foreground">QR 표식을 스캔하면 수거부터 재생 원료까지 모든 이동 기록을 확인할 수 있습니다.</p><button className="button-quiet mt-3 min-h-8 w-full text-[11px]" onClick={() => setShowHelp(false)} data-testid="button-close-help">확인</button></div>}
      </header>
      <main>{children}</main>
      <footer className="mx-auto flex w-full max-w-[980px] items-center justify-between border-t border-border px-5 py-5 text-[11px] text-muted-foreground sm:px-8">
        <span>현장 기록의 처음부터 끝까지</span>
        <span className="mono">v1.0 / 국내 기록소</span>
      </footer>
      <span className="sr-only" aria-live="polite">현장 이력 추적 화면</span>
      <span className="sr-only"><ShieldCheck /></span>
    </div>
  );
}