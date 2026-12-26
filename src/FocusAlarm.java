package com.nexus.terminal;
import android.app.*;
import android.content.*;
import android.os.*;

public class FocusAlarm extends BroadcastReceiver {
    private static PendingIntent alarm(Context c){
        return PendingIntent.getBroadcast(c,901,new Intent(c,FocusAlarm.class),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
    }
    static void schedule(Context c,long end){
        AlarmManager am=c.getSystemService(AlarmManager.class);
        am.cancel(alarm(c));
        if(end>System.currentTimeMillis())am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,end,alarm(c));
    }
    public void onReceive(Context c,Intent intent){notifyIfDue(c);}
    static synchronized void notifyIfDue(Context c){
        SharedPreferences p=c.getSharedPreferences("nexus",0);
        long end=Long.parseLong(p.getString("alarmEnd","0"));
        if(end<=0||System.currentTimeMillis()<end)return;
        p.edit().putString("alarmEnd","0").apply();
        if(System.currentTimeMillis()-end>3600000L)return;
        if(Build.VERSION.SDK_INT>=33&&c.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=0)return;
        NotificationManager nm=c.getSystemService(NotificationManager.class);
        String opts=p.getString("bell",""),id="focus_"+opts;
        NotificationChannel ch=new NotificationChannel(id,"Focus · "+opts,NotificationManager.IMPORTANCE_HIGH);
        ch.enableVibration(opts.contains("vibrate"));
        if(!opts.contains("sound"))ch.setSound(null,null);
        nm.createNotificationChannel(ch);
        PendingIntent open=PendingIntent.getActivity(c,902,new Intent(c,MainActivity.class),PendingIntent.FLAG_IMMUTABLE);
        nm.notify(901,new Notification.Builder(c,id).setSmallIcon(com.nexus.terminal.R.drawable.bell)
            .setContentTitle("Phantom Void").setContentText(p.getString("alarmMessage","Session complete"))
            .setContentIntent(open).setAutoCancel(true).build());
    }
}
