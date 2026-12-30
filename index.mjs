import {dispatch, UserError} from './local.mjs'

export const name='dsh-plugin-sheng-game'
export const inject=['commands','webServer']

const actions=['help','install','start','status','settings','privacy','restart','stop','license','update','uninstall']
const help=[
  'SHENG Game · 小笙  |  Windows x64 · 本机 Web',
  '/game install  从官方站分片下载、核验并打开本机确认窗口；不静默安装。安装器尚无 Windows 发布者签名',
  '/game status  查看本机 Core 状态',
  '/game start  启动桌面助手；沿用已授权的收音和看图偏好',
  '/game privacy  了解隐私授权与托盘撤回方式',
  '/game settings  打开桌面设置',
  '/game restart  重启桌面，当前临时对话将结束',
  '/game stop  停止共享的桌面助手（也会影响独立端）',
  '/game license  查看免费授权信息',
  '/game update  了解如何单独更新 Core',
  '/game uninstall  打开管理器，由你确认卸载 Core；插件需在插件页单独移除',
  '插件本身不录音、不截屏。小笙声音为 AI 合成，仅供本机使用。使用 Core 后，转写、对话和授权的窗口画面可能交给模型，消耗你的账号额度。'
].join('\n')

function localOnly(server){
  try{
    const origin=new URL(server.getOrigin())
    return ['http:','https:'].includes(origin.protocol)&&
      ['127.0.0.1','[::1]'].includes(origin.hostname)&&!origin.username&&!origin.password
  }catch{return false}
}

// Only the DSH user command registry is used. No agent tools, attachment
// input, command forwarding, startup effects or hidden background calls.
export function apply(ctx){
  register(ctx,dispatch)
}

export function register(ctx,control){
  const lifetime=new AbortController()
  let changing=false
  ctx.on('dispose',()=>lifetime.abort())
  ctx.commands.register({
    definitionId:name+'/game',name:'game',
    description:'SHENG Game · 小笙 · 本机桌面助手控制',
    input:{hint:actions.join(' | '),attachments:false},
    async handler({agent,rawInput='',attachments=[],signal}){
      const action=rawInput.trim()||'help'
      if(!agent||attachments.length||!actions.includes(action))
        return {kind:'error',text:'请直接输入 /game help 中的一条命令，不附带参数、路径或附件。'}
      if(action==='help')return {kind:'success',text:help}
      if(!localOnly(ctx.webServer))return {kind:'error',text:'请在本机启动 Harness Web（--host 127.0.0.1）。'}
      if(changing)return {kind:'error',text:'小笙正在处理另一个请求，请稍后重试。'}
      const active=signal?AbortSignal.any([signal,lifetime.signal]):lifetime.signal
      changing=true
      try{
        active.throwIfAborted()
        const message=await control(action,active)
        return {kind:'success',text:message}
      }catch(error){
        const text=active.aborted?'操作已取消。若已打开安装器，请在该窗口确认进度。':
          error instanceof UserError?error.message:'暂时无法连接小笙。请检查桌面端后用 /game status 重试。'
        return {kind:'error',text}
      }finally{changing=false}
    }
  })
}
