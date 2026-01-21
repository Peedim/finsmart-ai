import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { FinancialProvider } from './contexts/FinancialContext'; // Importante: Importar o Provider

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    {/* O FinancialProvider deve ficar POR FORA do App */}
    <FinancialProvider>
      <App />
    </FinancialProvider>
  </React.StrictMode>
);