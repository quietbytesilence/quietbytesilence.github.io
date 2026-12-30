package br.com.quietbyte.igapo;

import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;
import org.json.JSONObject;

public final class MainActivity extends Activity {
    static final String HOST="appassets.androidplatform.net";
    static final int LIMIT=8*1024*1024;
    WebView page;
    SharedPreferences store;
    final ExecutorService io=Executors.newSingleThreadExecutor();
    int boot;
    boolean busy=false;
    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        store=getSharedPreferences("study",MODE_PRIVATE);
        boot=Settings.Global.getInt(getContentResolver(),Settings.Global.BOOT_COUNT,-1);
        FrameLayout root=new FrameLayout(this);
        root.setBackgroundColor(0xff062b39);
        if(Build.VERSION.SDK_INT>=30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v,in)->{
                android.graphics.Insets pad=in.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(pad.left,pad.top,pad.right,pad.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        page=new WebView(this);
        page.setBackgroundColor(0xff071d23);
        root.addView(page);
        setContentView(root);
        WebSettings s=page.getSettings();
        s.setAllowContentAccess(false);
        s.setAllowFileAccess(false);
        s.setDomStorageEnabled(false);
        s.setJavaScriptEnabled(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        page.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest req){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest req) {
                Uri u=req.getUrl(); String path=u.getPath();
                if ("https".equals(u.getScheme()) && HOST.equals(u.getHost()) && path!=null && path.matches("/[A-Za-z0-9_-]+[.](html|css|js|png|ttf)")){
                    String type=path.endsWith(".html")?"text/html":path.endsWith(".css")?"text/css":path.endsWith(".js")?"application/javascript":path.endsWith(".ttf")?"font/ttf":"image/png";
                    try{return new WebResourceResponse(type,type.startsWith("text/")||type.endsWith("javascript")?"UTF-8":null,getAssets().open(path.substring(1)));}
                    catch(IOException ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",null,new ByteArrayInputStream(new byte[0]));
            }
        });
        page.addJavascriptInterface(new Device(),"Igapo");
        page.loadUrl("https://"+HOST+"/index.html");
        if (Build.VERSION.SDK_INT>=33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0,this::goBack);
    }
    public final class Device {
        @JavascriptInterface public long elapsed(){return SystemClock.elapsedRealtime();}
        @JavascriptInterface public int bootId(){return boot;}
        @JavascriptInterface public String load(){return store.getString("db","");}
        @JavascriptInterface public boolean save(String json){
            return json!=null && json.getBytes(java.nio.charset.StandardCharsets.UTF_8).length<=LIMIT &&
                store.edit().putString("db",json).commit();
        }
        @JavascriptInterface public void keepScreen(boolean on){
            runOnUiThread(()->page.setKeepScreenOn(on));
        }
        @JavascriptInterface public void exportFile(String kind,String body) {
            if(!("json".equals(kind)||"csv".equals(kind))||body==null)return;
            runOnUiThread(()->{
                if(busy)return;
                busy=true;
                io.execute(()->{
                    try(FileOutputStream out=openFileOutput("pending",MODE_PRIVATE)){out.write(body.getBytes("UTF-8"));}
                    catch(Exception e){notice("Não foi possível preparar o arquivo.");return;}
                    runOnUiThread(()->{
                        Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                          .setType(kind.equals("json")?"application/json":"text/csv")
                          .putExtra(Intent.EXTRA_TITLE,"Igapo-"+android.text.format.DateFormat.format("yyyy-MM-dd-HHmmss",new Date())+"."+kind);
                        choose(i,42);
                    });
                });
            });
        }
        @JavascriptInterface public void importFile(){
            runOnUiThread(()->{if(!busy){busy=true;choose(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),43);}});
        }
    }
    void choose(Intent i,int code){
        try{startActivityForResult(i,code);}catch(Exception e){notice("Seletor de arquivos indisponível.");}
    }
    void notice(String s){runOnUiThread(()->{busy=false;Toast.makeText(this,s,Toast.LENGTH_LONG).show();});}
    static void copy(InputStream in,OutputStream out,int limit) throws IOException{
        byte[] buffer=new byte[16384];int n,total=0;
        if(in==null||out==null)throw new IOException();
        while((n=in.read(buffer))!=-1){if((total+=n)>limit)throw new IOException();out.write(buffer,0,n);}
        out.flush();
    }
    @Override protected void onActivityResult(int req,int status,Intent data){
        super.onActivityResult(req,status,data);
        if(status!=RESULT_OK||data==null||data.getData()==null){if(req==42)deleteFile("pending");busy=false;return;}
        Uri uri=data.getData();
        io.execute(()->{
            try{
                if(req==42){
                    try(InputStream in=openFileInput("pending");OutputStream out=getContentResolver().openOutputStream(uri,"wt")){copy(in,out,32*1024*1024);}
                    deleteFile("pending");notice("Arquivo salvo.");
                }else if(req==43){
                    try(InputStream in=getContentResolver().openInputStream(uri);ByteArrayOutputStream out=new ByteArrayOutputStream()){
                        copy(in,out,LIMIT);
                        String raw=out.toString("UTF-8");
                        runOnUiThread(()->{busy=false;page.evaluateJavascript("window.receiveBackup("+JSONObject.quote(raw)+")",null);});
                    }
                }
            }catch(Exception e){notice("Não foi possível acessar o arquivo. Confira o formato e o espaço disponível.");}
        });
    }
    void goBack(){page.evaluateJavascript("typeof appBack==='function' && appBack()",result->{if(!"true".equals(result))moveTaskToBack(true);});}
    @Override public void onBackPressed(){goBack();}
    @Override protected void onResume(){super.onResume();page.onResume();page.evaluateJavascript("if(window.refreshClock)refreshClock()",null);}
    @Override protected void onPause(){page.onPause();super.onPause();}
    @Override protected void onDestroy(){io.shutdown();page.destroy();super.onDestroy();}
}
