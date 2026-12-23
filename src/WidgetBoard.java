package com.nexus.terminal;

import android.app.Activity;
import android.appwidget.*;
import android.content.*;
import android.os.*;
import android.view.*;
import android.widget.*;
import java.util.*;
import org.json.*;

final class WidgetBoard {
    private final MainActivity activity;
    private final AppWidgetHost host;
    private final AppWidgetManager manager;
    private final FrameLayout root;
    private final Map<Integer,AppWidgetHostView> views=new HashMap<>();
    private final Map<String,AppWidgetProviderInfo> providers=new java.util.concurrent.ConcurrentHashMap<>();
    private int pending=-1;
    private String result;
    static final int BIND=71,CONFIG=72;
    WidgetBoard(MainActivity a,FrameLayout parent){
        activity=a;root=parent;manager=AppWidgetManager.getInstance(a);
        host=new AppWidgetHost(a,1515);
    }
    void start(){try{host.startListening();}catch(RuntimeException ignored){}}
    void stop(){try{host.stopListening();}catch(RuntimeException ignored){}}
    String catalog(){
        JSONArray list=new JSONArray();
        try{
            for(AppWidgetProviderInfo info:manager.getInstalledProviders()){
                if((info.widgetCategory & AppWidgetProviderInfo.WIDGET_CATEGORY_HOME_SCREEN)==0)continue;
                if(Build.VERSION.SDK_INT>=28&&(info.widgetFeatures & AppWidgetProviderInfo.WIDGET_FEATURE_HIDE_FROM_PICKER)!=0)continue;
                try{
                    String id=info.provider.flattenToString();
                    String pkg=info.provider.getPackageName();
                    String label=info.loadLabel(activity.getPackageManager());
                    providers.put(id,info);
                    list.put(new JSONArray().put(id).put(pkg).put(label==null?pkg:label));
                }catch(RuntimeException ignored){}
            }
        }catch(RuntimeException ignored){}
        return list.toString();
    }
    void bind(String component,int width,int height){
        if(pending!=-1)return;
        AppWidgetProviderInfo info=providers.get(component);
        if(info==null){finish(false);return;}
        try{
            pending=host.allocateAppWidgetId();
            Bundle b=new Bundle();
            b.putInt(AppWidgetManager.OPTION_APPWIDGET_HOST_CATEGORY,AppWidgetProviderInfo.WIDGET_CATEGORY_HOME_SCREEN);
            b.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH,width);
            b.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH,width);
            b.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT,height);
            b.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT,height);
            if(manager.bindAppWidgetIdIfAllowed(pending,info.provider,b)){configure();return;}
            Intent i=new Intent(AppWidgetManager.ACTION_APPWIDGET_BIND);
            i.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,pending);
            i.putExtra(AppWidgetManager.EXTRA_APPWIDGET_PROVIDER,info.provider);
            i.putExtra(AppWidgetManager.EXTRA_APPWIDGET_OPTIONS,b);
            activity.startActivityForResult(i,BIND);
        }catch(RuntimeException e){finish(false);}
    }
    void activityResult(int request,int code){
        if(pending<0)return;
        if(code!=Activity.RESULT_OK){finish(false);return;}
        if(request==BIND)configure();else finish(true);
    }
    private void configure(){
        try{
            AppWidgetProviderInfo info=manager.getAppWidgetInfo(pending);
            if(info==null){finish(false);return;}
            if(info.configure==null){finish(true);return;}
            host.startAppWidgetConfigureActivityForResult(activity,pending,0,CONFIG,null);
        }catch(Exception e){finish(false);}
    }
    private void finish(boolean ok){
        if(!ok&&pending>=0)release(pending);
        result="widgetResult("+(ok?pending:-1)+")";pending=-1;
        deliver();
    }
    void deliver(){
        if(activity.ready&&activity.active&&result!=null){
            String code=result;result=null;activity.js(code);
        }
    }
    private void release(int id){
        AppWidgetHostView v=views.remove(id);
        if(v!=null)root.removeView(v);
        try{host.deleteAppWidgetId(id);}catch(RuntimeException ignored){}
    }
    // Only the IDs referenced by committed pages survive Cancel or Save.
    void retain(String json){
        if(pending>=0||result!=null)return;
        try{
            JSONArray ids=new JSONArray(json);
            Set<Integer> keep=new HashSet<>();
            for(int i=0;i<ids.length();i++)keep.add(ids.getInt(i));
            for(int id:host.getAppWidgetIds())if(!keep.contains(id))release(id);
        }catch(Exception ignored){}
    }
    // Color only the rendered layer. Provider views still handle touch and updates.
    private void tint(AppWidgetHostView view,int color,int mode){
        if(mode==0){view.setLayerType(View.LAYER_TYPE_NONE,null);return;}
        float[] m=new float[20];
        int[] channels={android.graphics.Color.red(color),android.graphics.Color.green(color),android.graphics.Color.blue(color)};
        for(int i=0;i<3;i++){
            float scale=(channels[i]-4)/255f*(mode==2?-1:1);
            m[5*i]=.213f*scale;m[5*i+1]=.715f*scale;m[5*i+2]=.072f*scale;
            m[5*i+4]=mode==2?channels[i]:4;
        }
        m[18]=1;
        android.graphics.Paint paint=new android.graphics.Paint();
        paint.setColorFilter(new android.graphics.ColorMatrixColorFilter(m));
        view.setLayerType(View.LAYER_TYPE_HARDWARE,paint);
        view.setLayerPaint(paint);
    }
    void show(String json){
        Set<Integer> visible=new HashSet<>();
        try{
            JSONArray arr=new JSONArray(json);
            float density=activity.getResources().getDisplayMetrics().density;
            int width=activity.web.getWidth()-activity.web.getPaddingLeft()-activity.web.getPaddingRight();
            int height=activity.web.getHeight()-activity.web.getPaddingTop()-activity.web.getPaddingBottom();
            for(int i=0;i<arr.length();i++){
                JSONArray row=arr.getJSONArray(i);
                int id=row.getInt(0);
                try{
                    AppWidgetProviderInfo info=manager.getAppWidgetInfo(id);
                    if(info==null)continue;
                    AppWidgetHostView v=views.get(id);
                    if(v==null){
                        v=host.createView(activity,id,info);views.put(id,v);
                        v.setPadding(0,0,0,0);root.addView(v);
                    }
                    int w=Math.max(1,(int)(width*row.getDouble(3))),h=Math.max(1,(int)(height*row.getDouble(4)));
                    int minW=info.minWidth,minH=info.minHeight;
                    if((info.resizeMode&AppWidgetProviderInfo.RESIZE_HORIZONTAL)!=0&&info.minResizeWidth>0)minW=info.minResizeWidth;
                    if((info.resizeMode&AppWidgetProviderInfo.RESIZE_VERTICAL)!=0&&info.minResizeHeight>0)minH=info.minResizeHeight;
                    float scale=Math.min(1f,Math.min(w/(float)Math.max(1,minW),h/(float)Math.max(1,minH)));
                    int vw=(int)(w/scale),vh=(int)(h/scale);
                    FrameLayout.LayoutParams lp=new FrameLayout.LayoutParams(vw,vh,Gravity.LEFT|Gravity.TOP);
                    lp.leftMargin=activity.web.getPaddingLeft()+(int)(width*row.getDouble(1));
                    lp.topMargin=activity.web.getPaddingTop()+(int)(height*row.getDouble(2));
                    v.setLayoutParams(lp);v.setPivotX(0);v.setPivotY(0);v.setScaleX(scale);v.setScaleY(scale);
                    int dw=Math.max(1,(int)(vw/density)),dh=Math.max(1,(int)(vh/density));
                    if(Build.VERSION.SDK_INT>=31)v.updateAppWidgetSize(new Bundle(),Collections.singletonList(new android.util.SizeF(dw,dh)));
                    else v.updateAppWidgetSize(null,dw,dh,dw,dh);
                    tint(v,row.optInt(5,0x42f994),row.optInt(6,1));
                    v.setVisibility(View.VISIBLE);visible.add(id);
                }catch(RuntimeException ignored){}
            }
        }catch(Exception ignored){}
        for(Map.Entry<Integer,AppWidgetHostView> e:views.entrySet())if(!visible.contains(e.getKey()))e.getValue().setVisibility(View.GONE);
        if(!"[]".equals(json))activity.js("hostVisibility("+new JSONArray(visible)+")");
    }
}
