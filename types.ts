// Data for the landlord's global settings
export interface LandlordData {
  name: string;
  qrCodeImage: string | null; // base64 string
}

// Data shape for the new bill generation form
export interface FormData {
  billingPeriod: string;
  rentAmount: string;
  prevReading: string;
  currentReading: string;
  ratePerUnit: string;
  otherCharges: string;
  dueDate: string;
  paymentStatus: 'Paid' | 'Unpaid';
  meterReadingImage: File | null;
}

// Data for a single generated bill/slip. This is stored in a tenant's history.
export interface Bill {
  id: string;
  tenantName: string;
  address: string;
  billingPeriod: string;
  rentAmount: number;
  prevReading: number;
  currentReading: number;
  ratePerUnit: number;
  otherCharges: number;
  dueDate: string;
  paymentStatus: 'Paid' | 'Unpaid';
  unitsConsumed: number;
  electricityBill: number;
  totalAmount: number;
  slipGeneratedDate: string;
  meterReadingImage: string | null; // base64 string
  landlordName: string;
  qrCodeImage: string | null; // base64 string
}

export interface Member {
  id: number;
  name: string;
  age: string;
}

// Data for a single tenant, including their personal details and bill history
export interface Tenant {
  id: string;
  name: string;
  address: string;
  phone: string;
  aadharNumber: string;
  aadharImage: string | null; // base64
  members: Member[];
  bills: Bill[];
}
