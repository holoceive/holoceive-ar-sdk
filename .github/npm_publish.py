"""Publish only the four approved npm tarballs attached to the current SDK release."""
import base64
import hashlib
import io
import json
import os
from pathlib import Path
import re
import subprocess
import tarfile
import time
from urllib.request import urlopen

REPO = 'holoceive/holoceive-ar-sdk'
REGISTRY = 'https://registry.npmjs.org/'
NPM = '12.2.3'
NPM_INTEGRITY = 'sha512-ovmNRRe76Jvcp1E6iOePQ6H9Zr4XMOrqgfaeGNhtRvP3XSl2Lo/a9C1N5/jRlLLrsqCem/omgGdZHpZ5a6yn1Q=='
NAMES = ('@holoceive/sdk', 'com.holoceive.sdk', 'holoceive', 'holoceive-mcp')
URL = 'git+https://github.com/' + REPO + '.git'


def require(condition, error):
    if not condition:
        raise ValueError(error)


def integrity(data):
    return 'sha512-' + base64.b64encode(hashlib.sha512(data).digest()).decode()


def version(value):
    require(re.fullmatch(r'(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)', value), 'Invalid version')
    return tuple(map(int, value.split('.')))


def packages(m):
    version(m['sdk'])
    version(m['tools'])
    require(set(m['hashes']) == set(NAMES), 'Unexpected package list')
    require(all(re.fullmatch('[0-9a-f]{64}', h) for h in m['hashes'].values()), 'Invalid digest')
    require(re.fullmatch('[0-9a-f]{40}', m['commit']) and m['commit'] == os.environ['GITHUB_SHA'], 'Wrong commit')
    require(time.time() < m['expires'] <= time.time() + 43200, 'Expired request')
    sdk, tools = m['sdk'], m['tools']
    return [(NAMES[0], sdk, f'holoceive-sdk-{sdk}.tgz'),
            (NAMES[1], sdk, f'com.holoceive.sdk-{sdk}.tgz'),
            (NAMES[2], tools, f'holoceive-{tools}.tgz'),
            (NAMES[3], tools, f'holoceive-mcp-{tools}.tgz')]


def download(url):
    with urlopen(url, timeout=45) as r:
        data = r.read(32 << 20)
        require(len(data) < 32 << 20, 'Asset too large')
        return data


def github(path):
    return json.loads(subprocess.check_output(['gh', 'api', 'repos/' + REPO + '/' + path], timeout=45))


def verify(raw, name, v, m):
    require(hashlib.sha256(raw).hexdigest() == m['hashes'][name], 'Changed package ' + name)
    with tarfile.open(fileobj=io.BytesIO(raw), mode='r:gz') as archive:
        seen = set()
        for item in archive:
            require(item.isfile() and item.name.startswith('package/') and '..' not in item.name.split('/')
                    and item.name not in seen, 'Unexpected archive entry')
            seen.add(item.name)
        pkg = json.load(archive.extractfile('package/package.json'))
        require(pkg['name'] == name and pkg['version'] == v, 'Wrong package identity')
        require(pkg['repository']['url'] == URL, 'Wrong repository')
        require(set(pkg.get('publishConfig', {}).items()) <= {('access', 'public')}, 'Unexpected registry config')
        if name in NAMES[2:]:
            pins = json.load(archive.extractfile('package/lib/release.json'))
            require(pins['sdk']['version'] == m['sdk'], 'Wrong SDK dependency')
        if name == NAMES[3]:
            require(pkg['dependencies']['holoceive'] == m['tools'], 'Wrong CLI dependency')


def published(name, v, raw):
    registry = json.loads(download(REGISTRY + name.replace('/', '%2f')))
    latest = registry['dist-tags']['latest']
    if v not in registry['versions']:
        require(version(latest) < version(v), 'Refusing to downgrade ' + name)
        return False
    require(registry['versions'][v]['dist']['integrity'] == integrity(raw), 'Version collision ' + name)
    require(latest == v, 'Unexpected latest tag ' + name)
    return True


def main():
    m = json.loads(os.environ['RELEASE_MANIFEST'])
    batch = packages(m)
    tag = 'v' + m['sdk']
    require(github('git/ref/tags/' + tag)['object']['sha'] == m['commit'], 'Tag mismatch')
    release = github('releases/tags/' + tag)
    require(not release['draft'] and not release['prerelease'] and release['tag_name'] == tag, 'Invalid release')
    assets = {a['name']: a['digest'] for a in release['assets']}
    root = Path(os.environ['RUNNER_TEMP']) / 'approved-npm'
    root.mkdir(mode=0o700)
    pending = []
    for name, v, filename in batch:
        require(assets.get(filename) == 'sha256:' + m['hashes'][name], 'Wrong release attachment')
        raw = download(f'https://github.com/{REPO}/releases/download/{tag}/{filename}')
        verify(raw, name, v, m)
        path = root / filename
        path.write_bytes(raw)
        if not published(name, v, raw):
            pending.append((name, v, path, raw))
    if not pending:
        return
    cli = download(REGISTRY + f'npm/-/npm-{NPM}.tgz')
    require(integrity(cli) == NPM_INTEGRITY, 'npm CLI integrity mismatch')
    with tarfile.open(fileobj=io.BytesIO(cli)) as tar:
        tar.extractall(root, filter='data')
    env = {k: v for k, v in os.environ.items() if k not in ('GH_TOKEN', 'NPM_TOKEN', 'NODE_AUTH_TOKEN')}
    require(env.get('ACTIONS_ID_TOKEN_REQUEST_URL') and env.get('ACTIONS_ID_TOKEN_REQUEST_TOKEN'), 'No OIDC')
    env.update(NPM_CONFIG_USERCONFIG='/dev/null', NPM_CONFIG_GLOBALCONFIG=str(root / 'empty.npmrc'))
    for name, v, path, raw in pending:
        require(time.time() < m['expires'], 'Release authorization expired')
        require(github('git/ref/heads/main')['object']['sha'] == m['commit'], 'Branch changed')
        require(path.read_bytes() == raw, 'Asset changed')
        subprocess.run(['node', root / 'package/bin/npm-cli.js', 'publish', path, '--ignore-scripts',
                        '--registry=' + REGISTRY, '--access=public', '--tag=latest', '--provenance'],
                       cwd=root, env=env, check=True, timeout=150)
        for attempt in range(18):
            if published(name, v, raw):
                break
            time.sleep(4)
        else:
            raise RuntimeError('Registry confirmation pending ' + name)


if __name__ == '__main__':
    main()
