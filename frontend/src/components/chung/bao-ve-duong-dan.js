import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthProvider";
const BaoVeDuongDan = ({ allowedRoles = [], children, }) => {
    const { user, isAuthenticated, isLoading } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    // TÍNH QUYỀN: làm TRƯỚC mọi return
    const role = user?.id_vai_tro ? Number(user.id_vai_tro) : null;
    const hasRoleLimit = Array.isArray(allowedRoles) && allowedRoles.length > 0;
    const isAllowed = !hasRoleLimit || (role !== null && allowedRoles.includes(role));
    // Hook phải LUÔN được gọi mỗi render (không phụ thuộc return nhánh dưới)
    useEffect(() => {
        // chỉ hẹn giờ chuyển nếu đã xác định đăng nhập nhưng không đủ quyền
        if (isAuthenticated && !isAllowed) {
            const t = setTimeout(() => navigate("/login", { replace: true }), 2000);
            return () => clearTimeout(t);
        }
    }, [isAuthenticated, isAllowed, navigate]);
    // --- từ đây mới return theo điều kiện ---
    // 1) Loading
    if (isLoading) {
        return (_jsx("div", { className: "flex items-center justify-center min-h-screen", children: _jsx("div", { className: "animate-spin rounded-full h-32 w-32 border-b-2 border-orange-500" }) }));
    }
    // 2) Chưa đăng nhập
    if (!isAuthenticated || !user) {
        return _jsx(Navigate, { to: "/login", state: { from: location }, replace: true });
    }
    // 3) Không đủ quyền
    if (!isAllowed) {
        return (_jsx("div", { className: "flex flex-col items-center justify-center min-h-[40vh]", children: _jsx("div", { className: "bg-white rounded-lg shadow-lg px-8 py-6 border border-orange-200 max-w-md w-full", children: _jsxs("div", { className: "flex flex-col items-center", children: [_jsxs("svg", { className: "w-14 h-14 text-orange-500 mb-3", fill: "none", stroke: "currentColor", strokeWidth: 1.5, viewBox: "0 0 24 24", children: [_jsx("circle", { cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "2" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5" })] }), _jsx("h2", { className: "text-xl font-semibold text-gray-800 mb-2", children: "Truy c\u1EADp b\u1ECB t\u1EEB ch\u1ED1i" }), _jsx("p", { className: "text-gray-600 text-center mb-1", children: "B\u1EA1n kh\u00F4ng \u0111\u1EE7 quy\u1EC1n \u0111\u1EC3 truy c\u1EADp trang n\u00E0y." }), _jsx("p", { className: "text-sm text-gray-400", children: "\u0110ang chuy\u1EC3n v\u1EC1 trang \u0111\u0103ng nh\u1EADp..." })] }) }) }));
    }
    // 4) Hợp lệ
    return _jsx(_Fragment, { children: children });
};
export default BaoVeDuongDan;
