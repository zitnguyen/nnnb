import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { TextField, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, FormControl, InputLabel, Select, MenuItem, Button, Pagination, } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
// ...
import useActivityLogs from "../../../hooks/useActivityLogs";
const NhatKyHoatDong = () => {
    const navigate = useNavigate();
    // Local filter states
    const [keyword, setKeyword] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [idLog, setIdLog] = useState("");
    const [userId, setUserId] = useState("");
    const [userName, setUserName] = useState("");
    const [email, setEmail] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [page, setPage] = useState(1);
    const rowsPerPage = 15;
    // Hook quản lý tải dữ liệu
    const { logs, loading, error, reload } = useActivityLogs({ auto: true });
    // Xây dựng params gửi lên server
    const buildFilters = useCallback(() => {
        return {
            keyword: keyword.trim() || undefined,
            id_log: idLog.trim() || undefined,
            user_id: userId.trim() || undefined,
            user_name: userName.trim() || undefined,
            email: email.trim() || undefined,
            start_date: startDate || undefined,
            end_date: endDate || undefined,
            action_type: typeFilter !== "all" ? typeFilter : undefined,
        };
    }, [keyword, idLog, userId, userName, email, startDate, endDate, typeFilter]);
    const runSearch = useCallback(() => {
        const params = buildFilters();
        const hasAny = Object.values(params).some((v) => v !== undefined && v !== "");
        if (hasAny)
            reload(params);
        else
            reload();
    }, [buildFilters, reload]);
    // Khi filter thay đổi không tự fetch để tránh spam: chỉ submit form hoặc bấm Làm mới
    // Backend đã thực hiện lọc -> filtered = logs
    const filtered = useMemo(() => logs, [logs]);
    const paginated = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        return filtered.slice(start, start + rowsPerPage);
    }, [filtered, page]);
    const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        runSearch();
    };
    const reset = () => {
        setKeyword("");
        setTypeFilter("all");
        setIdLog("");
        setUserId("");
        setUserName("");
        setEmail("");
        setPage(1);
        setStartDate("");
        setEndDate("");
        reload();
    };
    return (_jsxs("div", { className: "p-6 space-y-4", children: [_jsxs("div", { className: "flex items-center justify-between gap-3 flex-wrap", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Button, { variant: "outlined", size: "small", startIcon: _jsx(ArrowBackIcon, {}), onClick: () => navigate("/admin/staff"), children: "Quay l\u1EA1i" }), _jsx("h1", { className: "text-xl font-bold", children: "Nh\u1EADt k\u00FD ho\u1EA1t \u0111\u1ED9ng" })] }), _jsxs("div", { className: "flex gap-2 shrink-0", children: [_jsx(Button, { variant: "outlined", size: "small", startIcon: _jsx(RefreshIcon, {}), onClick: runSearch, disabled: loading, children: "L\u00E0m m\u1EDBi" }), _jsx(Button, { variant: "text", size: "small", onClick: reset, children: "\u0110\u1EB7t l\u1EA1i" })] })] }), _jsxs(Paper, { variant: "outlined", className: "p-4", children: [_jsxs("form", { onSubmit: handleSearchSubmit, className: "flex flex-wrap gap-4 items-center", children: [_jsx(TextField, { size: "small", label: "T\u1EEB kh\u00F3a chung", placeholder: "H\u00E0nh \u0111\u1ED9ng, chi ti\u1EBFt, ng\u00E0y, ...", value: keyword, onChange: (e) => setKeyword(e.target.value), sx: { flex: 1, minWidth: 200 } }), _jsx(TextField, { size: "small", label: "ID log", value: idLog, onChange: (e) => setIdLog(e.target.value), sx: { width: 110 } }), _jsx(TextField, { size: "small", label: "User ID", value: userId, onChange: (e) => setUserId(e.target.value), sx: { width: 110 } }), _jsx(TextField, { size: "small", label: "T\u00EAn ng\u01B0\u1EDDi d\u00F9ng", value: userName, onChange: (e) => setUserName(e.target.value), sx: { width: 180 } }), _jsx(TextField, { size: "small", label: "Email", value: email, onChange: (e) => setEmail(e.target.value), sx: { width: 200 } }), _jsxs(FormControl, { size: "small", sx: { minWidth: 180 }, children: [_jsx(InputLabel, { children: "Lo\u1EA1i h\u00E0nh \u0111\u1ED9ng" }), _jsxs(Select, { label: "Lo\u1EA1i h\u00E0nh \u0111\u1ED9ng", value: typeFilter, onChange: (e) => {
                                            setTypeFilter(e.target.value);
                                            setPage(1);
                                        }, children: [_jsx(MenuItem, { value: "all", children: "T\u1EA5t c\u1EA3" }), _jsx(MenuItem, { value: "th\u00EAm", children: "Th\u00EAm" }), _jsx(MenuItem, { value: "x\u00F3a", children: "X\u00F3a" }), _jsx(MenuItem, { value: "c\u1EADp nh\u1EADt", children: "C\u1EADp nh\u1EADt" }), _jsx(MenuItem, { value: "\u0111\u1ED5i tr\u1EA1ng th\u00E1i", children: "\u0110\u1ED5i tr\u1EA1ng th\u00E1i" }), _jsx(MenuItem, { value: "\u0111\u1ED5i m\u1EADt kh\u1EA9u", children: "\u0110\u1ED5i m\u1EADt kh\u1EA9u" })] })] }), _jsx(TextField, { size: "small", label: "T\u1EEB ng\u00E0y", type: "date", value: startDate, onChange: (e) => setStartDate(e.target.value), InputLabelProps: { shrink: true }, sx: { width: 150 } }), _jsx(TextField, { size: "small", label: "\u0110\u1EBFn ng\u00E0y", type: "date", value: endDate, onChange: (e) => setEndDate(e.target.value), InputLabelProps: { shrink: true }, sx: { width: 150 } }), _jsx(IconButton, { type: "submit", color: "primary", size: "small", sx: { mt: { xs: 0 } }, children: _jsx(SearchIcon, {}) }), _jsxs("div", { className: "text-sm text-gray-600 ml-auto pr-2 whitespace-nowrap", children: ["T\u1ED5ng ", filtered.length, " m\u1EE5c"] })] }), error && _jsx("div", { className: "text-sm text-red-600 mt-2", children: error })] }), _jsxs(Paper, { variant: "outlined", children: [_jsx(TableContainer, { sx: { maxHeight: "70vh" }, children: _jsxs(Table, { size: "small", stickyHeader: true, children: [_jsx(TableHead, { children: _jsxs(TableRow, { children: [_jsx(TableCell, { children: "#" }), _jsx(TableCell, { children: "ID log" }), _jsx(TableCell, { children: "User ID" }), _jsx(TableCell, { children: "T\u00EAn ng\u01B0\u1EDDi d\u00F9ng" }), _jsx(TableCell, { children: "Email" }), _jsx(TableCell, { children: "H\u00E0nh \u0111\u1ED9ng" }), _jsx(TableCell, { children: "Chi ti\u1EBFt" }), _jsx(TableCell, { children: "Th\u1EDDi gian" })] }) }), _jsx(TableBody, { children: loading ? (_jsx(TableRow, { children: _jsx(TableCell, { colSpan: 8, children: "\u0110ang t\u1EA3i..." }) })) : paginated.length ? (paginated.map((log, idx) => (_jsxs(TableRow, { hover: true, children: [_jsx(TableCell, { children: (page - 1) * rowsPerPage + idx + 1 }), _jsx(TableCell, { children: log.id_nhat_ky }), _jsx(TableCell, { children: log.id_tai_khoan }), _jsx(TableCell, { children: log.tai_khoan?.ho_ten || "—" }), _jsx(TableCell, { children: log.tai_khoan?.email || "—" }), _jsx(TableCell, { children: log.hanh_dong }), _jsx(TableCell, { children: log.chi_tiet }), _jsx(TableCell, { children: new Date(log.created_at).toLocaleString("vi-VN") })] }, log.id_nhat_ky)))) : (_jsx(TableRow, { children: _jsx(TableCell, { colSpan: 8, children: "Kh\u00F4ng c\u00F3 d\u1EEF li\u1EC7u" }) })) })] }) }), _jsxs("div", { className: "flex justify-between items-center p-3 text-sm text-gray-600 flex-wrap gap-2", children: [_jsxs("span", { className: "pr-4", children: ["Trang ", page, "/", totalPages] }), _jsx(Pagination, { count: totalPages, page: page, onChange: (_, p) => setPage(p), size: "small" })] })] })] }));
};
export default NhatKyHoatDong;
