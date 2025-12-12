import React from 'react';
import { EmployeeInfo } from '../types';

interface Props {
  info: EmployeeInfo;
  onChange: (field: keyof EmployeeInfo, value: string) => void;
}

export const EmployeeHeader: React.FC<Props> = ({ info, onChange }) => {
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm border border-brand-100 mb-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
        <div className="flex items-center">
          <label className="w-28 text-sm font-semibold text-brand-800 whitespace-nowrap">ชื่อ-นามสกุล:</label>
          <input
            type="text"
            value={info.name}
            onChange={(e) => onChange('name', e.target.value)}
            className="flex-1 border-b border-gray-300 focus:border-brand-500 outline-none px-2 py-1.5 bg-transparent placeholder-gray-300 transition-colors leading-relaxed"
            placeholder="ระบุชื่อ-นามสกุล"
          />
        </div>
        <div className="flex items-center">
          <label className="w-28 text-sm font-semibold text-brand-800 whitespace-nowrap">วันที่:</label>
          <input
            type="text"
            value={info.date}
            onChange={(e) => onChange('date', e.target.value)}
            className="flex-1 border-b border-gray-300 focus:border-brand-500 outline-none px-2 py-1.5 bg-transparent placeholder-gray-300 transition-colors leading-relaxed"
            placeholder="ระบุวันที่"
          />
        </div>
        <div className="flex items-center">
          <label className="w-28 text-sm font-semibold text-brand-800 whitespace-nowrap">ตำแหน่ง:</label>
          <input
            type="text"
            value={info.position}
            onChange={(e) => onChange('position', e.target.value)}
            className="flex-1 border-b border-gray-300 focus:border-brand-500 outline-none px-2 py-1.5 bg-transparent text-gray-700 leading-relaxed"
          />
        </div>
        <div className="flex items-center">
          <label className="w-28 text-sm font-semibold text-brand-800 whitespace-nowrap">แผนก:</label>
          <input
            type="text"
            value={info.department}
            onChange={(e) => onChange('department', e.target.value)}
            className="flex-1 border-b border-gray-300 focus:border-brand-500 outline-none px-2 py-1.5 bg-transparent text-gray-700 leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
};
