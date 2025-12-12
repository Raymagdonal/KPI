import React, { useState } from 'react';
import { ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { KPIItemData, KPIState } from '../types';

interface Props {
  data: KPIItemData;
  state: KPIState;
  onRate: (rating: number) => void;
  onNoteChange: (note: string) => void;
}

export const KPIItemRow: React.FC<Props> = ({ data, state, onRate, onNoteChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  // Calculate weighted score for display
  const weightedScore = state.rating > 0 
    ? ((state.rating * data.weight) / 5).toFixed(2) 
    : '-';

  // Add top padding to item 4 to move it down approx 3 lines (pt-14 is 3.5rem)
  const containerClass = `bg-white border-b border-brand-100 last:border-b-0 hover:bg-brand-50/30 transition-colors page-break ${
    data.id === 4 ? 'pt-14' : ''
  }`;

  return (
    <div className={containerClass} data-kpi-id={data.id}>
      <div className="p-4 grid grid-cols-12 gap-4">
        
        {/* Header / Title Section */}
        <div className="col-span-12 md:col-span-7 cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
          <div className="flex items-start gap-2">
            <button 
              className="mt-1 text-brand-400 hover:text-brand-600 transition-colors flex-shrink-0"
              aria-label="Toggle details"
            >
              {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
            <div>
              <h3 className="font-semibold text-brand-900 text-sm md:text-base leading-relaxed">{data.title}</h3>
              <p className="text-xs md:text-sm text-gray-500 mt-1 leading-relaxed">
                {data.description}
              </p>
              {!isOpen && (
                <p className="text-xs text-brand-400 mt-1 font-medium">
                  คลิกเพื่อดูเกณฑ์การวัดผล (1-5)
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Weight Display */}
        <div className="col-span-2 md:col-span-1 flex items-center justify-center">
          <span className="bg-brand-100 text-brand-700 text-xs font-bold px-2 py-1 rounded-full whitespace-nowrap">
            {data.weight}%
          </span>
        </div>

        {/* Rating Section */}
        <div className="col-span-10 md:col-span-3 flex flex-col items-end justify-center">
          <div className="flex gap-1 mb-1">
            {[1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                onClick={() => onRate(num)}
                className={`w-8 h-8 rounded-md text-sm font-bold transition-all border ${
                  state.rating === num
                    ? 'bg-brand-600 text-white border-brand-600 shadow-md transform scale-105'
                    : 'bg-white text-gray-400 border-gray-200 hover:border-brand-300 hover:text-brand-500'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
          <div className="text-xs text-gray-400 mr-1 whitespace-nowrap">
            ผลลัพธ์: <span className="font-medium text-brand-600">{weightedScore}</span> คะแนน
          </div>
        </div>
      </div>

      {/* Collapsible Details & Note Section */}
      {isOpen && (
        <div className="bg-brand-50/50 px-4 py-3 border-t border-brand-100 ml-8 md:ml-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
             <div className="text-sm space-y-2 text-gray-600 bg-white p-3 rounded border border-brand-100 h-fit">
                <p className="font-semibold text-brand-700 text-xs mb-2 border-b border-brand-100 pb-1">เกณฑ์การวัดผล (Criteria):</p>
                <div className="space-y-2">
                  <div className="flex gap-2 text-xs">
                      <span className="font-bold text-green-600 min-w-[15px]">5:</span>
                      <span className="leading-relaxed">{data.criteria.score5}</span>
                  </div>
                  <div className="flex gap-2 text-xs">
                      <span className="font-bold text-blue-600 min-w-[15px]">4:</span>
                      <span className="leading-relaxed">{data.criteria.score4}</span>
                  </div>
                  <div className="flex gap-2 text-xs">
                      <span className="font-bold text-blue-400 min-w-[15px]">3:</span>
                      <span className="leading-relaxed">{data.criteria.score3}</span>
                  </div>
                  <div className="flex gap-2 text-xs">
                      <span className="font-bold text-yellow-500 min-w-[15px]">2:</span>
                      <span className="leading-relaxed">{data.criteria.score2}</span>
                  </div>
                  <div className="flex gap-2 text-xs">
                      <span className="font-bold text-red-600 min-w-[15px]">1:</span>
                      <span className="leading-relaxed">{data.criteria.score1}</span>
                  </div>
                </div>
             </div>
             
             <div className="flex flex-col">
                <label className="text-xs font-semibold text-brand-800 mb-1 flex items-center gap-1">
                   <AlertCircle size={12} /> หมายเหตุ / ความคิดเห็นเพิ่มเติม:
                </label>
                <textarea
                  value={state.note}
                  onChange={(e) => onNoteChange(e.target.value)}
                  placeholder="กรอกรายละเอียดผลการปฏิบัติงาน หรือเหตุผลประกอบการให้คะแนน (2-3 บรรทัด)"
                  className="w-full flex-1 p-2 text-sm border border-gray-300 rounded focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none resize-none bg-white min-h-[80px]"
                />
             </div>
          </div>
        </div>
      )}
    </div>
  );
};