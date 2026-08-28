import { ArrowLeft, ScanLine } from 'lucide-react';
import { Link } from 'wouter';
import { ScannerPanel } from '@/components/scanner-panel';

export default function Trace() {
  return (
    <div className="page-wrap">
      <div className="page-kicker">
        <Link href="/" className="button-quiet min-h-9 px-3 text-xs" data-testid="link-trace-back">
          <ArrowLeft size={15} /> 바다순환
        </Link>
        <span className="eyebrow">QR TRACEABILITY</span>
      </div>
      <section className="trace-intro">
        <div className="section-mark"><ScanLine size={17} /></div>
        <p className="eyebrow mt-5">QR TRACE</p>
        <h1 className="mt-2 text-[clamp(2rem,8vw,3.4rem)] font-extrabold leading-[1.08] tracking-[-.07em]">제품 또는 소재에 부착된<br /><span className="text-[hsl(var(--ring))]">QR코드를 스캔해주세요.</span></h1>
        <p className="mt-4 max-w-[560px] text-sm leading-7 text-muted-foreground">수거부터 재생원료와 최종제품까지 하나의 QR로 전주기 이력을 확인합니다.</p>
      </section>
      <div className="mt-7"><ScannerPanel /></div>
    </div>
  );
}