# Changelog

## [0.10.0](https://github.com/danstis/team-dash/compare/v0.9.0...v0.10.0) (2026-12-25)


### Features

* **dashboard:** wire the reporting dashboard shell at / (BSOD-781) ([#349](https://github.com/danstis/team-dash/issues/349)) ([b08eefa](https://github.com/danstis/team-dash/commit/b08eefa4f4b8c5f45af5e6895e8f6ce4a46a1ff4))
* **domain:** backlog metric red→green (BSOD-322) ([#348](https://github.com/danstis/team-dash/issues/348)) ([a1c10e6](https://github.com/danstis/team-dash/commit/a1c10e6213bf1354b5984a68a44d0f233e82d7ee))
* **domain:** work added vs completed metric red→green (BSOD-318) ([#342](https://github.com/danstis/team-dash/issues/342)) ([019d947](https://github.com/danstis/team-dash/commit/019d94745bddc955e36f37ebb1cf77d93cfa627f))
* **metrics:** backlog drill-down red→green (BSOD-324) ([#388](https://github.com/danstis/team-dash/issues/388)) ([d4ed160](https://github.com/danstis/team-dash/commit/d4ed160bb7bea63160b515d08f5ca6f8b8002f11))
* **metrics:** drill-down panel red→green (BSOD-321) ([#346](https://github.com/danstis/team-dash/issues/346)) ([cff364a](https://github.com/danstis/team-dash/commit/cff364a2234d1ecf417738cfbe47665f6dd263dd))
* **metrics:** redraw the work chart as a mirrored line diagram (BSOD-783) ([#350](https://github.com/danstis/team-dash/issues/350)) ([1520c34](https://github.com/danstis/team-dash/commit/1520c340e4d66369b1e4ff8b09610cef8f6ebed1))
* **metrics:** shared chart controls red→green (BSOD-320) ([#345](https://github.com/danstis/team-dash/issues/345)) ([c98834a](https://github.com/danstis/team-dash/commit/c98834a8eaf04ea05478e90a62cd741f2559d00e))
* **metrics:** work added vs completed chart red→green (BSOD-319) ([#344](https://github.com/danstis/team-dash/issues/344)) ([6c65b35](https://github.com/danstis/team-dash/commit/6c65b350f916faa042bef12b542974228196507d))
* **snapshots:** derive snapshot backfill from calculateBacklogDirection (BSOD-323) ([#389](https://github.com/danstis/team-dash/issues/389)) ([de6d9c9](https://github.com/danstis/team-dash/commit/de6d9c9fc3fa1171dd653b47db97a29b46bb2553))


### Bug fixes

* **deps:** bump es-toolkit and parse5 to clear high advisories ([#406](https://github.com/danstis/team-dash/issues/406)) ([9e8605a](https://github.com/danstis/team-dash/commit/9e8605a764fa7fed22a3ef1cc19c80c6b8f03f34))
* **deps:** update cross-spawn to 7.1.2 (BSOD-890) ([#404](https://github.com/danstis/team-dash/issues/404)) ([3d5ad00](https://github.com/danstis/team-dash/commit/3d5ad005b3b0107842395a86ad59e4a8ae8d631f))
* **deps:** update dependency recharts to 3.11 ([#374](https://github.com/danstis/team-dash/issues/374)) ([ee2e110](https://github.com/danstis/team-dash/commit/ee2e110ec0bbd05a9ed1a31b37c0d32477e4c15a))

## [0.9.0](https://github.com/danstis/team-dash/compare/v0.8.0...v0.9.0) (2026-10-31)


### Features

* **data:** resolve subtask project membership at ingestion (BSOD-309) ([#323](https://github.com/danstis/team-dash/issues/323)) ([e2282f2](https://github.com/danstis/team-dash/commit/e2282f212a8a36935a42fa1356534e21a9039bb9))
* **domain:** composable FilterCriteria predicates red→green (BSOD-314) ([#328](https://github.com/danstis/team-dash/issues/328)) ([be6cfac](https://github.com/danstis/team-dash/commit/be6cfac4beba95d3fba2e89bee1fca6e9dba88dd))
* **refresh:** ship EmptyDashboard first-run / empty surface (BSOD-310) ([#325](https://github.com/danstis/team-dash/issues/325)) ([dc5f86b](https://github.com/danstis/team-dash/commit/dc5f86b05ca23d4e89bb084faa84db748e542e57))
* **refresh:** surface FR-084 data-quality summary after refresh (BSOD-311) ([#327](https://github.com/danstis/team-dash/issues/327)) ([2d62f6d](https://github.com/danstis/team-dash/commit/2d62f6dbb3ff9059c9162992d18570b4ec96a50e))
* **tasks:** no-results state red→green (BSOD-317) ([#340](https://github.com/danstis/team-dash/issues/340)) ([51abc0a](https://github.com/danstis/team-dash/commit/51abc0a5652d84b121e17deae819fbde6753dce7))
* **tasks:** task-detail drawer red→green (BSOD-316) ([#336](https://github.com/danstis/team-dash/issues/336)) ([80ce0dd](https://github.com/danstis/team-dash/commit/80ce0ddfc3f4a846a2d55d4f466bff10b65a78bb))
* **tasks:** task-list filter UI red→green (BSOD-315) ([#330](https://github.com/danstis/team-dash/issues/330)) ([33d7aee](https://github.com/danstis/team-dash/commit/33d7aee54a18911932827a6995944ccaf1178219))


### Bug fixes

* **asana:** accept untitled projects so refresh does not fail ([#326](https://github.com/danstis/team-dash/issues/326)) ([11338c5](https://github.com/danstis/team-dash/commit/11338c5034ba212757d5ad0a8abcc0e83a8261e5))

## [0.8.0](https://github.com/danstis/team-dash/compare/v0.7.0...v0.8.0) (2026-10-26)


### Features

* **docker:** add HSTS header to nginx hardening (BSOD-469) ([#304](https://github.com/danstis/team-dash/issues/304)) ([70feb8f](https://github.com/danstis/team-dash/commit/70feb8f4b2bdb2cc1338f036aa5fcd0f8cde6580))
* **pwa:** serve the app shell offline with a disabled refresh action (BSOD-307) ([#322](https://github.com/danstis/team-dash/issues/322)) ([5dc95b3](https://github.com/danstis/team-dash/commit/5dc95b38b6e0ab11af17f3939518eb81ab9cd2e3))
* **refresh:** failure integrity orchestrator + OutcomeBanner reasons (BSOD-305) ([#191](https://github.com/danstis/team-dash/issues/191)) ([7da722a](https://github.com/danstis/team-dash/commit/7da722a204b02ffd4f96408995b371841945b6ee))
* **settings:** add an exit affordance to the Settings screen (BSOD-360) ([#316](https://github.com/danstis/team-dash/issues/316)) ([a9c6c5d](https://github.com/danstis/team-dash/commit/a9c6c5dc80b12ee48c6f62cb46da9e6ba29143ec))
* **settings:** add light/dark theme toggle (BSOD-359) ([#318](https://github.com/danstis/team-dash/issues/318)) ([6cb3319](https://github.com/danstis/team-dash/commit/6cb3319b8c385257749db050aac727d2c49754e0))
* **snapshots:** add SnapshotRepository with same-day snapshot replacement (BSOD-306) ([#319](https://github.com/danstis/team-dash/issues/319)) ([1c0e448](https://github.com/danstis/team-dash/commit/1c0e4480e2cce4ce22edbf68d3cf8ac40c758db5))


### Bug fixes

* **ci:** disable checkout credential persistence (BSOD-567) ([#315](https://github.com/danstis/team-dash/issues/315)) ([b131d4e](https://github.com/danstis/team-dash/commit/b131d4ea670f828aa211919ec6e29d5612301354))
* **ci:** re-derive release-please job outputs so docker images publish (BSOD-463) ([#193](https://github.com/danstis/team-dash/issues/193)) ([6518dc6](https://github.com/danstis/team-dash/commit/6518dc6f291a457d0107c689c3b60beeddf7c4d2))
* **ci:** resolve the docker-release workflow_run release by commit (BSOD-775) ([#312](https://github.com/danstis/team-dash/issues/312)) ([74588ee](https://github.com/danstis/team-dash/commit/74588eea0d5948d8ba73b223abcf8808f1f0e79f))
* **ci:** revive the docker-release workflow_run path (BSOD-466) ([#305](https://github.com/danstis/team-dash/issues/305)) ([63e3437](https://github.com/danstis/team-dash/commit/63e3437eefd689fea0d40faf764e07366df1a44d))
* **ci:** stop docker-release failing the job on the no-release path (BSOD-776) ([#313](https://github.com/danstis/team-dash/issues/313)) ([067612e](https://github.com/danstis/team-dash/commit/067612ef8c8d76d1c5fb80f0a6f641947c39d04f))
* **ci:** validate sonar version and stop interpolating ref names (BSOD-631) ([#314](https://github.com/danstis/team-dash/issues/314)) ([277ca3a](https://github.com/danstis/team-dash/commit/277ca3af2cc694bab943d8393bff7127d941ffe8))
* **deps:** pin handlebars to 4.7.10 to clear critical injection advisories (BSOD-736) ([#284](https://github.com/danstis/team-dash/issues/284)) ([5512f6d](https://github.com/danstis/team-dash/commit/5512f6de89a5132b322c3036af90c4cf87fa35fa))
* **deps:** update dependency zod to 4.6 ([#212](https://github.com/danstis/team-dash/issues/212)) ([05bf011](https://github.com/danstis/team-dash/commit/05bf0112db55c5dd407bc4d7398ce7df3a6fd1aa))
* **deps:** update react packages to 19.3 ([#215](https://github.com/danstis/team-dash/issues/215)) ([7e2ade1](https://github.com/danstis/team-dash/commit/7e2ade129d32db835576a28bb0e5aa94f594fa4b))
* **docker:** extend .dockerignore deny-list to dev/, .git and .env* (BSOD-470) ([#308](https://github.com/danstis/team-dash/issues/308)) ([1f73b74](https://github.com/danstis/team-dash/commit/1f73b74f2e75ba201b766726d40899647a6562a8))
* **docker:** pin base images and syntax frontend to digests (BSOD-494) ([#307](https://github.com/danstis/team-dash/issues/307)) ([ed87455](https://github.com/danstis/team-dash/commit/ed8745566cc7aad7ff8dd4195f951de9b146b66f))
* **lint:** enforce read-only fetch gate outside src/data/asana (BSOD-468) ([#303](https://github.com/danstis/team-dash/issues/303)) ([cb0ea89](https://github.com/danstis/team-dash/commit/cb0ea89cb8a705f31ec5dc1b4a0e878124367db6))
* **refresh:** scrub the token from the partial-failure error detail (BSOD-748) ([#301](https://github.com/danstis/team-dash/issues/301)) ([e7ce4a3](https://github.com/danstis/team-dash/commit/e7ce4a350db4d44c64014d480f7b7c636e144938))
* **renovate:** add release-age cooldown before automerge (BSOD-467) ([#306](https://github.com/danstis/team-dash/issues/306)) ([34e9d97](https://github.com/danstis/team-dash/commit/34e9d97f8bf7cb8f8c57620ec4a1ef58d0c95729))
* **scripts:** correct stale parseArgs source-of-truth path comments (BSOD-672) ([#255](https://github.com/danstis/team-dash/issues/255)) ([030364b](https://github.com/danstis/team-dash/commit/030364b5ccee29e81f2aac8b845e86f149b47a10))
* **scripts:** point visual-qa PNG generator at installed chromium-1234 (BSOD-698) ([#268](https://github.com/danstis/team-dash/issues/268)) ([770ce82](https://github.com/danstis/team-dash/commit/770ce82aa6c94e4f619f1f7c21b4b343357a0b1b))
* **security:** disable nginx version disclosure via server_tokens off (BSOD-521) ([#317](https://github.com/danstis/team-dash/issues/317)) ([3706361](https://github.com/danstis/team-dash/commit/3706361bfae6e60327655f4a94843504343fd2c1))
* **security:** disable nginx version disclosure with server_tokens off (BSOD-521) ([3706361](https://github.com/danstis/team-dash/commit/3706361bfae6e60327655f4a94843504343fd2c1))
* **sonar:** stop excluding scripts/** from static analysis (BSOD-749) ([#302](https://github.com/danstis/team-dash/issues/302)) ([f617a06](https://github.com/danstis/team-dash/commit/f617a061b06deb5e0017937c7ae29649f19e5d20))
* **specs:** sync research.md Vite 8.2 → 8.3 (BSOD-700) ([#274](https://github.com/danstis/team-dash/issues/274)) ([d0a708a](https://github.com/danstis/team-dash/commit/d0a708a5b036b5df16500d2907f36423f79063eb))

## [0.7.0](https://github.com/danstis/team-dash/compare/v0.6.0...v0.7.0) (2026-08-30)


### Features

* **refresh:** ship FreshnessBanner + offline-disabled Refresh (BSOD-304, T050) ([#148](https://github.com/danstis/team-dash/issues/148)) ([ac8b4b2](https://github.com/danstis/team-dash/commit/ac8b4b23af4da54edabf70ac4378e3b668a18b76))


### Bug fixes

* **asana:** encode gid path segments and tighten gidSchema (BSOD-449) ([#189](https://github.com/danstis/team-dash/issues/189)) ([28b2823](https://github.com/danstis/team-dash/commit/28b28236628d4d3f444619550e49fb68264434a5))
* **build:** keep MSW dev worker out of the production bundle (BSOD-450) ([#188](https://github.com/danstis/team-dash/issues/188)) ([f6a82cb](https://github.com/danstis/team-dash/commit/f6a82cb578bf71baf08b0ffe7f0bae5a6bddf442))
* **deps:** update dependency zod to 4.5 ([#183](https://github.com/danstis/team-dash/issues/183)) ([32dccc4](https://github.com/danstis/team-dash/commit/32dccc41ab1a2df2a1aac87a1dd1fd7a434703f3))
* **docker:** copy public/ into the image and gate on shipped contents (BSOD-451) ([#190](https://github.com/danstis/team-dash/issues/190)) ([1076df0](https://github.com/danstis/team-dash/commit/1076df086a649e87759ef95aeb4467232ba25767))
* **docker:** sync Dockerfile comments to current Vite 8.2 (BSOD-458) ([#184](https://github.com/danstis/team-dash/issues/184)) ([d0bb4b7](https://github.com/danstis/team-dash/commit/d0bb4b70eac8263fe0d1ab158059762f6297e9c2))
* **refresh-staging:** use break in flushStoreRows switch (BSOD-455) ([#179](https://github.com/danstis/team-dash/issues/179)) ([ecc602b](https://github.com/danstis/team-dash/commit/ecc602bb4a71e45cf0231973fdf801b79bf503ef))
* **refresh-staging:** use break instead of return in flushStoreRows switch (BSOD-455) ([ecc602b](https://github.com/danstis/team-dash/commit/ecc602bb4a71e45cf0231973fdf801b79bf503ef))
* **refresh:** remove unused token/selectedWorkspace locals (BSOD-453) ([#178](https://github.com/danstis/team-dash/issues/178)) ([52fd516](https://github.com/danstis/team-dash/commit/52fd51638337585b94219672dc15a445e0b758a3))
* **router:** refresh outdated PlaceholderRoute copy (BSOD-363) ([#152](https://github.com/danstis/team-dash/issues/152)) ([b2ef3df](https://github.com/danstis/team-dash/commit/b2ef3df6573efc4d97b13eb90dc6fd454c53f53f))
* **specs:** sync research.md Vite 8.1 → 8.2 (BSOD-459) ([#187](https://github.com/danstis/team-dash/issues/187)) ([c37d3a8](https://github.com/danstis/team-dash/commit/c37d3a80c7aac6179429958628c7e83a0abf264c))

## [0.6.0](https://github.com/danstis/team-dash/compare/v0.5.0...v0.6.0) (2026-08-02)


### Features

* add Team Dash logo icons (BSOD-358) ([#145](https://github.com/danstis/team-dash/issues/145)) ([b06c85f](https://github.com/danstis/team-dash/commit/b06c85f34ba6ddbf085969ed206abf5d6c4a7bd5))
* add Team Dash logo icons for BSOD-358 ([b06c85f](https://github.com/danstis/team-dash/commit/b06c85f34ba6ddbf085969ed206abf5d6c4a7bd5))
* **BSOD-356:** add Asana-adjacent light/dark theme for team-dash ([7c095f2](https://github.com/danstis/team-dash/commit/7c095f2986954cb70408ad778a6026fb2448b9f5))


### Bug fixes

* **docker-release:** trigger on release-please workflow_run (BSOD-357) ([#142](https://github.com/danstis/team-dash/issues/142)) ([f82540e](https://github.com/danstis/team-dash/commit/f82540ebdaf385b4ec2645c176296a8193182947))

## [0.5.0](https://github.com/danstis/team-dash/compare/v0.4.0...v0.5.0) (2026-08-02)


### Features

* **app:** wire route guard blocking reporting routes until token+workspace ready (BSOD-174) ([#111](https://github.com/danstis/team-dash/issues/111)) ([a0c9684](https://github.com/danstis/team-dash/commit/a0c9684375c2a548ace9591806b0ee73be4faab5))
* **asana:** add pagination + events-since client contract and implementation (BSOD-302) ([#126](https://github.com/danstis/team-dash/issues/126)) ([e6f4ef7](https://github.com/danstis/team-dash/commit/e6f4ef7b1fce4494cdf046adb996999d5226149c))
* **refresh:** ship RefreshControls + success/partial-failure OutcomeBanner (BSOD-303, T049) ([#134](https://github.com/danstis/team-dash/issues/134)) ([0ac557c](https://github.com/danstis/team-dash/commit/0ac557c0b01e10cf3833652fc25f9729eecc25eb))
* **shared:** add MaskedToken shared component (BSOD-172) ([#108](https://github.com/danstis/team-dash/issues/108)) ([c7a0a6d](https://github.com/danstis/team-dash/commit/c7a0a6da33afebdea7c3968ff08729e06c707aa6))
* **storage:** add CacheRepository contract and implementation (BSOD-308) ([#118](https://github.com/danstis/team-dash/issues/118)) ([f462b50](https://github.com/danstis/team-dash/commit/f462b503cb0d2b7766f2e4f9d7f02cb20f3f4ea8))
* **storage:** add RefreshStagingRepository contract and implementation (BSOD-301) ([#125](https://github.com/danstis/team-dash/issues/125)) ([44066ae](https://github.com/danstis/team-dash/commit/44066ae0214c1afb17e9c8e65be260533cceb047))


### Bug fixes

* **asana:** accept live /workspaces response shape (BSOD-355) ([#135](https://github.com/danstis/team-dash/issues/135)) ([84fa2c6](https://github.com/danstis/team-dash/commit/84fa2c6c8fd34ea19bf273a7eafd6fb4f6cedea2))
* **credentials:** name the rate-limit ms-per-second constant (BSOD-353) ([#132](https://github.com/danstis/team-dash/issues/132)) ([11cad76](https://github.com/danstis/team-dash/commit/11cad766e760167362906711124c8db4cbdc7647))
* **datetime:** name MS_PER_DAY unit-conversion constant (BSOD-326) ([#121](https://github.com/danstis/team-dash/issues/121)) ([3ecb463](https://github.com/danstis/team-dash/commit/3ecb463750bd1d8038dd68f9a9d6896a33be6df7))
* handle Asana token response envelope (BSOD-354) ([#133](https://github.com/danstis/team-dash/issues/133)) ([0aee62d](https://github.com/danstis/team-dash/commit/0aee62d91a6f7d9ce0a2e875dbe4832b24fd31a9))
* **router:** compose first-run UI components (BSOD-347) ([#130](https://github.com/danstis/team-dash/issues/130)) ([809245a](https://github.com/danstis/team-dash/commit/809245a91c63c079f67979a523c9b8898d4fc895))

## [0.4.0](https://github.com/danstis/team-dash/compare/v0.3.0...v0.4.0) (2026-07-31)


### Features

* **credentials:** add CredentialRepository (BSOD-168) ([#92](https://github.com/danstis/team-dash/issues/92)) ([bf552cd](https://github.com/danstis/team-dash/commit/bf552cd687fc5c422bb01a4bf12b38570f074869))
* **credentials:** add storage mode selector (BSOD-170) ([#97](https://github.com/danstis/team-dash/issues/97)) ([fd532b8](https://github.com/danstis/team-dash/commit/fd532b894a7ee34b935f9ae451634f54b3c56d37))
* **credentials:** add TokenEntryForm and TestTokenButton (BSOD-169) ([#94](https://github.com/danstis/team-dash/issues/94)) ([8de117d](https://github.com/danstis/team-dash/commit/8de117d19b85e7d9b710828cca17e00ce429f64f))
* **credentials:** add WorkspaceSelector (BSOD-171) ([#102](https://github.com/danstis/team-dash/issues/102)) ([a400f27](https://github.com/danstis/team-dash/commit/a400f2748d92d899bdc4d19f83cb7b5f7b9e4c28))


### Bug fixes

* **asana-client:** name MS_PER_SECOND unit-conversion constant (BSOD-291) ([#95](https://github.com/danstis/team-dash/issues/95)) ([eb70e4f](https://github.com/danstis/team-dash/commit/eb70e4f0c77e2dff7353d51e409c5d8e8a17671f))
* **credentials:** name MS_PER_SECOND unit-conversion constant (BSOD-293) ([#105](https://github.com/danstis/team-dash/issues/105)) ([3d9ad9e](https://github.com/danstis/team-dash/commit/3d9ad9e42a4d8724ba8c922c8e814065e81f6a48))

## [0.3.0](https://github.com/danstis/team-dash/compare/v0.2.0...v0.3.0) (2026-07-28)


### Features

* add task list for Asana Team Performance & Workload Dashboard ([e90befb](https://github.com/danstis/team-dash/commit/e90befb23b13217de65b08f55d95b9699e9dcd83))
* **app:** add Vite entry document and React shell bootstrap (BSOD-138) ([70df99a](https://github.com/danstis/team-dash/commit/70df99a7856e8cfdd72bfc12ede8b0f11f59ea52))
* **app:** add Vite entry document and React shell bootstrap (BSOD-138) ([#30](https://github.com/danstis/team-dash/issues/30)) ([ea7f957](https://github.com/danstis/team-dash/commit/ea7f9574d41efc3f74dfd0731aa0b5da5f5385c3))
* **asana:** add MSW handlers and small Asana fixture dataset (BSOD-157) ([#65](https://github.com/danstis/team-dash/issues/65)) ([9b51b61](https://github.com/danstis/team-dash/commit/9b51b61a77fad8f2732d2bffb00aeb068b85c47a))
* **asana:** define AsanaClientResult&lt;T&gt; outcome union (BSOD-152) ([#58](https://github.com/danstis/team-dash/issues/58)) ([b4f76d9](https://github.com/danstis/team-dash/commit/b4f76d9a1609b6851328bfe970a8bfcb61e5ec89))
* **asana:** define Zod resource schemas (BSOD-151) ([#59](https://github.com/danstis/team-dash/issues/59)) ([2026479](https://github.com/danstis/team-dash/commit/20264792e0087830ed8bd2feaea7cd218a32b599))
* **asana:** implement base Asana HTTP client (BSOD-153) ([#61](https://github.com/danstis/team-dash/issues/61)) ([90dde45](https://github.com/danstis/team-dash/commit/90dde459d569bb9a4a38d0e053fed8cd8fd431d7))
* **asana:** implement testToken and listWorkspaces (BSOD-167) ([#85](https://github.com/danstis/team-dash/issues/85)) ([c947a14](https://github.com/danstis/team-dash/commit/c947a140db456f52e0d84978149a56f726dda7eb))
* **credentials:** add Settings credentials panel + wire FR-005a/FR-007 (BSOD-173) ([#86](https://github.com/danstis/team-dash/issues/86)) ([b80b4fd](https://github.com/danstis/team-dash/commit/b80b4fd60e35a4d2385706e82219c0c17092afd3))
* **crypto:** add token encrypt/decrypt via Web Crypto AES-GCM (BSOD-155) ([#62](https://github.com/danstis/team-dash/issues/62)) ([faadc60](https://github.com/danstis/team-dash/commit/faadc60d510e2e68af2e24ea76e3a54f7c1a8485))
* **docker:** add multi-stage Dockerfile (BSOD-139) ([d17d871](https://github.com/danstis/team-dash/commit/d17d8714d6285034253529707685d049ed5fc1fd))
* **docker:** add multi-stage Dockerfile (BSOD-139) ([#32](https://github.com/danstis/team-dash/issues/32)) ([e5e145f](https://github.com/danstis/team-dash/commit/e5e145f5c86c515f9c81c6ade3f2276ae90754bd))
* **docker:** add nginx config with SPA fallback and PWA cache policy (BSOD-140) ([e721400](https://github.com/danstis/team-dash/commit/e721400d5df8ffa4ef5553ad67d9f73786fb0d61))
* **docker:** add nginx config with SPA fallback and PWA cache policy (BSOD-140) ([#35](https://github.com/danstis/team-dash/issues/35)) ([c69f359](https://github.com/danstis/team-dash/commit/c69f359e78b684d54c94a341df13668930f745e9))
* **docker:** publish image on GitHub Release (BSOD-258) ([#37](https://github.com/danstis/team-dash/issues/37)) ([667a715](https://github.com/danstis/team-dash/commit/667a715b8d3fda57e5a15ddb6e8aaad85665b161))
* **domain:** implement datetime helpers (BSOD-146) ([#54](https://github.com/danstis/team-dash/issues/54)) ([efa97f5](https://github.com/danstis/team-dash/commit/efa97f5b6aa1bdf67f0929b2ee3b4e5a6f8b433c))
* **domain:** implement dedupeByGid helper (BSOD-145) ([#52](https://github.com/danstis/team-dash/issues/52)) ([9b277a9](https://github.com/danstis/team-dash/commit/9b277a9e50e4a63a14cface0b94190611827e665))
* **eslint:** configure ESLint 10 flat config with boundaries rule (BSOD-134) ([#14](https://github.com/danstis/team-dash/issues/14)) ([30198d3](https://github.com/danstis/team-dash/commit/30198d352ef6b6ea27a71cc317146994c206e8d5))
* **format:** add shared formatting helpers (BSOD-161) ([#76](https://github.com/danstis/team-dash/issues/76)) ([736d945](https://github.com/danstis/team-dash/commit/736d945a96f64618e1cd1f570b561609a04d906c))
* **mocks:** wire the MSW server for dev and tests (BSOD-158) ([#66](https://github.com/danstis/team-dash/issues/66)) ([ed0683b](https://github.com/danstis/team-dash/commit/ed0683be723c321125997d88d81ed1332378f5e1))
* **prettier:** configure Prettier 3 with .editorconfig alignment (BSOD-135) ([#18](https://github.com/danstis/team-dash/issues/18)) ([d812272](https://github.com/danstis/team-dash/commit/d812272cdc652d34a7bd804897827fcd799bb3bd))
* **pwa:** configure Vite PWA manifest (BSOD-133) ([#10](https://github.com/danstis/team-dash/issues/10)) ([5ecc08d](https://github.com/danstis/team-dash/commit/5ecc08dc64e9b537eb5dda69e515bad70c9cd0ff))
* **release:** adopt release-please for semver versioning (BSOD-257) ([#15](https://github.com/danstis/team-dash/issues/15)) ([d86c981](https://github.com/danstis/team-dash/commit/d86c9810eb2f80a9e6a81f331ba4005752cf9811))
* **shared:** implement ViewState-driven UI primitives (BSOD-160) ([#75](https://github.com/danstis/team-dash/issues/75)) ([6cef0a9](https://github.com/danstis/team-dash/commit/6cef0a90a91863ffaa976667eab82f2c66fe7541))
* **shell:** implement app shell with credential/workspace providers (BSOD-159) ([#67](https://github.com/danstis/team-dash/issues/67)) ([e7e9bbf](https://github.com/danstis/team-dash/commit/e7e9bbf4f0aab5f75d22c6ac8e846a184c7ea530))
* **storage:** define Dexie schema (BSOD-149) ([#55](https://github.com/danstis/team-dash/issues/55)) ([bcdb0c5](https://github.com/danstis/team-dash/commit/bcdb0c537b511548ddc91f33b1d61d5c534f780c))


### Bug fixes

* **asana-client:** name parseRetryAfter minimum-retry constant (BSOD-273) ([#87](https://github.com/danstis/team-dash/issues/87)) ([7eb4b13](https://github.com/danstis/team-dash/commit/7eb4b1308510b6a7f65f1f2d6fb2849fef50a7eb))
* **datetime:** surface offending preset in exhaustive-check error message (BSOD-272) ([#80](https://github.com/danstis/team-dash/issues/80)) ([012feff](https://github.com/danstis/team-dash/commit/012feffb471649f59d9f14f6ec5307daa0bee079))
* **deps:** clear BSOD-275 npm audit advisories ([#89](https://github.com/danstis/team-dash/issues/89)) ([6fa95a2](https://github.com/danstis/team-dash/commit/6fa95a22487b8786d0ee47d214b67446aed0769a))
* **deps:** update dependency react-router to v8 ([#28](https://github.com/danstis/team-dash/issues/28)) ([9e88bb4](https://github.com/danstis/team-dash/commit/9e88bb4adf9682dc5934210d782b2e5ed1ea5025))
* **deps:** update dependency recharts to 3.10 ([#20](https://github.com/danstis/team-dash/issues/20)) ([98c19d6](https://github.com/danstis/team-dash/commit/98c19d6c0cc67cd7f67eacdb09e0b43b0f20655a))
* **docker:** copy only build-required files into the build stage (BSOD-139) ([f850064](https://github.com/danstis/team-dash/commit/f850064deb9c9a46d0e88f1f0b228d058a3b4230))
* **docker:** harden Dockerfile for Sonar (BSOD-139) ([50383be](https://github.com/danstis/team-dash/commit/50383beb165f6029b009080da2d2aaeae78f743c))
* **lint,format:** repair baseline ESLint + Prettier drift so CI gate goes green (BSOD-259) ([#46](https://github.com/danstis/team-dash/issues/46)) ([f022a1c](https://github.com/danstis/team-dash/commit/f022a1cac33102a3609286181722611581d90a03))
* **nginx:** harden SPA responses with CSP, frame, referrer, and permissions headers (BSOD-263) ([#56](https://github.com/danstis/team-dash/issues/56)) ([248d6e6](https://github.com/danstis/team-dash/commit/248d6e645f0b6ea5d11b22eb228589ede6bceb5b))
* **release:** honour feat commits as minor bumps in release-please (BSOD-267) ([#69](https://github.com/danstis/team-dash/issues/69)) ([6193ff3](https://github.com/danstis/team-dash/commit/6193ff3f583f2ec2d1ed0f473be0632a26248cdb))
* **release:** switch release-please to squash strategy ([970b46b](https://github.com/danstis/team-dash/commit/970b46b17e293c920c196f2a52e9f95350a17120))
* **security:** add CSP fallback for static hosts ([#88](https://github.com/danstis/team-dash/issues/88)) ([3df5ca7](https://github.com/danstis/team-dash/commit/3df5ca743950b95b3594a1a54f574f440d476c39))
* **shared-states:** name formatRetryAfter unit-conversion constants (BSOD-277) ([#91](https://github.com/danstis/team-dash/issues/91)) ([c96e9bc](https://github.com/danstis/team-dash/commit/c96e9bcf69445763711be2303b48e4299bb94385))

## [0.1.1](https://github.com/danstis/team-dash/compare/v0.1.0...v0.1.1) (2026-07-21)


### Features

* add task list for Asana Team Performance & Workload Dashboard ([e90befb](https://github.com/danstis/team-dash/commit/e90befb23b13217de65b08f55d95b9699e9dcd83))
* **app:** add Vite entry document and React shell bootstrap (BSOD-138) ([70df99a](https://github.com/danstis/team-dash/commit/70df99a7856e8cfdd72bfc12ede8b0f11f59ea52))
* **app:** add Vite entry document and React shell bootstrap (BSOD-138) ([#30](https://github.com/danstis/team-dash/issues/30)) ([ea7f957](https://github.com/danstis/team-dash/commit/ea7f9574d41efc3f74dfd0731aa0b5da5f5385c3))
* **docker:** add multi-stage Dockerfile (BSOD-139) ([d17d871](https://github.com/danstis/team-dash/commit/d17d8714d6285034253529707685d049ed5fc1fd))
* **docker:** add multi-stage Dockerfile (BSOD-139) ([#32](https://github.com/danstis/team-dash/issues/32)) ([e5e145f](https://github.com/danstis/team-dash/commit/e5e145f5c86c515f9c81c6ade3f2276ae90754bd))
* **docker:** add nginx config with SPA fallback and PWA cache policy (BSOD-140) ([e721400](https://github.com/danstis/team-dash/commit/e721400d5df8ffa4ef5553ad67d9f73786fb0d61))
* **docker:** add nginx config with SPA fallback and PWA cache policy (BSOD-140) ([#35](https://github.com/danstis/team-dash/issues/35)) ([c69f359](https://github.com/danstis/team-dash/commit/c69f359e78b684d54c94a341df13668930f745e9))
* **eslint:** configure ESLint 10 flat config with boundaries rule (BSOD-134) ([#14](https://github.com/danstis/team-dash/issues/14)) ([30198d3](https://github.com/danstis/team-dash/commit/30198d352ef6b6ea27a71cc317146994c206e8d5))
* **prettier:** configure Prettier 3 with .editorconfig alignment (BSOD-135) ([#18](https://github.com/danstis/team-dash/issues/18)) ([d812272](https://github.com/danstis/team-dash/commit/d812272cdc652d34a7bd804897827fcd799bb3bd))
* **pwa:** configure Vite PWA manifest (BSOD-133) ([#10](https://github.com/danstis/team-dash/issues/10)) ([5ecc08d](https://github.com/danstis/team-dash/commit/5ecc08dc64e9b537eb5dda69e515bad70c9cd0ff))
* **release:** adopt release-please for semver versioning (BSOD-257) ([#15](https://github.com/danstis/team-dash/issues/15)) ([d86c981](https://github.com/danstis/team-dash/commit/d86c9810eb2f80a9e6a81f331ba4005752cf9811))


### Bug fixes

* **deps:** update dependency react-router to v8 ([#28](https://github.com/danstis/team-dash/issues/28)) ([9e88bb4](https://github.com/danstis/team-dash/commit/9e88bb4adf9682dc5934210d782b2e5ed1ea5025))
* **deps:** update dependency recharts to 3.10 ([#20](https://github.com/danstis/team-dash/issues/20)) ([98c19d6](https://github.com/danstis/team-dash/commit/98c19d6c0cc67cd7f67eacdb09e0b43b0f20655a))
* **docker:** copy only build-required files into the build stage (BSOD-139) ([f850064](https://github.com/danstis/team-dash/commit/f850064deb9c9a46d0e88f1f0b228d058a3b4230))
* **docker:** harden Dockerfile for Sonar (BSOD-139) ([50383be](https://github.com/danstis/team-dash/commit/50383beb165f6029b009080da2d2aaeae78f743c))
* **release:** switch release-please to squash strategy ([970b46b](https://github.com/danstis/team-dash/commit/970b46b17e293c920c196f2a52e9f95350a17120))
