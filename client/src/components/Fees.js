import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Common.css';

function Fees({ user }) {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [editingFee, setEditingFee] = useState(null);
  const [selectedFee, setSelectedFee] = useState(null);
  const [filters, setFilters] = useState({
    student_id: '',
    status: '',
    term: ''
  });
  const [formData, setFormData] = useState({
    student_id: '',
    fee_type: '',
    amount: '',
    due_date: '',
    status: 'pending',
    term: 'Term 1',
    academic_year: new Date().getFullYear().toString()
  });
  const [paymentData, setPaymentData] = useState({
    amount_paid: '',
    payment_date: new Date().toISOString().split('T')[0],
    payment_method: '',
    transaction_id: '',
    remarks: ''
  });

  useEffect(() => {
    fetchFees();
    fetchStudents();
  }, []);

  useEffect(() => {
    fetchFees();
  }, [filters]);

  const fetchFees = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/fees', {
        params: filters,
        headers: { Authorization: `Bearer ${token}` }
      });
      setFees(response.data);
    } catch (error) {
      console.error('Error fetching fees:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/students', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      if (editingFee) {
        await axios.put(`/api/fees/${editingFee.id}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('/api/fees', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      
      fetchFees();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error saving fee:', error);
      alert('Error saving fee');
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      await axios.post('/api/fees/payment', {
        fee_id: selectedFee.id,
        ...paymentData
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      fetchFees();
      setShowPaymentModal(false);
      resetPaymentForm();
      alert('Payment recorded successfully!');
    } catch (error) {
      console.error('Error recording payment:', error);
      alert('Error recording payment');
    }
  };

  const handleEdit = (fee) => {
    setEditingFee(fee);
    setFormData({
      student_id: fee.student_id,
      fee_type: fee.fee_type,
      amount: fee.amount,
      due_date: fee.due_date || '',
      status: fee.status,
      term: fee.term || 'Term 1',
      academic_year: fee.academic_year || new Date().getFullYear().toString()
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this fee record?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/fees/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchFees();
    } catch (error) {
      console.error('Error deleting fee:', error);
      alert('Error deleting fee');
    }
  };

  const handleRecordPayment = (fee) => {
    setSelectedFee(fee);
    setPaymentData({
      amount_paid: fee.balance || fee.amount,
      payment_date: new Date().toISOString().split('T')[0],
      payment_method: '',
      transaction_id: '',
      remarks: ''
    });
    setShowPaymentModal(true);
  };

  const resetForm = () => {
    setFormData({
      student_id: '',
      fee_type: '',
      amount: '',
      due_date: '',
      status: 'pending',
      term: 'Term 1',
      academic_year: new Date().getFullYear().toString()
    });
    setEditingFee(null);
  };

  const resetPaymentForm = () => {
    setPaymentData({
      amount_paid: '',
      payment_date: new Date().toISOString().split('T')[0],
      payment_method: '',
      transaction_id: '',
      remarks: ''
    });
    setSelectedFee(null);
  };

  if (loading) {
    return <div className="loading">Loading fees...</div>;
  }

  return (
    <div className="main-content">
      <div className="container">
        <div className="page-header">
          <h1>Fee Management</h1>
          {user.role === 'admin' && (
            <button 
              className="btn btn-primary"
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
            >
              Add Fee Record
            </button>
          )}
        </div>

        <div className="card" style={{ maxWidth: '600px', padding: '15px' }}>
          <h3 style={{ marginBottom: '10px', fontSize: '16px' }}>Filters</h3>
          <div className="form-row" style={{ gap: '10px' }}>
            <div className="form-group" style={{ flex: '0 0 250px', marginBottom: '0' }}>
              <label style={{ marginBottom: '5px', fontSize: '14px' }}>Student</label>
              <select
                value={filters.student_id}
                onChange={(e) => setFilters({...filters, student_id: e.target.value})}
                style={{ width: '100%', padding: '6px' }}
              >
                <option value="">All Students</option>
                {students.map(student => (
                  <option key={student.id} value={student.id}>
                    {student.first_name} {student.last_name} ({student.roll_number})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ flex: '0 0 150px', marginBottom: '0' }}>
              <label style={{ marginBottom: '5px', fontSize: '14px' }}>Term</label>
              <select
                value={filters.term}
                onChange={(e) => setFilters({...filters, term: e.target.value})}
                style={{ width: '100%', padding: '6px' }}
              >
                <option value="">All Terms</option>
                <option value="Term 1">Term 1</option>
                <option value="Term 2">Term 2</option>
                <option value="Term 3">Term 3</option>
              </select>
            </div>

            <div className="form-group" style={{ flex: '0 0 150px', marginBottom: '0' }}>
              <label style={{ marginBottom: '5px', fontSize: '14px' }}>Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({...filters, status: e.target.value})}
                style={{ width: '100%', padding: '6px' }}
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="partial">Partial</option>
                <option value="paid">Paid</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Fee Type</th>
                <th>Amount</th>
                <th>Paid</th>
                <th>Balance</th>
                <th>Due Date</th>
                <th>Status</th>
                {user.role === 'admin' && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {fees.map(fee => (
                <tr key={fee.id}>
                  <td>{fee.student_name} ({fee.roll_number})</td>
                  <td>{fee.fee_type}</td>
                  <td>KSh {fee.amount.toLocaleString()}</td>
                  <td>KSh {(fee.total_paid || 0).toLocaleString()}</td>
                  <td>KSh {(fee.balance || 0).toLocaleString()}</td>
                  <td>{fee.due_date}</td>
                  <td>
                    <span className={`badge badge-${fee.status}`}>
                      {fee.status}
                    </span>
                  </td>
                  {user.role === 'admin' && (
                    <td>
                      {fee.status !== 'paid' && (
                        <button 
                          className="btn btn-sm btn-success"
                          onClick={() => handleRecordPayment(fee)}
                        >
                          Pay
                        </button>
                      )}
                      <button 
                        className="btn btn-sm btn-secondary"
                        onClick={() => handleEdit(fee)}
                        style={{ marginLeft: '5px' }}
                      >
                        Edit
                      </button>
                      <button 
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(fee.id)}
                        style={{ marginLeft: '5px' }}
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h2>{editingFee ? 'Edit Fee Record' : 'Add Fee Record'}</h2>
                <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
              </div>
              
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Student *</label>
                  <select
                    value={formData.student_id}
                    onChange={(e) => setFormData({...formData, student_id: e.target.value})}
                    required
                  >
                    <option value="">Select Student</option>
                    {students.map(student => (
                      <option key={student.id} value={student.id}>
                        {student.first_name} {student.last_name} ({student.roll_number})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Fee Type *</label>
                    <input
                      type="text"
                      value={formData.fee_type}
                      onChange={(e) => setFormData({...formData, fee_type: e.target.value})}
                      required
                      placeholder="e.g., Tuition, Library, Lab"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Amount *</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.amount}
                      onChange={(e) => setFormData({...formData, amount: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Term *</label>
                    <select
                      value={formData.term}
                      onChange={(e) => setFormData({...formData, term: e.target.value})}
                      required
                    >
                      <option value="Term 1">Term 1</option>
                      <option value="Term 2">Term 2</option>
                      <option value="Term 3">Term 3</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Due Date</label>
                    <input
                      type="date"
                      value={formData.due_date}
                      onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                    >
                      <option value="pending">Pending</option>
                      <option value="partial">Partial</option>
                      <option value="paid">Paid</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Academic Year</label>
                  <input
                    type="text"
                    value={formData.academic_year}
                    onChange={(e) => setFormData({...formData, academic_year: e.target.value})}
                  />
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    {editingFee ? 'Update' : 'Create'}
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showPaymentModal && selectedFee && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h2>Record Payment</h2>
                <button className="close-btn" onClick={() => setShowPaymentModal(false)}>×</button>
              </div>
              
              <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
                <p><strong>Student:</strong> {selectedFee.student_name}</p>
                <p><strong>Fee Type:</strong> {selectedFee.fee_type}</p>
                <p><strong>Total Amount:</strong> KSh {selectedFee.amount.toLocaleString()}</p>
                <p><strong>Already Paid:</strong> KSh {(selectedFee.total_paid || 0).toLocaleString()}</p>
                <p><strong>Balance:</strong> KSh {(selectedFee.balance || 0).toLocaleString()}</p>
              </div>

              <form onSubmit={handlePaymentSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Amount Paid *</label>
                    <input
                      type="number"
                      step="0.01"
                      value={paymentData.amount_paid}
                      onChange={(e) => setPaymentData({...paymentData, amount_paid: e.target.value})}
                      required
                      max={selectedFee.balance}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Payment Date *</label>
                    <input
                      type="date"
                      value={paymentData.payment_date}
                      onChange={(e) => setPaymentData({...paymentData, payment_date: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Payment Method</label>
                    <select
                      value={paymentData.payment_method}
                      onChange={(e) => setPaymentData({...paymentData, payment_method: e.target.value})}
                    >
                      <option value="">Select Method</option>
                      <option value="Cash">Cash</option>
                      <option value="Check">Check</option>
                      <option value="Credit Card">Credit Card</option>
                      <option value="Debit Card">Debit Card</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Online">Online</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Transaction ID</label>
                    <input
                      type="text"
                      value={paymentData.transaction_id}
                      onChange={(e) => setPaymentData({...paymentData, transaction_id: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Remarks</label>
                  <textarea
                    value={paymentData.remarks}
                    onChange={(e) => setPaymentData({...paymentData, remarks: e.target.value})}
                    rows="2"
                  />
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn-success">
                    Record Payment
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-secondary"
                    onClick={() => setShowPaymentModal(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Fees;
