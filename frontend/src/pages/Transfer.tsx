import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import type { AccountRes, TransferReq, TransferRes } from '../types';
import { Send, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

const Transfer: React.FC = () => {
  const [accounts, setAccounts] = useState<AccountRes[]>([]);
  const [formData, setFormData] = useState<TransferReq>({
    fromAccountNumber: '',
    toAccountNumber: '',
    amount: 0,
    description: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successResult, setSuccessResult] = useState<TransferRes | null>(null);

  useEffect(() => {
    // Fetch user's accounts to populate the "From Account" dropdown
    const fetchAccounts = async () => {
      try {
        const response = await api.get<AccountRes[]>('/accounts/my');
        // Only allow transfers from active accounts
        const activeAccounts = response.data.filter(a => a.status === 'ACTIVE');
        setAccounts(activeAccounts);
        if (activeAccounts.length > 0) {
          setFormData(prev => ({ ...prev, fromAccountNumber: activeAccounts[0].accountNumber }));
        }
      } catch (err) {
        setError('Failed to load source accounts.');
      }
    };
    fetchAccounts();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = e.target.name === 'amount' ? parseFloat(e.target.value) : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessResult(null);

    // Generate idempotency key
    const idempotencyKey = crypto.randomUUID();

    try {
      const response = await api.post<TransferRes>('/transfers', formData, {
        headers: {
          'Idempotency-Key': idempotencyKey
        }
      });
      setSuccessResult(response.data);
      // Reset form on success
      setFormData(prev => ({ ...prev, toAccountNumber: '', amount: 0, description: '' }));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Transfer failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white shadow overflow-hidden sm:rounded-lg border border-gray-200">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200 flex items-center gap-3">
          <Send className="h-6 w-6 text-blue-600" />
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Transfer Funds
          </h3>
        </div>
        
        <div className="px-4 py-5 sm:p-6">
          {error && (
            <div className="mb-4 bg-red-50 p-4 rounded-md flex items-center text-red-700">
              <AlertCircle className="h-5 w-5 mr-2" />
              {error}
            </div>
          )}

          {successResult && (
            <div className="mb-6 bg-green-50 border border-green-200 rounded-md p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-5 w-5 text-green-400" aria-hidden="true" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-green-800">Transfer Successful</h3>
                  <div className="mt-2 text-sm text-green-700">
                    <p>Reference: {successResult.reference}</p>
                    <p>Amount: ${successResult.amount}</p>
                    <p>Status: {successResult.status}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="fromAccountNumber" className="block text-sm font-medium text-gray-700">
                From Account
              </label>
              <select
                id="fromAccountNumber"
                name="fromAccountNumber"
                required
                value={formData.fromAccountNumber}
                onChange={handleChange}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border"
              >
                {accounts.length === 0 && <option value="" disabled>No active accounts available</option>}
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.accountNumber}>
                    {acc.accountNumber} (${acc.balance.toFixed(2)}) - {acc.type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="toAccountNumber" className="block text-sm font-medium text-gray-700">
                To Account Number
              </label>
              <div className="mt-1">
                <input
                  type="text"
                  name="toAccountNumber"
                  id="toAccountNumber"
                  required
                  value={formData.toAccountNumber}
                  onChange={handleChange}
                  className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md border px-3 py-2"
                  placeholder="Destination Account Number"
                />
              </div>
            </div>

            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
                Amount
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm">$</span>
                </div>
                <input
                  type="number"
                  name="amount"
                  id="amount"
                  required
                  min="0.01"
                  step="0.01"
                  max="1000000"
                  value={formData.amount || ''}
                  onChange={handleChange}
                  className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 rounded-md border py-2"
                  placeholder="0.00"
                  aria-describedby="price-currency"
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <div className="mt-1">
                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  required
                  value={formData.description}
                  onChange={handleChange}
                  className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border border-gray-300 rounded-md px-3 py-2"
                  placeholder="Transfer description..."
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading || accounts.length === 0}
                className="inline-flex justify-center items-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Send className="mr-2 h-5 w-5" />}
                Send Transfer
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Transfer;
