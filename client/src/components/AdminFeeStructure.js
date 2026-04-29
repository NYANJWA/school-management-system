import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Common.css';

function AdminFeeStructure() {
  const [feeTemplates, setFeeTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedGradeLevel, setSelectedGradeLevel] = useState('all');
  const [selectedTerm, setSelectedTerm] = useState('all');

  useEffect(() => {
    fetchFeeTemplates();
  }, []);

  const fetchFeeTemplates = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/fee-structure/templates', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFeeTemplates(response.data);
    } catch (error) {
      console.error('Error fetching fee templates:', error);
      setError('Failed to load fee templates');
    } finally {
      setLoading(false);
    }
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

  const getGradeLevelFullName = (level) => {
    const levels = {
      'PP': 'Pre-Primary',
      'LP': 'Lower Primary',
      'UP': 'Upper Primary',
      'JS': 'Junior Secondary'
    };
    return levels[level] || level;
  };

  const downloadFeeStructure = (gradeLevel, term = null) => {
    let templates = feeTemplates.filter(t => t.grade_level === gradeLevel);
    
    // Filter by term if specified
    if (term && term !== 'all') {
      templates = templates.filter(t => t.term === term);
    }
    
    if (templates.length === 0) return;

    const termText = term && term !== 'all' ? ` - ${term}` : '';
    const printWindow = window.open('', '_blank');
    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Fee Structure - ${getGradeLevelFullName(gradeLevel)}${termText}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 40px;
            max-width: 900px;
            margin: 0 auto;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 3px solid #667eea;
            padding-bottom: 20px;
          }
          .header h1 {
            color: #667eea;
            margin: 0 0 10px 0;
            font-size: 28px;
          }
          .header h2 {
            color: #764ba2;
            margin: 10px 0;
            font-size: 20px;
          }
          .header p {
            color: #666;
            margin: 5px 0;
            font-size: 14px;
          }
          .grade-info {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 30px;
            text-align: center;
          }
          .grade-info h3 {
            margin: 0;
            font-size: 22px;
          }
          .term-section {
            margin-bottom: 30px;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            overflow: hidden;
            page-break-inside: avoid;
          }
          .term-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 15px;
            font-size: 18px;
            font-weight: bold;
          }
          .fee-table {
            width: 100%;
            border-collapse: collapse;
          }
          .fee-table th,
          .fee-table td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #e0e0e0;
          }
          .fee-table th {
            background: #f8f9fa;
            font-weight: 600;
            color: #333;
          }
          .fee-table tr:last-child td {
            border-bottom: none;
          }
          .total-row {
            background: #f8f9fa;
            font-weight: bold;
            font-size: 16px;
          }
          .amount {
            text-align: right;
            font-family: 'Courier New', monospace;
          }
          .summary-section {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin-top: 30px;
            page-break-inside: avoid;
          }
          .summary-section h3 {
            margin: 0 0 15px 0;
            color: #333;
          }
          .summary-table {
            width: 100%;
            border-collapse: collapse;
          }
          .summary-table th,
          .summary-table td {
            padding: 10px;
            text-align: left;
            border-bottom: 1px solid #ddd;
          }
          .summary-table th {
            background: #667eea;
            color: white;
            font-weight: 600;
          }
          .summary-total {
            background: #667eea;
            color: white;
            font-weight: bold;
            font-size: 18px;
          }
          .notes {
            background: #fff3cd;
            border-left: 3px solid #ffc107;
            padding: 8px 10px;
            margin-top: 12px;
            border-radius: 3px;
            page-break-inside: avoid;
            font-size: 9px;
          }
          .notes h4 {
            margin: 0 0 4px 0;
            color: #856404;
            font-size: 10px;
          }
          .notes ul {
            margin: 4px 0;
            padding-left: 16px;
          }
          .notes li {
            margin: 2px 0;
            color: #856404;
            line-height: 1.3;
          }
          .footer {
            margin-top: 12px;
            text-align: center;
            font-size: 8px;
            color: #999;
            border-top: 1px solid #e0e0e0;
            padding-top: 8px;
            page-break-inside: avoid;
          }
          .footer p {
            margin: 2px 0;
            line-height: 1.2;
          }
          @media print {
            body { padding: 20px; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>SCHOOL FEE STRUCTURE</h1>
          <h2>Academic Year ${new Date().getFullYear()}/${new Date().getFullYear() + 1}</h2>
          <p>Official Fee Schedule${termText}</p>
        </div>
        
        <div class="grade-info">
          <h3>${getGradeLevelName(gradeLevel)}${termText}</h3>
        </div>

        ${templates.map(term => `
          <div class="term-section">
            <div class="term-header">${term.term}</div>
            <table class="fee-table">
              <thead>
                <tr>
                  <th>Fee Component</th>
                  <th class="amount">Amount (KES)</th>
                </tr>
              </thead>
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
                  <td>Co-Curricular Fee</td>
                  <td class="amount">KSh ${term.co_curricular_fee.toLocaleString()}</td>
                </tr>
                <tr>
                  <td>Activity Fee</td>
                  <td class="amount">KSh ${term.activity_fee.toLocaleString()}</td>
                </tr>
                <tr class="total-row">
                  <td>TOTAL</td>
                  <td class="amount">KSh ${term.total_amount.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>
        `).join('')}

        ${templates.length > 1 ? `
          <div class="summary-section">
            <h3>${term && term !== 'all' ? 'Fee Summary' : 'Annual Fee Summary'}</h3>
            <table class="summary-table">
              <thead>
                <tr>
                  <th>Term</th>
                  <th style="text-align: right;">Amount (KES)</th>
                </tr>
              </thead>
              <tbody>
                ${templates.map(term => `
                  <tr>
                    <td>${term.term}</td>
                    <td style="text-align: right; font-family: monospace;">${term.total_amount.toLocaleString()}</td>
                  </tr>
                `).join('')}
                <tr class="summary-total">
                  <td>TOTAL ${term && term !== 'all' ? '' : 'ANNUAL'} FEE</td>
                  <td style="text-align: right; font-family: monospace;">
                    KSh ${templates.reduce((sum, t) => sum + t.total_amount, 0).toLocaleString()}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        ` : ''}

        <div class="notes">
          <h4>Important Notes:</h4>
          <ul>
            <li>Fees are payable at the beginning of each term</li>
            <li>Late payment may attract a penalty</li>
            <li>Fees once paid are non-refundable</li>
            <li>For payment plans or financial assistance, please contact the administration</li>
            <li>All fees should be paid via the school's official payment channels</li>
          </ul>
        </div>

        <div class="footer">
          <p><strong>School Contact Information</strong> • For inquiries, contact school administration</p>
          <p>Official school document • Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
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

  const downloadAllFeeStructures = () => {
    const gradeLevels = ['PP', 'LP', 'UP', 'JS'];
    
    const printWindow = window.open('', '_blank');
    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Complete Fee Structure - All Grade Levels</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 40px;
            max-width: 900px;
            margin: 0 auto;
          }
          .header {
            text-align: center;
            margin-bottom: 40px;
            border-bottom: 3px solid #667eea;
            padding-bottom: 20px;
          }
          .header h1 {
            color: #667eea;
            margin: 0 0 10px 0;
            font-size: 32px;
          }
          .header h2 {
            color: #764ba2;
            margin: 10px 0;
            font-size: 22px;
          }
          .grade-section {
            margin-bottom: 50px;
            page-break-after: always;
          }
          .grade-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 20px;
            text-align: center;
          }
          .grade-header h3 {
            margin: 0;
            font-size: 24px;
          }
          .term-section {
            margin-bottom: 25px;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            overflow: hidden;
          }
          .term-header {
            background: #f8f9fa;
            padding: 12px 15px;
            font-size: 16px;
            font-weight: bold;
            color: #333;
            border-bottom: 2px solid #e0e0e0;
          }
          .fee-table {
            width: 100%;
            border-collapse: collapse;
          }
          .fee-table td {
            padding: 10px 15px;
            border-bottom: 1px solid #f0f0f0;
          }
          .fee-table tr:last-child td {
            border-bottom: none;
          }
          .total-row {
            background: #f8f9fa;
            font-weight: bold;
            font-size: 15px;
          }
          .amount {
            text-align: right;
            font-family: 'Courier New', monospace;
          }
          .footer {
            margin-top: 12px;
            text-align: center;
            font-size: 8px;
            color: #999;
            border-top: 1px solid #e0e0e0;
            padding-top: 8px;
          }
          .footer p {
            margin: 2px 0;
            line-height: 1.2;
          }
          @media print {
            body { padding: 20px; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>COMPLETE FEE STRUCTURE</h1>
          <h2>All Grade Levels</h2>
          <p>Academic Year ${new Date().getFullYear()}/${new Date().getFullYear() + 1}</p>
        </div>

        ${gradeLevels.map(gradeLevel => {
          const templates = feeTemplates.filter(t => t.grade_level === gradeLevel);
          return `
            <div class="grade-section">
              <div class="grade-header">
                <h3>${getGradeLevelName(gradeLevel)}</h3>
              </div>

              ${templates.map(term => `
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
                        <td>Co-Curricular Fee</td>
                        <td class="amount">KSh ${term.co_curricular_fee.toLocaleString()}</td>
                      </tr>
                      <tr>
                        <td>Activity Fee</td>
                        <td class="amount">KSh ${term.activity_fee.toLocaleString()}</td>
                      </tr>
                      <tr class="total-row">
                        <td>TOTAL</td>
                        <td class="amount">KSh ${term.total_amount.toLocaleString()}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              `).join('')}

              <div style="text-align: right; margin-top: 15px; padding: 10px; background: #f8f9fa; border-radius: 4px;">
                <strong>Annual Total: KSh ${templates.reduce((sum, t) => sum + t.total_amount, 0).toLocaleString()}</strong>
              </div>
            </div>
          `;
        }).join('')}

        <div class="footer">
          <p>Official school document • Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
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

  const filteredTemplates = feeTemplates.filter(template => {
    const gradeMatch = selectedGradeLevel === 'all' || template.grade_level === selectedGradeLevel;
    const termMatch = selectedTerm === 'all' || template.term === selectedTerm;
    return gradeMatch && termMatch;
  });

  const groupedTemplates = filteredTemplates.reduce((acc, template) => {
    if (!acc[template.grade_level]) {
      acc[template.grade_level] = [];
    }
    acc[template.grade_level].push(template);
    return acc;
  }, {});

  if (loading) {
    return <div className="loading">Loading fee structures...</div>;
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

  return (
    <div className="main-content">
      <div className="container">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h2>📄 Fee Structure Management</h2>
              <p style={{ margin: '5px 0 0 0', color: '#666', fontSize: '14px' }}>
                View and download fee structures for parents
                {(selectedGradeLevel !== 'all' || selectedTerm !== 'all') && (
                  <span style={{ 
                    marginLeft: '10px', 
                    padding: '4px 8px', 
                    background: '#667eea', 
                    color: 'white', 
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}>
                    {Object.keys(groupedTemplates).length} grade level(s), {filteredTemplates.length} term(s)
                  </span>
                )}
              </p>
            </div>
            <button onClick={downloadAllFeeStructures} className="btn btn-primary">
              📥 Download All Fee Structures
            </button>
          </div>

          {/* Filter */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: '15px', 
            marginBottom: '20px',
            padding: '15px',
            background: '#f8f9fa',
            borderRadius: '8px'
          }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Filter by Grade Level:
              </label>
              <select 
                value={selectedGradeLevel} 
                onChange={(e) => setSelectedGradeLevel(e.target.value)}
                style={{ 
                  width: '100%',
                  padding: '8px 12px', 
                  borderRadius: '5px', 
                  border: '1px solid #ddd',
                  fontSize: '14px'
                }}
              >
                <option value="all">All Grade Levels</option>
                <option value="PP">Pre-Primary (PP)</option>
                <option value="LP">Lower Primary (LP)</option>
                <option value="UP">Upper Primary (UP)</option>
                <option value="JS">Junior Secondary (JS)</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Filter by Term:
              </label>
              <select 
                value={selectedTerm} 
                onChange={(e) => setSelectedTerm(e.target.value)}
                style={{ 
                  width: '100%',
                  padding: '8px 12px', 
                  borderRadius: '5px', 
                  border: '1px solid #ddd',
                  fontSize: '14px'
                }}
              >
                <option value="all">All Terms</option>
                <option value="Term 1">Term 1</option>
                <option value="Term 2">Term 2</option>
                <option value="Term 3">Term 3</option>
              </select>
            </div>

            {(selectedGradeLevel !== 'all' || selectedTerm !== 'all') && (
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button 
                  onClick={() => {
                    setSelectedGradeLevel('all');
                    setSelectedTerm('all');
                  }}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    background: '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600'
                  }}
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>

          {/* Fee Structure Cards */}
          {Object.keys(groupedTemplates).sort().map(gradeLevel => (
            <div key={gradeLevel} style={{ marginBottom: '30px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                padding: '15px 20px',
                borderRadius: '8px 8px 0 0',
                fontWeight: 'bold',
                fontSize: '18px',
                flexWrap: 'wrap',
                gap: '10px'
              }}>
                <span>{getGradeLevelName(gradeLevel)}</span>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button 
                    onClick={() => downloadFeeStructure(gradeLevel, 'all')}
                    style={{
                      background: 'white',
                      color: '#667eea',
                      border: 'none',
                      padding: '8px 16px',
                      borderRadius: '5px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '13px'
                    }}
                  >
                    📥 All Terms
                  </button>
                  {groupedTemplates[gradeLevel].map((term, idx) => (
                    <button 
                      key={idx}
                      onClick={() => downloadFeeStructure(gradeLevel, term.term)}
                      style={{
                        background: 'rgba(255, 255, 255, 0.9)',
                        color: '#667eea',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '13px'
                      }}
                    >
                      📄 {term.term}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ border: '2px solid #e0e0e0', borderTop: 'none', borderRadius: '0 0 8px 8px' }}>
                {groupedTemplates[gradeLevel].map((term, index) => (
                  <div key={index} style={{ 
                    padding: '20px', 
                    borderBottom: index < groupedTemplates[gradeLevel].length - 1 ? '1px solid #e0e0e0' : 'none'
                  }}>
                    <h3 style={{ margin: '0 0 15px 0', color: '#333', fontSize: '16px' }}>
                      {term.term}
                    </h3>
                    <table className="table">
                      <tbody>
                        <tr>
                          <td>Tuition Fee</td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: '600' }}>
                            KES {term.tuition_fee.toLocaleString()}
                          </td>
                        </tr>
                        <tr>
                          <td>Exam Fee</td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: '600' }}>
                            KES {term.exam_fee.toLocaleString()}
                          </td>
                        </tr>
                        <tr>
                          <td>Transport Fee</td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: '600' }}>
                            KES {term.transport_fee.toLocaleString()}
                          </td>
                        </tr>
                        <tr>
                          <td>Co-Curricular Fee</td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: '600' }}>
                            KES {term.co_curricular_fee.toLocaleString()}
                          </td>
                        </tr>
                        <tr>
                          <td>Activity Fee</td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: '600' }}>
                            KES {term.activity_fee.toLocaleString()}
                          </td>
                        </tr>
                        <tr style={{ background: '#f8f9fa', fontWeight: 'bold' }}>
                          <td>TOTAL</td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace', color: '#667eea', fontSize: '16px' }}>
                            KES {term.total_amount.toLocaleString()}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ))}

                <div style={{ 
                  padding: '15px 20px', 
                  background: '#f8f9fa', 
                  textAlign: 'right',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  color: '#333'
                }}>
                  Annual Total: KES {groupedTemplates[gradeLevel].reduce((sum, t) => sum + t.total_amount, 0).toLocaleString()}
                </div>
              </div>
            </div>
          ))}

        </div>
      </div>
    </div>
  );
}

export default AdminFeeStructure;
