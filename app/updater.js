const {app,dialog,Menu}=require('electron');
const fs=require('fs');
const path=require('path');

// 更新源由打包时生成的 app-update.yml 指定，不在客户端存储 GitHub 密钥。
module.exports=function setupUpdater(isBusy){
  if(!app.isPackaged||!fs.existsSync(path.join(process.resourcesPath,'app-update.yml')))return;
  const {autoUpdater}=require('electron-updater');
  autoUpdater.autoDownload=true;
  autoUpdater.autoInstallOnAppQuit=false;
  let manual=false,ready=false;
  const notify=message=>dialog.showMessageBox({type:'info',title:'软件更新',message});
  const install=async()=>{
    if(isBusy()){notify('正在导出，请导出完成后从“帮助”菜单安装更新。');return;}
    const result=await dialog.showMessageBox({type:'info',title:'新版已准备好',message:'重启后安装更新，已保存的文案与设置会保留。',buttons:['稍后','重启更新'],defaultId:0,cancelId:0});
    if(result.response===1&&!isBusy())autoUpdater.quitAndInstall();
  };
  autoUpdater.on('update-not-available',()=>{if(manual)notify('当前已是最新版本。');manual=false;});
  autoUpdater.on('update-available',()=>{if(manual)notify('发现新版本，正在后台下载。');manual=false;});
  autoUpdater.on('error',err=>{if(manual)notify('检查更新失败，请稍后重试。\n'+err.message);manual=false;});
  autoUpdater.on('update-downloaded',()=>{ready=true;install();});
  Menu.setApplicationMenu(Menu.buildFromTemplate([{label:'帮助',submenu:[{label:'检查更新',click:()=>{manual=true;autoUpdater.checkForUpdates().catch(()=>{});}},{label:'安装已下载的更新',click:()=>ready?install():notify('暂无已下载的更新。')},{label:'关于直播贴片生成器',click:()=>notify('直播贴片生成器 '+app.getVersion())}]}]));
  autoUpdater.checkForUpdates().catch(()=>{});
};

