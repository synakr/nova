// @ts-nocheck
// Browser Space background service worker.
// Chrome APIs are only accessed inside WXT's background lifecycle.
export default defineBackground(() => {
  if (import.meta.env.SSR) return;

// Browser Space — Manifest V3 service worker
async function inject(tabId: number) {
  // WXT registers the bundled content script automatically on page navigation.
  // Existing tabs need a refresh after installation/update to load that bundle.
  try {
    await chrome.tabs.sendMessage(tabId, { type: "BROWSER_SPACE_REINIT" });
    return true;
  } catch {
    return false;
  }
}
async function broadcast(type, payload = {}) {
  const tabs = await chrome.tabs.query({});
  await Promise.all(tabs.filter(t=>Number.isInteger(t.id)).map(t=>chrome.tabs.sendMessage(t.id,{type, ...payload}).catch(()=>{})));
}
async function activeTab() {
  const [tab] = await chrome.tabs.query({active:true,lastFocusedWindow:true});
  if (!tab?.id) throw new Error("No active tab.");
  return tab;
}
function destination(value) {
  const s=String(value||"").trim();
  if(!s)return "";
  if(/^(https?|ftp):\/\//i.test(s))return s;
  if(/^(localhost|[\w-]+(\.[\w-]+)+)(:\d+)?(\/.*)?$/i.test(s)&&!/\s/.test(s))return "https://"+s;
  return "https://www.google.com/search?q="+encodeURIComponent(s);
}

async function mediaTargetTab() {
  const [active] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  const audible = await chrome.tabs.query({ audible: true });
  return audible.find(tab => tab.id === active?.id) || audible[0] || active || null;
}

async function forwardMediaRequest(type, action) {
  const tab = await mediaTargetTab();
  if (!tab?.id) return { ok: false, error: "No active tab is available." };
  try {
    const response = await chrome.tabs.sendMessage(tab.id, { type, action });
    return response || { ok: false, error: "The active page did not respond. Refresh the tab and try again." };
  } catch {
    return { ok: false, error: "This page cannot be controlled. Refresh it or switch to a media tab." };
  }
}

chrome.runtime.onMessage.addListener((m,sender,reply)=>{
  (async()=>{
    try{
      switch(m?.type){
        case "MUSIC_GET_STATE":
          return await forwardMediaRequest("BROWSER_SPACE_MEDIA", "state");
        case "MUSIC_CONTROL":
          return await forwardMediaRequest("BROWSER_SPACE_MEDIA", String(m.action || ""));
        case "TOGGLE_FULLSCREEN":{
          const w=await chrome.windows.getCurrent(),state=w.state==="fullscreen"?"normal":"fullscreen";
          await chrome.windows.update(w.id,{state});return {ok:true,state};
        }
        case "APPLY_LEFT_TABBAR":{
          const tabs=await chrome.tabs.query({});
          const results=await Promise.all(tabs.filter(t=>Number.isInteger(t.id)).map(t=>inject(t.id)));
          return {ok:results.some(Boolean),injected:results.filter(Boolean).length,skipped:results.filter(x=>!x).length};
        }
        case "GET_TABS":{
          const tabs=await chrome.tabs.query({currentWindow:true});
          const enriched=await Promise.all(tabs.map(async t=>{
            let bookmarked=false;
            if(t.url && /^https?:\/\//i.test(t.url)){
              const matches=await chrome.bookmarks.search({url:t.url});
              bookmarked=matches.some(item=>item.url===t.url);
            }
            return {
              id:t.id,
              title:t.title||t.url||"New tab",
              url:t.url||"",
              favIconUrl:t.favIconUrl||"",
              active:!!t.active,
              bookmarked
            };
          }));
          return {ok:true,tabs:enriched};
        }
        case "TOGGLE_TAB_BOOKMARK":{
          const tab=Number.isInteger(m.tabId)
            ? await chrome.tabs.get(m.tabId)
            : await activeTab();
          const url=String(tab.url||m.url||"");
          if(!/^https?:\/\//i.test(url)){
            return {ok:false,error:"This page cannot be bookmarked."};
          }
          const matches=await chrome.bookmarks.search({url});
          const existing=matches.find(item=>item.url===url);
          if(existing){
            await chrome.bookmarks.remove(existing.id);
            return {ok:true,bookmarked:false};
          }
          await chrome.bookmarks.create({
            title:tab.title||m.title||url,
            url
          });
          return {ok:true,bookmarked:true};
        }
        case "GET_DOWNLOADS":{
          const items = await chrome.downloads.search({orderBy:["-startTime"],limit:30});
          return {ok:true,downloads:items.map(item=>({
            id:item.id,
            filename:item.filename||item.url||"Download",
            url:item.url||"",
            state:item.state||"in_progress",
            paused:!!item.paused,
            danger:item.danger||"safe",
            mime:item.mime||"",
            totalBytes:item.totalBytes||0,
            bytesReceived:item.bytesReceived||0,
            startTime:item.startTime||"",
            endTime:item.endTime||"",
            exists:item.exists!==false
          }))};
        }
        case "OPEN_DOWNLOAD":{
          const id=Number(m.downloadId);
          if(!Number.isInteger(id)) return {ok:false,error:"Invalid download."};
          if(m.reveal) await chrome.downloads.show(id);
          else await chrome.downloads.open(id);
          return {ok:true};
        }
        case "OPEN_DOWNLOADS":
        case "OPEN_DOWNLOADS_PAGE":{
          await chrome.tabs.create({url:"chrome://downloads/"});
          return {ok:true};
        }
        case "GET_ACTIVE_TAB":{
          const t=await activeTab(),matches=await chrome.bookmarks.search({url:t.url||""});
          return {ok:true,tab:{id:t.id,url:t.url||"",title:t.title||"",bookmarked:matches.some(b=>b.url===t.url)}};
        }
        case "NAVIGATE":{
          const t=await activeTab(),url=destination(m.value);
          if(!url)return {ok:false,error:"Enter a URL or search term."};
          await chrome.tabs.update(t.id,{url});return {ok:true};
        }
        case "GO_BACK":{const t=await activeTab();await chrome.tabs.goBack(t.id);return {ok:true};}
        case "GO_FORWARD":{const t=await activeTab();await chrome.tabs.goForward(t.id);return {ok:true};}
        case "RELOAD_TAB":{const t=await activeTab();await chrome.tabs.reload(t.id);return {ok:true};}
        case "TOGGLE_BOOKMARK":{
          const t=await activeTab();
          if(!t.url||/^(chrome|chrome-extension|edge):\/\//i.test(t.url))return {ok:false,error:"This page cannot be bookmarked."};
          const found=(await chrome.bookmarks.search({url:t.url})).find(b=>b.url===t.url);
          if(found){await chrome.bookmarks.remove(found.id);return {ok:true,bookmarked:false};}
          await chrome.bookmarks.create({title:t.title||t.url,url:t.url});return {ok:true,bookmarked:true};
        }
        case "SWITCH_TAB":{
          await chrome.tabs.update(m.tabId,{active:true});
          const t=await chrome.tabs.get(m.tabId);await chrome.windows.update(t.windowId,{focused:true});return {ok:true};
        }
        case "CREATE_TAB":{
          const properties={active:m.active!==false};
          if(typeof m.url==="string" && /^https?:\/\//i.test(m.url)){
            properties.url=m.url;
          }
          const created=await chrome.tabs.create(properties);
          return {ok:true,tabId:created.id};
        }
        case "CLOSE_TAB":await chrome.tabs.remove(m.tabId);return {ok:true};
        default:return {ok:false,error:"Unknown command."};
      }
    }catch(e){return {ok:false,error:e?.message||String(e)};}
  })().then(reply);
  return true;
});
chrome.tabs.onCreated.addListener(()=>{broadcast("REFRESH_TABBAR");});
chrome.tabs.onRemoved.addListener(()=>{broadcast("REFRESH_TABBAR");});
chrome.tabs.onActivated.addListener(()=>{broadcast("REFRESH_TABBAR");broadcast("REFRESH_TOOLBAR");});
chrome.bookmarks.onCreated.addListener(()=>broadcast("REFRESH_TABBAR"));
chrome.bookmarks.onRemoved.addListener(()=>broadcast("REFRESH_TABBAR"));
chrome.bookmarks.onChanged.addListener(()=>broadcast("REFRESH_TABBAR"));

chrome.tabs.onUpdated.addListener(async(tabId,info)=>{
  if(info.status==="complete"){
    const prefs=await chrome.storage.local.get({leftTabbarEnabled:false,floatingToolbarEnabled:false});
    if(prefs.leftTabbarEnabled||prefs.floatingToolbarEnabled)await inject(tabId);
  }
  if(info.title||info.favIconUrl||info.url||info.status==="complete"){
    broadcast("REFRESH_TABBAR");broadcast("REFRESH_TOOLBAR");
  }
});
// Forward real download lifecycle events to each tab's Dynamic Island.
// Progress updates are included, but the content script only animates on state transitions.
chrome.downloads.onCreated.addListener((download) => {
  broadcast("DOWNLOAD_ACTIVITY", { download: {
    id: download.id,
    filename: download.filename || download.url || "Download",
    state: download.state,
    bytesReceived: download.bytesReceived || 0,
    totalBytes: download.totalBytes || 0,
  }});
  broadcast("REFRESH_TOOLBAR");
});
chrome.downloads.onChanged.addListener(async (delta) => {
  if (Number.isInteger(delta.id)) {
    try {
      const [download] = await chrome.downloads.search({ id: delta.id });
      if (download) broadcast("DOWNLOAD_ACTIVITY", { download: {
        id: download.id,
        filename: download.filename || download.url || "Download",
        state: download.state,
        bytesReceived: download.bytesReceived || 0,
        totalBytes: download.totalBytes || 0,
      }});
    } catch {}
  }
  broadcast("REFRESH_TOOLBAR");
});

});
