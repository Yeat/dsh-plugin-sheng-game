// No command arguments, paths, URLs, model data or executable names come from a chat.
import {createHash} from 'node:crypto'
import {execFile,spawn} from 'node:child_process'
import {createReadStream,createWriteStream} from 'node:fs'
import {lstat,mkdir,mkdtemp,open,readFile,rmdir,unlink} from 'node:fs/promises'
import {setTimeout as sleep} from 'node:timers/promises'
import {join,win32} from 'node:path'
import {pipeline} from 'node:stream/promises'
import {Transform} from 'node:stream'

export class UserError extends Error {}
const fileName='SHENG Community Setup.exe'
const maxBytes=512*1024*1024
const controls=new Set(['status','start','stop','restart','settings','license','privacy','update'])
const needed='未安装兼容的 SHENG Community Core。请先执行 /game install。'
const unpinned='此插件未锁定安装器，不能自动安装。请使用带校验摘要的发行插件，或自行安装可信的 SHENG Community Core。'
function requireSafe(ok,message){if(!ok)throw new UserError(message)}
function base(key){
  const path=process.env[key]
  requireSafe(path&&/^[A-Za-z]:[\\/]/.test(path)&&win32.isAbsolute(path),'找不到本机用户目录。')
  return path
}

async function hasFile(parent,...parts){
  let path=parent
  try{
    if(!(await lstat(parent)).isDirectory())return false
    for(const [index,part] of parts.entries()){
      path=join(path,part)
      const stat=await lstat(path)
      if(index===parts.length-1)return stat.isFile()
      if(!stat.isDirectory())return false
    }
  }catch(error){if(error.code!=='ENOENT')throw error}
  return false
}

function childEnv(){
  // Do not inherit arbitrary plugin/model credentials, Node preload hooks or
  // testing switches from the DSH process.
  return Object.fromEntries(Object.entries(process.env).filter(([name])=>
    /^(?:SystemRoot|WINDIR|SystemDrive|ComSpec|Path|PATHEXT|ProgramFiles(?:\(x86\))?|ProgramData|LOCALAPPDATA|APPDATA|USERPROFILE|USERNAME|USERDOMAIN|HOMEDRIVE|HOMEPATH|TMP|TEMP|PROCESSOR_ARCHITECTURE|NUMBER_OF_PROCESSORS|HTTP_PROXY|HTTPS_PROXY|NO_PROXY)$/i.test(name)))
}

function openWindow(file,option,cwd,signal,cleanup=()=>{}){
  signal.throwIfAborted()
  return new Promise((resolve,reject)=>{
    const child=spawn(file,[option],{cwd,env:childEnv(),shell:false,stdio:'ignore'})
    child.once('error',()=>reject(new UserError('未能打开程序，请在本机检查安装和系统提示。')))
    child.once('exit',cleanup)
    child.once('spawn',()=>{child.unref();resolve()})
  })
}

export function installerURL(config){
  requireSafe(typeof config?.version==='string'&&/^0\.2\.(?:0|[1-9]\d*)$/.test(config.version)&&
    typeof config.sha256==='string'&&/^[0-9a-f]{64}$/.test(config.sha256),unpinned)
  if(config.url===null)return null
  // Compare before URL parsing so default ports, dot segments, encoded
  // characters, credentials, query strings and fragments are not normalized.
  const pinned='https://sheng-game-community.448141366.workers.dev/community/'+config.sha256+'.exe'
  requireSafe(config.url===pinned&&Number.isSafeInteger(config.size)&&config.size>0&&config.size<=maxBytes,unpinned)
  return new URL(pinned)
}

const block=1024*1024
const failed='下载失败，请确认网络可访问 SHENG 官方下载站并重试。'
async function part(url,request,start,length,size,signal){
  const span=start+'-'+(start+length-1)
  const res=await request(url,{signal,method:'GET',redirect:'error',credentials:'omit',cache:'no-store',
    headers:{Range:'bytes='+span,'Accept-Encoding':'identity'}})
  let reader,done=false
  try{
    signal.throwIfAborted()
    requireSafe(!res.redirected&&(!res.url||res.url===url.href),failed)
    if(res.status>=500||[408,425,429].includes(res.status))throw Error()
    const h=res.headers
    requireSafe(res.status===206&&res.body&&h.get('content-range')==='bytes '+span+'/'+size&&
      (!h.has('content-length')||h.get('content-length')===String(length))&&
      (!h.has('content-encoding')||h.get('content-encoding')==='identity'),failed)
    reader=res.body.getReader()
    const bytes=Buffer.alloc(length)
    let position=0
    while(!done){
      const item=await reader.read()
      signal.throwIfAborted()
      if(item.done){done=true;break}
      requireSafe(item.value instanceof Uint8Array&&position+item.value.length<=length,failed)
      bytes.set(item.value,position)
      position+=item.value.length
    }
    if(position!==length)throw Error()
    return bytes
  }finally{
    if(!done)(reader??res.body)?.cancel().catch(()=>{})
  }
}

async function retry(url,request,start,length,size,signal){
  for(let attempt=0;attempt<4;attempt++){
    signal.throwIfAborted()
    try{
      return await part(url,request,start,length,size,AbortSignal.any([signal,AbortSignal.timeout(45000)]))
    }catch(error){
      signal.throwIfAborted()
      if(error instanceof UserError||attempt===3)throw new UserError(failed)
      await sleep(400*2**attempt,undefined,{signal})
    }
  }
}

// No persisted fragments, user-controlled paths or URLs. Blocks have disjoint
// offsets, and the final file is read back in order for the pinned SHA-256.
async function download(url,request,file,size,signal){
  requireSafe(process.env.NODE_TLS_REJECT_UNAUTHORIZED!=='0','请开启 TLS 证书验证后再安装。')
  const stop=new AbortController()
  const active=AbortSignal.any([signal,stop.signal])
  const dest=await open(file,'wx',0o600)
  let next=0
  async function worker(){
    while(next<size){
      active.throwIfAborted()
      const start=next
      next+=block
      const length=Math.min(size-start,block)
      const bytes=await retry(url,request,start,length,size,active)
      for(let offset=0;offset<length;){
        active.throwIfAborted()
        const {bytesWritten}=await dest.write(bytes,offset,length-offset,start+offset)
        requireSafe(bytesWritten>0,'无法写入安装器。')
        offset+=bytesWritten
      }
    }
  }
  try{
    await Promise.all(Array.from({length:Math.min(10,Math.ceil(size/block))},
      ()=>worker().catch(error=>stop.abort(error))))
    active.throwIfAborted()
  }finally{await dest.close()}
}

// Verify an exclusive copy, not the potentially replaceable Downloads file.
// The empty staging directory also keeps unrelated DLLs out of the launch path.
export async function install(config,downloads,cache,signal,launch=openWindow,request=fetch){
  const url=installerURL(config)
  signal.throwIfAborted()
  if(!url)requireSafe(await hasFile(downloads,fileName),
    '请将来自同一发行版的 SHENG Community Setup.exe 放入用户目录的 Downloads 文件夹，再执行 /game install。')
  await mkdir(cache,{recursive:true})
  requireSafe((await lstat(cache)).isDirectory(),'安装暂存目录异常。')
  const dir=await mkdtemp(join(cache,'install-'))
  const file=join(dir,fileName)
  const cleanup=async()=>{
    await unlink(file).catch(()=>{})
    await rmdir(dir).catch(()=>{})
  }
  try{
    if(url)await download(url,request,file,config.size,signal)
    else{
      const limit=new Transform({transform(chunk,encoding,done){
        copied+=chunk.length
        if(copied>maxBytes)return done(new UserError('安装器超过大小限制。'))
        done(null,chunk)
      }})
      let copied=0
      await pipeline(createReadStream(join(downloads,fileName)),limit,createWriteStream(file,{flags:'wx',mode:0o600}),{signal})
    }
    let size=0
    const hash=createHash('sha256')
    for await(const chunk of createReadStream(file,{signal})){
      size+=chunk.length
      requireSafe(size<=maxBytes,'安装器超过大小限制。')
      hash.update(chunk)
    }
    requireSafe(size>0&&(config.size===undefined||size===config.size)&&hash.digest('hex')===config.sha256,
      '安装器校验失败，未执行。请使用与插件配套的原始安装器。')
    signal.throwIfAborted()
    await launch(file,'--community-install',dir,signal,cleanup)
    return '已核验并打开安装器。请在本机确认安装和硬件档位；完成后输入 /game start。'
  }catch(error){
    await cleanup()
    throw error
  }
}

export function parseReply(stdout){
  let reply
  try{reply=JSON.parse(stdout.trimEnd().split('\n').at(-1))}catch{}
  requireSafe(typeof reply?.ok==='boolean'&&typeof reply.message==='string'&&reply.message.trim()&&reply.message.length<=2048,
    '本机 Core 返回异常，详情请在管理器中查看。')
  requireSafe(reply.ok,reply.message)
  return reply.message
}

export async function dispatch(action,signal){
  requireSafe(process.platform==='win32'&&process.arch==='x64','仅支持 Windows x64。')
  const local=base('LOCALAPPDATA'),root=join(local,'SHENG','Community')
  const runtime='node-v24.24.0-win-x64'
  const installed=await hasFile(local,'SHENG','Community','.sheng-install')&&
    (await readFile(join(root,'.sheng-install'),'utf8'))==='SHENG-1'
  const ready=installed&&await hasFile(root,'ready.json')&&
    await hasFile(root,'app','community-cli.mjs')&&await hasFile(root,runtime,'node.exe')
  if(action==='install'){
    if(ready)return '已安装 SHENG Community Core。输入 /game start 启动，或 /game update 查看独立更新方式。'
    const config=JSON.parse(await readFile(new URL('./installer.json',import.meta.url),'utf8'))
    return install(config,join(base('USERPROFILE'),'Downloads'),join(local,'SHENG-Community-Install'),
      AbortSignal.any([signal,AbortSignal.timeout(15*60000)]))
  }
  if(action==='uninstall'){
    requireSafe(installed&&await hasFile(root,'SHENG Game.exe'),needed)
    await openWindow(join(root,'SHENG Game.exe'),'--manage',root,signal)
    return '已打开本机管理器。卸载 Core 需由你本人确认；插件请在 Harness 的插件页单独移除。'
  }
  requireSafe(controls.has(action),'不支持此命令。')
  if(!ready&&action==='status')return needed
  requireSafe(ready,needed)
  const stdout=await new Promise((resolve,reject)=>{
    execFile(join(root,runtime,'node.exe'),[join(root,'app','community-cli.mjs'),action],
      {cwd:root,env:childEnv(),windowsHide:true,shell:false,signal,timeout:90000,maxBuffer:65536,encoding:'utf8'},
      (err,out)=>{
        if(err)return reject(new UserError('Core 未响应，请稍后用 /game status 核对。'))
        resolve(out)
      })
  })
  return parseReply(stdout)
}
