import React, { useState } from 'react';
import { 
  Search, 
  FileCheck2, 
  MapPin, 
  Calendar, 
  Scale, 
  Layers, 
  Droplets, 
  Cpu, 
  Factory, 
  PackageCheck, 
  Copy, 
  Check, 
  ExternalLink, 
  Award, 
  ShieldCheck, 
  Leaf, 
  Zap, 
  Waves,
  Sparkles,
  QrCode,
  AlertCircle,
  FileText,
  Building2,
  Database
} from 'lucide-react';
import { RecyclingItem, ProcessStage, ProcessStageId, NavTab } from '../types';

interface HistoryQueryViewProps {
  item: RecyclingItem;
  allItems: RecyclingItem[];
  onSelectItem: (item: RecyclingItem) => void;
  onOpenCertificate: () => void;
  onOpenScanner: () => void;
  onOpenEvidence?: (stageId?: ProcessStageId) => void;
  onSelectTab?: (tab: NavTab) => void;
}

export const HistoryQueryView: React.FC<HistoryQueryViewProps> = ({
  item,
  allItems,
  onSelectItem,
  onOpenCertificate,
  onOpenScanner,
  onOpenEvidence,
  onSelectTab,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const filteredItems = allItems.filter(i => 
    i.lotNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.batchNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.gearType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.collectionLocation.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div id="history-query-view" className="space-y-6">
      
      {/* Search & LOT Switcher Bar */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (filteredItems.length > 0) {
              onSelectItem(filteredItems[0]);
              setSearchTerm('');
            }
          }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            <input
              id="history-search-input"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="LOT 번호, Batch 번호, 폐어구 종류, 수거 지역으로 검색... (Enter로 이동)"
              className="w-full pl-10 pr-4 py-2.5 sm:py-3 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-slate-50/50 min-h-[44px]"
            />
          </div>

          <button
            id="history-btn-scan-qr"
            type="button"
            onClick={onOpenScanner}
            className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm px-4 py-2.5 sm:py-3 rounded-xl transition-colors shrink-0 min-h-[44px]"
          >
            <QrCode className="w-4 h-4 text-cyan-400" />
            <span>QR코드로 조회</span>
          </button>
        </form>

        {/* Quick Suggestion Chips if searching with results */}
        {searchTerm && filteredItems.length > 0 && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 font-semibold self-center">검색 결과 ({filteredItems.length}건):</span>
            {filteredItems.map(res => (
              <button
                key={res.lotNumber}
                onClick={() => {
                  onSelectItem(res);
                  setSearchTerm('');
                }}
                className="text-xs font-mono px-3 py-1.5 bg-cyan-50 text-cyan-800 border border-cyan-200 rounded-lg hover:bg-cyan-100 font-bold transition-colors min-h-[36px] flex items-center"
              >
                {res.lotNumber} ({res.productName.slice(0, 15)}...)
              </button>
            ))}
          </div>
        )}

        {/* Zero Results Notice */}
        {searchTerm && filteredItems.length === 0 && (
          <div className="mt-3 pt-3 border-t border-slate-100 bg-rose-50/70 p-3.5 rounded-xl border border-rose-200 text-xs">
            <div className="flex items-center gap-2 text-rose-800 font-bold mb-1">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>'{searchTerm}'에 해당하는 폐어구 이력 정보를 찾을 수 없습니다.</span>
            </div>
            <p className="text-rose-700 text-[11px] mb-2.5">
              등록되어 있는 실증 LOT 샘플 번호를 직접 선택하시거나 QR 스캔을 이용해 주세요.
            </p>
            <div className="flex flex-wrap gap-1.5 items-center">
              <span className="text-[11px] font-bold text-slate-600 mr-1">등록된 LOT:</span>
              {allItems.map(sample => (
                <button
                  key={sample.lotNumber}
                  type="button"
                  onClick={() => {
                    onSelectItem(sample);
                    setSearchTerm('');
                  }}
                  className="text-xs font-mono bg-white hover:bg-cyan-50 text-cyan-800 border border-cyan-200 px-2.5 py-1 rounded-md font-bold transition-colors"
                >
                  {sample.lotNumber}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="text-[11px] text-slate-500 hover:text-slate-800 underline ml-2"
              >
                검색어 지우기
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Primary LOT Master Overview Card */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        
        {/* Card Header Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-cyan-950 to-slate-900 text-white p-5 sm:p-7 relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-6">
            <Waves className="w-48 h-48 text-cyan-300" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-3 py-1 rounded-full text-xs font-mono font-black bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                  LOT NO. {item.lotNumber}
                </span>
                <button
                  onClick={() => copyToClipboard(item.lotNumber, 'lot')}
                  className="p-1 text-slate-300 hover:text-white rounded transition-colors"
                  title="LOT 복사"
                >
                  {copiedField === 'lot' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
                <span className="text-xs font-mono text-slate-400">
                  BATCH: {item.batchNumber}
                </span>
                <span className="text-xs font-mono text-slate-400">
                  PROD-ID: {item.productId}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30 uppercase">
                  DEMO / SAMPLE DATA
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                {item.productName}
              </h2>
              <p className="text-xs sm:text-sm text-cyan-200/80 mt-1">
                카테고리: {item.category} · 수거지: {item.collectionLocation}
              </p>
            </div>

            <div className="flex flex-col sm:items-end gap-2 shrink-0">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
                  item.verificationStatus === 'VERIFIED'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                    : item.verificationStatus === 'IN_PROGRESS'
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-400/40'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                {item.verificationStatusLabel} ({item.verificationScore}% 검증)
              </span>

              <div className="flex gap-2">
                {onOpenEvidence && (
                  <button
                    onClick={() => onOpenEvidence()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-900/60 text-cyan-200 font-bold text-xs hover:bg-cyan-800/80 border border-cyan-600/40 transition-colors"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>실사 증빙자료</span>
                  </button>
                )}

                <button
                  id="btn-view-official-cert"
                  onClick={onOpenCertificate}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white text-slate-900 font-bold text-xs hover:bg-slate-100 transition-colors shadow-sm"
                >
                  <Award className="w-3.5 h-3.5 text-amber-600" />
                  <span>인증서 샘플</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Metadata Strip */}
        <div className="px-5 sm:px-7 py-3 bg-slate-50 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">데이터 생성/수정</span>
            <span className="text-slate-700 font-semibold">{item.dataCreatedAt} (최종: {item.lastUpdatedAt})</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">데이터 출처 (Source)</span>
            <span className="text-slate-700 font-semibold truncate block">{item.dataSource}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">증빙 등록 상태</span>
            <span className="text-emerald-700 font-bold">{item.evidenceStatus}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">인증 상태</span>
            <span className="text-amber-800 font-bold">{item.certStatusLabel} (확인 필요)</span>
          </div>
        </div>

        {/* Essential 6 Core Parameter Grid */}
        <div className="p-5 sm:p-7 border-b border-slate-100">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
            폐어구 수거 기본 이력 핵심 정보
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* 1. 수거 장소 & 해역 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-2 text-cyan-700 font-bold text-xs mb-1">
                <MapPin className="w-4 h-4" />
                <span>수거 장소 및 해역</span>
              </div>
              <p className="text-sm font-bold text-slate-900">{item.collectionLocation}</p>
              <p className="text-xs text-slate-500 mt-0.5">{item.seaArea}</p>
            </div>

            {/* 2. 수거 날짜 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-2 text-cyan-700 font-bold text-xs mb-1">
                <Calendar className="w-4 h-4" />
                <span>수거 날짜</span>
              </div>
              <p className="text-sm font-bold text-slate-900">{item.collectionDate}</p>
              <p className="text-xs text-slate-500 mt-0.5">인양 및 집하 완료 일시</p>
            </div>

            {/* 3. 폐어구 종류 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-2 text-cyan-700 font-bold text-xs mb-1">
                <Layers className="w-4 h-4" />
                <span>수거 폐어구 종류</span>
              </div>
              <p className="text-sm font-bold text-slate-900">{item.gearType}</p>
              <p className="text-xs text-slate-500 mt-0.5">재활용 대상 고분자 소재</p>
            </div>

            {/* 4. 수거 중량 vs 최종 제품 산출 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-2 text-cyan-700 font-bold text-xs mb-1">
                <Scale className="w-4 h-4" />
                <span>수거 중량 / 최종 산출량</span>
              </div>
              <p className="text-sm font-bold text-slate-900">
                {item.totalCollectedWeightKg.toLocaleString()} kg → {item.finalProductYieldKg.toLocaleString()} kg
              </p>
              <p className="text-xs text-emerald-600 font-semibold mt-0.5">
                전체 유효 자원화율: {Math.round((item.finalProductYieldKg / item.totalCollectedWeightKg) * 100)}%
              </p>
            </div>

            {/* 5. 탄소 저감량 */}
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs mb-1">
                <Leaf className="w-4 h-4 text-emerald-600" />
                <span>온실가스(CO2) 저감 산정값</span>
              </div>
              <p className="text-sm font-black text-emerald-950">
                {item.carbonReductionKg.toLocaleString()} kg CO2-eq
              </p>
              <p className="text-xs text-emerald-700 mt-0.5">신재 플라스틱 대체 표준 원단위 (DEMO)</p>
            </div>

            {/* 6. 에너지 및 해양 보호 */}
            <div className="p-4 rounded-xl bg-cyan-50/70 border border-cyan-200">
              <div className="flex items-center gap-2 text-cyan-800 font-bold text-xs mb-1">
                <Zap className="w-4 h-4 text-cyan-600" />
                <span>에너지 절감 & 해양수 보호</span>
              </div>
              <p className="text-sm font-black text-cyan-950">
                {item.energySavedKwh.toLocaleString()} kWh 절감
              </p>
              <p className="text-xs text-cyan-700 mt-0.5">
                해양수 약 {item.oceanWaterProtectedLiters.toLocaleString()}L 오염 예방 (DEMO)
              </p>
            </div>

          </div>
        </div>

        {/* Chronological Lifecycle Summary Table */}
        <div className="p-5 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-cyan-600" />
                <span>전 공정 단계별 이력 요약 (시간순 정렬)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                총 6개 단계 정밀 기록 (DEMO) · 클릭 시 각 공정의 상세 타임라인 및 실사 성적서를 확인합니다.
              </p>
            </div>

            {onSelectTab && (
              <button
                id="btn-goto-tracking-timeline"
                onClick={() => onSelectTab('tracking')}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white font-bold text-xs transition-colors shadow-xs shrink-0 min-h-[38px]"
              >
                <span>6단계 전주기 타임라인 추적 보기</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-xs text-left">
              <thead className="bg-slate-50 font-bold text-slate-700">
                <tr>
                  <th scope="col" className="px-4 py-3">공정 단계</th>
                  <th scope="col" className="px-4 py-3">수행 일시</th>
                  <th scope="col" className="px-4 py-3">수행 장소 및 시설</th>
                  <th scope="col" className="px-4 py-3">담당 기관/공정처</th>
                  <th scope="col" className="px-4 py-3">산출 중량</th>
                  <th scope="col" className="px-4 py-3">실사 증빙</th>
                  <th scope="col" className="px-4 py-3">상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {item.stages.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3 font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-cyan-100 text-cyan-800 flex items-center justify-center text-[10px] font-bold">
                        {st.stepNumber}
                      </span>
                      <span>{st.koreanName}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 font-mono">{st.date}</td>
                    <td className="px-4 py-3 text-slate-700 font-medium">{st.location}</td>
                    <td className="px-4 py-3 text-slate-600">{st.operator}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800">
                      {st.outputWeightKg ? `${st.outputWeightKg.toLocaleString()} kg` : '-'}
                    </td>
                    <td className="px-4 py-3">
                      {onOpenEvidence ? (
                        <button
                          onClick={() => onOpenEvidence(st.id)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-800 rounded font-bold text-[11px] border border-cyan-200"
                        >
                          <FileText className="w-3 h-3 text-cyan-600" />
                          <span>증빙 {st.evidenceCount || 2}건</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-500">증빙 {st.evidenceCount || 2}건</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          st.status === 'COMPLETED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : st.status === 'IN_PROGRESS'
                            ? 'bg-blue-100 text-blue-800'
                            : st.status === 'WARNING'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {st.status === 'COMPLETED' ? '완료' : st.status === 'IN_PROGRESS' ? '진행중' : st.status === 'WARNING' ? '확인필요' : '대기'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Final Product Showcase Banner */}
        <div className="bg-slate-50 p-5 sm:p-7 border-t border-slate-200">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
            최종 업사이클링 제품 정보 (DEMO)
          </h3>

          <div className="flex flex-col sm:flex-row gap-5 items-center bg-white p-4 sm:p-5 rounded-2xl border border-slate-200">
            <img
              src={item.finalProductDetails.productImageUrl}
              alt={item.finalProductDetails.productName}
              className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-xl border border-slate-200 shrink-0 shadow-xs"
            />
            <div className="flex-1 space-y-1.5 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-slate-900 text-base">
                  {item.finalProductDetails.productName}
                </span>
                <span className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold">
                  {item.finalProductDetails.modelCode}
                </span>
              </div>
              <p className="text-slate-600 font-medium">
                <strong>소재 구성:</strong> {item.finalProductDetails.materialComposition}
              </p>
              <p className="text-slate-600">
                <strong>제조사:</strong> {item.finalProductDetails.manufacturer} · <strong>출시일:</strong> {item.finalProductDetails.releaseDate}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {item.finalProductDetails.ecoCertifications.map((cert, cIdx) => (
                  <span key={cIdx} className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-900 rounded border border-amber-200">
                    {cert}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
