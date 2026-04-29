import React, { useState, useEffect } from 'react';
import axios from 'axios';

function StudentFinancials({ studentInfo, initialTab }) {
  const [activeTab, setActiveTab] = useState(initialTab || 'payment');
  const [summary, setSummary] = useState(null);
  const [statement, setStatement] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [household, setHousehold] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFinancialData();
    
    // Listen for tab change events from quick links
    const handleTabChange = (event) => {
      if (event.detail && event.detail.tab) {
        setActiveTab(event.detail.tab);
      }
    };
    
    window.addEventListener('changeTab', handleTabChange);
    
    return () => {
      window.removeEventListener('changeTab', handleTabChange);
    };
  }, []);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const fetchFinancialData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [summaryRes, statementRes, receiptsRes, householdRes] = await Promise.all([
        axios.get('/api/student-portal/financials/summary', { headers }),
        axios.get('/api/student-portal/financials/statement', { headers }),
        axios.get('/api/student-portal/financials/receipts', { headers }),
        axios.get('/api/student-portal/financials/household', { headers })
      ]);

      setSummary(summaryRes.data);
      setStatement(statementRes.data);
      setReceipts(receiptsRes.data);
      setHousehold(householdRes.data);
    } catch (error) {
      console.error('Error fetching financial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadStatement = () => {
    // Generate PDF statement
    alert('Generating PDF statement...');
  };

  if (loading) return <div>Loading financial data...</div>;

  return (
    <div className="financials-container">
      <div className="financial-summary-card">
        <h2>Financial Summary</h2>
        <div className="summary-grid">
          <div className="summary-item">
            <span className="label">Total Billed</span>
            <span className="amount">KSh {(summary?.total_billed || 0).toLocaleString()}</span>
          </div>
          <div className="summary-item">
            <span className="label">Total Paid</span>
            <span className="amount paid">KSh {(summary?.total_paid || 0).toLocaleString()}</span>
          </div>
          <div className="summary-item">
            <span className="label">Balance</span>
            <span className="amount balance">KSh {(summary?.balance || 0).toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="financial-tabs">
        <button
          className={`tab ${activeTab === 'payment' ? 'active' : ''}`}
          onClick={() => setActiveTab('payment')}
        >
          Fee Payment
        </button>
        <button
          className={`tab ${activeTab === 'statement' ? 'active' : ''}`}
          onClick={() => setActiveTab('statement')}
        >
          Fee Statement
        </button>
        <button
          className={`tab ${activeTab === 'receipts' ? 'active' : ''}`}
          onClick={() => setActiveTab('receipts')}
        >
          Receipts
        </button>
        <button
          className={`tab ${activeTab === 'household' ? 'active' : ''}`}
          onClick={() => setActiveTab('household')}
        >
          Household Fees
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'payment' && (
          <div className="payment-section">
            <h3>Fee Payment</h3>
            <p>Contact the school office for payment options</p>
            <div className="payment-methods">
              <div className="method-card">
                <h4>M-PESA</h4>
                <p>Paybill: 123456</p>
                <p>Account: {studentInfo.roll_number}</p>
              </div>
              <div className="method-card">
                <h4>Bank Transfer</h4>
                <p>Bank: ABC Bank</p>
                <p>Account: 1234567890</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'statement' && (
          <div className="statement-section">
            <div className="section-header">
              <h3>Fee Statement</h3>
              <button className="btn btn-primary" onClick={downloadStatement}>
                📄 Download PDF
              </button>
            </div>
            <table className="statement-table">
              <thead>
                <tr>
                  <th>Fee Type</th>
                  <th>Amount</th>
                  <th>Paid</th>
                  <th>Balance</th>
                  <th>Due Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {statement.map((fee, index) => (
                  <tr key={index}>
                    <td>{fee.fee_type}</td>
                    <td>KSh {fee.amount.toLocaleString()}</td>
                    <td>KSh {(fee.total_paid || 0).toLocaleString()}</td>
                    <td>KSh {(fee.balance || 0).toLocaleString()}</td>
                    <td>{fee.due_date || 'N/A'}</td>
                    <td><span className={`badge badge-${fee.status}`}>{fee.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'receipts' && (
          <div className="receipts-section">
            <h3>Payment Receipts</h3>
            <div className="receipts-list">
              {receipts.map((receipt, index) => (
                <div key={index} className="receipt-card">
                  <div className="receipt-header">
                    <h4>{receipt.fee_type}</h4>
                    <span className="receipt-date">{receipt.payment_date}</span>
                  </div>
                  <div className="receipt-body">
                    <p><strong>Amount:</strong> KSh {receipt.amount_paid.toLocaleString()}</p>
                    <p><strong>Method:</strong> {receipt.payment_method}</p>
                    <p><strong>Transaction ID:</strong> {receipt.transaction_id}</p>
                  </div>
                  <button className="btn btn-sm btn-secondary">Download Receipt</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'household' && (
          <div className="household-section">
            <h3>Household Fees</h3>
            <p>All students under the same parent/guardian</p>
            <table className="household-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Roll Number</th>
                  <th>Total Billed</th>
                  <th>Total Paid</th>
                  <th>Balance</th>
                </tr>
              </thead>
              <tbody>
                {household.map((student, index) => (
                  <tr key={index}>
                    <td>{student.first_name} {student.last_name}</td>
                    <td>{student.roll_number}</td>
                    <td>KSh {(student.total_billed || 0).toLocaleString()}</td>
                    <td>KSh {(student.total_paid || 0).toLocaleString()}</td>
                    <td>KSh {(student.balance || 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="2"><strong>Total</strong></td>
                  <td><strong>KSh {household.reduce((sum, s) => sum + (s.total_billed || 0), 0).toLocaleString()}</strong></td>
                  <td><strong>KSh {household.reduce((sum, s) => sum + (s.total_paid || 0), 0).toLocaleString()}</strong></td>
                  <td><strong>KSh {household.reduce((sum, s) => sum + (s.balance || 0), 0).toLocaleString()}</strong></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentFinancials;
