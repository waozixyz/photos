ZIRAN ?= ziran
PYTHON ?= python3

.PHONY: check bundle assets test

check:
	$(ZIRAN) check --project --locked --define KRYON_HOSTED_UI photos.tsx

assets:
	$(PYTHON) prepare_assets.py

bundle: assets
	$(ZIRAN) bundle --project --locked --offline --root . --define KRYON_HOSTED_UI --entry photos:main --asset-dir assets/photos=build/assets/photos -o build/photos.zx photos.tsx

test: bundle
	ZIRAN="$(ZIRAN)" ./test_host.sh
	$(PYTHON) ../tests/node_photos_package.py "$$($(ZIRAN) pkg path apps --locked)" build
