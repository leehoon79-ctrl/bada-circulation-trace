import { ArrowLeft, ArrowRight, CircleCheck, Map, Waves } from 'lucide-react';
import { Link } from 'wouter';

const circulationSteps = [
  ['OCEAN', '바다'],
  ['COLLECT', '폐어구 수거'],
  ['SORT', '선별'],
  ['CLEAN', '세척'],
  ['RECYCLE', '재생원료화'],
  ['MAKE', '소재 생산'],
  ['PRODUCT', '제품 생산'],
  ['VERIFY', 'TRACE & VERIFY'],
];

export default function InfoPage() {
  return (
    <div className="page-wrap">
      <div className="page-kicker"><Link href="/" className="button-quiet min-h-9 px-3 text-xs"><ArrowLeft size={15} /> 홈으로</Link><span className="eyebrow">ABOUT / INFO</span></div>
      <section className="trace-intro compact">
        <div className="section-mark"><Waves size={17} /></div>
        <p className="eyebrow mt-5">ABOUT BADA CIRCULATION</p>
        <h1 className="mt-2 text-[clamp(2rem,8vw,3.4rem)] font-extrabold leading-[1.08] tracking-[-.07em]">바다에서 시작된<br /><span className="text-[hsl(var(--ring))]">자원의 여정을 기록합니다.</span></h1>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">바다순환은 폐어구를 새로운 자원으로 연결하는 폐어구 자원순환 전주기 이력 추적 플랫폼입니다.</p>
      </section>
      <section className="panel mt-8 p-5 sm:p-7" aria-labelledby="map-title">
        <div className="flex items-center gap-3"><span className="section-mark small"><Map size={16} /></span><div><p className="eyebrow">CIRCULATION MAP</p><h2 id="map-title" className="mt-1 text-xl font-extrabold">순환 흐름</h2></div></div>
        <div className="circulation-map mt-6">
          {circulationSteps.map(([english, korean], index) => (
            <div key={english} className="circulation-step">
              <span className="circulation-node">{index === circulationSteps.length - 1 ? <CircleCheck size={17} /> : String(index + 1).padStart(2, '0')}</span>
              <span><strong>{korean}</strong><small>{english}</small></span>
              {index < circulationSteps.length - 1 && <ArrowRight size={15} className="circulation-arrow" />}
            </div>
          ))}
        </div>
      </section>
      <section className="mt-8 grid gap-3 sm:grid-cols-3">
        <div className="info-principle"><span>01</span><strong>COLLECT</strong><p>현장에서 폐어구를 회수합니다.</p></div>
        <div className="info-principle"><span>02</span><strong>RECYCLE</strong><p>재생원료로 다시 순환시킵니다.</p></div>
        <div className="info-principle"><span>03</span><strong>VERIFY</strong><p>모든 과정을 QR로 확인합니다.</p></div>
      </section>
      <p className="mt-8 text-center font-mono text-[11px] tracking-[.14em] text-muted-foreground">BADA CIRCULATION · 폐어구 자원순환 전주기 이력 추적 플랫폼 · PROTOTYPE DEMO</p>
    </div>
  );
}