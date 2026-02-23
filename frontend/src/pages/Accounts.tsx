import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { ACCOUNT_TYPES } from '../types';
import type { AccountRes, AccountType } from '../types';
import { PlusCircle, Trash2, AlertCircle, Loader2 } from 'lucide-react';

const Accounts: React.FC = () => {
  const [accounts, setAccounts] = useState<AccountRes[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [isOpening, setIsOpening] = useState(false);
  const [newAccountType, setNewAccountType] = useState<AccountType>('CHECKING');
  const [openLoading, setOpenLoading] = useState(false);
  
  const [isClosing, setIsClosing] = useState<string | null>(null); // accountNumber of the account being closed

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const response = await api.get<AccountRes[]>('/accounts/my');
      setAccounts(response.data);
    } catch (err: any) {
      setError('Failed to load accounts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleOpenAccount = async () => {
    setOpenLoading(true);
    setError('');
    try {
      const response = await api.post<AccountRes>('/accounts', { type: newAccountType });
      setAccounts([...accounts, response.data]);
      setIsOpening(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to open account.');
    } finally {
      setOpenLoading(false);
    }
  };

  const handleCloseAccount = async (accountNumber: string) => {
    if (!window.confirm(`Are you sure you want to close account ${accountNumber}?`)) {
      return;
    }
    setIsClosing(accountNumber);
    setError('');
    try {
      await api.delete(`/accounts/${accountNumber}`);
      setAccounts(accounts.filter(a => a.accountNumber !== accountNumber));
    } catch (err: any) {
      setError(err.response?.data?.message || `Failed to close account ${accountNumber}.`);
    } finally {
      setIsClosing(null);
    }
  };

  if (loading && accounts.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Manage Accounts</h1>
        <button
          onClick={() => setIsOpening(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          New Account
        </button>
      </div>

      {error && (
        <div className="bg-red-50 p-4 rounded-md flex items-center text-red-700">
          <AlertCircle className="h-5 w-5 mr-2" />
          {error}
        </div>
      )}

      {/* Open Account Modal */}
      {isOpening && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true" onClick={() => setIsOpening(false)}>
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-sm sm:w-full sm:p-6">
              <div>
                <div className="mt-3 text-center sm:mt-5">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Open New Account
                  </h3>
                  <div className="mt-4 text-left">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Account Type</label>
                    <select
                      className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border"
                      value={newAccountType}
                      onChange={(e) => setNewAccountType(e.target.value as AccountType)}
                    >
                      {ACCOUNT_TYPES.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                <button
                  type="button"
                  onClick={handleOpenAccount}
                  disabled={openLoading}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:col-start-2 sm:text-sm disabled:opacity-50"
                >
                  {openLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Confirm'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpening(false)}
                  disabled={openLoading}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Accounts Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md border border-gray-200">
        {accounts.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            No accounts found. Open an account to get started.
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {accounts.map((account) => (
              <li key={account.id} className="p-4 hover:bg-gray-50 flex items-center justify-between">
                <div>
                  <div className="flex items-center">
                    <p className="text-sm font-medium text-blue-600 truncate">{account.accountNumber}</p>
                    <span className="ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                      {account.type}
                    </span>
                    <span className={`ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      account.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {account.status}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center text-sm text-gray-500">
                    <p>Balance: <span className="font-semibold text-gray-900">${account.balance.toFixed(2)}</span></p>
                    <span className="mx-2">•</span>
                    <p>Created: {new Date(account.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div>
                  <button
                    onClick={() => handleCloseAccount(account.accountNumber)}
                    disabled={isClosing === account.accountNumber}
                    className="inline-flex items-center p-2 border border-transparent rounded-full shadow-sm text-red-600 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                    title="Close Account"
                  >
                    {isClosing === account.accountNumber ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Trash2 className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Accounts;
