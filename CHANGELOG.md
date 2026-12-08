# Changelog

## [Unreleased]

- Changed the watcher to merge its own fix into `main`. After the headless run commits to `auto/patch-update-<version>`, `scripts/on-claude-update.sh` checks that HEAD is on that branch with a clean tree, reruns the health check, and runs `npm run compile`. It then fast-forwards `main` to the branch, deletes the branch, and packages the `.vsix` from `main`. A failed check counts as a failed attempt and leaves the branch unmerged. The headless run now has `git push` and `git merge` in `--disallowedTools`, because `Bash(git:*)` in its allowlist had allowed both. The v2.1.329 fix was not merged when its run finished, which left the repo on the fix branch and blocked the v2.1.330 run
- Added a Docker lint container in `docker/lint/` with ESLint 10.15.0, typescript-eslint 8.73.0, TypeScript 6.0.3, and Prettier 3.10.1, along with `eslint.config.mjs`, `.prettierrc.json`, and `.prettierignore`. `npm run lint` used to call `eslint src`, but ESLint was not a dependency, so it failed with "eslint: command not found", and the repo had no ESLint config. The image is based on `node:26.13.1-alpine3.24` pinned by digest, runs `apk upgrade` (which updated libcrypto3 and libssl3 to 3.5.9-r1 and zlib to 1.4-r0), and removes npm, npx, and apk. `docker/lint/compose.yml` runs it with no network, a read-only root filesystem, and all capabilities dropped. `lint` now runs the container, and the new scripts are `format`, `lint:check-base`, and `lint:clean`
- Fixed the watcher reporting "Working tree not clean on main" when the tree was clean and the repo was on another branch. `scripts/on-claude-update.sh` checked the branch and the tree in one condition with one message, and it now checks them separately with its own log line and notification for each
- Fixed the watcher writing every log line twice. `log()` in `scripts/on-claude-update.sh` appended each line to the log file and also sent it to stderr, and the launchd plist points stderr at the same log file. `log()` now writes to stderr only when stderr is a terminal, so a manual `npm run watcher:run` still prints each line
- Changed the README to remove every em and en dash except the `—` status marker, which is the literal symbol the output channel prints for an already-applied patch
- Fixed the README security note, which said the headless run is confined to this repo. The watcher passes `--add-dir` for both this repo and the Claude Code install directory
- Changed the README security note to state the `--add-dir` scope and the absence of `--dangerously-skip-permissions` as separate facts, instead of contrasting the two flags in one clause

## [0.7.43] - 2026-12-08

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.339, and added a second Feature 1 patch site. Features 3 and 5 were unaffected, including both halves of every replacement string. Feature 2 broke because the submit handler was restructured and every identifier in the send call was renamed. Feature 4 broke because its two locals traded letters. Feature 1 matched as-is and still let the open file through, because v2.1.339 added a second method that writes the selection signal without the check Feature 1 injects.

v2.1.339 is the first release this extension has tracked since v2.1.337, so v2.1.338 was never installed and the changes below cover both releases. It keeps the single-letter-per-scope minifier introduced in v2.1.314 and the four-file webview split from v2.1.334. The pristine `webview/index.js` is 3140076 bytes on 786 lines, up from 2976673 bytes on 715 lines. The pristine `extension.js` is 3194064 bytes on 4259 lines, down from 3807267 bytes on 3810 lines, so it lost about 613 KB while its line count grew. `webview/math.js` is 303353 bytes, up from 302366, `webview/diagram.js` is 2949851 bytes, up from 2947741, and `webview/monaco.js` is unchanged at 3488840. `webview/index.js` still contains `import.meta`, so it still parses as an ES module and not as a classic script. Every component name moved and none of them appears in a patch string. The main chat view is `ube` (was `Gde`), the input area is `Hpt` (was `OZe`) inside the wrapper `dt` (was `st`), the input footer is `Cut` (was `EQe`) inside the wrapper `Qo` (was `Xo`), the compact button component is `Pkn` (was `gon`) inside the wrapper `yut` (was `bQe`), the selection chip is `Ykn` (was `Lon`) with its label helper `Gkn` (was `Ton`) and its new-look title helper `Vkn` (was `Ion`), the context-usage dialog is `jtt` (was `sUe`), the state hook is `I` (was `O`), and the new-look gate `b()` (was `w()`) is backed by `gxe` (was `The`).

- Feature 1: `applySelectionUpdate(e)` kept its parameter and the tail assignment is byte-for-byte identical, so the v0.7.24 strings still match. The class gained a `seedSelection(e)` method that sits between `applySelectionUpdate` and `followSelection` and reads `seedSelection(e){if(!this.selection.value&&!this.dismissedSelection)this.selection.value=e}`, which assigns the selection signal without the `selectedText` check Feature 1 injects one method up. A new effect in the session manager calls it as `h?.seedSelection(this.context.currentSelection.value)` whenever the active session changes and the webview is visible, so on that path the signal took the open-file selection that `applySelectionUpdate` rejects, and the content builder turned it into the `<ide_opened_file>` tag Feature 1 exists to suppress. The health check reported Feature 1 as matching throughout, because the string it tests never changed. A second patch now gates `seedSelection` the same way, with `from` `seedSelection(e){if(!this.selection.value&&!this.dismissedSelection)this.selection.value=e}` and `to` `seedSelection(e){if(!this.selection.value&&!this.dismissedSelection)this.selection.value=e?.selectedText?e:void 0}`. The method early-returns unless the signal and the dismissed selection are both empty, so the injected check assigns `void 0` to a signal that already holds it and a seed with no `selectedText` stores nothing. `seedSelection` has two hits in the bundle, the declaration and that one call, so the `from` string appears exactly once. The two Feature 1 entries are named "(selection update)" and "(selection seed)" so the health check reports them separately, which is the Feature 5 naming convention. `send(e,t,n,o,r)` kept all five parameter letters and still reads the selection as `p=r?.atPress?r.atPress.selection:this.selection.value`
- Feature 2: the submit handler was restructured and every identifier in the send call was renamed. It now reads `$o=ke(async(Z,Oe=[],$e=!1,Qe)=>{try{xfe();let Zt=()=>{e.composerAttachments.value=e.composerAttachments.value.filter((Te)=>!k.includes(Te))},Dt=Z.trim(),na=Dt.startsWith("/")&&!Yv(Dt);`, so it was renamed `lo`→`$o` and its wrapper `ve`→`ke`. The attachment clear is now the closure `Zt`, which filters the attachments local out of the signal instead of assigning `[]` to it. The command text is `Z` (was `te`), the paste list is `Oe` (was `Re`), the fromCompactButton flag is `$e` (was `ze`), the atPress snapshot is `Qe` (was `pt`), the attachments local is `k` (was `b`), the trimmed-text local is `Dt` (was `In`), isSlashCommand is `na` (was `Bt`), the selection flag is `tr` (was `Uo`), the inline-pastes local is `X` (was `Wr`), and the scroll callback is `Fo()` (was `ta()`). The attachments local is still bound at the top of the chat view as `k=e.composerAttachments.value`, which the chat view also passes to the input area as `attachedFiles:k`, and the handler's `catch(Zt)` still ends with `if(e.composerAttachments.value.length===0)e.composerAttachments.value=k`, so `k` is confirmed in three places. That `catch` shadows the clear closure rather than isSlashCommand or the attachments local, and it gained a branch ahead of the restore, `if(Zt instanceof _9){sl(Z,k.filter((Dt)=>!e.composerAttachments.value.includes(Dt)),Oe);return}`, which hands the text, the attachments, and the pastes to the chat view's "Message not sent" path. The validity helper is `Yv` (was `xx`) and it keeps the v2.1.334 shape as `function Yv(e){let t=H2t(e)?WCe(e):null;return t!==null&&(!t.startsWith("/")||!U2t(lO(t).name))}`, where `H2t` (was `bht`) holds both `.trim().startsWith("/")` hits in the bundle and `U2t` (was `vht`) tests the command name. The `na=Dt.startsWith("/")&&!Yv(Dt)` assignment appears once in the bundle and is declared 3093 bytes before the send, and the selection flag negates that same name 193 bytes before the send in `let tr=!na||!$e&&KO(e.drawnClaudeConfig.value?.commands,Z)`, which proves `na` is in scope at the patch site. The selection-flag helper is `KO` (was `yT`) and the inline-pastes helper is `OD` (was `p_e`), and neither appears in a patch string. The `send()` options object is unchanged at `{inlinePastes:X,canEdit:!na,fromCompactButton:$e,atPress:Qe}`. The new `from` string is `await e.send(Z,k,tr,{kind:"human"},{inlinePastes:X,canEdit:!na,fromCompactButton:$e,atPress:Qe}),Fo()` and the new `to` string is `await e.send(Z,na?[]:k,tr,{kind:"human"},{inlinePastes:X,canEdit:!na,fromCompactButton:$e,atPress:Qe}),Fo()`. The send is still the first term of an `if`, `if(await e.send(...),Fo(),!na)a?.(e)`, where `a` is the chat view's `onWrittenIn` prop, and the `from` string ends at the scroll call and leaves the `!na)a?.(e)` outside it. The slash-command branch gained a hold path, `if(Te===void 0&&e.awaitsCommandList()&&!Qe?.earlyUuid){Zt(),await e.holdCommand(Z,k,OD(Z,Oe),Qe,(je)=>$o(Z,Oe,$e,je));return}`, which returns before the patch site, and an `earlyUuid` branch that puts the attachments back on the signal ahead of the command switch. Neither moves the send call. `kind:"human"` appears nine times in the bundle, up from six in v2.1.337
- Feature 3: the component was renamed `gon`→`Pkn` and the wrapper `bQe`→`yut`, its props are unchanged at `{percentageUsed:e,onCompact:t,onShowContextUsage:n,buttonClassName:o}`, both state pairs read `let[r,a]=I(!1),[i,s]=I(!1)` with only the hook renamed `O`→`I`, and the base `onClick:()=>{s(!1),t()}` is byte-for-byte identical for the fifth release running, so the v0.7.38 strings match as-is. The `click to compact` text is still in the button's `"aria-label"` and appears once in the bundle. The `...n?{...}:void 0` spread that overrides the base `onClick` is still there and still overrides `"aria-label"` with a "see usage or compact" string. The component declares no `_d`, so the dialog local still cannot collide
- Feature 4: `requestToolPermission(e,t,n,r,o,s,i)` kept all seven parameter positions, every parameter letter and role, the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard, and the v2.1.333 tail shape. Vars: `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `o`=abortSignal, `s`=the sixth options parameter, `i`=the boolean the suggestions filter ORs into its `allowManagedPermissionRulesOnly` test, `a`=the filtered suggestions, `c`=the `result` field of the `sendRequest` response. The one thing in the `from` string that changed is that result local, which traded letters with the updatedPermissions array one statement down, so `c` now holds the result and `d` holds `Array.isArray(c.updatedPermissions)?c.updatedPermissions:[]`. v2.1.335 moved those two the other way, `c`→`d`, so the pair has now swapped twice and finding the result local back on the letter it held in v2.1.333 and v2.1.334 says nothing about which release a map came from. The new `from` string is `,c=(await this.sendRequest(e,{type:"tool_permission_request",toolName:t,inputs:n,suggestions:a,...s},o)).result;` and the `to` string replaces the leading comma with a `;` to end the `let a` statement, inserts the allow/deny check, and reopens the declaration as `let c=`. The leading term of the suggestions filter went `r.some(tXe)`→`r.some(Pje)` and the guard's inner channel local is still `f`, and both sit outside the `from` string. `tool_permission_request` still appears once in `extension.js`

v2.1.339 keeps the decoy v2.1.335 added, renamed `TZe`→`gT`. It reads `function gT(e){let t=e.trimStart();return t.startsWith("/")&&!Yv(t)}`, calls the same validity helper the handler calls, and uses `trimStart` where the handler uses `trim`. It still sits immediately before the input area. `.startsWith("/")&&!` has seven hits in the bundle, up from six in v2.1.337. One of the seven is a second site that calls the same validity helper, `r=o.startsWith("/")&&!Yv(o)` in the code that reads `e.initialPrompt.value`, so two hits now read as the handler's test without being it. Find the handler by its `case"remote-control":` switch and read isSlashCommand off the `if(na){` that guards the switch, which appears once in the bundle and is what rules both of those out.

The scroll callback the Feature 2 `to` string calls is `Fo()`. In the chat view `ube` it is `ke(()=>{if(!t.scrollToBottomOnSend)return;...})`, and `Fo` is assigned or compared six other times elsewhere in the bundle, so read it off the chat view rather than by searching. The chat view also gained a seventh prop, `onLearn:i`, and the input area gained the matching `onLearn:y`. The input area's old-look compact callback moved `Ms`→`Od`, and it still passes three arguments, so `atPress` is undefined on the compact path.

Thirty-one `"Claude Code"` strings are left in the patched `package.json`, up from eight in v2.1.337, out of thirty-six in the file before patching, up from thirteen. `contributes.configuration.title` is the settings-page heading, and thirty commands each carry `"category": "Claude Code"`, which is the prefix the command palette shows ahead of a command title. v2.1.339 added twenty-three of those commands, most of them under `claude-vscode.sessionList.*`. None of the thirty-one is a panel label, so Feature 5 does not cover them, and the other five strings in the file are the panel labels the five Feature 5 patches rename. The file also holds a sixth view, `claudeVSCodeSessionsList`, whose `"name"` is `"Sessions"` and was never a "Claude Code" label, so Feature 5 does not cover it either.

The install directory held no `.backup` files, so v2.1.339 was a fresh install that this extension had not patched, and every string above was read off the installed files. Every `from` string appears exactly once and every `to` string was confirmed absent. All ten patches were then applied to copies of the installed files held in memory, `extension.js` was parsed with `vm.Script` and `webview/index.js` with `vm.SourceTextModule` to confirm the injected code is syntactically valid, the patched `package.json` was parsed as JSON and confirmed to carry all five renamed labels with none missed, each patch was re-run against the patched content to confirm none of them applies twice, and every patch was reversed to confirm all three files return byte-for-byte to their pristine contents.

## [0.7.42] - 2026-12-05

Updated the Feature 2 patch string for Claude Code v2.1.337. Features 1, 3, 4, and 5 were unaffected, including both halves of every replacement string. Feature 2 broke because every identifier in the send call was renamed, including the attachments local, which had held the letter `b` since v2.1.336. The shape of the send call and the options object did not change.

v2.1.337 keeps the single-letter-per-scope minifier introduced in v2.1.314 and the four-file webview split from v2.1.334. The pristine `webview/index.js` is 2976673 bytes on 715 lines, down from 2987574 bytes on 711 lines, so the file shrank while its line count grew. `webview/diagram.js` is 2947741 bytes, up from 2947277, and `webview/monaco.js` at 3488840 bytes and `webview/math.js` at 302366 bytes are both unchanged. The pristine `extension.js` is 3807267 bytes on 3810 lines, up from 3793332 bytes on 3814 lines, so it also grew while its line count dropped. `webview/index.js` still contains `import.meta`, so it still parses as an ES module and not as a classic script. Every component name moved and none of them appears in a patch string. The main chat view is `Gde` (was `tue`), the input area is `OZe` (was `net`) inside the wrapper `st` (was `at`), the input footer is `EQe` (was `Zle`) inside the wrapper `Xo`, the compact button component is `gon` (was `Vrn`) inside the wrapper `bQe` (was `$Ze`), the selection chip is `Lon` (was `pan`) with its label helper `Ton` (was `can`), the context-usage dialog is `sUe` (was `T$e`), and the new-look gate `w()` is backed by `The` (was `jge`).

- Feature 1: `applySelectionUpdate` kept its parameter `e` and the tail assignment is byte-for-byte identical, so the v0.7.24 strings match as-is. The method gained a dismissed-selection early return ahead of that tail, and the class gained a `followSelection(e,t)` method that now sits between `applySelectionUpdate` and `dismissSelection`, so the string `this.dismissedSelection=void 0,this.selection.value=e}dismissSelection(){` no longer appears in the bundle. The `from` string ends at the assignment and does not reach the method boundary, so it still appears exactly once. `send(e,t,n,o,r)` kept all five parameter letters and still reads the selection as `p=r?.atPress?r.atPress.selection:this.selection.value`
- Feature 2: the handler keeps the v2.1.336 shape, with four parameters and a `send()` options object carrying `inlinePastes`, `canEdit`, `fromCompactButton`, and `atPress`, and every identifier in the send call was renamed. The handler now reads `lo=ve(async(te,Re=[],ze=!1,pt)=>{try{Aae();`, so it was renamed `zo`→`lo` and its wrapper `Se`→`ve`. The isSlashCommand assignment keeps the v2.1.331 shape and reads `let In=te.trim(),Bt=In.startsWith("/")&&!xx(In)`. The command text is `te` (was `J`), the paste list is `Re` (was `ge`), the fromCompactButton flag is `ze` (was `Fe`), the atPress snapshot is `pt` (was `ct`), the attachments local is `b` (unchanged), the trimmed-text local is `In` (was `st`), isSlashCommand is `Bt` (was `At`), the selection flag is `Uo` (was `Oo`), the inline-pastes local is `Wr` (was `lo`), and the scroll callback is `ta()` (was `Aa()`). The handler's own name `lo` is the letter pair that named the inline-pastes local in v2.1.336, so a familiar name turned up in the handler holding a different role again. The attachments local is still bound at the top of the chat view as `b=e.composerAttachments.value`, which the chat view also passes to the input area as `attachedFiles:b`, and the handler's `catch(In)` still ends with `if(e.composerAttachments.value.length===0)e.composerAttachments.value=b`, so `b` is confirmed in three places. The validity helper is `xx` (was `Bx`) and it keeps the v2.1.334 shape as `function xx(e){let t=bht(e)?Lye(e):null;return t!==null&&(!t.startsWith("/")||!vht(GC(t).name))}`, where `bht` (was `Xgt`) holds both `.trim().startsWith("/")` hits in the bundle and `vht` (was `Qgt`) tests the command name. The `Bt=In.startsWith("/")&&!xx(In)` assignment appears once in the bundle and is declared 2865 bytes before the send, and the selection flag negates that same name 245 bytes before the send in `let Uo=!Bt||!ze&&yT(e.drawnClaudeConfig.value?.commands,te)`, which proves `Bt` is in scope at the patch site. The selection-flag helper is `yT` (was `BT`) and the inline-pastes helper is `p_e` (was `RRe`), and neither appears in a patch string. The new `from` string is `await e.send(te,b,Uo,{kind:"human"},{inlinePastes:Wr,canEdit:!Bt,fromCompactButton:ze,atPress:pt}),ta()` and the new `to` string is `await e.send(te,Bt?[]:b,Uo,{kind:"human"},{inlinePastes:Wr,canEdit:!Bt,fromCompactButton:ze,atPress:pt}),ta()`. The send is still the first term of an `if`, `if(await e.send(...),ta(),!Bt)a?.(e)`, where `a` is the chat view's `onWrittenIn` prop, and the `from` string ends at the scroll call and leaves the `!Bt)a?.(e)` outside it. The handler also gained a `y()` call between the attachment clear and the inline-pastes helper, where `y` is the `showLeftOutFiles` callback the chat view destructures from `RWe()`, and that call sits ahead of the `from` string. `kind:"human"` appears six times in the bundle, the same count as v2.1.336
- Feature 3: the component was renamed `Vrn`→`gon` and the wrapper `$Ze`→`bQe`, its props are unchanged at `{percentageUsed:e,onCompact:t,onShowContextUsage:n,buttonClassName:o}`, both state pairs are unchanged at `let[r,a]=O(!1),[i,s]=O(!1)`, and the base `onClick:()=>{s(!1),t()}` is byte-for-byte identical for the fourth release running, so the v0.7.38 strings match as-is. The `click to compact` text is still in the button's `"aria-label"` and appears once in the bundle. The `...n?{...}:void 0` spread that overrides the base `onClick` is still there and still overrides `"aria-label"` with a "see usage or compact" string
- Feature 4: `requestToolPermission(e,t,n,r,o,s,i)` is byte-for-byte identical to v2.1.336 from the signature through the end of the `from` string, so the v0.7.40 strings match as-is. Vars: `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `o`=abortSignal, `s`=the sixth options parameter, `i`=the boolean the suggestions filter ORs into its `allowManagedPermissionRulesOnly` test, `a`=the filtered suggestions, `d`=the `result` field of the `sendRequest` response. The leading term of the suggestions filter went `r.some(qYe)`→`r.some(tXe)` and the Chrome-MCP guard's inner channel local is still `f`, and both sit outside the `from` string. `tool_permission_request` still appears once in `extension.js`

v2.1.337 keeps the decoy v2.1.335 added, renamed `eet`→`TZe`. It reads `function TZe(e){let t=e.trimStart();return t.startsWith("/")&&!xx(t)}`, calls the same validity helper the handler calls, and uses `trimStart` where the handler uses `trim`. It still sits immediately before the input area. `.startsWith("/")&&!` has six hits in the bundle, the same count as v2.1.336. Find the handler by its `case"remote-control":` switch and read isSlashCommand off the `if(Bt){` that guards the switch, which appears once in the bundle and is what rules `TZe` out.

The scroll callback the Feature 2 `to` string calls is `ta()`. In the chat view `Gde` it is `ve(()=>{if(!t.scrollToBottomOnSend)return;...})`, and `ta` is assigned three other times elsewhere in the bundle, one of which is in the input area `OZe`, where it is the `onRunClicked` callback the footer receives. So the same letter pair again holds one role in the chat view and another in the input area, as `ur` did in v2.1.335, and reading it off the chat view is what tells them apart. The input area's old-look compact callback moved `fd`→`Ms`.

Eight `"Claude Code"` strings are left in the patched `package.json`, up from six in v2.1.336, out of thirteen in the file before patching, up from eleven. `contributes.configuration.title` is the settings-page heading, and `claude-vscode.quoteSelection`, `claude-vscode.askAboutSelection`, `claude-vscode.markSessionUnread`, `claude-vscode.renameSessionTab`, `claude-vscode.addSessionTabToGroup`, `claude-vscode.sessionsView.newSession`, and `claude-vscode.sessionsView.newGroup` each carry `"category": "Claude Code"`, which is the prefix the command palette shows ahead of a command title. v2.1.337 added the last two of those commands. None of the eight is a panel label, so Feature 5 does not cover them, and the other five strings in the file are the panel labels the five Feature 5 patches rename.

The install directory held no `.backup` files, so v2.1.337 was a fresh install that this extension had not patched, and every string above was read off the installed files. Every `from` string appears exactly once and every `to` string was confirmed absent. All nine patches were then applied to copies of the installed files held in memory, `extension.js` was parsed with `vm.Script` and `webview/index.js` with `vm.SourceTextModule` to confirm the injected code is syntactically valid, the patched `package.json` was parsed as JSON and confirmed to carry all five renamed labels with none missed, each patch was re-run against the patched content to confirm none of them applies twice, and every patch was reversed to confirm all three files return byte-for-byte to their pristine contents.

## [0.7.41] - 2026-12-04

Updated the Feature 2 patch string for Claude Code v2.1.336. Features 1, 3, 4, and 5 were unaffected, including both halves of every replacement string. Feature 2 broke because the submit handler gained a fourth parameter and the `send()` options object gained a fifth field, on top of every identifier in the send call being renamed.

v2.1.336 keeps the single-letter-per-scope minifier introduced in v2.1.314 and holds the same four-file webview split as v2.1.334. The pristine `webview/index.js` is 2987574 bytes on 711 lines, up from 2891829 bytes on 681 lines, so both the size and the line count grew. `webview/diagram.js` is 2947277 bytes, up from 2946500, `webview/monaco.js` is 3488840 bytes, up from 3488839, and `webview/math.js` is unchanged at 302366. The pristine `extension.js` is 3793332 bytes on 3814 lines, up from 3718969. `webview/index.js` still contains `import.meta`, so it still parses as an ES module and not as a classic script. Nine names moved and none of them appears in a patch string. The main chat view is `tue` (was `ile`), the input area is `net` (was `AYe`), the input footer is `Zle` (was `die`), the compact button component is `Vrn` (was `IQt`) inside the wrapper `$Ze` (was `cVe`), the selection chip is `pan` (was `jQt`) with its label helper `can` (was `qQt`), the context-usage dialog is `T$e` (was `mWe`), and the new-look gate `w()` is backed by `jge` (was `qfe`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `e`, so the v0.7.24 strings match as-is. `send(e,t,n,o,r)` also kept all five parameter letters. Its fifth parameter `r` now carries an `atPress` option, and the method reads the selection as `p=r?.atPress?r.atPress.selection:this.selection.value`, so the caller can pin the selection to what it was at keypress instead of reading the live signal. The session builds that snapshot in `noteSendWaits()` as `this.waitingSend={selection:this.selection.value,isStopped:!1}` and hands it back from `endSendWait()`, and the input area passes it to the submit handler as a fourth argument. Both paths read `this.selection.value`, which Feature 1 already gates, so a snapshot cannot carry a selection Feature 1 rejected
- Feature 2: the handler gained a fourth parameter and now reads `zo=Se(async(J,ge=[],Fe=!1,ct)=>{try{xie();`, where `ct` is the atPress snapshot and has no default. It was renamed `Un`→`zo` and its wrapper `ye`→`Se`. It keeps the v2.1.331 shape, where isSlashCommand comes from a trim local plus a validity check, and the assignment reads `let st=J.trim(),At=st.startsWith("/")&&!Bx(st)`. The command text is `J` (was `Q`), the paste list is `ge` (was `Se`), the fromCompactButton flag is `Fe` (was `Ce`), the attachments local is `b` (was `h`), the trimmed-text local is `st` (was `lt`), isSlashCommand is `At` (was `hn`), the selection flag is `Oo` (was `Qe`), the inline-pastes local is `lo` (was `No`), and the scroll callback is `Aa()` (was `ur()`). The attachments local is still bound at the top of the chat view as `b=e.composerAttachments.value`, which the chat view also passes to the input area as `attachedFiles:b`, and the handler's `catch(st)` still ends with `if(e.composerAttachments.value.length===0)e.composerAttachments.value=b`, so `b` is confirmed in three places. The validity helper is `Bx` (was `R0`) and it keeps the v2.1.334 shape as `function Bx(e){let t=Xgt(e)?Q0e(e):null;return t!==null&&(!t.startsWith("/")||!Qgt(dT(t).name))}`, where `Xgt` (was `Qut`) holds both `.trim().startsWith("/")` hits in the bundle and `Qgt` (was `Zut`) tests the command name. The `At=st.startsWith("/")&&!Bx(st)` assignment appears once in the bundle and is declared 2789 bytes before the send, and the selection flag negates that same name 221 bytes before the send in `let Oo=!At||!Fe&&BT(e.drawnClaudeConfig.value?.commands,J)`, which proves `At` is in scope at the patch site. The selection-flag helper is `BT` (was `bC`) and the inline-pastes helper is `RRe` (was `zxe`), and neither appears in a patch string. The `send()` options object gained a fifth field and now reads `{inlinePastes:lo,canEdit:!At,fromCompactButton:Fe,atPress:ct}`. The new `from` string is `await e.send(J,b,Oo,{kind:"human"},{inlinePastes:lo,canEdit:!At,fromCompactButton:Fe,atPress:ct}),Aa()` and the new `to` string is `await e.send(J,At?[]:b,Oo,{kind:"human"},{inlinePastes:lo,canEdit:!At,fromCompactButton:Fe,atPress:ct}),Aa()`. The whole send is now wrapped in an `if`, `if(await e.send(...),Aa(),!At)a?.(e)`, where `a` is a sixth chat-view prop named `onWrittenIn` that is called on a send that is not a slash command. The `from` string ends at the scroll call and leaves the `!At)a?.(e)` outside it. `kind:"human"` appears six times in the bundle, the same count as v2.1.335
- Feature 3: the component was renamed `IQt`→`Vrn` and the wrapper `cVe`→`$Ze`, its props are unchanged at `{percentageUsed:e,onCompact:t,onShowContextUsage:n,buttonClassName:o}`, both state pairs are unchanged at `let[r,a]=O(!1),[i,s]=O(!1)`, and the base `onClick:()=>{s(!1),t()}` is byte-for-byte identical for the third release running, so the v0.7.38 strings match as-is. The `click to compact` text is still in the button's `"aria-label"` and appears once in the bundle. The `...n?{...}:void 0` spread that overrides the base `onClick` is still there, and it now also overrides `"aria-label"` with a "see usage or compact" string
- Feature 4: `requestToolPermission(e,t,n,r,o,s,i)` is byte-for-byte identical to v2.1.335 from the signature through the end of the `from` string, so the v0.7.40 strings match as-is. Vars: `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `o`=abortSignal, `s`=the sixth options parameter, `i`=the boolean the suggestions filter ORs into its `allowManagedPermissionRulesOnly` test, `a`=the filtered suggestions, `d`=the `result` field of the `sendRequest` response. The leading term of the suggestions filter went `r.some(cqe)`→`r.some(qYe)` and the Chrome-MCP guard's inner channel local is still `f`, and both sit outside the `from` string. `tool_permission_request` still appears once in `extension.js`

v2.1.336 keeps the decoy v2.1.335 added, renamed `LYe`→`eet`. It reads `function eet(e){let t=e.trimStart();return t.startsWith("/")&&!Bx(t)}`, calls the same validity helper the handler calls, and uses `trimStart` where the handler uses `trim`. `.startsWith("/")&&!` has six hits in the bundle, the same count as v2.1.335. Find the handler by its `case"remote-control":` switch and read isSlashCommand off the `if(At){` that guards the switch, which appears once in the bundle and is what rules `eet` out.

The scroll callback the Feature 2 `to` string calls is `Aa()`. In the chat view `tue` it is `Se(()=>{if(!t.scrollToBottomOnSend)return;...})`, and `Aa` is assigned three other times elsewhere in the bundle, so read it off the chat view rather than by searching. The input area's old-look compact callback moved `ur`→`fd`, and `fd` in the chat view is the unrelated memo `me(()=>q9(e),[e])`, so that letter now holds a different role in each of the two scopes.

Six `"Claude Code"` strings are left in the patched `package.json`, up from three in v2.1.335, out of eleven in the file before patching, up from eight. `contributes.configuration.title` is the settings-page heading, and `claude-vscode.quoteSelection`, `claude-vscode.askAboutSelection`, `claude-vscode.markSessionUnread`, `claude-vscode.renameSessionTab`, and `claude-vscode.addSessionTabToGroup` each carry `"category": "Claude Code"`, which is the prefix the command palette shows ahead of a command title. v2.1.336 added the last three of those commands. None of the six is a panel label, so Feature 5 does not cover them, and the other five strings in the file are the panel labels the five Feature 5 patches rename.

The install directory held no `.backup` files, so v2.1.336 was a fresh install that this extension had not patched, and every string above was read off the installed files. Every `from` string appears exactly once and every `to` string was confirmed absent. All nine patches were then applied to copies of the installed files held in memory, `extension.js` was parsed with `vm.Script` and `webview/index.js` with `vm.SourceTextModule` to confirm the injected code is syntactically valid, the patched `package.json` was parsed as JSON and confirmed to carry all five renamed labels with none missed, each patch was re-run against the patched content to confirm none of them applies twice, and every patch was reversed to confirm all three files return byte-for-byte to their pristine contents.

## [0.7.40] - 2026-12-03

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.335. Features 1, 3, and 5 were unaffected, including both halves of every replacement string. Feature 2 broke because every identifier in the send call except the attachments local was renamed, and Feature 4 broke on one renamed local, which is the smallest change that has broken that site.

v2.1.335 keeps the single-letter-per-scope minifier introduced in v2.1.314 and holds the same four-file webview split as v2.1.334. The pristine `webview/index.js` is 2891829 bytes on 681 lines, up from 2878940 bytes on 692 lines, so the file grew while its line count dropped. `webview/diagram.js` at 2946500 bytes, `webview/math.js` at 302366 bytes, and `webview/monaco.js` at 3488839 bytes are all the same sizes as in v2.1.334. The pristine `extension.js` is 3718969 bytes, up from 3711903. `webview/index.js` still contains `import.meta`, so it still parses as an ES module and not as a classic script. Eight names moved and none of them appears in a patch string. The main chat view is `ile` (was `Jse`), the input area is `AYe` (was `xYe`), the input footer is `die` (was `oie`), the compact button component is `IQt` (was `SQt`) inside the wrapper `cVe` (was `aVe`), the selection chip is `jQt` (was `WQt`) with its label helper `qQt` (was `FQt`), the context-usage dialog is `mWe` (was `nWe`), and the new-look gate `w()` is backed by `qfe` (was `Dfe`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `e`, so the v0.7.24 strings match as-is. `send(e,t,n,o,r)` also kept all five parameter letters
- Feature 2: the handler keeps the v2.1.334 shape, with three parameters and a `send()` options object carrying `inlinePastes`, `canEdit`, and `fromCompactButton`, and every identifier in the send call except the attachments local was renamed. The handler now reads `Un=ye(async(Q,Se=[],Ce=!1)=>{try{Uoe();`, so it was renamed `yn`→`Un` while its wrapper `ye` kept its letter. The command text is `Q` (was `V`), the paste list is `Se` (was `ve`), the fromCompactButton flag is `Ce` (was `Re`), the trimmed-text local is still `lt`, isSlashCommand is `hn` (was `Ht`), the selection flag is `Qe` (was `G`), the inline-pastes local is `No` (was `Te`), and the scroll callback is `ur()` (was `mr()`). The attachments local is still bound at the top of the chat view as `h=e.composerAttachments.value`, which the chat view also passes to the input area as `attachedFiles:h`, and the handler's `catch(lt)` still ends with `if(e.composerAttachments.value.length===0)e.composerAttachments.value=h`, so `h` is confirmed in three places. The validity helper is `R0` (was `w0`) and it was restructured again into `function R0(e){let t=Qut(e)?x1e(e):null;return t!==null&&(!t.startsWith("/")||!Zut(U2(t).name))}`, where `Qut` (was `Dut`) holds both `.trim().startsWith("/")` hits in the bundle and `Zut` (was `But`) tests the command name. The `hn=lt.startsWith("/")&&!R0(lt)` assignment appears once in the bundle and is declared 2522 bytes before the send, and the selection flag negates that same name 202 bytes before the send in `let Qe=!hn||!Ce&&bC(e.drawnClaudeConfig.value?.commands,Q)`, which proves `hn` is in scope at the patch site. The selection-flag helper is `bC` (was `sC`) and the inline-pastes helper is `zxe` (was `Oxe`), and neither appears in a patch string. The new `from` string is `await e.send(Q,h,Qe,{kind:"human"},{inlinePastes:No,canEdit:!hn,fromCompactButton:Ce}),ur()` and the new `to` string is `await e.send(Q,hn?[]:h,Qe,{kind:"human"},{inlinePastes:No,canEdit:!hn,fromCompactButton:Ce}),ur()`. `kind:"human"` appears six times in the bundle, the same count as v2.1.334
- Feature 3: the component was renamed `SQt`→`IQt` and the wrapper `aVe`→`cVe`, its props are unchanged at `{percentageUsed:e,onCompact:t,onShowContextUsage:n,buttonClassName:o}`, and both state pairs read `let[r,a]=O(!1),[i,s]=O(!1)`, where only the hook itself was renamed `A`→`O` and the hover setter `a` and the focus-visible setter `s` kept their letters. The base `onClick:()=>{s(!1),t()}` is byte-for-byte identical for the second release running, so the v0.7.38 strings match as-is. The `click to compact` text is still in the button's `"aria-label"` and appears once in the bundle, and the `...n?{...}:void 0` spread that overrides the base `onClick` is still there
- Feature 4: `requestToolPermission(e,t,n,r,o,s,i)` kept all seven parameter positions, every parameter letter and role, the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard, and the v2.1.333 tail shape. Vars: `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `o`=abortSignal, `s`=the sixth options parameter, `i`=the boolean the suggestions filter ORs into its `allowManagedPermissionRulesOnly` test, `a`=the filtered suggestions, `d`=the `result` field of the `sendRequest` response. The one thing in the `from` string that changed is that result local, which moved `c`→`d` because `c` now holds the updatedPermissions array in `let c=Array.isArray(d.updatedPermissions)?d.updatedPermissions:[]`, one statement further down. The new `from` string is `,d=(await this.sendRequest(e,{type:"tool_permission_request",toolName:t,inputs:n,suggestions:a,...s},o)).result;` and the `to` string replaces the leading comma with a `;` to end the `let a` statement, inserts the allow/deny check, and reopens the declaration as `let d=`. The leading term of the suggestions filter went `r.some(bVe)`→`r.some(cqe)` and the guard's inner channel local is still `f`, and both sit outside the `from` string

v2.1.335 added a second function with the isSlashCommand shape, so searching for that shape now finds a decoy. `function LYe(e){let t=e.trimStart();return t.startsWith("/")&&!R0(t)}` calls the same validity helper the handler calls and reads as the same test, and it uses `trimStart` where the handler uses `trim` and takes its text as a parameter rather than off a callback argument. `.startsWith("/")&&!` has six hits in the bundle, up from five in v2.1.334, and `LYe` is the new one. Find the handler by its `case"remote-control":` switch and read isSlashCommand off the `if(hn){` that guards the switch, which is what rules `LYe` out.

The scroll callback the Feature 2 `to` string calls is `ur()`, and `ur` also names the input area's compact callback in v2.1.335. In the chat view `ile`, `ur` is `ye(()=>{if(!t.scrollToBottomOnSend)return;...})`, and in the input area `AYe`, `ur` is `()=>{...;n("/compact",[],!0)}`, which is the callback that was `yn` in v2.1.334. The two are in separate scopes and the patch site is in the chat view, so the `to` string calls the scroll callback. Searching the bundle for `ur` finds both, so read it off the chat view.

Three `"Claude Code"` strings are left in the patched `package.json`, the same count as v2.1.334 and the same three strings. `contributes.configuration.title` is the settings-page heading, and `claude-vscode.quoteSelection` and `claude-vscode.askAboutSelection` each carry `"category": "Claude Code"`, which is the prefix the command palette shows ahead of a command title. None of the three is a panel label, so Feature 5 does not cover them. The file holds eight `"Claude Code"` strings before patching, and the other five are the panel labels the five Feature 5 patches rename.

The install directory held no `.backup` files, so v2.1.335 was a fresh install that this extension had not patched, and every string above was read off the installed files. Every `from` string appears exactly once and every `to` string was confirmed absent. All nine patches were then applied to copies of the installed files held in memory, `extension.js` was parsed with `vm.Script` and `webview/index.js` with `vm.SourceTextModule` to confirm the injected code is syntactically valid, the patched `package.json` was parsed as JSON and confirmed to carry all five renamed labels, each patch was re-run against the patched content to confirm none of them applies twice, and every patch was reversed to confirm all three files return byte-for-byte to their pristine contents.

## [0.7.39] - 2026-12-02

Updated the Feature 2 patch string for Claude Code v2.1.334. Features 1, 3, 4, and 5 were unaffected, including both halves of every replacement string. Feature 2 broke because the submit handler gained a third parameter and the `send()` options object gained two fields, on top of every identifier in the send call being renamed.

v2.1.334 keeps the single-letter-per-scope minifier introduced in v2.1.314 and splits a fourth file out of the webview bundle. The pristine `webview/index.js` is 2878940 bytes on 692 lines, up from 2634460 bytes on 558 lines in v2.1.333, and the install directory now also holds `webview/diagram.js` at 2946500 bytes alongside `webview/math.js` at 302366 bytes and `webview/monaco.js` at 3488839 bytes. The pristine `extension.js` is 3711903 bytes, up from 3659461. `webview/index.js` still contains `import.meta`, so it still parses as an ES module and not as a classic script. Five names moved and none of them appears in a patch string. The main chat view is `Jse` (was `ree`), the compact button component is `SQt` (was `e7t`) inside the wrapper `aVe` (was `wDe`), the context-usage dialog is `nWe` (was `MAe`), and the new-look gate is `w()` (was `b()`), backed by `Dfe` (was `Wae`). The input area is `xYe`, which the earlier maps did not name.

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `e`, so the v0.7.24 strings match as-is. `send(e,t,n,o,r)` also kept all five parameter letters
- Feature 2: the handler gained a third parameter and now reads `yn=ye(async(V,ve=[],Re=!1)=>{try{Noe();`, where `Re` is a fromCompactButton flag that defaults to false. It keeps the v2.1.331 shape, where isSlashCommand comes from a trim local plus a validity check, and the assignment reads `let lt=V.trim(),Ht=lt.startsWith("/")&&!w0(lt)`, so the helper that rejects an invalid command name is `w0` (was `$L`). The command text is the handler's callback argument `V`, which kept the letter it held in v2.1.333, the paste list is `ve` (was `H`), the attachments local is `h` (was `g`), the trimmed-text local is `lt` (was `q`), isSlashCommand is `Ht` (was `ce`), the selection flag is `G` (was `Te`), the inline-pastes local is `Te` (was `Oe`), and the scroll callback is `mr()` (was `jn()`). `Te` therefore named the selection flag in v2.1.333 and names the inline-pastes local here, so a carried-over string would have parsed as sensible code and matched nothing. The attachments local is still bound at the top of the chat view as `h=e.composerAttachments.value`, and the handler's `catch(lt)` ends with `if(e.composerAttachments.value.length===0)e.composerAttachments.value=h`, which names the same local. The `Ht=lt.startsWith("/")&&!w0(lt)` assignment appears once in the bundle and is declared 2520 bytes before the send, and the selection flag negates that same name 200 bytes before the send in `let G=!Ht||!Re&&sC(e.drawnClaudeConfig.value?.commands,V)`, which proves `Ht` is in scope at the patch site. The selection-flag helper is `sC` (was `$E`) and the inline-pastes helper is `Oxe`, and neither appears in a patch string. The `send()` options object also gained two fields and now reads `{inlinePastes:Te,canEdit:!Ht,fromCompactButton:Re}`. The new `from` string is `await e.send(V,h,G,{kind:"human"},{inlinePastes:Te,canEdit:!Ht,fromCompactButton:Re}),mr()` and the new `to` string is `await e.send(V,Ht?[]:h,G,{kind:"human"},{inlinePastes:Te,canEdit:!Ht,fromCompactButton:Re}),mr()`. The handler's `catch(lt)` shadows the trimmed-text local rather than isSlashCommand or the selection flag, so the `from` string matches the full send call for uniqueness instead. `kind:"human"` appears six times in the bundle, up from four in v2.1.333
- Feature 3: the component was renamed `e7t`→`SQt` and the wrapper `wDe`→`aVe`, its props are unchanged at `{percentageUsed:e,onCompact:t,onShowContextUsage:n,buttonClassName:o}`, both state pairs are unchanged at `let[r,a]=A(!1),[i,s]=A(!1)`, and the base `onClick:()=>{s(!1),t()}` is byte-for-byte identical, so the v0.7.38 strings match as-is. The `click to compact` text is still in the button's `"aria-label"` and appears once in the bundle, and the `...n?{...}:void 0` spread that overrides the base `onClick` is still there
- Feature 4: `requestToolPermission(e,t,n,r,o,s,i)` kept all seven parameter positions, every parameter letter, the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard, and the v2.1.333 tail shape, so the v0.7.38 string matches as-is. Vars: `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `o`=abortSignal, `s`=the sixth options parameter, `i`=the boolean the suggestions filter ORs into its `allowManagedPermissionRulesOnly` test, `a`=the filtered suggestions, `c`=the `result` field of the `sendRequest` response. The only change inside the method is the leading term of the suggestions filter, where the helper went `r.some(iWe)`→`r.some(bVe)`, and that term sits outside the `from` string. The guard's inner channel local is still `f`, also outside the `from` string

The `fromCompactButton` flag is new in v2.1.334 and it changes both compact paths without moving either patch site. On the old-look path the input area's compact callback now reads `yn=()=>{...;n("/compact",[],!0)}`, so it passes `true` for the handler's third parameter and it returns early when `turnRunningOrQueued` is set and either the status is `compacting` or one of the last messages already matches `/^\/compact(\s|$)/`. Passing `true` makes the selection flag `!Ht||!Re&&sC(...)` reduce to `!Ht`, which is false for `/compact`, so no selection is sent. The attachments argument is still the `h` local that Feature 2 replaces with `[]`, so Feature 2 still applies on that path. On the new-look path the context-usage dialog's own Compact action now calls `e.send("/compact",void 0,!1,{kind:"human"},{fromCompactButton:!0})`, which still bypasses the submit handler, so neither Feature 2 nor Feature 3 touches it. The content builder turns the flag into `initiator:"compact-button"` on the outgoing message.

The chat view still gates the new look at one place, `...w()?{onShowContextUsage:(V)=>xt(V??!0)}:void 0`, where `w()` is `function w(){return Dfe??globalThis.document?.body.dataset.look==="new"}`. The wrapper `aVe` and the input area `xYe` both pass the prop through with an unconditional `...{onShowContextUsage:...}` spread, so the gate upstream is what decides which of the button's two `onClick` values runs.

The install directory held no `.backup` files, so v2.1.334 was a fresh install that this extension had not patched, and every string above was read off the installed files. Every `from` string appears exactly once and every `to` string was confirmed absent. All nine patches were then applied to copies of the installed files held in memory, `extension.js` was parsed with `vm.Script` and `webview/index.js` with `vm.SourceTextModule` to confirm the injected code is syntactically valid, the patched `package.json` was parsed as JSON and confirmed to carry all five renamed labels, each patch was re-run against the patched content to confirm none of them applies twice, and every patch was reversed to confirm all three files return byte-for-byte to their pristine contents.

Three `"Claude Code"` strings are left in the patched `package.json`, up from one in v2.1.333. `contributes.configuration.title` is the settings-page heading, and v2.1.334 added two commands that carry `"category": "Claude Code"`, `claude-vscode.quoteSelection` and `claude-vscode.askAboutSelection`. A command category is the prefix the command palette shows ahead of a command title, so none of the three is a panel label and Feature 5 does not cover them. The count will rise again if a later release adds more commands, so check what each remaining string is before treating a changed count as a missed label.

## [0.7.38] - 2026-12-01

Updated the Feature 2, Feature 3, and Feature 4 patch strings for Claude Code v2.1.333. Features 1 and 5 were unaffected, including both halves of every replacement string. This is the first release where three patches broke in the same version, after v2.1.327, v2.1.331, and v2.1.332 each broke two. Feature 2 broke on renames alone, Feature 3 broke on two renamed state setters inside the `onClick` arrow, and Feature 4 broke on a seventh parameter that pushed two locals onto new letters.

v2.1.333 keeps the single-letter-per-scope minifier introduced in v2.1.314 and grows the webview bundle back. The pristine `webview/index.js` is 2634460 bytes on 558 lines, up from 1789813 bytes on 350 lines in v2.1.332. `webview/math.js` is 302366 bytes and `webview/monaco.js` is 3488839 bytes, so both are still split out and the growth is inside `index.js`. The pristine `extension.js` is 3659461 bytes, up from 3287983. `webview/index.js` still contains `import.meta`, so it still parses as an ES module and not as a classic script. Five component names moved and none of them appears in a patch string. The main chat view is `ree` (was `tde`), the compact button component is `e7t` (was `kFe`) inside the wrapper `wDe` (was `vle`), and the selection chip is `u7t` (was `EFe`) with its label helper `c7t` (was `SFe`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `e`, so the v0.7.24 strings match as-is. `send(e,t,n,o,r)` also kept all five parameter letters
- Feature 2: the handler keeps the v2.1.331 shape, where isSlashCommand comes from a trim local plus a validity check, and every identifier in the send call was renamed. The assignment now reads `let q=V.trim(),ce=q.startsWith("/")&&!$L(q)`, so the helper that rejects an invalid command name is `$L` (was `Q0`) and it calls `mQe` (was `Ahe`) for the leading slash and `hQe` (was `Ohe`) for the command name. The command text is the handler's callback argument `V` (was `T`), the attachments local is `g` (was `h`), the selection flag is `Te` (was `Ue`), the inline-pastes local is `Oe` (was `Me`), and the scroll callback is `jn()` (was `Bn()`). The attachments local is still bound at the top of the chat view as `g=e.composerAttachments.value`. isSlashCommand is `ce`, its `ce=q.startsWith("/")&&!$L(q)` assignment appears once in the bundle and is declared 2511 bytes before the send inside the handler `fn=ke(async(V,H=[])=>{try{VX();`, and the selection flag negates that same name 196 bytes before the send in `let Te=!ce||$E(e.drawnClaudeConfig.value?.commands,V)`, which proves `ce` is in scope at the patch site. The selection-flag helper is `$E` (was `uA`) and does not appear in a patch string. The new `from` string is `await e.send(V,g,Te,{kind:"human"},{inlinePastes:Oe}),jn()` and the new `to` string is `await e.send(V,ce?[]:g,Te,{kind:"human"},{inlinePastes:Oe}),jn()`. The handler's `catch(q)` shadows the trimmed-text local rather than isSlashCommand or the selection flag, so the `from` string matches the full send call for uniqueness instead. `kind:"human"` appears four times in the bundle, and the three hits outside the handler are the `/effort` retry loop, the `/fast` action, and a `send` callback on the session's `firstTasks` object that passes `{expandMentions:!1}`
- Feature 3: the component was renamed `kFe`→`e7t`, and its props are unchanged at `{percentageUsed:e,onCompact:t,onShowContextUsage:n,buttonClassName:o}`, so `onCompact` is still `t` and both halves of the `to` string keep calling `t()`. The `click to compact` text is still in the button's `"aria-label"`. What broke is the `onClick` arrow body. Both state pairs were reassigned to `let[r,a]=A(!1),[i,s]=A(!1)`, where `a` is now the hover setter and `s` is the focus-visible setter, so the arrow reads `onClick:()=>{s(!1),t()}` where v2.1.332 had `a(!1)`. The new `from` string is `click to compact\`,onClick:()=>{s(!1),t()}` and the new `to` string keeps the `s(!1)` call so the focus ring still clears on click. The dialog local stays `_d`, because the component's sibling callbacks take `c` and declare `u` and `p` and nothing in it is named `_d`
- Feature 4: `requestToolPermission` gained a seventh parameter and now reads `requestToolPermission(e,t,n,r,o,s,i)`. All six existing parameters kept their letters and their roles, so `t` is still toolName and `n` is still inputs and the injected check reads the same two letters. The new `i` is a boolean the suggestions filter ORs into its `allowManagedPermissionRulesOnly` test, and taking that letter moved the filtered-suggestions local to `a` (was `i`) and the `sendRequest` result local to `c` (was `l`). The filter also gained a leading `r.some(iWe)||` term, so the whole statement reads `let a=r.some(iWe)||r.some((f)=>f.type==="addRules")&&(i||this.cachedClaudeSettings?.sources.find((f)=>f.source==="policySettings")?.settings.allowManagedPermissionRulesOnly===!0)?[]:r,c=(await this.sendRequest(...)).result;`. The `from` string is still the second declarator alone, `,c=(await this.sendRequest(e,{type:"tool_permission_request",toolName:t,inputs:n,suggestions:a,...s},o)).result;`, and the `to` string replaces the leading comma with a `;` to end the `let a` statement, inserts the allow/deny check, and reopens the declaration as `let c=`. The Chrome-MCP guard's inner channel local is still `f`, outside the `from` string

v2.1.333 gave the compact button a second `onClick`, which changes what Feature 3 covers. The base `onClick` is followed by a `...n?{...}:void 0` spread that declares its own `onClick` and overrides the base one whenever the `onShowContextUsage` prop is set. The chat view passes that prop down only under `...b()?{onShowContextUsage:(V)=>Je(V??!0)}:void 0`, where `b()` is the new-look gate `function b(){return Wae??globalThis.document?.body.dataset.look==="new"}`. So with the new look off the base `onClick` runs and Feature 3's dialog appears, and with the new look on the spread's handler runs instead and opens Claude Code's own context-usage dialog, whose Compact action calls `e.send("/compact",void 0,!1,{kind:"human"})` directly. Feature 2 does not apply on that second path either, because that call passes `void 0` for attachments and sends none. Feature 3 stays on the base `onClick`, which is the only one of the two that compacts on a single click.

Feature 4's injected locals were renamed so they cannot collide with the method's own letters. The arrow's parameter went `p`→`_p` and its command local went `c`→`_cmd`, because v2.1.333 declares `p` later in the same method and uses `c` for the `sendRequest` result. Both were only shadowed and neither was broken, and every injected binding is now `_`-prefixed, so the `to` string no longer has to be re-read for collisions when the minifier reshuffles letters.

The install directory held `.backup` files for all three target files, written by v0.7.37 of this extension when it patched the fresh v2.1.333 install on startup before these strings were updated. Features 1 and 5 applied on that run and Features 2, 3, and 4 did not, so the backups are the pristine v2.1.333 files and every string above was checked against the backups rather than the installed files. Every `from` string appears exactly once and every `to` string was confirmed absent. All nine patches were then applied to copies of the backups held in memory, `extension.js` was parsed with `vm.Script` and `webview/index.js` with `vm.SourceTextModule` to confirm the injected code is syntactically valid, the patched `package.json` was parsed as JSON and confirmed to carry all five renamed labels, each patch was re-run against the patched content to confirm none of them applies twice, and every patch was reversed to confirm all three files return byte-for-byte to their pristine contents. The one `"Claude Code"` left in the patched `package.json` is `contributes.configuration.title`, which is the settings-page heading and not a panel label.

## [0.7.37] - 2026-11-25

Updated the Feature 2 and Feature 3 patch strings for Claude Code v2.1.332. Features 1, 4, and 5 were unaffected, including both halves of every replacement string. This is the third release where two patches broke in the same version, after v2.1.327 and v2.1.331. Feature 2 broke on renames alone and its shape is unchanged. Feature 3 broke on a restructured button, and it is the first time that site has moved since v2.1.138.

v2.1.332 splits the webview bundle again. The pristine `webview/index.js` is 1789813 bytes on 350 lines, down from 2061339 bytes on 603 lines in v2.1.331, and the install directory now also holds `webview/math.js` at 302080 bytes alongside `webview/monaco.js`, which grew to 3486715 bytes. The pristine `extension.js` is 3287983 bytes. `webview/index.js` still contains `import.meta`, so it still parses as an ES module and not as a classic script. The bundle keeps the single-letter-per-scope minifier introduced in v2.1.314. Four component names moved and none of them appears in a patch string. The main chat view is `tde` (was `Pme`), the compact button component is `kFe` (was `iWe`) inside the wrapper `vle` (was `nfe`), and the selection chip is `EFe` (was `lWe`) with its label helper `SFe` (was `aWe`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `e`, so the v0.7.24 strings match as-is
- Feature 2: the handler keeps the v2.1.331 shape, where isSlashCommand comes from a trim local plus a validity check, and every identifier in the send call was renamed. The assignment now reads `let ee=T.trim(),he=ee.startsWith("/")&&!Q0(ee)`, so the helper that rejects an invalid command name is `Q0` (was `wk`) and it calls `Ahe` (was `gbe`) for the leading slash and `Ohe` (was `ybe`) for the command name. The command text is the handler's callback argument `T` (was `q`), the attachments local is `h` (was `g`), the selection flag is `Ue` (was `on`), the inline-pastes local is `Me` (was `_t`), and the scroll callback is `Bn()` (was `en()`). The attachments local is still bound at the top of the chat view as `h=e.composerAttachments.value`. isSlashCommand is `he`, its `he=ee.startsWith("/")&&!Q0(ee)` assignment appears once in the bundle and is declared 2202 bytes before the send inside the handler `Be=ce(async(T,z=[])=>{try{B5();`, and the selection flag negates that same name 190 bytes before the send in `let Ue=!he||uA(e.drawnClaudeConfig.value?.commands,T)`, which proves `he` is in scope at the patch site. The selection-flag helper is `uA` (was `e3`) and does not appear in a patch string. The new `from` string is `await e.send(T,h,Ue,{kind:"human"},{inlinePastes:Me}),Bn()` and the new `to` string is `await e.send(T,he?[]:h,Ue,{kind:"human"},{inlinePastes:Me}),Bn()`. The handler's `catch(ee)` shadows the trimmed-text local rather than isSlashCommand or the selection flag, so the `from` string matches the full send call for uniqueness instead. `kind:"human"` appears four times in the bundle, and the three hits outside the handler are the `/effort` retry loop, the `/fast` action, and a `send` callback on the session's `firstTasks` object that passes `{expandMentions:!1}`
- Feature 3: the compact button was restructured in three ways, and the `from` string broke on all three. The component gained an `onShowContextUsage` prop, so its props are now `{percentageUsed:e,onCompact:t,onShowContextUsage:n,buttonClassName:o}` and `buttonClassName` moved from `n` to `o`. `onCompact` is still `t`. The `click to compact` text moved out of the button's `title` attribute and into its `"aria-label"`. And `onClick` is no longer a bare reference to the `onCompact` prop. It now reads `onClick:()=>{a(!1),t()}`, where `a` is the setter for the component's focus-visible state `s` from `let[r,i]=_(!1),[s,a]=_(!1)`, so clicking clears the focus ring before compacting. A `,...void 0,` also sits between `onClick` and `onMouseEnter`, so the old `from` string could not have matched even with the right `onClick` body. The new `from` string ends at the `onClick` arrow and leaves that spread outside it: `click to compact\`,onClick:()=>{a(!1),t()}`. The new `to` string keeps the `a(!1)` call, so the focus ring still clears on click, and calls `t()` only from the dialog's confirm branch. The dialog's local was renamed `d`→`_d`, because `d` is now the parameter name of the sibling `onFocus` and `onKeyDown` callbacks in the same component; the rename is not required, since the local is a `const` inside its own arrow body, and it keeps the two uses of the letter from reading as one
- Feature 4: `requestToolPermission(e,t,n,r,o,s)` kept all six parameter positions, every parameter letter, the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard, and the v2.1.331 tail shape, so the v0.7.36 string matches as-is. Vars: `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `i`=the filtered suggestions, `o`=abortSignal, `s`=the sixth options parameter, `l`=the `result` field of the `sendRequest` response. The guard's inner channel local is `f`, which sits outside the `from` string. The method body is byte-for-byte identical to v2.1.331 from the signature through the end of the `from` string

The Feature 3 `from` string now carries executable code rather than a single identifier, which is a new failure mode for that patch. Through v2.1.331 the string was `click to compact\`,onClick:<onCompact prop>,onMouseEnter:` and the only thing in it that could change was the prop letter. From v2.1.332 the `onClick` body can change without the prop letter changing, so the string has to be read off the button on each release instead of checked for a renamed prop. The `,...void 0,` that follows the arrow is left outside the string for the same reason, since it is a minifier artifact that can appear or disappear on its own.

The install directory held no `.backup` files, because v2.1.332 was a fresh install that no version of this extension had patched, so the installed files are the pristine v2.1.332 files and every string was checked against them directly. Every `from` string appears exactly once and every `to` string was confirmed absent. All nine patches were then applied to copies of the installed files held in memory, `extension.js` was parsed with `vm.Script` and `webview/index.js` with `vm.SourceTextModule` to confirm the injected code is syntactically valid, the patched `package.json` was parsed as JSON and confirmed to carry all five renamed labels with no `"Claude Code"` label left over, each patch was re-run against the patched content to confirm none of them applies twice, and every patch was reversed to confirm all three files return byte-for-byte to their pristine contents.

## [0.7.36] - 2026-11-24

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.331. Features 1, 3, and 5 were unaffected, including both halves of every replacement string. v2.1.327 was the last release before this one where two patches broke in the same version. Each of the two breaks here comes from a restructured statement, and the notes below say which statement.

v2.1.331 splits the webview bundle. The pristine `webview/index.js` is 2061339 bytes on 603 lines, down from 6102645 bytes in v2.1.330, and the install directory now also holds `webview/monaco.js` at 3475976 bytes. The pristine `extension.js` is 3294568 bytes. `webview/index.js` now contains `import.meta`, so it parses as an ES module and no longer parses as a classic script. The bundle keeps the single-letter-per-scope minifier introduced in v2.1.314. Four component names moved and none of them appears in a patch string. The main chat view is `Pme` (was `_Ht`), the compact button component is `iWe` (was `jzn`) inside the wrapper `nfe` (was `jBt`), and the selection chip is `lWe` (was `Gzn`) with its label helper `aWe` (was `Kzn`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `e`, so the v0.7.24 strings match as-is. `send()` kept all five parameter positions and renamed its fourth and fifth parameters from `i` and `o` to `o` and `r`, which does not appear in a patch string
- Feature 2: the handler stopped deriving isSlashCommand from a single expression. Through v2.1.330 it read `let <name>=<commandText>.trim().startsWith("/")`, and v2.1.331 splits it into `let Ne=q.trim(),Qe=Ne.startsWith("/")&&!wk(Ne)`, where `wk` returns true when the text starts with `/` but the command name does not match `/^[a-zA-Z0-9_][a-zA-Z0-9:_-]*$/`. So `Qe` is true only for a valid-looking slash command, where the old local was true for any text starting with `/`. `.trim().startsWith("/")` appears twice in the bundle and both hits are inside the helper `gbe`, not in the handler, so the old anchor no longer locates the local. Every identifier in the send call was also renamed. The command text is the handler's callback argument `q` (was `pe`), the attachments local is `g` (was `p`), the selection flag is `on` (was `$e`), the inline-pastes local is `_t` (was `Pt`), and the scroll callback is `en()` (was `qe()`). The attachments local is still bound at the top of the chat view as `g=e.composerAttachments.value`. isSlashCommand is `Qe`, its `Qe=Ne.startsWith("/")&&!wk(Ne)` assignment appears once in the bundle and is declared 2191 bytes before the send inside the handler `pn=we(async(q,Se=[])=>{try{C8();`, and the selection flag negates that same name 192 bytes before the send in `let on=!Qe||e3(e.drawnClaudeConfig.value?.commands,q)`, which proves `Qe` is in scope at the patch site. The new `from` string is `await e.send(q,g,on,{kind:"human"},{inlinePastes:_t}),en()` and the new `to` string is `await e.send(q,Qe?[]:g,on,{kind:"human"},{inlinePastes:_t}),en()`. The handler's `catch(Ne)` shadows the trimmed-text local rather than isSlashCommand or the selection flag, so the `from` string matches the full send call for uniqueness instead. `kind:"human"` appears four times in the bundle, and the three hits outside the handler are the `/effort` retry loop, the `/fast` action, and a `send` callback on the session's `firstTasks` object that passes `{expandMentions:!1}`
- Feature 3: the compact button component was renamed `jzn`→`iWe`, but its props are still `{percentageUsed:e,onCompact:t,buttonClassName:n}`, so `onCompact` is still `t` and both halves of the `to` string match as-is. The wrapper `nfe` renamed its own `onCompact` prop from `i` to `o`, which sits outside the patch site
- Feature 4: `requestToolPermission(e,t,n,r,o,s)` kept all six parameter positions and every parameter letter, so `n` is still inputs and `t` is still toolName and the injected check reads the same two letters. The tail was restructured. v2.1.331 adds a filtered-suggestions local and folds it into the same `let` statement as the `sendRequest` result, so the method now reads `let i=r.some((f)=>f.type==="addRules")&&this.cachedClaudeSettings?.sources.find((f)=>f.source==="policySettings")?.settings.allowManagedPermissionRulesOnly===!0?[]:r,l=(await this.sendRequest(...)).result;`. The `sendRequest` payload passes `suggestions:i` instead of `suggestions:r`, the result local is `l` (was `a`), and the Chrome-MCP guard's inner channel local is `f` (was `p`) outside the `from` string

The Feature 4 `from` string no longer starts at the Chrome-MCP guard's `return{behavior:"allow",updatedInput:n}}`. That return is now separated from the `sendRequest` call by the `let i=...` filter, so anchoring there would pull the `allowManagedPermissionRulesOnly` expression into the `from` string. The `from` string is instead the second declarator alone, `,l=(await this.sendRequest(e,{type:"tool_permission_request",toolName:t,inputs:n,suggestions:i,...s},o)).result;`, and the `to` string replaces the leading comma with a `;` to end the `let i` statement, inserts the allow/deny check, and reopens the declaration as `let l=`. `tool_permission_request` appears once in `extension.js`, so the shortened string is still unique. The injected check runs before the permission request is sent to the UI, which is what Feature 4 needs, and `i` is computed before the check rather than after, which costs one filter over the suggestions list on an early return and changes no behavior.

The submit handler was renamed `Ot`→`pn` and its wrapper `at`→`we`, and the handler's second parameter went `pt`→`Se`. The handler also gained a `catch` that restores the attachments when the send throws, `catch(Ne){if(e.composerAttachments.value.length===0)e.composerAttachments.value=g}`, which reads the same attachments local the patch wraps. Each name in the send call was read off this bundle's handler rather than checked against the v2.1.330 map.

The install directory held no `.backup` files, because v2.1.331 was a fresh install that no version of this extension had patched, so the installed files are the pristine v2.1.331 files and every string was checked against them directly. Every `from` string appears exactly once and every `to` string was confirmed absent. All nine patches were then applied to copies of the installed files held in memory, `extension.js` was parsed with `vm.Script` and `webview/index.js` with `vm.SourceTextModule` to confirm the injected code is syntactically valid, the patched `package.json` was parsed as JSON and confirmed to carry all five renamed labels, each patch was re-run against the patched content to confirm none of them applies twice, and every patch was reversed to confirm all three files return byte-for-byte to their pristine contents. The pristine `webview/index.js` was also parsed both ways to confirm that its classic-script parse failure comes from the bundle format and not from the patches.

## [0.7.35] - 2026-11-23

Updated the Feature 2 patch string for Claude Code v2.1.330. Features 1, 3, 4, and 5 were unaffected, including both halves of every replacement string.

v2.1.330 keeps the single-letter-per-scope minifier introduced in v2.1.314, and the only change that affects a patch is a set of renames inside the Feature 2 send call. The pristine `webview/index.js` is 6102645 bytes and the pristine `extension.js` is 3291004 bytes. Four component names moved and none of them appears in a patch string. The main chat view is `_Ht` (was `kzt`), the compact button component is `jzn` (was `FBn`) inside the wrapper `jBt` (was `nBt`), and the selection chip is `Gzn` (was `HBn`) with its label helper `Kzn` (was `zBn`). The wrapper `jBt` also gained a `threshold` prop and returns no button while the usage percentage is at or below it, which does not touch the Feature 3 site inside `jzn`.

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `e`, so the v0.7.24 strings match as-is. `send(e,t,n,i,o)` also kept its parameter letters
- Feature 2: every identifier in the send call was renamed except the attachments local, and the patch shape is unchanged. The command text is the handler's callback argument `pe` (was `re`), the selection flag is `$e` (was `Nt`) from `let $e=!ce||QLt(e.drawnClaudeConfig.value?.commands,pe)`, the inline-pastes local is `Pt` (was `no`), built by `tKe(pe,pt)`, and the scroll callback is `qe()` (was `Ge()`). The attachments local is still bound at the top of the chat view as `p=e.composerAttachments.value`. isSlashCommand is `ce` (was `it`) from `let ce=pe.trim().startsWith("/")`, which appears once in the bundle, is declared 2189 bytes before the send inside the handler `Ot=at(async(pe,pt=[])=>{try{qRe();`, and the selection flag negates that same name 196 bytes before the send, which proves `ce` is in scope at the patch site. The new `from` string is `await e.send(pe,p,$e,{kind:"human"},{inlinePastes:Pt}),qe()` and the new `to` string is `await e.send(pe,ce?[]:p,$e,{kind:"human"},{inlinePastes:Pt}),qe()`. The handler's `catch(ce)` shadows `ce`, so the `from` string matches the full send call. `kind:"human"` appears four times in the bundle, and the three hits outside the handler are the `/effort` retry loop, the `/fast` action, and a `send` callback on the session's `firstTasks` object that passes `{expandMentions:!1}`
- Feature 3: the compact button component was renamed `FBn`→`jzn`, but its props are still `{percentageUsed:e,onCompact:t,buttonClassName:n}`, so `onCompact` is still `t` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission(e,t,n,r,o,s)` kept all six parameter positions, every parameter letter, the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard, and the v2.1.327 tail shape, so the v0.7.32 string matches as-is. Vars: `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `o`=abortSignal, `s`=the sixth options parameter, `a`=the `result` field of the `sendRequest` response. The guard's inner channel local is `p`, which sits outside the `from` string

The submit handler was renamed `zt`→`Ot` and its wrapper stayed `at`, and the handler's second parameter went `$e`→`pt`. In v2.1.329 `$e` was that second parameter, the paste list, and in v2.1.330 `$e` is the selection flag. Each name in the send call was read off this bundle's handler rather than checked against the v2.1.329 map.

The install directory held `.backup` files for all three target files, written by v0.7.33 of this extension against the v2.1.330 install, so the backups are the pristine v2.1.330 files. v0.7.34 was packaged by the watcher on its branch and merged into `main` before this release, but it was never installed. Every `from` string was checked against the backups and each appears exactly once, and every `to` string was confirmed absent. All nine patches were then applied to copies of the backups held in memory, both patched bundles were parsed with `vm.Script` to confirm the injected code is syntactically valid, the patched `package.json` was parsed as JSON and confirmed to carry all five renamed labels, each patch was re-run against the patched content to confirm none of them applies twice, and every patch was reversed to confirm all three files return byte-for-byte to their pristine contents.

## [0.7.34] - 2026-11-21

Updated the Feature 2 patch string for Claude Code v2.1.329. Features 1, 3, 4, and 5 were unaffected, including both halves of every replacement string.

v2.1.329 keeps the single-letter-per-scope minifier introduced in v2.1.314, and the only change that affects a patch is a set of renames inside the Feature 2 send call. The pristine `webview/index.js` is 6065558 bytes and the pristine `extension.js` is 3517093 bytes. Four component names moved and none of them appears in a patch string. The main chat view is `kzt` (was `qBt`), the compact button component is `FBn` (was `UFn`) inside the wrapper `nBt` (was `kFt`), and the selection chip is `HBn` (was `jFn`) with its label helper `zBn` (was `$Fn`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `e`, so the v0.7.24 strings match as-is. `send(e,t,n,i,o)` also kept its parameter letters
- Feature 2: every identifier in the send call was renamed except the attachments local, and the patch shape is unchanged. The command text is the handler's callback argument `re` (was `ne`), the selection flag is `Nt` (was `yt`) from `let Nt=!it||_Lt(e.drawnClaudeConfig.value?.commands,re)`, the inline-pastes local is `no` (was `Zn`), built by `Sqe(re,$e)`, and the scroll callback is `Ge()` (was `we()`). The attachments local is still bound at the top of the chat view as `p=e.composerAttachments.value`, which is the only binding in the send call that held its letter. isSlashCommand is `it` (was `ht`) from `let it=re.trim().startsWith("/")`, which appears once in the bundle, is declared 2050 bytes before the send inside the handler `zt=at(async(re,$e=[])=>{try{_Re();`, and the selection flag negates that same name 196 bytes before the send, which proves `it` is in scope at the patch site. The new `from` string is `await e.send(re,p,Nt,{kind:"human"},{inlinePastes:no}),Ge()` and the new `to` string is `await e.send(re,it?[]:p,Nt,{kind:"human"},{inlinePastes:no}),Ge()`. The handler's `catch(it)` shadows `it`, so the `from` string matches the full send call. `kind:"human"` appears three times in the bundle; the other two hits are the `/effort` retry loop and the `/fast` action
- Feature 3: the compact button component was renamed `UFn`→`FBn`, but its props are still `{percentageUsed:e,onCompact:t,buttonClassName:n}`, so `onCompact` is still `t` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission(e,t,n,r,o,s)` kept all six parameter positions, every parameter letter, the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard, and the v2.1.327 tail shape, so the v0.7.32 string matches as-is. The method still reads the `result` field off the `sendRequest` call inline as `let a=(await this.sendRequest(...)).result;`, and no stats helper is called. Vars: `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `o`=abortSignal, `s`=the sixth options parameter, `a`=the `result` field of the `sendRequest` response. The guard's inner channel local is `p`, which sits outside the `from` string

The submit handler and its wrapper were renamed `It`→`zt` and stayed `at`, and the handler's second parameter went `He`→`$e`. In v2.1.328 that second parameter was `He`, the letter that named isSlashCommand in v2.1.326, and isSlashCommand is now `it` while `He` appears nowhere in the handler. Each name in the send call was read off this bundle's handler rather than checked against the v2.1.328 map.

The renames in this release move four of the five send-call identifiers at once, which is a larger set than v2.1.328 moved and the same size as v2.1.327. The attachments local is the only one that has now held `p` across three consecutive releases, and it was still read off the chat view's own `p=e.composerAttachments.value` binding, because a letter that holds for three releases says nothing about the fourth.

The install directory held `.backup` files for all three target files, written by v0.7.33 of this extension against the v2.1.329 install, so the backups are the pristine v2.1.329 files. Every `from` string was checked against the backups and each appears exactly once, and every `to` string was confirmed absent. All nine patches were then applied to copies of the backups held in memory, both patched bundles were parsed with `vm.Script` to confirm the injected code is syntactically valid, the patched `package.json` was parsed as JSON and confirmed to carry all five renamed labels, each patch was re-run against the patched content to confirm none of them applies twice, and every patch was reversed to confirm all three files return byte-for-byte to their pristine contents.

Claude Code v2.1.330 was installed while this release was being prepared, and every string above was checked against the v2.1.329 install only, so v2.1.330 is not covered by this release.

## [0.7.33] - 2026-11-19

Updated the Feature 2 patch string for Claude Code v2.1.328. Features 1, 3, 4, and 5 were unaffected, including both halves of every replacement string.

v2.1.328 keeps the single-letter-per-scope minifier introduced in v2.1.314, and the only change that affects a patch is a pair of renames inside the Feature 2 send call. `webview/index.js` is 6052580 bytes and `extension.js` is 3529191 bytes. Three component names moved and none of them appears in a patch string. The main chat view is `qBt` (was `uzt`), the compact button component is `UFn` (was `LBn`) inside the wrapper `kFt` (was `$Ft`), and the selection chip is `jFn` (was `NBn`) with its label helper `$Fn` (was `ABn`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `e`, so the v0.7.24 strings match as-is. `send(e,t,n,i,o)` also kept its parameter letters
- Feature 2: two identifiers in the send call were renamed and the rest held their letters. The selection flag is `yt` (was `xt`) from `let yt=!ht||cLt(e.drawnClaudeConfig.value?.commands,ne)`, and the inline-pastes local is `Zn` (was `Gn`), built by `pqe(ne,He)`. The command text is still the handler's callback argument `ne`, the scroll callback is still `we()`, and the attachments local is still bound at the top of the chat view as `p=e.composerAttachments.value`. isSlashCommand is still `ht` from `let ht=ne.trim().startsWith("/")`, declared 2050 bytes before the send inside the handler `It=at(async(ne,He=[])=>{try{lRe();`, and the selection flag negates that same name 196 bytes before the send, which proves `ht` is in scope at the patch site. The new `from` string is `await e.send(ne,p,yt,{kind:"human"},{inlinePastes:Zn}),we()` and the new `to` string is `await e.send(ne,ht?[]:p,yt,{kind:"human"},{inlinePastes:Zn}),we()`. The handler's `catch(ht)` shadows `ht`, so the `from` string matches the full send call. `kind:"human"` appears three times in the bundle; the other two hits are the `/effort` retry loop and the `/fast` action
- Feature 3: the compact button component was renamed `LBn`→`UFn`, but its props are still `{percentageUsed:e,onCompact:t,buttonClassName:n}`, so `onCompact` is still `t` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission(e,t,n,r,o,s)` kept all six parameter positions, every parameter letter, the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard, and the v2.1.327 tail shape, so the v0.7.32 string matches as-is. The method still reads the `result` field off the `sendRequest` call inline as `let a=(await this.sendRequest(...)).result;`, and no stats helper is called. Vars: `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `o`=abortSignal, `s`=the sixth options parameter, `a`=the `result` field of the `sendRequest` response. The guard's inner channel local is `p`, which sits outside the `from` string

The second parameter of the submit handler went `We`→`He`, which matters because `He` named isSlashCommand in v2.1.326. The letter is now the handler's paste-list argument instead, and isSlashCommand is `ht`. A letter that held one role two releases ago can come back holding a different one, so each name in the send call was read off this bundle's handler rather than checked against an older map.

This is the first release since v2.1.325 where the Feature 2 `from` string went stale on a rename of only the two locals that are not the command text or the attachments. isSlashCommand is the one name in the patch that appears only in the `to` string, so the health check cannot report it stale on its own. Here it kept its letter, and the `from` string changed for other reasons and flagged the patch anyway. It was still derived from its `let ht=ne.trim().startsWith("/")` assignment, which appears once in the bundle, and confirmed in scope by the selection flag negating that same name just before the send.

The install directory held no `.backup` files, so the installed files were pristine. Every `from` string was checked against them directly and each appears exactly once, and every `to` string was confirmed absent. All nine patches were then applied to copies of the pristine files outside the repo, both patched bundles were parsed with `vm.Script` to confirm the injected code is syntactically valid, the patched `package.json` was parsed as JSON and confirmed to carry all five renamed labels, each patch was re-run against the patched content to confirm none of them applies twice, and every patch was reversed to confirm all three files return byte-for-byte to their pristine contents.

## [0.7.32] - 2026-11-18

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.327. Features 1, 3, and 5 were unaffected, including both halves of the Feature 1 and Feature 3 replacement strings.

v2.1.327 keeps the single-letter-per-scope minifier introduced in v2.1.314. `webview/index.js` is 6059649 bytes and `extension.js` is 3604346 bytes. Three component names moved and none of them appears in a patch string. The main chat view is `uzt` (was `fzt`), the compact button component is `LBn` (was `UBn`) inside the wrapper `$Ft`, which kept its name, and the selection chip is `NBn` (was `jBn`) with its label helper `ABn` (was `$Bn`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `e`, so the v0.7.24 strings match as-is. `send(e,t,n,i,o)` also kept its parameter letters
- Feature 2: the attachments local is still bound at the top of the chat view as `p=e.composerAttachments.value`, and the handler still clears the signal by assigning `[]`, so the patch shape is unchanged. Every other identifier in the send call was renamed. The command text is the handler's callback argument `ne` (was `W`), the selection flag is `xt` (was `vt`) from `let xt=!ht||pLt(e.drawnClaudeConfig.value?.commands,ne)`, the inline-pastes local is `Gn` (was `On`), built by `Cqe(ne,We)`, and the scroll callback is still `we()`. isSlashCommand is `ht` (was `He`) from `let ht=ne.trim().startsWith("/")`, declared 2041 bytes before the send inside the handler `It=at(async(ne,We=[])=>{try{`, where the handler was `Ue` and its wrapper was `st` in v2.1.326. The selection flag negates that same name 196 bytes before the send, which proves `ht` is in scope at the patch site. The new `from` string is `await e.send(ne,p,xt,{kind:"human"},{inlinePastes:Gn}),we()` and the new `to` string is `await e.send(ne,ht?[]:p,xt,{kind:"human"},{inlinePastes:Gn}),we()`. The handler's `catch(ht)` shadows `ht`, so the `from` string matches the full send call. `kind:"human"` appears three times in the bundle; the other two hits are the `/effort` retry loop and the `/fast` action
- Feature 3: the compact button component was renamed `UBn`→`LBn`, but its props are still `{percentageUsed:e,onCompact:t,buttonClassName:n}`, so `onCompact` is still `t` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission(e,t,n,r,o,s)` kept all six parameter positions, every parameter letter, and the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard, and the tail of the method changed shape. The stats-helper call is gone, and the method no longer binds the whole `sendRequest` response to a local, because it reads the `result` field off the call inline. The function now reads `return{behavior:"allow",updatedInput:n}}let a=(await this.sendRequest(e,{type:"tool_permission_request",toolName:t,inputs:n,suggestions:r,...s},o)).result;if(a.behavior!=="allow"||a.updatedPermissions===void 0)return a;`. Vars: `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `o`=abortSignal, `s`=the sixth options parameter, `a`=the `result` field of the `sendRequest` response. The guard's inner channel local is `p`, which sits outside the `from` string. The injection site is unchanged, immediately after the Chrome-MCP early return, and the `from` string now ends at the `let a=...;` statement instead of at a stats call. It stays unique because `tool_permission_request` appears once in `extension.js`

This is the first structural change to the Feature 4 site since v2.1.296, and it removes the thing the `from` string had ended at since v2.1.263. From v2.1.263 through v2.1.326 the `from` string stopped at the stats call because the stats call was no longer part of a `return` and an updatedPermissions block followed it. In v2.1.327 there is no stats call to stop at, so the `from` string stops at the `let a=...;` statement, which is the full statement before the `if` that the updatedPermissions block hangs off.

The name `bZe` is still present in `extension.js` in v2.1.327 and no longer refers to the stats helper. It is now the numeric constant `1e4`, used as the millisecond timeout for an output-style reload, and it appears three times. A `from` string carried over from v0.7.31 matched nothing, because the call text `bZe(t,i);` is absent, so the health check reported Feature 4 as broken rather than patching the wrong code. This is the reuse CLAUDE.md warns about under Feature 4, where a name the stats helper held in an earlier release is taken by an unrelated binding, which is why the site is located from the `tool_permission_request` literal and the parameter list rather than from the helper name.

Every identifier in the Feature 2 send call changed again, and the attachments local `p` is the only one that held its letter. The command text, the selection flag, and the inline-pastes local were `W`, `vt`, and `On` in v2.1.326 and are `ne`, `xt`, and `Gn` now. isSlashCommand went `He`→`ht`. It appears only in the `to` string, so the health check cannot report it stale on its own, and here the `from` string changed as well and flagged the patch regardless. It was derived from its `let ht=ne.trim().startsWith("/")` assignment and confirmed in scope by the selection flag negating that same name just before the send.

The install directory held `.backup` files for all three target files, written by v0.7.31 of this extension against the v2.1.327 install, so the backups are the pristine v2.1.327 files. Every `from` string was checked against the backups and each appears exactly once, and every `to` string is absent. All nine patches were then applied to copies of the backups outside the repo, both patched bundles were parsed with `vm.Script` to confirm the injected code is syntactically valid, the patched `package.json` was parsed as JSON, and each patch was re-run against the patched content to confirm none of them applies twice.

## [0.7.31] - 2026-11-17

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.326. Features 1, 3, and 5 were unaffected, including both halves of the Feature 1 and Feature 3 replacement strings.

v2.1.326 keeps the single-letter-per-scope minifier introduced in v2.1.314, and every change that affects a patch is a rename. `webview/index.js` is 6066951 bytes and `extension.js` is 3624861 bytes. Three component names moved and none of them appears in a patch string: the main chat view is `fzt` (was `VBt`), the compact button component is `UBn` (was `KFn`) inside the wrapper `$Ft` (was `vFt`), and the selection chip is `jBn` (was `YFn`) with its label helper `$Bn` (was `ZFn`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `e`, so the v0.7.24 strings match as-is. `send(e,t,n,i,o)` also kept its parameter letters
- Feature 2: the attachments local is still bound at the top of the chat view as `p=e.composerAttachments.value`, and the handler still clears the signal by assigning `[]`, so the patch shape is unchanged. Every other identifier in the send call was renamed. The command text is the handler's callback argument `W` (was `te`), the selection flag is `vt` (was `Ct`) from `let vt=!He||hTt(e.drawnClaudeConfig.value?.commands,W)`, the inline-pastes local is `On` (was `yn`), built by `Sqe(W,_e)`, and the scroll callback is still `we()`. isSlashCommand is `He` (was `et`) from `let He=W.trim().startsWith("/")`, declared 2038 bytes before the send inside the handler `Ue=st(async(W,_e=[])=>{try{`, and the selection flag negates that same name just before the send, which proves `He` is in scope at the patch site. The new `from` string is `await e.send(W,p,vt,{kind:"human"},{inlinePastes:On}),we()` and the new `to` string is `await e.send(W,He?[]:p,vt,{kind:"human"},{inlinePastes:On}),we()`. The handler's `catch(He)` shadows `He`, so the `from` string matches the full send call. `kind:"human"` appears three times in the bundle; the other two hits are the `/effort` retry loop and the `/fast` action
- Feature 3: the compact button component was renamed `KFn`→`UBn`, but its props are still `{percentageUsed:e,onCompact:t,buttonClassName:n}`, so `onCompact` is still `t` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission(e,t,n,r,o,s)` kept all six parameter positions, the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard, and the v2.1.323 arrangement of the sixth options parameter and the response local, so `s` is the sixth options parameter and `i` is the `sendRequest` response. The only change inside the `from` string is the stats helper, renamed `kYe`→`bZe`. Vars: `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `o`=abortSignal, `s`=the sixth options parameter, `i`=response. The guard's inner channel local is `p`, which sits outside the `from` string. The function reads `return{behavior:"allow",updatedInput:n}}let i=await this.sendRequest(e,{type:"tool_permission_request",toolName:t,inputs:n,suggestions:r,...s},o);bZe(t,i);`. `bZe` appears twice in `extension.js`, once as the function definition and once as this call, and it tests its first argument against the edit-tool list `yZe` (was `xYe`)

Two of the Feature 2 names reverted to letters a two-releases-back bundle used. The command text and the selection flag held `W` and `vt` in v2.1.322, v2.1.323 moved them to `te` and `Ct`, v2.1.325 left them there, and v2.1.326 moved them back. The inline-pastes local did not follow that pattern: it was `Pn` in v2.1.322 and is `On` now. So the direction of a rename carries no information, a letter matching an older map is not evidence the map is current, and the names do not move as a group. Each one was read off the handler in this bundle.

isSlashCommand went `et`→`He`. It appears only in the `to` string, so the health check could not have reported it stale on its own, though here the `from` string changed too and flagged the patch regardless. It was derived from its `let He=W.trim().startsWith("/")` assignment and confirmed in scope by the selection flag negating that same name just before the send.

This is the third release since v2.1.314 where the Feature 4 parameter map is unchanged and only the stats-helper name moved, after v2.1.322 and v2.1.325. The parameter list and the response local were still read off the method body rather than carried over, because the helper name is the one thing in the `from` string the parameter list does not pin down.

The install directory held no `.backup` files, so the installed files were pristine. Every `from` string was checked against them directly and each appears exactly once, and every `to` string was confirmed absent. All nine patches were then applied to copies of the pristine files outside the repo, both patched bundles were parsed with `vm.Script` to confirm the injected code is syntactically valid, and the patched `package.json` was parsed as JSON.

## [0.7.30] - 2026-11-14

Updated the Feature 4 patch string for Claude Code v2.1.325. Features 1, 2, 3, and 5 were unaffected, including both halves of every replacement string.

v2.1.325 keeps the single-letter-per-scope minifier introduced in v2.1.314. `webview/index.js` is 6051176 bytes and `extension.js` is 3585827 bytes. Three component names moved and none of them appears in a patch string: the main chat view is `VBt` (was `BBt`), the compact button component is `KFn` (was `SOn`) inside the wrapper `vFt` (was `COt`), and the selection chip is `YFn` (was `IOn`) with its label helper `ZFn` (was `EOn`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `e`, so the v0.7.24 strings match as-is
- Feature 2: every identifier in the send call kept the letter it held in v2.1.323. The command text is still the handler's callback argument `te`, the selection flag is still `Ct`, the inline-pastes local is still `yn`, the scroll callback is still `we()`, and the attachments local is still bound at the top of the chat view as `p=e.composerAttachments.value`. isSlashCommand is still `et` from `let et=te.trim().startsWith("/")`, declared 2050 bytes before the send inside the handler `Ue=dt(async(te,ke=[])=>{try{`, and the selection flag negates that same name in `let Ct=!et||WLt(e.drawnClaudeConfig.value?.commands,te)`, which proves `et` is in scope at the patch site. The helpers around the site did move, `zLt`→`WLt` for the selection flag and `Qje`→`tqe` for the inline pastes, but neither appears in a patch string. `kind:"human"` appears three times in the bundle; the other two hits are the `/effort` retry loop and the `/fast` action
- Feature 3: the compact button component was renamed `SOn`→`KFn`, but its props are still `{percentageUsed:e,onCompact:t,buttonClassName:n}`, so `onCompact` is still `t` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission(e,t,n,r,o,s)` kept all six parameter positions, the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard, and the v2.1.323 arrangement of the sixth options parameter and the response local, so `s` is the sixth options parameter and `i` is the `sendRequest` response. The only change inside the `from` string is the stats helper, renamed `m7e`→`kYe`. Vars: `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `o`=abortSignal, `s`=the sixth options parameter, `i`=response. The guard's inner channel local is `p`, which sits outside the `from` string. The function reads `return{behavior:"allow",updatedInput:n}}let i=await this.sendRequest(e,{type:"tool_permission_request",toolName:t,inputs:n,suggestions:r,...s},o);kYe(t,i);`. `kYe` appears twice in `extension.js`, once as the function definition and once as this call, and it tests its first argument against the edit-tool list `xYe` (was `p7e`)

This is the second release since v2.1.314 where the Feature 4 parameter map is unchanged and only the stats-helper name moved, after v2.1.322. The parameter list and the response local were still read off the method body rather than carried over, because the helper name is the one thing in the `from` string the parameter list does not pin down.

Feature 2 went unchanged for the first time since v2.1.317. The isSlashCommand name was still derived from its `let` assignment rather than assumed, because it appears only in the `to` string and the health check cannot catch it going stale. `et` held this role in v2.1.319 and again in v2.1.323, and a name coming back after a gap is why the current name is matched against the current bundle instead of a map.

The install directory held no `.backup` files, so the installed files were pristine. Every `from` string was checked against them directly and each appears exactly once, and every `to` string was confirmed absent. All nine patches were then applied to copies of the pristine files outside the repo, both patched bundles were parsed with `vm.Script` to confirm the injected code is syntactically valid, and the patched `package.json` was parsed as JSON.

## [0.7.29] - 2026-11-13

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.323. Features 1, 3, and 5 were unaffected, including both halves of the Feature 1 and Feature 3 replacement strings.

v2.1.323 keeps the single-letter-per-scope minifier introduced in v2.1.314, and every change that affects a patch is a rename. `webview/index.js` is 6052738 bytes and `extension.js` is 3557498 bytes. The main chat view is `BBt` (was `bBt`), the compact button component is `SOn` (was `ZPn`) inside the wrapper `COt` (was `iOt`), and the selection chip is `IOn` (was `QPn`) with its label helper `EOn` (was `XPn`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `e`, so the v0.7.24 strings match as-is. `send(e,t,n,i,o)` also kept its parameter letters
- Feature 2: the attachments local is still bound at the top of the chat view as `p=e.composerAttachments.value`, and the handler still clears the signal by assigning `[]`, so the patch shape is unchanged. Every other identifier in the send call was renamed. The command text is the handler's callback argument `te` (was `W`), the selection flag is `Ct` (was `vt`) from `let Ct=!et||zLt(e.drawnClaudeConfig.value?.commands,te)`, the inline-pastes local is `yn` (was `Pn`), built by `Qje(te,ke)`, and the scroll callback is `we()`, which is the same letter pair it held in v2.1.322. isSlashCommand is `et` (was `ze`) from `let et=te.trim().startsWith("/")`, and the selection flag negates that same name 196 bytes before the send, which proves `et` is in scope at the patch site. The new `from` string is `await e.send(te,p,Ct,{kind:"human"},{inlinePastes:yn}),we()` and the new `to` string is `await e.send(te,et?[]:p,Ct,{kind:"human"},{inlinePastes:yn}),we()`. The handler's `catch(et)` shadows `et`, so the `from` string matches the full send call. `kind:"human"` appears three times in the bundle; the other two hits are the `/effort` retry loop and the `/fast` action
- Feature 3: the compact button component was renamed `ZPn`→`SOn`, but its props are still `{percentageUsed:e,onCompact:t,buttonClassName:n}`, so `onCompact` is still `t` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission(e,t,n,r,o,s)` kept all six parameter positions and the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard, and two things inside the `from` string changed. The sixth options parameter and the response local swapped letters again, so `s` is the sixth options parameter and `i` is the `sendRequest` response, the reverse of v2.1.319 and v2.1.322 and the same arrangement as v2.1.318. The stats helper was renamed `ZYe`→`m7e`. Vars: `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `o`=abortSignal, `s`=the sixth options parameter, `i`=response. The guard's inner channel local is `p`, which sits outside the `from` string. The function reads `return{behavior:"allow",updatedInput:n}}let i=await this.sendRequest(e,{type:"tool_permission_request",toolName:t,inputs:n,suggestions:r,...s},o);m7e(t,i);`. `m7e` appears twice in `extension.js`, once as the function definition and once as this call, and it tests its first argument against the edit-tool list `p7e` (was `qYe`)

This is the fourth time the sixth options parameter and the response local have traded roles, after `W`/`z` in v2.1.312, `s`/`i` in v2.1.318, and `i`/`s` in v2.1.319. Two releases held `i` and `s` in the v2.1.319 arrangement, and the third flipped them back, so a run of unchanged releases is not evidence the letters have settled. Both letters were read off the method body again rather than carried over.

The install directory held no `.backup` files, so the installed files were pristine. Every `from` string was checked against them directly and each appears exactly once, and every `to` string was confirmed absent. All nine patches were then applied to copies of the pristine files outside the repo, both patched bundles were parsed with `vm.Script` to confirm the injected code is syntactically valid, and the patched `package.json` was parsed as JSON.

## [0.7.28] - 2026-11-10

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.322. Features 1, 3, and 5 were unaffected, including both halves of the Feature 1 and Feature 3 replacement strings.

v2.1.322 keeps the single-letter-per-scope minifier introduced in v2.1.314, and every change that affects a patch is a rename. `webview/index.js` is 5.77 MB and `extension.js` is 3.41 MB. The main chat view is `bBt` (was `QFt`), the compact button component is `ZPn` (was `RPn`) inside the wrapper `iOt` (was `$Pt`), and the selection chip is `QPn` (was `DPn`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `e`, so the v0.7.24 strings match as-is
- Feature 2: the attachments local is still bound at the top of the chat view as `p=e.composerAttachments.value`, and the handler still clears the signal by assigning `[]`, so the patch shape is unchanged. Every other identifier in the send call was renamed. The command text is the handler's callback argument `W` (was `se`), the selection flag is `vt` (was `Rt`) from `let vt=!ze||_Lt(e.drawnClaudeConfig.value?.commands,W)`, the inline-pastes local is `Pn` (was `Ei`), built by `Pje(W,ve)`, and the scroll callback is `we()` (was `ye()`). isSlashCommand is `ze` (was `et`) from `let ze=W.trim().startsWith("/")`, and the selection flag negates that same name just before the send, which proves `ze` is in scope at the patch site. The new `from` string is `await e.send(W,p,vt,{kind:"human"},{inlinePastes:Pn}),we()` and the new `to` string is `await e.send(W,ze?[]:p,vt,{kind:"human"},{inlinePastes:Pn}),we()`. The handler's `catch(ze)` shadows `ze`, so the `from` string matches the full send call. `kind:"human"` appears three times in the bundle; the other two hits are the `/effort` retry loop and the `/fast` action
- Feature 3: the compact button component was renamed `RPn`→`ZPn`, but its props are still `{percentageUsed:e,onCompact:t,buttonClassName:n}`, so `onCompact` is still `t` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission(e,t,n,r,o,i)` kept all six parameter positions, every parameter letter, the response local `s`, and the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard. The sixth options parameter and the response local did not trade places this release, so `i` and `s` hold the same roles they held in v2.1.319. The only change inside the `from` string is the stats helper, renamed `PVe`→`ZYe`. Vars: `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `o`=abortSignal, `i`=the sixth options parameter, `s`=response. The guard's inner channel local is `p`, which sits outside the `from` string. The function reads `return{behavior:"allow",updatedInput:n}}let s=await this.sendRequest(e,{type:"tool_permission_request",toolName:t,inputs:n,suggestions:r,...i},o);ZYe(t,s);`. `ZYe` appears twice in `extension.js`, once as the function definition and once as this call, and it tests its first argument against the edit-tool list `qYe` (was `TVe`)

This is the first release since v2.1.314 where the Feature 4 parameter map is unchanged and only the stats-helper name moved. The parameter list and the response local were still read off the method body rather than carried over, because the helper name is the one thing in the `from` string the parameter list does not pin down.

The install directory held no `.backup` files when the strings were derived, so the installed files were pristine. Every `from` string was checked against them directly and each appears exactly once, and every `to` string was confirmed absent. All nine patches were then applied to copies of the pristine files outside the repo, both patched bundles were parsed with `vm.Script` to confirm the injected code is syntactically valid, and the patched `package.json` was parsed as JSON. Partway through the run the installed v0.7.27 extension activated and patched the install directory, which wrote the three `.backup` files, so every string was checked a second time against those backups and each `from` again appears exactly once with its `to` absent.

## [0.7.27] - 2026-11-07

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.319. Features 1, 3, and 5 were unaffected, including both halves of the Feature 1 and Feature 3 replacement strings.

v2.1.319 keeps the single-letter-per-scope minifier introduced in v2.1.314, and every change that affects a patch is a rename. `webview/index.js` is 5.76 MB and `extension.js` is 3.35 MB. The main chat view is `QFt` (was `wFt`), the compact button component is `RPn` (was `FMn`) inside the wrapper `$Pt` (was `gPt`), and the selection chip is `DPn` (was `HMn`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `e`, so the v0.7.24 strings match as-is
- Feature 2: the attachments local is still bound at the top of the chat view as `p=e.composerAttachments.value`, and the handler still clears the signal by assigning `[]`, so the patch shape is unchanged. Every other identifier in the send call was renamed. The command text is the handler's callback argument `se` (was `ie`), the selection flag is `Rt` (was `vt`) from `let Rt=!et||rLt(e.drawnClaudeConfig.value?.commands,se)`, the inline-pastes local is `Ei` (was `le`), built by `wje(se,Ue)`, and the scroll callback is `ye()` (was `xe()`). isSlashCommand is `et` (was `mt`) from `let et=se.trim().startsWith("/")`, and the selection flag negates that same name just before the send, which proves `et` is in scope at the patch site. The new `from` string is `await e.send(se,p,Rt,{kind:"human"},{inlinePastes:Ei}),ye()` and the new `to` string is `await e.send(se,et?[]:p,Rt,{kind:"human"},{inlinePastes:Ei}),ye()`. The handler's `catch(et)` shadows `et`, so the `from` string matches the full send call. `kind:"human"` appears three times in the bundle; the other two hits are the `/effort` retry loop and the `/fast` action
- Feature 3: the compact button component was renamed `FMn`→`RPn`, but its props are still `{percentageUsed:e,onCompact:t,buttonClassName:n}`, so `onCompact` is still `t` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission(e,t,n,r,o,i)` kept all six parameter positions and the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard, and two things inside the `from` string changed. The sixth options parameter and the response local swapped letters again, so `i` is back to being the sixth options parameter and `s` is back to being the `sendRequest` response, the same roles they held in v2.1.314 and v2.1.317 and the reverse of v2.1.318. The stats helper was renamed `z8e`→`PVe`. Vars: `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `o`=abortSignal, `i`=the sixth options parameter, `s`=response. The guard's inner channel local is `p`, which sits outside the `from` string. The function reads `return{behavior:"allow",updatedInput:n}}let s=await this.sendRequest(e,{type:"tool_permission_request",toolName:t,inputs:n,suggestions:r,...i},o);PVe(t,s);`. `PVe(` appears twice in `extension.js`, once as the function definition and once as this call, and `PVe` tests its first argument against the edit-tool list `TVe`

This is the third time the sixth options parameter and the response local have traded roles, after `W`/`z` in v2.1.312 and `s`/`i` in v2.1.318, and the first time a swap has been undone in the following release. So a swap does not stay swapped, and both letters have to be read off the method body on every release rather than carried over from the previous map.

The install directory held no `.backup` files, so the installed files were pristine. The changed Feature 2 and Feature 4 `from` strings were checked against them directly and each appears exactly once, as do the unchanged `from` strings for Features 1 and 3. Both new `to` strings were confirmed absent. All nine patches were then applied to copies of the pristine files outside the repo, and both patched bundles were parsed with `vm.Script` to confirm the injected code is syntactically valid.

## [0.7.26] - 2026-11-04

Updated the Feature 4 patch string and the Feature 2 replacement string for Claude Code v2.1.318. Features 1, 3, and 5 were unaffected, including both halves of the Feature 1 and Feature 3 replacement strings.

v2.1.318 keeps the single-letter-per-scope minifier introduced in v2.1.314, and every change that affects a patch is a rename. `webview/index.js` is 5.74 MB and `extension.js` is 3.33 MB. The main chat view is `wFt` (was `_Ft`), the compact button component is `FMn` (was `NMn`) inside the wrapper `gPt` (was `pPt`), and the selection chip is `HMn` (was `OMn`).

The health check reported Feature 2 as matching, because only its `to` string went stale. isSlashCommand was renamed `ft`→`mt`, and `ft` is declared nowhere in the v2.1.318 submit handler, so applying the carried-over `to` string would have injected a reference to an undeclared identifier into the send call. This is the failure mode recorded for v2.1.309, and it is why the isSlashCommand name is re-derived by hand on every release instead of being trusted when the health check passes.

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `e`, so the v0.7.24 strings match as-is
- Feature 2: the attachments local is still bound at the top of the chat view as `p=e.composerAttachments.value`, the command text is still its callback argument `ie`, the selection flag is still `vt`, the inline-pastes local is still `le`, and the scroll callback is still `xe()`, so the `from` string matches unchanged. isSlashCommand is `mt` (was `ft`) from `let mt=ie.trim().startsWith("/")`, which the selection flag `let vt=!mt||AIt(e.drawnClaudeConfig.value?.commands,ie)` negates just before the send, proving `mt` is in scope at the patch site. The new `to` string is `await e.send(ie,mt?[]:p,vt,{kind:"human"},{inlinePastes:le}),xe()`. The selection-flag helper is `AIt` (was `LIt`) and the inline-pastes helper is `ije(ie,Fe)` (was `eje(ie,Ne)`), and neither name appears in a patch string. The handler's `catch(mt)` shadows `mt`, so the `from` string matches the full send call. `kind:"human"` appears three times in the bundle; the other two hits are the `/effort` retry loop and the `/fast` action
- Feature 3: the compact button component was renamed `NMn`→`FMn`, but its props are still `{percentageUsed:e,onCompact:t,buttonClassName:n}`, so `onCompact` is still `t` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission(e,t,n,r,o,s)` kept all six parameter positions and the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard, and two things inside the `from` string changed. The sixth options parameter and the response local swapped letters, so `s` is now the sixth options parameter and `i` is now the `sendRequest` response, the reverse of v2.1.317. The stats helper was renamed `Zqe`→`z8e`. Vars: `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `o`=abortSignal, `s`=the sixth options parameter, `i`=response. The guard's inner channel local is `p`, which sits outside the `from` string. The function reads `return{behavior:"allow",updatedInput:n}}let i=await this.sendRequest(e,{type:"tool_permission_request",toolName:t,inputs:n,suggestions:r,...s},o);z8e(t,i);`. `z8e(` appears twice in `extension.js`, once as the function definition and once as this call, and `z8e` tests its first argument against the edit-tool list `B8e`

The swap of `s` and `i` is the second time two letters of `requestToolPermission` traded roles rather than one being renamed, after `W` and `z` in v2.1.312. Reading only the stats-helper name would again have produced a `from` string that looks correct and matches nothing, so the parameter list and the response local were both read off the method body.

The install directory held no `.backup` files, so the installed files were pristine. Every `from` string was checked against them directly and each appears exactly once, and every `to` string was confirmed absent. All nine patches were then applied to copies of the pristine files outside the repo, and both patched bundles were parsed with `vm.Script` to confirm the injected code is syntactically valid.

## [0.7.25] - 2026-11-03

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.317. Features 1, 3, and 5 were unaffected, including both halves of the Feature 1 and Feature 3 replacement strings.

v2.1.317 keeps the single-letter-per-scope minifier introduced in v2.1.314, and every change that affects a patch is a rename. `webview/index.js` is 6.03 MB and `extension.js` is 3.46 MB. The main chat view is `_Ft` (was `oFt`), the compact button component is `NMn` (was `cMn`) inside the wrapper `pPt` (was `QMt`), the selection chip is `OMn` (was `hMn`), and the footer that renders the chip is `fPt` (was `JMt`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `e`, so the v0.7.24 strings match as-is
- Feature 2: the attachments local is still bound at the top of the chat view as `p=e.composerAttachments.value`, and the handler still clears the signal by assigning `[]`, so the patch shape is unchanged. Every identifier inside the handler was renamed. The command text is its callback argument `ie` (was `me`), isSlashCommand is `ft` (was `ce`) from `let ft=ie.trim().startsWith("/")`, the selection flag is `vt` (was `Ae`) from `let vt=!ft||LIt(e.drawnClaudeConfig.value?.commands,ie)`, the inline-pastes local is `le` (was `oe`), built by `eje(ie,Ne)`, and the scroll callback is `xe()` (was `we()`). The new `from` string is `await e.send(ie,p,vt,{kind:"human"},{inlinePastes:le}),xe()`. The handler's `catch(ft)` shadows `ft`, so the `from` string matches the full send call. `kind:"human"` appears three times in the bundle; the other two hits are the `/effort` retry loop and the `/fast` action
- Feature 3: the compact button component was renamed `cMn`→`NMn`, but its props are still `{percentageUsed:e,onCompact:t,buttonClassName:n}`, so `onCompact` is still `t` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission` kept all six parameter positions, every parameter letter, and the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard. The guard's inner channel local is `p` (was a differently named local in v2.1.314), which sits outside the `from` string. The only change inside the `from` string is the stats helper, renamed `Y6e`→`Zqe`. Vars: `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `o`=abortSignal, `i`=the sixth options parameter, `s`=response. The function reads `return{behavior:"allow",updatedInput:n}}let s=await this.sendRequest(e,{type:"tool_permission_request",toolName:t,inputs:n,suggestions:r,...i},o);Zqe(t,s);`

The install directory held no `.backup` files, so the installed files were pristine. The changed Feature 2 and Feature 4 `from` strings were checked against them directly and each appears exactly once, as do the unchanged `from` strings for Features 1 and 3. The Feature 2 `to` string was confirmed not to appear, so the new isSlashCommand name was not already in the send call.

## [0.7.24] - 2026-10-30

Updated the Feature 1, 2, 3, and 4 patch strings for Claude Code v2.1.314. Feature 5 was unaffected.

v2.1.314 switched minifiers. Identifiers are now short single letters assigned in sequence per scope, `e`, `t`, `n`, `r`, `o`, `i`, `s`, instead of the `$`, `J`, `X`, `Y`, `Q`, `Z`, `W` style used since v2.1.245. Every webview and extension patch site changed as a result, so no name carries over from the v2.1.312 map. `webview/index.js` is 6.02 MB, `extension.js` is 3.38 MB, and the install directory held no `.backup` files, so every new string below was checked against the pristine installed files directly and appears exactly once.

- Feature 1: the main chat view component is `oFt`. `applySelectionUpdate`'s parameter is now `e`, so the tail reads `this.dismissedSelection=void 0,this.selection.value=e}dismissSelection(){`, and the patch appends `?.selectedText?e:void 0` to that assignment
- Feature 2: the attachments local is bound at the top of the chat view as `p=e.composerAttachments.value`. The submit handler's command-text argument is `me`, isSlashCommand is `ce` from `let ce=me.trim().startsWith("/")`, the selection flag is `Ae` from `let Ae=!ce||uIt(e.drawnClaudeConfig.value?.commands,me)`, the inline-pastes local is `oe`, and the scroll callback is `we()`. The site is now `await e.send(me,p,Ae,{kind:"human"},{inlinePastes:oe}),we()`
- Feature 3: the compact button component is `cMn` (wrapper `QMt`), and its `onCompact` prop is `t`, so the site is `click to compact\`,onClick:t,onMouseEnter:`. The dialog's confirm branch calls `t()`
- Feature 4: `requestToolPermission(e,t,n,r,o,i)` kept all six parameter positions. `e`=channelId, `t`=toolName, `n`=inputs, `r`=suggestions, `o`=abortSignal, `i`=the sixth options parameter, `s`=the `sendRequest` response, and the stats helper is `Y6e`. The `tool_permission_request` string itself now appears only once in `extension.js`, but the `from` string still ends at the `sendRequest`/stats-helper call rather than the function's close, matching the shape used since v2.1.263. The function reads `return{behavior:"allow",updatedInput:n}}let s=await this.sendRequest(e,{type:"tool_permission_request",toolName:t,inputs:n,suggestions:r,...i},o);Y6e(t,s);`

The selection chip is `hMn` (was `Vy5`) and the footer that renders it and passes through `onRemoveSelection` is `JMt` (was `xy0`). Neither name appears in a patch string.

## [0.7.23] - 2026-10-28

Updated the Feature 4 patch string for Claude Code v2.1.312. Features 1, 2, 3, and 5 were unaffected, including both halves of the Feature 2 and Feature 3 replacement strings.

v2.1.312 keeps the minifier from v2.1.245, and every change that affects a patch is a rename. `webview/index.js` is 5.75 MB. The main chat view is `mh0` (was `yh0`), the compact button component is `zy5` (was `sv5`) inside the wrapper `vy0` (was `Ty0`), the selection chip is `Vy5` (was `ev5`), and the footer that renders the chip is `xy0` (was `by0`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: both strings match unchanged, and every identifier in them was confirmed to have kept its role. The attachments local is still `B=$.composerAttachments.value`, the command text is still `K1`, isSlashCommand is still `q1` from `let q1=K1.trim().startsWith("/")`, the scroll callback is still `N1()`, and the inline-pastes local is still `Y1`, now built by `Wd1(K1,U0)` (was `ml1(K1,U0)`). The helper name is in neither string. The selection flag is still `k1`, but Claude Code changed how it is computed: it now reads `let k1=!q1||cT0($.drawnClaudeConfig.value?.commands,K1)` instead of `let k1=!q1`, so a custom slash command can carry the selection. That is a Claude Code behavior change and it does not affect the patch, because Feature 2 wraps the attachments argument and leaves the selection flag alone. It does mean the old check of reading `!q1` immediately before the send no longer confirms isSlashCommand is in scope, so confirm it from the `||` left operand instead
- Feature 3: the compact button component was renamed `sv5`→`zy5`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission` kept all six parameter positions and the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard, but two things inside the `from` string changed. The fifth and sixth letters swapped roles, so `z` is now the sixth options parameter and `W` is now the `sendRequest` response, the reverse of v2.1.311. The stats helper was renamed `Rs1`→`Ss1`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `z`=the sixth options parameter, `W`=response. The guard's inner channel local is `q` (was `H`), which sits outside the `from` string. `Ss1` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness. `Ss1` tests its first argument against the edit-tool list `ws1` (was `Os1`). `Rs1` is still in the file in three places as unrelated bindings, so a `from` string carried over on the helper name alone would have matched the wrong site

The swap of `W` and `z` is the first time two parameter letters of `requestToolPermission` traded roles rather than one being renamed. Reading only the stats-helper name would have produced a `from` string that still looks correct and matches nothing, so both the parameter list and the response local were read off the method body.

The install directory held no `.backup` files, so the installed files were pristine. The changed Feature 4 `from` string was checked against them directly and appears exactly once, as do the unchanged `from` strings for Features 1, 2, and 3.

## [0.7.22] - 2026-10-27

Updated the Feature 4 patch string for Claude Code v2.1.311. Features 1, 2, 3, and 5 were unaffected, including both halves of the Feature 2 and Feature 3 replacement strings.

v2.1.311 keeps the minifier from v2.1.245, and every change that affects a patch is a rename. `webview/index.js` is 6.02 MB. The main chat view is `yh0` (was `Yh0`), the compact button component is `sv5` (was `Gv5`) inside the wrapper `Ty0` (was `sv0`), the selection chip is `ev5` (was `Uv5`), and the footer that renders the chip is `by0` (was `tv0`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: both strings match unchanged, and every identifier in them was confirmed to have kept its role. The attachments local is still `B=$.composerAttachments.value`, the command text is still `K1`, isSlashCommand is still `q1` from `let q1=K1.trim().startsWith("/")`, the selection flag is still `k1=!q1` just before the send, the scroll callback is still `N1()`, and the inline-pastes local is still `Y1`, now built by `ml1(K1,U0)` (was `wl1(K1,U0)`). The helper name is in neither string
- Feature 3: the compact button component was renamed `Gv5`→`sv5`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission` kept all six parameter positions, every parameter letter, and the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard. The guard's inner channel local is `H` (was `q`), which sits outside the `from` string. The only change inside the `from` string is the stats helper, renamed `br1`→`Rs1`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=the sixth options parameter, `z`=response. `Rs1` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness. `Rs1` tests its first argument against the edit-tool list `Os1=["Edit","Write"]`. `br1` and `wr1` are both still in the file as unrelated helpers

The first auto-fix run for v2.1.311 was cut off by a system restart before it created its branch, and it left a scratch `chk.py` in the repo root. The watcher's retry then found the tree dirty and stopped. This update was made by hand. The new Feature 4 `from` string was checked against the clean `extension.js.backup` and appears exactly once.

The watcher no longer writes the state file when it aborts on a dirty tree. Before this change, the abort marked v2.1.311 as handled, so the watcher would not have retried after `chk.py` was removed. The headless prompt also tells Claude to keep scratch scripts under `$TMPDIR`.

## [0.7.21] - 2026-10-24

Updated the Feature 4 patch string for Claude Code v2.1.310. Features 1, 2, 3, and 5 were unaffected, including both halves of the Feature 2 and Feature 3 replacement strings.

v2.1.310 keeps the minifier from v2.1.245, and every change that affects a patch is a rename. `webview/index.js` is still 5.74 MB. The main chat view is `Yh0` (was `Zh0`), the compact button component is `Gv5` (was `zv5`) inside the wrapper `sv0` (was `iv0`), the selection chip is `Uv5` (was `Vv5`), and the footer that renders the chip is `tv0` (was `sv0`). The footer's v2.1.309 name is the compact wrapper's v2.1.310 name, so both were re-derived from their parameter lists rather than from the previous map.

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: both strings match unchanged, and every identifier in them was confirmed to have kept its role. The attachments local is still bound at the top of the chat view as `B=$.composerAttachments.value`, the submit handler is still `c1`, the command text is still its callback argument `K1`, isSlashCommand is still `q1` from `let q1=K1.trim().startsWith("/")`, the selection flag is still `k1=!q1` immediately before the send, the scroll callback is still `N1()`, and the inline-pastes local is still `Y1`, now built by `wl1(K1,U0)` (was `Rl1(K1,U0)`). The helper name is in neither string. isSlashCommand appears in the `to` string alone, so the health check cannot report it stale; it was read off the handler by hand, as it must be on every release
- Feature 3: the compact button component was renamed `zv5`→`Gv5`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission` kept all six parameter positions, every parameter letter, and the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard. The guard's inner channel local is still `q`, which sits outside the `from` string. The only change inside the `from` string is the stats helper, renamed `wr1`→`br1`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=the sixth options parameter, `z`=response. `br1` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness. `wr1` is also still present, and this release reassigned it to the list of edit-tool names that `br1` tests its first argument against, so a `from` string carried over on the helper name alone would have matched the wrong site. `sa1`, the helper's name two releases back, remains bound to `require("readline")`

The install directory held no `.backup` files, so the installed files were pristine. The changed Feature 4 `from` string was checked against them directly and appears exactly once, as do the unchanged `from` strings for Features 1, 2, and 3.

## [0.7.20] - 2026-10-23

Updated the Feature 4 patch string and the Feature 2 replacement string for Claude Code v2.1.309. Features 1, 3, and 5 were unaffected.

v2.1.309 keeps the minifier from v2.1.245, and every change that affects a patch is a rename. `webview/index.js` is 5.74 MB. The main chat view is `Zh0` (was `tx0`), the compact button component is `zv5` (was `$v5`) inside the wrapper `iv0` (was `lv0`), the selection chip is `Vv5` (was `Xv5`), and the footer that renders the chip is `sv0` (was `av0`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: the `from` string needed no change. The attachments local is still bound at the top of the chat view as `B=$.composerAttachments.value`, the submit handler is still `c1`, the command text is still its callback argument `K1`, the selection flag is still `k1`, the scroll callback is still `N1()`, and the inline-pastes local is still `Y1`, now built by `Rl1(K1,U0)` (was `Ml1(K1,U0)`). Only isSlashCommand was renamed, `V1`→`q1`, and it appears in the `to` string alone, so the `to` string changed to `await $.send(K1,q1?[]:B,k1,{kind:"human"},{inlinePastes:Y1}),N1()`. The health check reported Feature 2 as healthy because it tests for the presence of `from` or `to` and the `from` string still matched; the stale `to` string would have patched in a reference to `V1`, which the handler no longer declares. `q1` is declared once in the handler as `let q1=K1.trim().startsWith("/")`, and the selection flag reads `let k1=!q1` immediately before the send, which confirms it is in scope at the patch site. The handler's `catch(q1)` shadows the name, but that block sits after the send. The useCallback wrapper around the handler is now `K0`, a name that held isSlashCommand in v2.1.304
- Feature 3: the compact button component was renamed `$v5`→`zv5`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission` kept all six parameter positions, every parameter letter, and the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard. The guard's inner channel local is still `q`, which sits outside the `from` string. The only change inside the `from` string is the stats helper, renamed `sa1`→`wr1`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=the sixth options parameter, `z`=response. `wr1` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness. `sa1` is also still present in the file, now bound to `require("readline")`, which is a second reason the `from` string cannot rely on the helper name alone

The install directory held no `.backup` files, so the installed files were pristine. The changed Feature 4 `from` string was checked against them directly and appears exactly once, as does the unchanged Feature 2 `from` string.

## [0.7.19] - 2026-10-22

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.307. Features 1, 3, and 5 were unaffected.

v2.1.307 keeps the minifier from v2.1.245, and every change that affects a patch is a rename. `webview/index.js` is still 5.73 MB. The main chat view is `tx0` (was `ax0`), the compact button component is `$v5` (was `dC5`) inside the wrapper `lv0` (was `Sv0`), the selection chip is `Xv5` (was `iC5`), and the footer that renders the chip is `av0` (was `pv0`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: the attachments local is still bound at the top of the chat view as `B=$.composerAttachments.value`, and the handler still clears the signal by assigning `[]`, so the patch shape is unchanged. The submit handler is still `c1`, but every identifier inside it was renamed. The command text is its callback argument `K1` (was `Y1`), isSlashCommand is `V1` (was `K0`), the selection flag is `k1=!V1` (was `P0=!K0`), the scroll callback is `N1()` (was `M1()`), and the inline-pastes local is `Y1` (was `G1`), built by `Ml1(K1,U0)` (was `Al1(Y1,y1)`). The new `from` string is `await $.send(K1,B,k1,{kind:"human"},{inlinePastes:Y1}),N1()`. The handler's `catch(V1)` shadows `V1`, so the `from` string matches the full send call. Note that `Y1` moved roles this release: it named the command text in v2.1.306 and names the inline-pastes local in v2.1.307, so a `from` string carried over unchanged would not match
- Feature 3: the compact button component was renamed `dC5`→`$v5`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission` kept all six parameter positions, every parameter letter, and the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard. The guard's inner channel local is `q` (was `H`), which sits outside the `from` string. The only change inside the `from` string is the stats helper, renamed `ho1`→`sa1`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=the sixth options parameter, `z`=response. `sa1` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness. `ho1` is also still present in the file as an unrelated helper, which is a second reason the `from` string cannot rely on the helper name alone

The install directory held no `.backup` files, so the installed files were pristine. Each of the two changed `from` strings was checked against them directly and appears exactly once.

## [0.7.18] - 2026-10-21

Updated the Feature 4 patch string for Claude Code v2.1.306. Features 1, 2, 3, and 5 were unaffected.

v2.1.306 keeps the minifier from v2.1.245. `webview/index.js` is still 5.73 MB. The webview components were renamed, but none of those names appear in a patch string: the main chat view is `ax0` (was `cx0`), the compact button component is `dC5` (was `SC5`) inside the wrapper `Sv0` (was `yv0`), the selection chip is `iC5` (was `uC5`), and the footer that renders the chip is `pv0` (was `hv0`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: every identifier in the send call is unchanged. The submit handler is still `c1` and the command text is still its callback argument `Y1`, isSlashCommand is still `K0`, the selection flag is still `P0=!K0`, the scroll callback is still `M1()`, and the inline-pastes local is still `G1`, now built by `Al1(Y1,y1)` (was `Fl1(Y1,y1)`). The helper name is not in the patch string, so the `from` string `await $.send(Y1,B,P0,{kind:"human"},{inlinePastes:G1}),M1()` matches as-is
- Feature 3: the compact button component was renamed `SC5`→`dC5`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission` kept all six parameter positions, every parameter letter, and the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard. The only change is the stats helper, renamed `so1`→`ho1`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=the sixth options parameter, `z`=response. `ho1` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness. `so1`, `xo1`, and `Bo1`, the helper names from the three previous releases, are all still present in the file as unrelated helpers, which is a second reason the `from` string cannot rely on the helper name alone

The install directory held no `.backup` files, so the installed files were pristine. The changed `from` string was checked against them directly and appears exactly once.

## [0.7.17] - 2026-10-20

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.304. Features 1, 3, and 5 were unaffected.

v2.1.304 keeps the minifier from v2.1.245, and every change that affects a patch is a rename. The main chat view is `cx0` (was `oy0`), the compact button component is `SC5` (was `pf5`) inside the wrapper `yv0` (was `cC0`), the selection chip is `uC5` (was `cf5`), and the footer that renders the chip is `hv0` (was `dC0`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: the attachments local is still bound at the top of the chat view as `B=$.composerAttachments.value`, and the handler still clears the signal by assigning `[]`, so the patch shape is unchanged. The submit handler is `c1` (was `u1`) and the command text is its callback argument `Y1` (was `Q1`), isSlashCommand is `K0` (was `$0`), the selection flag is `P0=!K0` (was `h0`), the scroll callback is still `M1()`, and the inline-pastes local is still `G1`, built by `Fl1(Y1,y1)` (was `Uc1(Q1,p1)`). The `from` string is the send call alone: `await $.send(Y1,B,P0,{kind:"human"},{inlinePastes:G1}),M1()`. The handler's `catch(K0)` shadows `K0`, so the `from` string matches the full send call
- Feature 3: the compact button component was renamed `pf5`→`SC5`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission` kept all six parameter positions, every parameter letter, and the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard. The only change is the stats helper, renamed `xo1`→`so1`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=the sixth options parameter, `z`=response. `so1` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness. Both `xo1` and `Bo1`, the helper names from the two previous releases, are still present in the file as unrelated helpers, which is a second reason the `from` string cannot rely on the helper name alone

The install directory held no `.backup` files, so the installed files were pristine. Each of the two changed `from` strings was checked against them directly and appears exactly once.

## [0.7.16] - 2026-10-16

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.301. Features 1, 3, and 5 were unaffected.

v2.1.301 keeps the minifier from v2.1.245, and every change that affects a patch is a rename. `webview/index.js` grew from 4.8 MB to 6.0 MB. The main chat view is `oy0` (was `DE0`), the compact button component is `pf5` (was `RN5`) inside the wrapper `cC0` (was `qR0`), the selection chip is `cf5` (was `bN5`), and the footer that renders the chip is `dC0` (was `UR0`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: the attachments local is still bound at the top of the chat view as `B=$.composerAttachments.value`, and the handler still clears the signal by assigning `[]`, so the patch shape is unchanged. The submit handler is `u1` (was `C1`) and the command text is its callback argument `Q1` (was `Y1`), isSlashCommand is `$0` (was `O0`), the selection flag is `h0=!$0` (was `X5`), the scroll callback is `M1()` (was `q1()`), and the inline-pastes local is `G1` (was `Q6`), built by `Uc1(Q1,p1)`. The `from` string is the send call alone: `await $.send(Q1,B,h0,{kind:"human"},{inlinePastes:G1}),M1()`. The handler's `catch($0)` shadows `$0`, so the `from` string matches the full send call
- Feature 3: the compact button component was renamed `RN5`→`pf5`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission` kept all six parameter positions, every parameter letter, and the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard. The only change is the stats helper, renamed `Bo1`→`xo1`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=the sixth options parameter, `z`=response. `xo1` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness. `Bo1` is still present in the file as an unrelated helper, which is a second reason the `from` string cannot rely on the helper name alone

The install directory held no `.backup` files, so the installed files were pristine. Each of the two changed `from` strings was checked against them directly and appears exactly once.

## [0.7.15] - 2026-10-15

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.300. Features 1, 3, and 5 were unaffected.

v2.1.300 keeps the minifier from v2.1.245, and every change that affects a patch is a rename. The main chat view is `DE0` (was `vT0`), the compact button component is `RN5` (was `MM5`) inside the wrapper `qR0` (was `_L0`), the selection chip is `bN5` (was `wM5`), and the footer that renders the chip is `UR0` (was `RL0`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: the attachments local is still bound at the top of the chat view as `B=$.composerAttachments.value`, and the handler still clears the signal by assigning `[]`, so the patch shape is unchanged. The submit handler is `C1` (was `v1`) and the command text is its callback argument `Y1`, isSlashCommand is `O0`, the selection flag is `X5=!O0` (was `Q5`), the scroll callback is still `q1()`, and the inline-pastes local is `Q6` (was `Y6`), built by `tS1(Y1,$0)`. The `from` string is the send call alone: `await $.send(Y1,B,X5,{kind:"human"},{inlinePastes:Q6}),q1()`. The handler's `catch(O0)` shadows `O0`, so the `from` string matches the full send call
- Feature 3: the compact button component was renamed `MM5`→`RN5`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission` kept all six parameter positions, every parameter letter, and the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard. The only change is the stats helper, renamed `Wi1`→`Bo1`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=the sixth options parameter, `z`=response. `Bo1` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness

The install directory held no `.backup` files, so the installed files were pristine. Each of the two changed `from` strings was checked against them directly and appears exactly once.

## [0.7.14] - 2026-10-14

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.299. Features 1, 3, and 5 were unaffected.

v2.1.299 keeps the minifier from v2.1.245. The main chat view is `vT0` (was `MO0`), the compact button component is `MM5` (was `IB5`) inside the wrapper `_L0` (was `DN0`), the selection chip is `wM5` (was `vB5`), and the footer that renders the chip is `RL0` (was `PN0`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: the chat view no longer holds attachments in a `useState` pair. It reads the signal directly as `B=$.composerAttachments.value`, and the handler clears it with `$.composerAttachments.value=[]` instead of calling a setter. `send()` still receives `B`, the value captured at render, so the patch shape is unchanged. The submit handler is `v1` and the command text is its callback argument `Y1` (was `z1`), isSlashCommand is `O0` (was `R0`), the selection flag is `Q5=!O0` (was `g0=!R0`), the scroll callback is still `q1()`, and the inline-pastes local is `Y6` (was `x4`), built by `jS1(Y1,X0)`. The `from` string is the send call alone: `await $.send(Y1,B,Q5,{kind:"human"},{inlinePastes:Y6}),q1()`. The handler's `catch(O0)` shadows `O0`, so the `from` string matches the full send call
- Feature 3: the compact button component was renamed `IB5`→`MM5`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission` kept all six parameter positions, every parameter letter, and the `experimentGates.tengu_staged_ladybug` wrapper around the Chrome-MCP guard that v2.1.296 introduced. The only change is the stats helper, renamed `_l1`→`Wi1`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=the sixth options parameter, `z`=response. `Wi1` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness

The install directory held no `.backup` files, so the installed files were pristine. Each of the two changed `from` strings was checked against them directly and appears exactly once.

## [0.7.13] - 2026-10-10

Updated the Feature 4 patch strings for Claude Code v2.1.296. Features 1, 2, 3, and 5 were unaffected.

v2.1.296 keeps the minifier from v2.1.245, but restructured `requestToolPermission`'s opening guard: the Chrome-MCP early return is now wrapped in `if(this.experimentGates.tengu_staged_ladybug===!1){...}`, and the inner `if` that does the early return has no block braces, so the `from` string's leading `}}` is the return object's close followed by that outer experiment-gate block's close, not two separate ifs. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=the sixth options parameter, `z`=response (was `G`), stats helper renamed `Zl1`→`_l1`. `_l1` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness.

The install directory held no `.backup` files, so the installed `extension.js` was pristine. The new `from` string appears exactly once in it.

## [0.7.12] - 2026-10-09

Updated the Feature 4 patch strings for Claude Code v2.1.295. Features 1, 2, 3, and 5 were unaffected.

v2.1.295 keeps the minifier from v2.1.245. `requestToolPermission` kept all six parameter positions and every parameter letter. The only change is the stats helper, renamed `mc1`→`Zl1`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=the sixth options parameter, `G`=response. `Zl1` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness.

The install directory held `.backup` files for `extension.js` and `package.json`, so the pristine originals were checked directly. The new `from` string appears exactly once in `extension.js.backup`.

## [0.7.11] - 2026-10-07

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.292. Features 1, 3, and 5 were unaffected.

v2.1.292 keeps the minifier from v2.1.245, and every change that affects a patch is a rename. The main chat view is `MO0` (was `jw0`), the compact button component is `IB5` (was `PW5`), and the selection chip is `vB5` (was `NW5`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: the submit handler's command text argument is `z1` (was `G1`), isSlashCommand is `R0` (was `T0`), the selection flag is `g0=!R0` (was `o0=!T0`), the attached-files state is still `B`, the scroll callback is still `q1()`, and the inline-pastes local is `x4` (was `y4`), built by a helper call that reads the same shape as before. The `from` string is the send call alone: `await $.send(z1,B,g0,{kind:"human"},{inlinePastes:x4}),q1()`. The handler's `catch(R0)` shadows `R0`, so the `from` string matches the full send call
- Feature 3: the compact button component was renamed `PW5`→`IB5`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission` kept all six parameter positions, but the sixth options parameter moved `z`→`W`, so the payload spread reads `...W`. The Chrome-MCP guard's channel local moved `W`→`z` and reads `let z=this.channels.get($);if(z?.chromeMcpState.status==="connected"&&z.chromeToolsAutoAllowed&&J.startsWith(...))`, which sits ahead of the `from` string. The stats helper was renamed `am1`→`mc1`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=the sixth options parameter, `G`=response. `mc1` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness

The install directory held no `.backup` files, so the installed files were pristine. Each of the two changed `from` strings was checked against them directly and appears exactly once.

## [0.7.10] - 2026-10-05

Updated the Feature 4 patch strings for Claude Code v2.1.289. Features 1, 2, 3, and 5 were unaffected. Also fixed the watcher, which reported a successful auto-fix for v2.1.289 even though the headless run made no changes.

v2.1.289 keeps the minifier from v2.1.245, and every change that affects a patch is a rename. The main chat view is still `jw0` with the wrapper `Ij0` and the footer `fj0`, the compact button component is `PW5` (was `MW5`), and the selection chip is `NW5` (was `wW5`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: the submit handler is unchanged, so the v2.1.288 `from` string `await $.send(G1,B,o0,{kind:"human"},{inlinePastes:y4}),q1()` matches as-is
- Feature 3: the compact button component was renamed `MW5`→`PW5`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission` kept all six parameter positions, but the sixth options parameter moved `W`→`z`, so the payload spread reads `...z`. The Chrome-MCP guard's channel local moved from `z` to `W`. The stats helper was renamed `im1`→`am1`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `z`=the sixth options parameter, `G`=response. `am1` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness

The extension had already applied Features 1, 2, 3, and 5 to the install directory, and Feature 4 had failed, so `extension.js` was still pristine. The new Feature 4 `from` string appears exactly once in it.

The watcher passed only the repo to `claude -p` with `--add-dir`, so the headless run could not read the Claude Code install directory. It stopped to ask for access and exited 0 without committing. The script counted that as success because the fix branch existed, so it wrote the state file and sent the "Auto-fixed" notification. The script now also passes the install directory with `--add-dir`, and it counts a run as successful only when the fix branch has at least one commit ahead of `main`.

## [0.7.9] - 2026-10-03

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.288. Features 1, 3, and 5 were unaffected.

v2.1.288 keeps the minifier from v2.1.245, and every change that affects a patch is a rename. The main chat view is `jw0` (was `mD0`), the compact button component is `MW5` (was `yY5`) inside the wrapper `Ij0` (was `OF0`), the selection chip is `wW5` (was `CY5`), and the footer that renders the chip is `fj0` (was `RF0`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: the submit handler is `b1` (via `q0`/useCallback) and the command text is its callback argument `G1` (was `V1`). isSlashCommand is `T0` (was `A0`), the selection flag is `o0=!T0` (was `r0=!A0`), attached files are `B` with setter `K` (was `W`/`B`), the scroll callback is `q1()` (was `Z1()`), and the inline-pastes local is `y4` (was `g4`), built by `tC1(G1,$0)` (was `eI1`). The telemetry call is `lB0` (was `VU0`). `send()` still takes five arguments, so the `from` string remains the send call alone: `await $.send(G1,B,o0,{kind:"human"},{inlinePastes:y4}),q1()`. The handler's `catch(T0)` shadows `T0`, so the `from` string matches the full send call. The `"/rc"` literal that served as the anchor is gone, and slash commands now go through a parser whose result the handler switches on by `kind`
- Feature 3: the compact button component was renamed `yY5`→`MW5`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission` kept all six parameter positions and every parameter letter. The stats helper was renamed `zP1`→`im1`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=the sixth options parameter, `G`=response. The Chrome-MCP guard now stores the channel in a local `z` and also checks `z.chromeToolsAutoAllowed`, but it sits ahead of the `from` string. `im1` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness

The extension had already applied Features 1, 3, and 5 to the install directory, so the `.backup` files held the pristine originals. Each of the four code `from` strings was checked against those backups and appears exactly once.

## [0.7.8] - 2026-09-29

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.284. Features 1, 3, and 5 were unaffected.

v2.1.284 keeps the minifier from v2.1.245, and every change in this release is a rename. No structure moved. The main chat view is `mD0` (was `GF0`), the compact button component is `yY5` (was `NZ5`) inside the wrapper `OF0` (was `ZK0`), the selection chip is `CY5` (was `RZ5`), and the footer that renders the chip is `RF0`.

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: the submit handler is `t` (via `o1`/useCallback) and the command text is its callback argument `V1` (was `G1`). isSlashCommand is `A0` (was `R0`), the selection flag is `r0=!A0` (was `X5=!R0`), the scroll callback is `Z1()` (was `$1()`), and the inline-pastes local is `g4` (was `I4`), built by `eI1(V1,r1)` (was `zI1`). The telemetry call is `VU0` (was `tG0`). Attached files `W` with setter `B` are unchanged. `send()` still takes five arguments and the clear `B([])` still sits ahead of the inline-pastes call, so the `from` string remains the send call alone: `await $.send(V1,W,r0,{kind:"human"},{inlinePastes:g4}),Z1()`. The handler's `catch(A0)` shadows `A0` and its body shadows `r0`, so the `from` string matches the full send call
- Feature 3: the compact button component was renamed `NZ5`→`yY5`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is. Its wrapper `OF0` still takes `{usedTokens:$,contextWindow:J,onCompact:Z,buttonClassName:X}`, so reading `onCompact` off the wrapper would give the wrong letter
- Feature 4: `requestToolPermission` kept its shape and all six parameter positions, and no parameter moved. The only change is the stats helper, renamed `ew$`→`zP1`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=the sixth options parameter, `G`=response. The injected allow/deny check still reads `Q` for the tool inputs and `J` for the tool name. `zP1` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness

The install directory held no `.backup` files, so the installed files were pristine. Each of the four code `from` strings was checked against them and appears exactly once.

## [0.7.7] - 2026-09-26

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.283. Features 1, 3, and 5 were unaffected.

v2.1.283 keeps the minifier from v2.1.245, and every change in this release is a rename. No structure moved. The main chat view is `GF0` (was `$F0`), the compact button component is `NZ5` (was `KZ5`) inside the wrapper `ZK0` (was `nB0`), and the selection chip is `RZ5` (was `AZ5`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: the submit handler is `V1` (via `$0`/useCallback), but the command text is now its callback argument `G1` (was `q1`). isSlashCommand is still `R0`, the selection flag is `X5=!R0` (was `Z5=!R0`), and the inline-pastes local is `I4` (was `b4`), built by `zI1(G1,$0)` (was `YI1`). The telemetry call is `tG0` (was `iG0`). Attached files `W` with setter `B` and the scroll callback `$1()` are unchanged. `send()` still takes five arguments and the clear `B([])` still sits ahead of the inline-pastes call, so the `from` string remains the send call alone: `await $.send(G1,W,X5,{kind:"human"},{inlinePastes:I4}),$1()`. The handler's `catch(R0)` shadows `R0` and its body shadows `X5`, so the `from` string matches the full send call
- Feature 3: the compact button component was renamed `KZ5`→`NZ5`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is. Its wrapper `ZK0` still takes `{usedTokens:$,contextWindow:J,onCompact:Z,buttonClassName:X}`, so reading `onCompact` off the wrapper would give the wrong letter
- Feature 4: `requestToolPermission` kept its shape and all six parameter positions, but the sixth options parameter moved `z`→`W`, so the payload spread reads `...W`. The stats helper was renamed `jw$`→`ew$`. The response local `G` is unchanged. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=the sixth options parameter, `G`=response. The injected allow/deny check still reads `Q` for the tool inputs and `J` for the tool name. `ew$` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness

The install directory held no `.backup` files, so the installed files were pristine. Each of the four code `from` strings was checked against them and appears exactly once.

## [0.7.6] - 2026-09-25

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.282. Features 1, 3, and 5 were unaffected.

v2.1.282 keeps the minifier from v2.1.245, and every change in this release is a rename. No structure moved. The main chat view is `$F0` (was `OK0`), the compact button component is `KZ5` (was `FJ5`) inside the wrapper `nB0` (was `MB0`), and the selection chip is `AZ5` (was `PJ5`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: the submit handler is `V1` (via `$0`/useCallback) and the command text is still its callback argument `q1`. isSlashCommand is `R0` (was `T0`), the selection flag is `Z5=!R0` (was `Z5=!T0`), and the inline-pastes local is `b4` (was `K4`), built by `YI1(q1,Z0)` (was `pb1`). The telemetry call is `iG0` (was `LG0`). Attached files `W` with setter `B` and the scroll callback `$1()` are unchanged. `send()` still takes five arguments and the clear `B([])` still sits ahead of the inline-pastes call, so the `from` string remains the send call alone: `await $.send(q1,W,Z5,{kind:"human"},{inlinePastes:b4}),$1()`. The handler's `catch(R0)` shadows `R0` and its body shadows `Z5`, so the `from` string matches the full send call
- Feature 3: the compact button component was renamed `FJ5`→`KZ5`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is. Its wrapper `nB0` still takes `{usedTokens:$,contextWindow:J,onCompact:Z,buttonClassName:X}`, so reading `onCompact` off the wrapper would give the wrong letter
- Feature 4: `requestToolPermission` kept its shape and all six parameter positions. Only two names changed: the `sendRequest` response local `K`→`G` and the stats helper `hr$`→`jw$`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `z`=the sixth options parameter, `G`=response. The injected allow/deny check still reads `Q` for the tool inputs and `J` for the tool name. `jw$` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness

The install directory held no `.backup` files, so the installed files were pristine. Each of the four code `from` strings was checked against them and appears exactly once.

## [0.7.5] - 2026-09-23

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.280. Features 1, 3, and 5 were unaffected.

v2.1.280 keeps the minifier from v2.1.245. Every component in the map was renamed, and `send()` gained a fifth argument. The main chat view is `OK0` (was `HW0`), the compact button component is `FJ5` (was `P95`) inside the wrapper `MB0` (was `HH0`), and the selection chip is `PJ5` (was `w95`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: `send()` now takes a fifth argument `{inlinePastes:K4}`. `K4=pb1(q1,Z0)` is computed between the attachment clear and the send, so `B([])` is no longer adjacent to the send call and the `from` string is the send call alone. The submit handler is `V1` (via `$0`/useCallback), the command text is the callback argument `q1` (was `z1`), isSlashCommand is `T0` (was `e1`), the selection flag is `Z5=!T0` (was `O0=!e1`), the scroll callback is `$1()` (was `T2()`), and the telemetry call is `LG0` (was `lQ0`). Attached files `W` with setter `B` are unchanged. The site is now `await $.send(q1,W,Z5,{kind:"human"},{inlinePastes:K4}),$1()`. The handler's `catch(T0)` shadows `T0` and its body shadows `Z5`, so the `from` string matches the full send call
- Feature 3: the compact button component was renamed `P95`→`FJ5`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is. Its wrapper `MB0` now takes `{usedTokens:$,contextWindow:J,onCompact:Z,buttonClassName:X}` and computes the percentage itself, so reading `onCompact` off the wrapper would give the wrong letter
- Feature 4: `requestToolPermission` kept its shape and its six parameters, but four of them rotated. toolName moved `Q`→`J`, inputs `X`→`Q`, suggestions `Y`→`X`, and abortSignal `J`→`Y`. The response local was renamed `G`→`K` and the stats helper `Qr$`→`hr$`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `z`=the sixth options parameter, `K`=response. The injected allow/deny check now reads `Q` for the tool inputs and `J` for the tool name, where v2.1.278 read `X` and `Q`. `hr$` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness

The inline-pastes helper `pb1($,J)` filters the paste list and already drops a paste when the message starts with a slash command. It does not touch attachments, so Feature 2 is still doing work.

The install directory held no `.backup` files, so the installed files were pristine. Each of the four code `from` strings was checked against them and appears exactly once.

## [0.7.4] - 2026-09-19

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.278. Features 1, 3, and 5 were unaffected.

v2.1.278 keeps the minifier from v2.1.245. Most of the release is renames, but Feature 2 also changed shape. The main chat view is `HW0` (was `YU0`), the compact button component is `P95` (was `N45`) inside the wrapper `HH0` (was `Mq0`), and the selection chip is `w95` (was `R45`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: the statement order changed. `B([])` now runs before the send instead of after, the scroll call is the useCallback `T2()` instead of `$x(Q,!0)`, and a new telemetry call `lQ0($.selection.value,O0,...)` sits ahead of both. The command text is the callback argument `z1` (was `Z1`), isSlashCommand is `e1` (was `I1`), and the selection flag is `O0=!e1` (was `u1=!I1`). Attached files `W` with setter `B` are unchanged. The site is now `B([]),await $.send(z1,W,O0,{kind:"human"}),T2()`. The handler's `catch(e1)` shadows `e1` and its body shadows `O0`, so the `from` string matches the full send call
- Feature 3: the compact button component was renamed `N45`→`P95`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is
- Feature 4: `requestToolPermission` kept its shape and its six parameters, but three of them rotated. inputs moved `J`→`X`, suggestions `X`→`Y`, and abortSignal `Y`→`J`. The stats helper was renamed `mc$`→`Qr$`. Vars: `$`=channelId, `Q`=toolName, `X`=inputs, `Y`=suggestions, `J`=abortSignal, `z`=the sixth options parameter, `G`=response. The injected allow/deny check now reads `X` for the tool inputs, where v2.1.274 read `J`. `Qr$` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness

The install directory held no `.backup` files, so the installed files were pristine. Each of the four code `from` strings was checked against them and appears exactly once.

## [0.7.3] - 2026-09-17

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.274. Features 1, 3, and 5 were unaffected.

v2.1.274 keeps the minifier from v2.1.245, and every change in this release is a rename. The main chat view is `YU0` (was `Nq0`), the compact button component is `N45` (was `f25`) inside the wrapper `Mq0` (was `uz0`), and the selection chip is `R45` (was `x25`).

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: the submit handler is `Z0` (via `q0`/useCallback) and uses its callback argument `Z1` for the command text (was `z1`). isSlashCommand is `I1` (was `r`) and the selection flag is `u1=!I1` (was `w1=!r`). The scroll function is `$x` (was `hy`). Attached files `W` with setter `B` and the scroll ref `Q` are unchanged. The site is now `await $.send(Z1,W,u1,{kind:"human"}),B([]),$x(Q,!0)`. The handler's `catch(I1)` shadows `I1`, and `Z1`, `I1`, and `u1` are each reused elsewhere in the component, so the `from` string matches the full send call
- Feature 3: the compact button component was renamed `f25`→`N45`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is
- Feature 4: only the stats helper was renamed, `dh$`→`mc$`. The Chrome-MCP early-return guard, the restructured tail from v2.1.263, the sixth parameter `z` from v2.1.268, and every variable position are unchanged. Vars: `$`=channelId, `Q`=toolName, `J`=inputs, `X`=suggestions, `Y`=abortSignal, `z`=the sixth options parameter, `G`=response. The injected allow/deny check still reads `J` for the tool inputs. `mc$` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness

The install directory held no `.backup` files, so the installed files were pristine. Each of the four code `from` strings was checked against them and appears exactly once.

## [0.7.2] - 2026-09-16

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.273. Features 1, 3, and 5 were unaffected.

The output channel reported Features 2, 3, and 4 as "pattern not found" on v2.1.273. Feature 3 was reported broken because the installed build of this extension was 0.7.0, whose compact-button string targets v2.1.270, so installing 0.7.1 fixed Feature 3 with no string change.

v2.1.273 keeps the minifier from v2.1.245, and every change in this release is a rename. The main chat view is `Nq0` (was `pH0`), the compact button component is `f25` (was `b25`) inside the wrapper `uz0`, and the selection chip is `x25` (was `a75`) with its label helper `y25`.

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: the submit handler is `V5` (via `z0`/useCallback) and still uses its callback argument `z1` for the command text. isSlashCommand is `r` (was `i`) and the selection flag is `w1=!r` (was `r=!i`). Attached files `W` with setter `B` and the scroll function `hy` with ref `Q` are unchanged. The site is now `await $.send(z1,W,w1,{kind:"human"}),B([]),hy(Q,!0)`. The handler's `catch(r)` shadows `r`, and `z1`, `r`, and `w1` are each reused elsewhere in the component, so the `from` string matches the full send call
- Feature 3: the compact button component was renamed `b25`→`f25`, but its props are still `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is still `J` and both halves of the `to` string match as-is
- Feature 4: the Chrome-MCP early-return guard, the restructured tail from v2.1.263, and the sixth parameter `z` added in v2.1.268 are all unchanged. The `sendRequest` response local was renamed `K`→`G` and the stats helper `fh$`→`dh$`. Vars: `$`=channelId, `Q`=toolName, `J`=inputs, `X`=suggestions, `Y`=abortSignal, `G`=response. The injected allow/deny check still reads `J` for the tool inputs. `dh$` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness

Each of the four code `from` strings was checked against the installed files and appears exactly once. They were also checked against the pristine `.backup` copies, because the live `webview/index.js` already had Features 1 and 3 applied when the check ran.

## [0.7.1] - 2026-09-15

Updated the Feature 2, 3, and 4 patch strings for Claude Code v2.1.272. Features 1 and 5 were unaffected this time.

v2.1.272 keeps the minifier from v2.1.245, and every change in this release is a rename. Feature 3 moved for the second time since v2.1.245, because the compact button's `onCompact` and `buttonClassName` props swapped names.

- Feature 1: `applySelectionUpdate` is unchanged and its parameter is still `$`, so the v0.7.0 strings match as-is
- Feature 2: the submit handler is `V5` (via `Q0`/useCallback) and uses its callback argument `z1` for the command text (was `q1`). isSlashCommand is `i` (was `t`), the selection flag is `r=!i` (was `n=!t`), and the scroll function was renamed `my`→`hy`. Attached files `W` with setter `B` and scroll ref `Q` are unchanged. The site is now `await $.send(z1,W,r,{kind:"human"}),B([]),hy(Q,!0)`. `z1`, `i`, and `r` are each reused several times in this component, so the `from` string matches the full send call
- Feature 3: the compact button component is `b25` and its props are `{percentageUsed:$,onCompact:J,buttonClassName:Z}`, so `onCompact` is `J` and `Z` is now `buttonClassName`. Both halves of the `to` string changed: the `onClick:` value and the dialog's confirm branch, which calls `J()`. Leaving the confirm branch on `Z` would have compiled and produced a dialog whose Compact button does nothing
- Feature 4: the Chrome-MCP early-return guard and the restructured tail from v2.1.263 are unchanged, and `requestToolPermission` still takes the sixth parameter `z` added in v2.1.268. toolName and inputs swapped names back, suggestions shifted, and the stats helper was renamed `pu$`→`fh$`. Vars: `$`=channelId, `Q`=toolName, `J`=inputs, `X`=suggestions, `Y`=abortSignal, `K`=response. The injected allow/deny check reads `J` for the tool inputs, where v2.1.270 read `X`. `fh$` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness

Each of the four code `from` strings was checked against the installed files and appears exactly once.

## [0.7.0] — 2026-09-13

Feature 1 works again on Claude Code v2.1.270. Option 3 of the three replacements listed in the v0.6.56 entry was chosen, so the patch now sends a selection only when there is one.

The patch moved out of the chat view and into the session class. It appends `?.selectedText?$:void 0` to the assignment at the tail of `applySelectionUpdate`, so the session stores a selection only when that selection carries `selectedText`:

- `from`: `this.dismissedSelection=void 0,this.selection.value=$`
- `to`: `this.dismissedSelection=void 0,this.selection.value=$?.selectedText?$:void 0`

Having a file open attaches nothing and shows no chip. Selecting text in the editor shows the chip and sends the selection. The chip's X still calls `dismissSelection()`.

The patch name changed from "Feature 1: Default include-file toggle to OFF" to "Feature 1: Send only a real selection, not the open file", which is what the output channel and `npm run check-patches` now print.

Two things about the new strings were checked against `src/patch-defs.ts`:

- The `from` string is a prefix of the `to` string, so a patched file contains both. `applyPatch` tests `content.includes(patch.to)` before it tests `from` and returns `alreadyPatched` without rewriting, and `revertPatch` looks for `to` only, so neither one double-applies. This patch reports "pattern not found" when the anchor text changes, which covers both a restructured `applySelectionUpdate` and a renamed parameter.
- `applyPatch` calls `content.replace`, which rewrites the first occurrence only. The anchor occurs once in v2.1.270's `webview/index.js`.

This release also drops the "Not working on Claude Code v2.1.270 and later" warning from `README.md`.

## [0.6.56] — 2026-09-13

Updated the Feature 2 and 4 patch strings for Claude Code v2.1.270. Features 3 and 5 were unaffected this time. Feature 1 has no patch site in this release, so its v2.1.268 strings are left in place and the health check keeps reporting it as broken.

v2.1.270 keeps the minifier from v2.1.245, but the webview change is not a rename. Claude Code removed the include-selection toggle button from the chat footer and replaced it with a chip that shows the current file and has an X to dismiss it, so the state Feature 1 flipped and the setter Feature 2 called are both gone.

- Feature 1: the main chat view is `pH0`, with `U1` as the `useRef` alias and `l` as the `useState` alias, and it no longer holds an includeSelection state. The footer component `QH0` takes `currentSelection` and `onRemoveSelection` in place of the toggle, and renders the chip component `a75`, whose title reads `Showing Claude your current file selection (...)` and whose X button calls `session.dismissSelection()`. The submit handler computes the selection flag as `let n=!t`, where `t` is the isSlashCommand local, so the current file is sent with every message that is not a slash command. There is no `useState(!0)` left to flip to `!1`. Three ways to restore the behavior are listed below
- Feature 2: the submit handler is `W5` (via `H0`/useCallback) and uses its callback argument `q1` for the command text. isSlashCommand is `t`, the selection flag is `n=!t`, attached files are `W` with setter `B`, and the scroll function is `my` with ref `Q`. The site is now `await $.send(q1,W,n,{kind:"human"}),B([]),my(Q,!0)`. The reset half of the patch is dropped, because there is no toggle setter left to call and `send()` already skips a selection that matches `lastSentSelection` from the previous message
- Feature 4: the Chrome-MCP early-return guard and the restructured tail from v2.1.263 are unchanged, but toolName, inputs, and suggestions shifted position. Vars: `$`=channelId, `Q`=toolName, `X`=inputs, `J`=suggestions, `Y`=abortSignal, `z`=the sixth options parameter, `K`=response, stats helper `pu$`. The `from` string ends at `pu$(Q,K);`. `pu$` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness

### Feature 1 options for v2.1.270

Each option below was checked against the installed `webview/index.js`, and each anchor string appears exactly once. None of them reproduce the old behavior, which was a toggle that started off and could be switched back on for a single message.

1. Send nothing. Change `let n=!t` to `let n=!1`. The chip still renders and its title still says Claude is being shown the current file, while nothing is sent.
2. Send nothing and remove the chip. Do option 1, and also drop `Y&&F(a75,{currentSelection:Y,onRemove:G})` from the footer. The footer then matches what is sent, and there is no way to include the current file in a message.
3. Send only a real selection. Change the tail of `applySelectionUpdate` from `this.dismissedSelection=void 0,this.selection.value=$` to `this.dismissedSelection=void 0,this.selection.value=$?.selectedText?$:void 0`. Having a file open attaches nothing and shows no chip, selecting text in the editor shows the chip and sends it, and the X button still dismisses it.

### Packaging and watcher notifications

The v0.6.56 patch-string update above added the first relative link to `README.md`, a link to this file, and `vsce` rewrites relative links into absolute URLs using the `repository` field in `package.json`. That field had never been set, so `npm run vsix` failed with "Couldn't detect the repository where this extension is published". `package.json` now sets `repository` to the `origin` remote in https form, and the packaged README links to `https://github.com/Blake-C/claude-overwrite-features-vscode/blob/HEAD/CHANGELOG.md`.

The watcher runs `npm run vsix` itself, so it hit the same failure and reported only "the .vsix failed to build". Two changes to `scripts/on-claude-update.sh` fix what the notification says and what clicking it does:

- The packaging step captures the output of `npm run vsix` instead of appending it straight to the log, and the failure notification now carries the first line of that output containing "error", trimmed to 150 characters. The full output still goes to the log.
- `notify()` posts through `terminal-notifier` when it is installed, passing `-execute "open -R '$LOG_FILE'"` so clicking the notification reveals `~/Library/Logs/claude-overwrite-watcher.log` in Finder. The old `osascript` call is the fallback, and clicking one of its notifications opens Script Editor.

## [0.6.55] — 2026-09-11

Updated the Feature 1, 2, and 4 patch strings for Claude Code v2.1.268. Features 3 and 5 were unaffected this time.

v2.1.268 keeps the minifier from v2.1.245. In the webview the `useRef` alias changed and the submit handler renamed every local it uses. In the extension `requestToolPermission` gained a sixth parameter that is spread into the `sendRequest` payload.

- Feature 1: the main chat view is `JU0`, the `useRef` alias changed `G1`→`X1`, and the `useState` alias stays `n`. The leading `useRef` local stays `_`. The includeSelection state pair is `[L,E]` (the setter was `b`) and the pair that follows it is `[k,h]` (was `[f,h]`). The site is now `_=X1(void 0),[L,E]=n(!0),[k,h]=n(!1)`
- Feature 2: the submit handler is `T8` (via `q0`/useCallback) and uses its callback argument `D1` for the command text (was `W1`). isSlashCommand is `Y0` (was `W0`), effective includeSelection is `R0=L&&!Y0` (was `M0`), the scroll function was renamed `Ih`→`oh`, and the includeSelection reset setter is `E` (was `b`). Attached files `W` with setter `B` and scroll ref `Q` are unchanged. The site is now `await $.send(D1,W,R0,{kind:"human"}),B([]),oh(Q,!0)`
- Feature 4: the Chrome-MCP early-return guard and the restructured tail from v2.1.263 are unchanged, but `requestToolPermission` now takes a sixth parameter `z` that is spread into the `sendRequest` payload as `suggestions:X,...z`. The response local was renamed `W`→`K` and the stats helper `$b$`→`Tg$`. Vars: `$`=channelId, `Q`=toolName, `J`=inputs, `X`=suggestions, `Y`=abortSignal, `K`=response. `Tg$` appears twice in `extension.js`, so the `from` string keeps the `sendRequest` call for uniqueness

## [0.6.54] — 2026-09-09

Updated the Feature 1, 2, and 4 patch strings for Claude Code v2.1.266. Features 3 and 5 were unaffected this time.

v2.1.266 keeps the minifier from v2.1.245. In the webview the `useState` alias changed and two locals in the submit handler were renamed. In the extension the `requestToolPermission` parameters shifted position again.

- Feature 1: the main chat view is `Hz0`, the `useRef` alias stays `G1`, and the `useState` alias changed `s`→`n`. The leading `useRef` local stays `_`. The includeSelection state pair stays `[L,b]` and the pair that follows it is `[f,h]` (was `[k,h]`). The site is now `_=G1(void 0),[L,b]=n(!0),[f,h]=n(!1)`
- Feature 2: the submit handler is `t5` (via `U0`/useCallback) and still uses its callback argument `W1` for the command text. isSlashCommand stays `W0`, effective includeSelection is `M0=L&&!W0` (was `j0`), and the scroll function was renamed `bh`→`Ih`. Attached files `W` with setter `B`, includeSelection reset setter `b`, and scroll ref `Q` are unchanged. The site is now `await $.send(W1,W,M0,{kind:"human"}),B([]),Ih(Q,!0)`
- Feature 4: the Chrome-MCP early-return guard and the restructured tail from v2.1.263 are unchanged, but toolName and inputs swapped names again, abortSignal was renamed `z`→`Y`, and the stats helper was renamed `_S$`→`$b$`. Vars: `$`=channelId, `Q`=toolName, `J`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=response. The `from` string still ends at the stats call, now `$b$(Q,W);`

## [0.6.53] — 2026-09-07

Updated the Feature 1, 2, and 4 patch strings for Claude Code v2.1.263. Features 3 and 5 were unaffected this time.

v2.1.263 keeps the minifier from v2.1.245, but the webview's identifier pool shifted back toward short lowercase names and the extension's `requestToolPermission` was restructured.

- Feature 1: the main chat view is `$z0`, the `useRef` alias is `G1`, and the `useState` alias is `s`. The includeSelection state pair is `[L,b]` and the pair that follows it is `[k,h]`. Other hooks now sit between the leading `useRef` call and the state pairs, so the anchor is the `useRef` local `_` that immediately precedes them. The site is now `_=G1(void 0),[L,b]=s(!0),[k,h]=s(!1)`
- Feature 2: the submit handler is `o5` (via `U0`/useCallback) and uses its callback argument `W1` for the command text. isSlashCommand is `W0`, effective includeSelection is `j0=L&&!W0`, attached files are `W` with setter `B`, the includeSelection reset setter is `b`, and the scroll function is `bh` with ref `Q`. The site is now `await $.send(W1,W,j0,{kind:"human"}),B([]),bh(Q,!0)`
- Feature 4: the Chrome-MCP early-return guard and the `sendRequest` argument order are unchanged. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `z`=abortSignal, `W`=response, stats helper `_S$`. The function no longer ends at the stats call. It now reads `_S$(J,W);let K=W.result;...` and continues into an updatedPermissions block, so the `from` string ends at `_S$(J,W);` instead of at the closing brace

## [0.6.52] — 2026-09-04

Updated the Feature 1, 2, 3, and 4 patch strings for Claude Code v2.1.260, and changed the watcher so a failed auto-fix run is retried instead of being recorded as handled.

v2.1.260 keeps the minifier from v2.1.245. Feature 3 moved for the first time since v2.1.245: the compact button's `onCompact` prop was renamed, and the identifier appears twice in that patch, so both the `onClick:` match and the dialog's confirm branch had to change.

- Feature 1: the main chat view is `$G0`, the `useRef` alias stays `H1`, and the `useState` alias changed `Y1`→`$1`. The leading `useRef` local is `P` (was `j`). The includeSelection state pair is `[w,N]` (was `[M,_]`) and the pair that follows it is `[M,O]`. The site is now `P=H1(!0),[w,N]=$1(!0),[M,O]=$1(!1)`
- Feature 2: the submit handler is `_7` (via `H0`/useCallback) and still uses its callback argument `a` for the command text. isSlashCommand is `O1` (was `R1`), effective includeSelection is `l1=w&&!O1`, the scroll function was renamed `fy`→`Ph`, the scroll ref is `Q` (was `Z`), and the includeSelection reset setter is `N` (was `_`). Attached files `B` with setter `W` are unchanged. The site is now `await $.send(a,B,l1,{kind:"human"}),W([]),Ph(Q,!0)`
- Feature 3: the compact button component is `HQ0` and its `onCompact` prop is `Z` (was `Y`, which is now `buttonClassName`). The site is `click to compact\`,onClick:Z,onMouseEnter:` and the dialog's confirm branch now calls `Z()`
- Feature 4: the Chrome-MCP early-return guard and the `sendRequest` argument order are unchanged, but the result local was renamed `K`→`W` and the stats helper `Q_$`→`K_$`. Vars: `$`=channelId, `Q`=toolName, `J`=inputs, `X`=suggestions, `z`=abortSignal. The function now ends `return K_$(Q,W),W.result}`

The watcher change fixes a gap this update exposed. `scripts/on-claude-update.sh` wrote the version to `~/.claude/claude-overwrite-watcher.state` before checking the `claude -p` exit code, so when the v2.1.260 run died on an expired OAuth session it still recorded the version as handled and would never have retried. The state file is now written only after a successful run. A failure increments a per-version counter in `~/.claude/claude-overwrite-watcher.attempts` and leaves the state file alone, so the next filesystem event retries. After three failed attempts on the same version the watcher logs, notifies, and stops trying.

## [0.6.51] — 2026-09-03

Updated the Feature 1, 2, and 4 patch strings for Claude Code v2.1.259. Features 3 and 5 were unaffected this time.

v2.1.259 keeps the minifier from v2.1.245. The webview's `useState` alias reverted to `Y1`, the whole submit handler was renamed, and in the extension the `requestToolPermission` parameters shifted position again.

- Feature 1: the main chat view is `NJ0`, the `useRef` alias stays `H1`, and the `useState` alias changed `J1`→`Y1`. The leading `useRef` local stays `j`. The includeSelection state pair stays `[M,_]` and the pair that follows it is `[w,R]` (the setter was `O`). The site is now `j=H1(!0),[M,_]=Y1(!0),[w,R]=Y1(!1)`
- Feature 2: the submit handler is `p7` (via `z0`/useCallback) and still uses its callback argument `a` for the command text. isSlashCommand is `R1` (was `N1`), effective includeSelection is `l1=M&&!R1`, and the scroll function was renamed `Py`→`fy`. Attached files `B` with setter `W`, includeSelection reset setter `_`, and scroll ref `Z` are unchanged. The site is now `await $.send(a,B,l1,{kind:"human"}),W([]),fy(Z,!0)`
- Feature 4: the Chrome-MCP early-return guard and the `sendRequest` argument order are unchanged, but abortSignal and the result local were renamed and the stats helper was renamed `ST$`→`Q_$`. Vars: `$`=channelId, `Q`=toolName, `J`=inputs, `X`=suggestions, `z`=abortSignal, `K`=result. The function now ends `return Q_$(Q,K),K.result}`

## [0.6.50] — 2026-09-02

Updated the Feature 1, 2, and 4 patch strings for Claude Code v2.1.257. Features 3 and 5 were unaffected this time.

v2.1.257 keeps the minifier from v2.1.245. The webview's `useRef`/`useState` aliases and the whole submit handler were renamed, and in the extension the `requestToolPermission` parameters shifted position.

- Feature 1: the main chat view is `ZJ0`, the `useRef` alias changed `D1`→`H1`, and the `useState` alias changed `Y1`→`J1`. The leading `useRef` local is `j` (was `D`). The includeSelection state pair stays `[M,_]` and the pair that follows it stays `[w,O]`. The site is now `j=H1(!0),[M,_]=J1(!0),[w,O]=J1(!1)`
- Feature 2: the submit handler is `x6` (via `H0`/useCallback) and uses its callback argument `a` for the command text (was `g`). isSlashCommand is `N1` (was `Q1`), effective includeSelection is `l1=M&&!N1` (was `q1`), and the scroll function was renamed `Jy`→`Py`. Attached files `B` with setter `W`, includeSelection reset setter `_`, and scroll ref `Z` are unchanged. The site is now `await $.send(a,B,l1,{kind:"human"}),W([]),Py(Z,!0)`
- Feature 4: the Chrome-MCP early-return guard and the `sendRequest` argument order are unchanged, but toolName and inputs swapped names and the stats helper was renamed `Cw0`→`ST$`. Vars: `$`=channelId, `J`=toolName, `Q`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=result. The function now ends `return ST$(J,W),W.result}`

## [0.6.49] — 2026-08-30

Updated the Feature 1, 2, and 4 patch strings for Claude Code v2.1.251. Features 3 and 5 were unaffected this time.

v2.1.251 keeps the minifier from v2.1.245. The webview submit handler and the includeSelection state pair both had names shuffled, and the extension's stats helper was renamed again.

- Feature 1: the includeSelection state pair is now `[M,_]` (the setter was `w`) and the pair that follows it is `[w,O]`. The `useRef` alias `D1` and the `useState` alias `Y1` are unchanged. The site is now `D=D1(!0),[M,_]=Y1(!0),[w,O]=Y1(!1)`
- Feature 2: the submit handler is `j4` (via `p0`/useCallback) and uses its callback argument `g` for the command text (was `a`). Effective includeSelection is `q1=M&&!Q1` (was `I1`), the scroll function was renamed `$y`→`Jy`, and the includeSelection reset setter is `_` (was `w`). isSlashCommand `Q1`, attached files `B` with setter `W`, and scroll ref `Z` are unchanged. The site is now `await $.send(g,B,q1,{kind:"human"}),W([]),Jy(Z,!0)`
- Feature 4: the stats helper was renamed `Fw$`→`Cw0`. The Chrome-MCP early-return guard, the `sendRequest` argument order, and every variable name (`$`=channelId, `Q`=toolName, `J`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=result) are unchanged. The function now ends `return Cw0(Q,W),W.result}`

## [0.6.48] — 2026-08-28

Updated the Feature 4 patch string for Claude Code v2.1.250. Features 1, 2, 3, and 5 were unaffected this time.

v2.1.250 keeps the minifier from v2.1.245, and `requestToolPermission` is otherwise byte-identical to v2.1.247. The Chrome-MCP early-return guard, the `sendRequest` argument order, and every variable name (`$`=channelId, `Q`=toolName, `J`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=result) are unchanged.

- Feature 4: the stats helper was renamed `wj$`→`Fw$`. The function now ends `return Fw$(Q,W),W.result}`

## [0.6.47] — 2026-08-27

Updated the Feature 4 patch string for Claude Code v2.1.247. Features 1, 2, 3, and 5 were unaffected this time.

v2.1.247 keeps the minifier from v2.1.245, and `requestToolPermission` is otherwise byte-identical to v2.1.246. The Chrome-MCP early-return guard, the `sendRequest` argument order, and every variable name (`$`=channelId, `Q`=toolName, `J`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=result) are unchanged.

- Feature 4: the stats helper was renamed `jA$`→`wj$`. The function now ends `return wj$(Q,W),W.result}`

## [0.6.46] — 2026-08-27

Updated the Feature 2 and 4 patch strings for Claude Code v2.1.246. Features 1, 3, and 5 were unaffected this time.

v2.1.246 keeps the minifier introduced in v2.1.245, so the `$`/`J`/`X`/`Y`/`Q`/`W` identifier style still holds. Only two names moved.

- Feature 2: the scroll function was renamed `tk`→`$y`. The command text `a`, isSlashCommand `Q1`, effective includeSelection `I1=M&&!Q1`, attached files `B` with setter `W`, includeSelection reset setter `w`, and scroll ref `Z` are unchanged. The site is now `await $.send(a,B,I1,{kind:"human"}),W([]),$y(Z,!0)`
- Feature 4: every variable in `requestToolPermission` shifted one position and the stats helper was renamed `iA0`→`jA$`. Vars are now `$`=channelId, `Q`=toolName, `J`=inputs, `X`=suggestions, `Y`=abortSignal, `W`=result. The Chrome-MCP early-return guard and the `sendRequest` argument order are unchanged. The function now ends `return jA$(Q,W),W.result}`

## [0.6.45] — 2026-08-25

Updated the Feature 1, 2, 3, and 4 patch strings for Claude Code v2.1.245. Feature 5 was unaffected.

v2.1.245 switched minifiers. Identifiers are now `$`, `J`, `X`, `Y`, `Q`, `Z`, `W` and suffixed names like `D1`, `Y1`, `tk`, instead of the `e`/`t`/`r`/`ie`/`_e` style used since v2.1.162. Every webview and extension patch site changed as a result, so expect no name to carry over from the tables above.

- Feature 1: the main chat view component is `b30`, the `useRef` alias is `D1`, and the `useState` alias is `Y1`. The includeSelection state pair is `[M,w]`, so the site is now `D=D1(!0),[M,w]=Y1(!0),[_,O]=Y1(!1)`
- Feature 2: the submit handler is `j4` (via `v0`/useCallback) and uses its callback argument `a` for the command text. The session object is `$` (was `e`), isSlashCommand is `Q1`, effective includeSelection is `I1=M&&!Q1`, attached files are `B` with setter `W`, the includeSelection reset setter is `w`, and the scroll function is `tk` with ref `Z`. The site is now `await $.send(a,B,I1,{kind:"human"}),W([]),tk(Z,!0)`
- Feature 3: the compact button component is `c90` and its `onCompact` prop is `Y` (was `i`), so the site is `click to compact\`,onClick:Y,onMouseEnter:`. The dialog's confirm branch calls `Y()`
- Feature 4: the Chrome-MCP early-return guard and the `sendRequest` argument order are unchanged, but every variable was renamed: `$`=channelId, `J`=toolName, `X`=inputs, `Y`=suggestions, `Q`=abortSignal, `W`=result, and the stats helper is `iA0`. The function now ends `return iA0(J,W),W.result}`

## [0.6.44] — 2026-08-23

Updated the Feature 1 and 2 patch strings for Claude Code v2.1.241. Features 3, 4, and 5 were unaffected this time.

- Feature 1: the `useRef` alias changed `me`→`_e` and the `useState` alias changed `te`→`ie`, so the site is back to `_=_e(!0),[C,x]=ie(!0),[y,w]=ie(!1)`. The includeSelection state pair stays `[C,x]`. The main chat view component is `bct`
- Feature 2: the submit handler is `xr` (via `Bt`/useCallback) and uses its callback argument `K` for the command text (was `H`). isSlashCommand is `oe` (was `ne`), effective includeSelection is `Re=C&&!oe` (was `le`), and the scroll function was renamed `HN`→`XN`. Attached files `h`, attached-files setter `p`, includeSelection reset setter `x`, and scroll ref `r` are unchanged. The site is now `await e.send(K,h,Re,{kind:"human"}),p([]),XN(r,!0)`

## [0.6.43] — 2026-08-22

Updated the Feature 1, 2, and 4 patch strings for Claude Code v2.1.239. Features 3 and 5 were unaffected this time.

- Feature 1: the `useRef` alias changed `_e`→`me` and the `useState` alias changed `ie`→`te`, so the site is now `_=me(!0),[C,x]=te(!0),[y,w]=te(!1)`. The includeSelection state pair stays `[C,x]`. The main chat view component is `Irt`
- Feature 2: the submit handler still uses its callback argument `H` directly for the command text. isSlashCommand `ne`, effective includeSelection `le=C&&!ne`, attached files `h`, attached-files setter `p`, includeSelection reset setter `x`, and scroll ref `r` are unchanged. Only the scroll function was renamed `FN`→`HN`, so the site is now `await e.send(H,h,le,{kind:"human"}),p([]),HN(r,!0)`
- Feature 4: only the stats helper was renamed `lRe`→`tIe`; function now ends `return tIe(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.42] — 2026-08-21

Fixed the auto-update watcher so it builds the `.vsix` again. The v2.1.236 and v2.1.238 runs fixed their patches and committed, but produced no package.

- `@vscode/vsce` is now a devDependency with an `npm run vsix` script. `npx @vscode/vsce package` resolved the unpinned spec against `registry.npmjs.org` on every run, which the Bash sandbox blocks. The sandbox was enabled globally on 2026-08-19, and every watcher run after that failed at the packaging step with a 403
- `scripts/on-claude-update.sh` now runs `npm run vsix` itself after the headless Claude run commits, instead of asking Claude to package. The script runs outside the sandbox, and a packaging failure is now reported in the notification instead of passing silently

## [0.6.41] — 2026-08-20

Updated the Feature 4 patch string for Claude Code v2.1.238. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: only the stats helper was renamed `$Oe`→`lRe`; function now ends `return lRe(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.40] — 2026-08-19

Updated the Feature 1, 2, and 4 patch strings for Claude Code v2.1.236. Features 3 and 5 were unaffected this time.

- Feature 1: the `useRef` alias changed `ge`→`_e` (the `useState` alias stays `ie`), so the site is now `_=_e(!0),[C,x]=ie(!0),[y,w]=ie(!1)`. The includeSelection state pair stays `[C,x]`. The main chat view component is `Crt`
- Feature 2: the submit handler is `_r` (via `Ht`/useCallback) and uses its callback argument `H` directly for the command text (was `ve`). isSlashCommand is `ne` (was `ot`), effective includeSelection is `le=C&&!ne` (was `O`), and the scroll function was renamed `TN`→`FN`. Attached files `h`, attached-files setter `p`, includeSelection reset setter `x`, and scroll ref `r` are unchanged. The site is now `await e.send(H,h,le,{kind:"human"}),p([]),FN(r,!0)`
- Feature 4: only the stats helper was renamed `zAe`→`$Oe`; function now ends `return $Oe(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.39] — 2026-08-18

Updated the Feature 1, 2, and 4 patch strings for Claude Code v2.1.235. Features 3 and 5 were unaffected this time.

- Feature 1: the `useState` alias changed `ne`→`ie` (the `useRef` alias stays `ge`), so the site is now `_=ge(!0),[C,x]=ie(!0),[y,w]=ie(!1)`. The includeSelection state pair stays `[C,x]`. The main chat view component is `$ot`
- Feature 2: the submit handler is `Ki` (via `zt`/useCallback) and still uses its callback argument `ve` directly for the command text. isSlashCommand is `ot` (was `st`) and effective includeSelection is `O=C&&!ot` (was `Vt`). The scroll function `TN`, attached files `h`, attached-files setter `p`, includeSelection reset setter `x`, and scroll ref `r` are unchanged. The site is now `await e.send(ve,h,O,{kind:"human"}),p([]),TN(r,!0)`
- Feature 4: only the stats helper was renamed `IAe`→`zAe`; function now ends `return zAe(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.38] — 2026-08-17

Updated the Feature 4 patch string for Claude Code v2.1.234. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: only the stats helper was renamed `nAe`→`IAe`; function now ends `return IAe(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.37] — 2026-08-14

Updated the Feature 4 patch string for Claude Code v2.1.233. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: only the stats helper was renamed `XTe`→`nAe`; function now ends `return nAe(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.36] — 2026-08-14

Updated the Feature 2 and 4 patch strings for Claude Code v2.1.232. Features 1, 3, and 5 were unaffected this time.

- Feature 2: isSlashCommand is `st` (was `rt`) and the scroll function was renamed `EN`→`TN`. The command text is still the submit callback's argument `ve`, effective includeSelection is still `Vt=C&&!st`, and attached files `h`, attached-files setter `p`, includeSelection reset setter `x`, and scroll ref `r` are unchanged. The site is now `await e.send(ve,h,Vt,{kind:"human"}),p([]),TN(r,!0)`. The main chat view component is `Uot` and the submit handler is `zo` (via `Ut`/useCallback)
- Feature 4: only the stats helper was renamed `OTe`→`XTe`; function now ends `return XTe(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.35] — 2026-08-12

Updated the Feature 1, 2, and 4 patch strings for Claude Code v2.1.229. Features 3 and 5 were unaffected this time.

- Feature 1: the `useRef` alias changed `_e`→`ge` and the `useState` alias changed `ie`→`ne`, so the site is now `_=ge(!0),[C,x]=ne(!0),[y,w]=ne(!1)`. The includeSelection state pair stays `[C,x]`. The main chat view component is `Bot`
- Feature 2: the submit handler still uses its callback argument directly for the command text, now `ve` (was `xe`). isSlashCommand is `rt` (was `Lt`), effective includeSelection is `Vt=C&&!rt` (was `jt`), and the scroll function was renamed `kN`→`EN`. Attached files `h`, attached-files setter `p`, includeSelection reset setter `x`, and scroll ref `r` are unchanged. The site is now `await e.send(ve,h,Vt,{kind:"human"}),p([]),EN(r,!0)`
- Feature 4: only the stats helper was renamed `_Ce`→`OTe`; function now ends `return OTe(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.34] — 2026-08-11

Updated the Feature 1, 2, and 4 patch strings for Claude Code v2.1.228. Features 3 and 5 were unaffected this time.

- Feature 1: the `useRef` alias changed `we`→`_e` and the includeSelection setter changed `y`→`x` (the `useState` alias stays `ie`), so the site is now `_=_e(!0),[C,x]=ie(!0),[y,w]=ie(!1)`. The main chat view component is `not`
- Feature 2: the submit handler is `Dr` (via `zt`/useCallback) and still uses its callback argument directly for the command text, now `xe` (was `ve`). isSlashCommand is `Lt` (was `_t`), effective includeSelection is `jt=C&&!Lt` (was `bt`), the scroll function was renamed `HD`→`kN`, and the includeSelection reset setter is `x` (was `y`). Attached files `h`, attached-files setter `p`, and scroll ref `r` are unchanged. The site is now `await e.send(xe,h,jt,{kind:"human"}),p([]),kN(r,!0)`
- Feature 4: only the stats helper was renamed `Sme`→`_Ce`; function now ends `return _Ce(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.33] — 2026-08-08

Updated the Feature 1, 2, and 4 patch strings for Claude Code v2.1.226. Features 3 and 5 were unaffected this time.

- Feature 1: the `useRef` alias changed `Se`→`we` (the `useState` alias stays `ie`), so the site is now `_=we(!0),[C,y]=ie(!0),[x,w]=ie(!1)`. The main chat view component is `tJe`
- Feature 2: the submit handler dropped its separate command-text local and now uses the callback argument `ve` directly (was `_e`); isSlashCommand is `_t` (was `ot`), effective includeSelection is `bt=C&&!_t` (was `Wt`), and the scroll function was renamed `BD`→`HD`. Attached files `h`, attached-files setter `p`, includeSelection reset setter `y`, and scroll ref `r` are unchanged. The site is now `await e.send(ve,h,bt,{kind:"human"}),p([]),HD(r,!0)`
- Feature 4: only the stats helper was renamed `Yfe`→`Sme`; function now ends `return Sme(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.32] — 2026-08-07

Updated the Feature 4 patch string for Claude Code v2.1.224. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: only the stats helper was renamed `Ave`→`Yfe`; function now ends `return Yfe(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.31] — 2026-08-06

Updated the Feature 4 patch string for Claude Code v2.1.223. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: only the stats helper was renamed `fve`→`Ave`; function now ends `return Ave(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.30] — 2026-08-04

Updated the Feature 4 patch string for Claude Code v2.1.222. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: only the stats helper was renamed `Q_e`→`fve`; function now ends `return fve(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.29] — 2026-08-03

Updated the Feature 1, Feature 2, and Feature 4 patch strings for Claude Code v2.1.221. Features 3 and 5 were unaffected this time.

- Feature 1: the `useState` alias in the main chat view was renamed `ne`→`ie`; the site is now `_=Se(!0),[C,y]=ie(!0),[x,w]=ie(!1)`. The `useRef` alias `Se` and the destructured state names are unchanged. The main chat view component is now `NQe`
- Feature 2: the submit handler renamed nearly every local. Command text is `_e` (was `K`), isSlashCommand is `ot` (was `Re`), effective includeSelection is `Wt` (was `ct`), and the scroll function is `BD` (was `OD`). Attached files `h`, the attached-files setter `p`, the includeSelection reset setter `y`, and the scroll ref `r` are unchanged; the site is now `await e.send(_e,h,Wt,{kind:"human"}),p([]),BD(r,!0)`
- Feature 4: only the stats helper was renamed `J_e`→`Q_e`; function now ends `return Q_e(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.28] — 2026-07-21

Updated the Feature 4 patch string for Claude Code v2.1.217. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: only the stats helper was renamed `V_e`→`J_e`; function now ends `return J_e(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.27] — 2026-07-20

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.216. Features 1, 3, and 5 were unaffected this time.

- Feature 2: the submit handler's scroll function was renamed `PD`→`OD` and the isSlashCommand local is now `Re` (was `De`); the site is now `await e.send(K,h,ct,{kind:"human"}),p([]),OD(r,!0)`. Command text `K`, attached files `h`, effective includeSelection `ct`, and the includeSelection reset setter `y` are unchanged
- Feature 4: only the stats helper was renamed `W_e`→`V_e`; function now ends `return V_e(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.26] — 2026-07-17

Updated the Feature 4 patch string for Claude Code v2.1.214. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: only the stats helper was renamed `M_e`→`W_e`; function now ends `return W_e(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.25] — 2026-07-16

Updated the Feature 4 patch string for Claude Code v2.1.212. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: only the stats helper was renamed `Rue`→`M_e`; function now ends `return M_e(t,s),s.result}`. The Chrome-MCP early-return guard, the `sendRequest` argument order (`suggestions:n},i`, so suggestions is `n` and abortSignal is `i`), and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.24] — 2026-07-15

Updated the Feature 4 patch string for Claude Code v2.1.211. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: the `sendRequest` call's `suggestions`/`abortSignal` argument names reverted again (`suggestions:i},n` → `suggestions:n},i`, so suggestions is `n` and abortSignal is `i`, matching v2.1.208) and the stats helper was renamed `Sue`→`Rue`; function now ends `return Rue(t,s),s.result}`. The Chrome-MCP early-return guard and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.23] — 2026-07-15

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.210. Features 1, 3, and 5 were unaffected this time.

- Feature 2: the `e.send` call gained a fourth argument `{kind:"human"}`; all other vars unchanged (command text arg `K`, isSlashCommand `De`, effective includeSelection `ct`, attached-files setter `p`, includeSelection reset setter `y`, scroll fn `PD`). New site: `await e.send(K,h,ct,{kind:"human"}),p([]),PD(r,!0)`
- Feature 4: the `sendRequest` call's `suggestions`/`abortSignal` argument names reverted (`suggestions:n},i` → `suggestions:i},n`, so suggestions is `i` and abortSignal is `n` again) and the stats helper was renamed `xue`→`Sue`; function now ends `return Sue(t,s),s.result}`. The Chrome-MCP early-return guard and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.22] — 2026-07-13

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.208. Features 1, 3, and 5 were unaffected this time.

- Feature 2: the submit handler's scroll fn was renamed `OD`→`PD`; all other vars unchanged (command text arg `K`, isSlashCommand `De`, effective includeSelection `ct`, attached-files setter `p`, includeSelection reset setter `y`). New site: `await e.send(K,h,ct),p([]),PD(r,!0)`
- Feature 4: the `sendRequest` call swapped the `suggestions`/`abortSignal` argument names (`suggestions:i},n` → `suggestions:n},i`, so suggestions is now `n` and abortSignal is `i`) and the stats helper was renamed `uue`→`xue`; function now ends `return xue(t,s),s.result}`. The Chrome-MCP early-return guard and the remaining vars (`e`=channelId, `t`=toolName, `r`=inputs, `s`=result) are unchanged

## [0.6.21] — 2026-07-11

Updated the Feature 4 patch string for Claude Code v2.1.207. Only the stats helper was renamed; no behavior change. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: stats helper `Kle`→`uue`; function now ends `return uue(t,s),s.result}`. All surrounding variable names (`e`=channelId, `t`=toolName, `r`=inputs, `i`=suggestions, `n`=abortSignal, `s`=result) and the Chrome-MCP early-return guard unchanged

## [0.6.20] — 2026-07-10

Updated the Feature 4 patch string for Claude Code v2.1.206. Only the stats helper was renamed; no behavior change. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: stats helper `Wce`→`Kle`; function now ends `return Kle(t,s),s.result}`. All surrounding variable names (`e`=channelId, `t`=toolName, `r`=inputs, `i`=suggestions, `n`=abortSignal, `s`=result) and the Chrome-MCP early-return guard unchanged

## [0.6.19] — 2026-07-08

Updated the Feature 1, 2, and 4 patch strings for Claude Code v2.1.205. The webview minifier reassigned the `useState` alias again and the submit handler's variable names shifted; the plan-mode permission function only had its stats helper renamed. Features 3 and 5 were unaffected.

- Feature 1: `useState` alias changed `ie`→`ne`. The `useState` triple is now `_=Se(!0),[C,y]=ne(!0),[x,w]=ne(!1)`
- Feature 2: submit handler vars changed — command text arg `ne`→`K`, isSlashCommand `Je`→`De`, effective includeSelection `Dt`→`ct`, scroll fn stays `OD`. The includeSelection reset setter stays `y`
- Feature 4: stats helper `Bce`→`Wce`; function now ends `return Wce(t,s),s.result}`. All surrounding variable names (`e`=channelId, `t`=toolName, `r`=inputs, `i`=suggestions, `n`=abortSignal, `s`=result) unchanged

This release was applied manually: the launchd watcher detected v2.1.205 and ran the health check correctly, but the headless `claude -p` auto-fix failed with a `401 Invalid authentication credentials` error after Anthropic forced a re-login.

## [0.6.18] — 2026-07-07

Updated the Feature 1, 2, and 4 patch strings for Claude Code v2.1.204. The webview minifier reassigned the React hook aliases and renamed the main chat view, and the plan-mode permission function gained a new early-return guard. Features 3 and 5 were unaffected.

- Feature 1: main chat view renamed `De1`→`_Qe`; hook aliases changed (`ne`→`ie` for `useState`, `ke`→`Se` for `useRef`). The `useState` triple is now `_=Se(!0),[C,y]=ie(!0),[x,w]=ie(!1)`
- Feature 2: submit handler vars changed — command text arg `K`→`ne`, isSlashCommand `Ee`→`Je`, effective includeSelection `_t`→`Dt`, scroll fn `PD`→`OD`. The includeSelection reset setter stays `y`
- Feature 4: the early-return guard changed to a Chrome-MCP check and the result var was renamed `o`→`s`; stats helper stays `Bce`; function now ends `return Bce(t,s),s.result}`. Vars `e`=channelId, `t`=toolName, `r`=inputs, `i`=suggestions, `n`=abortSignal, `s`=result

## [0.6.17] — 2026-07-07

Updated the Feature 4 patch string for Claude Code v2.1.202. Only the stats helper was renamed; no behavior change. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: stats helper `fae`→`Bce`; function now ends `return Bce(t,o),o.result}`. All surrounding variable names (`e`=channelId, `t`=toolName, `r`=inputs, `i`=suggestions, `n`=abortSignal, `o`=result) unchanged

## [0.6.16] — 2026-07-03

Updated the Feature 4 patch string for Claude Code v2.1.200. Only the stats helper was renamed; no behavior change. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: stats helper `lae`→`fae`; function now ends `return fae(t,o),o.result}`. All surrounding variable names (`e`=channelId, `t`=toolName, `r`=inputs, `i`=suggestions, `n`=abortSignal, `o`=result) unchanged

## [0.6.15] — 2026-07-01

Updated the Feature 4 patch string for Claude Code v2.1.198. Only the stats helper was renamed; no behavior change. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: stats helper `Loe`→`lae`; function now ends `return lae(t,o),o.result}`. All surrounding variable names (`e`=channelId, `t`=toolName, `r`=inputs, `i`=suggestions, `n`=abortSignal, `o`=result) unchanged

## [0.6.14] — 2026-06-29

Updated the Feature 4 patch string for Claude Code v2.1.196. Only the stats helper was renamed; no behavior change. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: stats helper `Noe`→`Loe`; function now ends `return Loe(t,o),o.result}`. All surrounding variable names (`e`=channelId, `t`=toolName, `r`=inputs, `i`=suggestions, `n`=abortSignal, `o`=result) unchanged

## [0.6.13] — 2026-06-26

Updated the Feature 2 patch string for Claude Code v2.1.195. Only the scroll function was renamed; no behavior change. Features 1, 3, 4, and 5 were unaffected this time.

- Feature 2: submit-handler scroll fn `MD`→`PD`; command arg `K`, attachedFiles setter `p`, isSlashCommand flag `Ee` (local `let Ee=K.trim().startsWith("/")`), effective includeSelection `_t`, and includeSelection setter `y` all unchanged

## [0.6.12] — 2026-06-25

Updated the Feature 1, Feature 2, and Feature 4 patch strings for Claude Code v2.1.193. Internal variable names changed; no behavior change. Features 3 and 5 were unaffected this time.

- Feature 1: `useState` helper renamed `oe`→`ne` (still bare, no React namespace); includeSelection state is `[C,y]=ne(!0)` → `ne(!1)` (useRef helper `ke` and next state `[x,w]` unchanged)
- Feature 2: submit-handler `useState` namespace `oe`→`ne` propagated through; scroll fn `ND`→`MD`, isSlashCommand flag `Me`→`Ee` (local `let Ee=K.trim().startsWith("/")`), effective includeSelection `bt`→`_t`; command arg `K` and includeSelection setter `y` unchanged
- Feature 4: stats helper `Poe`→`Noe`; function now ends `return Noe(t,o),o.result}`

## [0.6.11] — 2026-06-25

Updated the Feature 1, Feature 2, and Feature 4 patch strings for Claude Code v2.1.191. Internal variable names changed; no behavior change. Features 3 and 5 were unaffected this time.

- Feature 1: includeSelection state setter renamed `[C,x]`→`[C,y]` and next state `[y,w]`→`[x,w]`; still `oe(!0)` → `oe(!1)`
- Feature 2: submit-handler scroll fn `DM`→`ND`, isSlashCommand flag `Ne`→`Me` (local `let Me=K.trim().startsWith("/")`), includeSelection setter `x`→`y`; command arg `K` and effective includeSelection `bt` unchanged
- Feature 4: stats helper `Eoe`→`Poe`; function now ends `return Poe(t,o),o.result}`

## [0.6.10] — 2026-06-24

Updated the Feature 1 patch string for Claude Code v2.1.190. Internal variable name changed; no behavior change. Features 2, 3, 4, and 5 were unaffected this time.

- Feature 1: `useRef` helper renamed `Ie`→`ke`; includeSelection state is still `[C,x]=oe(!0)` → `oe(!1)`

## [0.6.9] — 2026-06-24

Updated the Feature 2 and Feature 4 patch strings for Claude Code v2.1.187. Internal variable names changed; no behavior change. Features 1, 3, and 5 were unaffected this time.

- Feature 2: submit-handler scroll fn `TM`→`DM` (command arg `K`, isSlashCommand `Ne`, effective includeSelection `bt`, includeSelection setter `x` all unchanged)
- Feature 4: stats helper `boe`→`Eoe`; function now ends `return Eoe(t,o),o.result}`

## [0.6.8] — 2026-06-22

Updated the Feature 1, Feature 2, and Feature 4 patch strings for Claude Code v2.1.186. Internal variable names changed; no behavior change. Features 3 and 5 were unaffected this time.

- Feature 1: `useRef`/`useState` helpers are now bare `Ie`/`oe` (no React namespace); includeSelection state is `[C,x]=oe(!0)` → `oe(!1)`
- Feature 2: submit handler vars changed — command arg `$`→`K`, isSlashCommand `De`→`Ne`, effective includeSelection `gt`→`bt`, scroll fn `zN`→`TM`; includeSelection setter is now `x` (toggle-reset and slash-command skip logic unchanged)
- Feature 4: stats helper `moe`→`boe`; function now ends `return boe(t,o),o.result}`

## [0.6.7] — 2026-06-18

Updated the Feature 4 patch string for Claude Code v2.1.183. Internal variable name changed; no behavior change. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: stats helper `coe`→`moe`; function now ends `return moe(t,o),o.result}`

## [0.6.6] — 2026-06-16

Updated the Feature 4 patch string for Claude Code v2.1.179. Internal variable name changed; no behavior change. Features 1, 2, 3, and 5 were unaffected this time.

- Feature 4: stats helper `aoe`→`coe`; function now ends `return coe(t,o),o.result}`

## [0.6.5] — 2026-06-15

Updated the Feature 1, Feature 2, and Feature 4 patch strings for Claude Code v2.1.178. Internal variable names changed; no behavior change.

- Feature 1: React namespace `Ke`→`je` in the `useRef`/`useState` destructuring
- Feature 2: React namespace `Ke`→`je` and scroll function `VN`→`zN` (slash-command skip and toggle reset logic unchanged)
- Feature 4: stats helper `noe`→`aoe`; function now ends `return aoe(t,o),o.result}`

## [0.6.4] — 2026-06-12

Updated the Feature 4 patch string for Claude Code v2.1.177. Internal variable name changed; no behavior change. Feature 2 was unaffected this time.

- Feature 4: stats helper `Lse`→`noe`; function now ends `return noe(t,o),o.result}`

## [0.6.3] — 2026-06-11

Updated Feature 2 and Feature 4 patch strings for Claude Code v2.1.174. Internal variable names changed; no behavior change.

- Feature 2: scroll function `BN`→`VN` (slash-command skip and toggle reset logic unchanged)
- Feature 4: stats helper `Mse`→`Lse`; function now ends `return Lse(t,o),o.result}`

## [0.6.2] — 2026-06-10

Prepared the project for public sharing.

- Added an MIT `LICENSE` (with an AS-IS / no-liability disclaimer and a note that it grants no rights in Anthropic's proprietary Claude Code code); set `"license": "MIT"` in `package.json`.
- Expanded the README disclaimer with a "Legal and terms" section: unofficial/unaffiliated notice, links to Anthropic's terms, and the note that the optional watcher's automated `claude -p` use should authenticate with an Anthropic API key (not subscription login) per Anthropic's Consumer Terms.
- Renamed the publisher and launchd label from `bcerecero` to `Blake-C` (plist file is now `launchd/com.Blake-C.claude-overwrite-watcher.plist`).

## [0.6.1] — 2026-06-10

Made the watcher launchd agent invoke its script directly (it has a `#!/bin/bash` shebang + executable bit) instead of via `/bin/bash`, so the macOS "Allow in the Background" entry displays as the script name rather than a generic "bash". `install-watcher.sh` now ensures the script is executable before loading.

## [0.6.0] — 2026-06-10

Added an optional macOS launchd watcher that auto-detects Claude Code updates and self-heals broken patches.

- Split the vscode-free patch data and pure helpers (`PATCHES`, `applyPatch`, `revertPatch`, `getPatchesByTarget`) into `src/patch-defs.ts` so Node tooling can reuse them; `src/patches.ts` now keeps only the vscode-dependent IO. No behavior change to the extension.
- Added `scripts/check-patches.ts` — a deterministic health check (Node 24+ native TS) that reports whether every patch still matches the installed files (exit 0 healthy / 2 broken), reusing the extension's own `applyPatch`.
- Added `scripts/on-claude-update.sh` + `launchd/com.Blake-C.claude-overwrite-watcher.plist` — a `WatchPaths` agent on `~/.vscode/extensions` that runs the health check on each Claude Code update and, **only when a patch has actually broken**, launches headless `claude -p` (scoped `--allowedTools`, confined to the repo) to rewrite the strings on a new `auto/patch-update-<version>` branch. Never touches `main`, never installs.
- Added npm scripts: `check-patches`, `watcher:install`, `watcher:uninstall`, `watcher:run`, plus `scripts/install-watcher.sh` / `uninstall-watcher.sh`.

## [0.5.1] — 2026-06-10

Updated Feature 2 and Feature 4 patch strings for Claude Code v2.1.172. Internal variable names changed; no behavior change.

- Feature 2: command arg `q`→`$`, effective include-selection `_t`→`gt` (slash-command skip and toggle reset logic unchanged)
- Feature 4: stats helper `Ase`→`Mse`; function now ends `return Mse(t,o),o.result}`

## [0.4.8] — 2026-06-05

Updated patch strings for Claude Code v2.1.165. Internal variable names in `webview/index.js` and `extension.js` changed; all four webview/extension patches updated accordingly. No behavior change.

- Patch 1: `[P,_]=n1.useState` → `[v,x]=Ye.useState`
- Patch 2: `$.send(v1,B,l1)` → `e.send(Oe,h,je)`; slash flag `q1`→`ae`, setter `_`→`x`, scroll `Nk`→`IN`
- Patch 3: compact button handler renamed `J`→`i`
- Patch 4: variable renames `z/V/B/N/K/Z/E80` → `e/t/r/i/n/o/Tse`; also fixed latent variable-shadowing bug in `_mn` (inner regex match renamed `r`→`_m` to avoid shadowing outer `r`=inputs)

## [0.4.7] — 2026-05-22

Updated Feature 2 and Feature 4 patch strings for Claude Code v2.1.162.

## [0.4.6] — 2026-05-12

Fixed Feature 2 include-selection toggle reset.

## [0.4.5] — 2026-05-08

Updated Feature 2 patch strings for Claude Code v2.1.158.

## [0.4.4] — 2026-05-07

Updated Feature 4 patch strings for Claude Code v2.1.158.
