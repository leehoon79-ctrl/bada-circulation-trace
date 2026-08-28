import { AlertTriangle, ArrowRight, CheckCircle2, Circle, FileCheck2 } from 'lucide-react';
import { Link } from 'wouter';
import { useListRecyclingProducts } from '@workspace/api-client-react';

const statusLabel = {
  verified: '검증 완료',
  hold: '검증 보류',
  unverified: '미검증',
} as const;

export default function Verify() {
  const { data: products, isLoading, isError } = useListRecyclingProducts();
  const demoProducts = (products ?? []).filter((product) => product.qrCode.startsWith('WNET-'));
  const verifiedCount = demoProducts.filter((product) => product.verificationStatus === 'verified').length;
  const holdCount = demoProducts.filter((product) => product.verificationStatus === 'hold').length;
  const unverifiedCount = demoProducts.filter((product) => product.verificationStatus === 'unverified').length;

  return (
    <div className="page-wrap">
      <div className="page-kicker"><span className="eyebrow">TRACE & VERIFY</span><span className="demo-pill">DEMO DATA</span></div>
      <section className="trace-intro compact">
        <div className="section-mark"><FileCheck2 size={17} /></div>
        <p className="eyebrow mt-5">VERIFICATION</p>
        <h1 className="mt-2 text-[clamp(2rem,8vw,3.4rem)] font-extrabold leading-[1.08] tracking-[-.07em]">연결된 이력을<br /><span className="text-[hsl(var(--ring))]">검증합니다.</span></h1>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">시연용 QR 데이터의 상태를 확인하고, 불일치가 있는 단계를 바로 찾아보세요.</p>
      </section>
      <div className="status-summary mt-7">
        <div><CheckCircle2 size={18} /><strong>{verifiedCount}</strong><span>검증 완료</span></div>
        <div><AlertTriangle size={18} /><strong>{holdCount}</strong><span>검증 보류</span></div>
        <div><Circle size={18} /><strong>{unverifiedCount}</strong><span>미검증</span></div>
      </div>
      <section className="mt-8" aria-labelledby="demo-data-title">
        <div className="mb-4 flex items-end justify-between"><div><p className="eyebrow">DEMO TRACE DATA</p><h2 id="demo-data-title" className="mt-1 text-xl font-extrabold tracking-[-.05em]">검증 데이터 목록</h2></div><span className="text-xs text-muted-foreground">{demoProducts.length}건</span></div>
        <div className="panel overflow-hidden">
          {isLoading && <div className="p-6 text-sm text-muted-foreground">검증 데이터를 불러오는 중입니다.</div>}
          {isError && <div className="p-6 text-sm text-destructive">검증 데이터를 불러오지 못했습니다.</div>}
          {!isLoading && !isError && demoProducts.map((product) => (
            <Link key={product.qrCode} href={`/product/${encodeURIComponent(product.qrCode)}`} className="verify-row" data-testid={`link-verify-${product.qrCode}`}>
              <span className={`verify-icon ${product.verificationStatus}`} aria-hidden="true">
                {product.verificationStatus === 'verified' ? <CheckCircle2 size={19} /> : product.verificationStatus === 'hold' ? <AlertTriangle size={19} /> : <Circle size={19} />}
              </span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{product.productName}</span><span className="mono mt-1 block truncate text-[11px] text-muted-foreground">{product.qrCode} · {product.productLot}</span></span>
              <span className={`status-chip ${product.verificationStatus}`}>{statusLabel[product.verificationStatus]}</span>
              <ArrowRight size={16} className="text-muted-foreground" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}