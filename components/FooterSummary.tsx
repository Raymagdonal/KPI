import React from 'react';
import { GradingScale } from '../types';

interface Props {
  totalScore: number;
}

export const FooterSummary: React.FC<Props> = ({ totalScore }) => {
  const getGrade = (score: number): GradingScale => {
    if (score >= 90) return { grade: 'A', label: 'ดีเลิศ (Excellent)', color: 'text-green-600' };
    if (score >= 80) return { grade: 'B', label: 'ดีมาก (Very Good)', color: 'text-blue-600' };
    if (score >= 70) return { grade: 'C', label: 'ดี (Good)', color: 'text-blue-400' };
    if (score >= 60) return { grade: 'D', label: 'พอใช้ (Fair)', color: 'text-yellow-600' };
    return { grade: 'E', label: 'ปรับปรุง (Improvement)', color: 'text-red-600' };
  };

  const gradeInfo = getGrade(totalScore);

  return (
    <div className="mt-4 bg-white rounded-lg shadow-sm border border-brand-100 overflow-hidden page-break">
      {/* Score Summary */}
      <div className="grid grid-cols-2 divide-x divide-brand-100">
        <div className="p-4 flex items-center justify-between bg-brand-50/30">
          <span className="font-bold text-brand-900">รวมคะแนน (Total)</span>
          <div className="text-right">
             <span className="text-3xl font-bold text-brand-700">{totalScore.toFixed(2)}</span>
             <span className="text-gray-400 text-sm ml-1">/ 100</span>
          </div>
        </div>
        <div className="p-4 flex items-center justify-between">
           <span className="font-bold text-brand-900">เกรด (Grade)</span>
           <div className="text-right flex flex-col items-end">
              <span className={`text-4xl font-black ${gradeInfo.color}`}>{gradeInfo.grade}</span>
              <span className="text-xs text-gray-500 mt-1">{gradeInfo.label}</span>
           </div>
        </div>
      </div>

      {/* Signatures */}
      <div className="border-t border-brand-100 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
            <div className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-brand-900 mb-6">ผู้ประเมิน:</span>
                <div className="border-b border-gray-300 w-full mb-2"></div>
                <div className="flex justify-between text-xs text-gray-500">
                    <span>วันที่: .......................................</span>
                    <span>( ผู้จัดการทั่วไป )</span>
                </div>
            </div>
            <div className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-brand-900 mb-6">รับทราบผล:</span>
                <div className="border-b border-gray-300 w-full mb-2"></div>
                <div className="flex justify-between text-xs text-gray-500">
                    <span>วันที่: .......................................</span>
                    <span>( หัวหน้าแผนกไอที )</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
