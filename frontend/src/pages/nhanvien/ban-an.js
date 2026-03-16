import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Switch, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, } from "@mui/material";
import { toast } from "react-toastify";
import http from "@/config/axios";
// Lấy danh sách bàn ăn từ BE (khớp GET /get-ban-an-lay-danh-sach)
const fetchBanAnList = async () => {
    const res = await http.get("/get-ban-an-lay-danh-sach");
    // Laravel paginator: res.data.data.data
    if (Array.isArray(res.data))
        return res.data;
    if (Array.isArray(res.data.data))
        return res.data.data;
    if (res.data && res.data.data && Array.isArray(res.data.data.data))
        return res.data.data.data;
    return [];
};
const BanAnPage = () => {
    const [banAnList, setBanAnList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedBan, setSelectedBan] = useState(null);
    const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
    const [form, setForm] = useState({
        ten_khach: "",
        so_dien_thoai: "",
        thoi_gian_dat: "",
        ghi_chu: "",
    });
    // Modal chi tiết bàn ăn
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    useEffect(() => {
        async function fetchData() {
            try {
                const data = await fetchBanAnList();
                console.log("API bàn ăn trả về:", data);
                setBanAnList(Array.isArray(data) ? data : []);
            }
            catch (err) {
                toast.error("Không thể tải danh sách bàn ăn từ server!");
                console.error("Lỗi API bàn ăn:", err);
                setBanAnList([]);
            }
            finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);
    // Handle switch (toggle status)
    const handleToggle = (ban) => {
        if (ban.trang_thai !== "dang_phuc_vu") {
            // Chưa đặt → Đặt: mở modal
            setSelectedBan(ban);
            setForm({
                ten_khach: "",
                so_dien_thoai: "",
                thoi_gian_dat: "",
                ghi_chu: "",
            });
            setModalOpen(true);
        }
        else {
            // Đã đặt → Chưa đặt: chỉ cho hủy khi thực sự có đặt bàn (có dat_ban)
            if (!ban.dat_ban || !ban.dat_ban.id_dat_ban) {
                toast.info("Bàn này đang có đơn hàng, không có đặt bàn để hủy.");
                return;
            }
            setSelectedBan(ban);
            setCancelDialogOpen(true);
        }
    };
    // Đặt bàn
    const handleDatBan = () => {
        if (!form.ten_khach || !form.so_dien_thoai || !form.thoi_gian_dat) {
            toast.error("Vui lòng nhập đủ thông tin bắt buộc!");
            return;
        }
        // Ràng buộc: thời gian đặt phải lớn hơn thời gian hiện tại
        const now = new Date();
        const thoiGianDat = new Date(form.thoi_gian_dat);
        if (isNaN(thoiGianDat.getTime()) || thoiGianDat <= now) {
            toast.error("Thời gian đặt phải lớn hơn hiện tại!");
            return;
        }
        // Gọi API đặt bàn — LƯU Ý: BE chưa có route POST /post-dat-ban; khi BE thêm route này sẽ hoạt động
        http.post("/post-dat-ban", {
            id_ban_an: selectedBan.id_ban_an,
            ten_khach: form.ten_khach,
            so_dien_thoai: form.so_dien_thoai,
            thoi_gian_dat: form.thoi_gian_dat,
            ghi_chu: form.ghi_chu,
        })
            .then(res => {
            toast.success("Đặt bàn thành công!");
            setModalOpen(false);
            setSelectedBan(null);
            // Reload lại danh sách bàn để lấy thông tin khách mới
            fetchBanAnList().then(data => setBanAnList(Array.isArray(data) ? data : []));
        })
            .catch(err => {
            toast.error("Lỗi đặt bàn!");
            console.error("Lỗi API đặt bàn:", err);
        });
    };
    // Hủy đặt bàn — gọi API để lưu vào DB, sau đó refetch danh sách
    const handleHuyDatBan = () => {
        const idDatBan = selectedBan?.dat_ban?.id_dat_ban;
        if (!idDatBan) {
            setCancelDialogOpen(false);
            setSelectedBan(null);
            toast.info("Bàn này không có đặt bàn để hủy (có thể đang có đơn hàng).");
            return;
        }
        const idBanAn = selectedBan.id_ban_an;
        http.put("/put-huy-dat-ban", { id_dat_ban: idDatBan }, { params: { id: idDatBan } })
            .then(() => {
                setCancelDialogOpen(false);
                setSelectedBan(null);
                toast.success("Đã hủy đặt bàn!");
                fetchBanAnList().then((data) => {
                    const list = Array.isArray(data) ? data : [];
                    setBanAnList(list);
                    const stillServing = list.find((b) => b.id_ban_an === idBanAn)?.trang_thai === "dang_phuc_vu";
                    if (stillServing) {
                        toast.info("Bàn vẫn hiển thị đang phục vụ do còn đơn hàng chưa thanh toán.");
                    }
                });
            })
            .catch((err) => {
                toast.error("Lỗi hủy đặt bàn!");
                console.error("Lỗi API hủy đặt bàn:", err);
            });
    };
    if (loading) {
        return _jsx("div", { className: "p-8 text-center text-gray-500", children: "\u0110ang t\u1EA3i d\u1EEF li\u1EC7u..." });
    }
    return (_jsxs("div", { className: "bg-white rounded-xl shadow p-6", children: [_jsx("h2", { className: "text-xl font-bold mb-4", children: "Danh s\u00E1ch b\u00E0n \u0103n" }), _jsx(TableContainer, { component: Paper, children: _jsxs(Table, { children: [_jsx(TableHead, { children: _jsxs(TableRow, { children: [_jsx(TableCell, { children: "M\u00E3 b\u00E0n" }), _jsx(TableCell, { children: "S\u1EE9c ch\u1EE9a" }), _jsx(TableCell, { children: "Tr\u1EA1ng th\u00E1i" }), _jsx(TableCell, { children: "Kh\u00E1ch" })] }) }), _jsx(TableBody, { children: banAnList.map((ban) => (_jsxs(TableRow, { hover: true, style: { cursor: "pointer" }, onClick: () => { setSelectedBan(ban); setDetailModalOpen(true); }, children: [_jsx(TableCell, { children: ban.ten_ban }), _jsx(TableCell, { children: ban.suc_chua }), _jsxs(TableCell, { children: [_jsx(Switch, { checked: ban.trang_thai === "dang_phuc_vu", color: "success", onChange: e => { e.stopPropagation(); handleToggle(ban); } }), _jsx("span", { className: `ml-2 text-sm font-medium ${ban.trang_thai === "dang_phuc_vu" ? "text-green-600" : "text-gray-500"}`, children: ban.trang_thai === "dang_phuc_vu" ? "Đang phục vụ" : "Trống" })] }), _jsx(TableCell, { children: ban.trang_thai === "dang_phuc_vu" && ban.dat_ban ? (_jsxs("span", { children: [ban.dat_ban.ten_khach, " (", ban.dat_ban.so_dien_thoai, ")"] })) : (_jsx("span", { className: "text-gray-400", children: "\u2014" })) })] }, ban.id_ban_an))) })] }) }), _jsxs(Dialog, { open: detailModalOpen && !!selectedBan, onClose: () => setDetailModalOpen(false), maxWidth: "sm", fullWidth: true, children: [_jsx(DialogTitle, { children: "Chi ti\u1EBFt b\u00E0n \u0103n" }), _jsx(DialogContent, { children: selectedBan && (_jsxs("div", { className: "space-y-3", children: [_jsxs("div", { children: [_jsx("strong", { children: "M\u00E3 b\u00E0n:" }), " ", selectedBan.ten_ban] }), _jsxs("div", { children: [_jsx("strong", { children: "S\u1EE9c ch\u1EE9a:" }), " ", selectedBan.suc_chua] }), _jsxs("div", { children: [_jsx("strong", { children: "Tr\u1EA1ng th\u00E1i:" }), " ", _jsx("span", { className: selectedBan.trang_thai === "dang_phuc_vu" ? "text-green-600" : "text-gray-500", children: selectedBan.trang_thai === "dang_phuc_vu" ? "Đang phục vụ" : "Trống" })] }), selectedBan.trang_thai === "dang_phuc_vu" && selectedBan.dat_ban ? (_jsxs(_Fragment, { children: [_jsxs("div", { children: [_jsx("strong", { children: "M\u00E3 \u0111\u1EB7t b\u00E0n:" }), " ", selectedBan.dat_ban.id_dat_ban] }), _jsxs("div", { children: [_jsx("strong", { children: "T\u00EAn kh\u00E1ch:" }), " ", selectedBan.dat_ban.ten_khach] }), _jsxs("div", { children: [_jsx("strong", { children: "S\u0110T kh\u00E1ch:" }), " ", selectedBan.dat_ban.so_dien_thoai] }), _jsxs("div", { children: [_jsx("strong", { children: "Th\u1EDDi gian \u0111\u1EB7t:" }), " ", selectedBan.dat_ban.thoi_gian_dat.replace('T', ' ')] }), selectedBan.dat_ban.ghi_chu && _jsxs("div", { children: [_jsx("strong", { children: "Ghi ch\u00FA:" }), " ", selectedBan.dat_ban.ghi_chu] }), _jsx(Button, { color: "error", variant: "contained", onClick: () => { setDetailModalOpen(false); setCancelDialogOpen(true); }, children: "H\u1EE7y \u0111\u1EB7t b\u00E0n" })] })) : (_jsx(Button, { variant: "contained", color: "primary", onClick: () => { setDetailModalOpen(false); setSelectedBan(selectedBan); setModalOpen(true); }, children: "\u0110\u1EB7t b\u00E0n" }))] })) }), _jsx(DialogActions, { children: _jsx(Button, { onClick: () => setDetailModalOpen(false), children: "\u0110\u00F3ng" }) })] }), _jsxs(Dialog, { open: modalOpen, onClose: () => setModalOpen(false), children: [_jsx(DialogTitle, { children: "\u0110\u1EB7t b\u00E0n" }), _jsxs(DialogContent, { children: [_jsx(TextField, { label: "T\u00EAn kh\u00E1ch *", fullWidth: true, margin: "dense", value: form.ten_khach, onChange: (e) => setForm({ ...form, ten_khach: e.target.value }) }), _jsx(TextField, { label: "S\u0110T *", fullWidth: true, margin: "dense", value: form.so_dien_thoai, onChange: (e) => setForm({ ...form, so_dien_thoai: e.target.value }) }), _jsx(TextField, { label: "Th\u1EDDi gian \u0111\u1EB7t *", type: "datetime-local", fullWidth: true, margin: "dense", value: form.thoi_gian_dat, onChange: (e) => setForm({ ...form, thoi_gian_dat: e.target.value }), InputLabelProps: { shrink: true } }), _jsx(TextField, { label: "Ghi ch\u00FA", fullWidth: true, margin: "dense", value: form.ghi_chu, onChange: (e) => setForm({ ...form, ghi_chu: e.target.value }) })] }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setModalOpen(false), children: "H\u1EE7y" }), _jsx(Button, { onClick: handleDatBan, variant: "contained", color: "primary", children: "L\u01B0u" })] })] }), _jsxs(Dialog, { open: cancelDialogOpen, onClose: () => setCancelDialogOpen(false), children: [_jsx(DialogTitle, { children: "X\u00E1c nh\u1EADn h\u1EE7y \u0111\u1EB7t b\u00E0n" }), _jsx(DialogContent, { children: "B\u1EA1n c\u00F3 ch\u1EAFc ch\u1EAFn mu\u1ED1n h\u1EE7y \u0111\u1EB7t b\u00E0n n\u00E0y? Th\u00F4ng tin kh\u00E1ch s\u1EBD b\u1ECB x\u00F3a." }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setCancelDialogOpen(false), children: "H\u1EE7y" }), _jsx(Button, { onClick: handleHuyDatBan, color: "error", variant: "contained", children: "X\u00E1c nh\u1EADn" })] })] })] }));
};
export default BanAnPage;
