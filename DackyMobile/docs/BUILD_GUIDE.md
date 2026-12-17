# Build guide — R10 Web Desktop

Use the accepted [HTML](CURRENT_RELEASE.md) first. Rebuild only for a newly authorized source change or explicit request. From DackyMobile/ using existing Node 24/npm and Python dependencies in [premium runtime CI](../../.github/workflows/dacky-premium-runtime-sync.yml):

```sh
npm run build
npm run serve
```

Local Web http://127.0.0.1:4173/; standalone dist/offline.html. Service worker requires HTTPS/localhost. Use existing scoped tests and exact-SHA CI when necessary. Verify actual new HTML revision/hash separately from ZIP hash. Generated output belongs in CI artifacts/ignored directories. Web build uses Node built-ins and the existing Python prerequisites, so npm ci is not required for Web. Android/Capacitor/Gradle are historical and outside current scope; preserve native source, package lock and evidence. No APK/AAB rollout, signing secrets, automatic agents or Codex Cloud.

Full original historical evidence: [86fbeeb5](https://github.com/vuanhtuan161094-byte/Dacky/blob/86fbeeb513efbf950de2e12b0d1de086acdcd9ec/DackyMobile/docs/BUILD_GUIDE.md).
