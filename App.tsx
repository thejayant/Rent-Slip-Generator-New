import React, { useState, useCallback, useMemo, useEffect } from 'react';
import LandlordSettings from './components/LandlordSettings';
import RentForm from './components/RentForm';
import SlipPreview from './components/SlipPreview';
import TenantSelection from './components/TenantSelection';
import NewTenantModal from './components/NewTenantModal';
import type { LandlordData, Tenant, Bill, FormData } from './types';

// Helper for reading a file and converting it to a base64 string for storage/display
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

const App: React.FC = () => {
    // STATE MANAGEMENT - Loaded from localStorage
    const [landlordData, setLandlordData] = useState<LandlordData>(() => {
        try {
            const saved = localStorage.getItem('landlordData');
            return saved ? JSON.parse(saved) : { name: '', qrCodeImage: null };
        } catch (error) {
            console.error("Failed to load landlord data from localStorage", error);
            return { name: '', qrCodeImage: null };
        }
    });
    const [tenants, setTenants] = useState<Tenant[]>(() => {
        try {
            const saved = localStorage.getItem('tenants');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error("Failed to load tenants from localStorage", error);
            return [];
        }
    });
    
    const [selectedTenantId, setSelectedTenantId] = useState<string | null>(null);
    const [previewBill, setPreviewBill] = useState<Bill | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isNewTenantModalOpen, setIsNewTenantModalOpen] = useState<boolean>(false);

    const initialFormData = {
        billingPeriod: '', rentAmount: '', prevReading: '',
        currentReading: '', ratePerUnit: '', otherCharges: '',
        dueDate: '', paymentStatus: 'Unpaid' as const, meterReadingImage: null,
    };
    const [formData, setFormData] = useState<Omit<FormData, 'tenantName' | 'address'>>(initialFormData);

    // DERIVED STATE
    const selectedTenant = useMemo(() => {
        return tenants.find(t => t.id === selectedTenantId) || null;
    }, [tenants, selectedTenantId]);
    
    const latestBill = useMemo(() => {
        if (!selectedTenant || selectedTenant.bills.length === 0) return null;
        return [...selectedTenant.bills].sort((a, b) => b.billingPeriod.localeCompare(a.billingPeriod))[0];
    }, [selectedTenant]);

    // EFFECT HOOKS
    // Save state to localStorage whenever it changes
    useEffect(() => {
        try {
            localStorage.setItem('landlordData', JSON.stringify(landlordData));
        } catch (error) {
            console.error("Failed to save landlord data to localStorage", error);
        }
    }, [landlordData]);

    useEffect(() => {
        try {
            localStorage.setItem('tenants', JSON.stringify(tenants));
        } catch (error) {
            console.error("Failed to save tenants to localStorage", error);
        }
    }, [tenants]);

    // Update form and preview when tenant changes
    useEffect(() => {
        if (selectedTenant) {
            const prevReading = latestBill ? String(latestBill.currentReading) : '0';
            setFormData({ ...initialFormData, prevReading });
            setPreviewBill(latestBill); 
        } else {
            setFormData(initialFormData);
            setPreviewBill(null);
        }
    }, [selectedTenant, latestBill]);

    // EVENT HANDLERS
    const handleAddNewTenant = (newTenantData: Omit<Tenant, 'id' | 'bills'>) => {
        const newTenant: Tenant = {
            ...newTenantData,
            id: `tenant-${Date.now()}`,
            bills: []
        };
        setTenants(prev => [...prev, newTenant]);
        setIsNewTenantModalOpen(false);
    };

    const handleFormChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value as any }));
    }, []);
    
    const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFormData(prev => ({ ...prev, meterReadingImage: e.target.files![0] }));
        }
    }, []);

    const handleGenerateSlip = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!selectedTenant) { setError("Please select a tenant first."); return; }
        if (!landlordData.name) { setError("Please enter the landlord's name in settings."); return; }

        const { rentAmount, prevReading, currentReading, ratePerUnit, otherCharges, meterReadingImage } = formData;
        const rent = parseFloat(rentAmount) || 0, prev = parseFloat(prevReading) || 0,
              current = parseFloat(currentReading) || 0, rate = parseFloat(ratePerUnit) || 0,
              others = parseFloat(otherCharges) || 0;

        if (current < prev) {
            setError("Current reading must be greater than or equal to previous reading.");
            setPreviewBill(null);
            return;
        }
        
        const meterImageBase64 = meterReadingImage ? await fileToBase64(meterReadingImage).catch(() => { setError("Could not read meter image file."); return null; }) : null;
        if (meterReadingImage && !meterImageBase64) return;

        const unitsConsumed = current - prev;
        const electricityBill = unitsConsumed * rate;
        const totalAmount = rent + electricityBill + others;

        const newBill: Bill = {
            id: `bill-${Date.now()}`,
            tenantName: selectedTenant.name, address: selectedTenant.address,
            billingPeriod: formData.billingPeriod, rentAmount: rent, prevReading: prev,
            currentReading: current, ratePerUnit: rate, otherCharges: others,
            dueDate: formData.dueDate, paymentStatus: formData.paymentStatus,
            unitsConsumed, electricityBill, totalAmount,
            slipGeneratedDate: new Date().toLocaleDateString('en-GB'),
            meterReadingImage: meterImageBase64,
            landlordName: landlordData.name, qrCodeImage: landlordData.qrCodeImage,
        };

        setTenants(tenants.map(t => t.id === selectedTenantId ? { ...t, bills: [...t.bills, newBill] } : t));
        setPreviewBill(newBill);
    }, [formData, selectedTenant, tenants, selectedTenantId, landlordData]);

    // Inline component for Bill History
    const BillHistory: React.FC = () => {
        if (!selectedTenant || selectedTenant.bills.length === 0) return null;

        return (
            <div className="glass-card p-6 md:p-8 rounded-2xl shadow-ios-lg mt-8">
                <h2 className="text-2xl font-bold text-slate-800 mb-6 border-b border-white/30 pb-4">Bill History for {selectedTenant.name}</h2>
                <ul className="space-y-3 max-h-60 overflow-y-auto pr-2">
                    {selectedTenant.bills.slice().reverse().map(bill => (
                        <li key={bill.id} className="flex justify-between items-center p-3 rounded-xl hover:bg-white/40 cursor-pointer transition-colors" onClick={() => setPreviewBill(bill)}>
                            <div>
                                <p className="font-semibold text-brand-primary">{new Date(bill.billingPeriod + '-02').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                                <p className="text-sm text-slate-600">Total: ₹{bill.totalAmount.toFixed(2)}</p>
                            </div>
                            {bill.paymentStatus === 'Paid' ? (
                                <span className="text-xs font-bold px-2 py-1 bg-green-500/20 text-green-900 rounded-full">PAID</span>
                            ) : (
                                <span className="text-xs font-bold px-2 py-1 bg-red-500/20 text-red-900 rounded-full">UNPAID</span>
                            )}
                        </li>
                    ))}
                </ul>
            </div>
        );
    };

    return (
        <div className="flex flex-col min-h-screen">
             <header className="sticky top-0 z-10 bg-white/60 backdrop-blur-lg shadow-sm print:hidden">
                <div className="container mx-auto px-4 py-4 md:px-6">
                    <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center shadow-md">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
                        Tenant Rent Manager
                    </h1>
                    </div>
                </div>
            </header>
            
            <main className="flex-grow container mx-auto px-4 py-8 md:px-6 md:py-12">
               {!selectedTenantId ? (
                 <TenantSelection 
                    tenants={tenants}
                    onSelectTenant={setSelectedTenantId}
                    onAddTenant={() => setIsNewTenantModalOpen(true)}
                 />
               ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start print:block">
                    <div className="print:hidden space-y-8">
                         <button onClick={() => setSelectedTenantId(null)} className="flex items-center space-x-2 text-brand-primary font-semibold hover:underline transition-all duration-200">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            <span>Back to Profiles</span>
                        </button>

                        {error && (
                            <div className="bg-red-400/20 backdrop-blur-sm border border-red-400/30 text-red-800 px-4 py-3 rounded-2xl" role="alert">
                                <strong className="font-bold">Error: </strong>
                                <span className="block sm:inline">{error}</span>
                            </div>
                        )}
                        
                        <LandlordSettings landlordData={landlordData} onLandlordDataChange={setLandlordData} />

                        {selectedTenant && (
                            <>
                                <RentForm
                                    formData={formData}
                                    onFormChange={handleFormChange}
                                    onFileChange={handleFileChange}
                                    onGenerate={handleGenerateSlip}
                                    isPrevReadingDisabled={!!latestBill}
                                />
                                <BillHistory />
                            </>
                        )}

                    </div>
                    <div className="print-area">
                        <SlipPreview data={previewBill} />
                    </div>
                </div>
               )}
            </main>
            
            {isNewTenantModalOpen && (
                <NewTenantModal
                    onClose={() => setIsNewTenantModalOpen(false)}
                    onSave={handleAddNewTenant}
                />
            )}

            <footer className="py-6 mt-12 print:hidden text-center">
                <p className="text-sm text-slate-500">
                  &copy; {new Date().getFullYear()} Tenant Rent Manager.
                </p>
            </footer>
        </div>
    );
}

export default App;