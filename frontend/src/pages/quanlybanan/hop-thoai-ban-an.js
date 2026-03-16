import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, FormControl, InputLabel, Select, FormHelperText, } from "@mui/material";
import * as React from "react";
import { useForm, Controller } from "react-hook-form";
export default function HopThoaiBanAn({ open, onClose, onSave, initialData, }) {
    const { control, handleSubmit, reset, formState: { errors }, } = useForm({
        defaultValues: {
            ten_ban: "",
            suc_chua: "",
            trang_thai: "Trống",
        },
    });
    React.useEffect(() => {
        if (initialData && initialData.id_ban_an) {
            // Normalize trang_thai: DB (Trống/Đang sử dụng) hoặc computed (con_trong/dang_phuc_vu)
            const raw = (initialData.trang_thai || "").toString().toLowerCase();
            const normalizedStatus =
                raw === "trống" || raw === "con_trong" ? "Trống"
                    : raw === "đang sử dụng" || raw === "dang_phuc_vu" ? "Đang sử dụng"
                    : initialData.trang_thai === "Trống" || initialData.trang_thai === "Đang sử dụng"
                        ? initialData.trang_thai
                        : "Trống";
            reset({
                ten_ban: initialData.ten_ban || "",
                suc_chua: initialData.suc_chua || "",
                trang_thai: normalizedStatus,
            });
        }
        else {
            // Reset to default values for new form
            reset({
                ten_ban: "",
                suc_chua: "",
                trang_thai: "Trống",
            });
        }
    }, [initialData, reset]);
    const onSubmit = (data) => {
        onSave(data);
    };
    return (_jsx(Dialog, { open: open, onClose: onClose, fullWidth: true, maxWidth: "sm", children: _jsxs("form", { onSubmit: handleSubmit(onSubmit), children: [_jsx(DialogTitle, { children: initialData?.id_ban_an ? "Cập nhật Bàn Ăn" : "Thêm Bàn Ăn" }), _jsxs(DialogContent, { className: "space-y-4 mt-2", children: [_jsx(Controller, { name: "ten_ban", control: control, rules: { required: "Tên bàn là bắt buộc" }, render: ({ field }) => (_jsx(TextField, { ...field, label: "T\u00EAn B\u00E0n", fullWidth: true, sx: { marginBottom: "20px", marginTop: "10px" }, error: !!errors.ten_ban, helperText: errors.ten_ban?.message?.toString() })) }), _jsx(Controller, { name: "suc_chua", control: control, rules: {
                                required: "Sức chứa là bắt buộc",
                                validate: (value) => Number(value) > 0 || "Sức chứa phải lớn hơn 0",
                            }, render: ({ field }) => (_jsx(TextField, { ...field, label: "S\u1EE9c Ch\u1EE9a", type: "number", fullWidth: true, sx: { marginBottom: "20px" }, error: !!errors.suc_chua, helperText: errors.suc_chua?.message?.toString() })) }), _jsx(Controller, { name: "trang_thai", control: control, rules: { required: "Vui lòng chọn trạng thái" }, render: ({ field }) => (_jsxs(FormControl, { fullWidth: true, sx: { marginBottom: "20px" }, error: !!errors.trang_thai, children: [_jsx(InputLabel, { id: "trang-thai-label", children: "Tr\u1EA1ng Th\u00E1i" }), _jsxs(Select, { ...field, labelId: "trang-thai-label", label: "Tr\u1EA1ng Th\u00E1i", children: [_jsx(MenuItem, { value: "Tr\u1ED1ng", children: "Tr\u1ED1ng" }), _jsx(MenuItem, { value: "\u0110ang s\u1EED d\u1EE5ng", children: "\u0110ang s\u1EED d\u1EE5ng" })] }), _jsx(FormHelperText, { children: errors.trang_thai?.message?.toString() })] })) })] }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: onClose, children: "Hu\u1EF7" }), !initialData?.id_ban_an && (_jsx(Button, { onClick: () => reset(), sx: { backgroundColor: "red", color: "white" }, children: "Reset" })), _jsx(Button, { type: "submit", variant: "contained", children: "L\u01B0u" })] })] }) }));
}
