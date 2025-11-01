import React, { useState } from 'react';
import type { Bill } from '../types';

// Declare globals for TypeScript as they are loaded from CDN
declare const html2canvas: any;
declare const jspdf: { jsPDF: new (options?: any) => any };


interface SlipPreviewProps {
  data: Bill | null;
}

const SlipPreview: React.FC<SlipPreviewProps> = ({ data }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  if (!data) {
    return (
      <div className="glass-card p-8 rounded-2xl shadow-ios-lg flex flex-col items-center justify-center h-full min-h-[400px]">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 text-slate-400/50 mb-4" fill="none" viewBox="0 0 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 className="text-xl font-semibold text-slate-600">Slip Preview</h3>
        <p className="text-slate-500 mt-1">Generate a new slip or select a past one to view.</p>
      </div>
    );
  }

  const generatePdfDoc = async (billData: Bill) => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4'
    });

    const FONT_SIZES = { H1: 20, H2: 16, H3: 12, BODY: 10, SMALL: 8 };
    const MARGIN = { TOP: 20, LEFT: 20, RIGHT: 20, BOTTOM: 20 };
    const PAGE_WIDTH = doc.internal.pageSize.getWidth();
    const CONTENT_WIDTH = PAGE_WIDTH - MARGIN.LEFT - MARGIN.RIGHT;
    let y = MARGIN.TOP;
    const toCurrency = (num: number) => `₹${num.toFixed(2)}`;

    // -- HEADER --
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(FONT_SIZES.H1);
    doc.setTextColor('#007aff'); // brand-primary
    doc.text('Rent & Utility Invoice', MARGIN.LEFT, y);
    y += 10;

    // -- LANDLORD & INVOICE INFO --
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(FONT_SIZES.BODY);
    doc.setTextColor(40); // Dark grey
    doc.text(`From: ${billData.landlordName}`, MARGIN.LEFT, y);
    const invoiceId = `INV-${billData.id.substring(billData.id.length - 6).toUpperCase()}`;
    const issuedDate = new Date().toLocaleDateString('en-GB');
    const dueDate = new Date(billData.dueDate).toLocaleDateString('en-GB');
    doc.text(`Invoice #: ${invoiceId}`, PAGE_WIDTH - MARGIN.RIGHT, y, { align: 'right' });
    y += 6;
    doc.text(`Date Issued: ${issuedDate}`, PAGE_WIDTH - MARGIN.RIGHT, y, { align: 'right' });
    y += 6;
    doc.text(`Due Date: ${dueDate}`, PAGE_WIDTH - MARGIN.RIGHT, y, { align: 'right' });
    y += 6;

    // -- BILL TO --
    y += 10;
    doc.setFont('helvetica', 'bold');
    doc.text('Bill To:', MARGIN.LEFT, y);
    doc.setFont('helvetica', 'normal');
    y += 6;
    doc.text(billData.tenantName, MARGIN.LEFT, y);
    y += 6;
    const addressLines = doc.splitTextToSize(billData.address, CONTENT_WIDTH / 2 - 10);
    doc.text(addressLines, MARGIN.LEFT, y);
    y += addressLines.length * 5;

    y += 10;
    const tableTop = y;

    // -- TABLE HEADER --
    const col1X = MARGIN.LEFT, col2X = PAGE_WIDTH / 2.3, col3X = PAGE_WIDTH - MARGIN.RIGHT;
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(MARGIN.LEFT, y, CONTENT_WIDTH, 8, 'F');
    doc.text('Description', col1X + 2, y + 6);
    doc.text('Details', col2X, y + 6);
    doc.text('Amount', col3X, y + 6, { align: 'right' });
    y += 10;

    // -- TABLE ROWS --
    doc.setFont('helvetica', 'normal');
    const drawRow = (desc: string, details: string, amountStr: string) => {
        const detailsLines = doc.splitTextToSize(details, col3X - col2X - 5);
        doc.text(desc, col1X + 2, y + 5);
        doc.text(detailsLines, col2X, y + 5);
        doc.text(amountStr, col3X, y + 5, { align: 'right' });
        y += (detailsLines.length * 5) + 4;
        doc.setDrawColor(220, 220, 220);
        doc.line(MARGIN.LEFT, y - 2, PAGE_WIDTH - MARGIN.RIGHT, y - 2);
    };

    const formattedBillingPeriod = new Date(billData.billingPeriod + '-02').toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    drawRow(`Monthly Rent (${formattedBillingPeriod})`, '-', toCurrency(billData.rentAmount));
    const electricityDetails = `Units: ${billData.unitsConsumed} kWh (${billData.currentReading} - ${billData.prevReading})\nRate: ${toCurrency(billData.ratePerUnit)} / unit`;
    drawRow('Electricity Bill', electricityDetails, toCurrency(billData.electricityBill));
    if (billData.otherCharges > 0) drawRow('Other Charges', '-', toCurrency(billData.otherCharges));

    // -- TOTAL --
    y += 5;
    doc.setFontSize(FONT_SIZES.H3);
    doc.setFont('helvetica', 'bold');
    doc.text('Total Amount Due:', col2X, y);
    doc.text(toCurrency(billData.totalAmount), col3X, y, { align: 'right' });
    y += 10;

    // -- PAYMENT STATUS STAMP --
    if (billData.paymentStatus) {
        const isPaid = billData.paymentStatus === 'Paid';
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(isPaid ? '#22c55e' : '#ef4444');
        doc.text(billData.paymentStatus.toUpperCase(), PAGE_WIDTH / 1.7, tableTop - 15, { angle: -15 });
    }
    doc.setTextColor(40);

    // -- PAYMENT & METER IMAGES --
    let bottomContentY = y;
    if (billData.qrCodeImage) {
        doc.setFontSize(FONT_SIZES.BODY);
        doc.setFont('helvetica', 'bold');
        doc.text('Scan to Pay:', MARGIN.LEFT, y);
        y += 5;
        const qrSize = 35;
        try { doc.addImage(billData.qrCodeImage, 'PNG', MARGIN.LEFT, y, qrSize, qrSize); } 
        catch(e) { console.error("Failed to add QR image to PDF", e); }
        bottomContentY = Math.max(bottomContentY, y + qrSize);
    }

    if (billData.meterReadingImage) {
        const img = new Image();
        img.src = billData.meterReadingImage;
        await new Promise(resolve => { img.onload = resolve; img.onerror = resolve; });
        const MAX_WIDTH = 80, MAX_HEIGHT = 60;
        let imgWidth = img.width, imgHeight = img.height;
        if (imgWidth > MAX_WIDTH) { imgHeight = (imgHeight * MAX_WIDTH) / imgWidth; imgWidth = MAX_WIDTH; }
        if (imgHeight > MAX_HEIGHT) { imgWidth = (imgWidth * MAX_HEIGHT) / imgHeight; imgHeight = MAX_HEIGHT; }
        const imgX = PAGE_WIDTH - MARGIN.RIGHT - imgWidth;
        let imgY = bottomContentY - (billData.qrCodeImage ? 40 : 0);
        if (imgY + imgHeight + 10 > doc.internal.pageSize.getHeight() - MARGIN.BOTTOM) { doc.addPage(); imgY = MARGIN.TOP; }
        doc.setFontSize(FONT_SIZES.BODY);
        doc.setFont('helvetica', 'bold');
        doc.text('Meter Reading:', imgX, imgY - 2, { align: 'left'});
        try { doc.addImage(billData.meterReadingImage, 'PNG', imgX, imgY, imgWidth, imgHeight); }
        catch(e) { console.error("Failed to add meter image to PDF", e); }
    }

    // -- FOOTER --
    const footerY = doc.internal.pageSize.getHeight() - MARGIN.BOTTOM;
    doc.setDrawColor(220, 220, 220);
    doc.line(MARGIN.LEFT, footerY, PAGE_WIDTH - MARGIN.RIGHT, footerY);
    doc.setFontSize(FONT_SIZES.SMALL);
    doc.setTextColor(150);
    doc.text(`Generated on ${billData.slipGeneratedDate}. This is a computer-generated slip.`, PAGE_WIDTH / 2, footerY + 5, { align: 'center' });

    return doc;
  }

  const handleDownloadPdf = async () => {
    if (!data) return;
    setIsGenerating(true);
    try {
        const doc = await generatePdfDoc(data);
        const tenantName = data.tenantName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        const billingPeriod = data.billingPeriod.replace('-', '_');
        const fileName = `Rent_Slip_${tenantName}_${billingPeriod}.pdf`;
        doc.save(fileName);
    } catch (error) {
        console.error("Error generating PDF:", error);
        alert("Sorry, there was an error generating the PDF. Please try again.");
    } finally {
        setIsGenerating(false);
    }
  };

  const handleShare = async () => {
    if (!data) return;
    setIsSharing(true);
    try {
        const doc = await generatePdfDoc(data);
        const pdfBlob = doc.output('blob');

        const tenantName = data.tenantName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        const billingPeriod = data.billingPeriod.replace('-', '_');
        const fileName = `Rent_Slip_${tenantName}_${billingPeriod}.pdf`;
        
        const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });

        if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
            const formattedBillingPeriod = new Date(data.billingPeriod + '-02').toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            await navigator.share({
                files: [pdfFile],
                title: `Rent Slip for ${data.tenantName}`,
                text: `Here is the rent slip for ${formattedBillingPeriod}.`
            });
        } else {
            alert("Web Share API is not supported in this browser. Please download the PDF and share it manually.");
        }
    } catch (error) {
        if ((error as DOMException).name !== 'AbortError') {
            console.error("Error sharing PDF:", error);
            alert("Sorry, there was an error sharing the PDF. Please try again.");
        }
    } finally {
        setIsSharing(false);
    }
  };

  const formattedBillingPeriod = new Date(data.billingPeriod + '-02').toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const formattedDueDate = new Date(data.dueDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  
  const toCurrency = (num: number) => `₹${num.toFixed(2)}`;

  return (
    <div className="glass-card p-4 md:p-6 rounded-2xl shadow-ios-lg print:shadow-none print:p-0">
      <div id="slip-content" className="bg-white p-6 md:p-8 font-sans text-gray-800">
        {/* Header */}
        <div className="text-center pb-4 border-b">
          <h1 className="text-2xl font-bold text-blue-600">Rent & Utility Slip</h1>
          <p className="text-sm text-gray-500">For the month of {formattedBillingPeriod}</p>
        </div>

        {/* From/To Section */}
        <div className="flex justify-between mt-6 text-sm">
          <div>
            <p className="font-semibold text-gray-500 uppercase text-xs tracking-wider">FROM</p>
            <p className="font-bold text-lg">{data.landlordName}</p>
          </div>
          <div className="text-right">
            <p className="font-semibold text-gray-500 uppercase text-xs tracking-wider">TO</p>
            <p className="font-bold text-lg">{data.tenantName}</p>
            <p className="text-gray-600">{data.address}</p>
          </div>
        </div>

        {/* Payment Details Section */}
        <div className="mt-8">
          <h3 className="font-bold text-base mb-2">Payment Details</h3>
          <div className="space-y-1 text-sm border-t pt-2">
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Monthly Rent</span>
              <span className="font-medium">{toCurrency(data.rentAmount)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-t">
              <span className="text-gray-600">Other Charges</span>
              <span className="font-medium">{toCurrency(data.otherCharges)}</span>
            </div>
          </div>
        </div>

        {/* Electricity Bill Section */}
        <div className="mt-6">
          <h3 className="font-bold text-base mb-2">Electricity Bill</h3>
          <div className="rounded-lg bg-blue-50/50 p-4 text-sm">
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                <span className="text-gray-600">Current Reading</span>
                <span className="font-medium text-right">{data.currentReading} kWh</span>
                <span className="text-gray-600">Previous Reading</span>
                <span className="font-medium text-right">{data.prevReading} kWh</span>
                <span className="text-gray-600">Units Consumed</span>
                <span className="font-medium text-right">{data.unitsConsumed} kWh</span>
                <span className="text-gray-600">Rate per Unit</span>
                <span className="font-medium text-right">{toCurrency(data.ratePerUnit)}</span>
            </div>
             <div className="flex justify-between items-center pt-3 mt-3 border-t font-bold">
                <span>Electricity Total</span>
                <span>{toCurrency(data.electricityBill)}</span>
            </div>
             {data.meterReadingImage && (
              <div className="mt-4 pt-4 border-t">
                  <p className="text-sm font-semibold text-gray-600 mb-2">Meter Reading Image</p>
                  <img src={data.meterReadingImage} alt="Meter Reading" className="rounded-lg max-w-[200px] mx-auto" crossOrigin="anonymous" />
              </div>
            )}
          </div>
        </div>

        {/* Total Amount Due Section */}
        <div className="mt-8 pt-4 border-t-2 border-blue-500">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-lg font-bold">Total Amount Due</p>
              <p className="text-xs text-gray-500">Due by: {formattedDueDate}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-blue-600">{toCurrency(data.totalAmount)}</p>
              {data.paymentStatus === 'Paid' ? (
                <span className="text-xs font-bold px-2 py-0.5 bg-green-100 text-green-700 rounded-full">PAID</span>
              ) : (
                <span className="text-xs font-bold px-2 py-0.5 bg-red-100 text-red-700 rounded-full">UNPAID</span>
              )}
            </div>
          </div>
        </div>
        
        {/* QR Code Section */}
        <div className="py-6 text-center">
          <p className="text-sm font-semibold text-gray-600">Pay via QR Code</p>
          <div className="mt-2 inline-block">
            {data.qrCodeImage ? (
              <img 
                src={data.qrCodeImage} 
                alt="Payment QR Code" 
                className="h-28 w-28 mx-auto border rounded-lg p-1"
                crossOrigin="anonymous"
              />
            ) : (
              <div className="h-28 w-28 mx-auto border rounded-lg bg-gray-50"></div>
            )}
          </div>
        </div>
        
        {/* Footer */}
        <div className="mt-6 text-center text-xs text-gray-400 pt-4 border-t">
          <p>This is a computer-generated slip. Generated on {data.slipGeneratedDate}.</p>
        </div>
      </div>

       <div className="mt-6 flex flex-col sm:flex-row justify-center items-center gap-4 print:hidden">
        <button 
            onClick={handleDownloadPdf}
            disabled={isGenerating}
            className="w-full sm:w-auto bg-slate-700 text-white font-bold py-3 px-6 rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-all duration-300 ease-in-out transform hover:scale-105 shadow-ios hover:shadow-ios-lg disabled:bg-slate-400 disabled:scale-100 disabled:cursor-wait flex items-center justify-center space-x-2"
        >
          {isGenerating ? (
            <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Generating...</span>
            </>
          ) : (
            <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                <span>Download as PDF</span>
            </>
          )}
        </button>

        {navigator.share && (
            <button 
                onClick={handleShare}
                disabled={isSharing}
                className="w-full sm:w-auto bg-brand-secondary text-white font-bold py-3 px-6 rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 transition-all duration-300 ease-in-out transform hover:scale-105 shadow-ios hover:shadow-ios-lg disabled:bg-blue-300 disabled:scale-100 disabled:cursor-wait flex items-center justify-center space-x-2"
            >
            {isSharing ? (
                <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Sharing...</span>
                </>
            ) : (
                <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
                    </svg>
                    <span>Share Slip</span>
                </>
            )}
            </button>
        )}
      </div>
    </div>
  );
};

export default SlipPreview;
