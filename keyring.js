import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import {conversation} from './layout.js';

// A revision refers to an immutable key. Never put private URLs on argv.
export async function secret(key, input=null) {
    if(!GLib.uuid_string_is_valid(key)|| (input!==null&&!conversation(input)))
        throw Error('Invalid conversation reference');
    const save=input!==null;
    const args=save?['store','--label=G-Spaces private conversation']:['lookup'];
    const flags=Gio.SubprocessFlags;
    const job=Gio.Subprocess.new(['/usr/bin/secret-tool',...args,'application','g-spaces','reference',key],
        flags.STDOUT_PIPE|flags.STDERR_SILENCE|(save?flags.STDIN_PIPE:0));
    let timeout=GLib.timeout_add_seconds(0,25,()=>{timeout=0;job.force_exit();return GLib.SOURCE_REMOVE;});
    try{
        const out=await new Promise((resolve,reject)=>job.communicate_utf8_async(input,null,(p,res)=>{
            try{const [,stdout]=p.communicate_utf8_finish(res);resolve(stdout);}catch(e){reject(e);}
        }));
        if(!job.get_successful()||(!save&&!conversation(out)))
            throw Error('Keyring unavailable. Check secret-tool and unlock your keyring.');
        return save?key:conversation(out);
    }finally{
        if(timeout)GLib.source_remove(timeout);
    }
}
