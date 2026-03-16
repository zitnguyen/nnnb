import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import BackButton from "../../components/admin/nut-quay-lai";
import SaveButton from "../../components/admin/nut-luu";
import { useLocation, useNavigate } from "react-router-dom"; // Import useLocation to access state
import { useSnackbar } from "notistack";
import { taoDanhMuc, capNhatDanhMuc } from "../../api/danh-muc-api";
export default function ThemDanhMuc() {
    const location = useLocation(); // Get the current location
    const catagory = location.state?.category;
    const navigate = useNavigate(); // Use useNavigate for navigation
    //const [collapsed, setCollapsed] = useState(false);
    const [id_danh_muc, setIddanhmuc] = useState(catagory?.id_danh_muc || ""); // Use optional chaining to handle undefined state
    const [ten_danh_muc, setTendanhmuc] = useState(catagory?.ten_danh_muc || ""); // Use optional chaining to handle undefined state
    const [mo_ta, setMota] = useState(catagory?.mo_ta || "");
    const [isSubmitting, setIsSubmitting] = useState(false); // Use optional chaining to handle undefined state
    useEffect(() => {
        // If category data is available, update the state
        if (catagory) {
            setIddanhmuc(catagory.id_danh_muc || "");
            setTendanhmuc(catagory.ten_danh_muc || "");
            setMota(catagory.mo_ta || "");
        }
    }, [catagory]); // Update state when category changes
    // Nếu có dữ liệu từ state, cập nhật các trường tương ứng
    const { enqueueSnackbar } = useSnackbar();
    const userStr = localStorage.getItem("user");
    const user = userStr && userStr !== "undefined" ? JSON.parse(userStr) : null;
    const id_cua_hang1 = user?.id_cua_hang ?? 1;
    // const id_cua_hang1 = user?.id_cua_hang ?? null;
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting) {
            console.warn("🚫 Đã gửi rồi, đang chờ phản hồi...");
            return;
        }
        setIsSubmitting(true);
        const formData = {
            id_danh_muc,
            ten_danh_muc,
            mo_ta,
            id_cua_hang: id_cua_hang1, // Giả sử id_cua_hang là 1 nếu không có dữ liệu
        };
        try {
            if (catagory) {
                await capNhatDanhMuc(id_danh_muc, formData);
                enqueueSnackbar("Cập nhật danh mục thành công!", {
                    variant: "success",
                });
            }
            else {
                const res = await taoDanhMuc(formData);
                const ok = res?.trang_thai === "success";
                if (!ok) {
                    const msg = res?.thong_bao || "Không thể tạo danh mục.";
                    enqueueSnackbar(msg, { variant: "error" });
                    return;
                }
                enqueueSnackbar("Thêm danh mục thành công!", { variant: "success" });
                setIddanhmuc("");
                setTendanhmuc("");
                setMota("");
                navigate("/admin/quanlydanhmuc", {
                    state: { newCategory: res?.du_lieu ?? formData },
                });
                return;
            }
            navigate("/admin/quanlydanhmuc", {
                state: { newCategory: formData },
            });
        }
        catch (error) {
            const axiosError = error;
            console.error("❌ Đã xảy ra lỗi khi lưu danh mục:", axiosError.response?.data || axiosError.message);
            enqueueSnackbar("❌ Không thể lưu danh mục. Vui lòng thử lại!", {
                variant: "error",
            });
        }
        finally {
            setIsSubmitting(false);
        }
    };
    return (_jsx("div", { className: "flex min-h-screen bg-white", children: _jsx("div", { className: "flex-1 flex flex-col", children: _jsxs("main", { className: "flex-1 p-6", children: [_jsx("div", { className: "flex justify-between items-center mb-6", children: _jsxs("div", { className: "flex items-center gap-1 text-sm", children: [_jsx("h2", { className: "text-xl font-bold", children: "Qu\u1EA3n l\u00FD danh m\u1EE5c" }), _jsx(PlayArrowIcon, { fontSize: "small", className: "text-black" }), _jsx("span", { className: "text-blue-600", children: catagory ? "Cập Nhật Danh Mục" : "Thêm Danh Mục" })] }) }), _jsxs("div", { className: "flex justify-between items-center mb-4", children: [_jsx(BackButton, {}), _jsx(SaveButton, { type: "submit", form: "category-form", loading: isSubmitting })] }), _jsxs("form", { id: "category-form", onSubmit: handleSubmit, className: "space-y-6  rounded-xl p-6 shadow-sm bg-white", children: [_jsx("hr", { className: "border-t border-black mb-6" }), _jsx("h3", { className: "text-center text-lg font-semibold", children: catagory ? "Thông tin danh mục" : "Thông tin danh mục mới" }), _jsxs("div", { className: "grid grid-cols-1 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block font-medium mb-1", children: "T\u00EAn Danh M\u1EE5c" }), _jsx("input", { name: "name", value: ten_danh_muc, onChange: (e) => setTendanhmuc(e.target.value), className: "border rounded px-4 py-2 w-full", required: true })] }), _jsxs("div", { children: [_jsx("label", { className: "block font-medium mb-1", children: "M\u00F4 t\u1EA3" }), _jsx("textarea", { name: "description", value: mo_ta, onChange: (e) => setMota(e.target.value), className: "border rounded px-4 py-2 w-full min-h-[80px]" })] })] })] })] }) }) }));
}
