import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { SearchIcon } from 'lucide-react';
import { useState } from 'react';
// Dummy orders data
const ORDERS = [
    {
        id: 2011,
        table: 'B01',
        date: '13/06/2025',
        total: '700.000 vnd',
        items: [
            { name: 'Vịt quay', quantity: 1, price: '350.000 vnd', status: 'available' },
            { name: 'Phở bò', quantity: 2, price: '350.000 vnd', status: 'preparing' },
        ],
    },
    {
        id: 2012,
        table: 'B02',
        date: '13/06/2025',
        total: '700.000 vnd',
        items: [
            { name: 'Bún chả', quantity: 1, price: '200.000 vnd', status: 'sold_out' },
            { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
            { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
            { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
            { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
        ],
    },
    {
        id: 2012,
        table: 'B02',
        date: '13/06/2025',
        total: '700.000 vnd',
        items: [
            { name: 'Bún chả', quantity: 1, price: '200.000 vnd', status: 'sold_out' },
            { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
            { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
            { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
            { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
        ],
    },
    {
        id: 2012,
        table: 'B02',
        date: '13/06/2025',
        total: '700.000 vnd',
        items: [
            { name: 'Bún chả', quantity: 1, price: '200.000 vnd', status: 'sold_out' },
            { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
            { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
            { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
            { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
        ],
    },
    {
        id: 2012,
        table: 'B02',
        date: '13/06/2025',
        total: '700.000 vnd',
        items: [
            { name: 'Bún chả', quantity: 1, price: '200.000 vnd', status: 'sold_out' },
            { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
            { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
            { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
            { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
        ],
    },
];
const CATEGORY_OPTIONS = [
    { value: 'all', label: 'Tất cả' },
    { value: 'main', label: 'Món chính' },
    { value: 'drink', label: 'Nước uống' },
    { value: 'dessert', label: 'Tráng miệng' },
];
const DonHangNhanVien = () => {
    const [filter, setFilter] = useState('');
    const [tableFilter, setTableFilter] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orderItems, setOrderItems] = useState([]);
    const [category, setCategory] = useState('all');
    const [sortPrice, setSortPrice] = useState('asc');
    const [search, setSearch] = useState('');
    const STATUS_OPTIONS = [
        { value: '1', label: 'Chờ chế biến' },
        { value: '3', label: 'Đang phục vụ' },
        { value: '4', label: 'Đã phục vụ' },
        { value: '5', label: 'Đã hủy' },
    ];
    // Get unique tables for filter
    const tables = Array.from(new Set(ORDERS.map(o => o.table)));
    // Filter orders by search and table
    const filteredOrders = ORDERS.filter(o => o.id.toString().includes(filter) && (tableFilter === '' || o.table === tableFilter));
    return (_jsxs("main", { className: "max-w-7xl mx-auto px-2 w-full flex-1", children: [_jsxs("div", { className: "relative w-full mb-4 md:my-6 flex items-center justify-center overflow-hidden select-none", children: [_jsx("span", { className: "animate-marquee mt-2 font-extrabold text-xl md:text-3xl text-orange-500 tracking-wider", style: {
                            letterSpacing: '0.12em',
                            filter: 'brightness(1.15)'
                        }, children: "Danh s\u00E1ch \u0111\u01A1n" }), _jsx("style", { children: `
          .animate-marquee {
            display: inline-block;
            white-space: nowrap;
            animation: marqueeGlow 2.2s cubic-bezier(.4,0,.2,1) infinite alternate;
          }
          @keyframes marqueeGlow {
            0% { transform: scale(1) translateY(0px) rotateY(0deg); filter: brightness(1.15) drop-shadow(0 0 8px #fbbf24); }
            50% { transform: scale(1.08) translateY(-2px) rotateY(6deg); filter: brightness(1.25) drop-shadow(0 0 16px #fb923c); }
            100% { transform: scale(1) translateY(0px) rotateY(0deg); filter: brightness(1.15) drop-shadow(0 0 8px #fbbf24); }
          }
        ` })] }), _jsx("div", { className: "flex flex-col md:flex-row md:items-center md:gap-4 gap-2 mb-4 mt-4", children: _jsxs("div", { className: "flex items-center bg-white rounded-xl px-3 py-2 flex-1 shadow border border-gray-200", children: [_jsx(SearchIcon, { className: "text-gray-400 mr-2" }), _jsx("input", { type: "text", placeholder: "Nh\u1EADp th\u00F4ng tin t\u00ECm ki\u1EBFm", value: search, onChange: e => { setSearch(e.target.value); setPage(1); }, className: "flex-1 outline-none bg-transparent text-base placeholder-gray-400" })] }) }), _jsx("div", { className: "grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4", children: filteredOrders.length === 0 ? (_jsx("div", { className: "col-span-full text-center text-gray-400 py-10 text-lg", children: "Kh\u00F4ng c\u00F3 \u0111\u01A1n h\u00E0ng n\u00E0o." })) : (filteredOrders.map(order => (_jsxs("div", { className: "bg-white/90 backdrop-blur-lg rounded-3xl shadow-2xl col-span-1 p-4 md:p-6 border-2 border-orange-200 hover:shadow-orange-400 transition group relative overflow-visible cursor-pointer animate-fade-in flex flex-col justify-between gap-2 md:gap-4", onClick: () => setSelectedOrder(order), children: [_jsxs("span", { className: "absolute -top-5 mt-2 z-[100] px-3 py-1 rounded-full text-xs font-bold shadow bg-gradient-to-r from-orange-200 via-yellow-100 to-orange-100 text-orange-700 border border-orange-300", children: ["#", order.id] }), _jsxs("div", { className: "flex items-center gap-3 mb-2", children: [_jsx("div", { className: "w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center shadow-lg border-2 border-orange-300 animate-spin-slow", children: _jsxs("svg", { width: "20", height: "20", fill: "none", stroke: "orange", strokeWidth: "2", viewBox: "0 0 24 24", children: [_jsx("circle", { cx: "12", cy: "12", r: "10" }), _jsx("path", { d: "M8 12h8" })] }) }), _jsxs("div", { className: "flex-1", children: [_jsxs("div", { className: "font-bold text-base md:text-lg text-orange-700 mb-1 tracking-wide", children: ["B\u00E0n: ", order.table] }), _jsxs("div", { className: "text-xs text-gray-500", children: ["Ng\u00E0y \u0111\u1EB7t: ", order.date] })] })] }), _jsxs("div", { className: "flex items-center justify-between mb-1", children: [_jsx("div", { className: "font-semibold text-gray-700 text-xs md:text-sm", children: "T\u1ED5ng ti\u1EC1n:" }), _jsx("div", { className: "font-bold text-orange-600 text-sm md:text-base", children: order.total })] })] }, order.id)))) }), selectedOrder && (_jsx("div", { className: "fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in", children: _jsxs("div", { className: "m-5 bg-white rounded-3xl shadow-2xl px-4 py-6 w-[98vw] max-w-lg md:max-w-xl lg:max-w-2xl relative max-h-[92vh] flex flex-col", children: [_jsx("button", { className: "absolute top-3 right-3 text-orange-500 font-bold text-lg", onClick: () => setSelectedOrder(null), children: "\u00D7" }), _jsxs("h3", { className: "text-xl md:text-2xl font-bold text-orange-600 mb-2", children: ["Chi ti\u1EBFt \u0111\u01A1n h\u00E0ng #", selectedOrder.id] }), _jsxs("div", { className: "mb-4 text-gray-700 text-lg md:text-xl font-semibold", children: ["B\u00E0n: ", _jsx("span", { className: "font-bold", children: selectedOrder.table })] }), _jsxs("div", { className: "mb-4 text-gray-700 text-lg md:text-xl font-semibold", children: ["Ng\u00E0y \u0111\u1EB7t: ", _jsx("span", { className: "font-bold", children: selectedOrder.date })] }), _jsxs("div", { className: "mb-4 text-gray-700 text-lg md:text-xl font-semibold", children: ["T\u1ED5ng ti\u1EC1n: ", _jsx("span", { className: "font-bold text-orange-600", children: selectedOrder.total })] }), _jsx("div", { className: "mb-4 text-gray-700 font-bold text-lg md:text-xl", children: "Danh s\u00E1ch m\u00F3n \u0103n:" }), _jsx("div", { className: "overflow-y-auto mb-2 rounded-xl border border-orange-100 bg-orange-50/40 p-2", style: { maxHeight: '44vh' }, children: _jsx("ul", { children: selectedOrder.items.map((item, idx) => (_jsxs("li", { className: "flex flex-col md:flex-row justify-between items-center py-3 border-b border-dashed last:border-none gap-3 md:gap-6", children: [_jsxs("div", { className: "flex flex-col md:flex-row md:items-center gap-3 md:gap-6 w-full", children: [_jsx("span", { className: "font-bold text-orange-700 text-lg md:text-xl", children: item.name }), _jsxs("span", { className: "text-gray-600 text-base", children: ["x", item.quantity] }), _jsx("span", { className: "text-orange-500 font-semibold text-base", children: item.price })] }), _jsx("select", { className: "border-2 border-orange-300 rounded-xl px-3 py-2 text-base md:text-lg bg-white w-full md:w-auto focus:ring-2 focus:ring-orange-400", value: item.status, onChange: e => {
                                                const newStatus = e.target.value;
                                                setSelectedOrder(prev => {
                                                    if (!prev)
                                                        return prev;
                                                    const newItems = prev.items.map((it, i) => i === idx ? { ...it, status: newStatus } : it);
                                                    return { ...prev, items: newItems };
                                                });
                                            }, children: STATUS_OPTIONS.map(opt => (_jsx("option", { value: opt.value, children: opt.label }, opt.value))) })] }, idx))) }) })] }) }))] }));
};
export default DonHangNhanVien;
