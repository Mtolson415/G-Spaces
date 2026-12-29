import Clutter from 'gi://Clutter';
import St from 'gi://St';
import GLib from 'gi://GLib';
import * as DND from 'resource:///org/gnome/shell/ui/dnd.js';
import * as ModalDialog from 'resource:///org/gnome/shell/ui/modalDialog.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {moveOrder} from './layout.js';

const wm=()=>global.workspace_manager;
const center=Clutter.ActorAlign.CENTER;
const box=(vertical=false,style='spacing: 8px;')=>new St.BoxLayout({
    orientation:vertical?Clutter.Orientation.VERTICAL:Clutter.Orientation.HORIZONTAL,style});
const label=(text,style='')=>new St.Label({text,style,y_align:center});
function button(parent,text,run,style=''){
    const b=new St.Button({label:text,can_focus:true,y_align:center,
        style:'padding: 7px 10px; border-radius: 10px; background-color: rgba(130,145,168,0.18);'+style});
    b.connect('clicked',run);
    parent.add_child(b);
    return b;
}

export class Organizer {
    constructor(host){
        this.host=host;
        this.dialog=new ModalDialog.ModalDialog();
        const area=Main.layoutManager.primaryMonitor;
        const scale=St.ThemeContext.get_for_stage(global.stage).scale_factor;
        this.width=Math.min(850,Math.floor(area.width/scale)-120);
        const content=this.dialog.contentLayout;
        content.style='spacing: 10px; width: '+this.width+'px;';
        const header=box();
        content.add_child(header);
        const title=label('Workspaces','font-weight: bold; font-size: 20px;');
        title.x_expand=true;
        header.add_child(title);
        button(header,'+  Add',()=>this.add());
        this.undo=button(header,'Undo',()=>{
            if(host.previousOrder)host._undoOrder();
            else host._undo();
            this.refresh();
        });
        this.hint=label('Drag a desk or app.  × moves windows.  Shift + × asks them to close.','font-size: 12px;');
        content.add_child(this.hint);
        this.rows=box(true);
        this.scroll=new St.ScrollView({child:this.rows,hscrollbar_policy:St.PolicyType.AUTOMATIC,
            vscrollbar_policy:St.PolicyType.AUTOMATIC});
        this.scroll.style='max-height: '+Math.max(160,Math.floor(area.height/scale)-360)+'px;';
        content.add_child(this.scroll);
        this.details=box(true);
        content.add_child(this.details);
        this.dialog.addButton({label:'Done',key:Clutter.KEY_Escape,action:()=>this.close()});
        this.dialog.connect('destroy',()=>{
            if(this.id)GLib.source_remove(this.id);
            if(host.organizer===this)host.organizer=null;
            this.dead=true;
        });
        wm().connectObject('notify::n-workspaces',()=>this.refresh(),this.dialog);
        this.render();
    }
    open(){if(!this.dialog.open())this.destroy();}
    close(){this.dialog.close();}
    destroy(){this.dialog.destroy();}
    refresh(){
        if(this.id||this.dead)return;
        this.id=GLib.idle_add(0,()=>{
            this.id=0;
            if(!this.dead)this.render();
            return GLib.SOURCE_REMOVE;
        });
    }
    add(){
        if(!this.host._ready()||wm().n_workspaces>=36)return;
        this.host._checkpoint();
        this.host.previousOrder=null;
        const desk=wm().append_new_workspace(false,global.get_current_time());
        if(desk)Main.wm.keepWorkspaceAlive(desk,15000);
        this.refresh();
    }
    reorder(source,target){
        if(!target||source===target||source.index()<0||target.index()<0)return;
        this.host._order(moveOrder({count:wm().n_workspaces},source.index(),target.index()));
        this.refresh();
    }
    drag(actor,data){
        actor._delegate={...data,owner:this,
            getDragActor:()=>new Clutter.Clone({source:actor,width:actor.width,height:actor.height}),
            getDragActorSource:()=>actor};
        DND.makeDraggable(actor);
    }
    target(actor,desk,monitor){
        const allowed=s=>s?.owner===this&&(s.desk||(s.win&&monitor!==null));
        actor._delegate={
            handleDragOver:s=>allowed(s)?DND.DragMotionResult.MOVE_DROP:DND.DragMotionResult.CONTINUE,
            acceptDrop:s=>{
                if(!allowed(s)||this.dead)return false;
                if(s.desk)this.reorder(s.desk,desk);
                else this.host._moveWindow(s.win,desk,monitor);
                this.refresh();
                return true;
            },
        };
    }
    inspect(win){
        const h=this.host;
        if(!h._live().some(x=>x.win===win))return this.refresh();
        this.details.destroy_all_children();
        const line=box();
        this.details.add_child(line);
        const name=label(h._tracker.get_window_app(win)?.get_name()??'Window','font-weight: bold;');
        name.x_expand=true;
        line.add_child(name);
        button(line,'Open',()=>{this.close();Main.activateWindow(win);});
        button(line,'Close ×',()=>{this.close();if(win.can_close())win.delete(global.get_current_time());});
        const actions=box();
        this.details.add_child(actions);
        const action=(name,fn)=>button(actions,name,()=>{
            h._checkpoint();h.previousOrder=null;fn();this.refresh();
        });
        action(win.is_above()?'Unpin top':'Always on top',()=>win.is_above()?win.unmake_above():win.make_above());
        action(win.is_on_all_workspaces()?'Unstick':'All desks',()=>win.is_on_all_workspaces()?win.unstick():win.stick());
        action(win.minimized?'Show':'Minimize',()=>win.minimized?win.unminimize():win.minimize());
        action(win.is_maximized()?'Unmaximize':'Maximize',()=>win.is_maximized()?win.unmaximize():win.maximize());
        const pair=h.active&&h._plan(h.active.state).pairs.find(([,x])=>x.win===win);
        if(pair)action('Restore',()=>h._fix({moves:[pair]}));
        const app=h._tracker.get_window_app(win)?.get_id();
        if(app)button(actions,'Exclude app',()=>{
            h.settings.set_string('ignore',[...h.list('ignore'),app].join(', '));
            this.refresh();
        });
        this.swap=win;
        this.hint.text='Select another app with Shift to swap. Drag icons to move them.';
    }
    render(){
        this.rows.destroy_all_children();
        this.details.destroy_all_children();
        const h=this.host, live=h._live();
        const names=h.wmPrefs.get_strv('workspace-names');
        const monitors=h._screens().map((m,index)=>({...m,index})).sort((a,b)=>a.x-b.x||a.y-b.y);
        const width=Math.max(96,Math.floor((this.width-235)/monitors.length));
        this.undo.reactive=!!h.previousOrder||h.db.undo?.key===h._layout;
        this.undo.opacity=this.undo.reactive?255:110;
        for(let i=0;i<wm().n_workspaces;i++){
            const desk=wm().get_workspace_by_index(i);
            const selected=desk===wm().get_active_workspace();
            const row=box(false,'spacing: 6px; padding: 8px; border-radius: 14px; background-color: '+
                (selected?'rgba(53,132,228,0.22);':'rgba(128,136,156,0.09);'));
            this.rows.add_child(row);
            this.target(row,desk,null);
            const left=box(true,'spacing: 4px;');
            row.add_child(left);
            const title=h.review.size&&desk===h.holding?'Review':names[i]||'W'+(i+1);
            const go=button(left,'⠿  '+title.slice(0,12),()=>{
                if(this.pick){this.reorder(this.pick,desk);this.pick=null;this.hint.text='Workspace moved';return;}
                this.close();desk.activate(global.get_current_time());
            },'width: 102px; font-weight: bold;');
            this.drag(go,{desk});
            go._delegate.acceptDrop=s=>{
                if(s?.owner!==this||!s.desk)return false;
                this.reorder(s.desk,desk);return true;
            };
            go.connect('button-press-event',(_,event)=>{
                if(event.get_button()===3||event.get_click_count?.()===2){
                    this.rename(desk);return Clutter.EVENT_STOP;
                }
                return Clutter.EVENT_PROPAGATE;
            });
            const arrows=box();
            left.add_child(arrows);
            for(const delta of [-1,1]){
                const b=button(arrows,delta<0?'↑':'↓',()=>this.reorder(desk,wm().get_workspace_by_index(i+delta)),'padding: 6px;');
                b.reactive=i+delta>=0&&i+delta<wm().n_workspaces;b.opacity=b.reactive?255:80;
            }
            button(arrows,'✎',()=>this.rename(desk));
            const pick=button(arrows,'⇄',()=>{
                this.pick=this.pick===desk?null:desk;
                this.hint.text=this.pick?'Click a workspace name to move '+title+' there.':'Drag a desk or app.  × moves windows.  Shift + × asks them to close.';
            },'padding: 6px;');
            pick.accessible_name='Select this workspace to move';
            for(const screen of monitors){
                const cell=box(true,'spacing: 4px; border-radius: 9px; padding: 6px; background-color: rgba(105,125,150,0.14);');
                cell.width=width*St.ThemeContext.get_for_stage(global.stage).scale_factor;
                row.add_child(cell);
                this.target(cell,desk,screen.index);
                cell.reactive=true;
                const items=live.filter(x=>x.win.get_monitor()===screen.index&&(x.ws===i||x.sticky));
                const num=monitors.indexOf(screen)+1;
                cell.add_child(label('S'+num+'  ·  '+screen.width+' × '+screen.height,'font-size: 11px;'));
                const plane=new St.Widget({height:65*St.ThemeContext.get_for_stage(global.stage).scale_factor});
                cell.add_child(plane);
                items.forEach((x,j)=>{
                    const win=x.win,app=h._tracker.get_window_app(win);
                    const size=St.ThemeContext.get_for_stage(global.stage).scale_factor;
                    const icon=new St.Button({child:app.create_icon_texture(26),accessible_name:app.get_name(),
                        can_focus:true,style:'border-radius: 8px; padding: 3px; background-color: rgba(100,120,145,0.45);'});
                    const nx=(x.rect[0]-screen.x+x.rect[2]/2)/screen.width;
                    const ny=(x.rect[1]-screen.y+x.rect[3]/2)/screen.height;
                    const columns=Math.max(1,Math.floor((width-14)/35));
                    if(j>=columns*2)plane.height=(Math.floor(j/columns)+1)*35*size;
                    const px=items.length===1?Math.max(0,Math.min(width-48,nx*(width-14)-16)):(j%columns)*35;
                    const py=items.length===1?Math.max(0,Math.min(32,ny*65-16)):Math.floor(j/columns)*35;
                    icon.set_position(Math.round(px*size),Math.round(py*size));
                    plane.add_child(icon);
                    this.drag(icon,{win});
                    icon.connect('clicked',()=>{
                        if((global.get_pointer()[2]&Clutter.ModifierType.SHIFT_MASK)&&this.swap&&this.swap!==win){
                            const a=live.find(v=>v.win===this.swap);
                            if(a){
                                h._checkpoint();h.previousOrder=null;
                                for(const [target,source] of [[x,a],[a,x]]){
                                    if(!target.sticky)target.win.change_workspace_by_index(source.ws,false);
                                    h._place(target.win,{...source,sticky:target.sticky,above:target.above});
                                }
                                this.swap=null;this.refresh();
                            }
                        }else this.inspect(win);
                    });
                    icon.connect('button-press-event',(_,ev)=>{
                        if(ev.get_button()===2){this.close();if(win.can_close())win.delete(global.get_current_time());return Clutter.EVENT_STOP;}
                        if(ev.get_button()===3){this.inspect(win);return Clutter.EVENT_STOP;}
                        return Clutter.EVENT_PROPAGATE;
                    });
                });
            }
            const remove=button(row,'×',()=>{
                const shift=!!(global.get_pointer()[2]&Clutter.ModifierType.SHIFT_MASK);
                h._collapse(desk,shift);
                if(shift)this.close();else this.refresh();
            },'border-radius: 18px; padding: 0; width: 32px; height: 32px; font-size: 21px;');
            remove.accessible_name='Collapse '+title+' or Shift-click to request close';
            remove.reactive=wm().n_workspaces>1;
        }
    }
    rename(desk){
        this.details.destroy_all_children();
        const names=this.host.wmPrefs.get_strv('workspace-names');
        const entry=new St.Entry({text:names[desk.index()]??'',hint_text:'Name, then Enter'});
        this.details.add_child(entry);
        entry.clutter_text.connect('activate',()=>{
            if(desk.index()<0)return;
            while(names.length<=desk.index())names.push('');
            names[desk.index()]=entry.get_text().trim().slice(0,64);
            this.host._setWm('workspace-names',names);
            this.refresh();
        });
        entry.grab_key_focus();
    }
}
