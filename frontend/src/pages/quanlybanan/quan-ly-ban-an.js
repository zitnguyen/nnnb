import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Button, Dialog, DialogTitle, DialogContent, DialogActions, } from "@mui/material";
import CustomBreadcrumbs from "../../components/admin/duongdan/duong-dan-tuy-chinh";
import { xoaBan, layTatCaBan, taoBan, capNhatBan } from "../../api/ban-api";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../contexts/AuthProvider";
import TableFormDialog from "./hop-thoai-ban-an";
import "react-loading-skeleton/dist/skeleton.css";
import { toast } from "react-toastify";
const defaultForm = {
    id_ban_an: "",
    ten_ban: "",
    url_qr: "",
    suc_chua: "",
    trang_thai: "",
};
function TableIcon() {
    return (_jsxs("svg", { width: "20", height: "20", viewBox: "0 0 20 20", fill: "none", children: [_jsx("rect", { x: "3", y: "7", width: "14", height: "6", rx: "2", fill: "#1976d2" }), _jsx("rect", { x: "7", y: "3", width: "6", height: "14", rx: "2", fill: "#90caf9" })] }));
}
export default function QuanLyBanAn() {
    const { user } = useAuth();
    const [openDialog, setOpenDialog] = useState(false);
    const [formData, setFormData] = useState(defaultForm);
    const [page, setPage] = useState(0);
    const [itemsPerPage, setitemsPerPage] = useState(5);
    const [openConfirm, setOpenConfirm] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [qrPreview, setQrPreview] = useState({ open: false });
    // Get user's store ID from auth context
    const id_cua_hang = user?.id_cua_hang ?? 1;
    const cloud = {
        view: (url) => url?.includes("/upload/")
            ? url.replace("/upload/", "/upload/f_auto/")
            : url || "",
        thumb: (url, w = 64) => url?.includes("/upload/")
            ? url.replace("/upload/", `/upload/w_${w},f_auto/`)
            : url || "",
        download: (url) => url?.includes("/upload/")
            ? url.replace("/upload/", "/upload/fl_attachment,f_png/")
            : url || "",
    };
    const openAdd = () => {
        setFormData(defaultForm);
        setOpenDialog(true);
    };
    const { data, error, isLoading, isFetching, refetch } = useQuery({
        queryKey: ["banAn", page, itemsPerPage, debouncedSearch, status, id_cua_hang],
        queryFn: () => layTatCaBan(page + 1, itemsPerPage, debouncedSearch, status, id_cua_hang, true),
    });
    const resp = data?.data ?? data;
    const tables = Array.isArray(resp?.data)
        ? resp.data
        : (resp?.data?.data ?? resp?.data ?? []);
    const total = resp?.total ??
        resp?.data?.total ??
        (Array.isArray(tables) ? tables.length : 0);
    const handleSearchChange = (e) => {
        setSearch(e.target.value);
    };
    const handleStatusChange = (e) => {
        setStatus(e.target.value);
    };
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);
    useEffect(() => {
        setPage(0);
    }, [debouncedSearch]);
    // Reset về trang đầu khi đổi trạng thái lọc
    useEffect(() => {
        setPage(0);
    }, [status]);
    // này sau phải sửa á
    // const handleSave = async (table: any) => {
    //     setOpenDialog(false);
    //     const id_cua_hang =
    //         Number(localStorage.getItem('id_cua_hang')) ||
    //         (() => {
    //             try {
    //                 const u = JSON.parse(localStorage.getItem('user') || '{}');
    //                 return Number(u?.cua_hang_id ?? u?.id_cua_hang);
    //             } catch { return undefined; }
    //         })();
    //     const payload = {
    //         ...table,
    //         suc_chua: Number(table.suc_chua),
    //         id_cua_hang,
    //     };
    //     try {
    //         if (formData?.id_ban_an) {
    //             console.log(payload);
    //             await capNhatBan(payload, Number(formData?.id_ban_an));
    //             refetch();
    //             toast.success("Sửa bàn thành công");
    //         } else {
    //             await taoBan(payload);
    //             refetch();
    //             toast.success("Thêm bàn thành công");
    //         }
    //     } catch (error: any) {
    //         if (error.response?.status === 422) {
    //             const detailsError = error?.response?.data?.details;
    //             Object.values(detailsError)?.slice(0, 1).forEach((item: any) => {
    //                 toast.error(item[0]);
    //                 return;
    //             });
    //         } else if (error.response?.status === 500) {
    //             toast.error("Lỗi server 500");
    //         } else {
    //             toast.error(error?.response?.data?.message || "Đã có lỗi xảy ra");
    //         }
    //     };
    // }
    const handleSave = async (table) => {
        setOpenDialog(false);
        const payload = {
            ...table,
            suc_chua: Number(table.suc_chua),
            id_cua_hang: id_cua_hang, // Use user's store ID
            // Ensure trang_thai is always valid
            trang_thai: table.trang_thai || "Trống",
        };
        console.log("📤 Sending table data:", payload);
        try {
            if (formData?.id_ban_an) {
                await capNhatBan(Number(formData?.id_ban_an), payload);
                refetch();
                toast.success("Sửa bàn thành công");
            }
            else {
                await taoBan(payload);
                refetch();
                toast.success("Thêm bàn thành công");
            }
        }
        catch (error) {
            console.error("❌ Error:", error.response?.data);
            if (error.response?.status === 422) {
                const detailsError = error?.response?.data?.details;
                Object.values(detailsError)
                    ?.slice(0, 1)
                    .forEach((item) => {
                    toast.error(item[0]);
                    return;
                });
            }
            else if (error.response?.status === 500) {
                toast.error("Lỗi server 500");
            }
            else {
                toast.error(error?.response?.data?.message || "Đã có lỗi xảy ra");
            }
        }
    };
    const handleEdit = (data) => {
        setFormData(data);
        setOpenDialog(true);
    };
    const handleModelDelete = (table) => {
        setSelectedItem(table);
        setOpenConfirm(true);
    };
    const handleClickDelete = async () => {
        try {
            await xoaBan(selectedItem.id_ban_an);
            refetch();
            toast.success("Xóa bàn thành công");
        }
        catch (error) {
            if (error.response?.status === 500) {
                toast.error("Lỗi server 500");
            }
            else {
                toast.error(error?.response?.data?.message || "Đã có lỗi xảy ra");
            }
        }
        setOpenConfirm(false);
    };
    useEffect(() => {
        if (!error)
            return;
        if (error?.response?.status === 500) {
            toast.error("Lỗi server 500: Vui lòng thử lại sau");
        }
        else {
            toast.error(error?.response?.data?.message || "Đã có lỗi xảy ra");
        }
    }, [error]);
    return (_jsxs("div", { className: "p-6", children: [_jsxs("div", { className: "flex justify-between items-center mb-4", children: [_jsx("h2", { className: "text-xl font-bold", children: _jsx(CustomBreadcrumbs, { children: { item: "Danh sách bàn" } }) }), _jsxs("button", { onClick: openAdd, className: "bg-blue-600 text-white font-bold px-6 py-2 rounded-lg flex items-center gap-2 shadow-lg hover:bg-blue-700 transition-all", children: [_jsx(TableIcon, {}), " Th\u00EAm"] })] }), _jsxs("div", { className: "mb-4 flex items-center gap-4", children: [_jsx("div", { className: "flex items-center gap-3", children: _jsxs("div", { className: "relative min-w-[320px]", children: [_jsx("div", { className: "absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none", children: _jsx("svg", { className: "h-4 w-4 text-gray-400", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" }) }) }), _jsx("input", { type: "text", name: "search", value: search, onChange: handleSearchChange, placeholder: "T\u00ECm ki\u1EBFm b\u00E0n...", className: "w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all" }), isFetching && (_jsx("span", { className: "absolute right-2 top-2", children: _jsxs("svg", { className: "animate-spin h-5 w-5 text-blue-500", viewBox: "0 0 24 24", children: [_jsx("circle", { className: "opacity-25", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4", fill: "none" }), _jsx("path", { className: "opacity-75", fill: "currentColor", d: "M4 12a8 8 0 018-8v8z" })] }) }))] }) }), _jsx("div", { className: "flex items-center gap-3", children: _jsxs("div", { className: "relative min-w-[200px]", children: [_jsx("div", { className: "absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none", children: _jsx("svg", { className: "h-4 w-4 text-gray-400", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" }) }) }), _jsxs("select", { name: "status", id: "status", onChange: handleStatusChange, className: "w-full pl-9 pr-8 py-2 border border-gray-300 rounded-lg text-sm bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all appearance-none cursor-pointer hover:border-gray-400", children: [_jsx("option", { value: "", children: "T\u1EA5t c\u1EA3 tr\u1EA1ng th\u00E1i" }), _jsx("option", { value: "Tr\u1ED1ng", children: "Tr\u1ED1ng" }), _jsx("option", { value: "\u0110ang s\u1EED d\u1EE5ng", children: "\u0110ang s\u1EED d\u1EE5ng" })] }), _jsx("div", { className: "absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none", children: _jsx("svg", { className: "h-4 w-4 text-gray-400", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M19 9l-7 7-7-7" }) }) })] }) })] }), _jsx("div", { className: "overflow-x-auto border border-black rounded-lg", children: _jsxs("table", { className: "min-w-full bg-white", children: [_jsx("thead", { children: _jsx("tr", { children: [
                                    "Mã bàn",
                                    "Tên Bàn",
                                    "URL QR",
                                    "Sức chứa",
                                    "Trạng thái",
                                    "Hành động",
                                ].map((title, idx) => (_jsx("th", { className: "px-4 py-3 text-center font-semibold text-black border-b border-black", children: title }, title))) }) }), _jsx("tbody", { children: tables?.map((item, index) => (_jsxs("tr", { className: `bg-white hover:bg-blue-50 transition-all ${index < tables.length - 1 ? "border-b border-black" : ""}`, children: [_jsx("td", { className: "px-4 py-3 text-center font-semibold text-black", children: item.id_ban_an }), _jsx("td", { className: "px-4 py-3 text-center text-black", children: item.ten_ban }), _jsx("td", { className: "px-4 py-3 text-center", children: item.url_ma_qr ? (_jsxs("div", { className: "flex items-center justify-center gap-2", children: [_jsx("a", { href: cloud.view(item.url_ma_qr), target: "_blank", rel: "noopener noreferrer", className: "text-blue-600 hover:underline", title: "M\u1EDF QR", children: "M\u1EDF" }), _jsx("button", { onClick: async () => {
                                                        await navigator.clipboard.writeText(cloud.view(item.url_ma_qr));
                                                        toast.success("Đã sao chép link");
                                                    }, className: "px-2 py-1 text-xs rounded border hover:bg-gray-50", children: "Copy" }), _jsx("a", { href: cloud.download(item.url_ma_qr), className: "px-2 py-1 text-xs rounded border hover:bg-gray-50", children: "T\u1EA3i" })] })) : (_jsx("span", { className: "text-gray-400 text-sm", children: "\u2014" })) }), _jsx("td", { className: "px-4 py-3 text-center text-black", children: item.suc_chua }), _jsx("td", { className: `px-4 py-3 text-center font-semibold ${(item.trang_thai === "trống" || item.trang_thai === "Trống" || (item.trang_thai || "").toString().toLowerCase() === "con_trong")
                                            ? "text-green-600"
                                            : "text-red-600"}`, children: (item.trang_thai === "trống" || item.trang_thai === "Trống" || (item.trang_thai || "").toString().toLowerCase() === "con_trong")
                                            ? "Trống"
                                            : "Đang sử dụng" }), _jsx("td", { className: "px-4 py-3 text-center", children: _jsxs("div", { className: "flex items-center justify-center gap-2", children: [_jsx("button", { onClick: () => handleEdit(item), className: "w-8 h-8 flex items-center justify-center bg-blue-100 rounded-md hover:bg-blue-200 transition-colors", children: _jsx("svg", { width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", children: _jsx("path", { d: "M11.013 1.427a1.75 1.75 0 012.474 0l1.086 1.086a1.75 1.75 0 010 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 01-.927-.928l.929-3.25a1.75 1.75 0 01.445-.758l8.61-8.61z", fill: "#3b82f6" }) }) }), _jsx("button", { onClick: () => handleModelDelete(item), className: "w-8 h-8 flex items-center justify-center bg-red-100 rounded-md hover:bg-red-200 transition-colors", children: _jsx("svg", { width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", children: _jsx("path", { fillRule: "evenodd", d: "M6.5 1.75a.25.25 0 01.25-.25h2.5a.25.25 0 01.25.25V3h-3V1.75zm4.5 0V3h2.25a.75.75 0 010 1.5H2.75a.75.75 0 010-1.5H5V1.75C5 .784 5.784 0 6.75 0h2.5C10.216 0 11 .784 11 1.75zM4.496 6.675a.75.75 0 10-1.492.15l.66 6.6A1.75 1.75 0 005.405 15h5.19c.9 0 1.652-.681 1.741-1.575l.66-6.6a.75.75 0 00-1.492-.15l-.66 6.6a.25.25 0 01-.249.225H5.405a.25.25 0 01-.25-.225l-.659-6.6z", fill: "#ef4444" }) }) })] }) })] }, item.id_ban_an))) })] }) }), _jsxs("div", { className: "flex items-center justify-between mt-4 px-4 py-3 bg-white border border-gray-200 rounded-lg", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-sm text-gray-700", children: "Hi\u1EC3n th\u1ECB" }), _jsxs("select", { value: itemsPerPage, onChange: (e) => {
                                    setitemsPerPage(parseInt(e.target.value, 10));
                                    setPage(0);
                                }, className: "border border-gray-300 rounded px-2 py-1 text-sm", children: [_jsx("option", { value: 5, children: "5" }), _jsx("option", { value: 10, children: "10" }), _jsx("option", { value: 20, children: "20" }), _jsx("option", { value: 50, children: "50" })] }), _jsxs("span", { className: "text-sm text-gray-700", children: ["tr\u00EAn t\u1ED5ng s\u1ED1 ", total, " b\u1EA3n ghi"] })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { onClick: () => setPage(Math.max(0, page - 1)), disabled: page === 0, className: "px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed", children: "Tr\u01B0\u1EDBc" }), _jsx("div", { className: "flex items-center gap-1", children: Array.from({ length: Math.ceil((total || 0) / itemsPerPage) }, (_, i) => {
                                    const pageNumber = i + 1;
                                    const currentPageDisplay = page + 1;
                                    if (pageNumber === 1 ||
                                        pageNumber ===
                                            Math.ceil((data?.data?.total || 0) / itemsPerPage) ||
                                        (pageNumber >= currentPageDisplay - 1 &&
                                            pageNumber <= currentPageDisplay + 1)) {
                                        return (_jsx("button", { onClick: () => setPage(i), className: `px-3 py-1 text-sm border rounded ${page === i
                                                ? "bg-blue-600 text-white border-blue-600"
                                                : "border-gray-300 hover:bg-gray-50"}`, children: pageNumber }, i));
                                    }
                                    else if (pageNumber === currentPageDisplay - 2 ||
                                        pageNumber === currentPageDisplay + 2) {
                                        return (_jsx("span", { className: "px-2 text-gray-400", children: "..." }, i));
                                    }
                                    return null;
                                }) }), _jsx("button", { onClick: () => setPage(Math.min(Math.ceil((total || 0) / itemsPerPage) - 1, page + 1)), disabled: page >= Math.ceil((total || 0) / itemsPerPage) - 1, className: "px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed", children: "Sau" })] })] }), _jsxs(Dialog, { open: openConfirm, onClose: () => setOpenConfirm(false), children: [_jsx(DialogTitle, { children: "X\u00E1c nh\u1EADn xo\u00E1" }), _jsx(DialogContent, { children: _jsxs("p", { children: ["B\u1EA1n c\u00F3 ch\u1EAFc ch\u1EAFn mu\u1ED1n xo\u00E1 b\u00E0n", " ", _jsx("strong", { children: selectedItem?.ten_ban }), " kh\u00F4ng?"] }) }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setOpenConfirm(false), children: "Hu\u1EF7" }), _jsx(Button, { color: "error", variant: "contained", onClick: () => {
                                    handleClickDelete();
                                }, children: "Xo\u00E1" })] })] }), _jsx(TableFormDialog, { open: openDialog, onClose: () => setOpenDialog(false), onSave: handleSave, initialData: formData })] }));
}
