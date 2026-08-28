import { useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, CheckCircle2, ChevronRight, Database, Factory, FileCheck2, Layers3, ScanLine, ShieldCheck } from 'lucide-react';
import { Link } from 'wouter';
import { useGetRecyclingSummary, useListRecyclingProducts } from '@workspace/api-client-react';
import type { RecyclingProductSummary } from '@workspace/api-client-react';
import { ScannerPanel } from '@/components/scanner-panel';

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('ko-KR', { month: 'short', day: 'numeric' }).format(date);
}

const statusLabel = { verified: '검증 완료', hold: '검증 보류', unverified: '미검증' } as const;

function ProductRow({ product }: { product: RecyclingProductSummary }) {
  return (
    <Link href={`/product/${encodeURIComponent(product.qrCode)}`} className="group flex items-center gap-3 border-b border-border py-4 last:border-b-0" data-testid={`link-product-${product.id}`}>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${product.verificationStatus === 'hold' ? 'bg-[hsl(var(--accent)/.28)] text-[hsl(var(--accent-foreground))]' : 'bg-[hsl(var(--muted))] text-[hsl(var(--primary))]'}`}>
        {product.verificationStatus === 'verified' ? <CheckCircle2 size={18} /> : <FileCheck2 size={18} />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2"><p className="truncate text-sm font-bold">{product.productName}</p><span className={`status-chip ${product.verificationStatus}`}>{statusLabel[product.verificationStatus]}</span></div>
        <p className="mt-1 truncate text-xs text-muted-foreground">{product.location} · {formatDate(product.verifiedAt)}</p>
      </div>
      <div className="text-right"><p className="mono text-sm font-bold">{product.recyclingRate}%</p><p className="mt-1 text-[10px] text-muted-foreground">재활용률</p></div>
      <ChevronRight size={16} className="text-muted-foreground transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

function Metric({ icon: Icon, label, value, suffix }: { icon: typeof Database; label: string; value: string; suffix?: string }) {
  return <div className="flex items-start gap-3"><span className="mt-0.5 text-[hsl(var(--ring))]"><Icon size={17} /></span><div><p className="data-label">{label}</p><p className="mt-1 text-[18px] font-bold tracking-[-.04em]">{value}<span className="ml-1 text-xs font-medium text-muted-foreground">{suffix}</span></p></div></div>;
}

export default function Home() {
  const [showScanner, setShowScanner] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const { data: products, isLoading: productsLoading, isError: productsError } = useListRecyclingProducts();
  const { data: summary, isLoading: summaryLoading } = useGetRecyclingSummary();
  const recentProducts = useMemo(() => (products ?? []).slice(0, 5), [products]);
  const demoProducts = useMemo(() => (products ?? []).filter((product) => product.qrCode.startsWith('WNET-')), [products]);

  return (
    <div className="page-wrap">
      <section className="home-hero">
        <div className="home-hero-grid" aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow text-[hsl(var(--ring))]">BADA CIRCULATION</p>
          <h1 className="mt-4 max-w-[650px] text-[clamp(2.6rem,10vw,5.5rem)] font-extrabold leading-[1.02] tracking-[-.09em]">폐어구에서 시작된<br /><span className="text-[hsl(var(--ring))]">새로운 자원순환의 기록.</span></h1>
          <p className="mt-6 max-w-[500px] text-sm leading-7 text-muted-foreground">바다에서 시작된 자원의 여정을 기록합니다.<br />수거부터 재생원료, 최종제품까지 하나의 QR로 확인하세요.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button className="button-primary min-h-[52px] px-5" onClick={() => setShowScanner(true)} data-testid="button-open-scanner"><ScanLine size={18} /> QR 이력 조회 <ArrowRight size={16} /></button>
            <button className="button-quiet min-h-[52px] px-5" onClick={() => setShowDemo((current) => !current)} data-testid="button-open-demo"><FileCheck2 size={17} /> DEMO 데이터 보기</button>
          </div>
          <div className="mt-10 flex items-center gap-3 text-[10px] font-mono tracking-[.14em] text-muted-foreground"><span>COLLECT</span><ArrowRight size={13} /><span>RECYCLE</span><ArrowRight size={13} /><span>PRODUCT</span><span className="text-[hsl(var(--ring))]">·</span><span className="text-[hsl(var(--ring))]">TRACE & VERIFY</span></div>
        </div>
      </section>

      {showScanner && <div className="rise-in mb-8"><ScannerPanel onClose={() => setShowScanner(false)} /></div>}

      {showDemo && (
        <section className="panel rise-in mb-8 overflow-hidden" aria-labelledby="demo-data-title">
          <div className="flex items-center justify-between border-b border-border px-5 py-4"><div><p className="eyebrow">DEMO TRACE DATA</p><h2 id="demo-data-title" className="mt-1 text-lg font-extrabold">시연용 검증 데이터</h2></div><button className="button-quiet min-h-8 px-3 text-xs" onClick={() => setShowDemo(false)}>닫기</button></div>
          <div className="divide-y divide-border">
            {demoProducts.map((product) => <Link key={product.qrCode} href={`/product/${encodeURIComponent(product.qrCode)}`} className="verify-row" data-testid={`link-demo-${product.qrCode}`}><span className={`verify-icon ${product.verificationStatus}`}>{product.verificationStatus === 'verified' ? <CheckCircle2 size={18} /> : <FileCheck2 size={18} />}</span><span className="min-w-0 flex-1"><span className="block text-sm font-bold">{product.qrCode}</span><span className="mt-1 block truncate text-xs text-muted-foreground">{product.productName}</span></span><span className={`status-chip ${product.verificationStatus}`}>{statusLabel[product.verificationStatus]}</span><ChevronRight size={15} className="text-muted-foreground" /></Link>)}
          </div>
        </section>
      )}

      <section className="metric-strip" aria-label="재활용 현황">
        <Metric icon={Database} label="등록 제품" value={summaryLoading ? '—' : (summary?.totalProducts ?? 0).toLocaleString('ko-KR')} suffix="건" />
        <Metric icon={Layers3} label="순환된 무게" value={summaryLoading ? '—' : (summary?.totalWeightKg ?? 0).toLocaleString('ko-KR')} suffix="kg" />
        <Metric icon={ShieldCheck} label="평균 재활용률" value={summaryLoading ? '—' : `${summary?.averageRecyclingRate ?? 0}`} suffix="%" />
        <Metric icon={Factory} label="운영 시설" value={summaryLoading ? '—' : (summary?.activeFacilities ?? 0).toLocaleString('ko-KR')} suffix="곳" />
      </section>

      <div className="mt-10 grid gap-10 sm:grid-cols-[1.15fr_.85fr]">
        <section aria-labelledby="recent-title"><div className="flex items-end justify-between"><div><p className="eyebrow">TRACE LOG</p><h2 id="recent-title" className="mt-1 text-xl font-extrabold tracking-[-.05em]">최근 기록</h2></div><Link href="/verify" className="text-xs font-bold text-[hsl(var(--ring))]">전체 검증 보기</Link></div><div className="panel mt-4 px-4">{productsLoading && <div className="py-6 text-sm text-muted-foreground">기록을 불러오는 중입니다.</div>}{productsError && <div className="py-6 text-sm text-destructive">기록을 불러오지 못했습니다.</div>}{!productsLoading && !productsError && recentProducts.map((product) => <ProductRow key={product.id} product={product} />)}</div></section>
        <aside><p className="eyebrow">TRACE PROCESS</p><h2 className="mt-1 text-xl font-extrabold tracking-[-.05em]">자원의 흐름</h2><div className="process-stack mt-4"><div><span className="process-index">01</span><span><strong>폐어구 수거</strong><small>COLLECT</small></span></div><ArrowDown size={15} /><div><span className="process-index">02</span><span><strong>재생원료화</strong><small>RECYCLE</small></span></div><ArrowDown size={15} /><div><span className="process-index">03</span><span><strong>최종제품 검증</strong><small>PRODUCT · VERIFY</small></span></div></div></aside>
      </div>
    </div>
  );
}