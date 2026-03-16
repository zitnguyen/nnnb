#!/bin/bash
# Test staff API response format matches expected structure

echo "=== Testing Staff API Response Structure ==="

# Use a simple curl equivalent check
curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"manager1@datt.com","password":"123456"}' \
  -c cookies.txt > /dev/null 2>&1

echo "1. Checking response format..."

curl -s -X GET http://localhost:8000/api/mon-an-nv/get-danh-sach \
  -b cookies.txt > response.json

echo "Response structure:"
cat response.json | head -100

echo ""
echo "Extracted data paths:"
echo "- Top level keys: $(cat response.json | python3 -c "import json,sys; data=json.load(sys.stdin); print(list(data.keys()))" 2>/dev/null || echo "N/A")"
echo "- data.data keys: $(cat response.json | python3 -c "import json,sys; data=json.load(sys.stdin); print(type(data['data']['data']) if 'data' in data and 'data' in data['data'] else 'N/A')" 2>/dev/null || echo "N/A")"

# Check if we can count dishes
echo ""
echo "Dishes count:"
cat response.json | python3 -c "import json,sys; data=json.load(sys.stdin); print('Count:', len(data.get('data',{}).get('data',[])))" 2>/dev/null || echo "Unable to parse"
