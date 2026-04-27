'use client';

import { useState } from 'react';
import { X, Save, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CorporateBillingModalProps {
  isOpen: boolean;
  onClose: () => void;
  reservationId: string;
  guestName: string;
  onSave: (corporateDetails: any) => void;
}

export function CorporateBillingModal({
  isOpen,
  onClose,
  reservationId,
  guestName,
  onSave,
}: CorporateBillingModalProps) {
  const [billingType, setBillingType] = useState<'guest' | 'corporate'>('guest');
  const [companyDetails, setCompanyDetails] = useState({
    companyName: '',
    gstTaxId: '',
    billingAddress: '',
    city: '',
    state: '',
    zipCode: '',
    contactPerson: '',
    contactEmail: '',
    contactPhone: '',
    costCenter: '',
    purchaseOrderNumber: '',
  });
  const [saved, setSaved] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setCompanyDetails({ ...companyDetails, [field]: value });
  };

  const handleSave = () => {
    const payload = {
      billingType,
      ...(billingType === 'corporate' && companyDetails),
      guestName,
      reservationId,
    };
    console.log('[v0] Saving corporate billing details:', payload);
    setSaved(true);
    setTimeout(() => {
      onSave(payload);
      setSaved(false);
      onClose();
    }, 1000);
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 ${!isOpen ? 'hidden' : ''}`}>
      <div className="bg-card border border-border rounded-lg shadow-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              Corporate Billing Setup
            </h2>
            <p className="text-sm text-muted-foreground">{guestName}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-border rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Success Message */}
          {saved && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400 text-sm">
              Corporate billing details saved successfully
            </div>
          )}

          {/* Billing Type Selection */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Billing Type</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setBillingType('guest')}
                className={`p-4 rounded-lg border transition-all ${
                  billingType === 'guest'
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-background hover:border-primary/50'
                }`}
              >
                <p className="font-medium text-foreground">Guest Bill</p>
                <p className="text-xs text-muted-foreground">Charge guest directly</p>
              </button>
              <button
                onClick={() => setBillingType('corporate')}
                className={`p-4 rounded-lg border transition-all ${
                  billingType === 'corporate'
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-background hover:border-primary/50'
                }`}
              >
                <p className="font-medium text-foreground">Corporate Bill</p>
                <p className="text-xs text-muted-foreground">Charge company</p>
              </button>
            </div>
          </div>

          {/* Corporate Details */}
          {billingType === 'corporate' && (
            <>
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">Company Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Company Name *</label>
                    <input
                      type="text"
                      value={companyDetails.companyName}
                      onChange={(e) => handleInputChange('companyName', e.target.value)}
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Enter company name"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">GST/Tax ID *</label>
                    <input
                      type="text"
                      value={companyDetails.gstTaxId}
                      onChange={(e) => handleInputChange('gstTaxId', e.target.value)}
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="GST or Tax ID"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">Billing Address</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Address</label>
                    <input
                      type="text"
                      value={companyDetails.billingAddress}
                      onChange={(e) => handleInputChange('billingAddress', e.target.value)}
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Billing address"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">City</label>
                      <input
                        type="text"
                        value={companyDetails.city}
                        onChange={(e) => handleInputChange('city', e.target.value)}
                        className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="City"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">State</label>
                      <input
                        type="text"
                        value={companyDetails.state}
                        onChange={(e) => handleInputChange('state', e.target.value)}
                        className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="State"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">Zip Code</label>
                      <input
                        type="text"
                        value={companyDetails.zipCode}
                        onChange={(e) => handleInputChange('zipCode', e.target.value)}
                        className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="Zip Code"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">Billing Contact</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Contact Person</label>
                    <input
                      type="text"
                      value={companyDetails.contactPerson}
                      onChange={(e) => handleInputChange('contactPerson', e.target.value)}
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Name"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Contact Email</label>
                    <input
                      type="email"
                      value={companyDetails.contactEmail}
                      onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Email"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Contact Phone</label>
                    <input
                      type="tel"
                      value={companyDetails.contactPhone}
                      onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Phone"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Cost Center</label>
                    <input
                      type="text"
                      value={companyDetails.costCenter}
                      onChange={(e) => handleInputChange('costCenter', e.target.value)}
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Cost center code"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs text-muted-foreground mb-1">Purchase Order Number</label>
                <input
                  type="text"
                  value={companyDetails.purchaseOrderNumber}
                  onChange={(e) => handleInputChange('purchaseOrderNumber', e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="PO number (if applicable)"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-card border-t border-border px-6 py-4 flex gap-3 justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Save className="w-4 h-4 mr-2" />
            Save Billing Details
          </Button>
        </div>
      </div>
    </div>
  );
}
