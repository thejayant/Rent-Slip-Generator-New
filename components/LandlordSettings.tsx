import React from 'react';
import type { LandlordData } from '../types';

interface LandlordSettingsProps {
  landlordData: LandlordData;
  onLandlordDataChange: (data: LandlordData) => void;
}

const LandlordSettings: React.FC<LandlordSettingsProps> = ({ landlordData, onLandlordDataChange }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onLandlordDataChange({ ...landlordData, qrCodeImage: reader.result as string });
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };
  
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onLandlordDataChange({ ...landlordData, name: e.target.value });
  };

  return (
    <div className="glass-card p-6 md:p-8 rounded-2xl shadow-ios-lg">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 border-b border-white/30 pb-4">Landlord & Payment Settings</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="landlordName" className="block text-sm font-medium text-slate-700 mb-2">
            Landlord Name
          </label>
          <input
            id="landlordName"
            name="landlordName"
            value={landlordData.name}
            onChange={handleNameChange}
            placeholder="e.g., John Doe"
            required
            className="w-full px-3 py-2 rounded-lg shadow-inner input-glass transition duration-150"
          />
        </div>
        <div>
          <label htmlFor="qrCodeImage" className="block text-sm font-medium text-slate-700 mb-2">
            Payment QR Code (Optional)
          </label>
          <input
            type="file"
            id="qrCodeImage"
            name="qrCodeImage"
            onChange={handleFileChange}
            accept="image/*"
            className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-brand-primary hover:file:bg-blue-100 cursor-pointer"
          />
          {landlordData.qrCodeImage && (
            <img src={landlordData.qrCodeImage} alt="QR Code Preview" className="mt-2 h-20 w-20 object-contain border border-white/30 rounded-lg p-1 bg-white/50"/>
          )}
        </div>
      </div>
    </div>
  );
};

export default LandlordSettings;