// 离线导出。使用已安装的 Playwright、Chromium 和带 libx264 的 FFmpeg。
// node render.cjs preview <输出目录> 或 node render.cjs film <输出目录>
const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{spawn}=require('node:child_process'),{once}=require('node:events');
const root=__dirname;
const file=path.join(root,'index.html');
const mode=process.argv[2]||'preview', out=path.resolve(process.argv[3]||path.join(root,'output'));
const fps=30, seconds=12, frames=seconds*fps;
assert.ok(['film','preview'].includes(mode),'请选择 film 或 preview');
fs.mkdirSync(out,{recursive:true});
async function main(){
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,
    args:['--disable-background-networking','--disable-default-apps','--disable-sync']});
  try{
    const page=await browser.newPage({offline:true,viewport:{width:1080,height:1440},deviceScaleFactor:1});
    const errors=[];
    if(mode==='preview'){
      // 记录系统字体回退，保证默认公式只使用单文件中的笔画。
      await page.addInitScript(()=>{
        window.fallbacks=[];
        const proto=CanvasRenderingContext2D.prototype, paint=proto.fillText;
        proto.fillText=function(...args){ window.fallbacks.push(args[0]);return paint.apply(this,args) };
      });
    }
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())});
    const url=pathToFileURL(file).href;
    await page.goto(url+'?t=0');
    assert.deepEqual(errors,[]);
    assert.equal(await page.evaluate(()=>window.physicsTree.seconds),seconds);
    const frame=async t=>{
      const data=await page.evaluate(time=>{
        window.physicsTree.seek(time);
        return document.querySelector('canvas').toDataURL();
      },t);
      return Buffer.from(data.slice(data.indexOf(',')+1),'base64');
    };
    if(mode==='film'){
      const target=path.join(out,'物理公式圣诞树.mp4');
      const cover=path.join(out,'封面.png');
      for(const filename of [target,cover])assert.ok(!fs.existsSync(filename),'输出已存在，请换一个目录');
      const ff=spawn(process.env.FFMPEG_PATH||'ffmpeg',['-loglevel','error','-n','-f','image2pipe','-framerate',String(fps),
       '-vcodec','png','-i','pipe:0','-an','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
       '-c:v','libx264','-crf','15','-preset','medium','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',target],
        {stdio:['pipe','ignore','inherit']});
      const finish=once(ff,'close');
      for(let i=0;i<frames;i++){
        const png=await frame(i/fps);
        if(!ff.stdin.write(png))await once(ff.stdin,'drain');
        if(i%60===0)console.log(i+'/'+frames);
      }
      ff.stdin.end();assert.equal((await finish)[0],0);
      fs.writeFileSync(cover,await frame(8.3),{flag:'wx'});
    }else{
      const first=await frame(0);
      const fallbacks=await page.evaluate(()=>window.fallbacks);
      if(fallbacks.length)console.warn('系统字形',fallbacks);else console.log('所有字形均为内置笔画');
      const middle=await frame(4);
      assert.ok(!first.equals(middle));
      await frame(0);await frame(2);await frame(3);
      assert.ok(middle.equals(await frame(4)),'单独定位与逐段绘制不一致');
      for(const [width,height] of [[360,800],[430,932],[844,390],[1280,720]]){
        await page.setViewportSize({width,height});
        const box=await page.locator('canvas').boundingBox();
        assert.ok(box.width<=width+.1 && box.height<=height+.1 && Math.abs(box.width/box.height-.75)<.001);
      }
      // 对比主树区域的发光像素，排除只剩星空或树顶星的情况。
      const lit=()=>page.evaluate(()=>{
        const pixels=document.querySelector('canvas').getContext('2d').getImageData(0,190,1080,1190).data;
        let count=0;
        for(let i=1;i<pixels.length;i+=4)if(pixels[i]>120)count++;
        return count;
      });
      await frame(10);
      const full=await lit();
      assert.ok(full>10000);
      let previous=first;
      for(const t of [11.967,12,13,24,60.5,3600]){
        const current=await frame(t);
        assert.ok(await lit()>full*.75,'成树未保留，时间 '+t);
        assert.ok(!previous.equals(current),'星光停在上一帧');
        previous=current;
      }
      for(const t of [0,.4,1.1,1.8,2.6,3.6,4.5,5.5,6.5,7.3,7.9,8.3,10.5,11.45,11.967]){
        fs.writeFileSync(path.join(out,'f'+t+'.png'),await frame(t));
      }
      await page.setViewportSize({width:390,height:844});
      assert.deepEqual(await page.locator('canvas').boundingBox(),{x:0,y:162,width:390,height:520});
      await frame(3.6);await page.locator('canvas').screenshot({path:path.join(out,'phone.png')});
      await page.goto(url);
      const state=()=>page.locator('canvas').getAttribute('aria-pressed');
      assert.equal(await state(),'false');
      await page.mouse.click(195,422);assert.equal(await state(),'true');
      await page.keyboard.press('Space');assert.equal(await state(),'false');
      await page.keyboard.press('Enter');assert.equal(await state(),'true');
      await page.keyboard.press('r');assert.equal(await state(),'false');
      await page.emulateMedia({reducedMotion:'reduce'});await page.reload();assert.equal(await state(),'true');
      await page.mouse.click(195,422);assert.equal(await state(),'false');
      console.log('Passed: tree retained through 3600s, offline, 390x844, autoplay, click/space/enter/R, reduced motion.');
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
