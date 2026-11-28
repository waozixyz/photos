"""Validate a development ZX envelope with a disposable key and temporary ledger.

The historical production ledger and signed release identity remain unchanged.
"""
import copy
from hashlib import sha256
import importlib.util
import json
import tempfile
from pathlib import Path
import sys

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

root = Path(__file__).resolve().parent.parent
bundle_directory = Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else root / "build/node-apps"
production_ledger = root / "portable/versions.json"
production_bytes = production_ledger.read_bytes()
ledger = json.loads(production_bytes)
revision = int.from_bytes((bundle_directory / "photos.zx").read_bytes()[4:8], "little")
assert revision == 29, "The pinned development toolchain must emit ZX29"
development_ledger = copy.deepcopy(ledger)
development_ledger["zx_revision"] = revision
# This disposable identity cannot overwrite the published version/sequence.
development_ledger["node_apps"]["photos"].update(version="0.0.0", sequence=1)
(root / "build/tests").mkdir(parents=True, exist_ok=True)
spec = importlib.util.spec_from_file_location("node_release", Path(sys.argv[1]) / "scripts/node_release.py")
publisher = importlib.util.module_from_spec(spec)
spec.loader.exec_module(publisher)
key = Ed25519PrivateKey.generate()
pin = {
    "key_id": "photos-local-test",
    "app_ids": ["inbe.photos"],
    "public_key": key.public_key().public_bytes(
        serialization.Encoding.Raw, serialization.PublicFormat.Raw
    ).hex(),
}
# A new runtime must never silently package under the historical production ledger.
try:
    publisher.node_app_release("photos", key, pin["key_id"], ledger_path=production_ledger,
                               bundle_directory=bundle_directory)
except ValueError as error:
    assert "ZX revision" in str(error)
else:
    raise AssertionError("development ZX accepted by historical production ledger")
with tempfile.TemporaryDirectory(prefix="photos-ledger-", dir=root / "build/tests") as folder:
    fixture = Path(folder) / "versions.json"
    fixture.write_text(json.dumps(development_ledger))
    release, data = publisher.node_app_release(
        "photos", key, pin["key_id"], beta=True, ledger_path=fixture,
        bundle_directory=bundle_directory,
    )
assert production_ledger.read_bytes() == production_bytes
publisher.validate_release(release, "inbe.photos", [pin])
assert release["host_api"] == 43 and release["module_api"] == 2
assert release["data_schema"] == 0 and release["dependencies"] == []
assert release["version"] == "0.0.0" and release["sequence"] == 1
assert release["channel"] == "beta"
assert data == (bundle_directory / "photos.zx").read_bytes()
assert data[:8] == b"ZX\0\0\x1d\0\0\0", "Development Photos must use ZX29"
assert release["artifacts"] == [{"variant": "module", "sha256": sha256(data).hexdigest(), "size": len(data)}]
for field, value in (("host_api", 41), ("module_api", 3), ("version", "1.0.7")):
    tampered = copy.deepcopy(release)
    tampered[field] = value
    try:
        publisher.validate_release(tampered, "inbe.photos", [pin])
    except ValueError:
        pass
    else:
        raise AssertionError(f"tampered {field} accepted")
tampered = copy.deepcopy(release)
tampered["artifacts"][0]["sha256"] = "0" * 64
try:
    publisher.validate_release(tampered, "inbe.photos", [pin])
except ValueError:
    pass
else:
    raise AssertionError("tampered payload identity accepted")
try:
    publisher.validate_release(release, "inbe.photos", [])
except ValueError:
    pass
else:
    raise AssertionError("untrusted publisher accepted")
# Exercise the supported local publication path with this disposable key.
# A changed ABI cannot overwrite an already signed version and sequence.
with tempfile.TemporaryDirectory(prefix="photos-package-", dir=root / "build/tests") as folder:
    directory = Path(folder)
    encode = lambda value: (json.dumps(value, separators=(",", ":")) + "\n").encode()
    publisher.write_node_app(directory, release, encode(release), data, [pin])
    assert (directory / "latest-v2.json").read_bytes() == encode(release)
    assert (directory / (sha256(data).hexdigest() + ".zx")).read_bytes() == data
    changed = copy.deepcopy(release)
    changed["host_api"] = 41
    changed["signature"] = key.sign(publisher.signing_message(changed)).hex()
    publisher.validate_release(changed, "inbe.photos", [pin])
    try:
        publisher.write_node_app(directory, changed, encode(changed), data, [pin])
    except ValueError as error:
        assert "advance its version and sequence" in str(error)
    else:
        raise AssertionError("an occupied version and sequence were overwritten")
    assert (directory / "latest-v2.json").read_bytes() == encode(release)
assert production_ledger.read_bytes() == production_bytes
print("Photos development package: ZX29, node/2, payload identity, signature, tamper rejection and unchanged production ledger passed")
