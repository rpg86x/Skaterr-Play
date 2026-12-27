package nl.rpg86x.skaterrplay.tests;
import android.app.*;
import android.content.*;
import android.os.*;
import android.view.*;
import android.webkit.*;
import java.util.concurrent.*;

public class GameTest extends Instrumentation {
    private WebView web;
    private WebView find(View v){if(v instanceof WebView)return (WebView)v;if(v instanceof ViewGroup)for(int i=0;i<((ViewGroup)v).getChildCount();i++){WebView found=find(((ViewGroup)v).getChildAt(i));if(found!=null)return found;}return null;}
    private String js(String script)throws Exception{CountDownLatch latch=new CountDownLatch(1);String[] result={null};runOnMainSync(()->web.evaluateJavascript(script,value->{result[0]=value;latch.countDown();}));if(!latch.await(10,TimeUnit.SECONDS))throw new AssertionError("JavaScript timed out");return result[0];}
    private void check(boolean value,String message){if(!value)throw new AssertionError(message);}
    private void note(String text){Bundle b=new Bundle();b.putString("stream",text+"\n");sendStatus(0,b);}
    @Override public void onCreate(Bundle b){super.onCreate(b);start();}
    @Override public void onStart(){Bundle result=new Bundle();try{
        Activity activity=startActivitySync(new Intent().setClassName(getTargetContext(),"nl.rpg86x.skaterrplay.MainActivity").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));waitForIdleSync();runOnMainSync(()->web=find(activity.getWindow().getDecorView()));
        getUiAutomation().executeShellCommand("input keyevent KEYCODE_WAKEUP").close();
        long end=SystemClock.elapsedRealtime()+45000;boolean loaded=false;
        while(SystemClock.elapsedRealtime()<end){if("true".equals(js("Boolean(document.querySelector('#board')?.options.length && !document.querySelector('#play').disabled)"))){loaded=true;break;}SystemClock.sleep(500);}
        check(loaded,"Game startup failed: "+js("document.querySelector('#menu-note')?.textContent"));
        check("\"9.4\"".equals(js("gameVersion")),"Wrong game version");check("10".equals(js("soundtrack.length")),"Soundtrack metadata missing");
        check("true".equals(js("Boolean(renderer && !rendererLost)")),"WebGL renderer unavailable");
        note("PASS: Offline game startup, WebGL and original soundtrack metadata");
        js("window.__assetTest=null;fetch('audio/'+soundtrack[0].id+'.mp3',{headers:{Range:'bytes=0-31'}}).then(async r=>window.__assetTest=JSON.stringify({status:r.status,length:(await r.arrayBuffer()).byteLength})).catch(e=>window.__assetTest='error');true");
        end=SystemClock.elapsedRealtime()+10000;String range=null;while(SystemClock.elapsedRealtime()<end){range=js("window.__assetTest");if(!"null".equals(range))break;SystemClock.sleep(200);}
        check(range!=null&&range.contains("206")&&range.contains("32"),"Offline MP3 byte-range request failed: "+range);note("PASS: Offline soundtrack range loading");
        js("$('input-mode').value='touch';setInputMode();$('music-level').value='off';updateSetting();setActive(true);true");
        check("true".equals(js("active && touchMode && !$('touch-controls').hidden")),"Touch controls not enabled");
        js("window.__startZ=session.z;window.__startX=session.x;touchHeld.set(123,$('touch-controls').querySelector('[data-ride=push]'));true");SystemClock.sleep(2200);
        check("true".equals(js("Math.hypot(session.x-window.__startX,session.z-window.__startZ)>0.1")),"Rider did not move with touch push");
        js("clearTouch();recordPress(touchPressed,'jump');true");SystemClock.sleep(300);check("true".equals(js("active && !rendererLost")),"Game failed after ollie input");
        note("PASS: Touch mode, pushing movement and ollie input");
        runOnMainSync(()->activity.moveTaskToBack(true));SystemClock.sleep(700);check("false".equals(js("active")),"Leaving app did not pause game");
        check("true".equals(js("!sound.music || sound.music.paused")),"Leaving app did not pause soundtrack");
        js("$('music-level').value='on';updateSetting();true");
        note("PASS: Pause on background");result.putString("stream","All SkaterR device checks passed\n");finish(Activity.RESULT_OK,result);
    }catch(Throwable e){result.putString("stream","FAIL: "+e+"\n");finish(Activity.RESULT_CANCELED,result);}}
}
