import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import NutThem from "@/components/admin/nut-them"; // dùng lại nút Thêm bạn đã có
import { Button } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import NutXoa from "@/components/admin/nut-xoa";
// Dữ liệu cứng mẫu cho bảng quản lý cửa hàng
const rows = [
    {
        id: 1,
        ten: "Cửa hàng A",
        doanhNghiep: "Công ty Alpha",
        diaChi: "123 Lê Lợi, Q.1, TP.HCM",
        quanLy: "Nguyễn Văn A",
        sdt: "0901234567",
    },
    {
        id: 2,
        ten: "Cửa hàng B",
        doanhNghiep: "Công ty Beta",
        diaChi: "456 Trần Hưng Đạo, Q.5, TP.HCM",
        quanLy: "Trần Thị B",
        sdt: "0912345678",
    },
    {
        id: 3,
        ten: "Cửa hàng C",
        doanhNghiep: "Tập đoàn Gamma",
        diaChi: "789 Nguyễn Trãi, Q.10, TP.HCM",
        quanLy: "Lê Văn C",
        sdt: "0923456789",
    },
    {
        id: 4,
        ten: "Cửa hàng D",
        doanhNghiep: "Công ty Delta",
        diaChi: "12 Phan Đăng Lưu, Q.Bình Thạnh, TP.HCM",
        quanLy: "Phạm Thị D",
        sdt: "0934567890",
    },
    {
        id: 5,
        ten: "Cửa hàng E",
        doanhNghiep: "Công ty Epsilon",
        diaChi: "34 Lý Thường Kiệt, Q.Tân Bình, TP.HCM",
        quanLy: "Võ Văn E",
        sdt: "0945678901",
    },
];
export default function QuanLyCuaHang() {
    const [q, setQ] = useState("");
    return (_jsxs("div", { className: "w-full", children: [_jsx("h1", { className: "text-2xl font-bold mb-3", children: "Qu\u1EA3n l\u00FD  c\u1EEDa h\u00E0ng" }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center bg-[#0B46FF] rounded-full h-8 px-3 w-[250px]", children: [_jsx(SearchIcon, { className: "text-white mr-2 !text-[18px]" }), _jsx("input", { value: q, onChange: (e) => setQ(e.target.value), placeholder: "T\u00ECm c\u1EEDa h\u00E0ng", className: "bg-transparent placeholder-white text-white text-sm outline-none w-full" })] }), _jsx(NutThem, { onClick: () => { } })] }), _jsx("div", { className: "mt-4 border rounded-xl overflow-hidden", children: _jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { className: "bg-gray-100", children: _jsxs("tr", { className: "text-left", children: [_jsx("th", { className: "px-4 py-3", children: "T\u00EAn c\u1EEDa h\u00E0ng" }), _jsx("th", { className: "px-4 py-3", children: "Doanh nghi\u1EC7p" }), _jsx("th", { className: "px-4 py-3", children: "\u0110\u1ECBa ch\u1EC9" }), _jsx("th", { className: "px-4 py-3", children: "Ng\u01B0\u1EDDi qu\u1EA3n l\u00FD" }), _jsx("th", { className: "px-4 py-3", children: "S\u1ED1 \u0111i\u1EC7n tho\u1EA1i" }), _jsx("th", { className: "px-4 py-3 text-center", children: "H\u00E0nh \u0110\u1ED9ng" })] }) }), _jsx("tbody", { children: rows.map((r) => (_jsxs("tr", { className: "border-t", children: [_jsx("td", { className: "px-4 py-6", children: r.ten }), _jsx("td", { className: "px-4 py-6", children: r.doanhNghiep }), _jsx("td", { className: "px-4 py-6", children: r.diaChi }), _jsx("td", { className: "px-4 py-6", children: r.quanLy }), _jsx("td", { className: "px-4 py-6", children: r.sdt }), _jsx("td", { className: "px-4 py-6", children: _jsxs("div", { className: "flex justify-center gap-3", children: [_jsx(Button, { variant: "contained", startIcon: _jsx(EditOutlinedIcon, {}), sx: {
                                                        backgroundColor: "#22C1DC",
                                                        borderRadius: "8px",
                                                        textTransform: "none",
                                                        fontWeight: "bold",
                                                        "&:hover": { backgroundColor: "#18AECB" },
                                                    }, children: "S\u1EEDa" }), _jsx(NutXoa, {})] }) })] }, r.id))) })] }) })] }));
}
