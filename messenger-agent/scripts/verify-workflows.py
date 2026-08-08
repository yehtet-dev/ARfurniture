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
    'YOUR_PENDING_ORDER_TABLE_ID', 'YOUR_PROJECT_ID', 'YOUR_TELEGRAM_BOT_TOKEN',
    'YOUR_TELEGRAM_BOT_USERNAME', 'YOUR_TELEGRAM_ADMIN_CHAT_ID',
    'YOUR_OPENROUTER_CREDENTIAL',
}

root = os.path.dirname(os.path.dirname(__file__))
repo_root = os.path.dirname(root)
workflow_dirs = [
    os.path.join(root, 'workflows'),
    os.path.join(repo_root, 'telegram-agent', 'workflows'),
]
paths = [
    path
    for workflow_dir in workflow_dirs
    for path in glob.glob(os.path.join(workflow_dir, '*.json'))
]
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


# Validate that connection output indexes are possible for the source node.
output_index_limits = {
    'n8n-nodes-base.code': 1,
    'n8n-nodes-base.set': 1,
    'n8n-nodes-base.httpRequest': 1,
    'n8n-nodes-base.telegram': 1,
    'n8n-nodes-base.googleSheets': 1,
    'n8n-nodes-base.dataTable': 1,
    'n8n-nodes-base.if': 2,
    '@n8n/n8n-nodes-langchain.agent': 2,
}
for path in paths:
    data = json.load(open(path, encoding='utf-8'))
    nodes = {node['name']: node for node in data['nodes']}
    for source, outputs in data['connections'].items():
        source_node = nodes[source]
        if 'main' not in outputs:
            continue
        if source_node['type'] == 'n8n-nodes-base.switch':
            max_outputs = len(source_node.get('parameters', {}).get('rules', {}).get('values', []))
        else:
            max_outputs = output_index_limits.get(source_node['type'])
        if max_outputs is None:
            continue
        for output_index in range(len(outputs['main'])):
            assert output_index < max_outputs, (path, source, output_index, max_outputs)

# A synchronous executeWorkflow tool must not contain an orphaned Wait node.
# Quote and payment waits are resumed by the Telegram handler, which POSTs the
# execution's resumeUrl; detect that concrete repository-wide resume poster.
resume_poster = any(
    node.get('type') == 'n8n-nodes-base.httpRequest'
    and node.get('parameters', {}).get('method') == 'POST'
    and 'resumeUrl' in json.dumps(node.get('parameters', {}))
    for path in paths
    for node in json.load(open(path, encoding='utf-8'))['nodes']
)
for path in paths:
    data = json.load(open(path, encoding='utf-8'))
    has_execute_trigger = any(node['type'] == 'n8n-nodes-base.executeWorkflowTrigger' for node in data['nodes'])
    has_wait = any(node['type'] == 'n8n-nodes-base.wait' for node in data['nodes'])
    if has_execute_trigger and has_wait:
        assert resume_poster, (path, 'wait has no repository resume poster')
print('connection_output_indexes=PASS')
print(f'execute_trigger_waits={"allowed_by_resume_poster" if resume_poster else "none"}')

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

telegram_paths = [
    path for path in paths
    if os.path.normpath(os.path.dirname(path)).endswith(os.path.join('telegram-agent', 'workflows'))
]
for path in telegram_paths:
    text = open(path, encoding='utf-8').read()
    callback_values = re.findall(r'callback_data["\']?\s*:\s*["\']([^"\']+)', text)
    assert all(len(value.encode('utf-8')) <= 64 for value in callback_values), path
    assert 'parse_mode' in text and 'HTML' in text, (path, 'Telegram output must set HTML parse mode')
    assert 'escapeHtml' in text, (path, 'Telegram dynamic output must escape HTML')
print('telegram_callback_data=PASS')
