import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
//import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client';
import App from './App';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastContainer } from 'react-toastify';
import 'antd/dist/reset.css';
import './index.css';
const queryClient = new QueryClient();
createRoot(document.getElementById('root')).render(_jsxs(QueryClientProvider, { client: queryClient, children: [_jsx(App, {}), _jsx(ToastContainer, {})] }));
