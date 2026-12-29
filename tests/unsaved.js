// Disposable GTK app deliberately refuses a close while a draft is modified.
import Gtk from 'gi://Gtk?version=4.0';
import Adw from 'gi://Adw';
const app=new Adw.Application({application_id:'org.example.UnsavedDraft'});
app.connect('activate',()=>{
    const view=new Gtk.TextView();
    view.buffer.set_text('Unwritten test draft',-1);
    view.buffer.set_modified(true);
    const window=new Gtk.ApplicationWindow({application:app,title:'Disposable draft',
        default_width:440,default_height:300,child:view});
    window.connect('close-request',()=>{
        if(!view.buffer.get_modified())return false;
        const prompt=new Adw.AlertDialog({heading:'Save changes?',body:'This test document is unsaved.'});
        prompt.add_response('cancel','Cancel');
        prompt.present(window);
        console.log('DRAFT PROMPT',view.buffer.get_text(view.buffer.get_start_iter(),view.buffer.get_end_iter(),false)==='Unwritten test draft');
        return true;
    });
    window.present();
});
app.run([]);
