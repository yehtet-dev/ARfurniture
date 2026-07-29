#!/usr/bin/env python3
import glob
import json
import os
import re

APPROVED_PLACEHOLDERS = {
    'YOUR_PAGE_USERNAME', 'YOUR_PAGE_ID', 'YOUR_PAGE_ACCESS_TOKEN',
    'YOUR_VERIFY_TOKEN', 'YOUR_GOOGLE_SHEET_ID', 'YOUR_CHAT_ID',
    'YOUR_AR_APP_URL', 'YOUR_WEBHOOK_ID', 'YOUR_CHECKOUT_FORM_URL',
    'YOUR_SHOP_PAYMENT_NAME', 'YOUR_FACEBOOK_APP_ID', 'YOUR_ACTIVE_CARTS_TABLE_ID',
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

downstream_warnings = []
replaced_output_types = {
    'n8n-nodes-base.httpRequest',
    'n8n-nodes-base.telegram',
}
for path in paths:
    data = json.load(open(path, encoding='utf-8'))
    nodes = {node['name']: node for node in data['nodes']}
    for source, outputs in data['connections'].items():
        source_node = nodes[source]
        is_sheet_write = (
            source_node['type'] == 'n8n-nodes-base.googleSheets'
            and source_node['parameters'].get('operation') in {'append', 'update', 'upsert'}
        )
        is_replaced_output = source_node['type'] in replaced_output_types or is_sheet_write
        if not is_replaced_output:
            continue
        for branches in outputs.get('main', []):
            for target_ref in branches:
                target = nodes[target_ref['node']]
                serialized = json.dumps(target.get('parameters', {}), ensure_ascii=False)
                fields = sorted(set(re.findall(r'\$json\.([A-Za-z_][A-Za-z0-9_]*)', serialized)))
                if fields:
                    downstream_warnings.append(
                        f'{os.path.basename(path)}: {source} -> {target["name"]}: '
                        f'$json fields {", ".join(fields)}'
                    )
print(f'workflows={len(paths)} structural/security PASS')
if downstream_warnings:
    print('downstream_json_warnings:')
    for warning in downstream_warnings:
        print(f'  - {warning}')
else:
    print('downstream_json_warnings=none')
