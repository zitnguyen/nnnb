import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useMemo, useRef, useState, } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import SaveIcon from "@mui/icons-material/Save";
import CloseIcon from "@mui/icons-material/Close";
import { useSnackbar } from "notistack";
import { taoMonAn, capNhatMonAn, layMonAnTheoId } from "../../api/mon-an-api";
import { layTatCaDanhMuc } from "../../api/danh-muc-api";
import upload from "../../assets/upload.png";
import { useAuth } from "@/contexts/AuthProvider";
export default function ThemMonAn() {
    const location = useLocation();
    const existingDish = location.state?.dish;
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { user } = useAuth();
    const role = Number(user?.id_vai_tro ?? 0);
    // ===== form state =====
    const [khaDung, setKhaDung] = useState(existingDish?.kha_dung ?? true);
    const [tenMonAn, setTenMonAn] = useState(existingDish?.ten_mon_an || "");
    const [moTa, setMoTa] = useState(existingDish?.mo_ta || "");
    const [gia, setGia] = useState(existingDish?.gia?.toString() || "");
    const [danhMuc, setDanhMuc] = useState(existingDish?.id_danh_muc ? String(existingDish.id_danh_muc) : "");
    const [hinhAnh, setHinhAnh] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(existingDish?.url_hinh || null);
    const [danhMucOptions, setDanhMucOptions] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [dirty, setDirty] = useState(false);
    // (Đã xoá tính năng Món kèm)
    // ===== guards =====
    // Cho phép cả role 4 và 6 (doanh nghiệp). Nếu không thuộc 2 role này thì quay về trang danh sách món DN.
    useEffect(() => {
        if (role !== 4 && role !== 6) {
            enqueueSnackbar("Bạn không có quyền truy cập trang này", {
                variant: "warning",
            });
            navigate("/admin/menu", { replace: true });
        }
    }, [role, enqueueSnackbar, navigate]);
    // ===== lấy danh mục (đã chuẩn hoá) =====
    useEffect(() => {
        (async () => {
            try {
                const { list } = await layTatCaDanhMuc();
                const options = list
                    .map((dm) => ({
                    id: String(dm.id_danh_muc ?? dm.id ?? dm.value ?? ""),
                    ten: String(dm.ten_danh_muc ?? dm.ten ?? dm.label ?? ""),
                }))
                    .filter((x) => x.id && x.ten);
                setDanhMucOptions(options);
                // nếu đang sửa và chưa set danhMuc (hoặc id không có trong options), cố gắng khớp theo id/ten
                if (!danhMuc && existingDish?.id_danh_muc) {
                    const found = options.find((o) => o.id === String(existingDish.id_danh_muc));
                    if (found)
                        setDanhMuc(found.id);
                }
            }
            catch (e) {
                console.error("Lỗi khi lấy danh mục:", e);
                setDanhMucOptions([]);
            }
        })();
    }, [existingDish?.id_danh_muc, danhMuc]);
    // Nếu đang sửa, tải chi tiết để đồng bộ dữ liệu hiện có
    useEffect(() => {
        (async () => {
            if (!existingDish?.id_mon_an)
                return;
            try {
                const detail = await layMonAnTheoId(existingDish.id_mon_an);
                const data = detail?.data || detail; // BE trả về {data: {...}}
                // đảm bảo danh mục đồng bộ nếu chưa có
                if (!danhMuc && data?.id_danh_muc)
                    setDanhMuc(String(data.id_danh_muc));
                // nếu chưa có preview ảnh, hiện ảnh có sẵn
                if (!previewUrl && data?.url_hinh)
                    setPreviewUrl(String(data.url_hinh));
                // trạng thái
                if (typeof data?.active !== "undefined")
                    setKhaDung(!!data.active);
            }
            catch (e) {
                console.error("Lỗi khi tải chi tiết món:", e);
            }
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [existingDish?.id_mon_an]);
    // cảnh báo rời trang khi chưa lưu
    useEffect(() => {
        const handler = (e) => {
            if (dirty && !isSubmitting) {
                e.preventDefault();
                e.returnValue = "";
            }
        };
        window.addEventListener("beforeunload", handler);
        return () => window.removeEventListener("beforeunload", handler);
    }, [dirty, isSubmitting]);
    // Ctrl/Cmd + S để lưu nhanh
    useEffect(() => {
        const onKey = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
                e.preventDefault();
                const form = document.getElementById("dish-form");
                form?.requestSubmit();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);
    // ảnh preview + drag & paste
    useEffect(() => {
        // Nếu không có file mới, giữ nguyên previewUrl hiện có (ảnh cũ)
        if (!hinhAnh)
            return;
        const url = URL.createObjectURL(hinhAnh);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [hinhAnh]);
    const dropRef = useRef(null);
    useEffect(() => {
        const el = dropRef.current;
        if (!el)
            return;
        const onDragOver = (e) => {
            e.preventDefault();
        };
        const onDrop = (e) => {
            e.preventDefault();
            const file = e.dataTransfer?.files?.[0];
            if (file && file.type.startsWith("image/")) {
                setHinhAnh(file);
                setDirty(true);
            }
        };
        el.addEventListener("dragover", onDragOver);
        el.addEventListener("drop", onDrop);
        return () => {
            el.removeEventListener("dragover", onDragOver);
            el.removeEventListener("drop", onDrop);
        };
    }, []);
    useEffect(() => {
        const onPaste = (e) => {
            const file = Array.from(e.clipboardData?.files || [])[0];
            if (file && file.type.startsWith("image/")) {
                setHinhAnh(file);
                setDirty(true);
            }
        };
        window.addEventListener("paste", onPaste);
        return () => window.removeEventListener("paste", onPaste);
    }, []);
    const giaFormatted = useMemo(() => {
        const n = Number(gia || 0);
        if (Number.isNaN(n))
            return "";
        return n.toLocaleString("vi-VN") + " đ";
    }, [gia]);
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting)
            return;
        if (!tenMonAn.trim()) {
            enqueueSnackbar("Vui lòng nhập tên món ăn", { variant: "warning" });
            return;
        }
        if (!danhMuc) {
            enqueueSnackbar("Vui lòng chọn danh mục", { variant: "warning" });
            return;
        }
        // Nếu đang tạo mới, bắt buộc phải có ảnh (BE validate 'image' required)
        if (!existingDish && !hinhAnh) {
            enqueueSnackbar("Vui lòng chọn hình ảnh cho món (bắt buộc)", {
                variant: "warning",
            });
            setIsSubmitting(false);
            return;
        }
        setIsSubmitting(true);
        const formData = new FormData();
        formData.append("ten_mon_an", tenMonAn.trim());
        formData.append("mo_ta", moTa.trim());
        formData.append("gia", String(Number(gia || 0)));
        // Backend expects field names: 'active' (boolean) and file field 'image'
        formData.append("active", khaDung ? "1" : "0");
        formData.append("id_danh_muc", danhMuc); // luôn là string
        if (hinhAnh)
            formData.append("image", hinhAnh);
        try {
            if (existingDish) {
                const res = await capNhatMonAn(existingDish.id_mon_an || existingDish.id, formData);
                const saved = res?.data?.data || res?.data || {};
                const ok = res?.data?.error === false || !!saved?.id_mon_an;
                if (!ok) {
                    throw new Error((res?.data?.message || "Cập nhật món ăn thất bại"));
                }
                enqueueSnackbar("Cập nhật món ăn thành công", { variant: "success" });
            }
            else {
                const res = await taoMonAn(formData);
                const created = res?.data?.data || res?.data || {};
                const newId = created.id_mon_an || created.id;
                const ok = res?.data?.error === false || !!newId;
                if (!ok) {
                    throw new Error((res?.data?.message || "Thêm món ăn thất bại"));
                }
                enqueueSnackbar("Thêm món ăn thành công", { variant: "success" });
            }
            setDirty(false);
            // Điều hướng về đúng trang danh sách theo context hiện tại
            const to = location.pathname.startsWith("/quanlydoanhnghiep")
                ? "/quanlydoanhnghiep/mon-an"
                : "/admin/menu";
            navigate(to);
        }
        catch (error) {
            const err = error;
            // Nếu BE trả về chi tiết validation, hiển thị cho user
            const details = err?.response?.data?.details;
            if (details) {
                // Format simple: join messages
                try {
                    const msgs = Object.entries(details)
                        .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
                        .join("\n");
                    enqueueSnackbar(msgs, { variant: "error" });
                }
                catch {
                    enqueueSnackbar("❌ Không thể lưu món ăn (validation)", {
                        variant: "error",
                    });
                }
            }
            else {
                enqueueSnackbar("❌ Không thể lưu món ăn", { variant: "error" });
            }
            console.error("Lỗi khi lưu:", err?.response?.data || err?.message || err);
        }
        finally {
            setIsSubmitting(false);
        }
    };
    // (Đã xoá tính năng Món kèm)
    return (_jsx("div", { className: "flex min-h-screen bg-white", children: _jsxs("div", { className: "flex-1 flex flex-col", children: [_jsx("div", { className: "sticky top-0 z-20 bg-white/85 backdrop-blur border-b", children: _jsxs("div", { className: "mx-auto max-w-6xl px-6 py-3 flex items-center justify-between", children: [_jsxs("button", { type: "button", onClick: () => navigate(-1), className: "inline-flex items-center gap-2 text-gray-700 hover:text-black", children: [_jsx(ArrowBackIosNewIcon, { fontSize: "small" }), "Quay l\u1EA1i"] }), _jsx("div", { children: existingDish ? (_jsx("span", { className: "text-lg font-bold text-orange-700 drop-shadow-sm", children: "C\u1EADp nh\u1EADt m\u00F3n" })) : (_jsx("span", { className: "text-2xl font-bold tracking-wide", children: "Th\u00EAm m\u00F3n m\u1EDBi" })) }), _jsxs("button", { form: "dish-form", type: "submit", disabled: isSubmitting, className: `inline-flex items-center gap-2 rounded-xl px-4 py-2 text-white ${isSubmitting
                                    ? "bg-gray-400"
                                    : "bg-orange-600 hover:bg-orange-700"}`, children: [_jsx(SaveIcon, { fontSize: "small" }), isSubmitting ? "Đang lưu…" : "Lưu món"] })] }) }), _jsx("main", { className: "flex-1", children: _jsxs("form", { id: "dish-form", onSubmit: handleSubmit, className: "mx-auto max-w-6xl p-6 grid grid-cols-1 lg:grid-cols-3 gap-6", onChange: () => setDirty(true), children: [_jsx("section", { className: "lg:col-span-2 space-y-6", children: _jsxs("div", { className: "rounded-2xl border p-5", children: [_jsxs("div", { className: "flex items-center gap-2 mb-4", children: [_jsx("h2", { className: "text-lg font-semibold", children: "Th\u00F4ng tin m\u00F3n" }), _jsx(PlayArrowIcon, { fontSize: "small", className: "text-gray-400" })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-4 items-center", children: [_jsx("label", { className: "md:col-span-1 font-medium", children: "T\u00EAn m\u00F3n \u0103n" }), _jsx("div", { className: "md:col-span-3", children: _jsx("input", { value: tenMonAn, onChange: (e) => setTenMonAn(e.target.value), className: "w-full border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-200", placeholder: "VD: C\u01A1m g\u00E0 x\u1ED1i m\u1EE1", required: true }) }), _jsx("label", { className: "md:col-span-1 font-medium", children: "M\u00F4 t\u1EA3" }), _jsx("div", { className: "md:col-span-3", children: _jsx("textarea", { value: moTa, onChange: (e) => setMoTa(e.target.value), className: "w-full border rounded-xl px-4 py-2 min-h-[80px] focus:outline-none focus:ring-2 focus:ring-orange-200", placeholder: "Ghi m\u00F4 t\u1EA3 ng\u1EAFn g\u1ECDn...", maxLength: 500 }) }), _jsx("label", { className: "md:col-span-1 font-medium", children: "Gi\u00E1" }), _jsxs("div", { className: "md:col-span-3 flex items-center gap-3", children: [_jsx("input", { type: "number", min: 0, value: gia, onChange: (e) => setGia(e.target.value), className: "w-full border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-200", placeholder: "VD: 35000", required: true }), _jsx("span", { className: "text-sm text-gray-600 whitespace-nowrap", children: gia ? giaFormatted : "" })] }), _jsx("label", { className: "md:col-span-1 font-medium", children: "Danh m\u1EE5c" }), _jsx("div", { className: "md:col-span-3", children: _jsxs("select", { value: danhMuc, onChange: (e) => setDanhMuc(e.target.value), className: "w-full border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-200", required: true, children: [_jsx("option", { value: "", children: "-- Ch\u1ECDn danh m\u1EE5c --" }), danhMucOptions.map((dm) => (_jsx("option", { value: dm.id, children: dm.ten }, dm.id)))] }) }), _jsx("label", { className: "md:col-span-1 font-medium", children: "Tr\u1EA1ng th\u00E1i" }), _jsx("div", { className: "md:col-span-3", children: _jsxs("label", { className: "inline-flex items-center gap-2", children: [_jsx("input", { type: "checkbox", checked: khaDung, onChange: (e) => setKhaDung(e.target.checked), className: "w-5 h-5" }), _jsx("span", { children: "\u0110ang ph\u1EE5c v\u1EE5" })] }) })] })] }) }), _jsx("aside", { className: "lg:col-span-1 space-y-6", children: _jsxs("div", { className: "rounded-2xl border p-5", children: [_jsx("h3", { className: "text-base font-semibold mb-3", children: "H\u00ECnh \u1EA3nh" }), _jsxs("label", { ref: dropRef, className: "border border-dashed rounded-2xl w-full aspect-[4/3] flex items-center justify-center cursor-pointer text-gray-500 hover:border-orange-300 overflow-hidden relative", children: [previewUrl ? (_jsxs(_Fragment, { children: [_jsx("img", { src: previewUrl, alt: "Xem tr\u01B0\u1EDBc", className: "object-cover w-full h-full" }), _jsx("button", { type: "button", onClick: (e) => {
                                                                e.preventDefault();
                                                                setHinhAnh(null);
                                                                setPreviewUrl(null);
                                                                setDirty(true);
                                                            }, className: "absolute top-2 right-2 bg-white/80 hover:bg-white rounded-full p-1", "aria-label": "X\u00F3a \u1EA3nh", children: _jsx(CloseIcon, { fontSize: "small" }) })] })) : (_jsxs("div", { className: "flex flex-col items-center select-none p-4 text-center", children: [_jsx("img", { src: upload, alt: "placeholder", className: "w-12 h-12 mb-2 opacity-80" }), _jsxs("span", { className: "text-sm", children: ["K\u00E9o & th\u1EA3 / nh\u1EA5n \u0111\u1EC3 ch\u1ECDn h\u00ECnh, ho\u1EB7c ", _jsx("b", { children: "d\u00E1n" }), " t\u1EEB clipboard"] })] })), _jsx("input", { type: "file", accept: "image/*", onChange: (e) => {
                                                        setHinhAnh(e.target.files?.[0] || null);
                                                        setDirty(true);
                                                    }, className: "hidden" })] })] }) })] }) })] }) }));
}
