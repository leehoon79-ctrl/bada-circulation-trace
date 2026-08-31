import React, { useState, useRef, useEffect } from 'react';
import { X, Camera, QrCode, Upload, Search, CheckCircle2, AlertCircle, RefreshCw, Sparkles, ExternalLink, Download, RotateCcw } from 'lucide-react';
import jsQR from 'jsqr';
import QRCode from 'qrcode';
import { RecyclingItem } from '../types';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  allItems: RecyclingItem[];
  currentItem: RecyclingItem;
  onSelectLOT: (lotNumber: string) => void;
  initialErrorMessage?: string | null;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  onClose,
  allItems,
  currentItem,
  onSelectLOT,
  initialErrorMessage,
}) => {
  const [activeTab, setActiveTab] = useState<'camera' | 'samples' | 'manual' | 'generate'>('camera');
  const [manualInput, setManualInput] = useState('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [manualError, setManualError] = useState<string | null>(null);
  const [selectedGenLot, setSelectedGenLot] = useState<string>(currentItem?.lotNumber || 'LOT-2025-KR-0891');
  const [generatedQRUrl, setGeneratedQRUrl] = useState<string>('');
  const [currentQRFullUrl, setCurrentQRFullUrl] = useState<string>('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const [isPermissionDenied, setIsPermissionDenied] = useState(false);

  // Sync selectedGenLot with currentItem when modal opens
  useEffect(() => {
    if (isOpen && currentItem) {
      setSelectedGenLot(currentItem.lotNumber);
    }
  }, [isOpen, currentItem]);

  // Generate QR Code with standard simple LOT string (e.g. LOT-2025-KR-0891)
  useEffect(() => {
    if (isOpen) {
      const combined = getCombinedItems(allItems);
      const targetItem = combined.find((i) => i.lotNumber.toUpperCase() === selectedGenLot.toUpperCase()) || currentItem;
      const targetLotString = targetItem ? targetItem.lotNumber.trim() : selectedGenLot.trim();
      
      setCurrentQRFullUrl(targetLotString);

      QRCode.toDataURL(targetLotString, {
        width: 320,
        margin: 2,
        color: {
          dark: '#0e7490', // Cyan 700
          light: '#ffffff',
        },
      })
        .then((url) => setGeneratedQRUrl(url))
        .catch((err) => console.error(err));
    }
  }, [isOpen, selectedGenLot, currentItem, allItems]);

  // Handle initial error message if passed from App (e.g. from URL parameter LOT-9999-TEST)
  useEffect(() => {
    if (isOpen && initialErrorMessage) {
      setManualError(initialErrorMessage);
      setActiveTab('manual');
    }
  }, [isOpen, initialErrorMessage]);

  // Reset errors when modal opens or tab changes
  useEffect(() => {
    if (isOpen) {
      setScanError(null);
      setManualError(null);
      setScanResult(null);
    }
  }, [isOpen, activeTab]);

  // Handle Camera Start / Stop
  useEffect(() => {
    if (isOpen && activeTab === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, activeTab]);

  const startCamera = async () => {
    setCameraError(null);
    setIsPermissionDenied(false);
    setScanError(null);
    setIsScanning(true);
    setScanResult(null);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('카메라를 사용할 수 없는 환경입니다. 아래 QR 이미지 파일 업로드나 직접 번호 입력을 이용해 주세요.');
        setIsScanning(false);
        return;
      }

      let mediaStream: MediaStream;
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
      } catch (firstErr) {
        // Fallback to basic video stream for webcams or restricted constraints
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.setAttribute('playsinline', 'true');
        videoRef.current.muted = true;
        try {
          await videoRef.current.play();
        } catch (playErr) {
          console.warn('Video play exception:', playErr);
        }
        setIsScanning(true);
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        animationFrameRef.current = requestAnimationFrame(tick);
      }
    } catch (err: any) {
      console.warn('Camera access error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setIsPermissionDenied(true);
        setCameraError('카메라 사용 권한이 필요합니다.');
      } else {
        setCameraError('카메라를 사용할 수 없는 환경입니다.');
      }
      setIsScanning(false);
    }
  };

  const stopCamera = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  };

  const tick = () => {
    if (videoRef.current && videoRef.current.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (canvas && video.videoWidth > 0 && video.videoHeight > 0) {
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          canvas.height = video.videoHeight;
          canvas.width = video.videoWidth;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'attemptBoth',
          });

          if (code && code.data && code.data.trim().length > 0) {
            handleDecodedData(code.data);
            return; // Stop scanning loop on success
          }
        }
      }
    }
    animationFrameRef.current = requestAnimationFrame(tick);
  };

  const getCombinedItems = (propsItems: RecyclingItem[]): RecyclingItem[] => {
    try {
      const saved = localStorage.getItem('SEA_CYCLE_RECYCLING_ITEMS_V1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const itemMap = new Map<string, RecyclingItem>();
          propsItems.forEach((i) => itemMap.set(i.lotNumber.toUpperCase(), i));
          parsed.forEach((i: RecyclingItem) => itemMap.set(i.lotNumber.toUpperCase(), i));
          return Array.from(itemMap.values());
        }
      }
    } catch (e) {
      console.warn('Error fetching localStorage in QR modal:', e);
    }
    return propsItems;
  };

  const handleDecodedData = (rawText: string) => {
    setScanError(null);
    try {
      // Clean leading/trailing spaces, carriage returns, tabs, newlines
      const cleanText = rawText.replace(/[\r\n\t]+/g, ' ').trim();
      let targetLot = cleanText;

      // 1. JSON parsing
      if (cleanText.startsWith('{') && cleanText.endsWith('}')) {
        try {
          const parsed = JSON.parse(cleanText);
          targetLot = (parsed.lot || parsed.lotNumber || parsed.productId || parsed.batch || cleanText).toString().trim();
        } catch {
          // ignore
        }
      }

      // 2. URL parsing (e.g. ?lot=LOT-2025-KR-0891 or https://...?lot=LOT-2026-KR-0001)
      if (cleanText.includes('lot=')) {
        const match = cleanText.match(/lot=([^&]+)/i);
        if (match && match[1]) {
          targetLot = decodeURIComponent(match[1]).trim();
        }
      }

      // 3. Regex match for standard LOT format (e.g. LOT-2026-KR-0001 or LOT-2025-KR-0891)
      const lotRegexMatch = cleanText.match(/LOT-\d{4}-[A-Z0-9]+-\d+/i);
      const extractedLotCandidate = lotRegexMatch ? lotRegexMatch[0].trim() : targetLot;

      // Get latest combined items from props and localStorage
      const combinedItems = getCombinedItems(allItems);

      // 4. Match against combinedItems
      const targetLotUpper = targetLot.toUpperCase();
      const candidateUpper = extractedLotCandidate.toUpperCase();
      const cleanUpper = cleanText.toUpperCase();

      const matched = combinedItems.find((item) => {
        const itemLotUpper = item.lotNumber.toUpperCase();
        const itemProductUpper = item.productId.toUpperCase();
        const itemBatchUpper = item.batchNumber.toUpperCase();

        return (
          itemLotUpper === candidateUpper ||
          itemLotUpper === targetLotUpper ||
          itemProductUpper === targetLotUpper ||
          itemBatchUpper === targetLotUpper ||
          itemLotUpper === cleanUpper ||
          cleanUpper.includes(itemLotUpper) ||
          cleanUpper.includes(itemProductUpper) ||
          cleanUpper.includes(itemBatchUpper)
        );
      });

      if (matched) {
        setScanResult(matched.lotNumber);
        stopCamera();
        setTimeout(() => {
          onSelectLOT(matched.lotNumber);
          onClose();
        }, 600);
      } else {
        stopCamera();
        setScanError(`${extractedLotCandidate || targetLot}: 등록된 LOT 정보를 찾을 수 없습니다.`);
      }
    } catch {
      stopCamera();
      setScanError(`${rawText.trim()}: 등록된 LOT 정보를 찾을 수 없습니다.`);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanError(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'attemptBoth',
          });
          if (code && code.data) {
            handleDecodedData(code.data);
          } else {
            setScanError('이미지에서 QR코드를 인식하지 못했습니다. 더 선명한 이미지를 업로드하거나 직접 번호를 입력해 주세요.');
          }
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = manualInput.trim();
    if (!query) return;

    setManualError(null);
    const combinedItems = getCombinedItems(allItems);
    const queryUpper = query.toUpperCase();

    const matched = combinedItems.find(
      (item) =>
        item.lotNumber.toUpperCase() === queryUpper ||
        item.lotNumber.toUpperCase().includes(queryUpper) ||
        item.productId.toUpperCase() === queryUpper ||
        item.productId.toUpperCase().includes(queryUpper) ||
        item.batchNumber.toUpperCase() === queryUpper ||
        item.batchNumber.toUpperCase().includes(queryUpper) ||
        item.productName.toLowerCase().includes(query.toLowerCase())
    );

    if (matched) {
      setScanResult(matched.lotNumber);
      setTimeout(() => {
        onSelectLOT(matched.lotNumber);
        onClose();
      }, 600);
    } else {
      setManualError(`'${query}' 등록된 LOT 정보를 찾을 수 없습니다.`);
    }
  };

  const handleSelectSample = (lotNumber: string = 'LOT-2025-KR-0891') => {
    const combinedItems = getCombinedItems(allItems);
    const target = combinedItems.find((i) => i.lotNumber.toUpperCase() === lotNumber.toUpperCase()) || combinedItems[0];
    setScanResult(target.lotNumber);
    setTimeout(() => {
      onSelectLOT(target.lotNumber);
      onClose();
    }, 600);
  };

  if (!isOpen) return null;

  return (
    <div id="qr-scanner-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div 
        id="qr-scanner-modal-container" 
        className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-400/30 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">QR코드 스캔 및 이력 조회</h2>
              <p className="text-[11px] text-slate-400">폐어구 LOT 및 제품 ID를 즉시 인식합니다</p>
            </div>
          </div>
          <button
            id="qr-modal-close-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-3 pt-2 gap-1 overflow-x-auto scrollbar-none">
          <button
            id="tab-camera-scan"
            onClick={() => setActiveTab('camera')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-t-xl transition-colors whitespace-nowrap ${
              activeTab === 'camera'
                ? 'bg-white text-cyan-700 border-t-2 border-cyan-600 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>카메라 스캔</span>
          </button>
          <button
            id="tab-sample-qrs"
            onClick={() => setActiveTab('samples')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-t-xl transition-colors whitespace-nowrap ${
              activeTab === 'samples'
                ? 'bg-white text-cyan-700 border-t-2 border-cyan-600 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>샘플 QR 테스트</span>
          </button>
          <button
            id="tab-manual-input"
            onClick={() => setActiveTab('manual')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-t-xl transition-colors whitespace-nowrap ${
              activeTab === 'manual'
                ? 'bg-white text-cyan-700 border-t-2 border-cyan-600 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>직접 번호 입력</span>
          </button>
          <button
            id="tab-generate-qr"
            onClick={() => setActiveTab('generate')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-t-xl transition-colors whitespace-nowrap ${
              activeTab === 'generate'
                ? 'bg-white text-cyan-700 border-t-2 border-cyan-600 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <QrCode className="w-3.5 h-3.5 text-emerald-600" />
            <span>QR코드 생성</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          
          {/* Universal Success Overlay when Recognized */}
          {scanResult ? (
            <div className="py-10 px-4 flex flex-col items-center justify-center text-center space-y-3 bg-emerald-50/80 rounded-2xl border border-emerald-200 animate-fade-in">
              <CheckCircle2 className="w-14 h-14 text-emerald-600 animate-bounce" />
              <div className="space-y-1">
                <h4 className="text-base sm:text-lg font-black text-slate-900">✓ QR 인식 완료</h4>
                <div className="inline-block font-mono text-sm font-bold text-cyan-900 bg-white px-3 py-1 rounded-lg border border-cyan-300 shadow-xs">
                  {scanResult}
                </div>
                <p className="text-xs text-slate-600 pt-2 font-medium">전주기 이력 정보를 불러옵니다.</p>
              </div>
            </div>
          ) : (
            <>
              {/* 1. Camera View */}
              {activeTab === 'camera' && (
                <div className="space-y-4">
                  <div className="relative aspect-square max-w-xs mx-auto bg-slate-900 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center border-2 border-slate-700">
                    <video
                      ref={videoRef}
                      className="w-full h-full object-cover"
                      autoPlay
                      playsInline
                      muted
                    />
                    <canvas ref={canvasRef} className="hidden" />

                    {/* Laser Scanning Frame */}
                    {isScanning && !scanError && (
                      <div className="absolute inset-8 border-2 border-dashed border-cyan-400/80 rounded-xl pointer-events-none flex flex-col justify-between p-2">
                        <div className="flex justify-between">
                          <div className="w-4 h-4 border-t-2 border-l-2 border-cyan-400" />
                          <div className="w-4 h-4 border-t-2 border-r-2 border-cyan-400" />
                        </div>
                        {/* Glowing scanning laser bar */}
                        <div className="w-full h-0.5 bg-gradient-to-r from-cyan-400 via-emerald-400 to-cyan-400 shadow-lg shadow-cyan-400/80 animate-pulse" />
                        <div className="flex justify-between">
                          <div className="w-4 h-4 border-b-2 border-l-2 border-cyan-400" />
                          <div className="w-4 h-4 border-b-2 border-r-2 border-cyan-400" />
                        </div>
                      </div>
                    )}

                    {/* Scan Error Overlay (Not Found) */}
                    {scanError && (
                      <div className="absolute inset-0 bg-slate-900/95 p-4 flex flex-col items-center justify-center text-center text-white space-y-3">
                        <AlertCircle className="w-10 h-10 text-amber-400" />
                        <div>
                          <h4 className="text-sm font-bold text-amber-300">등록된 LOT 정보를 찾을 수 없습니다.</h4>
                          <p className="text-xs text-slate-300 mt-1 leading-relaxed">{scanError}</p>
                        </div>
                        <div className="flex flex-col w-full gap-2 pt-2">
                          <button
                            id="btn-scan-retry"
                            onClick={startCamera}
                            className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl transition-colors min-h-[44px]"
                          >
                            다시 스캔
                          </button>
                          <button
                            id="btn-scan-to-manual"
                            onClick={() => {
                              setScanError(null);
                              setActiveTab('manual');
                            }}
                            className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-colors border border-slate-700 min-h-[44px]"
                          >
                            LOT 직접 입력
                          </button>
                          <button
                            id="btn-scan-to-sample"
                            onClick={() => {
                              setScanError(null);
                              handleSelectSample('LOT-2025-KR-0891');
                            }}
                            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-bold rounded-xl transition-colors border border-slate-700 min-h-[40px]"
                          >
                            샘플 QR 테스트 (LOT-2025-KR-0891)
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Camera Fallback / Error view */}
                    {cameraError && !scanError && (
                      <div className="absolute inset-0 bg-slate-900/95 p-4 flex flex-col items-center justify-center text-center text-slate-300 space-y-3">
                        <AlertCircle className="w-10 h-10 text-amber-400" />
                        <div>
                          <h4 className="text-sm font-bold text-white mb-1">
                            {isPermissionDenied ? '카메라 사용 권한이 필요합니다.' : '카메라를 사용할 수 없는 환경입니다'}
                          </h4>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {isPermissionDenied
                              ? '카메라 사용 권한이 필요합니다. 브라우저 설정에서 카메라 권한을 허용해 주시거나 QR 이미지 파일 업로드 또는 직접 입력을 이용해 주세요.'
                              : '카메라 장치 또는 API를 사용할 수 없습니다. 기존 QR 이미지 파일 업로드, 샘플 QR 테스트 또는 직접 입력을 이용해 주세요.'}
                          </p>
                        </div>
                        <div className="flex flex-col w-full gap-2 pt-2">
                          <button
                            id="camera-upload-quick-btn"
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl shadow-md min-h-[44px] flex items-center justify-center gap-1.5"
                          >
                            <Upload className="w-4 h-4" />
                            <span>QR 이미지 파일 업로드</span>
                          </button>
                          <button
                            id="camera-sample-quick-btn"
                            onClick={() => handleSelectSample('LOT-2025-KR-0891')}
                            className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 min-h-[44px]"
                          >
                            샘플 QR 테스트 (LOT-2025-KR-0891)
                          </button>
                          <button
                            id="camera-manual-quick-btn"
                            onClick={() => setActiveTab('manual')}
                            className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 min-h-[44px]"
                          >
                            LOT 직접 입력
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Upload QR image trigger */}
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      id="btn-upload-qr-img"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-4 py-2.5 rounded-xl border border-slate-200 transition-colors min-h-[44px]"
                    >
                      <Upload className="w-4 h-4 text-cyan-600" />
                      <span>QR코드 이미지 파일 업로드</span>
                    </button>
                    <button
                      id="btn-restart-camera"
                      onClick={startCamera}
                      className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 min-h-[44px] min-w-[44px] flex items-center justify-center"
                      title="카메라 재시작"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-center text-[11px] text-slate-500">
                    폐어구 수거 라벨, 재생 펠릿 포대, 또는 완제품의 QR코드를 카메라 중앙에 맞춰주세요.
                  </p>
                </div>
              )}

              {/* 2. Sample QR Codes gallery */}
              {activeTab === 'samples' && (
                <div className="space-y-3">
                  <div className="p-3 bg-cyan-50/70 rounded-xl border border-cyan-100 text-xs text-cyan-900 leading-relaxed">
                    현재 등록되어 있는 폐어구 재활용 실증 LOT 샘플입니다. 선택 시 해당 LOT의 전주기 상세 이력으로 즉시 이동합니다.
                  </div>

                  {/* Primary Sample Test for LOT-2025-KR-0891 */}
                  <button
                    id="btn-sample-primary-0891"
                    onClick={() => handleSelectSample('LOT-2025-KR-0891')}
                    className="w-full p-4 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white font-bold text-sm flex items-center justify-between transition-colors shadow-sm min-h-[56px]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-cyan-600 flex items-center justify-center shrink-0">
                        <QrCode className="w-4 h-4 text-cyan-100" />
                      </div>
                      <div className="text-left">
                        <div className="text-[11px] font-medium text-cyan-200">기본 실증 샘플 QR 테스트</div>
                        <div className="font-mono text-sm font-black">LOT-2025-KR-0891</div>
                      </div>
                    </div>
                    <span className="text-xs bg-cyan-800/80 px-3 py-1 rounded-lg text-cyan-100 font-bold">
                      즉시 인식 →
                    </span>
                  </button>

                  <div className="grid grid-cols-1 gap-2.5 pt-1">
                    {getCombinedItems(allItems).map((item) => (
                      <div
                        key={item.lotNumber}
                        id={`sample-qr-card-${item.lotNumber}`}
                        onClick={() => handleSelectSample(item.lotNumber)}
                        className="p-3.5 rounded-xl border border-slate-200 hover:border-cyan-500 hover:bg-cyan-50/50 bg-white transition-all cursor-pointer flex items-center justify-between group shadow-xs hover:shadow-md min-h-[64px]"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center group-hover:bg-cyan-600 group-hover:text-white transition-colors shrink-0">
                            <QrCode className="w-5 h-5 text-slate-700 group-hover:text-white" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-cyan-900 group-hover:text-cyan-600">
                                {item.lotNumber}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                                  item.verificationStatus === 'VERIFIED'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : item.verificationStatus === 'IN_PROGRESS'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {item.verificationStatusLabel}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-slate-800 mt-0.5">{item.productName}</p>
                            <p className="text-[11px] text-slate-500">
                              {item.collectionLocation} · {item.gearType}
                            </p>
                          </div>
                        </div>

                        <span className="text-xs font-bold text-cyan-600 group-hover:translate-x-1 transition-transform shrink-0">
                          선택 →
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Manual Input */}
              {activeTab === 'manual' && (
                <form onSubmit={handleManualSearch} className="space-y-4 py-2">
                  <p className="text-xs text-slate-600">
                    제품 라벨에 인쇄된 <strong>LOT 번호</strong>, <strong>Batch 번호</strong> 또는 <strong>제품 ID</strong>를 입력하세요.
                  </p>

                  {manualError && (
                    <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs space-y-3">
                      <div className="flex items-center gap-2 text-rose-800 font-bold">
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>등록된 LOT 정보를 찾을 수 없습니다.</span>
                      </div>
                      <p className="text-rose-700 text-[11px]">
                        입력값: {manualError} 번호를 다시 확인하시거나 아래 버튼을 통해 다시 스캔 또는 추천 LOT을 선택해 주세요.
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          id="btn-manual-error-rescan"
                          onClick={() => {
                            setManualError(null);
                            setActiveTab('camera');
                          }}
                          className="px-3 py-1.5 bg-cyan-700 hover:bg-cyan-800 text-white text-xs font-bold rounded-lg transition-colors"
                        >
                          다시 스캔
                        </button>
                        <button
                          type="button"
                          id="btn-manual-error-retype"
                          onClick={() => {
                            setManualError(null);
                            setManualInput('');
                          }}
                          className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-lg transition-colors"
                        >
                          LOT 직접 입력
                        </button>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      식별 번호 입력
                    </label>
                    <div className="relative">
                      <input
                        id="manual-lot-input"
                        type="text"
                        value={manualInput}
                        onChange={(e) => {
                          setManualInput(e.target.value);
                          if (manualError) setManualError(null);
                        }}
                        placeholder="예: LOT-2025-KR-0891 또는 OCN-ECO-GLS-04"
                        className="w-full px-4 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono uppercase min-h-[44px]"
                      />
                      <Search className="w-5 h-5 text-slate-400 absolute right-3.5 top-3.5 pointer-events-none" />
                    </div>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-xs font-bold text-slate-600 block mb-2">등록된 샘플 LOT 즉시 선택:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {allItems.map((i) => (
                        <button
                          key={i.lotNumber}
                          type="button"
                          onClick={() => handleSelectSample(i.lotNumber)}
                          className="text-xs font-mono bg-white hover:bg-cyan-50 text-slate-700 hover:text-cyan-700 px-3 py-1.5 rounded-lg border border-slate-200 font-semibold min-h-[36px]"
                        >
                          {i.lotNumber}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    id="btn-manual-search-submit"
                    type="submit"
                    className="w-full py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm rounded-xl shadow-md transition-colors min-h-[44px]"
                  >
                    이력 조회 시작
                  </button>
                </form>
              )}

              {/* 4. Generate QR Code */}
              {activeTab === 'generate' && (() => {
                const combinedItemsList = getCombinedItems(allItems);
                const activeGenItem = combinedItemsList.find(
                  (i) => i.lotNumber.toUpperCase() === selectedGenLot.toUpperCase()
                ) || currentItem;

                const handleRegenerate = () => {
                  if (activeGenItem) {
                    const targetLotString = activeGenItem.lotNumber.trim();
                    setCurrentQRFullUrl(targetLotString);
                    QRCode.toDataURL(targetLotString, {
                      width: 320,
                      margin: 2,
                      color: {
                        dark: '#0e7490',
                        light: '#ffffff',
                      },
                    })
                      .then((url) => setGeneratedQRUrl(url))
                      .catch((err) => console.error(err));
                  }
                };

                return (
                  <div className="text-center space-y-4">
                    {/* LOT 선택 옵션 */}
                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-left">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                        <span>QR 생성 대상 LOT 선택</span>
                        <span className="text-[10px] text-cyan-700 font-semibold bg-cyan-100/60 px-2 py-0.5 rounded-full">
                          등록 LOT {combinedItemsList.length}건
                        </span>
                      </label>
                      <select
                        id="select-generate-lot"
                        value={activeGenItem.lotNumber}
                        onChange={(e) => setSelectedGenLot(e.target.value)}
                        className="w-full px-3 py-2 text-xs sm:text-sm font-mono font-bold text-cyan-950 bg-white rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                      >
                        {combinedItemsList.map((item) => (
                          <option key={item.lotNumber} value={item.lotNumber}>
                            {item.lotNumber} — {item.productName}
                          </option>
                        ))}
                      </select>

                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {combinedItemsList.map((item) => (
                          <button
                            key={item.lotNumber}
                            type="button"
                            onClick={() => setSelectedGenLot(item.lotNumber)}
                            className={`text-[11px] font-mono px-2.5 py-1 rounded-lg border transition-all ${
                              selectedGenLot.toUpperCase() === item.lotNumber.toUpperCase()
                                ? 'bg-cyan-700 text-white font-bold border-cyan-800 shadow-sm'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {item.lotNumber}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* QR 코드 표시 박스 */}
                    {generatedQRUrl && (
                      <div className="inline-block p-4 bg-white border-2 border-cyan-600/30 rounded-2xl shadow-lg max-w-xs w-full">
                        <img
                          id="generated-qr-preview-img"
                          src={generatedQRUrl}
                          alt={`QR Code ${activeGenItem.lotNumber}`}
                          className="w-48 h-48 mx-auto object-contain"
                        />
                        <div className="mt-3 pt-3 border-t border-slate-100">
                          <p className="text-sm font-mono font-black text-cyan-900">{activeGenItem.lotNumber}</p>
                          <p className="text-xs text-slate-600 font-bold mt-1 line-clamp-1">{activeGenItem.productName}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {activeGenItem.collectionLocation} · {activeGenItem.gearType}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* 액션 버튼 */}
                    <div className="flex justify-center gap-2.5 pt-1">
                      <a
                        id="btn-download-generated-qr"
                        href={generatedQRUrl}
                        download={`${activeGenItem.lotNumber}_QR.png`}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-cyan-700 hover:bg-cyan-800 active:bg-cyan-900 text-white text-xs font-bold rounded-xl transition-colors shadow-sm min-h-[44px]"
                      >
                        <Download className="w-4 h-4" />
                        <span>QR 이미지 다운로드</span>
                      </a>

                      <button
                        id="btn-regenerate-qr"
                        type="button"
                        onClick={handleRegenerate}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-300 transition-colors min-h-[44px]"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>다시 생성</span>
                      </button>
                    </div>
                  </div>
                );
              })()}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-100 px-5 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>바다순환 블록체인 이력 원장 연동</span>
          </div>
          <button
            id="qr-modal-bottom-cancel"
            onClick={onClose}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
