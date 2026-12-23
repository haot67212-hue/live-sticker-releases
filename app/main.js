const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const fs = require('fs/promises');
const os = require('os');
const { spawn } = require('child_process');
const path = require('path');
let activeExports=0;

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 980,
    minHeight: 680,
    title: '直播贴片生成器',
    icon: path.join(__dirname, 'dist', 'app-icon.png'),
    backgroundColor: '#f4f0e7',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.loadFile(path.join(__dirname, 'dist', 'index.html'));
}

ipcMain.handle('export-animation', async (event, { frames, fps, format }) => {
  if (!['apng','webp','webm'].includes(format)) throw new Error('不支持的格式');
  const result=await dialog.showSaveDialog(BrowserWindow.fromWebContents(event.sender),{defaultPath:`直播贴片.${format}`,filters:[{name:format.toUpperCase(),extensions:[format]}]});
  if(result.canceled)return false;
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'longjing-export-'));
  activeExports++;
  try {
    for(let i=0;i<frames.length;i++)await fs.writeFile(path.join(dir,`${String(i).padStart(5,'0')}.png`),Buffer.from(frames[i].split(',')[1],'base64'));
    const encoder=require('ffmpeg-static').replace('app.asar','app.asar.unpacked');
    const opts=format==='apng'?['-plays','0','-f','apng']:format==='webp'?['-c:v','libwebp_anim','-lossless','1','-loop','0']:['-c:v','libvpx-vp9','-pix_fmt','yuva420p','-auto-alt-ref','0','-b:v','0','-crf','18'];
    await new Promise((resolve,reject)=>{const p=spawn(encoder,['-y','-framerate',String(fps),'-i',path.join(dir,'%05d.png'),...opts,result.filePath],{windowsHide:true});let log='';p.stderr.on('data',d=>log+=d);p.on('error',reject);p.on('close',code=>code===0?resolve():reject(new Error(log.slice(-1500))))});
    return true;
  } finally {activeExports--;await fs.rm(dir,{recursive:true,force:true})}
});

app.whenReady().then(() => {
  createWindow();
  require('./updater')(()=>activeExports>0);
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

