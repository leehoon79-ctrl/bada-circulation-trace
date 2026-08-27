import { ArrowLeft, Check, CheckCircle2, Clipboard, FileCheck2, Info, MapPin, Recycle, ShieldCheck, Tag } from 'lucide-react';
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
  return <div><p className="data-label">{label}</p><p className={`mt-1 data-value ${mono ? 'mono text-[13px]' : ''}`}>{value}</p></div>;
}

export default function ProductDetail() {
  const [copied, setCopied] = useState(false);
  const params = useParams<{ qrCode?: string }>();
  const qrCode = decodeURIComponent(params.qrCode ?? '');
  const { data: product, isLoading, isError, refetch } = useGetRecyclingProduct(qrCode, { query: { queryKey: getGetRecyclingProductQueryKey(qrCode), enabled: Boolean(qrCode) } });

  if (isLoading) return <ProductSkeleton />;
  if (isError || !product) return <ProductError qrCode={qrCode} onRetry={() => void refetch()} />;

  return (
    <div className="page-wrap">
      <div className="mb-6 flex items-center justify-between pt-5 sm:pt-8">
        <Link href="/" className="button-quiet min-h-9 px-3 text-xs" data-testid="link-back-home"><ArrowLeft size={15} /> 목록으로</Link>
        <span className="eyebrow">이력 기록 / {String(product.id).padStart(4, '0')}</span>
      </div>
      <section className="relative overflow-hidden rounded-[22px] bg-[hsl(var(--primary))] p-6 text-[hsl(var(--primary-foreground))] sm:p-9">
        <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full border-[30px] border-[hsl(var(--secondary)/.14)]" />
        <div className="absolute bottom-[-80px] right-[18%] h-44 w-44 rounded-full border border-[hsl(var(--secondary)/.18)]" />
        <div className="relative">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><p className="eyebrow text-[hsl(var(--secondary))]">검증된 제품</p><h1 className="mt-3 text-[clamp(1.8rem,6vw,3.2rem)] font-extrabold tracking-[-.07em]">{product.productName}</h1><p className="mt-2 text-sm text-[hsl(var(--primary-foreground)/.65)]">{product.material} · {product.sourceType}</p></div>
            <span className={product.verified ? 'status-verified' : 'status-unverified'}>{product.verified ? <CheckCircle2 size={14} /> : <Info size={14} />}{product.verified ? '검증 완료' : '검증 대기'}</span>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-5 border-t border-[hsl(var(--primary-foreground)/.15)] pt-5 sm:grid-cols-4">
            <div><p className="data-label text-[hsl(var(--primary-foreground)/.55)]">최종 중량</p><p className="mt-1 text-[20px] font-bold">{product.finalWeightKg.toLocaleString('ko-KR')} <span className="text-xs font-medium opacity-60">kg</span></p></div>
            <div><p className="data-label text-[hsl(var(--primary-foreground)/.55)]">순환율</p><p className="mt-1 text-[20px] font-bold text-[hsl(var(--secondary))]">{product.recyclingRate}<span className="text-xs font-medium opacity-60">%</span></p></div>
            <div><p className="data-label text-[hsl(var(--primary-foreground)/.55)]">회수 지역</p><p className="mt-1 truncate text-sm font-bold">{product.sourceRegion}</p></div>
            <div><p className="data-label text-[hsl(var(--primary-foreground)/.55)]">검증 일자</p><p className="mt-1 text-sm font-bold">{formatDate(product.verifiedAt)}</p></div>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-5 sm:grid-cols-[1.1fr_.9fr]">
        <div className="panel p-5 sm:p-6">
          <div className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--muted))] text-[hsl(var(--ring))]"><Recycle size={17} /></div><div><p className="eyebrow">제품 식별</p><h2 className="mt-0.5 text-[17px] font-bold">제품 기본 정보</h2></div></div>
          <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-5"><DetailItem label="QR 코드" value={product.qrCode} mono /><DetailItem label="원재료" value={product.material} /><DetailItem label="수거 유형" value={product.sourceType} /><DetailItem label="최초 중량" value={`${product.initialWeightKg.toLocaleString('ko-KR')} kg`} /><DetailItem label="회수 지역" value={product.sourceRegion} /><DetailItem label="최종 중량" value={`${product.finalWeightKg.toLocaleString('ko-KR')} kg`} /></div>
          <div className="mt-6 flex items-center gap-2 rounded-xl bg-[hsl(var(--muted)/.7)] px-3 py-3 text-xs text-muted-foreground"><MapPin size={14} className="shrink-0 text-[hsl(var(--ring))]" /> 전체 기록의 위치 정보는 현장 확인 시점 기준입니다.</div>
        </div>
        <div className="panel p-5 sm:p-6">
          <div className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--muted))] text-[hsl(var(--ring))]"><FileCheck2 size={17} /></div><div><p className="eyebrow">신뢰 확인</p><h2 className="mt-0.5 text-[17px] font-bold">검증 및 인증</h2></div></div>
          <div className="mt-6 space-y-4"><DetailItem label="검증 기관" value={product.verificationAgency} /><DetailItem label="검증 일자" value={formatDate(product.verifiedAt)} /></div>
          <div className="mt-6 border-t border-border pt-4"><p className="data-label">ESG 인증</p><div className="mt-2 flex flex-wrap gap-2">{product.esgCertifications.length ? product.esgCertifications.map((certification) => <span key={certification} className="inline-flex items-center gap-1.5 rounded-full bg-[hsl(var(--secondary)/.35)] px-3 py-1.5 text-xs font-bold text-[hsl(var(--primary))]"><Tag size={12} />{certification}</span>) : <span className="text-xs text-muted-foreground">등록된 인증이 없습니다</span>}</div></div>
          <button className="button-quiet mt-6 w-full text-xs" onClick={() => { void navigator.clipboard?.writeText(product.qrCode); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }} data-testid="button-copy-qr"><Clipboard size={14} /> {copied ? '복사 완료' : 'QR 코드 복사'}</button>
        </div>
      </section>

      <section className="panel mt-6 p-5 sm:p-7" aria-labelledby="timeline-title">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">인계 기록</p><h2 id="timeline-title" className="mt-1 text-[22px] font-bold tracking-[-.05em]">순환 여정 <span className="ml-1 text-sm font-medium text-muted-foreground">{product.stages.length}단계</span></h2></div><span className="inline-flex items-center gap-1.5 text-xs text-[hsl(var(--ring))]"><ShieldCheck size={14} /> 모든 단계 기록됨</span></div>
        {product.stages.length ? <TraceTimeline stages={product.stages} /> : <div className="py-10 text-center text-sm text-muted-foreground">아직 등록된 순환 단계가 없습니다.</div>}
      </section>
      <p className="mt-5 flex items-center justify-center gap-2 text-center text-[11px] text-muted-foreground"><Check size={13} className="text-[hsl(var(--ring))]" /> 이 기록은 바다순환 검증 원장에 저장된 현장 데이터입니다.</p>
    </div>
  );
}

function ProductSkeleton() {
  return <div className="page-wrap"><div className="skeleton mt-8 h-9 w-24" /><div className="skeleton mt-6 h-[270px] w-full rounded-[22px]" /><div className="mt-6 grid gap-5 sm:grid-cols-2"><div className="skeleton h-72 w-full rounded-[20px]" /><div className="skeleton h-72 w-full rounded-[20px]" /></div><div className="skeleton mt-6 h-96 w-full rounded-[20px]" /></div>;
}

function ProductError({ qrCode, onRetry }: { qrCode: string; onRetry: () => void }) {
  return <div className="page-wrap"><div className="mx-auto max-w-[560px] pt-20 text-center"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[hsl(var(--accent)/.35)] text-[hsl(var(--accent-foreground))]"><Info size={28} /></div><p className="eyebrow mt-6">기록 없음</p><h1 className="mt-2 text-2xl font-extrabold tracking-[-.06em]">이 제품을 찾을 수 없습니다</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">입력한 코드가 정확한지 확인하거나, 현장에서 QR 표식을 다시 스캔해 주세요.</p><p className="mono mt-4 text-xs text-muted-foreground">{qrCode || '코드 없음'}</p><div className="mt-7 flex justify-center gap-2"><button className="button-quiet text-xs" onClick={onRetry} data-testid="button-retry-product">다시 확인</button><Link href="/" className="button-primary text-xs" data-testid="link-return-scan"><ShieldCheck size={14} /> 새로 스캔</Link></div></div></div>;
}