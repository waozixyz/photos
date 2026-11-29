# Portable Photos

`photos.tsx` owns the ZX entry (`photos:main`), widget structure, properties
and immediate events. `photos_model.zi` owns native state, date grouping and
the host media API, including preview/original image asset lookup. Kryon
renders images through its typed Image component; photo bytes stay with the
host. The module keeps the published node/2 ABI and existing widget keys.

The manifest and generated lock pin published Ziran, Kryon, Apps and Mingcute
commits. Apps resolves to the same Kryon instance and uses the same Mesh Client
revision as the standalone Photos app. Run `ziran lock` after changing a
manifest pin.

From this directory, `make check` checks the hosted TSX source, `make bundle`
builds `build/photos.zx`, and `make test` rebuilds that bundle and runs the
existing native ZX host test (`build/host/photos_host_test`) and local signing
validation. The signer uses a disposable key and temporary development
version/sequence for ZX29; it verifies that the historical production ledger
rejects this development format and remains byte-for-byte unchanged. Asset preparation copies only achievement
metadata, translations and licensed icon shapes into `build/assets/photos`.
The test uses synthetic media and private memory rasterization, with no
visible desktop, account, library or official Breeze runner.

Run these commands through managed `desktop_run` for `waozixyz/apps/photos`,
inside a scope with `AllowedCPUs=8,9`, `MemoryMax=3G`, `MemorySwapMax=512M`
and `TasksMax=512`, using one worker (`make -j1`, `ZIRAN_PAR_THREADS=1`). Coordinate the shared heavy
build slot before compiling. The root integration script can build the same
`photos:main` entry for its existing packaging path. The host test uses that
root path by default; `PHOTOS_PORTABLE_TEST` selects the isolated portable
artifact explicitly.
