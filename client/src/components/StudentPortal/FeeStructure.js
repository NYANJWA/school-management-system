import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../Common.css';

function FeeStructure() {
  const [feeStructure, setFeeStructure] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('all');

  useEffect(() => {
    fetchFeeStructure();
  }, []);

  const fetchFeeStructure = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/fee-structure/my-structure', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFeeStructure(response.data);
    } catch (error) {
      console.error('Error fetching fee structure:', error);
      setError('Failed to load fee structure');
    } finally {
      setLoading(false);
    }
  };

  const downloadFeeStructure = (termFilter = 'all') => {
    if (!feeStructure) return;

    // Filter terms based on selection
    const termsToDownload = termFilter === 'all' 
      ? feeStructure.fee_structures 
      : feeStructure.fee_structures.filter(term => term.term === termFilter);

    if (termsToDownload.length === 0) {
      alert('No fee structure available for the selected term.');
      return;
    }

    const termLabel = termFilter === 'all' ? 'All Terms' : termFilter;
    const isSingleTerm = termsToDownload.length === 1;
    const isAllTerms = termsToDownload.length > 1;

    // Create printable content
    const printWindow = window.open('', '_blank');
    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Fee Structure - ${feeStructure.student_name} - ${termLabel}</title>
        <style>
          @page {
            size: A4;
            margin: 15mm;
          }
          
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: Arial, sans-serif;
            font-size: ${isAllTerms ? '10px' : '11px'};
            line-height: 1.3;
            color: #333;
            padding: 10px;
          }
          
          .header {
            text-align: center;
            margin-bottom: ${isAllTerms ? '8px' : '12px'};
            border-bottom: 2px solid #667eea;
            padding-bottom: ${isAllTerms ? '6px' : '10px'};
          }
          
          .header h1 {
            color: #667eea;
            font-size: ${isAllTerms ? '20px' : '24px'};
            margin-bottom: 3px;
          }
          
          .header p {
            color: #666;
            font-size: ${isAllTerms ? '9px' : '11px'};
            margin: 2px 0;
          }
          
          .term-badge {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: ${isAllTerms ? '4px 12px' : '5px 15px'};
            border-radius: 12px;
            font-weight: 600;
            margin-top: 4px;
            font-size: ${isAllTerms ? '9px' : '11px'};
          }
          
          .student-info {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: ${isAllTerms ? '10px' : '12px'};
            border-radius: 6px;
            margin-bottom: ${isAllTerms ? '8px' : '12px'};
          }
          
          .student-info h3 {
            font-size: ${isAllTerms ? '12px' : '14px'};
            border-bottom: 1px solid rgba(255,255,255,0.3);
            padding-bottom: ${isAllTerms ? '4px' : '6px'};
            margin-bottom: ${isAllTerms ? '6px' : '8px'};
          }
          
          .info-grid {
            display: grid;
            grid-template-columns: repeat(${isAllTerms ? '3' : '2'}, 1fr);
            gap: ${isAllTerms ? '6px' : '8px'};
            font-size: ${isAllTerms ? '9px' : '10px'};
          }
          
          .info-label {
            opacity: 0.9;
            margin-bottom: 2px;
            text-transform: uppercase;
            letter-spacing: 0.3px;
            font-size: ${isAllTerms ? '8px' : '9px'};
          }
          
          .info-value {
            font-weight: bold;
            font-size: ${isAllTerms ? '10px' : '11px'};
          }
          
          .terms-container {
            display: ${isAllTerms ? 'grid' : 'block'};
            grid-template-columns: ${isAllTerms ? 'repeat(3, 1fr)' : '1fr'};
            gap: ${isAllTerms ? '8px' : '0'};
            margin-bottom: ${isAllTerms ? '8px' : '12px'};
          }
          
          .term-section {
            border: 1.5px solid #667eea;
            border-radius: 6px;
            overflow: hidden;
            margin-bottom: ${isSingleTerm ? '12px' : '0'};
          }
          
          .term-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: ${isAllTerms ? '6px 8px' : '8px 10px'};
            font-size: ${isAllTerms ? '11px' : '13px'};
            font-weight: bold;
            text-align: center;
          }
          
          .fee-table {
            width: 100%;
            border-collapse: collapse;
          }
          
          .fee-table td {
            padding: ${isAllTerms ? '4px 6px' : '6px 8px'};
            border-bottom: 1px solid #e0e0e0;
            font-size: ${isAllTerms ? '9px' : '10px'};
          }
          
          .fee-table tr:last-child td {
            border-bottom: none;
          }
          
          .total-row {
            background: #f0f0f0;
            font-weight: bold;
          }
          
          .total-row td {
            padding: ${isAllTerms ? '5px 6px' : '7px 8px'} !important;
            font-size: ${isAllTerms ? '10px' : '11px'};
          }
          
          .amount {
            text-align: right;
            font-family: 'Courier New', monospace;
          }
          
          .grand-total {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: ${isAllTerms ? '10px' : '12px'};
            border-radius: 6px;
            text-align: center;
            margin-bottom: 8px;
          }
          
          .grand-total h3 {
            font-size: ${isAllTerms ? '12px' : '14px'};
            margin-bottom: 4px;
          }
          
          .grand-total .amount {
            font-size: ${isAllTerms ? '18px' : '22px'};
            font-weight: bold;
            font-family: 'Courier New', monospace;
          }
          
          .footer {
            text-align: center;
            font-size: ${isAllTerms ? '6px' : '7px'};
            color: #999;
            border-top: 1px solid #e0e0e0;
            padding-top: ${isAllTerms ? '3px' : '4px'};
            margin-top: ${isAllTerms ? '4px' : '6px'};
          }
          
          .footer p {
            margin: 1px 0;
            line-height: 1.2;
          }
          
          @media print {
            body {
              padding: 0;
            }
            
            @page {
              margin: 15mm;
            }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>FEE STRUCTURE</h1>
          <p>Academic Year ${new Date().getFullYear()}/${new Date().getFullYear() + 1} • ${getGradeLevelName(feeStructure.grade_level)}</p>
          <span class="term-badge">${termLabel}</span>
        </div>
        
        <div class="student-info">
          <h3>Student Information</h3>
          <div class="info-grid">
            <div>
              <div class="info-label">Student Name</div>
              <div class="info-value">${feeStructure.student_name}</div>
            </div>
            <div>
              <div class="info-label">Admission No.</div>
              <div class="info-value">${feeStructure.admission_number || 'N/A'}</div>
            </div>
            <div>
              <div class="info-label">Class</div>
              <div class="info-value">${feeStructure.class_name || 'N/A'}${feeStructure.section ? ' - ' + feeStructure.section : ''}</div>
            </div>
            <div>
              <div class="info-label">Roll No.</div>
              <div class="info-value">${feeStructure.roll_number || 'N/A'}</div>
            </div>
            <div>
              <div class="info-label">Gender</div>
              <div class="info-value">${feeStructure.gender || 'N/A'}</div>
            </div>
            <div>
              <div class="info-label">Parent/Guardian</div>
              <div class="info-value">${feeStructure.parent_name || 'N/A'}</div>
            </div>
          </div>
        </div>

        <div class="terms-container">
          ${termsToDownload.map(term => `
            <div class="term-section">
              <div class="term-header">${term.term}</div>
              <table class="fee-table">
                <tbody>
                  <tr>
                    <td>Tuition Fee</td>
                    <td class="amount">KSh ${term.tuition_fee.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td>Exam Fee</td>
                    <td class="amount">KSh ${term.exam_fee.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td>Transport Fee</td>
                    <td class="amount">KSh ${term.transport_fee.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td>Co-Curricular</td>
                    <td class="amount">KSh ${term.co_curricular_fee.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td>Activity Fee</td>
                    <td class="amount">KSh ${term.activity_fee.toLocaleString()}</td>
                  </tr>
                  <tr class="total-row">
                    <td><strong>TOTAL</strong></td>
                    <td class="amount"><strong>KSh ${term.total_amount.toLocaleString()}</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          `).join('')}
        </div>

        ${termsToDownload.length > 1 ? `
          <div class="grand-total">
            <h3>TOTAL FOR ALL TERMS</h3>
            <div class="amount">KSh ${termsToDownload.reduce((sum, term) => sum + term.total_amount, 0).toLocaleString()}</div>
          </div>
        ` : ''}

        <div class="footer">
          <p>Computer-generated document • For inquiries, contact school administration • ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
  };

  const getGradeLevelName = (level) => {
    const levels = {
      'PP': 'Pre-Primary (Play Group, PP1, PP2)',
      'LP': 'Lower Primary (Grade 1, 2, 3)',
      'UP': 'Upper Primary (Grade 4, 5, 6)',
      'JS': 'Junior Secondary (Grade 7, 8, 9)'
    };
    return levels[level] || level;
  };

  if (loading) {
    return <div className="loading">Loading fee structure...</div>;
  }

  if (error) {
    return (
      <div className="main-content">
        <div className="container">
          <div className="alert alert-error">{error}</div>
        </div>
      </div>
    );
  }

  if (!feeStructure || !feeStructure.fee_structures || feeStructure.fee_structures.length === 0) {
    return (
      <div className="main-content">
        <div className="container">
          <div className="card">
            <h2>📄 Fee Structure</h2>
            <p className="no-data">No fee structure available for your grade level.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div className="container">
        <div className="card">
          <div style={{ marginBottom: '25px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <div>
                <h2>📄 Fee Structure</h2>
                <p style={{ margin: '5px 0 0 0', color: '#666', fontSize: '14px' }}>
                  Academic Year {new Date().getFullYear()}/{new Date().getFullYear() + 1}
                </p>
              </div>
            </div>

            {/* Filter and Download Section */}
            <div style={{
              background: '#f8f9fa',
              padding: '20px',
              borderRadius: '8px',
              border: '1px solid #e0e0e0'
            }}>
              <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ flex: '1', minWidth: '200px' }}>
                  <label style={{ 
                    display: 'block', 
                    marginBottom: '8px', 
                    fontWeight: '600',
                    fontSize: '14px',
                    color: '#333'
                  }}>
                    📋 Filter by Term
                  </label>
                  <select
                    value={selectedTerm}
                    onChange={(e) => setSelectedTerm(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '6px',
                      border: '2px solid #667eea',
                      fontSize: '14px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      background: 'white'
                    }}
                  >
                    <option value="all">All Terms</option>
                    <option value="Term 1">Term 1</option>
                    <option value="Term 2">Term 2</option>
                    <option value="Term 3">Term 3</option>
                  </select>
                </div>

                <div style={{ flex: '2', minWidth: '300px' }}>
                  <label style={{ 
                    display: 'block', 
                    marginBottom: '8px', 
                    fontWeight: '600',
                    fontSize: '14px',
                    color: '#333'
                  }}>
                    📥 Download Options
                  </label>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button 
                      onClick={() => downloadFeeStructure('all')} 
                      className="btn btn-primary"
                      style={{ flex: '1', minWidth: '120px' }}
                    >
                      📄 All Terms
                    </button>
                    <button 
                      onClick={() => downloadFeeStructure('Term 1')} 
                      className="btn btn-secondary"
                      style={{ flex: '1', minWidth: '100px' }}
                    >
                      Term 1
                    </button>
                    <button 
                      onClick={() => downloadFeeStructure('Term 2')} 
                      className="btn btn-secondary"
                      style={{ flex: '1', minWidth: '100px' }}
                    >
                      Term 2
                    </button>
                    <button 
                      onClick={() => downloadFeeStructure('Term 3')} 
                      className="btn btn-secondary"
                      style={{ flex: '1', minWidth: '100px' }}
                    >
                      Term 3
                    </button>
                  </div>
                </div>
              </div>

              {selectedTerm !== 'all' && (
                <div style={{
                  marginTop: '15px',
                  padding: '10px 15px',
                  background: '#667eea',
                  color: 'white',
                  borderRadius: '6px',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <span>
                    <strong>Filtered:</strong> Showing {selectedTerm} only
                  </span>
                  <button
                    onClick={() => setSelectedTerm('all')}
                    style={{
                      background: 'white',
                      color: '#667eea',
                      border: 'none',
                      padding: '5px 12px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    Clear Filter
                  </button>
                </div>
              )}
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            padding: '20px',
            borderRadius: '8px',
            marginBottom: '30px'
          }}>
            <h3 style={{ margin: '0 0 15px 0', fontSize: '18px', borderBottom: '2px solid rgba(255,255,255,0.3)', paddingBottom: '10px' }}>
              Student Information
            </h3>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
              gap: '15px' 
            }}>
              <div>
                <div style={{ fontSize: '11px', opacity: 0.9, marginBottom: '3px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Student Name
                </div>
                <div style={{ fontSize: '15px', fontWeight: '600' }}>
                  {feeStructure.student_name}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', opacity: 0.9, marginBottom: '3px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Admission Number
                </div>
                <div style={{ fontSize: '15px', fontWeight: '600' }}>
                  {feeStructure.admission_number || 'N/A'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', opacity: 0.9, marginBottom: '3px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Class
                </div>
                <div style={{ fontSize: '15px', fontWeight: '600' }}>
                  {feeStructure.class_name || 'N/A'}{feeStructure.section ? ` - ${feeStructure.section}` : ''}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', opacity: 0.9, marginBottom: '3px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Roll Number
                </div>
                <div style={{ fontSize: '15px', fontWeight: '600' }}>
                  {feeStructure.roll_number || 'N/A'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', opacity: 0.9, marginBottom: '3px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Grade Level
                </div>
                <div style={{ fontSize: '15px', fontWeight: '600' }}>
                  {getGradeLevelName(feeStructure.grade_level)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', opacity: 0.9, marginBottom: '3px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Gender
                </div>
                <div style={{ fontSize: '15px', fontWeight: '600' }}>
                  {feeStructure.gender || 'N/A'}
                </div>
              </div>
              {feeStructure.parent_name && (
                <div>
                  <div style={{ fontSize: '11px', opacity: 0.9, marginBottom: '3px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Parent/Guardian
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: '600' }}>
                    {feeStructure.parent_name}
                  </div>
                </div>
              )}
              {feeStructure.parent_phone && (
                <div>
                  <div style={{ fontSize: '11px', opacity: 0.9, marginBottom: '3px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Parent Contact
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: '600' }}>
                    {feeStructure.parent_phone}
                  </div>
                </div>
              )}
            </div>
          </div>

          {feeStructure.fee_structures
            .filter(term => selectedTerm === 'all' || term.term === selectedTerm)
            .map((term, index) => (
            <div key={index} style={{ marginBottom: '30px' }}>
              <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                padding: '15px',
                borderRadius: '8px 8px 0 0',
                fontWeight: 'bold',
                fontSize: '16px'
              }}>
                {term.term}
              </div>
              <div style={{ border: '2px solid #e0e0e0', borderTop: 'none', borderRadius: '0 0 8px 8px', overflow: 'hidden' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Fee Component</th>
                      <th style={{ textAlign: 'right' }}>Amount (KES)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Tuition Fee</td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                        {term.tuition_fee.toLocaleString()}
                      </td>
                    </tr>
                    <tr>
                      <td>Exam Fee</td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                        {term.exam_fee.toLocaleString()}
                      </td>
                    </tr>
                    <tr>
                      <td>Transport Fee</td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                        {term.transport_fee.toLocaleString()}
                      </td>
                    </tr>
                    <tr>
                      <td>Co-Curricular Fee</td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                        {term.co_curricular_fee.toLocaleString()}
                      </td>
                    </tr>
                    <tr>
                      <td>Activity Fee</td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                        {term.activity_fee.toLocaleString()}
                      </td>
                    </tr>
                    <tr style={{ background: '#f8f9fa', fontWeight: 'bold', fontSize: '16px' }}>
                      <td>TOTAL</td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace', color: '#667eea' }}>
                        KES {term.total_amount.toLocaleString()}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          {selectedTerm === 'all' && feeStructure.fee_structures.length > 1 && (
            <div style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              padding: '25px',
              borderRadius: '8px',
              textAlign: 'center',
              marginTop: '30px'
            }}>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '18px' }}>
                TOTAL FOR ALL TERMS
              </h3>
              <div style={{ fontSize: '36px', fontWeight: 'bold', fontFamily: 'monospace' }}>
                KES {feeStructure.fee_structures.reduce((sum, term) => sum + term.total_amount, 0).toLocaleString()}
              </div>
            </div>
          )}

          <div style={{
            background: '#f8f9fa',
            padding: '15px',
            borderRadius: '8px',
            marginTop: '20px',
            fontSize: '13px',
            color: '#666'
          }}>
            <p style={{ margin: '0 0 10px 0' }}>
              <strong>Note:</strong> This fee structure is applicable for the current academic year.
            </p>
            <p style={{ margin: '0' }}>
              For payment inquiries or special arrangements, please contact the school administration.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FeeStructure;
