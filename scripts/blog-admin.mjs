// Local Blog Admin: a small web page to write, edit and delete blog posts, and to build the upload zip.
//
//   npm run blog-admin        -> opens http://localhost:5175
//
// It only listens on your own computer (127.0.0.1). Posts are saved as Markdown files in
// src/content/blog/ and images in public/images/blog/, exactly like writing them by hand.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { Marked } from 'marked';
import { CONTENT_DIR } from './blog-content.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const postsDir = path.join(root, CONTENT_DIR);
const imagesDir = path.join(root, 'public/images/blog');
const ZIP_NAME = 'wpart-site.zip';
const PORT = Number(process.env.BLOG_ADMIN_PORT) || 5175;
const md = new Marked({ gfm: true });

fs.mkdirSync(postsDir, { recursive: true });
fs.mkdirSync(imagesDir, { recursive: true });

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const today = () => new Date().toISOString().slice(0, 10);
const dateOnly = (v) => (v instanceof Date ? v.toISOString() : String(v || '')).slice(0, 10);
const json = (res, code, data) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
};
const readBody = (req, limit) =>
  new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(new Error('File is too large'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
const readJson = async (req) => JSON.parse((await readBody(req, 5_000_000)).toString('utf8') || '{}');

function listPosts() {
  return fs
    .readdirSync(postsDir)
    .filter((f) => /^[a-z0-9-]+\.md$/.test(f))
    .map((f) => {
      const { data } = matter(fs.readFileSync(path.join(postsDir, f), 'utf8'));
      return {
        slug: f.slice(0, -3),
        title: String(data.title || f),
        date: dateOnly(data.date),
        category: data.category ? String(data.category) : '',
        draft: data.draft === true,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

function loadPost(slug) {
  const file = path.join(postsDir, `${slug}.md`);
  if (!SLUG.test(slug) || !fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  return {
    slug,
    title: String(data.title || ''),
    date: dateOnly(data.date) || today(),
    category: data.category ? String(data.category) : '',
    excerpt: data.excerpt ? String(data.excerpt) : '',
    image: data.image ? String(data.image) : '',
    draft: data.draft === true,
    body: content.trim(),
  };
}

function savePost(p) {
  const title = String(p.title || '').trim();
  const slug = String(p.slug || '').trim();
  if (!title) throw new Error('Please enter a title.');
  if (!SLUG.test(slug)) throw new Error('Address (slug) may only contain lowercase letters, numbers and dashes.');
  if (!String(p.body || '').trim()) throw new Error('Please write some text for the post.');
  const file = path.join(postsDir, `${slug}.md`);
  if (!p.editing && fs.existsSync(file)) throw new Error(`A post with the address "${slug}" already exists. Change the address.`);
  // Keep fields the form does not edit (tags, description) when updating an existing post
  const old = p.editing && fs.existsSync(file) ? matter(fs.readFileSync(file, 'utf8')).data : {};
  const fm = { title, date: String(p.date || today()).slice(0, 10) };
  if (p.editing) fm.updated = today();
  else if (old.updated) fm.updated = old.updated;
  if (String(p.excerpt || '').trim()) fm.excerpt = String(p.excerpt).trim();
  if (old.description) fm.description = old.description;
  if (String(p.image || '').trim()) fm.image = String(p.image).trim();
  if (String(p.category || '').trim()) fm.category = String(p.category).trim();
  if (old.tags) fm.tags = old.tags;
  if (p.draft) fm.draft = true;
  fs.writeFileSync(file, matter.stringify(`\n${String(p.body).trim()}\n`, fm));
  return slug;
}

function saveImage(name, buf) {
  const m = /^(.*?)\.(jpe?g|png|webp|gif)$/i.exec(name || '');
  if (!m) throw new Error('Only JPG, PNG, WebP or GIF images are allowed.');
  const base = m[1].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'image';
  let file = `${base}.${m[2].toLowerCase()}`;
  for (let i = 2; fs.existsSync(path.join(imagesDir, file)); i++) file = `${base}-${i}.${m[2].toLowerCase()}`;
  fs.writeFileSync(path.join(imagesDir, file), buf);
  return `/images/blog/${file}`;
}

// Build the site and zip dist/ so it can be extracted straight into public_html/
let publishing = false;
function publish() {
  return new Promise((resolve) => {
    if (publishing) return resolve({ ok: false, log: 'A build is already running.' });
    publishing = true;
    let log = '';
    const done = (ok) => {
      publishing = false;
      resolve({ ok, log: log.slice(-4000) });
    };
    const child = spawn('npm run build', { cwd: root, shell: true });
    child.stdout.on('data', (d) => (log += d));
    child.stderr.on('data', (d) => (log += d));
    child.on('error', (e) => {
      log += String(e);
      done(false);
    });
    child.on('close', (code) => {
      if (code !== 0) return done(false);
      const dist = path.join(root, 'dist');
      const zip = path.join(root, ZIP_NAME);
      fs.rmSync(zip, { force: true });
      const items = fs.readdirSync(dist);
      const r =
        process.platform === 'win32'
          ? spawnSync(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe'), ['--format=zip', '-cf', zip, ...items], { cwd: dist })
          : spawnSync('zip', ['-rq', zip, ...items], { cwd: dist });
      if (r.status !== 0) {
        log += `\nZip failed: ${r.stderr || r.error}`;
        return done(false);
      }
      log += `\nCreated ${zip} (${(fs.statSync(zip).size / 1048576).toFixed(1)} MB)`;
      done(true);
    });
  });
}

const server = http.createServer(async (req, res) => {
  try {
    // Only answer requests addressed to localhost (blocks other websites from talking to this tool)
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || '')) return json(res, 403, { error: 'Forbidden' });
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(PAGE);
    }
    if (req.method === 'GET' && url.pathname === '/api/posts') return json(res, 200, listPosts());
    if (req.method === 'GET' && url.pathname === '/api/post') {
      const p = loadPost(url.searchParams.get('slug') || '');
      return p ? json(res, 200, p) : json(res, 404, { error: 'Post not found' });
    }
    if (req.method === 'GET' && url.pathname.startsWith('/images/blog/')) {
      const f = path.join(imagesDir, path.basename(url.pathname));
      if (!fs.existsSync(f)) return json(res, 404, { error: 'Not found' });
      res.writeHead(200);
      return res.end(fs.readFileSync(f));
    }
    if (req.method !== 'POST') return json(res, 404, { error: 'Not found' });
    if (req.headers['x-blog-admin'] !== '1') return json(res, 403, { error: 'Forbidden' });

    if (url.pathname === '/api/save') return json(res, 200, { slug: savePost(await readJson(req)) });
    if (url.pathname === '/api/delete') {
      const { slug } = await readJson(req);
      if (!SLUG.test(slug)) throw new Error('Bad address');
      fs.rmSync(path.join(postsDir, `${slug}.md`), { force: true });
      return json(res, 200, { ok: true });
    }
    if (url.pathname === '/api/preview') return json(res, 200, { html: md.parse(String((await readJson(req)).body || '')) });
    if (url.pathname === '/api/upload') {
      const buf = await readBody(req, 15_000_000);
      return json(res, 200, { path: saveImage(url.searchParams.get('name'), buf) });
    }
    if (url.pathname === '/api/publish') return json(res, 200, await publish());
    json(res, 404, { error: 'Not found' });
  } catch (e) {
    json(res, 400, { error: e.message || String(e) });
  }
});

server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is already in use. Blog Admin may already be running at http://localhost:${PORT}` : e);
  process.exit(1);
});
server.listen(PORT, '127.0.0.1', () => {
  const url = `http://localhost:${PORT}`;
  console.log(`\nBlog Admin running at ${url}\nPress Ctrl+C to stop.\n`);
  if (process.platform === 'win32') spawn('cmd', ['/c', 'start', '', url], { stdio: 'ignore', detached: true }).unref();
  else if (process.platform === 'darwin') spawn('open', [url], { stdio: 'ignore', detached: true }).unref();
});

const PAGE = /* html */ `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>WPArt Blog Admin</title>
<style>
*{box-sizing:border-box}body{margin:0;font:15px/1.5 system-ui,Segoe UI,Arial,sans-serif;background:#f4f5f7;color:#1c2330}
header{background:#111827;color:#fff;padding:14px 24px;display:flex;align-items:center;gap:16px;flex-wrap:wrap}
header h1{margin:0;font-size:18px;flex:1}
main{display:grid;grid-template-columns:300px 1fr;gap:20px;padding:20px 24px;max-width:1500px;margin:auto}
@media(max-width:900px){main{grid-template-columns:1fr}}
.card{background:#fff;border:1px solid #e2e5ea;border-radius:10px;padding:16px}
button{font:inherit;cursor:pointer;border:1px solid #cbd1da;background:#fff;border-radius:8px;padding:7px 14px}
button:hover{background:#f0f2f5}button.primary{background:#2563eb;border-color:#2563eb;color:#fff}button.primary:hover{background:#1d4ed8}
button.danger{color:#b91c1c;border-color:#fca5a5}button:disabled{opacity:.5;cursor:wait}
label{display:block;font-weight:600;margin:12px 0 4px;font-size:13px}
input[type=text],input[type=date],textarea{width:100%;font:inherit;padding:8px 10px;border:1px solid #cbd1da;border-radius:8px;background:#fff}
textarea{resize:vertical}#body{min-height:380px;font-family:Consolas,monospace;font-size:14px}
.row{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}@media(max-width:700px){.row{grid-template-columns:1fr}}
small{color:#667085;font-weight:400}
#list{max-height:70vh;overflow:auto}
.item{padding:8px 10px;border-radius:8px;cursor:pointer;border:1px solid transparent}.item:hover{background:#f0f4ff}
.item.active{background:#e8efff;border-color:#bcd0ff}.item b{display:block;font-size:14px}.item span{font-size:12px;color:#667085}
.tag{background:#fef3c7;color:#92400e;border-radius:4px;padding:0 6px;font-size:11px;margin-left:6px}
.tabs{display:flex;gap:6px;margin:12px 0 6px}.tabs button.on{background:#111827;color:#fff;border-color:#111827}
#preview{border:1px solid #cbd1da;border-radius:8px;padding:14px 18px;min-height:380px;background:#fff;overflow:auto}
#preview img{max-width:100%;height:auto}#preview h2{margin-top:1.4em}
.bar{display:flex;gap:10px;margin-top:16px;align-items:center;flex-wrap:wrap}
#msg{padding:10px 14px;border-radius:8px;margin-bottom:14px;display:none;white-space:pre-wrap}
#msg.ok{display:block;background:#dcfce7;color:#166534}#msg.err{display:block;background:#fee2e2;color:#991b1b}
#thumb{max-width:220px;max-height:130px;margin-top:8px;border-radius:6px;display:none;border:1px solid #e2e5ea}
code{background:#eef0f4;padding:1px 5px;border-radius:4px}
</style></head><body>
<header><h1>WPArt Blog Admin</h1>
<button onclick="newPost()">+ New post</button>
<button class="primary" id="pubBtn" onclick="publish()">Build site &amp; make upload zip</button></header>
<main>
<aside class="card"><b>All posts</b><div id="list" style="margin-top:8px"></div></aside>
<section class="card">
<div id="msg"></div>
<h2 id="heading" style="margin:0 0 4px;font-size:18px">New post</h2>
<label>Title</label><input type="text" id="title" oninput="autoSlug()">
<div class="row">
<div><label>Date</label><input type="date" id="date"></div>
<div><label>Category <small>(e.g. News)</small></label><input type="text" id="category" list="cats"><datalist id="cats"></datalist></div>
<div><label>Address <small>(/blog/<span id="slugShow"></span>)</small></label><input type="text" id="slug" oninput="slugTouched=true;slugShow.textContent=this.value"></div>
</div>
<label>Short summary <small>(shown on the blog list and Google, 1-2 sentences)</small></label>
<textarea id="excerpt" rows="2"></textarea>
<label>Featured image</label>
<input type="file" id="imgFile" accept="image/*" onchange="uploadFeatured(this)">
<input type="hidden" id="image"><img id="thumb" alt="">
<label>Text <small>(Markdown: <code>## Heading</code>, <code>**bold**</code>, <code>[link text](https://...)</code>, <code>- list item</code>)</small></label>
<div class="tabs"><button id="tWrite" class="on" onclick="tab('write')">Write</button><button id="tPrev" onclick="tab('prev')">Preview</button>
<button onclick="document.getElementById('inlineImg').click()">Insert image into text</button><input type="file" id="inlineImg" accept="image/*" hidden onchange="uploadInline(this)"></div>
<textarea id="body"></textarea><div id="preview" hidden></div>
<label style="font-weight:400"><input type="checkbox" id="draft"> Save as draft (hidden from the website)</label>
<div class="bar"><button class="primary" id="saveBtn" onclick="save()">Save post</button>
<button class="danger" id="delBtn" onclick="del()" hidden>Delete post</button>
<small>After saving, click <b>Build site &amp; make upload zip</b> at the top, then upload the zip to the server.</small></div>
</section></main>
<script>
let editing=false,slugTouched=false;
const $=id=>document.getElementById(id);
const api=(p,body,raw)=>fetch(p,{method:body===undefined?'GET':'POST',headers:{'X-Blog-Admin':'1',...(raw?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:(raw?body:JSON.stringify(body))}).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||'Error');return d});
const msg=(t,ok=true)=>{const m=$('msg');m.className=ok?'ok':'err';m.textContent=t;scrollTo(0,0)};
const slugify=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,70);
function autoSlug(){if(!editing&&!slugTouched){$('slug').value=slugify($('title').value);$('slugShow').textContent=$('slug').value}}
function setThumb(){const i=$('image').value;$('thumb').style.display=i?'block':'none';if(i)$('thumb').src=i}
function tab(t){$('body').hidden=t!=='write';$('preview').hidden=t==='write';$('tWrite').className=t==='write'?'on':'';$('tPrev').className=t==='write'?'':'on';
 if(t!=='write')api('/api/preview',{body:$('body').value}).then(d=>$('preview').innerHTML=d.html)}
function fill(p){editing=!!p.slug;slugTouched=editing;$('heading').textContent=editing?'Edit post':'New post';
 $('title').value=p.title||'';$('date').value=p.date||new Date().toISOString().slice(0,10);$('category').value=p.category||'';
 $('slug').value=p.slug||'';$('slug').readOnly=editing;$('slugShow').textContent=p.slug||'';$('excerpt').value=p.excerpt||'';
 $('image').value=p.image||'';$('imgFile').value='';$('body').value=p.body||'';$('draft').checked=!!p.draft;$('delBtn').hidden=!editing;setThumb();tab('write');
 document.querySelectorAll('.item').forEach(e=>e.classList.toggle('active',e.dataset.slug===p.slug))}
function newPost(){fill({})}
async function refresh(){const ps=await api('/api/posts');
 $('list').innerHTML=ps.map(p=>'<div class="item" data-slug="'+p.slug+'" onclick="openPost(\\''+p.slug+'\\')"><b>'+p.title.replace(/</g,'&lt;')+(p.draft?'<i class="tag">draft</i>':p.date>new Date().toISOString().slice(0,10)?'<i class="tag">scheduled</i>':'')+'</b><span>'+p.date+(p.category?' · '+p.category:'')+'</span></div>').join('')||'<small>No posts yet.</small>';
 $('cats').innerHTML=[...new Set(ps.map(p=>p.category).filter(Boolean))].map(c=>'<option value="'+c+'">').join('')}
async function openPost(s){try{fill(await api('/api/post?slug='+encodeURIComponent(s)))}catch(e){msg(e.message,false)}}
async function up(file){return (await api('/api/upload?name='+encodeURIComponent(file.name),await file.arrayBuffer(),true)).path}
async function uploadFeatured(el){if(!el.files[0])return;try{$('image').value=await up(el.files[0]);setThumb()}catch(e){msg(e.message,false)}}
async function uploadInline(el){if(!el.files[0])return;try{const p=await up(el.files[0]),t=$('body'),a=t.selectionStart,alt=prompt('Describe the image (alt text):','')||'';
 t.value=t.value.slice(0,a)+'\\n\\n!['+alt+']('+p+')\\n\\n'+t.value.slice(t.selectionEnd);el.value=''}catch(e){msg(e.message,false)}}
async function save(){$('saveBtn').disabled=true;try{
 const s=await api('/api/save',{editing,slug:$('slug').value,title:$('title').value,date:$('date').value,category:$('category').value,excerpt:$('excerpt').value,image:$('image').value,draft:$('draft').checked,body:$('body').value});
 await refresh();fill(await api('/api/post?slug='+s.slug));msg('Saved. Next: click "Build site & make upload zip" at the top.')}catch(e){msg(e.message,false)}$('saveBtn').disabled=false}
async function del(){if(!confirm('Delete this post permanently?'))return;try{await api('/api/delete',{slug:$('slug').value});await refresh();newPost();msg('Post deleted.')}catch(e){msg(e.message,false)}}
async function publish(){const b=$('pubBtn');b.disabled=true;b.textContent='Building… (1-2 minutes)';
 try{const r=await api('/api/publish',{});msg(r.ok?'Done! Upload this file to public_html/ on the server and extract it:\\n'+r.log.split('\\n').pop()+'\\n(Use "unzip -o '+'${ZIP_NAME}' + '" in the server terminal.)':'Build failed:\\n'+r.log,r.ok)}catch(e){msg(e.message,false)}
 b.disabled=false;b.textContent='Build site & make upload zip'}
refresh();newPost();
</script></body></html>`;
