<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DonHang extends Model
{
    use HasFactory;

    protected $table = 'don_hang';
    protected $primaryKey = 'id_don_hang';
    public $timestamps = true;

    protected $fillable = [
        'id_cua_hang',
        'id_ban_an',
        'tong_tien',
        'phi_dich_vu',
        'vat',
        'trang_thai_thanh_toan',
        'tien_thua',
        'so_tien_nhan',
        'li_do_huy',
        'sdt_khach_hang',
        'active',
        'goi_thanh_toan',
        'goi_thanh_toan_luc',
        'goi_thanh_toan_boi',
        'qr_created_at'
    ];

    protected $casts = [
        'id_don_hang' => 'integer',
        'id_cua_hang' => 'integer',
        'id_ban_an' => 'integer',
        'tong_tien' => 'decimal:2',
        'phi_dich_vu' => 'decimal:2',
        'vat' => 'decimal:2',
        'tien_thua' => 'decimal:2',
        'so_tien_nhan' => 'decimal:2',
        'active' => 'boolean',
        'goi_thanh_toan' => 'boolean',
        'goi_thanh_toan_luc' => 'datetime',
        'qr_created_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    protected $attributes = [
        'tong_tien' => 0.00,
        'phi_dich_vu' => 0.00,
        'vat' => 0.00,
        'tien_thua' => 0.00,
        'trang_thai_thanh_toan' => 'chua_thanh_toan',
        'active' => 1
    ];

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('active', 1);
    }

    public function scopeDaThanhToan($query)
    {
        return $query->where('trang_thai_thanh_toan', 'da_thanh_toan');
    }

    public function scopeChuaThanhToan($query)
    {
        return $query->where('trang_thai_thanh_toan', 'chua_thanh_toan');
    }

    // Relationships
    public function cuaHang()
    {
        return $this->belongsTo(CuaHang::class, 'id_cua_hang', 'id_cua_hang');
    }

    public function banAn()
    {
        return $this->belongsTo(BanAn::class, 'id_ban_an', 'id_ban_an');
    }

    public function chiTietDonHangs()
    {
        return $this->hasMany(ChiTietDonHang::class, 'id_don_hang', 'id_don_hang');
    }

    public function thanhToans()
    {
        return $this->hasMany(ThanhToan::class, 'id_don_hang', 'id_don_hang');
    }

    // Accessors
    public function getTongTienSauThueAttribute()
    {
        return $this->tong_tien + $this->phi_dich_vu + $this->vat;
    }

    public function getTrangThaiThanhToanTextAttribute()
    {
        return $this->trang_thai_thanh_toan === 'da_thanh_toan' ? 'Đã thanh toán' : 'Chưa thanh toán';
    }

    // Methods
    public function isDaThanhToan()
    {
        return $this->trang_thai_thanh_toan === 'da_thanh_toan';
    }

    public function isChuaThanhToan()
    {
        return $this->trang_thai_thanh_toan === 'chua_thanh_toan';
    }

    /**
     * Check if QR code has expired (older than 12 hours)
     * Used for payment QR codes that should only be valid for a limited time
     */
    public function isQrExpired()
    {
        // If no QR was created, it's not expired
        if (!$this->qr_created_at) {
            return false;
        }

        $hoursOld = $this->qr_created_at->diffInHours(now());
        return $hoursOld > 12;
    }

    /**
     * Get hours remaining until QR expires
     */
    public function getQrExpiryHours()
    {
        if (!$this->qr_created_at) {
            return null;
        }

        $hoursOld = $this->qr_created_at->diffInHours(now());
        $hoursRemaining = 12 - $hoursOld;
        return max(0, $hoursRemaining);
    }
}
