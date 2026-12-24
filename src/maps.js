// plan: [length m, turn rad, slope, feature]
export const MAPS={
downtown:{name:'DOWNTOWN RUSH',desc:'Jalan curam, gang, tangga, 3 lompatan.',w:4.5,sky:0x9db4cc,fog:260,sun:0xffc48a,road:'#3c3f46',side:0xb7b3aa,walls:[0xc9b29b,0x9aa7b5,0xb86f55,0xd8d2c4],h:[9,14],amb:[300,.12],
 plan:[[50,0,.08],[40,.9,.1],[30,0,.13,'jump'],[45,-1.5,.09],[36,0,.3,'stairs'],[40,.6,.07],[50,0,.14,'jump'],[30,1.2,.1],[40,-1.2,.12,'alley'],[36,0,.28,'stairs'],[45,-.7,.09],[40,.7,.15,'jump'],[60,0,.07]]},
coastal:{name:'COASTAL DESCENT',desc:'Tepi laut, tikungan tajam, turunan cepat.',w:5,sky:0x8fd0ee,fog:380,sun:0xfff1d0,road:'#66625c',side:0xe6d3ad,walls:[0xf4efe3,0x8fc3cf,0xf0b48a,0xf7d774],h:[6,5],pitch:0xb8513a,amb:[500,.3],
 plan:[[40,0,.1],[35,-1.57,.12],[55,0,.17],[35,1.57,.1],[30,0,.14,'jump'],[50,1.4,.06],[60,0,.05],[35,-1.4,.15],[40,0,.2],[35,-1.57,.1,'alley'],[30,0,.14,'jump'],[35,1.57,.16],[60,0,.08]]},
industrial:{name:'INDUSTRIAL CHAOS',desc:'Gudang, pelat logam, chicane teknis.',w:4.8,sky:0x6d6a67,fog:200,sun:0xff9a55,road:'#55585b',side:0x77736b,walls:[0x6f7b80,0x8a5a44,0x4e5a52,0x9b9484],h:[8,6],amb:[140,.35],
 plan:[[40,0,.09],[30,0,.14,'jump'],[25,1.57,.06,'metal'],[40,0,.12,'metal'],[25,-1.57,.08],[30,0,.15,'jump'],[25,-1.57,.1,'alley'],[45,0,.22,'stairs'],[25,1.57,.06],[50,0,.1,'metal'],[30,1,.1],[30,-1,.12],[30,0,.15,'jump'],[50,0,.06]]},
oldtown:{name:'OLD TOWN',desc:'Sempit, batu tak rata, tiga deret tangga.',w:3.6,sky:0xe8b48c,fog:170,sun:0xffa766,road:'#7b6b5b',side:0x9c8b74,walls:[0xc79a6b,0xa9745a,0xd9bf8f,0x8f8578],h:[8,7],pitch:0x6e3b2d,rough:true,amb:[220,.08],
 plan:[[30,0,.15],[30,.8,.16,'alley'],[35,0,.3,'stairs'],[25,-1.6,.1],[30,0,.14,'alley'],[35,0,.32,'stairs'],[30,1.6,.12],[25,0,.15,'jump'],[35,-.9,.14,'alley'],[40,0,.3,'stairs'],[30,.9,.18],[25,-.8,.1],[50,0,.09]]}};
const look=(k,top,sky,sun,dir,fog)=>Object.assign(MAPS[k],{top,sky,sun,dir,fog});
look('downtown',0x3568b8,0xc5d8ea,0xffe2bd,[.45,.6,.66],340);
look('coastal',0x1668c9,0xbfe4f7,0xffedbe,[-.45,.55,.7],420);
look('industrial',0x56607a,0xdba87c,0xffb070,[.3,.65,.7],260);
look('oldtown',0x4b3f7e,0xf0a070,0xffab55,[-.2,.26,.95],240);
