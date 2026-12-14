"use client";

import { useState, useEffect } from 'react';
import { DEFAULT_BANK_DETAILS, parseBankDetails, BankDetailsConfig } from '@/lib/bankDetails';

interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialAmount?: number;
}

export default function DonationModal({ isOpen, onClose, initialAmount }: DonationModalProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [bankDetails, setBankDetails] = useState<BankDetailsConfig>(DEFAULT_BANK_DETAILS);
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      fetch('/api/settings', { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.bankDetails) {
            const parsed = parseBankDetails(data.bankDetails);
            setBankDetails(parsed);
            setSelectedIdx((prev) => (prev < parsed.accounts.length ? prev : 0));
          }
        })
        .catch(() => {});
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const accounts = bankDetails.accounts.length > 0 ? bankDetails.accounts : DEFAULT_BANK_DETAILS.accounts;
  const currentAccount = accounts[selectedIdx] || accounts[0];
  const currentSwift = currentAccount.swift || bankDetails.swift;
  const currentAddress = currentAccount.bankAddress || `${bankDetails.bankName}, ${bankDetails.bankAddress}`;

  const handleSentNotification = () => {
    const subject = encodeURIComponent("Donation Confirmation - Build the Ark");
    const body = encodeURIComponent(
      `Hello,\n\nI have sent a donation of ${initialAmount ? `$${initialAmount}` : '___'} (${currentAccount.currency}) via Bank Transfer to ${bankDetails.bankName} (${currentAccount.iban}).\n\nPlease find the confirmation attached/below.\n\nName: \nAmount & Currency: \nBank Selected: ${bankDetails.bankName} (${currentAccount.currency})\nReceiver: ${bankDetails.associationName}\nReference/UTR: `
    );
    window.location.href = `mailto:info@buildtheark.org?subject=${subject}&body=${body}`;
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-navy/90 backdrop-blur-md cursor-pointer"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative bg-navy-light w-full max-w-[600px] max-h-[90vh] flex flex-col border border-gold/30 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="relative shrink-0 h-32 bg-[url('/ark-bg.jpg')] bg-cover bg-center flex items-center justify-center">
          <div className="absolute inset-0 bg-gradient-to-b from-navy/60 to-navy-light"></div>
          <div className="relative z-10 text-center">
            <h3 className="text-2xl font-bold tracking-[2px] heading-font text-white drop-shadow-lg">GIVE YOUR GIFT</h3>
            <p className="text-gold text-xs uppercase tracking-widest mt-1 font-semibold">Bank Transfer ({bankDetails.bankName})</p>
          </div>
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div className="p-6 sm:p-8 overflow-y-auto">
          {/* Content */}
          <div className="space-y-6">

            <button 
              onClick={() => setShowInstructions(!showInstructions)}
              className="w-full flex items-center justify-between bg-white/5 border border-white/10 p-4 rounded-xl text-white hover:bg-white/10 transition-colors shadow-sm"
            >
              <span className="font-semibold heading-font tracking-wider text-sm flex items-center">
                <svg className="w-5 h-5 mr-3 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                HOW TO SEND MONEY (STEP-BY-STEP GUIDE)
              </span>
              <span className="text-gold text-2xl leading-none font-light">{showInstructions ? '−' : '+'}</span>
            </button>

            {showInstructions && (
              <div className="bg-white text-black p-6 sm:p-8 rounded-xl shadow-inner text-sm space-y-5 font-sans animate-in slide-in-from-top-2 duration-300">
                <div className="text-center border-b-2 border-black/10 pb-4 mb-2">
                  <h4 className="font-black text-xl tracking-tight uppercase">How To Send Money</h4>
                  <p className="text-black/60 text-xs font-semibold mt-1 uppercase tracking-widest">For the Ark Building</p>
                </div>
                
                <div className="space-y-5 text-black/80 leading-relaxed">
                  <div><strong className="text-black block mb-1">STEP 1 — Open Your Bank or Transfer App</strong>Use your online banking (SEPA / SWIFT) OR Wise / Remitly</div>
                  <div><strong className="text-black block mb-1">STEP 2 — Choose International / Bank Transfer</strong>Select: Send to Bank Account (Czech Republic)</div>
                  <div><strong className="text-black block mb-1">STEP 3 — Select Currency Account</strong>Choose the currency you wish to send ({accounts.map((a) => a.currency).join(' / ')})</div>
                  <div className="bg-slate-50 p-5 rounded-lg border border-slate-200 shadow-sm">
                    <strong className="text-black block mb-2 text-base">STEP 4 — Enter Receiver Details</strong>
                    <span className="mb-3 block text-slate-600 text-xs">Copy these exact details into your bank or transfer provider:</span>
                    
                    <div className="space-y-3">
                      {accounts.map((acc, idx) => (
                        <div key={`${acc.currency}-${idx}`} className="p-3 bg-white rounded-lg border border-slate-200">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded inline-block mb-1.5">
                            {acc.currency} Account — {bankDetails.bankName}
                          </span>
                          <ul className="space-y-0.5 text-xs">
                            <li>Association: <strong className="text-black">{bankDetails.associationName}</strong></li>
                            <li>Company ID (IČO): <strong className="text-black font-mono">{bankDetails.companyId}</strong></li>
                            <li>Bank: <strong className="text-black">{acc.bankAddress || `${bankDetails.bankName}, ${bankDetails.bankAddress}`}</strong></li>
                            <li>IBAN: <strong className="text-black font-mono">{acc.iban}</strong></li>
                            <li>SWIFT / BIC: <strong className="text-black font-mono">{acc.swift || bankDetails.swift}</strong></li>
                            <li>Currency: <strong className="text-black">{acc.currency}</strong></li>
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div><strong className="text-black block mb-1">STEP 5 — Review &amp; Confirm</strong>Verify the IBAN, SWIFT/BIC code, Association name, and Currency before confirming the transfer.</div>
                </div>
              </div>
            )}

            {/* Currency Account Selector Tabs */}
            <div className="space-y-2">
              <label className="text-[10px] text-gold uppercase tracking-widest font-bold block">
                Select Currency Account:
              </label>
              <div className={`grid gap-2 p-1 bg-navy/90 rounded-xl border border-white/10 ${
                accounts.length === 1 ? 'grid-cols-1' : accounts.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
              }`}>
                {accounts.map((acc, idx) => (
                  <button
                    key={`${acc.currency}-${idx}`}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`py-2.5 px-3 rounded-lg text-center transition-all cursor-pointer ${
                      selectedIdx === idx
                        ? 'bg-gold/20 border border-gold text-white shadow-md'
                        : 'text-white/60 hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <div className="font-bold text-sm heading-font tracking-wider">{acc.currency}</div>
                    <div className="text-[9px] text-gold/80 font-mono truncate mt-0.5">{acc.iban.slice(0, 8)}...{acc.iban.slice(-4)}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Active Bank Account Details Card */}
            <div className="bg-navy p-6 rounded-xl border border-navy-border space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-gold uppercase tracking-widest font-bold">Association</label>
                  <div className="flex justify-between items-center group">
                    <span className="text-white font-medium">{bankDetails.associationName}</span>
                    <button onClick={() => handleCopy(bankDetails.associationName, 'Association')} className="text-white/30 hover:text-gold transition-colors p-1" title="Copy Association Name">
                      {copied === 'Association' ? '✓' : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-gold uppercase tracking-widest font-bold">Company ID (IČO)</label>
                  <div className="flex justify-between items-center group">
                    <span className="text-white font-mono font-medium">{bankDetails.companyId}</span>
                    <button onClick={() => handleCopy(bankDetails.companyId, 'ICO')} className="text-white/30 hover:text-gold transition-colors p-1" title="Copy Company ID">
                      {copied === 'ICO' ? '✓' : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] text-gold uppercase tracking-widest font-bold">IBAN / Account Number</label>
                  <span className="text-[10px] bg-gold/20 text-gold px-2 py-0.5 rounded font-mono font-bold">{currentAccount.currency}</span>
                </div>
                <div className="flex justify-between items-center group">
                  <span className="text-white font-mono text-base sm:text-lg font-bold break-all">{currentAccount.iban}</span>
                  <button onClick={() => handleCopy(currentAccount.iban, 'IBAN')} className="text-white/30 hover:text-gold transition-colors p-1 shrink-0" title="Copy IBAN">
                    {copied === 'IBAN' ? '✓' : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-gold uppercase tracking-widest font-bold">Bank &amp; Address</label>
                <span className="text-white font-medium text-sm">{currentAddress}</span>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-gold uppercase tracking-widest font-bold">SWIFT / BIC Code</label>
                <div className="flex justify-between items-center group">
                  <span className="text-white font-mono font-bold">{currentSwift}</span>
                  <button onClick={() => handleCopy(currentSwift, 'SWIFT')} className="text-white/30 hover:text-gold transition-colors p-1" title="Copy SWIFT Code">
                    {copied === 'SWIFT' ? '✓' : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-start gap-3 bg-gold/5 border border-gold/10 p-4 rounded-lg">
              <div className="text-gold mt-1">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
                <strong className="text-gold">Recommendation:</strong> For the lowest fees and fastest clearance from the US/Europe, we recommend using <a href="https://wise.com" target="_blank" className="text-gold underline">Wise.com</a> or a direct SEPA/SWIFT transfer to the corresponding currency account above.
              </p>
            </div>

            <button 
              onClick={handleSentNotification}
              className="w-full py-4 bg-transparent border-2 border-gold text-gold font-bold heading-font tracking-[2px] rounded-xl hover:bg-gold hover:text-navy transition-all duration-300 shadow-[0_0_20px_rgba(212,175,55,0.1)] active:scale-95 text-sm"
            >
              I HAVE SENT MY GIFT →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
