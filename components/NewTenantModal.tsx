import React, { useState } from 'react';
import type { Tenant, Member } from '../types';
import { fileToBase64 } from '../App';

interface NewTenantModalProps {
  onClose: () => void;
  onSave: (tenant: Omit<Tenant, 'id' | 'bills'>) => void;
}

const NewTenantModal: React.FC<NewTenantModalProps> = ({ onClose, onSave }) => {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [aadharNumber, setAadharNumber] = useState('');
  const [aadharImage, setAadharImage] = useState<string | null>(null);
  const [members, setMembers] = useState<Member[]>([{ id: Date.now(), name: '', age: '' }]);
  const [error, setError] = useState('');

  const handleMemberChange = (id: number, field: 'name' | 'age', value: string) => {
    setMembers(members.map(member => member.id === id ? { ...member, [field]: value } : member));
  };

  const addMember = () => {
    setMembers([...members, { id: Date.now(), name: '', age: '' }]);
  };

  const removeMember = (id: number) => {
    if (members.length > 1) {
      setMembers(members.filter(member => member.id !== id));
    }
  };
  
  const handleAadharImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const base64 = await fileToBase64(e.target.files[0]);
          setAadharImage(base64);
          setAadharNumber(''); // Clear number if image is uploaded
      }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !address || !phone) {
      setError('Full Name, Address, and Phone are required.');
      return;
    }
    if (!aadharNumber && !aadharImage) {
        setError('Please provide either an Aadhar Number or an Aadhar Image.');
        return;
    }
    setError('');
    onSave({ name, address, phone, aadharNumber, aadharImage, members: members.filter(m => m.name) });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" aria-modal="true" role="dialog">
      <div className="glass-card rounded-2xl shadow-ios-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col">
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <div className="p-6 md:p-8">
            <div className="flex justify-between items-start">
                <h2 className="text-2xl font-bold text-slate-800">Create New Tenant Profile</h2>
                <button type="button" onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-white/50 hover:text-slate-600 transition-colors" aria-label="Close">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>
            
            {error && <p className="text-red-600 font-semibold text-sm mt-4">{error}</p>}
            
            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} required className="w-full px-3 py-2 rounded-lg shadow-inner input-glass" />
                <input type="text" placeholder="Phone Number" value={phone} onChange={e => setPhone(e.target.value)} required className="w-full px-3 py-2 rounded-lg shadow-inner input-glass" />
              </div>
              <input type="text" placeholder="Address / Room No." value={address} onChange={e => setAddress(e.target.value)} required className="w-full px-3 py-2 rounded-lg shadow-inner input-glass" />
             
              <div className="border-t border-white/30 pt-4">
                 <p className="font-medium text-slate-700 mb-2">Aadhar Details (Provide one)</p>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <input type="text" placeholder="Aadhar Card Number" value={aadharNumber} onChange={e => {setAadharNumber(e.target.value); setAadharImage(null);}} className="w-full px-3 py-2 rounded-lg shadow-inner input-glass" disabled={!!aadharImage} />
                    <div className="text-center text-slate-500 text-sm font-semibold">OR</div>
                    <input type="file" accept="image/*" onChange={handleAadharImageChange} className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-brand-primary hover:file:bg-blue-100" />
                 </div>
                 {aadharImage && <img src={aadharImage} alt="Aadhar Preview" className="mt-2 h-20 object-contain border border-white/30 rounded-lg p-1 bg-white/50"/>}
              </div>

              <div className="border-t border-white/30 pt-4">
                <h3 className="text-lg font-semibold text-slate-700 mb-2">Household Members</h3>
                <div className="space-y-3">
                  {members.map((member, index) => (
                    <div key={member.id} className="flex items-center gap-3">
                      <input type="text" placeholder="Member's Name" value={member.name} onChange={e => handleMemberChange(member.id, 'name', e.target.value)} className="w-full px-3 py-2 rounded-lg shadow-inner input-glass" />
                      <input type="number" placeholder="Age" value={member.age} onChange={e => handleMemberChange(member.id, 'age', e.target.value)} className="w-24 px-3 py-2 rounded-lg shadow-inner input-glass" />
                      <button type="button" onClick={() => removeMember(member.id)} disabled={members.length === 1} className="p-2 text-red-500 rounded-full hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                      </button>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addMember} className="mt-3 text-sm font-semibold text-brand-primary hover:underline">+ Add Another Member</button>
              </div>
            </div>
          </div>
          <div className="bg-white/20 mt-auto px-6 py-4 flex justify-end space-x-3 border-t border-white/20">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-slate-700 bg-black/10 hover:bg-black/20 font-semibold transition-colors">Cancel</button>
            <button type="submit" className="px-6 py-2 rounded-lg text-white bg-brand-primary hover:bg-opacity-90 font-bold transition-colors shadow-ios">Save Profile</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewTenantModal;