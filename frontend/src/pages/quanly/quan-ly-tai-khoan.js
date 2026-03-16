import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Button, FormControl, InputLabel, Select, MenuItem, TextField } from "@mui/material";
import { Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
const accounts = [
    {
        id: 1,
        hoTen: "Nguyễn Văn A",
        email: "a@company.com",
        sdt: "0901234567",
        cuaHang: "Cửa hàng Alpha",
        doanhNghiep: "Công ty Alpha",
        ngayTao: "2023-01-10",
        trangThai: true,
    },
    {
        id: 2,
        hoTen: "Trần Thị B",
        email: "b@company.com",
        sdt: "0912345678",
        cuaHang: "Cửa hàng Beta",
        doanhNghiep: "Công ty Beta",
        ngayTao: "2023-02-15",
        trangThai: false,
    },
    {
        id: 3,
        hoTen: "Lê Văn C",
        email: "c@company.com",
        sdt: "0923456789",
        cuaHang: "Cửa hàng Gamma",
        doanhNghiep: "Tập đoàn Gamma",
        ngayTao: "2023-03-20",
        trangThai: true,
    },
];
export default function QuanLyTaiKhoan() {
    const [search, setSearch] = useState("");
    const [storeFilter, setStoreFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [newAccount, setNewAccount] = useState({
        hoTen: "",
        email: "",
        sdt: "",
        cuaHang: "",
        doanhNghiep: "",
        ngayTao: "",
        trangThai: true,
    });
    // State cho dialog và tài khoản đang thao tác
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [statusDialogOpen, setStatusDialogOpen] = useState(false);
    const [selectedAccount, setSelectedAccount] = useState(null);
    const [accountToDelete, setAccountToDelete] = useState(null);
    const [accountToToggle, setAccountToToggle] = useState(null);
    const [editAccount, setEditAccount] = useState({
        hoTen: "",
        email: "",
        sdt: "",
        cuaHang: "",
        doanhNghiep: "",
        ngayTao: "",
        trangThai: true,
    });
    // Thêm tài khoản
    const handleAddSubmit = () => {
        accounts.push({
            id: accounts.length + 1,
            ...newAccount,
        });
        setAddDialogOpen(false);
        setNewAccount({
            hoTen: "",
            email: "",
            sdt: "",
            cuaHang: "",
            doanhNghiep: "",
            ngayTao: "",
            trangThai: true,
        });
    };
    // Sửa tài khoản
    const handleEditClick = (acc) => {
        setSelectedAccount(acc);
        setEditAccount({ ...acc });
        setEditDialogOpen(true);
    };
    const handleEditSubmit = () => {
        const idx = accounts.findIndex(a => a.id === selectedAccount.id);
        if (idx !== -1) {
            accounts[idx] = { ...accounts[idx], ...editAccount };
        }
        setEditDialogOpen(false);
        setSelectedAccount(null);
    };
    // Xóa tài khoản
    const handleDeleteClick = (acc) => {
        setAccountToDelete(acc);
        setDeleteDialogOpen(true);
    };
    const handleDeleteConfirm = () => {
        const idx = accounts.findIndex(a => a.id === accountToDelete.id);
        if (idx !== -1) {
            accounts.splice(idx, 1);
        }
        setDeleteDialogOpen(false);
        setAccountToDelete(null);
    };
    // Đổi trạng thái
    const handleToggleStatusClick = (acc) => {
        setAccountToToggle(acc);
        setStatusDialogOpen(true);
    };
    const handleToggleStatusConfirm = () => {
        const idx = accounts.findIndex(a => a.id === accountToToggle.id);
        if (idx !== -1) {
            accounts[idx].trangThai = !accounts[idx].trangThai;
        }
        setStatusDialogOpen(false);
        setAccountToToggle(null);
    };
    const filteredAccounts = accounts.filter(acc => {
        const matchSearch = search.trim() === "" ||
            acc.hoTen.toLowerCase().includes(search.toLowerCase()) ||
            acc.email.toLowerCase().includes(search.toLowerCase()) ||
            acc.sdt.includes(search);
        const matchStore = !storeFilter || acc.cuaHang === storeFilter;
        const matchStatus = statusFilter === "all" || (statusFilter === "active" ? acc.trangThai : !acc.trangThai);
        return matchSearch && matchStore && matchStatus;
    });
    return (_jsxs("div", { className: "min-h-screen bg-white p-6", children: [_jsxs("div", { className: "flex justify-between items-center mb-6", children: [_jsx("h2", { className: "text-xl font-bold", children: "Qu\u1EA3n l\u00FD t\u00E0i kho\u1EA3n ch\u1EE7 c\u1EEDa h\u00E0ng" }), _jsx("div", { className: "flex gap-2", children: _jsx(Button, { variant: "contained", color: "primary", onClick: () => setAddDialogOpen(true), children: "Th\u00EAm" }) }), _jsxs(Dialog, { open: addDialogOpen, onClose: () => setAddDialogOpen(false), fullWidth: true, children: [_jsx(DialogTitle, { children: "Th\u00EAm t\u00E0i kho\u1EA3n ch\u1EE7 c\u1EEDa h\u00E0ng" }), _jsxs(DialogContent, { children: [_jsx(TextField, { margin: "dense", label: "H\u1ECD v\u00E0 t\u00EAn *", fullWidth: true, variant: "outlined", value: newAccount.hoTen, onChange: e => setNewAccount({ ...newAccount, hoTen: e.target.value }) }), _jsx(TextField, { margin: "dense", label: "Email *", type: "email", fullWidth: true, variant: "outlined", value: newAccount.email, onChange: e => setNewAccount({ ...newAccount, email: e.target.value }) }), _jsx(TextField, { margin: "dense", label: "S\u1ED1 \u0111i\u1EC7n tho\u1EA1i *", fullWidth: true, variant: "outlined", value: newAccount.sdt, onChange: e => setNewAccount({ ...newAccount, sdt: e.target.value }) }), _jsx(TextField, { margin: "dense", label: "C\u1EEDa h\u00E0ng *", fullWidth: true, variant: "outlined", value: newAccount.cuaHang, onChange: e => setNewAccount({ ...newAccount, cuaHang: e.target.value }) }), _jsx(TextField, { margin: "dense", label: "Doanh nghi\u1EC7p *", fullWidth: true, variant: "outlined", value: newAccount.doanhNghiep, onChange: e => setNewAccount({ ...newAccount, doanhNghiep: e.target.value }) }), _jsx(TextField, { margin: "dense", label: "Ng\u00E0y t\u1EA1o", type: "date", fullWidth: true, variant: "outlined", value: newAccount.ngayTao, onChange: e => setNewAccount({ ...newAccount, ngayTao: e.target.value }), InputLabelProps: { shrink: true } }), _jsxs(FormControl, { fullWidth: true, margin: "dense", children: [_jsx(InputLabel, { children: "Tr\u1EA1ng th\u00E1i" }), _jsxs(Select, { value: newAccount.trangThai ? "true" : "false", label: "Tr\u1EA1ng th\u00E1i", onChange: e => setNewAccount({ ...newAccount, trangThai: e.target.value === "true" }), children: [_jsx(MenuItem, { value: "true", children: "\u0110ang ho\u1EA1t \u0111\u1ED9ng" }), _jsx(MenuItem, { value: "false", children: "T\u1EA1m kh\u00F3a" })] })] })] }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setAddDialogOpen(false), children: "H\u1EE7y" }), _jsx(Button, { onClick: handleAddSubmit, variant: "contained", color: "primary", children: "Th\u00EAm" })] })] })] }), _jsx("div", { className: "mb-6 bg-white rounded-xl shadow-sm p-4 border border-gray-200", children: _jsxs("div", { className: "flex flex-col md:flex-row gap-4 items-center", children: [_jsx(TextField, { placeholder: "T\u00ECm ki\u1EBFm theo t\u00EAn, email, s\u1ED1 \u0111i\u1EC7n tho\u1EA1i...", value: search, onChange: e => setSearch(e.target.value), size: "small", className: "min-w-[250px]" }), _jsxs(FormControl, { size: "small", sx: { minWidth: 150 }, children: [_jsx(InputLabel, { children: "C\u1EEDa h\u00E0ng" }), _jsxs(Select, { value: storeFilter, label: "C\u1EEDa h\u00E0ng", onChange: e => setStoreFilter(e.target.value), children: [_jsx(MenuItem, { value: "", children: "T\u1EA5t c\u1EA3" }), [...new Set(accounts.map(a => a.cuaHang))].map(ch => (_jsx(MenuItem, { value: ch, children: ch }, ch)))] })] }), _jsxs(FormControl, { size: "small", sx: { minWidth: 150 }, children: [_jsx(InputLabel, { children: "Tr\u1EA1ng th\u00E1i" }), _jsxs(Select, { value: statusFilter, label: "Tr\u1EA1ng th\u00E1i", onChange: e => setStatusFilter(e.target.value), children: [_jsx(MenuItem, { value: "all", children: "T\u1EA5t c\u1EA3 tr\u1EA1ng th\u00E1i" }), _jsx(MenuItem, { value: "active", children: "\u0110ang ho\u1EA1t \u0111\u1ED9ng" }), _jsx(MenuItem, { value: "inactive", children: "T\u1EA1m kh\u00F3a" })] })] }), _jsxs("div", { className: "ml-auto text-sm text-gray-500", children: ["Hi\u1EC3n th\u1ECB ", filteredAccounts.length, " / ", accounts.length, " t\u00E0i kho\u1EA3n"] })] }) }), _jsx("div", { className: "rounded-md overflow-hidden shadow-sm", children: _jsxs("table", { className: "min-w-full text-left bg-white rounded-lg overflow-hidden", children: [_jsx("thead", { className: "bg-gray-50 border-b border-gray-200", children: _jsxs("tr", { children: [_jsx("th", { className: "px-4 py-3", children: "STT" }), _jsx("th", { className: "px-4 py-3", children: "H\u1ECD t\u00EAn" }), _jsx("th", { className: "px-4 py-3", children: "Email" }), _jsx("th", { className: "px-4 py-3", children: "S\u1ED1 \u0111i\u1EC7n tho\u1EA1i" }), _jsx("th", { className: "px-4 py-3", children: "C\u1EEDa h\u00E0ng" }), _jsx("th", { className: "px-4 py-3", children: "Doanh nghi\u1EC7p" }), _jsx("th", { className: "px-4 py-3", children: "Ng\u00E0y t\u1EA1o" }), _jsx("th", { className: "px-4 py-3", children: "Tr\u1EA1ng th\u00E1i" }), _jsx("th", { className: "px-4 py-3", children: "H\u00E0nh \u0111\u1ED9ng" })] }) }), _jsx("tbody", { children: filteredAccounts.length > 0 ? (filteredAccounts.map((acc, idx) => (_jsxs("tr", { className: "border-t", children: [_jsx("td", { className: "px-4 py-3", children: idx + 1 }), _jsx("td", { className: "px-4 py-3", children: acc.hoTen }), _jsx("td", { className: "px-4 py-3", children: acc.email }), _jsx("td", { className: "px-4 py-3", children: acc.sdt }), _jsx("td", { className: "px-4 py-3", children: acc.cuaHang }), _jsx("td", { className: "px-4 py-3", children: acc.doanhNghiep }), _jsx("td", { className: "px-4 py-3", children: acc.ngayTao }), _jsx("td", { className: "px-4 py-3", children: _jsx("span", { className: `px-2 py-1 rounded-full text-xs font-medium ${acc.trangThai ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`, children: acc.trangThai ? "Đang hoạt động" : "Tạm khóa" }) }), _jsxs("td", { className: "px-4 py-3", children: [_jsx("span", { className: `inline-flex items-center justify-center rounded-md mr-2 px-2 py-1 cursor-pointer ${acc.trangThai ? "bg-yellow-300" : "bg-red-200"}`, title: acc.trangThai ? "Đang hoạt động" : "Tạm khóa", onClick: () => handleToggleStatusClick(acc), children: acc.trangThai ? (_jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: 2, stroke: "currentColor", className: "w-5 h-5 text-black", children: [_jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M2.25 12C2.25 12 6.75 4.5 12 4.5c5.25 0 9.75 7.5 9.75 7.5s-4.5 7.5-9.75 7.5c-5.25 0-9.75-7.5-9.75-7.5z" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M12 15a3 3 0 100-6 3 3 0 000 6z" })] })) : (_jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: 2, stroke: "currentColor", className: "w-5 h-5 text-black", children: [_jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M3 3l18 18M9.88 9.88A3 3 0 0112 9c1.66 0 3 1.34 3 3 0 .47-.11.91-.29 1.3m-2.59 2.59A3 3 0 019 12c0-.47.11-.91.29-1.3m2.59-2.59A3 3 0 0115 12c0 1.66-1.34 3-3 3-.47 0-.91-.11-1.3-.29" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M2.25 12C2.25 12 6.75 4.5 12 4.5c2.13 0 4.13.98 5.81 2.5M21.75 12s-4.5 7.5-9.75 7.5c-2.13 0-4.13-.98-5.81-2.5" })] })) }), _jsx("span", { className: "inline-flex items-center justify-center rounded-md bg-blue-100 px-2 py-1 mr-2 cursor-pointer", title: "S\u1EEDa t\u00E0i kho\u1EA3n", onClick: () => handleEditClick(acc), children: _jsx("svg", { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: 2, stroke: "currentColor", className: "w-5 h-5 text-blue-600", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M16.862 5.487a2.1 2.1 0 112.97 2.97L8.5 19.789l-4 1 1-4 11.362-11.302z" }) }) }), _jsx("span", { className: "inline-flex items-center justify-center rounded-md bg-red-100 px-2 py-1 cursor-pointer", title: "X\u00F3a t\u00E0i kho\u1EA3n", onClick: () => handleDeleteClick(acc), children: _jsx("svg", { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: 2, stroke: "currentColor", className: "w-5 h-5 text-red-600", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M6 18L18 6M6 6l12 12" }) }) })] }), _jsxs(Dialog, { open: editDialogOpen, onClose: () => setEditDialogOpen(false), fullWidth: true, children: [_jsx(DialogTitle, { children: "Ch\u1EC9nh s\u1EEDa t\u00E0i kho\u1EA3n" }), _jsxs(DialogContent, { children: [_jsx(TextField, { margin: "dense", label: "H\u1ECD v\u00E0 t\u00EAn", fullWidth: true, variant: "outlined", value: editAccount.hoTen, onChange: e => setEditAccount({ ...editAccount, hoTen: e.target.value }) }), _jsx(TextField, { margin: "dense", label: "Email", type: "email", fullWidth: true, variant: "outlined", value: editAccount.email, onChange: e => setEditAccount({ ...editAccount, email: e.target.value }) }), _jsx(TextField, { margin: "dense", label: "S\u1ED1 \u0111i\u1EC7n tho\u1EA1i", fullWidth: true, variant: "outlined", value: editAccount.sdt, onChange: e => setEditAccount({ ...editAccount, sdt: e.target.value }) }), _jsx(TextField, { margin: "dense", label: "C\u1EEDa h\u00E0ng", fullWidth: true, variant: "outlined", value: editAccount.cuaHang, onChange: e => setEditAccount({ ...editAccount, cuaHang: e.target.value }) }), _jsx(TextField, { margin: "dense", label: "Doanh nghi\u1EC7p", fullWidth: true, variant: "outlined", value: editAccount.doanhNghiep, onChange: e => setEditAccount({ ...editAccount, doanhNghiep: e.target.value }) }), _jsx(TextField, { margin: "dense", label: "Ng\u00E0y t\u1EA1o", type: "date", fullWidth: true, variant: "outlined", value: editAccount.ngayTao, onChange: e => setEditAccount({ ...editAccount, ngayTao: e.target.value }), InputLabelProps: { shrink: true } })] }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setEditDialogOpen(false), children: "H\u1EE7y" }), _jsx(Button, { onClick: handleEditSubmit, variant: "contained", color: "primary", children: "L\u01B0u" })] })] }), _jsxs(Dialog, { open: deleteDialogOpen, onClose: () => setDeleteDialogOpen(false), children: [_jsx(DialogTitle, { children: "X\u00E1c nh\u1EADn x\u00F3a" }), _jsxs(DialogContent, { children: ["B\u1EA1n c\u00F3 ch\u1EAFc ch\u1EAFn mu\u1ED1n x\u00F3a t\u00E0i kho\u1EA3n ", _jsx("strong", { children: accountToDelete?.hoTen }), "? H\u00E0nh \u0111\u1ED9ng n\u00E0y kh\u00F4ng th\u1EC3 ho\u00E0n t\u00E1c."] }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setDeleteDialogOpen(false), children: "H\u1EE7y" }), _jsx(Button, { onClick: handleDeleteConfirm, color: "error", children: "X\u00F3a" })] })] }), _jsxs(Dialog, { open: statusDialogOpen, onClose: () => setStatusDialogOpen(false), children: [_jsx(DialogTitle, { children: accountToToggle?.trangThai ? "Tạm khóa tài khoản" : "Kích hoạt tài khoản" }), _jsxs(DialogContent, { children: ["B\u1EA1n c\u00F3 ch\u1EAFc mu\u1ED1n ", accountToToggle?.trangThai ? "tạm khóa" : "kích hoạt", " t\u00E0i kho\u1EA3n ", _jsx("strong", { children: accountToToggle?.hoTen }), "?", accountToToggle?.trangThai && (_jsx("span", { className: "block mt-2 text-red-500", children: "T\u00E0i kho\u1EA3n s\u1EBD kh\u00F4ng th\u1EC3 \u0111\u0103ng nh\u1EADp khi b\u1ECB t\u1EA1m kh\u00F3a." }))] }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setStatusDialogOpen(false), children: "H\u1EE7y" }), _jsx(Button, { onClick: handleToggleStatusConfirm, color: "primary", variant: "contained", children: "X\u00E1c nh\u1EADn" })] })] })] }, acc.id)))) : (_jsx("tr", { children: _jsx("td", { colSpan: 9, className: "px-4 py-8 text-center text-gray-500", children: "Kh\u00F4ng t\u00ECm th\u1EA5y t\u00E0i kho\u1EA3n ph\u00F9 h\u1EE3p" }) })) })] }) })] }));
}
