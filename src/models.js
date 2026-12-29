const props=[
 {title:'贝母扇贝',mat:[.78,.35,.93,.93],cut:[1,.75,.62],wall:1.18,rate:.99,pitch:1.13,flow:.82,
  color:['#cd8c94','#f9c9cf','#fff7ef','#974858'],bg:['#fffdf9','#fff4ed','#f9e2da','#f8d7d3']},
 {title:'紫水晶洞',mat:[.60,.08,.97,.78],cut:[.65,.50,.91],wall:1.58,rate:.82,pitch:1.22,flow:.67,
  color:['#620e8b','#b784ef','#f4d9ff','#31094e'],bg:['#fffeff','#f6f3ff','#e8e0f4','#dad5ed']},
 {title:'琥珀蜂巢蜜',mat:[1.04,.22,.9,1.2],cut:[1,.74,.29],wall:.93,rate:1.17,pitch:.88,flow:.49,
  color:['#bd4e00','#ffac04','#fff4a6','#8f2b00'],bg:['#fffef9','#fff8e9','#ffecc9','#ffdfae']},
 {title:'翡翠白菜',mat:[.66,.23,.96,.94],cut:[.68,.93,.71],wall:1.38,rate:.92,pitch:1.1,flow:.77,
  color:['#217653','#74cc9f','#edfff2','#16462b'],bg:['#fffff9','#f0f9ef','#deeee1','#cfdfd4']},
 {title:'莓酱鲷鱼烧',mat:[.89,.03,.17,.65],cut:[1,.76,.42],wall:1.25,rate:1.25,pitch:.73,flow:.59,
  color:['#a3130d','#e52c14','#ffbaa1','#5d0a04'],bg:['#fffdfa','#fff5e7','#ffe7d6','#f5d5bd']},
 {title:'奶香莲蓬',mat:[1.08,.11,.33,1.15],cut:[.89,.93,.51],wall:.96,rate:1.09,pitch:.91,flow:1.05,
  color:['#bdae70','#f2e39b','#fffef0','#7b7140'],bg:['#fffff9','#fbfbe7','#eaefd0','#e0e5bd']}
];
const names=props.map(p=>p.title),colors=props.map(p=>p.color),bg=props.map(p=>p.bg);
// Atlas coordinates correspond to the two isolated product sheets at their native resolution.
const sources=[
 [0,0,0,626,622],[0,628,0,626,622],[0,0,628,626,626],
 [0,628,625,626,629],[1,0,0,625,622],[1,628,0,626,622]
];
// Cup centers in the original lotus texture, shared by the relief and its fractures.
const lotus=[[921,91],[829,124],[1032,118],[756,173],[954,162],[1125,189],[862,213],
 [752,254],[935,249],[1044,227],[1134,286],[1020,319],[868,311],[773,348],[855,404],[955,386],[1066,391]]
 .map(([x,y])=>({x:.044+(x-628)*.912/626,y:.044+y*.912/622,seed:true}));
// The interior layers are real material textures. Only the shell controls the silhouette.
const interiors=[
 [1,727,730,418,'none'],[1,115,740,395,'hue-rotate(233deg) saturate(.72) brightness(.95)'],
 [1,98,724,425,'none'],[1,733,730,413,'none'],
 [2,6,633,614,'none'],[2,633,633,614,'none']
];
