import {mkdir,writeFile} from 'node:fs/promises';
const id='414e4d9d57e68120bd24e9d96062b590';
const humblePages = {
  "41ce4d9d57e68144a0a1f9d97c0fc21d": "index",
  "41ce4d9d57e68169a837ef2bc25dc28e": "01-ros2",
  "424e4d9d57e681e0b685eed57dff883f": "02-robotics",
  "41ce4d9d57e68115b5e3fd17a0f8d0c6": "03-turtlebot3",
  "41ce4d9d57e681f49105d78cca0dad0d": "04-nav2",
  "41ce4d9d57e68114baf6f5043052b1fb": "05-chassis",
  "41ce4d9d57e681daaabbda4dee1efc46": "06-moveit",
  "41ce4d9d57e681ce83f2c1a66244142b": "appendix-a",
  "41de4d9d57e68198bd20ca72295ec9a2": "appendix-b"
};
const humbleDir = 'docs/notion-sync/ros2-humble';
const assetDir = humbleDir + '/images';
let exportingHumble = false;

function chapterPath(id) {
  const slug = humblePages[id?.replaceAll('-', '')];
  return slug && './' + slug + '.md';
}

async function hostedImage(block, label) {
  const response = await fetch(block.image.file.url);
  if (!response.ok) throw Error('Could not download image ' + block.id + ': ' + response.status);
  const extensions = {'image/png':'png', 'image/jpeg':'jpg', 'image/webp':'webp', 'image/gif':'gif', 'image/avif':'avif', 'image/svg+xml':'svg', 'image/bmp':'bmp'};
  const type = response.headers.get('content-type')?.split(';')[0];
  const suffix = new URL(block.image.file.url).pathname.split('.').pop().toLowerCase();
  const ext = extensions[type] || (['png','jpg','jpeg','webp','gif','avif','svg','bmp'].includes(suffix) && suffix);
  if (!ext) throw Error('Unknown image type for ' + block.id);
  const name = block.id + '.' + ext;
  await writeFile(assetDir + '/' + name, new Uint8Array(await response.arrayBuffer()));
  return '![' + label + '](./images/' + name + ')';
}

const token=process.env.NOTION_TOKEN;
if(!token)throw Error('Missing NOTION_TOKEN repository secret');
async function api(path){
  for(let i=0;i<5;i++){
    const r=await fetch('https://api.notion.com/v1'+path,{headers:{Authorization:'Bearer '+token,'Notion-Version':'2022-06-28'}});
    if((r.status===429||r.status>=500)&&i<4){await new Promise(ok=>setTimeout(ok,1000*(i+1)));continue}
    if(!r.ok)throw Error('Notion API HTTP '+r.status+'; check integration and page access');
    return await r.json();
  }
}
async function blocks(parent){
  let cursor,items=[];
  do{
    const q=new URLSearchParams({page_size:'100'});
    if(cursor)q.set('start_cursor',cursor);
    const data=await api('/blocks/'+parent+'/children?'+q.toString());
    items.push(...data.results);
    cursor=data.has_more?data.next_cursor:undefined;
    if(data.has_more&&!cursor)throw Error('Notion pagination failed');
  }while(cursor);
  return items;
}
const esc=s=>String(s||'').replace(/([\\*_{}\[\]])/g,'\\$1');
const pageTitles = new Map();
// Metadata for linked reading that the publishing integration cannot open.
const referenceLabels = {
  '407e4d9d57e6818698c9ee452e6dc653': '机器人学 10 周入门计划｜Python · C/C++ · STM32 · ROS 2'
};
function referenceId(part) {
  if (part.mention?.page?.id) return part.mention.page.id.replaceAll('-', '');
  const href = part.href || part.text?.link?.url || '';
  const match = href.match(/^https:\/\/(?:app\.notion\.com|(?:www\.)?notion\.so)\/.*?([a-f0-9]{32})(?:[?#].*)?$/i);
  return match?.[1];
}
async function referenceTitle(id) {
  if (!pageTitles.has(id)) {
    let title;
    try {
      const page = await api('/pages/' + id);
      title = page.properties?.title?.title?.map(part => part.plain_text).join('');
    } catch (error) {
      if (!/HTTP (403|404)\b/.test(error.message)) throw error;
    }
    pageTitles.set(id, title && !/^untitled$/i.test(title) ? title : (referenceLabels[id] || '查看 Notion 原页'));
  }
  return pageTitles.get(id);
}
async function rich(arr=[]){
  return (await Promise.all(arr.map(async p=>{
    if(p.type==='equation')return '$'+(p.equation?.expression||'')+'$';
    let plain=p.plain_text||p.text?.content||'';
    const target=referenceId(p);
    if(target && (!plain.trim() || /^untitled$/i.test(plain.trim()))) plain=await referenceTitle(target);
    let s=esc(plain).replaceAll('<','&lt;').replaceAll('>','&gt;');
    if(p.annotations?.code){const fence='`'.repeat(1+Math.max(0,...Array.from(plain.matchAll(/`+/g), m=>m[0].length)));s=fence+' '+plain+' '+fence;}
    if(p.annotations?.bold)s='**'+s+'**';
    if(p.annotations?.italic)s='*'+s+'*';
    if(p.annotations?.strikethrough)s='~~'+s+'~~';
    const url=(exportingHumble && chapterPath(target)) || p.href || p.text?.link?.url;
    if(url)s='['+s+']('+encodeURI(url).replace(/\(/g,'%28').replace(/\)/g,'%29')+')';
    return s;
  }))).join('').replace(/\n/g,'  \n');
}
async function render(items,depth=0){
  if(depth>8)return ['> 过深的嵌套内容请在 Notion 原页面查看'];
  const lines=[];
  for(const b of items){
    const t=b.type,d=b[t]||{},s=await rich(d.rich_text);
    let line='';
    if(t.startsWith('heading_'))line='#'.repeat(Number(t.slice(-1))+1)+' '+s;
    else if(t==='paragraph')line=s;
    else if(t==='quote'||t==='callout')line='> '+(d.icon?.emoji||'')+' '+s;
    else if(t==='bulleted_list_item')line='- '+s;
    else if(t==='numbered_list_item')line='1. '+s;
    else if(t==='to_do')line='- ['+(d.checked?'x':' ')+'] '+s;
    else if(t==='toggle')line='**'+s+'**';
    else if(t==='code')line=String.fromCharCode(96).repeat(3)+(d.language||'')+'\n'+(d.rich_text||[]).map(x=>x.plain_text||'').join('')+'\n'+String.fromCharCode(96).repeat(3);
    else if(t==='divider')line='---';
    else if(t==='equation')line='$$\n'+d.expression+'\n$$';
    else if(t==='bookmark'||t==='embed')line='['+esc(d.url||'链接')+']('+d.url+')';
    else if(t==='image'||t==='file'||t==='pdf'||t==='video'){
      const url=d.external?.url;
      const cap=await rich(d.caption)||t;
      if(exportingHumble && t==='image' && d.file?.url)line=await hostedImage(b,cap);
      else line=url?(t==='image'?'!['+cap+']('+url+')':'['+cap+']('+url+')'):'*Notion 附件请在原页面查看*';
    }else if(t==='table'){
      const rows=[];
      for(const row of await blocks(b.id)) if(row.type==='table_row') rows.push(await Promise.all(row.table_row.cells.map(rich)));
      if(rows.length){
        const width=Math.max(...rows.map(x=>x.length));
        lines.push('| '+Array.from({length:width},(_,i)=>(rows[0][i]||'').replace(/\|/g,'\\|')).join(' | ')+' |');
        lines.push('| '+Array(width).fill('---').join(' | ')+' |');
        for(const row of rows.slice(1))lines.push('| '+Array.from({length:width},(_,i)=>(row[i]||'').replace(/\|/g,'\\|')).join(' | ')+' |');
      }
    }else if(t==='child_page' && exportingHumble && chapterPath(b.id))line='['+esc(d.title)+']('+chapterPath(b.id)+')';
    else if(t==='child_page')line='**子页面：'+esc(d.title)+'（请打开 Notion 查看）**';
    else if(t==='link_to_page'){
      const target=d.page_id||d.database_id;
      const label=d.page_id ? await referenceTitle(d.page_id.replaceAll('-','')) : '关联数据库';
      const href=(exportingHumble && chapterPath(target)) || 'https://www.notion.so/'+target;
      line='['+esc(label)+']('+href+')';
    }
    else if(!['column','column_list','synced_block','table_of_contents'].includes(t))line='> 未支持的区块：'+esc(t);
    if(line)lines.push(line,'');
    if(b.has_children&&!['table','child_page'].includes(t)){
      const sub=await render(await blocks(b.id),depth+1);
      if(['bulleted_list_item','numbered_list_item','to_do'].includes(t))lines.push(...sub.map(x=>x?'  '+x:x));
      else lines.push(...sub);
    }
  }
  return lines;
}
const page=await api('/pages/'+id);
const top=await blocks(id);
if(!top.length)throw Error('Empty page: refusing to publish');
const title=await rich(page.properties?.title?.title)||'ROS 2 导航与 VLN';
const contents=(await render(top)).join('\n');
const output=['<!-- GENERATED FILE: DO NOT EDIT MANUALLY -->','# '+title,'','> 从 [Notion 原页面](https://juniper-selenium-d99.notion.site/414e4d9d57e68120bd24e9d96062b590) 自动同步。','','[ROS 2 Humble 知识库](./ros2-humble/index.md)','',contents].join('\n').trim()+'\n';
if(output.length<500)throw Error('Output too short: refusing to overwrite');
await mkdir('docs/notion-sync',{recursive:true});
await writeFile('docs/notion-sync/ros2-vln.md',output);
console.log('Exported '+top.length+' top-level blocks ('+output.length+' characters).');

exportingHumble = true;
await mkdir(assetDir, {recursive:true});
for (const [pageId, slug] of Object.entries(humblePages)) {
  const metadata = await api('/pages/' + pageId);
  const title = metadata.properties?.title?.title?.map(part => part.plain_text).join('');
  const items = await blocks(pageId);
  if (!title || !items.length) throw Error('Missing chapter content: ' + slug);
  const body = (await render(items)).join('\n');
  const header = '<!-- GENERATED FILE: DO NOT EDIT MANUALLY -->\n# ' + title;
  const source = '[Notion 原页](https://www.notion.so/' + pageId + ')';
  await writeFile(humbleDir + '/' + slug + '.md', [header, source, body].join('\n\n') + '\n');
}
