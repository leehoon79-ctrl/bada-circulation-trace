import { ArrowLeft, Check, CheckCircle2, Clipboard, FileCheck2, Info, MapPin, Recycle, ShieldAlert, Tag } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'wouter';
import { useGetRecyclingProduct, getGetRecyclingProductQueryKey } from '@workspace/api-client-react';
import { TraceTimeline } from '@/components/trace-timeline';

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
}

function DetailItem({ label, value, mono = false }: { label: string; value: string | number; mono?: boolean }) {
  return <div><p className="data-label">{label}</p><p className={`mt-1 data-value ${mono ? 'mono text-[13px]' : ''}`}>{value || '미입력'}</p></div>;
}

const statusMeta = {
  verified: { label: '검증 완료', english: 'VERIFIED', icon: CheckCircle2 },
  hold: { label: '검증 보류', english: 'VERIFICATION HOLD', icon: ShieldAlert },
  unverified: { label: '미검증', english: 'NOT VERIFIED', icon: Info },
} as const;

export default function ProductDetail() {
  const [copied, setCopied] = useState(false);
  const params = useParams<{ qrCode?: string }>();
  const qrCode = decodeURIComponent(params.qrCode ?? '');
  const { data: product, isLoading, isError, refetch } = useGetRecyclingProduct(qrCode, { query: { queryKey: getGetRecyclingProductQueryKey(qrCode), enabled: Boolean(qrCode) } });

  if (isLoading) return <ProductSkeleton />;
  if (isError || !product) return <ProductError qrCode={qrCode} onRetry={() => void refetch()} />;

  const status = statusMeta[product.verificationStatus];
  const StatusIcon = status.icon;
  const isVerified = product.verificationStatus === 'verified';
  const statusDate = formatDate(product.verifiedAt);

  return (
    <div className="page-wrap">
      <div className="page-kicker"><Link href="/" className="button-quiet min-h-9 px-3 text-xs" data-testid="link-back-home"><ArrowLeft size={15} /> 목록으로</Link><span className="eyebrow">TRACE RESULT / {String(product.id).padStart(4, '0')}</span></div>
      <section className={`result-hero ${product.verificationStatus}`}>
        <div className="result-hero-lines" aria-hidden="true" />
        <div className="relative">
          <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="eyebrow text-[hsl(var(--secondary))]">BADA CIRCULATION</p><p className="mt-2 text-xs font-mono tracking-[.12em] opacity-60">TRACE RESULT</p><h1 className="mt-3 text-[clamp(1.8rem,6vw,3.2rem)] font-extrabold tracking-[-.07em]">{product.productName}</h1><p className="mt-2 text-sm opacity-65">{product.material} · {product.sourceType}</p></div><span className={`status-verified ${product.verificationStatus !== 'verified' ? 'status-alert' : ''}`}><StatusIcon size={14} />{status.label}</span></div>
          <div className="mt-8 grid grid-cols-2 gap-5 border-t border-[hsl(var(--primary-foreground)/.15)] pt-5 sm:grid-cols-4">
            <div><p className="data-label text-[hsl(var(--primary-foreground)/.55)]">재활용 비율</p><p className="result-rate">{product.recyclingRate}<span>%</span></p><p className="result-rate-caption">RECYCLED CONTENT</p></div>
            <div><p className="data-label text-[hsl(var(--primary-foreground)/.55)]">최종 중량</p><p className="mt-1 text-[20px] font-bold">{product.finalWeightKg.toLocaleString('ko-KR')} <span className="text-xs font-medium opacity-60">kg</span></p></div>
            <div><p className="data-label text-[hsl(var(--primary-foreground)/.55)]">Product LOT</p><p className="mono mt-2 truncate text-xs font-bold">{product.productLot || '미입력'}</p></div>
            <div><p className="data-label text-[hsl(var(--primary-foreground)/.55)]">Material Batch</p><p className="mono mt-2 truncate text-xs font-bold">{product.materialBatch || '미입력'}</p></div>
          </div>
        </div>
      </section>

      <section className={`verification-banner ${product.verificationStatus}`} aria-label="검증 상태">
        <div className={`verification-seal ${product.verificationStatus}`}><StatusIcon size={24} /></div>
        <div className="min-w-0 flex-1"><p className="eyebrow">{status.english}</p><h2 className="mt-1 text-lg font-extrabold">{status.label}</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">{product.verificationMessage}</p></div>
        <span className="hidden text-right text-xs text-muted-foreground sm:block"><span className="block">확인 일자</span><strong className="mt-1 block text-foreground">{statusDate}</strong></span>
      </section>

      {product.verificationStatus !== 'verified' && (
        <section className={`alert-panel ${product.verificationStatus}`} aria-labelledby="alert-title">
          <div className="flex items-start gap-3"><StatusIcon size={19} className="mt-0.5 shrink-0" /><div className="min-w-0"><h2 id="alert-title" className="font-extrabold">{product.verificationStatus === 'hold' ? '확인이 필요한 데이터' : '확인 필요'}</h2><p className="mt-1 text-sm leading-6">{product.verificationMessage}</p>{product.anomalyStage && <p className="mt-3 rounded-lg bg-white/50 px-3 py-2 text-xs font-bold">문제 단계 · {product.anomalyStage}<br /><span className="mt-1 block font-normal">{product.anomalyMessage}</span></p>}{product.missingItems.length > 0 && <div className="mt-3"><p className="text-xs font-bold">누락된 항목</p><ul className="mt-2 flex flex-wrap gap-2">{product.missingItems.map((item) => <li key={item} className="rounded-full bg-white/55 px-2.5 py-1 text-xs">{item}</li>)}</ul></div>}</div></div>
        </section>
      )}

      <section className="trace-status-panel" aria-labelledby="trace-status-title">
        <div className="flex items-center justify-between"><div><p className="eyebrow">TRACE STATUS</p><h2 id="trace-status-title" className="mt-1 text-lg font-extrabold">전주기 이력</h2></div><span className="mono text-sm font-bold">{product.stages.length} / 8 단계 확인</span></div>
        <div className="trace-status-grid mt-5"><div><span>LOT 연결</span><strong className={product.productLot ? 'ok' : 'bad'}>{product.productLot ? '✓ 정상' : '확인 필요'}</strong></div><div><span>BATCH 연결</span><strong className={product.materialBatch ? 'ok' : 'bad'}>{product.materialBatch ? '✓ 정상' : '확인 필요'}</strong></div><div><span>데이터 정합성</span><strong className={isVerified ? 'ok' : 'bad'}>{isVerified ? '✓ 정상' : '확인 필요'}</strong></div></div>
        <a href="#material-journey" className="button-quiet mt-5 w-full text-xs" data-testid="link-view-journey">전주기 이력 보기 <ArrowLeft size={14} className="rotate-[-45deg]" /></a>
      </section>

      <section className="mt-6 grid gap-5 sm:grid-cols-[1.1fr_.9fr]">
        <div className="panel p-5 sm:p-6"><div className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--muted))] text-[hsl(var(--ring))]"><Recycle size={17} /></div><div><p className="eyebrow">TRACE IDENTITY</p><h2 className="mt-0.5 text-[17px] font-bold">제품 기본 정보</h2></div></div><div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-5"><DetailItem label="QR ID" value={product.qrCode} mono /><DetailItem label="제품 LOT" value={product.productLot} mono /><DetailItem label="원료 출처" value={product.material} /><DetailItem label="Material Batch" value={product.materialBatch} mono /><DetailItem label="최초 중량" value={`${product.initialWeightKg.toLocaleString('ko-KR')} kg`} /><DetailItem label="최종 중량" value={`${product.finalWeightKg.toLocaleString('ko-KR')} kg`} /><DetailItem label="회수 지역" value={product.sourceRegion} /><DetailItem label="확인 일자" value={statusDate} /></div><div className="mt-6 flex items-center gap-2 rounded-xl bg-[hsl(var(--muted)/.7)] px-3 py-3 text-xs text-muted-foreground"><MapPin size={14} className="shrink-0 text-[hsl(var(--ring))]" /> 전체 기록의 위치 정보는 현장 확인 시점 기준입니다.</div></div>
        <div className="panel p-5 sm:p-6"><div className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--muted))] text-[hsl(var(--ring))]"><FileCheck2 size={17} /></div><div><p className="eyebrow">CERTIFICATION</p><h2 className="mt-0.5 text-[17px] font-bold">인증 정보</h2></div></div><div className="mt-6 space-y-4"><DetailItem label="인증 기관" value={product.verificationAgency} /><DetailItem label="인증 일자" value={statusDate} /><DetailItem label="인증 상태" value={status.label} /></div><div className="mt-6 border-t border-border pt-4"><p className="data-label">인증명</p><div className="mt-2 flex flex-wrap gap-2">{product.esgCertifications.map((certification) => <span key={certification} className="inline-flex items-center gap-1.5 rounded-full bg-[hsl(var(--secondary)/.35)] px-3 py-1.5 text-xs font-bold text-[hsl(var(--primary))]"><Tag size={12} />{certification}</span>)}</div><p className="mt-4 text-[11px] leading-5 text-muted-foreground">본 화면의 인증 정보는 사업 제안용 DEMO / PROTOTYPE 데이터입니다.</p></div><button className="button-quiet mt-5 w-full text-xs" onClick={() => { void navigator.clipboard?.writeText(product.qrCode); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }} data-testid="button-copy-qr"><Clipboard size={14} /> {copied ? '복사 완료' : 'QR ID 복사'}</button></div>
      </section>

      <section className="recycling-panel mt-6" aria-labelledby="recycling-title"><div><p className="eyebrow text-[hsl(var(--secondary))]">RECYCLING MATERIAL</p><h2 id="recycling-title" className="mt-2 text-xl font-extrabold">다시 흐르는 원료</h2><p className="mt-2 max-w-[380px] text-xs leading-5 text-[hsl(var(--primary-foreground)/.65)]">원료의 시작부터 제품까지 확인할 수 있습니다.</p></div><div className="recycling-rate"><strong>{product.recyclingRate}<small>%</small></strong><span>RECYCLED CONTENT</span></div><div className="recycling-details"><DetailItem label="원료 출처" value="폐어구 재생원료" /><DetailItem label="재생원료 생산량" value={`${product.finalWeightKg.toLocaleString('ko-KR')} kg`} /><DetailItem label="Material Batch" value={product.materialBatch} mono /><DetailItem label="적용 제품" value={product.productLot} mono /></div></section>

      <section id="material-journey" className="panel mt-6 p-5 sm:p-7" aria-labelledby="timeline-title"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">MATERIAL JOURNEY</p><h2 id="timeline-title" className="mt-1 text-[22px] font-extrabold tracking-[-.05em]">전주기 이력</h2><p className="mt-2 text-xs text-muted-foreground">폐어구가 재생원료와 제품으로 이어지는 과정</p></div><span className={`inline-flex items-center gap-1.5 text-xs ${isVerified ? 'text-[hsl(var(--ring))]' : 'text-[hsl(var(--accent-foreground))]'}`}><StatusIcon size={14} /> {product.stages.length} / 8 단계 확인</span></div>{product.stages.length ? <TraceTimeline stages={product.stages} /> : <div className="py-10 text-center text-sm text-muted-foreground">아직 등록된 순환 단계가 없습니다.</div>}</section>
      <p className="mt-5 flex items-center justify-center gap-2 text-center text-[11px] text-muted-foreground"><Check size={13} className="text-[hsl(var(--ring))]" /> 이 화면은 사업 제안용 바다순환 검증 원장 DEMO입니다.</p>
    </div>
  );
}

function ProductSkeleton() {
  return <div className="page-wrap"><div className="skeleton mt-8 h-9 w-24" /><div className="skeleton mt-6 h-[310px] w-full rounded-[22px]" /><div className="skeleton mt-5 h-24 w-full rounded-[16px]" /><div className="mt-6 grid gap-5 sm:grid-cols-2"><div className="skeleton h-80 w-full rounded-[20px]" /><div className="skeleton h-80 w-full rounded-[20px]" /></div><div className="skeleton mt-6 h-96 w-full rounded-[20px]" /></div>;
}

function ProductError({ qrCode, onRetry }: { qrCode: string; onRetry: () => void }) {
  return <div className="page-wrap"><div className="mx-auto max-w-[560px] pt-20 text-center"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[hsl(var(--accent)/.35)] text-[hsl(var(--accent-foreground))]"><Info size={28} /></div><p className="eyebrow mt-6">TRACE NOT FOUND</p><h1 className="mt-2 text-2xl font-extrabold tracking-[-.06em]">이 제품을 찾을 수 없습니다</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">입력한 QR ID가 정확한지 확인하거나, 현장에서 표식을 다시 스캔해 주세요.</p><p className="mono mt-4 text-xs text-muted-foreground">{qrCode || 'QR ID 없음'}</p><div className="mt-7 flex justify-center gap-2"><button className="button-quiet text-xs" onClick={onRetry} data-testid="button-retry-product">다시 확인</button><Link href="/trace" className="button-primary text-xs" data-testid="link-return-scan"><ScanLineIcon /> QR 이력 조회</Link></div></div></div>;
}

function ScanLineIcon() {
  return <span className="inline-flex"><FileCheck2 size={14} /></span>;
}