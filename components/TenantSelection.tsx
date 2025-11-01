import React from 'react';
import type { Tenant } from '../types';

interface TenantSelectionProps {
  tenants: Tenant[];
  onSelectTenant: (id: string) => void;
  onAddTenant: () => void;
}

const TenantProfileCard: React.FC<{ name: string; onClick: () => void }> = ({ name, onClick }) => (
    <div onClick={onClick} className="w-44 h-44 m-4 flex flex-col items-center justify-center text-center cursor-pointer group">
        <div className="w-36 h-36 rounded-3xl bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:shadow-ios-2xl shadow-ios-lg">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 text-white/90" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
        </div>
        <p className="mt-3 text-lg font-semibold text-slate-700 group-hover:text-brand-primary transition-colors">{name}</p>
    </div>
);

const AddTenantCard: React.FC<{ onClick: () => void }> = ({ onClick }) => (
     <div onClick={onClick} className="w-44 h-44 m-4 flex flex-col items-center justify-center text-center cursor-pointer group">
        <div className="w-36 h-36 rounded-3xl glass-card flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:shadow-ios-2xl shadow-ios-lg group-hover:bg-white/50">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-slate-500 group-hover:text-brand-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
            </svg>
        </div>
        <p className="mt-3 text-lg font-semibold text-slate-700 group-hover:text-brand-primary transition-colors">Add New Tenant</p>
    </div>
);

const TenantSelection: React.FC<TenantSelectionProps> = ({ tenants, onSelectTenant, onAddTenant }) => {
  return (
    <div className="text-center py-10">
      <h1 className="text-4xl md:text-6xl font-extrabold text-slate-800 tracking-tight">Select a Profile</h1>
      <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">Choose a tenant to manage their bills or add a new one to get started.</p>
      <div className="mt-12 flex flex-wrap justify-center items-center">
        {tenants.map(tenant => (
          <TenantProfileCard key={tenant.id} name={tenant.name} onClick={() => onSelectTenant(tenant.id)} />
        ))}
        <AddTenantCard onClick={onAddTenant} />
      </div>
    </div>
  );
};

export default TenantSelection;