import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SnackbarProvider } from "notistack";
import { AuthProvider } from "@/contexts/AuthProvider";
import DangNhap from "@/pages/xacthuc/dang-nhap";
import AdminRouter from "@/routers/AdminRouter";
import LinkQrDatMon from "@/pages/admin/link-qr-dat-mon";
import KHRouter from "@/routers/KHRouter";
import { NVRouter, TNRouter } from "@/routers/NV_TN_Router";

export default function App() {
  return (
    <AuthProvider>
      <SnackbarProvider
        maxSnack={3}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<DangNhap />} />
            <Route path="/admin/*" element={<AdminRouter />} />
            <Route path="/khachhang/*" element={<KHRouter />} />
            <Route path="/nhanvien/*" element={<NVRouter />} />
            <Route path="/thungan/*" element={<TNRouter />} />
            {/* Public link for khách hàng truy cập link/QR đặt món (không cần /admin) */}
            <Route path="/link-dat-mon" element={<LinkQrDatMon />} />
          </Routes>
        </BrowserRouter>
      </SnackbarProvider>
    </AuthProvider>
  );
}
