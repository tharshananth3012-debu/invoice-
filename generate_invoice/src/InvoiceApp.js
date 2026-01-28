import React, { useRef, useState } from "react";
import './App.css';


import { useLocation } from "react-router-dom";

function InvoiceApp() {
  const location = useLocation();

  function formatDateForInput(dateStr) {
  if (!dateStr) return '';
  const [day, month, year] = dateStr.split('/');
  
  // Pad day and month with 0 if needed
  const formattedDay = day.padStart(2, '0');
  const formattedMonth = month.padStart(2, '0');

  return `${year}-${formattedMonth}-${formattedDay}`; // Format for input[type="date"]
}

function get_keyIndex(document, key){
  return document.findIndex(obj => Object.keys(obj).includes(key));
}
  // Read _id from query params
// React.useEffect(() => {
//   const params = new URLSearchParams(location.search);
//   const id = params.get('_id');

//   if (id) {
//     fetch(`http://127.0.0.1:8000/api/invoice/record/${id}`)
//       .then(response => {
//         if (!response.ok) {
//           throw new Error(`HTTP error! status: ${response.status}`);
//         }
//         return response.json();
//       })
//       .then(data => {
//         console.log("API Result Date:", data);
//         var id_index = get_keyIndex(data, id);
//         // console.log(id_index);
//         setCaseDetails(prevDetails => ({
//           ...prevDetails,
//           hospitalName: data[id_index][id].institutionName || '',
//           hospitalPatientId: data[id_index][id].hospitalPatientID || '',
//           dateOfUpload: formatDateForInput(data[id_index][id].dateOfUpload) || '',
//           dateOfScan: formatDateForInput(data[id_index][id].acqDate) || '',
//           dateOfResultsSent: formatDateForInput(data[id_index][id].ResultDate) || '',
//         }));
//         // You can also set this data to state here if needed
//       })
//       .catch(error => {
//         console.error("Error fetching invoice record:", error);
//       });
//   }
// }, [location.search]);

React.useEffect(() => {
  const params = new URLSearchParams(location.search);
  const id = params.get('_id');

  if (id) {
    fetch(`http://127.0.0.1:8000/api/invoice/record/${id}`)
      .then(response => response.json())
      .then(data => {
        setAllRecords(data); // Store all records
        // Step 1: Extract all dateOfUpload values from data
        const dates = data.map((recordObj) => {
          const record = recordObj[Object.keys(recordObj)[0]];
          console.log(record); // Get the record using its dynamic key
          return {
            label: record.dateOfUpload,
            value: formatDateForInput(record.dateOfUpload) // Format for HTML date input
          };
        });
        setAvailableDates(dates); // Store in state

        // Step 2: Use the first record to fill form
        var id_index = get_keyIndex(data, id);
        const firstRecord = data[id_index][id];
        // console.log(firstRecord)
        setCaseDetails(prev => ({
          ...prev,
          hospitalName: firstRecord.institutionName || '',
          hospitalPatientId: firstRecord.hospitalPatientID || '',
          dateOfUpload: formatDateForInput(firstRecord.dateOfUpload) || '',
          dateOfScan: formatDateForInput(firstRecord.acqDate) || '',
          dateOfResultsSent: formatDateForInput(firstRecord.ResultDate) || '',
          offeringName : firstRecord.packageName || ''
        }));
      })
      .catch(error => {
        console.error("Error fetching invoice record:", error);
      });
  }
}, [location.search]);

// const openInvoiceFromFile = async () => {
//   try {
//     const response = await fetch('/template/enhanced-invoice-template.html');
//     let htmlContent = await response.text();

//     const newWindow = window.open('', '_blank', 'width=800,height=900');
//     if (newWindow) {
//       newWindow.document.open();
//       newWindow.document.write(htmlContent);
//       newWindow.document.close();
//     } else {
//       alert('Popup blocked. Please allow popups for this site.');
//     }
//   } catch (error) {
//     console.error("Error loading invoice template:", error);
//   }
// };

const openInvoiceFromFile = async () => {
  try {
    const response = await fetch('/template/enhanced-invoice-template.html');
    let htmlContent = await response.text();

    const newWindow = window.open('', '_blank', 'width=800,height=900');
    if (newWindow) {
      newWindow.document.open();
      newWindow.document.write(htmlContent);

      // Wait until the document is fully loaded before injecting images
      newWindow.document.addEventListener('DOMContentLoaded', () => {
        const container = newWindow.document.createElement('div');
        container.style.marginTop = '20px';

        if (mrRequestPreview) {
          const mrLabel = newWindow.document.createElement('h3');
          mrLabel.textContent = 'MR Request Form';
          const mrImg = newWindow.document.createElement('img');
          mrImg.src = mrRequestPreview;
          mrImg.style.maxWidth = '100%';
          mrImg.style.marginBottom = '20px';
          container.appendChild(mrLabel);
          container.appendChild(mrImg);
        }

        if (patientBillPreview) {
          const billLabel = newWindow.document.createElement('h3');
          billLabel.textContent = 'Patient Bill';
          const billImg = newWindow.document.createElement('img');
          billImg.src = patientBillPreview;
          billImg.style.maxWidth = '100%';
          container.appendChild(billLabel);
          container.appendChild(billImg);
        }

        newWindow.document.body.appendChild(container);
      });

      newWindow.document.close();
    } else {
      alert('Popup blocked. Please allow popups for this site.');
    }
  } catch (error) {
    console.error("Error loading invoice template:", error);
  }
};


// const handleDateSelection = (selectedFormattedDate) => {
//   const params = new URLSearchParams(location.search);
//   const id = params.get('_id');

//   const matchedRecordObj = allRecords.find((obj) => {
//     const record = obj[id];
//     return formatDateForInput(record.dateOfUpload) === selectedFormattedDate;
//   });

//   if (matchedRecordObj && matchedRecordObj[id]) {
//     const record = matchedRecordObj[id];

//     setCaseDetails(prevDetails => ({
//       ...prevDetails,
//       hospitalName: record.institutionName || '',
//       hospitalPatientId: record.hospitalPatientID || '',
//       dateOfUpload: formatDateForInput(record.dateOfUpload) || '',
//       dateOfScan: formatDateForInput(record.acqDate) || '',
//       dateOfResultsSent: formatDateForInput(record.ResultDate) || '',
//     }));
//   }
// };

const handleDateSelection = (selectedFormattedDate) => {
  const matchedRecordObj = allRecords.find((obj) => {
    const key = Object.keys(obj)[0];
    const record = obj[key];
    return formatDateForInput(record.dateOfUpload) === selectedFormattedDate;
  });

  if (matchedRecordObj) {
    const key = Object.keys(matchedRecordObj)[0];
    const record = matchedRecordObj[key];

    setCaseDetails(prevDetails => ({
      ...prevDetails,
      hospitalName: record.institutionName || '',
      hospitalPatientId: record.hospitalPatientID || '',
      dateOfUpload: formatDateForInput(record.dateOfUpload) || '',
      dateOfScan: formatDateForInput(record.acqDate) || '',
      dateOfResultsSent: formatDateForInput(record.ResultDate) || '',
      offeringName : record.packageName || ''
    }));
  }
};



  // State for file uploads
  const [mrRequest, setMrRequest] = useState(null);
  const [mrRequestPreview, setMrRequestPreview] = useState(null);
  const [patientBill, setPatientBill] = useState(null);
  const [patientBillPreview, setPatientBillPreview] = useState(null);
  // State for form fields
  const [caseDetails, setCaseDetails] = useState({
    hospitalName: '',
    hospitalPatientId: '',
    dateOfUpload: '',
    dateOfScan: '',
    dateOfResultsSent: '',
    offeringName: '',
    hospitalPackageName: ''
  });
  const [allRecords, setAllRecords] = useState([]);
  const [availableDates, setAvailableDates] = useState([]);


  const mrRequestInputRef = useRef();
  const patientBillInputRef = useRef();

  // Handlers for file upload
  const handleFileUpload = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (type === 'mr-request') {
        setMrRequest(file);
        setMrRequestPreview(reader.result);
      } else {
        setPatientBill(file);
        setPatientBillPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const removeFile = (type) => {
    if (type === 'mr-request') {
      setMrRequest(null);
      setMrRequestPreview(null);
    } else {
      setPatientBill(null);
      setPatientBillPreview(null);
    }
  };

  // Handlers for form fields
  const handleChange = (e) => {
    setCaseDetails({ ...caseDetails, [e.target.name]: e.target.value });
  };

  return (
    <div className="app-container">
      <div className="header">
        <h1>Generate Invoice</h1>
      </div>
      <div className="body-row">
        <div className="left-panel">
          <h2>Document Upload</h2>
          {/* MR Request Form */}
          <div className="upload-block">
            <label>MR Request Form</label>
            <div className="upload-area">
              {mrRequest ? (
                <div className="upload-preview">
                  <span>{mrRequest.name}</span>
                  {mrRequest.type && mrRequest.type.startsWith('image/') && (
                    <img src={mrRequestPreview} alt="MR Request" className="upload-img" />
                  )}
                  <button className="remove-btn" onClick={() => removeFile('mr-request')}>Remove</button>
                </div>
              ) : (
                <>
                  <button className="upload-btn" onClick={() => mrRequestInputRef.current.click()}>Upload</button>
                  <input ref={mrRequestInputRef} type="file" accept=".jpg,.jpeg,.png,.pdf" style={{ display: 'none' }} onChange={e => handleFileUpload(e, 'mr-request')} />
                </>
              )}
            </div>
          </div>
          {/* Patient Bill */}
          <div className="upload-block">
            <label>Patient Bill</label>
            <div className="upload-area">
              {patientBill ? (
                <div className="upload-preview">
                  <span>{patientBill.name}</span>
                  {patientBill.type && patientBill.type.startsWith('image/') && (
                    <img src={patientBillPreview} alt="Patient Bill" className="upload-img" />
                  )}
                  <button className="remove-btn" onClick={() => removeFile('patient-bill')}>Remove</button>
                </div>
              ) : (
                <>
                  <button className="upload-btn" onClick={() => patientBillInputRef.current.click()}>Upload</button>
                  <input ref={patientBillInputRef} type="file" accept=".jpg,.jpeg,.png,.pdf" style={{ display: 'none' }} onChange={e => handleFileUpload(e, 'patient-bill')} />
                </>
              )}
            </div>
          </div>
        </div>
        <div className="right-panel">
          <h2>Case Details</h2>
          <div className="form-block">
            <label>Hospital Name</label>
            <input name="hospitalName" type="text" value={caseDetails.hospitalName} onChange={handleChange} placeholder="Enter hospital name" readOnly/>
          </div>
          <div className="form-block">
            <label>Hospital Patient ID / UID</label>
            <input name="hospitalPatientId" type="text" value={caseDetails.hospitalPatientId} onChange={handleChange} placeholder="Enter patient ID/UID" readOnly/>
          </div>
          {/* <div className="form-block">
            <label>Date and Time of Data Upload</label>
            <input name="dateOfUpload" type="date" value={caseDetails.dateOfUpload} onChange={handleChange} placeholder="Select date" />
          </div> */}
          <div className="form-block">
            <label>Select Upload Date</label>
            <select
              value={caseDetails.dateOfUpload}
              onChange={(e) => handleDateSelection(e.target.value)}
            >
              {availableDates.map((date, index) => (
                <option key={index} value={date.value}>
                  {date.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-block">
            <label>Date and Time of Scan</label>
            <input name="dateOfScan" type="date" value={caseDetails.dateOfScan} onChange={handleChange} placeholder="Select date" readOnly/>
          </div>
          <div className="form-block">
            <label>Date of Results Sent</label>
            <input name="dateOfResultsSent" type="date" value={caseDetails.dateOfResultsSent} onChange={handleChange} placeholder="Select date" readOnly/>
          </div>
          <div className="form-block">
            <label>Offering Name</label>
            <input name="offeringName" type="text" value={caseDetails.offeringName} onChange={handleChange} placeholder="Enter offering name" readOnly/>
          </div>
          <div className="form-block">
            <label>Hospital Package Name <span style={{ color: 'red' }}>*</span></label>
            <input name="hospitalPackageName" type="text" value={caseDetails.hospitalPackageName} onChange={handleChange} placeholder="Enter package name" />
          </div>
        </div>
      </div>
      <div className="footer-row">
        <button className="footer-btn cancel-btn">Cancel</button>
        <button className="footer-btn generate-btn" disabled={!caseDetails.hospitalPackageName.trim()} onClick={openInvoiceFromFile}>Generate Invoice</button>
      </div>
    </div>
  );
}

export default InvoiceApp;


// const invoiceData = {
//   invoice_no: "INV-001",
//   invoice_date: "2025-08-31",
//   due_date: "2025-09-15",
//   place_of_supply: "Bangalore",
//   supplier_name: "ABC Hospital",
//   supplier_address: "123 Main St, Bangalore",
//   supplier_gstin: "29ABCDE1234F2Z5",
//   customer_name: "XYZ Pvt Ltd",
//   customer_address: "456 Market Rd, Mumbai",
//   customer_gst: "27XYZDE5678G1Z2",
//   customer_pan: "XYZDE5678G",
//   items: [
//     {
//       bai_id: "BAI123",
//       patient_id: "PAT456",
//       package_name: "Full Body Scan",
//       offering_name: "MRI",
//       date_scan: "2025-08-01",
//       date_received: "2025-08-02",
//       date_sent: "2025-08-03",
//       qty: 1,
//       rate: 5000,
//       cgst_percent: 9,
//       cgst_amount: 450,
//       sgst_percent: 9,
//       sgst_amount: 450,
//       amount: 5900
//     }
//     // ...more items
//   ],
//   total_in_words: "Five Thousand Nine Hundred Only",
//   bank_name: "State Bank of India",
//   ifsc_code: "SBIN0001234",
//   micr_code: "560002001",
//   account_number: "1234567890",
//   branch_address: "SBI, MG Road, Bangalore",
//   payment_term_1: "Payment due within 15 days.",
//   payment_term_2: "Late payment will attract 2% interest per month.",
//   payment_term_3: "All disputes subject to Bangalore jurisdiction."
// };