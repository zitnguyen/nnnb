import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import ImageIcon from "@mui/icons-material/Image";
import SettingsIcon from "@mui/icons-material/Settings";
import { Button, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, } from "@mui/material";
import http from "@/config/axios";
export default function QuanLySanPham() {
    const [sanPhams, setSanPhams] = useState([]);
    const [search, setSearch] = useState("");
    useEffect(() => {
        (async () => {
            try {
                const res = await http.get("/api/quanly/sanpham");
                if (Array.isArray(res.data))
                    setSanPhams(res.data);
                else
                    setSanPhams([]);
            }
            catch {
                setSanPhams([]);
            }
        })();
    }, []);
    const filtered = sanPhams.filter((sp) => sp.ten_mon.toLowerCase().includes(search.toLowerCase()) ||
        sp.ma_san_pham.toLowerCase().includes(search.toLowerCase()));
    return (_jsxs("div", { className: "w-full", children: [_jsx("h1", { className: "text-2xl font-bold mb-3", children: "Qu\u1EA3n l\u00FD s\u1EA3n ph\u1EA9m" }), _jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsxs("div", { className: "flex items-center bg-[#0B46FF] rounded-full h-8 px-3 w-[250px]", children: [_jsx(SearchIcon, { className: "text-white mr-2 !text-[18px]" }), _jsx("input", { value: search, onChange: (e) => setSearch(e.target.value), placeholder: "T\u00ECm s\u1EA3n ph\u1EA9m", className: "bg-transparent placeholder-white text-white text-sm outline-none w-full" })] }), _jsx(Button, { variant: "contained", startIcon: _jsx(AddIcon, {}), sx: { background: "#0B46FF", borderRadius: 2, fontWeight: 600 }, children: "Th\u00EAm" })] }), _jsx(TableContainer, { component: Paper, className: "rounded-xl border", children: _jsxs(Table, { size: "small", children: [_jsx(TableHead, { children: _jsxs(TableRow, { className: "bg-gray-100", children: [_jsx(TableCell, { children: "M\u00E3 s\u1EA3n ph\u1EA9m" }), _jsx(TableCell, { children: "M\u00E3 Danh M\u1EE5c" }), _jsx(TableCell, { children: "T\u00EAn M\u00F3n" }), _jsx(TableCell, { children: "M\u00F4 T\u1EA3" }), _jsx(TableCell, { children: "Gi\u00E1" }), _jsx(TableCell, { children: "Tr\u1EA1ng th\u00E1i" }), _jsx(TableCell, { align: "center", children: "H\u00E0nh \u0111\u1ED9ng" })] }) }), _jsxs(TableBody, { children: [filtered.map((sp) => (_jsxs(TableRow, { children: [_jsx(TableCell, { children: sp.ma_san_pham }), _jsx(TableCell, { children: sp.ma_danh_muc }), _jsx(TableCell, { children: sp.ten_mon }), _jsx(TableCell, { children: sp.mo_ta }), _jsx(TableCell, { children: sp.gia.toLocaleString() }), _jsx(TableCell, { children: _jsx(Switch, { checked: sp.trang_thai, color: "success" }) }), _jsxs(TableCell, { align: "center", children: [_jsx(Button, { size: "small", color: "success", children: _jsx(ImageIcon, {}) }), _jsx(Button, { size: "small", color: "primary", children: _jsx(SettingsIcon, {}) }), _jsx(Button, { size: "small", color: "info", children: _jsx(EditIcon, {}) }), _jsx(Button, { size: "small", color: "error", children: _jsx(DeleteIcon, {}) })] })] }, sp.id))), filtered.length === 0 && (_jsx(TableRow, { children: _jsx(TableCell, { colSpan: 7, align: "center", className: "py-8 text-gray-400", children: "Kh\u00F4ng c\u00F3 s\u1EA3n ph\u1EA9m n\u00E0o" }) }))] })] }) })] }));
}
