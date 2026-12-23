package com.nexus.terminal;
import android.app.*;import android.widget.Toast;
import android.service.notification.*;
import android.content.*;
import android.content.pm.*;
import android.os.*;
import java.util.*;
import org.json.*;

public class Alerts extends NotificationListenerService {
    static volatile Alerts current;
    static volatile Runnable changed;
    static void refresh(){Runnable r=changed;if(r!=null)r.run();}
    public void onListenerConnected(){current=this;refresh();}
    public void onListenerDisconnected(){current=null;refresh();}
    public void onDestroy(){if(current==this)current=null;refresh();super.onDestroy();}
    public void onNotificationPosted(StatusBarNotification n){refresh();}
    public void onNotificationRemoved(StatusBarNotification n){refresh();}
    private List<StatusBarNotification> active(){
        List<StatusBarNotification> list=new ArrayList<>();
        try{
            StatusBarNotification[] all=getActiveNotifications();
            if(all!=null)for(StatusBarNotification s:all)
                if((s.getNotification().flags & Notification.FLAG_GROUP_SUMMARY)==0)list.add(s);
            list.sort((a,b)->Long.compare(b.getPostTime(),a.getPostTime()));
        }catch(RuntimeException ignored){}
        return list;
    }
    static String snapshot(boolean details){
        Alerts service=current;
        if(service==null)return "";
        List<StatusBarNotification> entries=service.active();
        if(!details)return String.valueOf(entries.size());
        JSONArray result=new JSONArray();
        PackageManager pm=service.getPackageManager();
        for(StatusBarNotification s:entries){
            try{
                String app=s.getPackageName();
                try{app=pm.getApplicationLabel(pm.getApplicationInfo(app,0)).toString();}catch(Exception ignored){}
                Bundle b=s.getNotification().extras;
                result.put(new JSONArray().put(s.getKey()).put(app).put(b.getCharSequence(Notification.EXTRA_TITLE,"").toString())
                    .put(b.getCharSequence(Notification.EXTRA_TEXT,"").toString()).put(s.isClearable()).put(s.getPostTime()));
            }catch(RuntimeException ignored){}
        }
        return result.toString();
    }
    static void select(Activity a,String key,boolean clear){
        Alerts service=current;if(service==null)return;
        for(StatusBarNotification s:service.active())if(key.equals(s.getKey())){
            try{
                if(clear && s.isClearable()){service.cancelNotification(key);return;}
                PendingIntent p=s.getNotification().contentIntent;
                if(!clear && p!=null){p.send();return;}
            }catch(Exception ignored){}
            Toast.makeText(a,"Action unavailable",Toast.LENGTH_SHORT).show();return;
        }
    }
}

