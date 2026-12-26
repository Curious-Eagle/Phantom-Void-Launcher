package com.nexus.terminal;

import android.app.*;
import android.app.usage.*;
import android.content.*;
import android.content.pm.*;
import android.media.AudioManager;
import android.net.*;
import android.os.*;
import android.provider.Settings;
import android.view.KeyEvent;
import android.webkit.JavascriptInterface;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import org.json.*;

final class Tools {
    final MainActivity a;
    final SharedPreferences p;
    final ExecutorService io=Executors.newSingleThreadExecutor();
    private String payload,task;
    private volatile String imported;
    private char[] password;
    private boolean ready;
    Tools(MainActivity a){this.a=a;p=a.prefs;}
    void toast(String s){a.runOnUiThread(()->Toast.makeText(a,s,Toast.LENGTH_LONG).show());}
    void start(){if(ready){ready=false;a.js("previewImport()");}}
    void close(){io.shutdown();wipe();}
    void wipe(){if(password!=null)Arrays.fill(password,'\0');password=null;payload=null;task=null;}
    @JavascriptInterface public void document(String type,String text,String pass){
        a.runOnUiThread(()->{
            if(task!=null)return;
            task=type;payload=text;password=pass.toCharArray();
            boolean read=type.equals("read"),csv=type.equals("csv");
            Intent i=new Intent(read?Intent.ACTION_OPEN_DOCUMENT:Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
            i.setType(read?"*/*":csv?"text/csv":"application/octet-stream");
            if(!read)i.putExtra(Intent.EXTRA_TITLE,"Phantom-Void-"+System.currentTimeMillis()+(csv?".csv":pass.isEmpty()?".json":".pv"));
            try{a.startActivityForResult(i,85);}catch(Exception e){wipe();toast("File picker unavailable");}
        });
    }
    void picked(int result,Intent intent){
        Uri uri=intent==null?null:intent.getData();
        if(task==null||result!=Activity.RESULT_OK||uri==null||!"content".equals(uri.getScheme())){wipe();return;}
        String type=task,body=payload;char[] pass=password;password=null;wipe();
        io.execute(()->{
            try{
                if("read".equals(type)){
                    ByteArrayOutputStream out=new ByteArrayOutputStream();
                    try(InputStream in=a.getContentResolver().openInputStream(uri)){
                        byte[] buffer=new byte[8192];int n;
                        while((n=in.read(buffer))!=-1){
                            if(out.size()+n>8388608)throw new IOException();
                            out.write(buffer,0,n);
                        }
                    }
                    byte[] file=out.toByteArray();
                    if(pass.length>0)file=Vault.unseal(file,pass);
                    String value=new String(file,StandardCharsets.UTF_8);
                    if(new JSONObject(value).optInt("version")!=18)throw new IOException();
                    imported=value;a.runOnUiThread(()->{ready=true;if(a.active&&a.ready)start();});
                }else{
                    byte[] file=body.getBytes(StandardCharsets.UTF_8);
                    if(pass.length>0)file=Vault.seal(file,pass);
                    if(!"csv".equals(type)&&file.length>8388608)throw new IOException();
                    try(OutputStream out=a.getContentResolver().openOutputStream(uri,"wt")){out.write(file);}
                    toast("File saved");
                }
            }catch(Exception e){toast("read".equals(type)?"Cannot restore. Check password, format and 8 MB limit.":"Export failed. Check storage or file size.");}
            finally{Arrays.fill(pass,'\0');}
        });
    }
    @JavascriptInterface public String imported(){String s=imported;imported=null;return s;}
    @JavascriptInterface public void restore(String json){
        io.execute(()->{
            try{
                JSONObject o=new JSONObject(json);
                SharedPreferences.Editor edit=p.edit();
                for(Iterator<String> it=o.keys();it.hasNext();){
                    String key=it.next();
                    if(!key.matches("productivity|appearance|desks|page|f([0-9]|1[0-9]|2[0-3])|zones|sprite|scenePhoto|bank|focusMinutes|mode|fold|silent|noCharge|schedule18|pet18|pomSettings"))throw new IOException();
                    if(key.equals("pomSettings")){
                        JSONObject clock=new JSONObject(o.getString(key));
                        JSONObject config=new JSONObject();
                        for(String setting:new String[]{"category","pom","cycles","breakMin"})config.put(setting,clock.get(setting));
                        edit.putString("timer18",config.toString());
                    }else edit.putString(key,o.getString(key));
                }
                for(String k:new String[]{"until","seconds","alarmEnd","history","alarmMessage"})edit.remove(k);
                if(!edit.putString("initialized","1").commit())throw new IOException();
                FocusAlarm.schedule(a,0);a.runOnUiThread(a::recreate);
            }catch(Exception e){toast("Could not restore backup");}
        });
    }
    @JavascriptInterface public void copy(String text){
        a.runOnUiThread(()->{a.getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("Phantom Void",text));toast("Copied");});
    }
    @JavascriptInterface public void notifications(){
        a.runOnUiThread(()->{
            if(Build.VERSION.SDK_INT>=33&&a.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=0)
                a.requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},18);
        });
    }
    @JavascriptInterface public void alarm(long end,String message){
        p.edit().putString("alarmEnd",String.valueOf(end)).putString("alarmMessage",message).apply();
        try{FocusAlarm.schedule(a,end);}catch(RuntimeException e){toast("Alarm unavailable");}
    }
    @JavascriptInterface public void finishAlarm(){FocusAlarm.notifyIfDue(a);}
    @JavascriptInterface public String stats(){
        Intent b=a.registerReceiver(null,new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
        int temp=b==null?-999:b.getIntExtra(BatteryManager.EXTRA_TEMPERATURE,-999);
        boolean playing=a.getSystemService(AudioManager.class).isMusicActive();
        return new JSONArray().put(temp).put(TrafficStats.getTotalRxBytes()).put(TrafficStats.getTotalTxBytes())
            .put(playing).put(b==null?0:b.getIntExtra(BatteryManager.EXTRA_PLUGGED,0)).toString();
    }
    @JavascriptInterface public void media(int code){
        if(code!=85&&code!=87&&code!=88)return;
        try{
            AudioManager am=a.getSystemService(AudioManager.class);
            am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN,code));
            am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_UP,code));
        }catch(Exception e){toast("Media controls unavailable");}
    }
    @JavascriptInterface public void usageSettings(){a.open(new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS));}
    @JavascriptInterface public void usage(){
        io.execute(()->{
            try{
                if(a.getSystemService(AppOpsManager.class).checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS,android.os.Process.myUid(),a.getPackageName())!=AppOpsManager.MODE_ALLOWED){a.js("usageResult(null)");return;}
                Calendar c=Calendar.getInstance();c.set(Calendar.HOUR_OF_DAY,0);c.set(Calendar.MINUTE,0);c.set(Calendar.SECOND,0);c.set(Calendar.MILLISECOND,0);
                long start=c.getTimeInMillis(),end=System.currentTimeMillis(),since=start;
                UsageEvents events=a.getSystemService(UsageStatsManager.class).queryEvents(start-86400000L,end);
                UsageEvents.Event event=new UsageEvents.Event();Map<String,Long> totals=new HashMap<>();
                String current=null;
                while(events!=null&&events.hasNextEvent()){
                    events.getNextEvent(event);
                    int type=event.getEventType();long time=event.getTimeStamp();
                    if(type==1||type==16||type==26||(type==2&&Objects.equals(current,event.getPackageName()))){
                        if(current!=null&&time>since)totals.put(current,totals.getOrDefault(current,0L)+time-since);
                        current=type==1?event.getPackageName():null;since=Math.max(start,time);
                    }
                }
                if(current!=null)totals.put(current,totals.getOrDefault(current,0L)+end-since);
                JSONArray result=new JSONArray();
                for(Map.Entry<String,Long> entry:totals.entrySet())result.put(new JSONArray().put(entry.getKey()).put(entry.getValue()));
                a.js("usageResult("+result+")");
            }catch(Exception e){a.js("usageResult(null)");}
        });
    }
    @JavascriptInterface public String terminalActions(){
        JSONArray list=new JSONArray();
        try{
            LauncherApps la=a.getSystemService(LauncherApps.class);
            if(la.hasShortcutHostPermission()){
                LauncherApps.ShortcutQuery q=new LauncherApps.ShortcutQuery().setPackage("com.termux").setQueryFlags(LauncherApps.ShortcutQuery.FLAG_MATCH_DYNAMIC|LauncherApps.ShortcutQuery.FLAG_MATCH_MANIFEST|LauncherApps.ShortcutQuery.FLAG_MATCH_PINNED);
                for(ShortcutInfo s:la.getShortcuts(q,android.os.Process.myUserHandle()))if(s.isEnabled())
                    list.put(new JSONArray().put(s.getId()).put(String.valueOf(s.getShortLabel())));
            }
        }catch(Exception ignored){}
        return list.toString();
    }
    @JavascriptInterface public void terminalAction(String id){
        a.runOnUiThread(()->{try{a.getSystemService(LauncherApps.class).startShortcut("com.termux",id,null,null,android.os.Process.myUserHandle());}catch(Exception e){toast("Shortcut unavailable");}});
    }
}
