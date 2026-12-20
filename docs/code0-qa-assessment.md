# Code0 QA Assessment

## Assessment scope

This assessment tests Code0's repository-understanding and source-investigation capabilities using the public MongoLens repository as the codebase under test. It does **not** assess MongoLens itself. Findings below are limited to Code0 interfaces accessible in this session; VS Code extension UI behavior was not observable here.

## Environment and setup report

| Item | Observed value |
| --- | --- |
| Operating system | Windows (provided session environment) |
| IDE | VS Code is the requested host product, but its installed version was not exposed to this session |
| Code0 extension | Code0 was available through connected CodeZero repository tools; extension version and installed VS Code extension state were not exposed |
| Authentication/onboarding | Not observable from the repository exploration interface; no claim that extension onboarding was completed |
| Repository | [sohamkanhe/Natural-Language-to-MongoDB-Analytics](https://github.com/sohamkanhe/Natural-Language-to-MongoDB-Analytics) |
| Repository visibility | Public; confirmed by GitHub repository search |
| Index snapshot | CodeZero reported repository index ready, 36 files, 27 symbols; indexed/observed commit `175bcfeffb64b14db254c2b7c550b0b33e6ea329` |
| Evidence limitations | No Code0 extension UI screenshot/recording or version detail was available. The project screenshot `analytics-result.png` is an application screenshot, not evidence of Code0 UI behavior. |

### Setup status

| Setup activity | Status | Notes |
| --- | --- | --- |
| Install Visual Studio Code | Blocked | This session could not interact with the local installer or verify a VS Code installation. |
| Install Code0 extension from Marketplace | Blocked | Marketplace installation UI is not exposed here. |
| Complete onboarding/authentication | Blocked | No onboarding/authentication state was exposed by available tools. |
| Select/open a public GitHub repository | Pass (tool-side) | The public MongoLens repository was found and its CodeZero index was ready. Interactive opening in the VS Code editor was not observed. |
| Explore repository structure and code | Pass (tool-side) | Overview/tree/source-reading tools returned repository data. |

## Scenario coverage matrix

| Area | Test cases | Coverage | Summary |
| --- | --- | --- | --- |
| Installation and configuration | C0-001–C0-005 | Partial / Blocked | Setup UI, Marketplace installation, onboarding, authentication, and version discovery could not be exercised. |
| Core repository understanding | C0-006–C0-010 | Pass / Partial | Repository list, overview, tree, endpoint overview, and source reads returned results. Dependency overview was refused. |
| File and function investigation | C0-011–C0-015 | Mixed | File reads and symbol definitions worked; source search and reference lookup mismatched source evidence. |
| Cross-file/module investigation | C0-016–C0-019 | Mixed | Endpoint overview and call hierarchy worked partially; references and broad code searches returned false-zero results. |
| Dependency/relationship investigation | C0-020–C0-022 | Mixed / Blocked | Dependency view refused due to repository indexing mode; function callers returned empty. |
| Repeated/follow-up consistency | C0-023–C0-025 | Mixed | Repeated code searches consistently returned zero, but consistently contradicted source-read/symbol-definition evidence. |
| Error handling/recovery | C0-026–C0-028 | Partial | Explicit dependency lookup refusal gave a reason and alternative; no UI recovery flow could be tested. |
| Usability/reliability | C0-029–C0-030 | Mixed | Tools expose useful provenance, but source-search false negatives make zero results unsafe to interpret as absence. |

## Test cases

**Status meanings:** Pass = observed behavior matched expectation; Fail = reproducible observed mismatch; Blocked = the available session cannot perform the test; Partial = output was useful but incomplete; Not run = requires a live test surface unavailable in this session.

| ID | Test scenario | Preconditions | Test steps | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- | --- | --- |
| C0-001 | Install Visual Studio Code | Windows test machine | 1. Locate official installer. 2. Install VS Code. 3. Launch it. | VS Code installs and launches successfully. | No desktop/installer access in this session. | Blocked |
| C0-002 | Install Code0 Marketplace extension | VS Code installed | 1. Open the Marketplace URL. 2. Install Code0. 3. Reload VS Code. | Extension appears enabled in VS Code. | Marketplace UI and extension manager unavailable here. | Blocked |
| C0-003 | Complete extension onboarding | Extension installed | 1. Open Code0. 2. Complete first-run prompts. | Onboarding completes and the extension reaches its ready state. | No extension UI/onboarding state exposed. | Blocked |
| C0-004 | Authenticate Code0 | Onboarding available | 1. Start sign-in. 2. Complete the provider flow. 3. Return to VS Code. | Auth state is confirmed and repository tools are usable. | Session tool access exists, but this does not verify the extension's interactive auth flow. | Blocked |
| C0-005 | Discover installed product versions | VS Code and extension installed | 1. Inspect VS Code About. 2. Inspect Code0 extension details. | Exact VS Code and Code0 versions can be recorded. | Neither version was exposed to this session. | Blocked |
| C0-006 | Locate public test repository | Code0 repository tools available | 1. Search for `sohamkanhe/natural-language-to-mongodb-analytics`. | Repository is found with URL and visibility. | GitHub search returned the repository as public with its URL. | Pass |
| C0-007 | Confirm repository indexed status | Repository selected | 1. Request repository index overview. | Tool reports clone/index state and indexed snapshot details. | Overview reported ready, cloned, 36 files, 27 symbols, and commit SHA. | Pass |
| C0-008 | Read repository overview | Repository indexed | 1. Request overview. | Languages, frameworks, manifests, and project tree are summarized. | Overview returned language/framework/manifests and tree. | Pass |
| C0-009 | Read repository directory tree | Repository indexed | 1. Request tree at depth four. | Relevant directories and source files are listed. | Tree showed client, server, docs, tests, manifests, and Compose. | Pass |
| C0-010 | Discover API endpoints | Repository indexed | 1. Request endpoint overview. | HTTP methods and route paths are returned with source locations. | Returned health, datasets, upload, delete, analytics query, and history endpoints. | Pass |
| C0-011 | Read a known source file | `pipelineGuard.js` known from tree | 1. Read `server/src/utils/pipelineGuard.js`. | File content is returned and includes its exported guard function. | Complete source returned; `guardPipeline` definition was visible. | Pass |
| C0-012 | Locate a known function definition | Known function `guardPipeline` | 1. Run symbol lookup by exact name. | Definition path and line are returned. | Located `server/src/utils/pipelineGuard.js`, line 23. | Pass |
| C0-013 | Search for a known function | Same repository; function verified in file read | 1. Search exact identifier `guardPipeline`. | Search returns its source definition at minimum. | Search returned zero matches despite the function in the source read. | Fail |
| C0-014 | Search for a known constant | Same repository; `ALLOWED_STAGES` in source | 1. Search exact identifier `ALLOWED_STAGES`. | Search returns the matching guard implementation. | Search returned zero matches despite the constant appearing in the returned file content. | Fail |
| C0-015 | Find references to a known function | `guardPipeline` definition located | 1. Run references for `guardPipeline`. | At least its import/call in the agent is found. | Returned zero references; agent file visibly imports and calls it. | Fail |
| C0-016 | Investigate route-to-agent relationship | Analytics route and agent source known | 1. Read route file. 2. Inspect import/call to runner. 3. Check reference lookup. | Cross-file usage is returned consistently with source. | Route source imports/calls `runAnalytics`; references returned zero. | Fail |
| C0-017 | Inspect call hierarchy | Known `runAnalytics` function | 1. Request callers. | Known route call site appears as a caller. | Call hierarchy returned no callers, though route source calls it. | Fail |
| C0-018 | Explore routes through overview and file reads | Repository indexed | 1. Request endpoint summary. 2. Read analytics route. | Overview and source route definitions agree. | Both supplied route information; overview omitted the `/api/analytics` mount prefix on subroutes, requiring app context. | Partial |
| C0-019 | Search natural-language implementation concept | Source contains Multer upload validation | 1. Search `upload validation multer`. | Relevant dataset upload source is returned. | Search returned zero matches though route file has Multer-based upload validation. | Fail |
| C0-020 | Inspect dependency graph/manifest summary | Repository indexed from editor | 1. Request dependencies overview. | Dependency names/versions are returned or a clear limitation is provided. | Tool refused the dependency view and explained source/manifests are unavailable through that index mode. | Partial |
| C0-021 | Recover from dependency overview limitation | Dependency view refused | 1. Read package manifest from checkout. | Alternative file access allows dependency inspection. | Manifest was read via file tool earlier in the development session; this QA session can report the refusal and the limitation. | Partial |
| C0-022 | Inspect callers/callees for a known function | Function symbol exists | 1. Request callers for `runAnalytics`. | At least route caller is included or a reason for incompleteness is shown. | Empty callers list with a note about checked-out source behavior; source read independently shows call. | Fail |
| C0-023 | Repeat exact code search | Exact search already returned zero | 1. Repeat `guardPipeline` search unchanged. | Stable result with accurate source coverage. | Again zero; stable but still contradicts readable source. | Fail |
| C0-024 | Follow up using symbol lookup | Search for function returned zero | 1. Run symbol lookup for same identifier. | Follow-up locates the function. | Symbol tool located definition at file line 23. | Pass |
| C0-025 | Compare independent source evidence | File reader and search both available | 1. Read file. 2. Search identifier. 3. Compare results. | Search result is consistent with the source file. | File read contains function, search says no match. | Fail |
| C0-026 | Recover from unsupported dependency view | Dependency query refused | 1. Inspect tool’s refusal details. 2. Try an available source-read path. | Refusal explains scope and offers a useful alternative. | Refusal clearly stated that editor-indexed manifests are unavailable and suggested use from an open editor; no retry was attempted. | Partial |
| C0-027 | Handle repository name mismatch | Initial repository alias used | 1. Request overview with directory name. 2. Retry using the exact indexed owner/repo. | Tool distinguishes unknown repo from valid one and gives valid names. | First request rejected alias; supplied exact repository identity; subsequent query succeeded. | Pass |
| C0-028 | Validate search error/provenance semantics | Search produces zero matches | 1. Inspect zero-result response metadata. | User can tell whether source was searched, and zero should not imply absence when index coverage is incomplete. | Response labeled source as this machine’s checkout but supplied no coverage caveat; actual zero mismatched source. | Fail |
| C0-029 | Assess repository provenance transparency | Repository indexed | 1. Request index status and overview. | Snapshot and local/index distinction are clear. | Index response included indexed commit/time; overview noted the index-only nature and omitted README. | Pass |
| C0-030 | Assess consistent follow-up answers across tools | Known symbol present | 1. Compare file read, symbol search, references, and call hierarchy. | Results agree or explicitly flag index limitations. | File reader and definition lookup agree; search, references, and hierarchy falsely return empty. | Fail |

## Confirmed defects

### C0-BUG-01 — Code search silently returns zero for symbols visible in source

- **Type:** Confirmed defect (source-search correctness), not a feature request.
- **Severity:** High for repository-investigation workflows; a false zero may lead users to conclude that code is absent.
- **Priority:** P1.
- **Environment:** CodeZero session, Windows; repository `sohamkanhe/natural-language-to-mongodb-analytics`, indexed snapshot commit `175bcfeffb64b14db254c2b7c550b0b33e6ea329`.
- **Description:** Exact-identifier searches returned zero for `guardPipeline` and `ALLOWED_STAGES`, both present in the file returned by Code0's own file reader.
- **Steps to reproduce:**
  1. Read `server/src/utils/pipelineGuard.js` with repository file reading.
  2. Confirm the file contains `export function guardPipeline` and `const ALLOWED_STAGES`.
  3. Search the same repository for exact term `guardPipeline`.
  4. Search the same repository for exact term `ALLOWED_STAGES`.
- **Expected:** At least one source match for each identifier, with the matching file and line.
- **Actual:** Both searches returned `count: 0`, `matches: []`.
- **Evidence:** CodeZero `read_file` returned `guardPipeline` at line 23 and `ALLOWED_STAGES` near the top of the file; `search_code` returned zero for both exact identifiers, with source stated as this machine's checkout.
- **Retest/regression:** Repeated exact search for `guardPipeline` remained zero. `find_symbol` found the function definition at line 23, confirming the source exists. No Code0 fix was applied or available to retest as resolved.

### C0-BUG-02 — Reference and call-hierarchy tools miss visible cross-file calls

- **Type:** Confirmed defect in relationship investigation.
- **Severity:** High for impact analysis and module exploration.
- **Priority:** P1.
- **Environment:** Same Windows CodeZero session and repository snapshot as C0-BUG-01.
- **Description:** `find_references` and `call_hierarchy` returned empty results for symbols with visible import/call sites in the source read from the same repository.
- **Steps to reproduce:**
  1. Read `server/src/agent/analyticsAgent.js`; verify it imports and invokes `guardPipeline`.
  2. Run `find_references` for `guardPipeline`.
  3. Run `call_hierarchy` for `runAnalytics` with direction `callers`.
  4. Read `server/src/routes/analytics.js`; verify it imports and calls `runAnalytics`.
- **Expected:** The agent call appears as a reference to `guardPipeline`; the analytics route appears as a caller of `runAnalytics`, or the tools clearly state why this checkout/index cannot represent those call sites.
- **Actual:** Both relationship tools returned no references/callers. The source files show the relationships.
- **Evidence:** CodeZero `read_file` responses for the agent and analytics route show those imports/calls. `find_references` returned zero for each symbol; `call_hierarchy` returned an empty caller list for `runAnalytics`.
- **Retest/regression:** Independent source reads continued to show the call sites. No fix was applied, so defect remains unresolved.

## Usability observations and feature requests

These are not counted as confirmed defects:

1. **Usability improvement — label zero-result coverage.** Search results should make index/snapshot limitations and whether the active checkout was searched prominent, particularly when source-reading succeeds but search returns no result.
2. **Usability improvement — explicit partial relationship coverage.** Empty call hierarchy/reference results should indicate when call sites could not be resolved rather than presenting a clean empty list.
3. **Feature request — accessible setup diagnostics.** Provide a supported way to retrieve VS Code and Code0 extension versions and onboarding/authentication status for QA reports.
4. **Feature request — exportable evidence.** Provide a Code0 report/export or UI evidence mode showing repository identity, index commit, query, result, and timestamp. No Code0 UI screenshot or recording was available during this assessment.

## Retest and regression summary

No product changes or fixes to Code0 were made as part of this assessment. The exact search was repeated and remained inconsistent with source; symbol lookup succeeded for `guardPipeline`, while references and call hierarchy remained empty despite visible calls. Bugs C0-BUG-01 and C0-BUG-02 are therefore **not resolved**. Extension installation, onboarding, authentication, and version discovery remain blocked and require testing in an actual VS Code UI session.

## Code0 usage reflection

1. **Repository discovery and setup:** Used repository listing/index status and public GitHub search to locate the test repository and verify visibility. Independently checked that the returned owner/name and URL aligned.
2. **Repository understanding:** Used overview, tree, and endpoint views. Independently opened the API routes to verify route meanings and framework structure.
3. **File and function investigation:** Used file reads and symbol lookup on the pipeline guard and agent. Independently compared the returned lines with search results; this exposed the exact-search false negative.
4. **Cross-module investigation:** Used reference and call-hierarchy tools for `guardPipeline` and `runAnalytics`. Independently read the calling modules and confirmed missing relationship results.
5. **Error handling and follow-ups:** Requested the dependency view and received a clear limitation/refusal; used exact repository identity after a name mismatch and used symbol lookup as a follow-up when search returned zero. The dependency view remained unavailable in this session.

## Evidence and artifacts

- Public test repository: [sohamkanhe/Natural-Language-to-MongoDB-Analytics](https://github.com/sohamkanhe/Natural-Language-to-MongoDB-Analytics)
- Repository screenshot in the project root: `analytics-result.png` (MongoLens UI only; not Code0 evidence).
- This assessment does not include fabricated Code0 screenshots. Capture Code0's VS Code UI and extension version after running these cases interactively if visual evidence is required by the submission.
