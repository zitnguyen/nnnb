<?php

// Debug the staff API response format

// Start session and authenticate
session_start();

// Include Laravel bootstrap
require 'bootstrap/app.php';

use App\Models\TaiKhoan;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

echo "=== Staff API Response Format Debug ===\n\n";

// Authenticate as account 2
$user = DB::table('tai_khoan')->first();
if ($user) {
    Auth::loginUsingId($user->id, false);
    $auth = Auth::user();
    
    if ($auth) {
        echo "✓ Authenticated as ID: " . $auth->id . "\n";
        
        // Get account 2 from database
        $account2 = TaiKhoan::find(2);
        if ($account2) {
            echo "✓ Account 2 found: " . $account2->email . "\n";
            echo "  Store ID: " . $account2->id_cua_hang . "\n";
            
            // Manually call the controller method
            $request = app(\Illuminate\Http\Request::class);
            $request->setUserResolver(function () use ($account2) {
                return User::find($account2->id);
            });
            
            Auth::loginUsingId($account2->id, false);
            
            // Get dishes
            $dishes = \App\Models\MonAn::where('id_cua_hang', $account2->id_cua_hang)
                ->paginate(15);
            
            echo "\n=== Response Structure ===\n";
            echo "Full response:\n";
            print_r($dishes);
            
            echo "\n=== Pagination Info ===\n";
            echo "Total: " . $dishes->total() . "\n";
            echo "Per Page: " . $dishes->perPage() . "\n";
            echo "Current Page: " . $dishes->currentPage() . "\n";
            echo "Last Page: " . $dishes->lastPage() . "\n";
            
            echo "\n=== What API Returns as JSON ===\n";
            $response = [
                'data' => $dishes->getCollection()->toArray(),
                'total' => $dishes->total(),
                'per_page' => $dishes->perPage(),
                'current_page' => $dishes->currentPage(),
                'last_page' => $dishes->lastPage(),
            ];
            echo json_encode($response, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . "\n";
            
            echo "\n=== How Frontend Wrapper Returns It ===\n";
            $wrapped = [
                'data' => $response['data'],
                'total' => $response['total'],
                'current_page' => $response['current_page'],
            ];
            echo json_encode($wrapped, JSON_PRETTY_PRINT) . "\n";
            
            echo "\n=== How Component Parses It ===\n";
            $data = $wrapped;  // This is what useQuery receives
            $ax = $data['data'] ?? [];  // Get the dishes array
            
            echo "Step 1: data = useQuery result\n";
            echo "        data.data = " . json_encode($ax) . "\n";
            echo "\nStep 2: ax = data.data (trying to get nestings)\n";
            echo "        ax is: " . (is_array($ax) ? "ARRAY of " . count($ax) . " items" : "NOT AN ARRAY") . "\n";
            
            if (is_array($ax) && count($ax) > 0) {
                echo "\nStep 3: Parsing items... component expects nested structure\n";
                echo "        - ax.data.data: " . (isset($ax['data']) ? "EXISTS" : "MISSING") . "\n";
                echo "        - ax.data: " . (isset($ax[0]['data']) ? "EXISTS" : "MISSING") . "\n";
                echo "        - ax.du_lieu: " . (isset($ax['du_lieu']) ? "EXISTS" : "MISSING") . "\n";
                echo "\n⚠️  ISSUE: Component expects nested { data: { data: [...] } } but gets flat array\n";
            }
        }
    }
}

?>
