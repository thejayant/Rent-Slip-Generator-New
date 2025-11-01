import React from 'react';
import type { FormData } from '../types';

interface RentFormProps {
  formData: Omit<FormData, 'tenantName' | 'address'>;
  onFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onGenerate: (e: React.FormEvent) => void;
  isPrevReadingDisabled: boolean;
}

interface FormFieldProps {
  label: string;
  id: keyof Omit<FormData, 'tenantName' | 'address' | 'meterReadingImage'>;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  step?: string;
  readOnly?: boolean;
}

const FormField: React.FC<FormFieldProps> = ({ label, id, readOnly, ...props }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-2">
      {label}
    </label>
    <input
      id={id}
      name={id}
      readOnly={readOnly}
      className={`w-full px-3 py-2 rounded-lg shadow-inner input-glass transition duration-150 ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
      {...props}
    />
  </div>
);

const RentForm: React.FC<RentFormProps> = ({ formData, onFormChange, onFileChange, onGenerate, isPrevReadingDisabled }) => {
  return (
    <div className="glass-card p-6 md:p-8 rounded-2xl shadow-ios-lg">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 border-b border-white/30 pb-4">Generate New Bill</h2>
      <form onSubmit={onGenerate} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField label="Billing Period" id="billingPeriod" value={formData.billingPeriod} onChange={onFormChange} type="month" required />
          <FormField label="Rent Amount (₹)" id="rentAmount" value={formData.rentAmount} onChange={onFormChange} type="number" placeholder="e.g., 15000" required />
        </div>
        
        <div className="border-t border-white/30 pt-6 mt-6">
          <h3 className="text-lg font-semibold text-slate-700 mb-4">Electricity Bill</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField label="Previous Reading (kWh)" id="prevReading" value={formData.prevReading} onChange={onFormChange} type="number" placeholder="Auto-filled" required readOnly={isPrevReadingDisabled} />
            <FormField label="Current Reading (kWh)" id="currentReading" value={formData.currentReading} onChange={onFormChange} type="number" placeholder="e.g., 1350" required />
            <FormField label="Rate per Unit (₹)" id="ratePerUnit" value={formData.ratePerUnit} onChange={onFormChange} type="number" placeholder="e.g., 8.5" step="0.01" required />
          </div>
          <div className="mt-4">
             <label htmlFor="meterReadingImage" className="block text-sm font-medium text-slate-700 mb-2">
                Meter Reading Image (Optional)
             </label>
             <input
                type="file"
                id="meterReadingImage"
                name="meterReadingImage"
                onChange={onFileChange}
                accept="image/*"
                className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-brand-primary hover:file:bg-blue-100"
              />
              {formData.meterReadingImage && <p className="text-xs text-slate-500 mt-1">Selected: {formData.meterReadingImage.name}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField label="Other Charges (Water, etc.) (₹)" id="otherCharges" value={formData.otherCharges} onChange={onFormChange} type="number" placeholder="e.g., 500" />
          <FormField label="Due Date" id="dueDate" value={formData.dueDate} onChange={onFormChange} type="date" required />
        </div>
        
        <div>
            <label htmlFor="paymentStatus" className="block text-sm font-medium text-slate-700 mb-2">
                Payment Status
            </label>
            <select
                id="paymentStatus"
                name="paymentStatus"
                value={formData.paymentStatus}
                onChange={onFormChange}
                className="w-full px-3 py-2 rounded-lg shadow-inner input-glass transition duration-150"
                required
            >
                <option value="Unpaid">Unpaid</option>
                <option value="Paid">Paid</option>
            </select>
        </div>
        

        <button type="submit" className="w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-secondary transition-all duration-300 ease-in-out transform hover:scale-105 shadow-ios hover:shadow-ios-lg">
          Generate & Save Slip
        </button>
      </form>
    </div>
  );
};

export default RentForm;