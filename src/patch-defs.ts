import * as path from 'path'

export const STATE_KEY_PATCHED_VERSION = 'patchedClaudeCodeVersion'
export const WEBVIEW_FILE = path.join('webview', 'index.js')
export const EXTENSION_FILE = 'extension.js'
export const PACKAGE_JSON_FILE = 'package.json'
export const BACKUP_SUFFIX = '.backup'

export interface Patch {
	name: string
	from: string
	to: string
	targetFile?: 'webview' | 'extension' | 'packageJson'
}

export const PATCHES: Patch[] = [
	{
		name: 'Feature 1: Send only a real selection, not the open file (selection update)',
		from: 'this.dismissedSelection=void 0,this.selection.value=e',
		to: 'this.dismissedSelection=void 0,this.selection.value=e?.selectedText?e:void 0',
	},
	{
		name: 'Feature 1: Send only a real selection, not the open file (selection seed)',
		from: 'seedSelection(e){if(!this.selection.value&&!this.dismissedSelection)this.selection.value=e}',
		to: 'seedSelection(e){if(!this.selection.value&&!this.dismissedSelection)this.selection.value=e?.selectedText?e:void 0}',
	},
	{
		name: 'Feature 2: Skip attachments on slash commands',
		from: 'await e.send(Z,k,An,{kind:"human"},{inlinePastes:Kn,canEdit:!Mn,fromCompactButton:ie,atPress:Ie}),To()',
		to: 'await e.send(Z,Mn?[]:k,An,{kind:"human"},{inlinePastes:Kn,canEdit:!Mn,fromCompactButton:ie,atPress:Ie}),To()',
	},
	{
		name: 'Feature 3: Confirm before compacting',
		from: 'click to compact`,onClick:()=>{l(!1),n()}',
		to: 'click to compact`,onClick:()=>{l(!1);const _d=document.createElement("dialog");_d.style.cssText="background:var(--vscode-editor-background);color:var(--vscode-editor-foreground);border:1px solid var(--vscode-widget-border,#454545);border-radius:6px;padding:20px;min-width:260px;box-shadow:0 4px 16px rgba(0,0,0,.4);font-family:var(--vscode-font-family);font-size:var(--vscode-font-size,13px)";_d.innerHTML=\'<form method="dialog" style="margin:0"><p style="margin:0 0 16px;line-height:1.5">Compact conversation now?<br>This cannot be undone.</p><div style="display:flex;gap:8px;justify-content:flex-end"><button value="cancel" style="padding:4px 14px;background:var(--vscode-button-secondaryBackground);color:var(--vscode-button-secondaryForeground);border:none;border-radius:3px;cursor:pointer;font:inherit">Cancel</button><button value="ok" autofocus style="padding:4px 14px;background:var(--vscode-button-background);color:var(--vscode-button-foreground);border:none;border-radius:3px;cursor:pointer;font:inherit">Compact</button></div></form>\';document.body.appendChild(_d);_d.showModal();_d.addEventListener("close",()=>{if(_d.returnValue==="ok")n();_d.remove()})}',
	},
	{
		name: 'Feature 4: Respect ~/.claude/settings.json permissions in plan mode',
		targetFile: 'extension',
		from: ',c=(await this.sendRequest(e,{type:"tool_permission_request",toolName:t,inputs:n,suggestions:a,...s},o)).result;',
		to: ';try{const _fs=require("fs"),_cs=JSON.parse(_fs.readFileSync(require("path").join(require("os").homedir(),".claude","settings.json"),"utf8")),_al=_cs?.permissions?.allow??[],_dl=_cs?.permissions?.deny??[],_mn=(_p)=>{const _m=_p.match(/^(\\w+)\\((.+)\\)$/);if(!_m)return _p===t;if(_m[1]!==t)return!1;const _cmd=typeof n==="object"&&n!==null?n.command??n.cmd??n.input??JSON.stringify(n):"";return new RegExp("^"+_m[2].replace(/\\*/g,".*")+"$").test(_cmd)};if(!_dl.some(_mn)&&_al.some(_mn))return{behavior:"allow",updatedInput:n}}catch(_e){}let c=(await this.sendRequest(e,{type:"tool_permission_request",toolName:t,inputs:n,suggestions:a,...s},o)).result;',
	},
	{
		name: 'Feature 5: Label panel as patched (activitybar container)',
		targetFile: 'packageJson',
		from: '"id": "claude-sidebar",\n\t\t\t\t\t"title": "Claude Code"',
		to: '"id": "claude-sidebar",\n\t\t\t\t\t"title": "Claude Code - Patched"',
	},
	{
		name: 'Feature 5: Label panel as patched (sessions container)',
		targetFile: 'packageJson',
		from: '"id": "claude-sessions-sidebar",\n\t\t\t\t\t"title": "Claude Code"',
		to: '"id": "claude-sessions-sidebar",\n\t\t\t\t\t"title": "Claude Code - Patched"',
	},
	{
		name: 'Feature 5: Label panel as patched (secondary sidebar container)',
		targetFile: 'packageJson',
		from: '"id": "claude-sidebar-secondary",\n\t\t\t\t\t"title": "Claude Code"',
		to: '"id": "claude-sidebar-secondary",\n\t\t\t\t\t"title": "Claude Code - Patched"',
	},
	{
		name: 'Feature 5: Label panel as patched (view name)',
		targetFile: 'packageJson',
		from: '"id": "claudeVSCodeSidebar",\n\t\t\t\t\t"name": "Claude Code"',
		to: '"id": "claudeVSCodeSidebar",\n\t\t\t\t\t"name": "Claude Code - Patched"',
	},
	{
		name: 'Feature 5: Label panel as patched (secondary view name)',
		targetFile: 'packageJson',
		from: '"id": "claudeVSCodeSidebarSecondary",\n\t\t\t\t\t"name": "Claude Code"',
		to: '"id": "claudeVSCodeSidebarSecondary",\n\t\t\t\t\t"name": "Claude Code - Patched"',
	},
]

export function applyPatch(
	content: string,
	patch: Patch
): { content: string; applied: boolean; alreadyPatched: boolean } {
	if (content.includes(patch.to)) {
		return { content, applied: false, alreadyPatched: true }
	}
	if (!content.includes(patch.from)) {
		return { content, applied: false, alreadyPatched: false }
	}
	return { content: content.replace(patch.from, patch.to), applied: true, alreadyPatched: false }
}

export function revertPatch(content: string, patch: Patch): { content: string; reverted: boolean } {
	if (!content.includes(patch.to)) {
		return { content, reverted: false }
	}
	return { content: content.replace(patch.to, patch.from), reverted: true }
}

export function getPatchesByTarget(target: 'webview' | 'extension' | 'packageJson'): Patch[] {
	if (target === 'webview') return PATCHES.filter(p => !p.targetFile || p.targetFile === 'webview')
	return PATCHES.filter(p => p.targetFile === target)
}
