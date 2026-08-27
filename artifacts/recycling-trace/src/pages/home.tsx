import { useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, ChevronRight, Database, Factory, Layers3, RefreshCw, ShieldCheck, Waves } from 'lucide-react';
import { Link } from 'wouter';
import { useGetRecyclingSummary, useListRecyclingProducts } from '@workspace/api-client-react';
import type { RecyclingProductSummary } from '@workspace/api-client-react';
import { ScannerPanel } from '@/components/scanner-panel';

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('ko-KR', { month: 'short', day: 'numeric' }).format(date);
}

function ProductRow({ product }: { product: RecyclingProductSummary }) {
  return (
    <Link href={`/product/${encodeURIComponent(product.qrCode)}`} className="group flex items-center gap-3 border-b border-border py-4 last:border-b-0" data-testid={`link-product-${product.id}`}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--muted))] text-[hsl(var(--primary))]"><Layers3 size={18} /></div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-bold">{product.productName}</p>
          {product.verified ? <CheckCircle2 size={14} className="shrink-0 text-[hsl(var(--ring))]" /> : null}
        </div>
        <p className="mt-1 truncate text-xs text-muted-foreground">{product.location} · {formatDate(product.verifiedAt)}</p>
      </div>
      <div className="text-right">
        <p className="mono text-sm font-bold">{product.recyclingRate}%</p>
        <p className="mt-1 text-[10px] text-muted-foreground">순환율</p>
      </div>
      <ChevronRight size={16} className="text-muted-foreground transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

function Metric({ icon: Icon, label, value, suffix }: { icon: typeof Database; label: string; value: string; suffix?: string }) {
  return <div className="flex items-start gap-3"><span className="mt-0.5 text-[hsl(var(--ring))]"><Icon size={17} /></span><div><p className="data-label">{label}</p><p className="mt-1 text-[18px] font-bold tracking-[-.04em]">{value}<span className="ml-1 text-xs font-medium text-muted-foreground">{suffix}</span></p></div></div>;
}

export default function Home() {
  const [showScanner, setShowScanner] = useState(false);
  const { data: products, isLoading: productsLoading, isError: productsError, refetch: refetchProducts } = useListRecyclingProducts();
  const { data: summary, isLoading: summaryLoading } = useGetRecyclingSummary();
  const recentProducts = useMemo(() => (products ?? []).slice(0, 5), [products]);
  const sampleProducts = useMemo(() => (products ?? []).slice(0, 3), [products]);

  return (
    <div className="page-wrap">
      <section className="relative overflow-hidden pb-8 pt-8 sm:pb-12 sm:pt-12">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[hsl(var(--secondary)/.25)] blur-3xl" />
        <div className="relative">
          <div className="rise-in flex items-center gap-2 text-[hsl(var(--ring))]"><Waves size={17} /><span className="eyebrow text-[hsl(var(--ring))]">바다의 순환 기록</span></div>
          <h1 className="rise-in rise-in-delay-1 mt-4 max-w-[650px] text-[clamp(2.3rem,8vw,4.8rem)] font-extrabold leading-[1.08] tracking-[-.075em]">버려진 어구가<br /><span className="text-[hsl(var(--ring))]">다시 흐르도록.</span></h1>
          <p className="rise-in rise-in-delay-2 mt-5 max-w-[480px] text-[14px] leading-7 text-muted-foreground">현장에서 찍은 하나의 표식으로, 수거부터 재생 원료까지 이어지는 모든 기록을 확인합니다.</p>
        </div>
      </section>

      {showScanner ? <div className="rise-in"><ScannerPanel onClose={() => setShowScanner(false)} /></div> : (
        <button className="rise-in rise-in-delay-3 panel group flex w-full items-center justify-between p-5 text-left transition-transform hover:-translate-y-0.5 sm:p-6" onClick={() => setShowScanner(true)} data-testid="button-open-scanner">
          <span className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[hsl(var(--primary))] text-[hsl(var(--secondary))]"><ShieldCheck size={24} /></span>
            <span><span className="block text-[16px] font-bold">제품 이력 스캔하기</span><span className="mt-1 block text-xs text-muted-foreground">QR 표식을 인식해 순환 여정을 확인합니다</span></span>
          </span>
          <ArrowUpRight size={20} className="text-[hsl(var(--ring))] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
        </button>
      )}

      <section className="mt-7 grid gap-3 border-y border-border py-5 sm:grid-cols-4" aria-label="재활용 현황">
        <Metric icon={Database} label="등록 제품" value={summaryLoading ? '—' : (summary?.totalProducts ?? 0).toLocaleString('ko-KR')} suffix="건" />
        <Metric icon={Layers3} label="순환된 무게" value={summaryLoading ? '—' : (summary?.totalWeightKg ?? 0).toLocaleString('ko-KR')} suffix="kg" />
        <Metric icon={ShieldCheck} label="평균 순환율" value={summaryLoading ? '—' : `${summary?.averageRecyclingRate ?? 0}`} suffix="%" />
        <Metric icon={Factory} label="운영 시설" value={summaryLoading ? '—' : (summary?.activeFacilities ?? 0).toLocaleString('ko-KR')} suffix="곳" />
      </section>

      <div className="mt-8 grid gap-8 sm:grid-cols-[1.25fr_.75fr]">
        <section aria-labelledby="recent-title">
          <div className="flex items-end justify-between"><div><p className="eyebrow">최근 기록</p><h2 id="recent-title" className="mt-1 text-[20px] font-bold tracking-[-.05em]">최근 확인한 제품</h2></div><span className="text-xs text-muted-foreground">{products?.length ?? 0}건</span></div>
          <div className="panel mt-4 px-4">
            {productsLoading && <div className="space-y-4 py-4">{[1,2,3].map((item) => <div key={item} className="flex gap-3"><div className="skeleton h-10 w-10" /><div className="flex-1 space-y-2"><div className="skeleton h-4 w-2/3" /><div className="skeleton h-3 w-1/2" /></div></div>)}</div>}
            {productsError && <div className="py-8 text-center"><p className="text-sm font-bold">기록을 불러오지 못했습니다</p><p className="mt-1 text-xs text-muted-foreground">잠시 후 다시 시도해 주세요.</p><button className="button-quiet mt-4 min-h-9 text-xs" onClick={() => void refetchProducts()} data-testid="button-retry-products"><RefreshCw size={14} /> 다시 시도</button></div>}
            {!productsLoading && !productsError && recentProducts.length === 0 && <div className="py-10 text-center"><div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[hsl(var(--muted))]"><Layers3 size={19} /></div><p className="mt-3 text-sm font-bold">아직 등록된 제품이 없습니다</p><p className="mt-1 text-xs text-muted-foreground">QR 코드를 스캔하면 첫 기록이 이곳에 남습니다.</p></div>}
            {!productsLoading && !productsError && recentProducts.map((product) => <ProductRow key={product.id} product={product} />)}
          </div>
        </section>
        <aside>
          <p className="eyebrow">빠른 확인</p><h2 className="mt-1 text-[20px] font-bold tracking-[-.05em]">빠른 샘플 확인</h2>
          <div className="mt-4 space-y-2">
            {(sampleProducts.length ? sampleProducts : [
              { id: -1, qrCode: 'SEA-24-00841', productName: '해양 회수 로프', material: '나일론', finalWeightKg: 0, recyclingRate: 84, verified: true, verifiedAt: '2024-06-12', location: '부산' },
              { id: -2, qrCode: 'SEA-24-01102', productName: '연안 폐그물', material: '혼합 PE', finalWeightKg: 0, recyclingRate: 76, verified: true, verifiedAt: '2024-06-18', location: '통영' },
            ] satisfies RecyclingProductSummary[]).map((product) => (
              <Link key={product.id} href={`/product/${encodeURIComponent(product.qrCode)}`} className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:bg-muted" data-testid={`link-sample-${product.id}`}>
                <span><span className="block text-xs font-bold">{product.productName}</span><span className="mono mt-1 block text-[10px] text-muted-foreground">{product.qrCode}</span></span><ChevronRight size={15} className="text-muted-foreground" />
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}