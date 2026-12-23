import { Check, CheckCircle2, Clock, Copy, Download, Landmark, Trash2, XCircle } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { OFFICIAL_NMB_BANK_ACCOUNT, PAYMENT_METHODS } from '../../utils/formSchema';
import { buildCsvReport, computePaymentTotals, type PaymentStatus } from '../../utils/adminAnalytics';
import type { PaymentRecordDoc } from '../../services/firebaseDb';
import { triggerCsvDownload, type AdminThemeTokens } from './adminTypes';

interface AdminPaymentsSectionProps {
  theme: AdminThemeTokens;
  payments: PaymentRecordDoc[];
  onCreatePayment: (payload: Omit<PaymentRecordDoc, 'id' | 'createdBy'>) => Promise<void>;
  onUpdateStatus: (paymentId: string, status: PaymentStatus) => Promise<void>;
  onDeletePayment: (paymentId: string) => Promise<void>;
}

export function AdminPaymentsSection({
  theme,
  payments,
  onCreatePayment,
  onUpdateStatus,
  onDeletePayment,
}: AdminPaymentsSectionProps) {
  const [copiedAcc, setCopiedAcc] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'All' | PaymentStatus>('All');
  const [methodFilter, setMethodFilter] = useState('All');
  const [search, setSearch] = useState('');

  // Form states
  const [studentName, setStudentName] = useState('');
  const [joiningCode, setJoiningCode] = useState('');
  const [packageName, setPackageName] = useState('5-Hour Package');
  const [amountUsd, setAmountUsd] = useState('70');
  const [amountTzs, setAmountTzs] = useState('175000');
  const [method, setMethod] = useState('NMB Bank Transfer');
  const [reference, setReference] = useState('');
  const [status, setStatus] = useState<PaymentStatus>('pending');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const totals = useMemo(() => computePaymentTotals(payments), [payments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (methodFilter !== 'All' && p.method !== methodFilter) return false;
      if (!q) return true;
      return [p.studentName, p.studentJoiningCode || '', p.packageName, p.method, p.reference || '']
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [payments, statusFilter, methodFilter, search]);

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(OFFICIAL_NMB_BANK_ACCOUNT.accountNumber);
      setCopiedAcc(true);
      setTimeout(() => setCopiedAcc(false), 2000);
    } catch {
      // ignore iframe clipboard restriction
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onCreatePayment({
        studentName,
        studentJoiningCode: joiningCode,
        packageName,
        amountUsd: Number(amountUsd) || 0,
        amountTzs: Number(amountTzs) || 0,
        method,
        reference,
        status,
        notes,
      });
      setStudentName('');
      setJoiningCode('');
      setReference('');
      setNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportCsv = () => {
    const csv = buildCsvReport(
      ['Student', 'Joining Code', 'Package', 'Amount USD', 'Amount TZS', 'Method', 'Reference', 'Status', 'Notes'],
      filtered.map((p) => [
        p.studentName,
        p.studentJoiningCode || '',
        p.packageName,
        p.amountUsd,
        p.amountTzs,
        p.method,
        p.reference || '',
        p.status,
        p.notes || '',
      ])
    );
    triggerCsvDownload('asaa-payments-report.csv', csv);
  };

  const methodOptions = ['NMB Bank Transfer', ...PAYMENT_METHODS.filter((m) => m !== 'Bank Transfer')];

  return (
    <div className="space-y-6">
      {/* Official Receiving Bank Account Card */}
      <div className="rounded-2xl p-5 sm:p-6 bg-gradient-to-r from-[#0B2340] via-[#0B3954] to-[#0E4B5A] border border-[#1E4B6B] text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-[#5EEAD4] text-xs font-semibold uppercase tracking-[0.12em]">
            <Landmark className="w-4 h-4" aria-hidden="true" />
            <span>Official Receiving Bank Account</span>
          </div>
          <h2 className="font-display text-xl font-semibold">
            {OFFICIAL_NMB_BANK_ACCOUNT.bankName} — {OFFICIAL_NMB_BANK_ACCOUNT.accountName}
          </h2>
          <p className="font-mono text-lg text-[#7DD3FC] tracking-wider">
            Account No: {OFFICIAL_NMB_BANK_ACCOUNT.accountNumber}
          </p>
        </div>
        <button
          type="button"
          onClick={handleCopyAccount}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B1628] bg-[#5EEAD4] hover:bg-[#2DD4BF] rounded-lg cursor-pointer shrink-0"
        >
          {copiedAcc ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copiedAcc ? 'Copied Account Number' : 'Copy 25410016821'}</span>
        </button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`${theme.card} rounded-2xl p-5`}>
          <p className={`text-xs font-medium ${theme.textMuted}`}>Verified Payments</p>
          <p className={`mt-1 font-mono text-2xl font-semibold tabular-nums text-[#2DD4BF]`}>
            ${totals.verifiedUsd.toLocaleString()}
          </p>
          <p className={`text-xs mt-1 ${theme.textSecondary}`}>
            TZS {totals.verifiedTzs.toLocaleString()} ({totals.verifiedCount} records)
          </p>
        </div>
        <div className={`${theme.card} rounded-2xl p-5`}>
          <p className={`text-xs font-medium ${theme.textMuted}`}>Pending Verification</p>
          <p className={`mt-1 font-mono text-2xl font-semibold tabular-nums text-[#FBBF24]`}>
            ${totals.pendingUsd.toLocaleString()}
          </p>
          <p className={`text-xs mt-1 ${theme.textSecondary}`}>
            TZS {totals.pendingTzs.toLocaleString()} ({totals.pendingCount} awaiting review)
          </p>
        </div>
        <div className={`${theme.card} rounded-2xl p-5`}>
          <p className={`text-xs font-medium ${theme.textMuted}`}>Rejected Records</p>
          <p className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${theme.textPrimary}`}>
            {totals.rejectedCount}
          </p>
          <p className={`text-xs mt-1 ${theme.textSecondary}`}>
            Admin-only protected payment ledger
          </p>
        </div>
      </div>

      {/* Form + Ledger */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className={`xl:col-span-4 ${theme.card} rounded-2xl p-5 space-y-3.5 h-fit`}>
          <h3 className={`font-display text-lg font-semibold ${theme.textPrimary}`}>
            Record Payment
          </h3>
          <input
            type="text"
            required
            maxLength={80}
            placeholder="Student Full Name"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
          />
          <input
            type="text"
            maxLength={32}
            placeholder="Joining Code (e.g. ASAA-2026-...)"
            value={joiningCode}
            onChange={(e) => setJoiningCode(e.target.value)}
            className={`w-full px-3 py-2 text-sm rounded-lg font-mono ${theme.input}`}
          />
          <input
            type="text"
            required
            maxLength={80}
            placeholder="Package (e.g. 5-Hour Package)"
            value={packageName}
            onChange={(e) => setPackageName(e.target.value)}
            className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              min={0}
              step="0.01"
              required
              placeholder="USD Amount"
              value={amountUsd}
              onChange={(e) => setAmountUsd(e.target.value)}
              className={`px-3 py-2 text-sm rounded-lg ${theme.input}`}
            />
            <input
              type="number"
              min={0}
              step="1"
              required
              placeholder="TZS Amount"
              value={amountTzs}
              onChange={(e) => setAmountTzs(e.target.value)}
              className={`px-3 py-2 text-sm rounded-lg ${theme.input}`}
            />
          </div>
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className={`w-full px-3 py-2 text-sm rounded-lg ${theme.select}`}
          >
            {methodOptions.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              maxLength={80}
              placeholder="Receipt / Ref #"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className={`px-3 py-2 text-sm rounded-lg ${theme.input}`}
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as PaymentStatus)}
              className={`px-3 py-2 text-sm rounded-lg ${theme.select}`}
            >
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <textarea
            rows={2}
            maxLength={300}
            placeholder="Optional notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {submitting ? 'Saving...' : 'Save Payment Record'}
          </button>
        </form>

        <div className={`xl:col-span-8 ${theme.card} rounded-2xl p-5 space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className={`font-display text-lg font-semibold ${theme.textPrimary}`}>
              Transactions Ledger ({filtered.length})
            </h3>
            <button
              type="button"
              onClick={handleExportCsv}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${theme.subCard} ${theme.textPrimary}`}
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="search"
              placeholder="Search student, code, ref..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`px-3 py-2 text-xs rounded-lg ${theme.input}`}
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | PaymentStatus)}
              className={`px-3 py-2 text-xs rounded-lg ${theme.select}`}
            >
              <option value="All">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
            </select>
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className={`px-3 py-2 text-xs rounded-lg ${theme.select}`}
            >
              <option value="All">All Methods</option>
              {methodOptions.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <p className={`text-sm py-10 text-center ${theme.textMuted}`}>
              No payment records match your filter yet. Record a student transfer on the left to begin
              tracking NMB Bank, PayPal, Wise, or Mobile Money payments.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[640px]">
                <thead>
                  <tr className={theme.tableHead}>
                    <th className="py-2.5 pr-3">Student</th>
                    <th className="py-2.5 pr-3">Package &amp; Method</th>
                    <th className="py-2.5 pr-3">Amount</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5">Actions</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${theme.border}`}>
                  {filtered.map((p) => (
                    <tr key={p.id} className={theme.tableRowHover}>
                      <td className="py-3 pr-3">
                        <p className={`font-semibold text-sm ${theme.textPrimary}`}>{p.studentName}</p>
                        {p.studentJoiningCode && (
                          <p className={`font-mono text-[10px] ${theme.textMuted}`}>
                            {p.studentJoiningCode}
                          </p>
                        )}
                      </td>
                      <td className="py-3 pr-3">
                        <p className={theme.textPrimary}>{p.packageName}</p>
                        <p className={theme.textMuted}>
                          {p.method}
                          {p.reference ? ` · Ref: ${p.reference}` : ''}
                        </p>
                      </td>
                      <td className="py-3 pr-3 font-mono">
                        <p className={theme.textPrimary}>${p.amountUsd.toLocaleString()}</p>
                        <p className={theme.textMuted}>TZS {p.amountTzs.toLocaleString()}</p>
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono font-semibold uppercase text-[10px] ${
                            p.status === 'verified'
                              ? 'bg-[#0D9488]/20 text-[#5EEAD4]'
                              : p.status === 'pending'
                              ? 'bg-[#F59E0B]/20 text-[#FBBF24]'
                              : 'bg-[#EF4444]/20 text-[#FCA5A5]'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Verify payment"
                            onClick={() => onUpdateStatus(p.id, 'verified')}
                            className="p-1.5 rounded-lg text-[#2DD4BF] hover:bg-[#0D9488]/20 cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            title="Mark pending"
                            onClick={() => onUpdateStatus(p.id, 'pending')}
                            className="p-1.5 rounded-lg text-[#FBBF24] hover:bg-[#F59E0B]/20 cursor-pointer"
                          >
                            <Clock className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            title="Reject payment"
                            onClick={() => onUpdateStatus(p.id, 'rejected')}
                            className="p-1.5 rounded-lg text-[#FB7185] hover:bg-[#EF4444]/20 cursor-pointer"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            title="Delete record"
                            onClick={() => onDeletePayment(p.id)}
                            className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#FB7185] hover:bg-[#EF4444]/15 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
