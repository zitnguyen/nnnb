<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUtf8
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Force UTF-8 encoding for all connections
        \DB::statement("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
        \DB::statement("SET CHARACTER SET utf8mb4");
        
        // Ensure request content is interpreted as UTF-8
        if ($request->isJson()) {
            // JSON requests should already be UTF-8, but be explicit
            $content = $request->getContent();
            // Re-decode to ensure proper UTF-8 handling
            $decoded = json_decode($content, true, JSON_UNESCAPED_UNICODE);
            if ($decoded !== null && json_last_error() === JSON_ERROR_NONE) {
                // Ensure all string values are properly UTF-8 encoded
                $request->replace($this->ensureUtf8(gettype($decoded) === 'array' ? $decoded : [$decoded]));
            }
        }

        $response = $next($request);
        
        // Set UTF-8 response headers
        $response->headers->set('Content-Type', 'application/json; charset=utf-8');
        
        return $response;
    }

    /**
     * Recursively ensure all strings are valid UTF-8
     */
    private function ensureUtf8($data)
    {
        if (is_array($data)) {
            $result = [];
            foreach ($data as $key => $value) {
                $result[$this->ensureUtf8($key)] = $this->ensureUtf8($value);
            }
            return $result;
        } elseif (is_string($data)) {
            // If string, ensure it's valid UTF-8
            if (!mb_check_encoding($data, 'UTF-8')) {
                $data = mb_convert_encoding($data, 'UTF-8');
            }
            return $data;
        }
        return $data;
    }
}
