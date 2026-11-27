(function(root){
'use strict';
const departments=['Customer Success','AI Review','Data Operations','Engineering Support'];
const priorities=['Critical','High','Normal','Low'];
const labels=['Quality escalation','Customer onboarding','Output validation','Incident triage','Data review','Workflow audit'];
const weights={Critical:4,High:3,Normal:2,Low:1};
function simulate({demand=100,capacity=100,automation=20,policy='risk'}={}){
 if(![demand,capacity,automation].every(Number.isFinite)||demand<0||demand>200||capacity<0||capacity>200||automation<0||automation>60||!['risk','fifo','shortest'].includes(policy))throw new Error('Invalid scenario');
 const teams=departments.map((name,i)=>({name,available:Math.round([30,28,26,20][i]*capacity/100),used:0,assigned:0}));
 const tasks=Array.from({length:Math.round(32*demand/100)},(_,i)=>{const team=i%4,priority=priorities[(i*7+Math.floor(i/4))%4],effort=2+(i*3%5),eligible=i%5!==0&&priority!=='Critical',deadline=[8,16,24,36][priorities.indexOf(priority)];return {id:'OP-'+String(i+1).padStart(3,'0'),name:labels[(i+Math.floor(i/4))%6],team,priority,effort,eligible,deadline,arrival:i%4,required:Math.round(effort*(eligible?1-automation/100:1)*100)/100};});
 const queue=[...tasks].sort((a,b)=>policy==='fifo'?a.id.localeCompare(b.id):policy==='shortest'?a.required-b.required||a.id.localeCompare(b.id):weights[b.priority]-weights[a.priority]||a.deadline-b.deadline||a.id.localeCompare(b.id));
 const results=queue.map(t=>{const team=teams[t.team];if(team.used+t.required>team.available+1e-8)return {...t,status:'Backlog',finish:null};const start=Math.max(team.used,t.arrival);if(start+t.required>team.available+1e-8)return {...t,status:'Backlog',finish:null};team.used=Math.round((start+t.required)*100)/100;team.assigned++;const finish=team.used;return {...t,finish,status:finish<=t.deadline?'On time':'Late'};});
 const completed=results.filter(t=>t.status!=='Backlog'),onTime=completed.filter(t=>t.status==='On time'),critical=results.filter(t=>t.priority==='Critical'&&t.status!=='On time');
 const hoursSaved=completed.reduce((a,t)=>a+t.effort-t.required,0),total=results.length;
 const risks=teams.map((t,i)=>({team:t.name,backlog:results.filter(x=>x.team===i&&x.status==='Backlog').length,late:results.filter(x=>x.team===i&&x.status==='Late').length,utilization:t.available?t.used/t.available*100:0}));
 const signals=[];if(critical.length)signals.push({level:'High',title:'Protect critical SLA',body:critical.length+' critical tasks miss their deadline or remain unassigned. Review staffing and prioritize urgent work.'});
 const bottleneck=[...risks].sort((a,b)=>b.backlog-a.backlog||b.late-a.late)[0];if(bottleneck.backlog||bottleneck.late)signals.push({level:'Medium',title:'Capacity bottleneck: '+bottleneck.team,body:bottleneck.backlog+' backlog and '+bottleneck.late+' late tasks. Assess staffing, routing or demand commitments.'});
 if(automation>0)signals.push({level:'Info',title:'Automation opportunity',body:hoursSaved.toFixed(1)+' modeled execution hours avoided. Critical and ineligible tasks remain manual; verify quality before rollout.'});
 if(!signals.length)signals.push({level:'Info',title:'Stable scenario',body:'No modeled critical or capacity exception. Continue monitoring.'});
 return {tasks:results,teams,risks,signals,total,completed:completed.length,onTime:onTime.length,late:completed.length-onTime.length,backlog:total-completed.length,critical:critical.length,sla:total?onTime.length/total*100:0,hoursSaved};
}
const api={simulate,departments};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.OpsModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
