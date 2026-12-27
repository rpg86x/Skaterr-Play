package nl.rpg86x.skaterrplay;

import android.app.Activity;
import android.content.res.AssetFileDescriptor;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.util.*;

/** Offline host for the existing game, artwork, physics and user-supplied soundtrack. */
public class MainActivity extends Activity {
    private static final String HOST="appassets.androidplatform.net";
    private WebView web;
    private boolean destroyed;
    private void fullscreen(){getWindow().getDecorView().setSystemUiVisibility(
        View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_STABLE);}
    @Override public void onCreate(Bundle state){
        super.onCreate(state);getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);fullscreen();
        web=new WebView(this);web.setBackgroundColor(Color.rgb(37,24,48));setContentView(web);
        WebSettings settings=web.getSettings();settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);settings.setAllowContentAccess(false);settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);settings.setSupportZoom(false);
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){return serve(request);}
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){return !local(request.getUrl());}
            @Override public void onReceivedError(WebView view,WebResourceRequest request,WebResourceError error){
                if(request.isForMainFrame())Toast.makeText(MainActivity.this,"SkaterR kon niet laden. Sluit en open de app opnieuw. / Could not load SkaterR. Reopen the app.",Toast.LENGTH_LONG).show();
            }
        });
        web.setWebChromeClient(new WebChromeClient());
        web.loadUrl("https://"+HOST+"/index.html");
    }
    private boolean local(Uri uri){return "https".equals(uri.getScheme())&&HOST.equals(uri.getHost());}
    private WebResourceResponse empty(int status,String reason){return new WebResourceResponse("text/plain","UTF-8",status,reason,null,new ByteArrayInputStream(new byte[0]));}
    private String mime(String path){
        if(path.endsWith(".html"))return "text/html";if(path.endsWith(".css"))return "text/css";
        if(path.endsWith(".js")||path.endsWith(".mjs"))return "application/javascript";
        if(path.endsWith(".mp3"))return "audio/mpeg";if(path.endsWith(".png"))return "image/png";
        if(path.endsWith(".wasm"))return "application/wasm";if(path.endsWith(".json"))return "application/json";
        return "application/octet-stream";
    }
    private WebResourceResponse serve(WebResourceRequest request){
        Uri uri=request.getUrl();if(!local(uri))return empty(404,"Not found");
        String path=uri.getPath();if(path==null||path.contains("..")||path.contains("\\"))return empty(404,"Not found");
        if(path.equals("/"))path="/index.html";path=path.substring(1);
        if(!"GET".equals(request.getMethod()))return empty(405,"Method not allowed");
        try{
            String range=null;for(Map.Entry<String,String> header:request.getRequestHeaders().entrySet())if(header.getKey().equalsIgnoreCase("Range"))range=header.getValue();
            if(range!=null&&path.endsWith(".mp3")){
                long length;try(AssetFileDescriptor fd=getAssets().openFd(path)){length=fd.getLength();}
                if(!range.matches("bytes=\\d*-\\d*"))return empty(416,"Range not satisfiable");
                String[] parts=range.substring(6).split("-",-1);long start,end;
                if(parts[0].isEmpty()){
                    long suffix=Long.parseLong(parts[1]);if(suffix<=0)return empty(416,"Range not satisfiable");start=Math.max(0,length-suffix);end=length-1;
                }else{start=Long.parseLong(parts[0]);end=parts[1].isEmpty()?length-1:Math.min(length-1,Long.parseLong(parts[1]));}
                if(start>=length||end<start)return empty(416,"Range not satisfiable");
                InputStream in=getAssets().open(path);long skip=start;while(skip>0){long n=in.skip(skip);if(n==0){if(in.read()==-1){in.close();return empty(416,"Range not satisfiable");}n=1;}skip-=n;}
                Map<String,String> headers=new HashMap<>();headers.put("Accept-Ranges","bytes");headers.put("Content-Range","bytes "+start+"-"+end+"/"+length);headers.put("Content-Length",Long.toString(end-start+1));
                return new WebResourceResponse(mime(path),null,206,"Partial Content",headers,new LimitedStream(in,end-start+1));
            }
            Map<String,String> headers=new HashMap<>();headers.put("Cache-Control","no-cache");if(path.endsWith(".mp3"))headers.put("Accept-Ranges","bytes");
            return new WebResourceResponse(mime(path),(path.endsWith(".html")||path.endsWith(".css")||path.endsWith(".js")||path.endsWith(".mjs"))?"UTF-8":null,200,"OK",headers,getAssets().open(path));
        }catch(IOException|NumberFormatException e){return empty(404,"Not found");}
    }
    private static class LimitedStream extends FilterInputStream {
        private long remaining;LimitedStream(InputStream in,long count){super(in);remaining=count;}
        @Override public int read()throws IOException{if(remaining<=0)return -1;int value=in.read();if(value!=-1)remaining--;return value;}
        @Override public int read(byte[] b,int offset,int length)throws IOException{if(remaining<=0)return -1;int n=in.read(b,offset,(int)Math.min(length,remaining));if(n>0)remaining-=n;return n;}
    }
    @Override public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus);if(focus)fullscreen();}
    @Override public void onBackPressed(){web.evaluateJavascript("if(typeof active!=='undefined'&&active){suspendRide();}else{window.__androidBack=true;}",value->{
        if(!destroyed)web.evaluateJavascript("Boolean(window.__androidBack)",result->{if("true".equals(result))finish();});
    });}
    @Override protected void onPause(){web.evaluateJavascript("if(typeof suspendRide==='function')suspendRide();if(typeof sound!=='undefined'&&sound.context)sound.context.suspend();",null);web.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();web.onResume();}
    @Override protected void onDestroy(){destroyed=true;web.destroy();super.onDestroy();}
}
