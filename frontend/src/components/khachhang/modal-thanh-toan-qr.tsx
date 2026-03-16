import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import qrCodeApi from "../../api/ma-qr-api";
import { axiosInstance } from "../../api/axios-instance";

interface ModalThanhToanQRProps {
  onClose: () => void;
  orderId: string;
  amount: number;
  orderInfo: any;
}

const ModalThanhToanQR = ({
  onClose,
  orderId,
  amount,
  orderInfo,
}: ModalThanhToanQRProps) => {
  const [qrCodeData, setQrCodeData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [selectedBank, setSelectedBank] = useState("VCB");
  const [supportedBanks, setSupportedBanks] = useState<any[]>([]);
  const [qrExpiryInfo, setQrExpiryInfo] = useState<any>(null);
  const [qrExpired, setQrExpired] = useState(false);

  // Tạo QR code thanh toán
  const taoQRThanhToan = async () => {
    setLoading(true);
    try {
      const response = await qrCodeApi.taoQRThanhToan({
        amount: amount,
        order_id: orderId,
        bank_id: selectedBank,
      });

      if (response.data.status === "success") {
        setQrCodeData(response.data.data);
        toast.success("Đã tạo QR code thanh toán");
      }
    } catch (error) {
      console.error("Lỗi tạo QR code:", error);
      toast.error("Không thể tạo QR code thanh toán");
    } finally {
      setLoading(false);
    }
  };

  // Kiểm tra hết hạn QR code (12 giờ)
  const checkQrExpiry = async () => {
    try {
      const response = await axiosInstance.get(
        `/get-check-qr-expiry/${orderId}`,
      );

      if (response.data.status === "success") {
        const expiryData = response.data.data;
        setQrExpiryInfo(expiryData);
        setQrExpired(expiryData.is_qr_expired);

        if (expiryData.is_qr_expired) {
          toast.warning("⚠️ QR code đã hết hạn, vui lòng tạo lại đơn hàng!");
        }
      }
    } catch (error) {
      console.error("Lỗi kiểm tra QR expiry:", error);
    }
  };

  // Lấy danh sách ngân hàng hỗ trợ
  const loadSupportedBanks = async () => {
    try {
      const response = await qrCodeApi.layDanhSachNganHang();
      if (response.data.status === "success") {
        setSupportedBanks(response.data.data);
      }
    } catch (error) {
      console.error("Lỗi lấy danh sách ngân hàng:", error);
    }
  };

  // Copy thông tin
  const copyToClipboard = (text: string, label: string) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => toast.success(`Đã sao chép ${label}`))
        .catch(() => toast.error("Không thể sao chép"));
    }
  };

  useEffect(() => {
    loadSupportedBanks();
    taoQRThanhToan();
    checkQrExpiry(); // Check QR expiry status when modal opens
  }, []);

  useEffect(() => {
    if (selectedBank) {
      taoQRThanhToan();
    }
  }, [selectedBank]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95 }}
        className="bg-white rounded-xl shadow-2xl w-[500px] max-w-full border border-gray-200 overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">Thanh toán bằng QR Code</h2>
              <p className="text-blue-100 text-sm">
                Quét mã QR để thanh toán nhanh chóng
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white text-2xl"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Thông tin đơn hàng */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">
              Thông tin đơn hàng
            </h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Mã đơn hàng:</span>
                <span className="font-medium">#{orderId}</span>
              </div>
              <div className="flex justify-between">
                <span>Tổng tiền:</span>
                <span className="font-bold text-lg text-blue-600">
                  {amount.toLocaleString("vi-VN")}₫
                </span>
              </div>
            </div>
          </div>

          {/* QR Code Expiry Status */}
          {qrExpiryInfo && (
            <div
              className={`mb-6 p-4 rounded-lg ${
                qrExpired
                  ? "bg-red-50 border border-red-200"
                  : "bg-green-50 border border-green-200"
              }`}
            >
              <h3
                className={`font-semibold mb-2 ${
                  qrExpired ? "text-red-800" : "text-green-800"
                }`}
              >
                {qrExpired ? "⚠️ QR Code hết hạn" : "✓ QR Code còn hiệu lực"}
              </h3>
              <div className="space-y-1 text-sm">
                {!qrExpired && (
                  <div className="flex justify-between">
                    <span
                      className={qrExpired ? "text-red-700" : "text-green-700"}
                    >
                      Còn lại:
                    </span>
                    <span className="font-bold text-lg">
                      {qrExpiryInfo.hours_remaining} giờ
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-xs">
                  <span
                    className={qrExpired ? "text-red-600" : "text-green-600"}
                  >
                    Được tạo lúc:
                  </span>
                  <span>
                    {qrExpiryInfo.qr_created_at
                      ? new Date(qrExpiryInfo.qr_created_at).toLocaleString(
                          "vi-VN",
                        )
                      : "N/A"}
                  </span>
                </div>
                {qrExpired && (
                  <div className="text-red-700 font-semibold mt-2">
                    Vui lòng tạo lại đơn hàng để tiếp tục thanh toán
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Chọn ngân hàng */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Chọn ngân hàng để thanh toán:
            </label>
            <select
              value={selectedBank}
              onChange={(e) => setSelectedBank(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={loading}
            >
              {supportedBanks.map((bank) => (
                <option key={bank.id} value={bank.id}>
                  {bank.name}
                </option>
              ))}
            </select>
          </div>

          {/* QR Code */}
          <div className="mb-6">
            <div className="flex items-center justify-center">
              {loading ? (
                <div className="h-64 w-64 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-3"></div>
                    <p className="text-gray-600">Đang tạo QR code...</p>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <div className="border-2 border-gray-200 rounded-lg p-4 inline-block">
                    <img
                      src={qrCodeData?.qr_url || ""}
                      alt="QR Code Thanh toán"
                      className="h-56 w-56 object-contain"
                    />
                  </div>
                  <p className="text-sm text-gray-600 mt-3">
                    Quét mã QR bằng ứng dụng ngân hàng
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Thông tin chuyển khoản */}
          {qrCodeData && (
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-blue-800 mb-3">
                Thông tin chuyển khoản
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Ngân hàng:</span>
                  <span className="font-medium">
                    {qrCodeData.bank_info.bank_id}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Chủ tài khoản:</span>
                  <span className="font-medium">
                    {qrCodeData.bank_info.account_name}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Số tài khoản:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      {qrCodeData.bank_info.account_no}
                    </span>
                    <button
                      onClick={() =>
                        copyToClipboard(
                          qrCodeData.bank_info.account_no,
                          "số tài khoản",
                        )
                      }
                      className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Copy
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Nội dung:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      {qrCodeData.payment_info.transfer_info}
                    </span>
                    <button
                      onClick={() =>
                        copyToClipboard(
                          qrCodeData.payment_info.transfer_info,
                          "nội dung",
                        )
                      }
                      className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Hướng dẫn */}
          <div className="mb-6 p-4 bg-green-50 rounded-lg">
            <h3 className="font-semibold text-green-800 mb-2">
              Hướng dẫn thanh toán
            </h3>
            <ol className="text-sm text-green-700 space-y-1">
              <li>1. Mở ứng dụng ngân hàng trên điện thoại</li>
              <li>2. Chọn tính năng "Quét mã QR" hoặc "Thanh toán QR"</li>
              <li>3. Quét mã QR bên trên</li>
              <li>4. Kiểm tra thông tin và xác nhận thanh toán</li>
              <li>
                5. Số tiền sẽ được tự động điền:{" "}
                <strong>{amount.toLocaleString("vi-VN")}₫</strong>
              </li>
            </ol>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
            >
              Đóng
            </button>
            <button
              onClick={taoQRThanhToan}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Đang tạo..." : "Tạo lại QR"}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ModalThanhToanQR;
