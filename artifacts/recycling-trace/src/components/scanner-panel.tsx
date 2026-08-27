import { useEffect, useRef, useState } from 'react';
import { Camera, Keyboard, LoaderCircle, ScanLine, X } from 'lucide-react';
import { useLocation } from 'wouter';

type ScannerPanelProps = { onClose?: () => void };
type ScannerInstance = {
  isScanning: boolean;
  start: (camera: { facingMode: string }, config: { fps: number; qrbox: { width: number; height: number }; aspectRatio: number }, onSuccess: (decodedText: string) => void, onError: () => void) => Promise<void>;
  stop: () => Promise<void>;
};
type Html5QrcodeConstructor = new (elementId: string) => ScannerInstance;

export function ScannerPanel({ onClose }: ScannerPanelProps) {
  const [, setLocation] = useLocation();
  const [manualCode, setManualCode] = useState('');
  const [cameraState, setCameraState] = useState<'idle' | 'starting' | 'active' | 'denied'>('idle');
  const scannerRef = useRef<ScannerInstance | null>(null);
  const elementId = 'qr-reader-field';

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current;
      if (scanner && scanner.isScanning) {
        void scanner.stop().catch(() => undefined);
      }
    };
  }, []);

  const startCamera = async () => {
    setCameraState('starting');
    try {
      const Html5Qrcode = (window as Window & { Html5Qrcode?: Html5QrcodeConstructor }).Html5Qrcode;
      if (!Html5Qrcode) {
        setCameraState('denied');
        return;
      }
      const scanner = new Html5Qrcode(elementId);
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 230, height: 230 }, aspectRatio: 1 },
        (decodedText) => {
          const code = decodedText.trim();
          if (code) {
            void scanner.stop().catch(() => undefined);
            setCameraState('idle');
            setLocation(`/product/${encodeURIComponent(code)}`);
          }
        },
        () => undefined,
      );
      setCameraState('active');
    } catch {
      setCameraState('denied');
      scannerRef.current = null;
    }
  };

  const submitManual = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = manualCode.trim();
    if (code) setLocation(`/product/${encodeURIComponent(code)}`);
  };

  return (
    <section className="panel overflow-hidden" aria-labelledby="scan-title">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <p className="eyebrow">현장 접수</p>
          <h2 id="scan-title" className="mt-1 text-[18px] font-bold tracking-[-.04em]">폐어구의 표식을 읽어주세요</h2>
        </div>
        {onClose && <button className="button-quiet min-h-8 w-8 p-0" onClick={onClose} aria-label="스캔 닫기" data-testid="button-close-scanner"><X size={16} /></button>}
      </div>
      <div className="grid gap-5 p-5 sm:grid-cols-[1.05fr_.95fr] sm:p-6">
        <div>
          <div className="relative flex min-h-[250px] flex-col items-center justify-center overflow-hidden rounded-[16px] bg-[hsl(var(--primary))] px-6 py-8 text-center text-[hsl(var(--primary-foreground))]">
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, hsl(var(--secondary)) 0 1px, transparent 1px)', backgroundSize: '18px 18px' }} />
            <div className="pulse-ring absolute h-[205px] w-[205px] rounded-[28px] border border-[hsl(var(--secondary)/.45)]" />
            <div className="relative z-10 flex h-[172px] w-[172px] items-center justify-center rounded-[20px] border border-[hsl(var(--secondary)/.42)] bg-[hsl(var(--primary)/.35)]">
              <div className="relative flex h-[122px] w-[122px] items-center justify-center rounded-[14px] border-2 border-[hsl(var(--secondary))]">
                <ScanLine size={39} strokeWidth={1.35} className="text-[hsl(var(--secondary))]" />
                <span className="scan-line absolute left-3 right-3 top-1/2 h-px bg-[hsl(var(--accent))]" />
                <i className="absolute left-[-3px] top-[-3px] h-5 w-5 border-l-2 border-t-2 border-[hsl(var(--accent))]" />
                <i className="absolute right-[-3px] top-[-3px] h-5 w-5 border-r-2 border-t-2 border-[hsl(var(--accent))]" />
                <i className="absolute bottom-[-3px] left-[-3px] h-5 w-5 border-b-2 border-l-2 border-[hsl(var(--accent))]" />
                <i className="absolute bottom-[-3px] right-[-3px] h-5 w-5 border-b-2 border-r-2 border-[hsl(var(--accent))]" />
              </div>
            </div>
            <p className="relative z-10 mt-5 text-xs text-[hsl(var(--primary-foreground)/.72)]">
              {cameraState === 'active' ? '카메라가 표식을 찾고 있습니다' : '카메라로 QR 표식을 인식합니다'}
            </p>
          </div>
          <div id={elementId} className={`mt-3 overflow-hidden rounded-xl ${cameraState === 'active' ? 'block' : 'hidden'}`} data-testid="camera-reader" />
          <button className="button-primary mt-4 w-full" onClick={startCamera} disabled={cameraState === 'starting' || cameraState === 'active'} data-testid="button-start-camera">
            {cameraState === 'starting' ? <><LoaderCircle size={17} className="animate-spin" /> 카메라 준비 중</> : <><Camera size={17} /> {cameraState === 'active' ? '인식 대기 중' : '카메라로 스캔하기'}</>}
          </button>
          {cameraState === 'denied' && <p className="mt-2 text-center text-xs text-destructive" role="alert" data-testid="status-camera-denied">카메라를 사용할 수 없습니다. 아래에 코드를 직접 입력해 주세요.</p>}
        </div>
        <div className="flex flex-col justify-center">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold"><Keyboard size={17} className="text-[hsl(var(--ring))]" /> 코드 직접 입력</div>
          <form onSubmit={submitManual} className="space-y-3">
            <label htmlFor="manual-qr-code" className="data-label block">QR 코드 값</label>
            <input id="manual-qr-code" value={manualCode} onChange={(event) => setManualCode(event.target.value)} className="field-input mono" placeholder="예: SEA-24-00841" autoComplete="off" data-testid="input-manual-qr-code" />
            <button type="submit" className="button-quiet w-full" disabled={!manualCode.trim()} data-testid="button-submit-manual-code">이력 확인하기</button>
          </form>
          <p className="mt-5 text-[12px] leading-5 text-muted-foreground">표식이 훼손되었거나 카메라 사용이 어려운 경우, QR 코드 아래의 문자열을 입력해 주세요.</p>
        </div>
      </div>
    </section>
  );
}