import { Anchor, ArrowLeft } from 'lucide-react';
import { Link } from 'wouter';

export default function NotFound() {
  return <div className="page-wrap"><div className="mx-auto max-w-[560px] pt-24 text-center"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[hsl(var(--muted))] text-[hsl(var(--ring))]"><Anchor size={28} /></div><p className="eyebrow mt-6">404 / 현장 기록</p><h1 className="mt-2 text-2xl font-extrabold tracking-[-.06em]">페이지를 찾을 수 없습니다</h1><p className="mt-3 text-sm text-muted-foreground">주소를 확인하거나 스캔 화면으로 돌아가 주세요.</p><Link href="/" className="button-primary mt-7 text-xs" data-testid="link-not-found-home"><ArrowLeft size={14} /> 스캔 화면으로</Link></div></div>;
}