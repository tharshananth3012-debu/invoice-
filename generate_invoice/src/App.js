import React from "react";
import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HelloWorld from './HelloWorld';
import InvoiceApp from './InvoiceApp';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HelloWorld />} />
        <Route path="/finance/invoices/generate" element={<InvoiceApp />} />
      </Routes>
    </Router>
  );
}

export default App;
