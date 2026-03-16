import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useUniqueRandomPositions } from "../../hooks/useRandomPosition";
import KhoiKhuonMau from "../../components/chung/khoi-khuon-mau";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthProvider";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { rememberIsOn, rememberSet, rememberLoadCreds, prefillConsumeAfterLogout, } from "@/api/dang-nhap-api";
const sizes = [
    "w-48 h-48",
    "w-40 h-40",
    "w-32 h-32",
    "w-64 h-64",
    "w-10 h-10",
    "w-12 h-12",
    "w-8 h-8",
    "w-16 h-16",
    "w-20 h-20",
    "w-24 h-24",
    "w-28 h-28",
    "w-36 h-36",
    "w-52 h-52",
    "w-56 h-56",
];
export default function DangNhap() {
    const positions = useUniqueRandomPositions(sizes.length);
    const [login, setLogin] = useState(""); // <--- thay vì email
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loginError, setLoginError] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const { login: authLogin, user, isAuthenticated, checkAuth } = useAuth();
    const [remember, setRemember] = useState(rememberIsOn());
    useEffect(() => {
        const shouldPrefill = remember || prefillConsumeAfterLogout();
        if (shouldPrefill) {
            const c = rememberLoadCreds();
            if (c) {
                setLogin(c.login || "");
                setPassword(c.password || "");
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    // Chuyển hướng nếu đã đăng nhập
    useEffect(() => {
        if (isAuthenticated && user && user.id_vai_tro) {
            const role = Number(user.id_vai_tro);
            if (role === 1) {
                navigate("/admin", { replace: true }); // Quản lý (role 1) → Admin
            }
            else if (role === 2) {
                navigate("/nhanvien", { replace: true }); // Nhân viên (role 2) → Staff
            }
            else if (role === 3) {
                navigate("/thungan", { replace: true }); // Đầu bếp (role 3) → Cashier
            }
            else if (role === 4 || role === 6) {
                navigate("/admin", { replace: true }); // Admin (role 4) / Enterprise (role 6) → Admin
            }
            else {
                navigate("/", { replace: true });
            }
        }
    }, [isAuthenticated, user, navigate]);
    const handleLogin = async (e) => {
        e.preventDefault();
        let hasError = false;
        setLoginError("");
        setPasswordError("");
        setError("");
        if (!login) {
            setLoginError("Vui lòng nhập email hoặc số điện thoại");
            hasError = true;
        }
        if (!password) {
            setPasswordError("Vui lòng nhập mật khẩu");
            hasError = true;
        }
        if (hasError)
            return;
        setIsLoading(true);
        try {
            // gọi context login (sửa AuthProvider để nhận login thay vì email)
            const success = await authLogin(login, password, { remember });
            if (success) {
                toast.success("Đăng nhập thành công!");
                // Gọi lại checkAuth để đảm bảo user được load đúng từ server
                await checkAuth();
            }
            else {
                setError("Đăng nhập thất bại. Vui lòng kiểm tra lại!");
                toast.error("Đăng nhập thất bại!");
            }
        }
        catch (error) {
            setError(error.message || "Đăng nhập thất bại. Vui lòng kiểm tra lại!");
            toast.error(error.message || "Đăng nhập thất bại!");
        }
        finally {
            setIsLoading(false);
        }
    };
    return (_jsxs("div", { className: "min-h-screen bg-[#DE6604] flex items-center justify-center relative overflow-hidden", children: [_jsx("div", { className: "absolute inset-0", children: sizes.map((size, idx) => (_jsx(KhoiKhuonMau, { size: size, top: positions[idx].top, left: positions[idx].left, delay: positions[idx].delay }, idx))) }), _jsxs("div", { className: "\r\n            relative \r\n            bg-gradient-to-b from-orange-50/95 to-white/95 \r\n            p-8 rounded-xl \r\n            shadow-[0_20px_50px_rgba(222,102,4,0.4),0_10px_20px_rgba(0,0,0,0.1)] \r\n            ring-2 ring-orange-200/40\r\n            w-80 z-10\r\n            transition-transform hover:-translate-y-1\r\n        ", children: [_jsxs("div", { className: "flex flex-col items-center mb-1", children: [_jsxs("div", { className: "w-32 h-32 md:w-36 md:h-36 rounded-full bg-black flex flex-col items-center justify-center text-yellow-400 text-center shadow-md shadow-yellow-400/30 mb-2", children: [_jsx("span", { className: "text-lg md:text-2xl font-semibold leading-tight", children: "Restaurant" }), _jsx("span", { className: "text-sm md:text-base", children: "since 2025" })] }), _jsx("h1", { className: "text-center text-3xl font-bold text-black-700 mt-6 mb-0", children: "Xin ch\u00E0o !" })] }), _jsxs("form", { onSubmit: handleLogin, className: "mt-0", children: [_jsxs("div", { className: "mb-3", children: [_jsx("label", { className: "block text-[17.5px] font-medium text-black-700 mb-1", children: "Email ho\u1EB7c s\u1ED1 \u0111i\u1EC7n tho\u1EA1i" }), _jsx("input", { type: "text", placeholder: "Nh\u1EADp email ho\u1EB7c S\u0110T", className: "w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-orange-400 text-base placeholder:text-gray-400", value: login, onChange: (e) => setLogin(e.target.value), disabled: isLoading }), loginError && (_jsx("div", { className: "text-xs text-red-500 mt-1", children: loginError }))] }), _jsxs("div", { className: "mb-3", children: [_jsx("label", { className: "block text-[17.5px] font-medium text-black-700 mb-1", children: "M\u1EADt kh\u1EA9u" }), _jsx("input", { type: "password", placeholder: "Nh\u1EADp m\u1EADt kh\u1EA9u", className: "w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-orange-400 text-base placeholder:text-gray-400", value: password, onChange: (e) => setPassword(e.target.value), disabled: isLoading }), passwordError && (_jsx("div", { className: "text-xs text-red-500 mt-1", children: passwordError }))] }), _jsxs("div", { className: "flex items-center mb-5", children: [_jsx("input", { type: "checkbox", id: "remember", className: "accent-orange-500", checked: remember, onChange: () => {
                                            const next = !remember;
                                            setRemember(next);
                                            rememberSet(next);
                                        } }), _jsx("label", { htmlFor: "remember", className: "text-base text-gray-600 select-none ml-1", children: "Ghi nh\u1EDB m\u1EADt kh\u1EA9u" })] }), error && (_jsx("div", { className: "text-xs text-red-500 mb-3 text-center", children: error })), _jsx("div", { className: "flex justify-center", children: _jsx("button", { type: "submit", className: "group w-44 bg-[#DE6604] hover:bg-orange-600 text-orange-50 py-3 rounded shadow text-base font-semibold transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed", disabled: isLoading, children: _jsx("span", { className: "group-hover:text-white transition-colors duration-150", children: isLoading ? "Đang đăng nhập..." : "Đăng nhập" }) }) })] })] })] }));
}
