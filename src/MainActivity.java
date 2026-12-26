package com.nexus.terminal;

import android.app.*;
import android.media.AudioManager;
import android.hardware.camera2.*;
import android.content.*;
import android.content.pm.*;
import android.database.Cursor;
import android.net.*;
import android.os.*;
import android.provider.*;
import android.view.*;
import android.webkit.*;
import android.widget.Toast;
import java.util.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import org.json.*;

public class MainActivity extends Activity {
    WebView web;
    WidgetBoard widgets;
    Tools tools;
    String speechText;
    void deliverPending(){
        if(!ready||!active)return;
        if(indexChanged){indexChanged=false;js("refreshIndex()");}
        if(photoChanged){photoChanged=false;js("loadScene()");}
        widgets.deliver();tools.start();
        if(speechText!=null){
            js("insertSpeech("+JSONObject.quote(speechText)+")");speechText=null;
        }
    }
    protected void onStart(){super.onStart();widgets.start();}
    protected void onStop(){widgets.stop();super.onStop();}
    SharedPreferences prefs;
    boolean active,ready;
    volatile boolean fetching;
    volatile String battery="?";
    volatile int level=-1;
    private volatile Map<String,ComponentName> apps=Collections.emptyMap();
    private volatile String index="[]";
    private final java.util.concurrent.ExecutorService worker=java.util.concurrent.Executors.newSingleThreadExecutor();
    private boolean indexChanged,watchingPackages,photoChanged;
    private final Runnable scan=()->worker.submit(this::buildIndex);
    private final LauncherApps.Callback packages=new LauncherApps.Callback(){
        void changed(){if(isDestroyed())return;main.removeCallbacks(scan);main.postDelayed(scan,350);}
        public void onPackageAdded(String p,UserHandle u){changed();}
        public void onPackageRemoved(String p,UserHandle u){changed();}
        public void onPackageChanged(String p,UserHandle u){changed();}
        public void onPackagesAvailable(String[] p,UserHandle u,boolean replacing){changed();}
        public void onPackagesUnavailable(String[] p,UserHandle u,boolean replacing){changed();}
    };
    private void startIndex(){
        try{
            getSystemService(LauncherApps.class).registerCallback(packages,main);
            watchingPackages=true;
        }catch(RuntimeException ignored){}
        worker.submit(()->{
            try{
                String cache=prefs.getString("appIndex","[]");
                JSONArray list=new JSONArray(cache);
                Map<String,ComponentName> map=new HashMap<>();
                for(int i=0;i<list.length();i++){
                    String key=list.getJSONArray(i).getString(0);
                    map.put(key,ComponentName.unflattenFromString(key));
                }
                publishIndex(cache,map);
            }catch(Exception ignored){}
            buildIndex();
        });
    }
    private void publishIndex(String json,Map<String,ComponentName> map){
        if(json.equals(index))return;
        apps=map;index=json;
        main.post(()->{if(!isDestroyed()){indexChanged=true;deliverPending();}});
    }
    private void buildIndex(){
        try{
            android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_BACKGROUND);
            PackageManager pm=getPackageManager();
            JSONArray list=new JSONArray();
            Map<String,ComponentName> map=new HashMap<>();
            for(ResolveInfo r:pm.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER),0)){
                if(Thread.currentThread().isInterrupted())return;
                if(r.activityInfo.packageName.equals(getPackageName()))continue;
                ComponentName c=new ComponentName(r.activityInfo.packageName,r.activityInfo.name);
                String key=c.flattenToShortString();
                map.put(key,c);
                list.put(new JSONArray().put(key).put(r.loadLabel(pm).toString()));
            }
            String json=list.toString();
            if(!json.equals(index)){
                prefs.edit().putString("appIndex",json).apply();
                publishIndex(json,map);
            }
        }catch(RuntimeException ignored){}
    }
    private final Runnable afterHome=()->{
        if(!active)return;
        watchFlash();
        if(!watchingPackages)scan.run();
    };

    final BroadcastReceiver power=new BroadcastReceiver(){
        public void onReceive(Context c,Intent i){
            level=i.getIntExtra("level",0)*100/Math.max(1,i.getIntExtra("scale",100));
            battery=level+"%"+(i.getIntExtra("plugged",0)!=0?" AC":"");
            js("power()");
        }
    };
    void js(String code){
        runOnUiThread(()->{if(active && ready)web.evaluateJavascript(code,null);});
    }
    final Runnable hideBars=this::immersive;
    void immersive(){
        getWindow().getDecorView().setSystemUiVisibility(5894);
    }
    public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f){immersive();offerHome();}}
    public void onCreate(Bundle b){
        super.onCreate(b);
        prefs=getSharedPreferences("nexus",0);
        applyBrightness(prefs.getInt("screen",-1));
        web=new WebView(this);
        web.setBackgroundColor(0xff030705);
        android.widget.FrameLayout root=new android.widget.FrameLayout(this);
        root.setBackgroundColor(0xff030705);
        root.addView(web);setContentView(root);
        widgets=new WidgetBoard(this,root);
        if(Build.VERSION.SDK_INT>=28) web.setOnApplyWindowInsetsListener((v,i)->{
            DisplayCutout d=i.getDisplayCutout();
            v.setPadding(d==null?0:d.getSafeInsetLeft(),0,d==null?0:d.getSafeInsetRight(),0);
            return i;
        });
        WebSettings s=web.getSettings();
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBlockNetworkLoads(true);
        s.setJavaScriptEnabled(true);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Bridge(),"Phone");
        web.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){return true;}
            public void onPageFinished(WebView v,String url){ready=true;js("resumeHome()");deliverPending();}
        });
        tools=new Tools(this);web.addJavascriptInterface(tools,"Device");
        startIndex();
        web.loadUrl("file:///android_asset/index.html");
    }
    protected void onResume(){
        super.onResume(); active=true;web.onResume();immersive();
        registerReceiver(power,new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
        main.postDelayed(afterHome,180);
        try{getSystemService(ConnectivityManager.class).registerDefaultNetworkCallback(network);watchingNetwork=true;}catch(Exception ignored){}
        js("resumeHome()");
        web.post(this::offerHome);deliverPending();
    }
    protected void onPause(){
        active=false;main.removeCallbacks(afterHome);
        main.removeCallbacks(checkLaunch);
        if(watchingNetwork){getSystemService(ConnectivityManager.class).unregisterNetworkCallback(network);watchingNetwork=false;}
        if(watchingFlash){getSystemService(CameraManager.class).unregisterTorchCallback(flashCallback);watchingFlash=false;}
        unregisterReceiver(power);
        if(ready)web.evaluateJavascript("pauseHome()",null);
        web.onPause();super.onPause();
    }
    protected void onDestroy(){
        ready=false;tools.close();
        if(watchingPackages)getSystemService(LauncherApps.class).unregisterCallback(packages);
        main.removeCallbacks(scan);main.removeCallbacks(hideBars);worker.shutdownNow();
        web.destroy();super.onDestroy();
    }
    protected void onNewIntent(Intent i){super.onNewIntent(i);web.post(()->js("resetHome()"));}
    public void onBackPressed(){js("resetHome()");}
    private ComponentName pendingLaunch;
    private boolean triedFallback;
    private final Runnable checkLaunch=()->{
        if(!active||pendingLaunch==null||!hasWindowFocus())return;
        if(!triedFallback)tryPackage(pendingLaunch);
        else reportLaunchFailure();
    };
    private void reportLaunchFailure(){
        pendingLaunch=null;
        main.removeCallbacks(checkLaunch);
        js("launchFailed()");
        Toast.makeText(this,"App did not start. Check whether it is enabled or restricted.",Toast.LENGTH_LONG).show();
    }
    private void tryPackage(ComponentName c){
        triedFallback=true;
        try{
            Intent i=getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            if(i==null||!c.getPackageName().equals(i.getComponent().getPackageName()))i=Intent.makeMainActivity(c);
            startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED));
            main.postDelayed(checkLaunch,2500);
        }catch(RuntimeException e){reportLaunchFailure();}
    }
    private void launchApp(ComponentName c){
        main.removeCallbacks(checkLaunch);
        if(!active||c==null){reportLaunchFailure();return;}
        pendingLaunch=c;triedFallback=false;
        try{
            getSystemService(LauncherApps.class).startMainActivity(c,android.os.Process.myUserHandle(),null,null);
            main.postDelayed(checkLaunch,2000);
        }catch(RuntimeException e){tryPackage(c);}
    }
    void open(Intent intent){
        runOnUiThread(()->{
            try{startActivity(intent);}
            catch(Exception e){Toast.makeText(this,"Unavailable on this device",Toast.LENGTH_SHORT).show();}
        });
    }
    boolean isHome(){
        if(Build.VERSION.SDK_INT>=29){
            android.app.role.RoleManager rm=getSystemService(android.app.role.RoleManager.class);
            if(rm!=null && rm.isRoleAvailable(android.app.role.RoleManager.ROLE_HOME))
                return rm.isRoleHeld(android.app.role.RoleManager.ROLE_HOME);
        }
        ResolveInfo match=getPackageManager().resolveActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME),PackageManager.MATCH_DEFAULT_ONLY);
        return match!=null && match.activityInfo!=null && getPackageName().equals(match.activityInfo.packageName);
    }
    void chooseHome(){
        if(!active)return;
        if(Build.VERSION.SDK_INT>=29 && !isHome()){
            android.app.role.RoleManager rm=getSystemService(android.app.role.RoleManager.class);
            try{
                if(rm!=null && rm.isRoleAvailable(android.app.role.RoleManager.ROLE_HOME)){
                    startActivityForResult(rm.createRequestRoleIntent(android.app.role.RoleManager.ROLE_HOME),20);return;
                }
            }catch(RuntimeException ignored){}
        }
        open(new Intent(Settings.ACTION_HOME_SETTINGS));
    }
    void offerHome(){
        if(!active || !hasWindowFocus() || prefs.contains("homeOffered2"))return;
        prefs.edit().putBoolean("homeOffered2",true).commit();
        if(!isHome())chooseHome();
    }
    final Handler main=new Handler(Looper.getMainLooper());
    final ConnectivityManager.NetworkCallback network=new ConnectivityManager.NetworkCallback(){
        public void onAvailable(Network n){js("scheduleInfo()");}
        public void onLost(Network n){js("info()");}
    };
    boolean watchingNetwork,watchingFlash;
    volatile String flashId;
    volatile boolean lit;
    final CameraManager.TorchCallback flashCallback=new CameraManager.TorchCallback(){
        public void onTorchModeChanged(String id,boolean state){
            if(id.equals(flashId)){lit=state;js("refreshTorch()");}
        }
        public void onTorchModeUnavailable(String id){if(id.equals(flashId)){lit=false;js("refreshTorch()");}}
    };
    void watchFlash(){
        if(watchingFlash || checkSelfPermission(android.Manifest.permission.CAMERA)!=0)return;
        CameraManager mgr=getSystemService(CameraManager.class);
        try{
            for(String id:mgr.getCameraIdList()){
                CameraCharacteristics c=mgr.getCameraCharacteristics(id);
                if(Boolean.TRUE.equals(c.get(CameraCharacteristics.FLASH_INFO_AVAILABLE)) &&
                    Integer.valueOf(CameraCharacteristics.LENS_FACING_BACK).equals(c.get(CameraCharacteristics.LENS_FACING))){
                    flashId=id;mgr.registerTorchCallback(flashCallback,main);watchingFlash=true;break;
                }
            }
        }catch(Exception ignored){}
    }
    void toggleTorch(){
        if(checkSelfPermission(android.Manifest.permission.CAMERA)!=0){
            requestPermissions(new String[]{android.Manifest.permission.CAMERA},2);return;
        }
        watchFlash();
        try{
            if(flashId==null)throw new IllegalStateException();
            getSystemService(CameraManager.class).setTorchMode(flashId,!lit);
        }catch(Exception e){Toast.makeText(this,"Flash unavailable or camera busy",Toast.LENGTH_SHORT).show();}
    }
    void control(String id){
        boolean panel=Build.VERSION.SDK_INT>=29;
        String action;
        switch(id){
            case "internet":action=panel?Settings.Panel.ACTION_INTERNET_CONNECTIVITY:Settings.ACTION_WIRELESS_SETTINGS;break;
            case "wifi":action=panel?Settings.Panel.ACTION_WIFI:Settings.ACTION_WIFI_SETTINGS;break;
            case "bluetooth":action=Settings.ACTION_BLUETOOTH_SETTINGS;break;
            case "mobile":action=Settings.ACTION_NETWORK_OPERATOR_SETTINGS;break;
            case "sound":action=panel?Settings.Panel.ACTION_VOLUME:Settings.ACTION_SOUND_SETTINGS;break;
            case "display":action=Settings.ACTION_DISPLAY_SETTINGS;break;
            case "airplane":action=Settings.ACTION_AIRPLANE_MODE_SETTINGS;break;
            case "location":action=Settings.ACTION_LOCATION_SOURCE_SETTINGS;break;
            case "battery":action=Settings.ACTION_BATTERY_SAVER_SETTINGS;break;
            case "shade":
                getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_VISIBLE);
                Toast.makeText(this,"Swipe down from the top to see notifications",Toast.LENGTH_SHORT).show();
                main.removeCallbacks(hideBars);
                main.postDelayed(hideBars,8000);
                return;
            case "torch":toggleTorch();return;
            case "camera":
                open(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,Uri.parse("package:"+getPackageName())));return;
            default:return;
        }
        try{startActivity(new Intent(action));}
        catch(Exception e){open(new Intent(Settings.ACTION_SETTINGS));}
    }

    void applyBrightness(int percent){
        WindowManager.LayoutParams params=getWindow().getAttributes();
        params.screenBrightness=percent<0?-1f:Math.min(100,Math.max(5,percent))/100f;
        getWindow().setAttributes(params);
    }
    // Decode only the selected document, off the UI thread. Keep a small themed copy.
    private volatile boolean converting;
    private android.graphics.Bitmap readPhoto(Uri uri)throws IOException{
        if(Build.VERSION.SDK_INT>=28){
            return android.graphics.ImageDecoder.decodeBitmap(
                android.graphics.ImageDecoder.createSource(getContentResolver(),uri),
                (decoder,info,source)->{
                    int w=info.getSize().getWidth(),h=info.getSize().getHeight();
                    double k=Math.min(1.0,1600.0/Math.max(w,h));
                    decoder.setTargetSize(Math.max(1,(int)(w*k)),Math.max(1,(int)(h*k)));
                    decoder.setAllocator(android.graphics.ImageDecoder.ALLOCATOR_SOFTWARE);
                });
        }
        android.graphics.BitmapFactory.Options o=new android.graphics.BitmapFactory.Options();
        o.inJustDecodeBounds=true;
        try(InputStream in=getContentResolver().openInputStream(uri)){android.graphics.BitmapFactory.decodeStream(in,null,o);}
        o.inJustDecodeBounds=false;o.inSampleSize=1;
        while(Math.max(o.outWidth,o.outHeight)/o.inSampleSize>1600)o.inSampleSize*=2;
        android.graphics.Bitmap bitmap;
        try(InputStream in=getContentResolver().openInputStream(uri)){bitmap=android.graphics.BitmapFactory.decodeStream(in,null,o);}
        try(InputStream in=getContentResolver().openInputStream(uri)){
            int orientation=new android.media.ExifInterface(in).getAttributeInt("Orientation",1);
            android.graphics.Matrix m=new android.graphics.Matrix();
            if(orientation==3||orientation==4)m.setRotate(180);
            if(orientation==5||orientation==6)m.setRotate(90);
            if(orientation==7||orientation==8)m.setRotate(270);
            if(orientation==2||orientation==4||orientation==5||orientation==7)m.postScale(-1,1);
            return android.graphics.Bitmap.createBitmap(bitmap,0,0,bitmap.getWidth(),bitmap.getHeight(),m,true);
        }catch(Exception ignored){return bitmap;}
    }
    private String phosphor(Uri uri)throws IOException{
        android.graphics.Bitmap source=readPhoto(uri);
        if(source==null)throw new IOException();
        int w=640,h=400;
        android.graphics.Bitmap thumb=android.graphics.Bitmap.createBitmap(w,h,android.graphics.Bitmap.Config.ARGB_8888);
        android.graphics.Canvas cv=new android.graphics.Canvas(thumb);
        cv.drawColor(0xff000000);
        float scale=Math.max((float)w/source.getWidth(),(float)h/source.getHeight());
        float dx=(w-source.getWidth()*scale)/2,dy=(h-source.getHeight()*scale)/2;
        cv.drawBitmap(source,null,new android.graphics.RectF(dx,dy,w-dx,h-dy),new android.graphics.Paint(2));
        source.recycle();
        int[] px=new int[w*h],hist=new int[256];
        thumb.getPixels(px,0,w,0,0,w,h);
        for(int i=0;i<px.length;i++){
            int p=px[i],y=(((p>>16)&255)*54+((p>>8)&255)*183+(p&255)*19)>>8;
            px[i]=y;hist[y]++;
        }
        int lo=0,hi=255,cut=px.length/50;
        for(int n=0;lo<255&&n+hist[lo]<cut;lo++)n+=hist[lo];
        for(int n=0;hi>0&&n+hist[hi]<cut;hi--)n+=hist[hi];
        if(hi-lo<24){lo=0;hi=255;}
        for(int i=0;i<px.length;i++){
            int y=Math.min(255,Math.max(0,(px[i]-lo)*255/(hi-lo)));
            int row=i/w;
            if(row%5==0)y=y*3/4;
            if(row>300)y=y*(400-row)/100;
            px[i]=0xff000000|((y*y/1000)<<16)|((5+y*96/100)<<8)|(2+y*56/100);
        }
        thumb.setPixels(px,0,w,0,0,w,h);
        ByteArrayOutputStream out=new ByteArrayOutputStream();
        thumb.compress(android.graphics.Bitmap.CompressFormat.JPEG,91,out);thumb.recycle();
        return android.util.Base64.encodeToString(out.toByteArray(),android.util.Base64.NO_WRAP);
    }
    protected void onActivityResult(int request,int result,Intent intent){
        super.onActivityResult(request,result,intent);
        if(request==85){tools.picked(result,intent);return;}
        if(request==WidgetBoard.BIND||request==WidgetBoard.CONFIG){widgets.activityResult(request,result);return;}
        if(request==73){
            if(result==RESULT_OK&&intent!=null){
                ArrayList<String> words=intent.getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS);
                if(words!=null&&!words.isEmpty()){speechText=words.get(0);deliverPending();}
            }
            return;
        }
        if(request!=44||result!=RESULT_OK||intent==null)return;
        Uri uri=intent.getData();
        if(uri==null||!"content".equals(uri.getScheme()))return;
        converting=true;
        new Thread(()->{
            try{
                String image=phosphor(uri);
                prefs.edit().putString("scenePhoto",image).apply();
                main.post(()->{photoChanged=true;deliverPending();});
            }catch(Exception|OutOfMemoryError e){
                runOnUiThread(()->Toast.makeText(this,"Could not read this picture. Try a JPEG or PNG.",Toast.LENGTH_LONG).show());
            }finally{converting=false;}
        },"PhantomPhoto").start();
    }
    class Bridge {
        @JavascriptInterface public void googleSearch(String query){
            if(query==null||query.trim().isEmpty())return;
            Uri url=new Uri.Builder().scheme("https").authority("www.google.com")
                .appendPath("search").appendQueryParameter("q",query.trim()).build();
            open(new Intent(Intent.ACTION_VIEW,url).addCategory(Intent.CATEGORY_BROWSABLE));
        }
        @JavascriptInterface public void appInfo(String id){
            ComponentName c=apps.get(id);
            if(c!=null)open(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,Uri.parse("package:"+c.getPackageName())));
        }
        @JavascriptInterface public String widgetCatalog(){return widgets.catalog();}
        @JavascriptInterface public void bindWidget(String key,int width,int height){runOnUiThread(()->widgets.bind(key,width,height));}
        @JavascriptInterface public void showWidgets(String json){runOnUiThread(()->widgets.show(json));}
        @JavascriptInterface public void keepWidgets(String json){runOnUiThread(()->widgets.retain(json));}
        @JavascriptInterface public void dictate(){
            runOnUiThread(()->{
                Intent i=new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL,android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                i.putExtra(android.speech.RecognizerIntent.EXTRA_PROMPT,"Phantom Void · Dictate text");
                i.putExtra(android.speech.RecognizerIntent.EXTRA_MAX_RESULTS,1);
                try{startActivityForResult(i,73);}
                catch(RuntimeException e){Toast.makeText(MainActivity.this,"No Android voice recognition app available",Toast.LENGTH_LONG).show();}
            });
        }
        @JavascriptInterface public void photo(boolean restore){
            if(converting)return;
            if(restore){prefs.edit().remove("scenePhoto").apply();js("loadScene()");return;}
            runOnUiThread(()->{
                try{
                    Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
                    startActivityForResult(i,44);
                }catch(Exception e){Toast.makeText(MainActivity.this,"Image picker unavailable",Toast.LENGTH_SHORT).show();}
            });
        }

        @JavascriptInterface public int brightness(){
            return prefs.getInt("screen",Settings.System.getInt(getContentResolver(),Settings.System.SCREEN_BRIGHTNESS,128)*100/255);
        }
        @JavascriptInterface public void brightnessTo(int value){
            runOnUiThread(()->{
                prefs.edit().putInt("screen",value).apply();
                applyBrightness(value);
            });
        }
        @JavascriptInterface public int volume(){
            AudioManager am=getSystemService(AudioManager.class);
            return 100*am.getStreamVolume(AudioManager.STREAM_MUSIC)/Math.max(1,am.getStreamMaxVolume(AudioManager.STREAM_MUSIC));
        }
        @JavascriptInterface public void volumeTo(int value){
            AudioManager am=getSystemService(AudioManager.class);
            int v=Math.round(Math.max(0,Math.min(100,value))*am.getStreamMaxVolume(AudioManager.STREAM_MUSIC)/100f);
            try{am.setStreamVolume(AudioManager.STREAM_MUSIC,v,0);}catch(SecurityException ignored){}
        }
        @JavascriptInterface public boolean home(){return isHome();}
        @JavascriptInterface public void control(String id){runOnUiThread(()->MainActivity.this.control(id));}
        @JavascriptInterface public boolean torch(){return lit;}
        @JavascriptInterface public String nextAlarm(){
            AlarmManager.AlarmClockInfo a=getSystemService(AlarmManager.class).getNextAlarmClock();
            return a==null?"No alarm":android.text.format.DateFormat.format("EEE HH:mm",a.getTriggerTime()).toString();
        }
        @JavascriptInterface public String get(String k){return prefs.getString(k,"");}
        @JavascriptInterface public void set(String k,String v){prefs.edit().putString(k,v).apply();}
        @JavascriptInterface public String battery(){return battery;}
        @JavascriptInterface public int percent(){return level;}
        @JavascriptInterface public String info(){
            ActivityManager.MemoryInfo m=new ActivityManager.MemoryInfo();
            getSystemService(ActivityManager.class).getMemoryInfo(m);
            StatFs disk=new StatFs(Environment.getDataDirectory().getPath());
            ConnectivityManager cm=getSystemService(ConnectivityManager.class);
            NetworkCapabilities n=cm.getNetworkCapabilities(cm.getActiveNetwork());
            String net=n==null?"Offline":n.hasTransport(1)?"Wi-Fi":n.hasTransport(0)?"Mobile":n.hasTransport(4)?"VPN":"Online";
            return new JSONArray().put(Build.VERSION.RELEASE).put(Build.MODEL).put(System.getProperty("os.version"))
                .put(SystemClock.elapsedRealtime()/60000).put(net).put(100-100*m.availMem/m.totalMem)
                .put(100-100*disk.getAvailableBytes()/disk.getTotalBytes()).toString();
        }
        @JavascriptInterface public String list(){return index;}
        @JavascriptInterface public void launch(String id){
            ComponentName c=apps.get(id);
            if(c!=null)runOnUiThread(()->launchApp(c));
            else if(id.equals("home"))runOnUiThread(MainActivity.this::chooseHome);
            else if(id.equals("defaults"))open(new Intent(Settings.ACTION_HOME_SETTINGS));
            else if(id.equals("alarm"))open(new Intent(AlarmClock.ACTION_SHOW_ALARMS));
            else if(id.equals("settings"))open(new Intent(Settings.ACTION_SETTINGS));
            else if(id.equals("calendar"))open(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_APP_CALENDAR));
            else runOnUiThread(MainActivity.this::reportLaunchFailure);
        }
        @JavascriptInterface public void calendar(){
            runOnUiThread(()->requestPermissions(new String[]{android.Manifest.permission.READ_CALENDAR},1));
        }
        @JavascriptInterface public String event(){
            if(checkSelfPermission(android.Manifest.permission.READ_CALENDAR)!=0)return "";
            long now=System.currentTimeMillis();
            try(Cursor c=CalendarContract.Instances.query(getContentResolver(),new String[]{"begin","title","allDay"},now,now+86400000L)){
                if(c!=null && c.moveToFirst())return (c.getInt(2)==1?"All day":android.text.format.DateFormat.format("EEE HH:mm",c.getLong(0)))+" "+c.getString(1);
                return "No events in next 24h";
            }catch(Exception e){return "Calendar unavailable";}
        }
        @JavascriptInterface public void weather(String city){
            if(city.isEmpty())return;
            if(fetching){set("weatherError","1");js("forecast(true)");return;}
            fetching=true;
            new Thread(()->{
                try{
                    JSONObject place=read("https://geocoding-api.open-meteo.com/v1/search?count=1&name="+URLEncoder.encode(city,"UTF-8")).getJSONArray("results").getJSONObject(0);
                    JSONObject result=read("https://api.open-meteo.com/v1/forecast?latitude="+place.getDouble("latitude")+"&longitude="+place.getDouble("longitude")+"&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1");
                    result.put("place",place.getString("name")+", "+place.optString("country_code")).put("stamp",System.currentTimeMillis()).put("city",city);
                    if(city.equals(get("city")))set("forecast",result.toString());
                    if(city.equals(get("city"))){set("weatherError","");js("forecast(false)");}
                } catch(Exception e){if(city.equals(get("city"))){set("weatherError","1");js("forecast(true)");}}
                finally{fetching=false;}
            },"Weather").start();
        }
        JSONObject read(String address)throws Exception{
            HttpURLConnection h=(HttpURLConnection)new URL(address).openConnection();
            h.setConnectTimeout(6500);h.setReadTimeout(6500);h.setInstanceFollowRedirects(false);
            try(BufferedReader r=new BufferedReader(new InputStreamReader(h.getInputStream(),StandardCharsets.UTF_8))){
                StringBuilder b=new StringBuilder(); String line;
                while((line=r.readLine())!=null)b.append(line);
                return new JSONObject(b.toString());
            }finally{h.disconnect();}
        }
    }
    public void onRequestPermissionsResult(int request,String[] names,int[] grants){
        super.onRequestPermissionsResult(request,names,grants);
        if(request==1)prefs.edit().putString("agenda",grants.length>0&&grants[0]==0?"1":"").apply();
        if(request==2){
            if(grants.length>0 && grants[0]==0)toggleTorch();
            else Toast.makeText(this,"Enable Camera permission in app settings to use the torch",Toast.LENGTH_LONG).show();
        }
        js("agenda()");
    }
}
