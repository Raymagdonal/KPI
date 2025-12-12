import React, { useState, useRef, useCallback } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Printer, Download, Star } from 'lucide-react';
import { EmployeeHeader } from './components/EmployeeHeader';
import { KPIItemRow } from './components/KPIItemRow';
import { FooterSummary } from './components/FooterSummary';
import { INITIAL_KPI_DATA, INITIAL_EMPLOYEE_INFO } from './constants';
import { KPIState, EmployeeInfo } from './types';

function App() {
  const contentRef = useRef<HTMLDivElement>(null);
  const [employeeInfo, setEmployeeInfo] = useState<EmployeeInfo>(INITIAL_EMPLOYEE_INFO);
  
  // Initialize state map for each KPI item
  const [kpiStates, setKpiStates] = useState<Record<number, KPIState>>(() => {
    const initialState: Record<number, KPIState> = {};
    INITIAL_KPI_DATA.forEach(item => {
      initialState[item.id] = { rating: 0, note: '' };
    });
    return initialState;
  });

  const handleInfoChange = (field: keyof EmployeeInfo, value: string) => {
    setEmployeeInfo(prev => ({ ...prev, [field]: value }));
  };

  const handleRate = (id: number, rating: number) => {
    setKpiStates(prev => ({
      ...prev,
      [id]: { ...prev[id], rating }
    }));
  };

  const handleNoteChange = (id: number, note: string) => {
    setKpiStates(prev => ({
      ...prev,
      [id]: { ...prev[id], note }
    }));
  };

  const calculateTotalScore = useCallback(() => {
    let total = 0;
    INITIAL_KPI_DATA.forEach(item => {
      const state = kpiStates[item.id];
      if (state.rating > 0) {
        // Formula: (Rating / 5) * Weight
        total += (state.rating / 5) * item.weight;
      }
    });
    return total;
  }, [kpiStates]);

  const handlePrint = () => {
    if (!contentRef.current) {
      window.print();
      return;
    }

    const el = contentRef.current;
    // Apply compact styles so layout/images shrink to fit a single page
    el.classList.add('pdf-compact', 'keep-together');

    // Give the browser a moment to apply styles, then open print dialog.
    // We remove the class shortly after to restore UI. Some browsers
    // don't block on window.print(), so we use a timeout to remove styles.
    setTimeout(() => {
      try {
        window.print();
      } finally {
        setTimeout(() => {
          el.classList.remove('pdf-compact', 'keep-together');
        }, 800);
      }
    }, 120);
  };

  const handleDownloadPDF = async () => {
    if (!contentRef.current) return;

    const el = contentRef.current;
    // We'll create an offscreen clone to capture to avoid scroll/clipping issues.
    const clone = el.cloneNode(true) as HTMLElement;
    // Apply compact class to clone
    clone.classList.add('pdf-compact');
    // Ensure clone is sized naturally for capture
    clone.style.position = 'absolute';
    clone.style.left = '-9999px';
    clone.style.top = '0';
    clone.style.width = `${el.offsetWidth}px`;
    clone.style.maxWidth = 'none';
    document.body.appendChild(clone);

    // If we need KPI #4 to start on page 2, find it in the clone and add margin
    const targetKpiId = 4;
    const targetElClone = clone.querySelector(`[data-kpi-id="${targetKpiId}"]`) as HTMLElement | null;
    let originalMarginTopClone: string | null = null;
    try {
      if (targetElClone) {
        const mmToPx = 96 / 25.4;
        const pageHeightPx = 297 * mmToPx;
        const cloneRect = clone.getBoundingClientRect();
        const targetRect = targetElClone.getBoundingClientRect();
        const elementTopPx = targetRect.top - cloneRect.top;
        if (elementTopPx < pageHeightPx) {
          const neededShift = Math.ceil(pageHeightPx - elementTopPx + 4);
          originalMarginTopClone = targetElClone.style.marginTop || '';
          targetElClone.style.marginTop = `${neededShift}px`;
        }
      }

      // Wait for webfonts to load for accurate rendering
      if ((document as any).fonts && (document as any).fonts.ready) {
        await (document as any).fonts.ready;
      }

      const canvas = await html2canvas(clone, {
        scale: Math.min(window.devicePixelRatio || 1, 2),
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      // Prepare PDF by slicing the captured canvas into A4-sized slices
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidthMm = 210;
      const pageHeightMm = 297;

      // convert image to data and compute mm heights
      const imgData = canvas.toDataURL('image/png');
      const imgWidthPx = canvas.width;
      const imgHeightPx = canvas.height;
      const pxPerMm = imgWidthPx / pageWidthMm; // pixels representing 1 mm in output
      const pageHeightPx = Math.floor(pageHeightMm * pxPerMm);

      // If content fits in one page, just add single image scaled to page
      if (imgHeightPx <= pageHeightPx) {
        const imgHeightMm = (imgHeightPx * pageWidthMm) / imgWidthPx;
        pdf.addImage(imgData, 'PNG', 0, 0, pageWidthMm, imgHeightMm);
      } else {
        // Slice top
        const slice1 = document.createElement('canvas');
        slice1.width = imgWidthPx;
        slice1.height = Math.min(pageHeightPx, imgHeightPx);
        const s1ctx = slice1.getContext('2d');
        if (s1ctx) s1ctx.drawImage(canvas, 0, 0, imgWidthPx, slice1.height, 0, 0, imgWidthPx, slice1.height);
        const slice1Data = slice1.toDataURL('image/png');
        pdf.addImage(slice1Data, 'PNG', 0, 0, pageWidthMm, (slice1.height * pageWidthMm) / imgWidthPx);

        // Slice remainder for page 2
        const remainingHeight = imgHeightPx - slice1.height;
        const slice2 = document.createElement('canvas');
        slice2.width = imgWidthPx;
        slice2.height = remainingHeight;
        const s2ctx = slice2.getContext('2d');
        if (s2ctx) s2ctx.drawImage(canvas, 0, slice1.height, imgWidthPx, remainingHeight, 0, 0, imgWidthPx, remainingHeight);
        pdf.addPage();
        pdf.addImage(slice2.toDataURL('image/png'), 'PNG', 0, 0, pageWidthMm, (slice2.height * pageWidthMm) / imgWidthPx);
      }

      pdf.save(`KPI_Appraisal_${employeeInfo.name || 'Form'}.pdf`);
    } catch (error) {
      console.error('Error generating PDF', error);
      alert('Failed to generate PDF. Please try using the Print button and "Save as PDF".');
    } finally {
      // restore any temporary margin applied to clone
      try {
        if (targetElClone && originalMarginTopClone !== null) {
          targetElClone.style.marginTop = originalMarginTopClone;
        }
      } catch (e) {
        // ignore
      }
      // remove clone
      try { document.body.removeChild(clone); } catch (e) { }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 font-sans">
      
      {/* Action Bar (Floating on Desktop, Fixed on Mobile) */}
      <div className="fixed bottom-6 right-6 md:top-6 md:right-6 md:bottom-auto z-50 flex gap-3 no-print">
        <button 
          onClick={handlePrint}
          className="flex items-center gap-2 bg-white text-brand-700 px-4 py-2 rounded-full shadow-lg hover:shadow-xl hover:bg-brand-50 border border-brand-200 transition-all font-semibold"
        >
          <Printer size={18} />
          <span className="hidden sm:inline">พิมพ์ (Print)</span>
        </button>
        <button 
          onClick={handleDownloadPDF}
          className="flex items-center gap-2 bg-brand-600 text-white px-4 py-2 rounded-full shadow-lg hover:shadow-xl hover:bg-brand-700 transition-all font-semibold"
        >
          <Download size={18} />
          <span className="hidden sm:inline">บันทึก PDF</span>
        </button>
      </div>

      {/* Main A4 Container */}
      <div className="max-w-[210mm] mx-auto bg-white shadow-2xl min-h-[297mm] relative" ref={contentRef}>
        
        {/* Header Strip */}
        <div className="bg-brand-800 text-white p-5 flex justify-between items-end">
          <div>
             <h1 className="text-xl font-bold uppercase tracking-wide">แบบประเมินผลการปฏิบัติงาน</h1>
             <p className="text-brand-200 text-sm mt-1 opacity-80">Performance Appraisal Form (KPIs) 2568</p>
          </div>
          <div className="bg-white/10 px-3 py-1 rounded border border-white/20 text-xs tracking-widest font-semibold">
            CONFIDENTIAL
          </div>
        </div>

        <div className="p-6">
          {/* Employee Info Section */}
          <EmployeeHeader info={employeeInfo} onChange={handleInfoChange} />

          {/* Rating Legend */}
          <div className="flex justify-end gap-4 text-xs text-gray-500 mb-2 px-2">
             <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500"></span> 5-ดีเลิศ</div>
             <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500"></span> 4-ดีมาก</div>
             <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-300"></span> 3-ดี</div>
             <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-500"></span> 2-พอใช้</div>
             <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span> 1-ปรับปรุง</div>
          </div>

          {/* KPI Table Header */}
          <div className="bg-brand-50 border-y-2 border-brand-200 grid grid-cols-12 gap-4 p-3 text-sm font-bold text-brand-800 uppercase tracking-tight">
            <div className="col-span-12 md:col-span-7 pl-2">ตัวชี้วัด (KPIs)</div>
            <div className="col-span-2 md:col-span-1 text-center">น้ำหนัก</div>
            <div className="col-span-10 md:col-span-3 text-right pr-2">คะแนน (Score)</div>
          </div>

          {/* KPI List */}
          <div className="divide-y divide-gray-100 mb-6">
            {INITIAL_KPI_DATA.map((item) => (
              <KPIItemRow 
                key={item.id} 
                data={item} 
                state={kpiStates[item.id]} 
                onRate={(r) => handleRate(item.id, r)}
                onNoteChange={(n) => handleNoteChange(item.id, n)}
              />
            ))}
          </div>

          {/* Summary & Signatures */}
          <FooterSummary totalScore={calculateTotalScore()} />
          
          <div className="mt-6 text-center text-gray-300 text-[10px] no-print">
            เอกสารภายในบริษัท เจ้าพระยาวีรวงค์จำกัด | V.Compact 3.0 System Generated
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
