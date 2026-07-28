#!/usr/bin/env python3
import glob
import json
import os
import re

APPROVED_PLACEHOLDERS = {
    'YOUR_PAGE_USERNAME', 'YOUR_PAGE_ID', 'YOUR_PAGE_ACCESS_TOKEN',
    'YOUR_VERIFY_TOKEN', 'YOUR_GOOGLE_SHEET_ID', 'YOUR_CHAT_ID',
    'YOUR_AR_APP_URL', 'YOUR_WEBHOOK_ID', 'YOUR_CHECKOUT_FORM_URL',
    'YOUR_SHOP_PAYMENT_NAME', 'YOUR_ACTIVE_CARTS_TABLE_ID',
    'YOUR_PENDING_ORDER_TABLE_ID', 'YOUR_PROJECT_ID',
}

root = os.path.dirname(os.path.dirname(__file__))
paths = glob.glob(os.path.join(root, 'workflows', '*.json'))
assert paths, 'no workflow JSON files found'
for path in paths:
    data = json.load(open(path, encoding='utf-8'))
    names = [node['name'] for node in data['nodes']]
    assert len(names) == len(set(names)), path
    for source, outputs in data['connections'].items():
        assert source in names, (path, source)
        for branches in outputs.values():
            for branch in branches:
                for target in branch:
                    assert target['node'] in names, (path, target['node'])
    text = open(path, encoding='utf-8').read()
    placeholders = set(re.findall(r'YOUR_[A-Z0-9_]+', text))
    assert placeholders <= APPROVED_PLACEHOLDERS, (path, placeholders - APPROVED_PLACEHOLDERS)
    assert ('=' + '={{') not in text, path
print(f'workflows={len(paths)} structural/security PASS')
