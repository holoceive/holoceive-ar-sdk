<!-- Generated from docs/agents.md and docs/errors.md by the repository sync. Edit the website to update the guide. -->
# Build with an AI agent

Choose a prompt for your project and decide which tasks to give your coding agent.

Choose a tracking target on the home page and copy the matching prompt. Your agent inspects the project files to find the right platform guide. You approve sign-in, accept the terms and make any payments yourself.

The npm package names are `holoceive` for the command-line tool and `holoceive-mcp` for the MCP server.

<a id="site"></a>

## Reference files for agents

| Address | What it is |
|---|---|
| `https://sdk.holoceive.com/llms.txt` | The overview for agents: the products, the prices, the tools, and every page with its Markdown address |
| `https://sdk.holoceive.com/llms-full.txt` | Every public page and every docs page in one plain-text file |
| `https://sdk.holoceive.com/docs.txt` | The docs index: every docs page with its Markdown address |
| Any page with `.md` added | The page as Markdown, for example `https://sdk.holoceive.com/en/docs/getting-started/web.md`, `https://sdk.holoceive.com/index.md` (the home page) or `https://sdk.holoceive.com/developers/api.md` (the customer API and the device login) |
| `https://sdk.holoceive.com/api/v1/openapi.json` | The OpenAPI 3.1 description of the customer API |

<a id="prompt"></a>

## The prompt

Open the project in your coding agent and paste one of these prompts. You can also select a target in [Quick start](https://sdk.holoceive.com/#quickstart).

<a id="track-object"></a>

### Object tracking

```text
Add Holoceive AR SDK to this project.
Read https://sdk.holoceive.com/llms.txt and https://sdk.holoceive.com/en/docs/object-targets.md. Detect the platform and read https://sdk.holoceive.com/en/docs/getting-started/<web|android|ios|unity>.md for it.
If packages are unavailable, list prerequisites and stop before installation.
For a new web app, start with the matching example in llms.txt.
Use Cloud Object Targets. Ask for the object ID or a textured model and real dimensions. Anchor a label to the tracked object.
Ask before uploading files. Hide the label when tracking stops.
Use the documented placement helper or https://sdk.holoceive.com/en/docs/coordinates.md. Do not write your own matrix or axis conversions.
Use the intrinsics of the image you actually hand to the SDK.
Configure keys and IDs separately. Do not ship the development key or any test key. Never put an API token in the project.
Build and report what you verified.
Docs wrong or silent? Draft a report (https://sdk.holoceive.com/en/docs/reports.md); send it only if I agree.
```

<a id="track-image"></a>

### Image tracking

```text
Add Holoceive AR SDK to this project.
Read https://sdk.holoceive.com/llms.txt and https://sdk.holoceive.com/en/docs/image-targets.md. Detect the platform and read https://sdk.holoceive.com/en/docs/getting-started/<web|android|ios|unity>.md for it.
If packages are unavailable, list prerequisites and stop before installation.
For a new web app, start with the matching example in llms.txt.
Use On-device Image Targets. Ask for the image and its printed width or its target ID. Anchor a label to the tracked image.
Ask before uploading files. Hide the label when tracking stops.
Use the documented placement helper or https://sdk.holoceive.com/en/docs/coordinates.md. Do not write your own matrix or axis conversions.
Use the intrinsics of the image you actually hand to the SDK.
Configure keys and IDs separately. Do not ship the development key or any test key. Never put an API token in the project.
Build and report what you verified.
Docs wrong or silent? Draft a report (https://sdk.holoceive.com/en/docs/reports.md); send it only if I agree.
```

The rules in it prevent the most common integration mistakes: content placed with hand-written matrix code instead of `HoloceiveTargetTransform` (Unity) or the [pose convention](docs/coordinates.md#pose), intrinsics that belonged to a different image size than the frame passed in (see [Frames you pass in](docs/coordinates.md#frames)), and the development key left in an app.

<a id="cli"></a>

## Command-line tool

The npm package `holoceive` needs Node.js 18.17 or newer. Install it with `npm install -g holoceive`. Every command takes `--json` and then prints one JSON answer.

**Sign in.** `holoceive login` prints a link and a code for the person and waits until they approve. An agent that cannot wait runs `holoceive login --no-wait`: it prints the link, the code and a device code and exits with code 3; once the person has approved, `holoceive login --device-code <device code>` finishes the login. The token is stored in `credentials.json` in the tool's configuration folder (`~/.config/holoceive` on Linux, `~/Library/Application Support/holoceive` on macOS, `%APPDATA%\holoceive` on Windows; `HOLOCEIVE_CONFIG_DIR` overrides it), readable by your user only. `HOLOCEIVE_TOKEN` in the environment is used instead when it is set. `HOLOCEIVE_API` sets the site the tool talks to. Set `HOLOCEIVE_AGENT` to the agent's name: the person sees it when approving the login.

| Exit code | Meaning |
|---|---|
| 0 | Done |
| 1 | Error |
| 2 | Wrong usage |
| 3 | A person must act: open the printed link |
| 4 | Not signed in |

| Command | What it does |
|---|---|
| `holoceive create <dir> --platform web\|android\|ios\|unity` | Writes a small working project from the public example of that platform, with a sample picture tracked as an image target (20 cm wide) and the development key (when signed in), and prints the next commands. |
| `holoceive init [dir]` | Registers the project's app ID and writes the SDK key (and `--target`, `--object`, `--collection` ids) where the samples read them, and prints code to start from. `--platform`, `--app-id` when the project does not show it, `--static page.html` for a site without a bundler, `--dev` to write the development key instead of the production key. For Unity release builds, use `--unity-target android` or `--unity-target ios`. Use a separate key per platform even when the IDs match. One Pro project covers both. For iOS it also adds the `HoloceiveKey`, `HoloceiveImageTargetId`, `HoloceiveObjectId` and `HoloceiveCollectionId` entries to the app's `Info.plist`. |
| `holoceive doctor [dir]` | For Unity pass `--unity-target android` or `--unity-target ios` to check the build key. The app IDs and web hosts found in a project and whether they are registered, and integration mistakes in its files: `requireThreads` without the cross-origin isolation headers, a guessed (field of view, 0.9 × width) or unscaled focal length, the ARCore display pose or texture intrinsics, the development key or another app's key in an app config, a build type whose app ID suffix is not registered, image or object tracking of another SDK still in the project (Vuforia, EasyAR, AR Foundation's tracked image or object managers, ARCore Augmented Images, ARKit reference images or objects, MindAR, 8th Wall). Exit code 1 when it finds one; it also lists what it cannot check. It names the app ID or web host of each SDK key in the project (also the key in a page's `<meta name="holoceive-key">`), and notes, for information, a site that serves the SDK itself but loads the engine from our engine host. `--url https://…` also checks a served page (HTTPS, cross-origin isolation); `--register` registers the IDs and writes the key as `init` does. |
| `holoceive import <path>` | Image targets from a project made with another AR SDK; see [below](#import). |
| `holoceive login` | Device login; see above. |
| `holoceive logout` | Revokes this tool's token and forgets it. |
| `holoceive whoami` | The signed-in account. |
| `holoceive config` | The site the tool talks to and where the token is stored. |
| `holoceive keys dev` | The development key (for development: works anywhere, shows a development watermark). |
| `holoceive apps add <android\|ios\|web> <id>` | Registers an app ID or web host (`--test-host` up to 3 times) and prints its key. |
| `holoceive apps list` | The apps and web hosts with their keys. |
| `holoceive targets check <file>` | How suitable a picture is as an image target; nothing is stored. |
| `holoceive targets add <file> --width-cm W` | Registers an image target with its printed width (`--name`, `--orientation upright\|any`, `--collection`) and prints its id. |
| `holoceive targets list` | The registered image targets. |
| `holoceive targets show <id>` | One image target. |
| `holoceive targets update <id>` | A new picture, width, name or orientation; apps pick it up at their next check. |
| `holoceive targets rm <id>` | Deletes an image target. |
| `holoceive targets seal [<folder>]` | Seals pictures (`--picture ID=FILE:WIDTH_M`) or a folder of targets for a commercial licence into `targets.hcsks`, which the app opens offline from its first launch (`--licence`, `--key`, `--platform android\|ios\|unity\|web`, `--app-id` or `--origin`, `--sdk` or `--engine-build`). See [Keys and the licence](docs/licensing.md#offline). |
| `holoceive engine download` | Downloads the engine files archive of the installed `@holoceive/sdk` from `https://engine.holoceive.com/archives`, unpacks it into the site and prints the `engineBase` (`--from FILE` for a file you have). See [hosting the engine](docs/performance.md#self-host). |
| `holoceive collections list` | The collections. |
| `holoceive collections add <name>` | Creates a collection (`--targets`, `--objects`). |
| `holoceive collections show <id>` | What an app receives for the collection. |
| `holoceive collections set <id>` | Replaces, adds or removes members (`--targets`, `--objects`, `--add`, `--remove`). |
| `holoceive collections rm <id>` | Deletes a collection; its targets stay. |
| `holoceive cloud collections list` | Cloud Image Targets: the cloud collections (also `add <name>`, `show <id>`, `rm <id>`). |
| `holoceive cloud upload <collection> <folder|zip|files>` | Uploads pictures in batches (`--csv`, `--width-cm`) and prints the per-picture report. |
| `holoceive cloud pictures <collection>` | The pictures of a cloud collection (`--status`); `holoceive cloud job <id>` shows an upload report. |
| `holoceive cloud set <picture id>` | Changes a picture (`--name`, `--width-cm`, `--metadata`); `holoceive cloud rm <collection> <ids>` deletes pictures. |
| `holoceive cloud stats <collection>` | Recognitions per day and the top pictures (`--from`, `--to`, `--top`). |
| `holoceive objects add <files...>` | Uploads a textured 3D model with its real size (`--unit` or `--longest-side-cm`) and an optional `--name` (default: the file name). Prints what it understood: format, texture, size and the model frame (bounding box in file units and where the origin sits). |
| `holoceive objects status <id>` | Registration state, real size and the model frame (`--wait` waits until ready or failed). |
| `holoceive objects resize <id>` | Corrects the real size. |
| `holoceive objects check <id> <photo...>` | Tests a ready object with up to 5 photos and saves an overlay next to each photo it was found in. |
| `holoceive objects list` | The objects. |
| `holoceive objects rm <id>` | Deletes an object. |
| `holoceive usage` | Finds, free re-finds in an object's session, searches without a find, free re-checks and debited finds per day and key (`--from`, `--to`), with the finds counted for searches without a find and how many of the next 10 are already counted. |
| `holoceive balance` | Prepaid finds and today's development finds. |
| `holoceive buy <product>` | Prints the checkout link for a person and waits for the payment. |
| `holoceive licence list` | The licences, with the date up to which each includes SDK versions. |
| `holoceive licence download <id>` | Saves a licence file. |
| `holoceive licence bind <id>` | Binds a licence to an app ID (with its signing pins) and a web host. |
| `holoceive requests new --title T --text X` | Sends a feature request, bug report or question. |
| `holoceive requests list` | Your requests. |
| `holoceive country <name>` | The two-letter code of a country. |
| `holoceive report` | A structured report of a problem with the SDK, its docs or this tool, with diagnostics; `--dry-run` shows exactly what would be sent, `--user-agreed` sends it. `--integration`: the summary at the end of an integration. See [Reporting problems](docs/reports.md). |
| `holoceive explain <code>` | What an error code means, its likely causes and what to do, with its docs link: SDK, customer API, key service and exit codes (`--lang ko`). Failing commands print a hint line with it. |
| `holoceive help` | All commands and options. |

<a id="import"></a>

### Coming from another image-target SDK

`holoceive import <path> --dry-run` reads a project or asset folder made with another AR SDK and lists each image target with its picture, printed width and old name, and what cannot be recovered. It reads Unity AR Foundation reference image libraries, Xcode AR Resource Groups, ARCore image lists, Vuforia device databases, EasyAR JSON target lists (`{image, name, scale}`, the scale being the printed width in metres; also given with `--sizes`), MindAR files with their pictures and 8th Wall image-target files, or a folder of pictures with a sizes file (`--sizes FILE`: CSV or JSON with name, file and width with its unit). A width the files do not hold is given as `--width-cm NAME=CM`; it is never guessed. `--orientation NAME=any` (or `any` for all) registers a target that is also found turned in its own plane, for cards held in the hand.

For MindAR and 8th Wall it prints, per target, what one old content unit is in metres, whether 8th Wall turned the crop, how far the crop centre is from the picture centre, and the `applyPose` call that keeps the old content numbers (MindAR: `{ units: 'width' }`; 8th Wall: `{ units: <crop height in metres> }` with a child group for the crop offset and turn). For a Vuforia multi target it prints each part's offset in the Vuforia frame and in the SDK's target axes. For objects in an EasyAR list it prints the `holoceive objects add` command with the unit of the list's scale.

Without `--dry-run` it registers the targets that have a picture and a width, puts them in one collection (named after the folder, or `--collection NAME` or an existing collection id; at most 50 targets), writes `holoceive-import.json` into the imported folder (old name and index → new target id) and writes the development key and the collection id into the app's config as `init` does (`--platform` when it cannot tell, `--app-id` when the project does not show its app ID; `--production` writes the key of the registered app ID or web host instead). Run again, it keeps the targets it already registered. Objects are not imported: the answer says what the SDK needs instead.

<a id="reports"></a>

## Reporting problems

When to report a problem: the docs were silent or wrong and you had to guess; an API was missing and you wrote a workaround; a command, example or SDK call did not behave as documented; and once at the end of an integration or migration. Draft the report, show it to the person, and send it only after they agree; never include the project's source code, pictures, keys or personal data unless the person explicitly agrees to that item. A report is never required to use the SDK.

When the work is done, offer the person the end-of-integration report (`holoceive report --integration`, MCP `report_integration`). The shape, the diagnostics and the limits: [Reporting problems and requests](docs/reports.md).

<a id="mcp"></a>

## MCP server

The npm package `holoceive-mcp` is an MCP server over stdio for agents that support MCP. Add it to the agent's MCP client configuration:

```json
{"mcpServers": {"holoceive": {"command": "npx", "args": ["holoceive-mcp"], "env": {"HOLOCEIVE_API": "https://sdk.holoceive.com"}}}}
```

It uses `HOLOCEIVE_TOKEN` or the token the command-line tool stored; `login_start` and `login_poll` store it in the same place. `init_project`, `import_targets` and `doctor` run the command-line tool `holoceive`, which the server installs as its dependency (`HOLOCEIVE_CLI` points it at another copy). When a step needs a person, a tool answers `needsPerson` with the link in `personAction`.

Arguments marked `?` are optional; the names are exactly as listed.

| Tool | Arguments | What it does |
|---|---|---|
| `search_docs` | `query`, `limit?` | Searches the documentation; no sign-in needed. |
| `get_started` | — | The steps from nothing to a working key, and where the account stands. |
| `login_start` | `agent?` | Starts the device login; a person opens the returned link and approves. |
| `login_poll` | `device_code` | Finishes the device login and stores the token. |
| `create_dev_key` | — | The development key (for development: works anywhere, shows a development watermark). |
| `register_app` | `kind`, `identifier`, `test_hosts?` | Registers an Android app ID, iOS bundle ID or web host and returns its key. |
| `list_apps` | — | The registered apps and web hosts with their keys. |
| `whoami` | — | The signed-in account and its balance. |
| `logout` | — | Revokes the stored token and forgets it. |
| `create_project` | `dir`, `platform`, `purpose?`, `purpose_text?` | Runs `holoceive create`: a small working project with a sample picture and the development key. |
| `init_project` | `dir`, `platform?`, `unity_target?`, `app_id?`, `static_html?`, `object_id?`, `target_id?`, `collection_id?`, `dev?`, `purpose?`, `purpose_text?` | Runs `holoceive init` in a project: registers its app ID and writes the key and ids into its config. |
| `import_targets` | `path`, `dry_run?`, `platform?`, `collection?`, `widths_cm?`, `sizes_files?`, `static_html?`, `app_id?`, `orientations?`, `production?` | Runs `holoceive import` on a project from another AR SDK; a dry run unless `dry_run` is false. |
| `doctor` | `dir`, `unity_target?`, `url?`, `register?` | Runs `holoceive doctor` on a project: its app IDs, whether they are registered, and integration mistakes in its files (with `url`, also a served page). |
| `check_image_target` | `file`, `width?`, `unit?` | How suitable a picture is as an image target; nothing is stored. |
| `add_image_target` | `file`, `width`, `unit`, `name?`, `orientation?`, `collection?` | Registers a picture with its printed width and returns the target id. |
| `list_image_targets` | — | The registered image targets and the account limits. |
| `update_image_target` | `target_id`, `file?`, `width?`, `unit?`, `name?`, `orientation?` | Changes a target's picture, width, name or orientation. |
| `delete_image_target` | `target_id` | Deletes an image target (ask the person first). |
| `list_collections` | — | The collections of image targets and objects. |
| `show_collection` | `collection_id` | The manifest an app receives for a collection. |
| `save_collection` | `collection_id?`, `name?`, `target_ids?`, `object_ids?`, `add?`, `remove?` | Creates a collection or changes its name and members. |
| `delete_collection` | `collection_id` | Deletes a collection (ask the person first). |
| `list_cloud_collections` | — | Cloud Image Targets: the cloud collections and their limits. |
| `create_cloud_collection` | `name` | Creates a cloud collection; returns its id for the SDK. |
| `delete_cloud_collection` | `collection_id` | Deletes a cloud collection with its pictures (ask the person first). |
| `upload_cloud_pictures` | `collection_id`, `sources`, `csv?`, `width_cm?` | Uploads pictures (folder, zip or files, optional CSV list) and returns the per-picture report with look-alike warnings. |
| `cloud_job` | `job_id` | The per-picture report of an upload. |
| `list_cloud_pictures` | `collection_id`, `status?`, `after?` | The pictures of a cloud collection. |
| `update_cloud_picture` | `picture_id`, `name?`, `width_cm?`, `metadata?` | Changes a picture's name, printed width or metadata. |
| `delete_cloud_pictures` | `collection_id`, `picture_ids` | Deletes pictures (ask the person first). |
| `cloud_stats` | `collection_id`, `from?`, `to?`, `top?` | Recognitions per day and the most recognised pictures. |
| `register_object` | `files`, `name?`, `unit?`, `longest_side_cm?` | Uploads a textured 3D model with its real size. |
| `object_status` | `object_id` | Registration state, real size and check of an object. |
| `resize_object` | `object_id`, `unit?`, `longest_side_cm?` | Corrects the real size of an object. |
| `check_object_photos` | `object_id`, `photos` | Tests a ready object with 1 to 5 photos of the real object. |
| `list_objects` | — | The registered objects and their registration state. |
| `delete_object` | `object_id` | Deletes an object (ask the person first). |
| `usage` | `from?`, `to?` | Finds, free re-finds in an object's session, searches without a find and debited finds per day and key, with the finds counted for searches without a find (`notFoundConverted`) and the counter toward the next one (`notFoundPending`, 0 to 9). |
| `balance` | — | Prepaid finds and today's development finds. |
| `start_checkout` | `product` | The checkout link for a cloud pack. A person pays and manages Pro in [Projects](https://sdk.holoceive.com/dashboard/projects). |
| `list_licences` | — | The commercial licences, what each is bound to and the date up to which its SDK versions are included. |
| `bind_licence` | `licence_id`, `app_id?`, `web_host?`, `test_hosts?`, `android_cert_sha256?`, `ios_team_id?` | Binds a licence to an app ID and/or web host with its pins (ask the person before moving one). |
| `download_licence` | `licence_id`, `output?` | Saves the signed licence file the app passes to `initialize`. |
| `file_request` | `kind`, `title`, `text` | Sends a feature request, bug report or question. |
| `report_friction` | `category?`, `needed?`, `looked?`, `found?`, `resolved?`, `would_fix?`, `platform?`, `legacy_sdk?`, `severity?`, `title?`, `dir?`, `user_agreed?` | A structured report of one problem; returns the draft until the person agreed. |
| `report_integration` | `verdict`, `verdict_reason?`, `legacy_sdk?`, `platform?`, `steps?`, `dead_ends?`, `minutes?`, `files_created?`, `files_changed?`, `files_deleted?`, `items?`, `dir?`, `user_agreed?` | The summary at the end of an integration or migration; returns the draft until the person agreed. |
| `explain_error` | `code`, `lang?` | What an error code means, its likely causes and what to do; no sign-in needed. |

<a id="prompts"></a>

## Prompts for common jobs

<a id="prompt-new"></a>

### A new project

```text
Create a new <web|Android|iOS|Unity> app that shows a 3D model on a printed picture, using the Holoceive AR SDK.
First read https://sdk.holoceive.com/llms.txt and https://sdk.holoceive.com/en/docs/getting-started/<platform>.md.
Use the holoceive command-line tool or the holoceive MCP server. Sign in with the device login and show me the link to approve.
Register my picture as an image target with its printed width; ask me for the width, do not guess. Then run holoceive init in the project with --target and the new target id.
Place content and pass intrinsics exactly as the docs say. Do not ship the development key. Never put an API token in the project.
Build it and fix every error.
```

<a id="prompt-existing"></a>

### Add it to an existing app

```text
Add the Holoceive AR SDK to this existing app without changing its other features.
First read https://sdk.holoceive.com/llms.txt and the getting-started page for the app's platform: https://sdk.holoceive.com/en/docs/getting-started/<web|android|ios|unity>.md.
Run holoceive doctor in the project to see its app IDs and web hosts. After I approve the login, run holoceive doctor --register to register them and write the key into the config.
Add one AR view that shows content on the image target <target id>. If the app already runs an AR session, pass its camera frames to the SDK as the getting-started page shows instead of opening a second camera.
Place content and pass intrinsics exactly as the docs say. Do not ship the development key. Never put an API token in the project.
Build it and fix every error.
```

<a id="prompt-migrate"></a>

### Move from another image-target SDK

```text
This project tracks image targets with another AR SDK. Move it to the Holoceive AR SDK.
First read https://sdk.holoceive.com/llms.txt and https://sdk.holoceive.com/en/docs/agents.md (the import section).
Run holoceive import on the folder with the old targets with --dry-run and show me the list. Ask me for every printed width it cannot recover; do not guess.
Then run it again without --dry-run. Use holoceive-import.json to map the old target names to the new target ids, start the collection it wrote into the config, and replace the old SDK's calls with the Holoceive AR SDK calls. Remove the old SDK.
Place content and pass intrinsics exactly as the docs say. Do not ship the development key. Never put an API token in the project.
Build it and fix every error.
```

<a id="person"></a>

## What an agent cannot do

These steps need the person who owns the account, in their browser. The command-line tool exits with code 3 and prints the link; MCP tools answer `needsPerson`.

- **Approve the login.** Only the signed-in person approves a device code, on `/device` (`POST /api/v1/device/approve` takes a browser session only).
- **Finish sign-up.** A new account gives its country and accepts the terms and the privacy policy on the approval page. `POST /api/v1/account/onboard` refuses API tokens (`terms_need_person`).
- **Accept changed terms.** After the terms change, uploads answer `terms_update_required` with an `onboarding_url`; `POST /api/v1/account/terms` takes a browser session only.
- **Pay.** `holoceive buy` and `start_checkout` only return the checkout link; the person ticks the purchase consents and pays there.
- **Manage API tokens.** Creating, listing and revoking API tokens (Account → API tokens) takes a browser session only. A tool can revoke its own token with `holoceive logout`.

An agent must never do these steps for the person, and must not accept the terms for them.

<a id="security"></a>

## Keys and tokens

| | SDK key | API token |
|---|---|---|
| What it is | Publishable. It ships inside the app or page and works only from the app IDs and hosts registered for it. | A secret. A device login gives it the read, write and billing scopes. |
| Where it may live | The project's config, where `holoceive init` writes it: `Assets/Resources/HoloceiveConfig.json` (Unity), `.env` as `VITE_HOLOCEIVE_KEY` or a `<meta name="holoceive-key">` tag (web), `local.properties` as `holoceive.key` (Android), `project.yml` or `Holoceive.xcconfig` as `HOLOCEIVE_KEY` (iOS). | Only the tool's `credentials.json` or `HOLOCEIVE_TOKEN` in the agent's environment. Never in the project, its config, a build, a log or a commit. |

- The development key works in any app and on any web address but always shows a development watermark; a released app uses the key of its own registered app ID. Ship nothing with the development key.
- `holoceive init` and `init_project` never write an API token.
- If a token was committed or shared, revoke it in the dashboard (Account → API tokens) and sign in again. See also [Security](docs/security.md#keys).

<a id="errors"></a>

## What to do on each error

See [SDK errors](docs/errors.md#codes) for the full list.

| Code | What it means | What to do |
|---|---|---|
| `PASS_REQUIRED` | There is no valid pass: none yet, it expired, or it was issued for another app ID or web host or another SDK version. The watermark is shown and nothing is tracked. The message names the reason. [More](docs/errors.md#sdk-pass-required). | Let the device reach our service once: the SDK fetches and renews the pass itself and the error clears. Check that the key belongs to this app ID or web host. With a commercial licence, pass its file to `initialize`. |
| `INVALID_KEY` | The key is empty or not a Holoceive key. [More](docs/errors.md#sdk-invalid-key). | Copy the key of this app from the dashboard (Apps and keys), or run `holoceive init`. |
| `KEY_BLOCKED` | The key is blocked. [More](docs/errors.md#sdk-key-blocked). | Rotate the key in the dashboard (Apps and keys) or contact Holoceive support. |
| `BINDING_MISMATCH` | The key is registered for another app ID or web host than the one in `subject`. [More](docs/errors.md#sdk-binding-mismatch). | Register that app ID or host in the dashboard (Apps and keys) and use its key. |
| `UNKNOWN_ENGINE_BUILD` | Our service does not know this SDK build; `subject` and the message name it. The SDK reports its build itself, so there is nothing to set. [More](docs/errors.md#sdk-unknown-engine-build). | Update to a released version of the SDK. On the Web, load the SDK from the npm package and let `initialize` load the engine. Sign an iOS simulator app with “Sign to Run Locally” (`CODE_SIGN_IDENTITY=-`). |
| `TOP_UP_NEEDED` | No object-tracking finds are left on the account. [More](docs/errors.md#sdk-top-up-needed). | When sales are open, buy a pack manually from Billing. Auto-recharge is not available yet. |
| `DAILY_CAP_REACHED` | The key's daily cap of counted finds is reached. [More](docs/errors.md#sdk-daily-cap-reached). | Raise the cap in the dashboard (Apps and keys, settings) or wait for the next day; it resets at 00:00 UTC. |
| `OBJECT_NOT_FOUND` | The object id is not registered on this account. If it was deleted while being tracked, it is reported once and tracking goes on. [More](docs/errors.md#sdk-object-not-found). | Check the id in the dashboard (Objects) and pass that id to `startObjectTracking`. |
| `OBJECT_NOT_READY` | The object is still being registered. [More](docs/errors.md#sdk-object-not-ready). | Wait until the dashboard (Objects) shows it ready; the SDK retries by itself. |
| `OBJECT_BUNDLE_TOO_LARGE` | The object's device bundle is larger than `maxObjectBundleBytes`. [More](docs/errors.md#sdk-object-bundle-too-large). | Raise `maxObjectBundleBytes` or register a lighter model. |
| `DAILY_BUNDLE_CAP` | The key's object downloads for today are used up. [More](docs/errors.md#sdk-daily-bundle-cap). | Nothing in the app: bundles already on the device keep working and the SDK retries when our service allows it. If it happens often, contact Holoceive. |
| `TARGET_LIMIT` | Too many pictures in one call: our service prepares at most 256 image targets at once. [More](docs/errors.md#sdk-target-limit). | Pass fewer pictures in one `startImageTracking` call, or use a collection (up to 50 image targets). |
| `COLLECTION_NOT_FOUND` | The collection id does not exist on this account. The SDK stops asking for it. [More](docs/errors.md#sdk-collection-not-found). | Check the id in the dashboard (Collections). Targets already loaded keep working. |
| `TARGET_NOT_FOUND` | A registered target id is not on this account. It is left out. [More](docs/errors.md#sdk-target-not-found). | Check the id in the dashboard (Image targets). The other targets keep working. |
| `COLLECTION_LIMIT` | The collection holds more than 50 image targets or more than 8 objects, so our service refuses its list. The SDK keeps the targets and objects it already loaded from it and stops asking for it until the collection is started again. [More](docs/errors.md#sdk-collection-limit). | Split it into collections of at most 50 image targets and 8 objects in the dashboard, then start the one you need. |
| `PAGE_NOT_ISOLATED` | Web only: `requireThreads: true` was passed, but the page is not cross-origin isolated. [More](docs/errors.md#sdk-page-not-isolated). | Serve the page with `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` (or `credentialless`), or drop `requireThreads` to run the single-thread engine. |
| `OFFLINE` | Our service cannot be reached. On the Web, `initialize` also fails with it when the engine host (`https://engine.holoceive.com`) cannot be reached or answers with an HTTP error; the message names the address it tried. [More](docs/errors.md#sdk-offline). | Check the network. The SDK retries by itself; the pass, targets and object bundles it already has keep working. On the Web, check that the page may fetch from the engine host (Content-Security-Policy `connect-src` and `script-src`), then call `initialize` again. |
| `SERVICE_ERROR` | Our service answered with an unexpected error. [More](docs/errors.md#sdk-service-error). | Retry later. If it persists, report it with the message. |
| `ENGINE` | The tracking engine refused a call; the message names the call and the engine's number (`engineCode`). `initialize` fails with it when the engine refuses the environment it runs in. On the Web it also names an engine file that does not match the package (`engine-file-mismatch`, see [hosting the engine](docs/performance.md#self-host)). [More](docs/errors.md#sdk-engine). | Check the arguments of that call. If it persists, report it with the message. |
| `LICENCE_INVALID` | The file is malformed, not signed by Holoceive, not found by the service or for another product. [More](docs/errors.md#sdk-licence-invalid). | Download the file again and pass its whole text. |
| `LICENCE_EXPIRED` | The licence file carries an end date, and that date has passed. Licence files for a licence bought on this site carry no end date, so they never give this code. [More](docs/errors.md#sdk-licence-expired). | Download the licence file of your licence again in the dashboard and ship it. |
| `LICENCE_NOT_YET_VALID` | Its start date has not come (or the device clock is wrong). [More](docs/errors.md#sdk-licence-not-yet-valid). | Check the device date. |
| `LICENCE_APP_MISMATCH` | The file does not name this app: another app ID, signing certificate, Team ID or web host. [More](docs/errors.md#sdk-licence-app-mismatch). | Bind the licence to this app (and its pins) and download it again. |
| `LICENCE_BUILD` | The file does not cover this SDK build. [More](docs/errors.md#sdk-licence-build). | Download it again; online, the SDK fetches one by itself (below). |
| `LICENCE_SDK_VERSION` | The file is for another major SDK version. [More](docs/errors.md#sdk-licence-sdk-version). | Upgrade the licence and ship the new file. |
| `LICENCE_REVOKED` | The licence was revoked (moved to another app, or by us). [More](docs/errors.md#sdk-licence-revoked). | Contact us, or ship the file of the licence's current binding. |
| `INVALID_ARGUMENT` | A call got a wrong argument, for example an id with other characters, a picture that is not PNG or JPEG, a missing printed width or a file that cannot be read. [More](docs/errors.md#sdk-invalid-argument). | Fix the call; the message says which argument. |
| `TOO_MANY_OBJECTS` | Starting these objects would make the AR instance track more than 8 objects at once, so none of them was started. `startObjectTracking` throws it (Android `HoloceiveError`, iOS `HoloceiveError(.tooManyObjects)`, Unity `HoloceiveErrorCode.TooManyObjects`; on the Web the promise is rejected). When a collection grows past 8 objects while the app runs, it comes through the error channel instead (Android `Listener.onError`, iOS `ar.errors`, Unity `Error`, Web `on('error')`). [More](docs/errors.md#sdk-too-many-objects). | Stop objects you no longer need with `stopObjectTracking` before starting others, or split them into collections of at most 8 objects and start the one the screen needs. |
| `OBJECT_NEEDS_COLOUR` | The camera frame contains only brightness values. Object tracking continues, but it also uses colour to tell the object from the background. [More](docs/errors.md#sdk-object-needs-colour). | Pass a colour frame. On the web, send `rgba` or supply the matching `uv` plane with `luma`. |
| `IMAGE_TARGETS_NOT_IN_RELEASE` | The installed SDK package does not include the image tracking feature that the app requested. [More](docs/errors.md#sdk-image-targets-not-in-release). | Check which tracking features your package includes. To track a registered 3D object, use `startObjectTracking`. |
| `SEED_TOO_LATE` | This warning is reported once per run. The SDK discarded a pose because it no longer held the original camera frame. The frame history normally spans about two seconds. Existing tracking does not stop. Android delivers this through `Listener.onError`, iOS through `ar.errors`, Unity through `Error` and Web through `on('warning')`. [More](docs/errors.md#sdk-seed-too-late). | If it recurs, measure the time from capture to upload separately from the network request. On the web, include the time it takes to create the JPEG. On iOS, test object targets on a real iPhone or iPad. |
| `SEED_NOT_TRACKED` | The server found the object, but the Web SDK could not track it from the original camera frame to the current view. The page receives a warning through `on('warning')`. [More](docs/errors.md#sdk-seed-not-tracked). | Keep the object visible and move the camera slowly. If the app reports that searching has stopped, start a new search when the object is in view. |
