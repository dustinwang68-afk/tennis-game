'use strict';
const store={get(k,d){try{return JSON.parse(localStorage.getItem('clay10-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('clay10-'+k,JSON.stringify(v))}catch{}}};
/* ===== 球员、场地、赛事、球路、计分。改数值主要看这个文件 ===== */
const PLAYERS=[
 {name:'阿饼',ct:'中国',tag:'全面型防守反击',img:'p0.jpg',pow:72,ctl:84,spd:90,spin:76,srv:72,bh:.9,net:.15,drop:.08,one:false,look:{hair:'#2b272c',ht:3,shirt:'#23232a',shorts:'#f4efe6',smile:1}},
 {name:'菲丝',ct:'美国',tag:'重炮发球手',img:'p1.jpg',pow:92,ctl:68,spd:76,spin:66,srv:95,bh:.6,net:.25,drop:.04,one:false,look:{hair:'#231d1b',ht:1,shirt:'#22304f',shorts:'#e9b13b',beard:.45,ring:1,smile:1}},
 {name:'贺卡',ct:'挪威',tag:'发球上网型',img:'p2.jpg',pow:78,ctl:80,spd:78,spin:64,srv:87,bh:.7,net:.6,drop:.1,one:true,look:{hair:'#dcae6c',ht:2,shirt:'#2b2e38',shorts:'#58a7c9',smile:0}},
 {name:'霍达儿',ct:'意大利',tag:'红土强力上旋',img:'p3.jpg',pow:81,ctl:75,spd:84,spin:95,srv:70,bh:.72,net:.05,drop:.12,one:false,look:{hair:'#3d2a20',ht:2,shirt:'#7a6a5b',shorts:'#f4efe6',beard:.75,smile:1}},
 {name:'罗宾·韦',tag:'稳健底线',img:'f4.jpg',pow:72,ctl:72,spd:78,spin:72,srv:72,bh:.7,net:.15,drop:.06,one:false,look:{hair:'#6b4530',ht:4,shirt:'#c8452f',shorts:'#22304f'}},
 {name:'奥斯卡·哈恩',tag:'平击快攻',mdl:2,img:'f5.jpg',pow:86,ctl:70,spd:76,spin:60,srv:84,bh:.72,net:.3,drop:.05,one:false,look:{hair:'#4a3326',ht:2,shirt:'#e9e4d6',shorts:'#2f6f5e'}},
 {name:'周泽宇',tag:'切削变化',mdl:0,img:'f6.jpg',pow:70,ctl:80,spd:82,spin:70,srv:70,bh:.8,net:.35,drop:.14,one:true,look:{hair:'#1f1c1f',ht:3,shirt:'#2f7f8f',shorts:'#f4efe6'}},
 {name:'诺娃',ct:'英国',tag:'全面型控制',sex:'f',mdl:10,img:'w0.jpg',pow:76,ctl:86,spd:84,spin:78,srv:76,bh:.92,net:.25,drop:.12,one:false,look:{hair:'#463129',ht:7,shirt:'#26262b',shorts:'#f2efe8',hoop:1}},
 {name:'虎妞',ct:'法国',tag:'发球上网型',sex:'f',mdl:11,img:'w1.jpg',pow:80,ctl:80,spd:78,spin:64,srv:87,bh:.74,net:.6,drop:.12,one:true,look:{hair:'#7d553c',ht:7,shirt:'#d9d0c2',shorts:'#2f6f5e',hoop:1}},
 {name:'冰美人',ct:'墨西哥',tag:'红土强力上旋',sex:'f',mdl:12,img:'w2.jpg',pow:79,ctl:78,spd:90,spin:94,srv:69,bh:.76,net:.1,drop:.14,one:false,look:{hair:'#3a2822',ht:5,shirt:'#f7f5ef',shorts:'#c8452f',hoop:1}},
 {name:'丝袜',ct:'澳大利亚',tag:'重炮进攻',sex:'f',mdl:13,img:'w3.jpg',pow:93,ctl:69,spd:79,spin:68,srv:93,bh:.74,net:.25,drop:.05,one:false,look:{hair:'#e6c083',ht:5,shirt:'#2a3350',shorts:'#58a7c9',hoop:1}},
 {name:'阿米娜·迪亚洛',tag:'平击快攻',sex:'f',mdl:14,img:'f11.jpg',pow:88,ctl:71,spd:81,spin:62,srv:85,bh:.74,net:.3,drop:.05,one:false,look:{hair:'#1d1715',ht:5,shirt:'#f0b429',shorts:'#2b2f3a'}},
 {name:'沈若溪',tag:'切削变化',sex:'f',mdl:15,img:'f12.jpg',pow:70,ctl:83,spd:87,spin:70,srv:68,bh:.85,net:.35,drop:.16,one:true,look:{hair:'#2a2528',ht:6,shirt:'#d9483b',shorts:'#f4efe6'}},
 {name:'汉娜·科瓦奇',tag:'稳健底线',sex:'f',mdl:13,img:'f13.jpg',pow:73,ctl:74,spd:78,spin:71,srv:72,bh:.72,net:.15,drop:.06,one:false,look:{hair:'#6e4630',ht:5,shirt:'#3b7d69',shorts:'#e9e4d6'}},
 /* 新加入的 28 位 */
 {name:'女王',ct:'中国',tag:'全场压制',sex:'f',mdl:20,img:'c1.jpg',pow:84,ctl:82,spd:82,spin:76,srv:82,bh:0.86,net:0.3,drop:0.08,one:false,look:{hair:'#33292a',ht:7,br:11,hoop:1,shirt:'#ece6dd',shorts:'#8c2f45'}},
 {name:'玻璃',ct:'印度',tag:'精准控制',mdl:21,img:'c2.jpg',pow:74,ctl:90,spd:82,spin:76,srv:74,bh:0.88,net:0.25,drop:0.12,one:false,look:{hair:'#2a2220',ht:1,br:2,shirt:'#43474f',shorts:'#f4efe6'}},
 {name:'紫薇',ct:'德国',tag:'平击快攻',mdl:22,img:'c3.jpg',pow:88,ctl:76,spd:78,spin:64,srv:86,bh:0.74,net:0.3,drop:0.05,one:false,look:{hair:'#d9b070',ht:2,br:3,shirt:'#2a3145',shorts:'#7d5fa8'}},
 {name:'保总',ct:'意大利',tag:'节奏大师',sex:'f',mdl:23,img:'c4.jpg',pow:76,ctl:86,spd:80,spin:80,srv:74,bh:0.88,net:0.25,drop:0.2,one:true,look:{hair:'#4a3128',ht:7,br:10,hoop:1,shirt:'#3a2d2b',shorts:'#d8b06a'}},
 {name:'野兔',ct:'澳大利亚',tag:'疾速跑动',mdl:24,img:'c5.jpg',pow:74,ctl:76,spd:96,spin:76,srv:74,bh:0.8,net:0.25,drop:0.08,one:false,look:{hair:'#6e4a34',ht:3,br:1,shirt:'#26334d',shorts:'#e9b13b'}},
 {name:'海后',ct:'日本',tag:'切削变化',sex:'f',mdl:25,img:'c6.jpg',pow:70,ctl:88,spd:90,spin:68,srv:68,bh:0.88,net:0.38,drop:0.18,one:true,look:{hair:'#2b2425',ht:7,br:12,shirt:'#e4e0e6',shorts:'#4a7fa8',bt:8}},
 {name:'梅总',ct:'俄罗斯',tag:'底线重炮',mdl:26,img:'c7.jpg',pow:90,ctl:78,spd:76,spin:70,srv:84,bh:0.86,net:0.08,drop:0.04,one:false,look:{hair:'#5f4231',ht:8,br:3,shirt:'#25262c',shorts:'#a8323a'}},
 {name:'小米辣',ct:'俄罗斯',tag:'暴力抢攻',sex:'f',mdl:27,img:'c8.jpg',pow:95,ctl:68,spd:80,spin:70,srv:86,bh:0.8,net:0.2,drop:0.05,one:false,look:{hair:'#dcb87e',ht:7,br:10,hoop:1,shirt:'#c93a2b',shorts:'#f4efe6'}},
 {name:'表弟',ct:'法国',tag:'创意花式',mdl:28,img:'c9.jpg',pow:76,ctl:82,spd:82,spin:78,srv:76,bh:0.78,net:0.4,drop:0.24,one:true,look:{hair:'#5b3d2b',ht:8,br:1,shirt:'#f2efe9',shorts:'#2f4a8a'}},
 {name:'鸭鸭',ct:'英国',tag:'草地截击',mdl:29,img:'c10.jpg',pow:76,ctl:82,spd:80,spin:62,srv:85,bh:0.74,net:0.62,drop:0.1,one:true,look:{hair:'#94694a',ht:1,br:2,shirt:'#27304a',shorts:'#f0c94a'}},
 {name:'大本',ct:'墨西哥',tag:'顽强防守',mdl:30,img:'c11.jpg',pow:72,ctl:84,spd:93,spin:84,srv:68,bh:0.86,net:0.08,drop:0.1,one:false,look:{hair:'#2a2321',ht:1,br:3,ring:1,shirt:'#4d6a72',shorts:'#e9e0cf'}},
 {name:'Jack',ct:'澳大利亚',tag:'发球上网型',mdl:31,img:'c12.jpg',pow:82,ctl:78,spd:78,spin:64,srv:90,bh:0.7,net:0.6,drop:0.06,one:false,look:{hair:'#4a3427',ht:4,br:0,shirt:'#f1eee6',shorts:'#2f7a55'}},
 {name:'Ananya',ct:'印度',tag:'稳健底线',sex:'f',mdl:32,img:'c13.jpg',pow:74,ctl:86,spd:86,spin:80,srv:72,bh:0.9,net:0.12,drop:0.08,one:false,look:{hair:'#29211f',ht:7,br:11,drop:1,shirt:'#d98a6a',shorts:'#2f4a5e'}},
 {name:'大富',ct:'美国',tag:'重炮进攻',sex:'f',mdl:33,img:'c14.jpg',pow:94,ctl:72,spd:82,spin:70,srv:92,bh:0.74,net:0.22,drop:0.05,one:false,look:{hair:'#2a2120',ht:1,br:12,hoop:1,shirt:'#2b3252',shorts:'#f0b429'}},
 {name:'火娃',ct:'德国',tag:'精准控制',sex:'f',mdl:34,img:'c15.jpg',pow:76,ctl:92,spd:80,spin:72,srv:74,bh:0.92,net:0.3,drop:0.14,one:false,look:{hair:'#d2a86c',ht:5,br:10,glass:1,shirt:'#5e7360',shorts:'#d9543b'}},
 {name:'Sofia',ct:'意大利',tag:'红土上旋',sex:'f',mdl:35,img:'c16.jpg',pow:80,ctl:78,spd:86,spin:94,srv:70,bh:0.78,net:0.1,drop:0.14,one:false,look:{hair:'#3a2a26',ht:7,br:10,hoop:1,shirt:'#b9674a',shorts:'#f1e5d3'}},
 {name:'果王',ct:'埃及',tag:'强力上旋',sex:'f',mdl:36,img:'c17.jpg',pow:84,ctl:76,spd:84,spin:95,srv:74,bh:0.76,net:0.12,drop:0.1,one:false,look:{hair:'#33261f',ht:1,br:11,hoop:1,shirt:'#e8dccb',shorts:'#3f8f78'}},
 {name:'大福',ct:'埃及',tag:'全能战士',mdl:37,img:'c18.jpg',pow:84,ctl:82,spd:84,spin:80,srv:82,bh:0.82,net:0.28,drop:0.1,one:false,look:{hair:'#2a211e',ht:1,br:2,shirt:'#2c2524',shorts:'#d8b06a'}},
 {name:'Lucas',ct:'法国',tag:'全面型',mdl:38,img:'c19.jpg',pow:80,ctl:82,spd:82,spin:78,srv:78,bh:0.82,net:0.3,drop:0.14,one:true,look:{hair:'#6b4a34',ht:3,br:3,shirt:'#6d6a55',shorts:'#f2ede2'}},
 {name:'Arjun',ct:'印度',tag:'反击专家',mdl:39,img:'c20.jpg',pow:74,ctl:86,spd:90,spin:74,srv:72,bh:0.9,net:0.12,drop:0.08,one:false,look:{hair:'#1f1a19',ht:4,br:0,shirt:'#eeeae2',shorts:'#36506e'}},
 {name:'负离子',ct:'美国',tag:'大力发球',mdl:40,img:'c21.jpg',pow:88,ctl:72,spd:74,spin:64,srv:97,bh:0.66,net:0.35,drop:0.04,one:false,look:{hair:'#7b563c',ht:4,br:1,shirt:'#26272d',shorts:'#4fb0c6'}},
 {name:'保罗',ct:'澳大利亚',tag:'网前高手',mdl:41,img:'c22.jpg',pow:78,ctl:84,spd:80,spin:64,srv:86,bh:0.72,net:0.68,drop:0.12,one:true,look:{hair:'#cda670',ht:1,br:2,shirt:'#4a4f57',shorts:'#d8614a'}},
 {name:'德鸡',ct:'德国',tag:'铁血底线',mdl:42,img:'c23.jpg',pow:91,ctl:80,spd:74,spin:76,srv:84,bh:0.84,net:0.06,drop:0.03,one:false,look:{hair:'#3d2b22',ht:4,br:3,shirt:'#20242b',shorts:'#8a8f96'}},
 {name:'狐狸',ct:'意大利',tag:'狡猾多变',mdl:43,img:'c24.jpg',pow:74,ctl:86,spd:84,spin:80,srv:72,bh:0.8,net:0.35,drop:0.26,one:true,look:{hair:'#3b2a22',ht:1,br:0,shirt:'#efece4',shorts:'#c8622f'}},
 {name:'Priya',ct:'印度',tag:'快速防反',sex:'f',mdl:44,img:'c25.jpg',pow:72,ctl:84,spd:95,spin:76,srv:70,bh:0.88,net:0.15,drop:0.1,one:false,look:{hair:'#241d1c',ht:7,br:11,drop:1,shirt:'#c77a2e',shorts:'#3b2d4a'}},
 {name:'药娃',ct:'美国',tag:'发球重炮',sex:'f',mdl:45,img:'c26.jpg',pow:88,ctl:74,spd:78,spin:68,srv:95,bh:0.74,net:0.3,drop:0.06,one:false,look:{hair:'#ecd19a',ht:7,br:12,shirt:'#9aa1aa',shorts:'#5fa86a'}},
 {name:'艾玛',ct:'英国',tag:'冷静反击',sex:'f',mdl:46,img:'c27.jpg',pow:78,ctl:88,spd:86,spin:74,srv:76,bh:0.92,net:0.25,drop:0.1,one:false,look:{hair:'#4b332a',ht:7,br:10,drop:1,shirt:'#23252e',shorts:'#8fb4d0'}},
 {name:'Sophie',ct:'澳大利亚',tag:'教练型控制',sex:'f',mdl:47,img:'c28.jpg',pow:77,ctl:90,spd:80,spin:78,srv:80,bh:0.86,net:0.4,drop:0.14,one:true,look:{hair:'#b48a5c',ht:5,br:10,glass:1,shirt:'#39455c',shorts:'#e6dfd2'}},
 {name:'伊娃·林登',tag:'上网型',sex:'f',mdl:48,img:'f14.jpg',pow:76,ctl:75,spd:79,spin:70,srv:77,bh:.7,net:.55,drop:.1,one:true,look:{hair:'#8a4a2c',ht:6,br:11,shirt:'#e9e4d6',shorts:'#2f5f8a'}},
 /* 第三批女子 */
 {name:'Ryba',ct:'哈萨克斯坦',tag:'大力发球',sex:'f',mdl:49,img:'c30.jpg',pow:92,ctl:79,spd:75,spin:70,srv:97,bh:0.84,net:0.25,drop:0.06,one:false,look:{hair:'#dcb488',ht:5,br:12,band:'#f4f4f2',ring:1,shirt:'#f3f3f0',shorts:'#f3f3f0'}},
 {name:'Mira',ct:'俄罗斯',tag:'全能变化',sex:'f',mdl:50,img:'c31.jpg',pow:79,ctl:87,spd:88,spin:78,srv:79,bh:0.9,net:0.35,drop:0.2,one:false,look:{hair:'#c9ab84',ht:1,br:10,shirt:'#1f2a4d',shorts:'#1f2a4d'}},
 {name:'Saba',ct:'白俄罗斯',tag:'重炮底线',sex:'f',mdl:51,img:'c32.jpg',pow:97,ctl:77,spd:79,spin:79,srv:88,bh:0.88,net:0.3,drop:0.12,one:false,look:{hair:'#b08a63',ht:5,br:10,drop:1,shirt:'#1b2036',shorts:'#1b2036'}},
 {name:'Gauf',ct:'美国',tag:'飞毛腿',sex:'f',mdl:52,img:'c33.jpg',pow:82,ctl:78,spd:97,spin:80,srv:85,bh:0.93,net:0.4,drop:0.08,one:false,look:{hair:'#1d1817',ht:5,br:11,band:'#5c3f7c',ring:1,shirt:'#5a3d74',shorts:'#5a3d74'}},
 {name:'Jessy',ct:'美国',tag:'平击节奏',sex:'f',mdl:53,img:'c34.jpg',pow:83,ctl:91,spd:80,spin:68,srv:80,bh:0.9,net:0.4,drop:0.12,one:false,look:{hair:'#80593e',ht:5,br:12,band:'#f4f4f2',ring:1,shirt:'#1c2238',shorts:'#f3f3f0'}},
 {name:'Svitona',ct:'乌克兰',tag:'防守反击',sex:'f',mdl:54,img:'c35.jpg',pow:78,ctl:87,spd:91,spin:75,srv:78,bh:0.86,net:0.2,drop:0.1,one:false,look:{hair:'#dcab70',ht:5,br:10,band:'#f4f4f2',drop:1,shirt:'#f3f3f0',shorts:'#3a4f7a'}},
 {name:'Noswa',ct:'捷克',tag:'平击强攻',sex:'f',mdl:55,img:'c36.jpg',pow:89,ctl:81,spd:78,spin:72,srv:83,bh:0.84,net:0.3,drop:0.1,one:false,look:{hair:'#cfa172',ht:5,br:10,band:'#f4f4f2',ring:1,shirt:'#22397a',shorts:'#f3f3f0'}},
 {name:'Muhova',ct:'捷克',tag:'全场型',sex:'f',mdl:56,img:'c37.jpg',pow:80,ctl:86,spd:85,spin:82,srv:80,bh:0.8,net:0.68,drop:0.24,one:false,look:{hair:'#785540',ht:5,br:11,drop:1,shirt:'#1a1f38',shorts:'#5b7fb0'}},
 {name:'Igaa',ct:'波兰',tag:'上旋压制',sex:'f',mdl:57,img:'c38.jpg',pow:85,ctl:85,spd:93,spin:96,srv:75,bh:0.9,net:0.2,drop:0.08,one:false,look:{hair:'#aa8058',ht:5,br:12,band:'#f4f4f2',shirt:'#f3f3f0',shorts:'#c23b46'}},
 {name:'Marty',ct:'乌克兰',tag:'平击抢攻',sex:'f',mdl:58,img:'c39.jpg',pow:89,ctl:75,spd:86,spin:73,srv:79,bh:0.84,net:0.3,drop:0.14,one:false,look:{hair:'#c0925f',ht:5,br:10,drop:1,shirt:'#2450c8',shorts:'#2450c8'}}];
PLAYERS.forEach((p,i)=>{p.id=i;p.sex=p.sex||'m';p.mdl=p.mdl??i});
/* 可选球员与只当对手的球员 */
const STAR={m:[0,1,2,3,15,16,18,20,22,23,24,25,31,32,33,34,35,36,37],f:[7,8,9,10,14,17,19,21,26,27,28,29,30,38,39,40,41,43,44,45,46,47,48,49,50,51,52]},POOL={m:[4,5,6],f:[11,12,13,42]};
const SURF={hard:{n:'硬地',e:1,h:1,run:1,grip:13,txt:'弹跳规则，速度中等'},clay:{n:'红土',e:1.1,h:.84,run:.98,grip:8,txt:'球慢、弹得高，能滑步'},grass:{n:'草地',e:.8,h:1.1,run:.97,grip:10,txt:'球快、弹得低，切削更凶'}};
const VEN={
 mel:{city:'墨尔本',s:'hard',inn:'#2a68a6',out:'#4a8fbe',wall:'#1b4f8a',sky:'#8fd3f0',back:'city',far:'#8fb7c9'},
 par:{city:'巴黎',s:'clay',inn:'#b9562f',out:'#ad4d29',wall:'#174a3f',sky:'#a9d3dc',back:'tree',far:'#8fbdb6'},
 lon:{city:'伦敦',s:'grass',inn:'#5c8f47',out:'#4a7a3c',wall:'#1d4a34',sky:'#c6d8da',back:'tree',far:'#9bb8a8'},
 nyc:{city:'纽约',s:'hard',inn:'#29539a',out:'#346b50',wall:'#14264d',sky:'#141c3a',back:'city',far:'#26315c',night:true},
 sha:{city:'上海',s:'hard',inn:'#57468f',out:'#3b7d69',wall:'#3a2d6b',sky:'#f2b98c',back:'city',far:'#c98b86'},
 rom:{city:'罗马',s:'clay',inn:'#bb5a30',out:'#aa4e29',wall:'#7a2f22',sky:'#f0cf9a',back:'tree',far:'#c0a578'},
 mon:{city:'蒙特卡洛',s:'clay',inn:'#c1623c',out:'#b35634',wall:'#1f5f86',sky:'#9adcf0',back:'sea',far:'#7fa9a0'},
 idw:{city:'印第安维尔斯',s:'hard',inn:'#4a4a94',out:'#3f8a5c',wall:'#2f5d4a',sky:'#a8d4ea',back:'tree'},
 mia:{city:'迈阿密',s:'hard',inn:'#2f5fa8',out:'#3d8f6a',wall:'#1f5a7a',sky:'#9fdcf0',back:'tree'},
 mad:{city:'马德里',s:'clay',inn:'#bd5c32',out:'#aa4f2a',wall:'#5a2230',sky:'#d9cfe0',back:'city'},
 cin:{city:'辛辛那提',s:'hard',inn:'#2d61a8',out:'#4b86bd',wall:'#1c3f73',sky:'#b5d8ea',back:'tree'},
 rot:{city:'鹿特丹',s:'hard',inn:'#2a5f9e',out:'#23466f',wall:'#17233f',sky:'#0c1018',back:'city',night:true,indoor:true},
 dub:{city:'迪拜',s:'hard',inn:'#2e6fb0',out:'#3f8f74',wall:'#7a5a34',sky:'#1a2038',back:'city',night:true},
 bar:{city:'巴塞罗那',s:'clay',inn:'#c25f36',out:'#b2532d',wall:'#2a4d7a',sky:'#a9daf0',back:'tree'},
 hal:{city:'哈雷',s:'grass',inn:'#5c9148',out:'#4b7d3c',wall:'#1f4a36',sky:'#cfe0e4',back:'tree'},
 pek:{city:'北京',s:'hard',inn:'#3a5fa0',out:'#3f7f63',wall:'#7a2a24',sky:'#d8dfe4',back:'city'},
 tyo:{city:'东京',s:'hard',inn:'#2f5f9a',out:'#3f7f72',wall:'#27355c',sky:'#cfe0ea',back:'city'},
 bas:{city:'巴塞尔',s:'hard',inn:'#8a3f56',out:'#5a2a40',wall:'#2a1620',sky:'#0e0c12',back:'city',night:true,indoor:true},
 hkg:{city:'香港',s:'hard',inn:'#2c6aa0',out:'#3c8a68',wall:'#274a5c',sky:'#bcd9e4',back:'city'},
 akl:{city:'奥克兰',s:'hard',inn:'#2f73b0',out:'#4a9a80',wall:'#1f4f63',sky:'#a5d8ee',back:'tree'},
 mar:{city:'马拉喀什',s:'clay',inn:'#c7673c',out:'#b85a33',wall:'#8a4a2a',sky:'#f0dcae',back:'tree'},
 gen:{city:'日内瓦',s:'clay',inn:'#bb5a32',out:'#a94f2b',wall:'#3a4f5c',sky:'#bfe0ea',back:'tree'},
 stu:{city:'斯图加特',s:'grass',inn:'#619549',out:'#4f823e',wall:'#274f3a',sky:'#c4dfea',back:'tree'},
 cdu:{city:'成都',s:'hard',inn:'#355f9c',out:'#4b8a6c',wall:'#5a3a2a',sky:'#d5dcdc',back:'city'},
 sto:{city:'斯德哥尔摩',s:'hard',inn:'#2a659c',out:'#1f4668',wall:'#14263a',sky:'#0b1016',back:'city',night:true,indoor:true},
 doh:{city:'多哈',s:'hard',inn:'#6a3560',out:'#8a5a80',wall:'#4a1f3f',sky:'#1c1a30',back:'city',night:true},
 wuh:{city:'武汉',s:'hard',inn:'#2f62a6',out:'#3f86b8',wall:'#7a3a2a',sky:'#dfe3e2',back:'city'},
 bri:{city:'布里斯班',s:'hard',inn:'#2a6fb4',out:'#4a9cc8',wall:'#17508a',sky:'#8fd4f2',back:'tree'},
 chs:{city:'查尔斯顿',s:'clay',inn:'#4a7a5a',out:'#3f6b4e',wall:'#244a3a',sky:'#b5dcea',back:'tree'},
 sti:{city:'斯图加特',s:'clay',inn:'#bd5b33',out:'#a84f2b',wall:'#1c1c24',sky:'#0d0d12',back:'tree',night:true,indoor:true},
 ber:{city:'柏林',s:'grass',inn:'#5a9046',out:'#4a7c3b',wall:'#23423a',sky:'#cadbe2',back:'tree'},
 nin:{city:'宁波',s:'hard',inn:'#33629f',out:'#44876f',wall:'#2a4a5e',sky:'#c9dde4',back:'city'},
 hob:{city:'霍巴特',s:'hard',inn:'#2d6cac',out:'#4c98b4',wall:'#1d4a68',sky:'#a9d6ea',back:'tree'},
 bog:{city:'波哥大',s:'clay',inn:'#b9562f',out:'#a84c29',wall:'#2f5a3a',sky:'#b9d9e6',back:'tree'},
 rab:{city:'拉巴特',s:'clay',inn:'#c8693d',out:'#b85c34',wall:'#7a3f28',sky:'#efe0b8',back:'tree'},
 not:{city:'诺丁汉',s:'grass',inn:'#5f9448',out:'#4e803d',wall:'#2a4a3a',sky:'#c9d6da',back:'tree'},
 sel:{city:'首尔',s:'hard',inn:'#2f5fa0',out:'#3f806c',wall:'#3a3a5e',sky:'#cfdce4',back:'city'},
 can:{city:'广州',s:'hard',inn:'#30669f',out:'#42896c',wall:'#7a3230',sky:'#dce2de',back:'city'},
 mpl:{city:'蒙彼利埃',s:'hard',inn:'#2f64a4',out:'#1f4a6a',wall:'#1a2440',sky:'#0b0f18',back:'city',night:true,indoor:true},
 rio:{city:'里约',s:'clay',inn:'#bf5b33',out:'#ad4d2a',wall:'#1f5a48',sky:'#a9dcee',back:'sea'},
 mal:{city:'马略卡',s:'grass',inn:'#5d9348',out:'#4c7f3d',wall:'#2a5a6a',sky:'#a5daf0',back:'sea'},
 bas2:{city:'博斯塔德',s:'clay',inn:'#bb5830',out:'#a84c29',wall:'#1f4a78',sky:'#bfe0ec',back:'sea'},
 kit:{city:'基茨比厄尔',s:'clay',inn:'#bd5a32',out:'#aa4e2a',wall:'#2f4f3a',sky:'#b5d9ec',back:'tree'},
 was:{city:'华盛顿',s:'hard',inn:'#2c5fa6',out:'#3e8262',wall:'#1c3560',sky:'#a9d2e8',back:'tree'},
 tor:{city:'多伦多',s:'hard',inn:'#3a559c',out:'#2f8a78',wall:'#4a1c2c',sky:'#b5d4e6',back:'city'},
 mtl:{city:'蒙特利尔',s:'hard',inn:'#38589e',out:'#378670',wall:'#1c2f5c',sky:'#b8d6e6',back:'city'},
 win:{city:'温斯顿塞勒姆',s:'hard',inn:'#2e62a4',out:'#4a8a62',wall:'#2a3a5a',sky:'#aed6ea',back:'tree'},
 pai:{city:'巴黎室内',s:'hard',inn:'#33599c',out:'#22406a',wall:'#141c34',sky:'#080b14',back:'city',night:true,indoor:true},
 bru:{city:'布鲁塞尔',s:'hard',inn:'#7a3a4a',out:'#4a2a3c',wall:'#22141c',sky:'#0c0a10',back:'city',night:true,indoor:true},
 abu:{city:'阿布扎比',s:'hard',inn:'#2b6cae',out:'#3f9a8a',wall:'#6a5230',sky:'#1a2036',back:'city',night:true},
 mer:{city:'梅里达',s:'hard',inn:'#2a70a8',out:'#4a9a6a',wall:'#8a4a2a',sky:'#a8dcee',back:'tree'},
 lin:{city:'林茨',s:'clay',inn:'#b8562f',out:'#a34a28',wall:'#20202c',sky:'#0c0c12',back:'tree',night:true,indoor:true},
 str:{city:'斯特拉斯堡',s:'clay',inn:'#bc5931',out:'#a94e2a',wall:'#3a3f5a',sky:'#c0dcea',back:'tree'},
 que:{city:'伦敦女王',s:'grass',inn:'#5b9147',out:'#4a7d3b',wall:'#23406a',sky:'#c4d8de',back:'tree'},
 bho:{city:'巴特洪堡',s:'grass',inn:'#5f9549',out:'#4e823e',wall:'#2f4a3a',sky:'#c8dce2',back:'tree'},
 ham:{city:'汉堡',s:'clay',inn:'#ba5830',out:'#a64c29',wall:'#1f3a5a',sky:'#bcd8e4',back:'tree'},
 pra:{city:'布拉格',s:'hard',inn:'#3160a2',out:'#428468',wall:'#5a2a2a',sky:'#c4dbe6',back:'city'},
 mty:{city:'蒙特雷',s:'hard',inn:'#2f66a8',out:'#3f8c6e',wall:'#5a3a20',sky:'#1a2038',back:'city',night:true},
 gdl:{city:'瓜达拉哈拉',s:'hard',inn:'#3a5ca4',out:'#3f8f70',wall:'#6a2a3a',sky:'#1c1f38',back:'city',night:true},
 ade:{city:'阿德莱德',s:'hard',inn:'#2c6db0',out:'#4b9a7a',wall:'#8a2f3a',sky:'#9fd6ee',back:'tree'},
 dal:{city:'达拉斯',s:'hard',inn:'#2f5c9c',out:'#1f3f66',wall:'#151f38',sky:'#0a0e18',back:'city',night:true,indoor:true},
 bue:{city:'布宜诺斯艾利斯',s:'clay',inn:'#c05c34',out:'#ad4f2b',wall:'#2f5f8a',sky:'#a9d8ec',back:'tree'},
 del:{city:'德尔雷海滩',s:'hard',inn:'#2a6fae',out:'#3f9a78',wall:'#1f5a6a',sky:'#9fdcf0',back:'sea'},
 aca:{city:'阿卡普尔科',s:'hard',inn:'#2b62a8',out:'#3b8f86',wall:'#5a2a4a',sky:'#1a1a38',back:'sea',night:true},
 scl:{city:'圣地亚哥',s:'clay',inn:'#bd5932',out:'#a94d2a',wall:'#3a4a6a',sky:'#b5daea',back:'tree'},
 buc:{city:'布加勒斯特',s:'clay',inn:'#bb5831',out:'#a74c29',wall:'#2a3f6a',sky:'#c0dae4',back:'city'},
 hou:{city:'休斯敦',s:'clay',inn:'#a8492c',out:'#943f26',wall:'#22405a',sky:'#aed6ea',back:'tree'},
 muc:{city:'慕尼黑',s:'clay',inn:'#bb5730',out:'#a74b28',wall:'#1f4f7a',sky:'#bcd8e6',back:'tree'},
 ros:{city:'斯海尔托亨博斯',s:'grass',inn:'#5e9449',out:'#4d803e',wall:'#2a4a6a',sky:'#c2dae2',back:'tree'},
 eas:{city:'伊斯特本',s:'grass',inn:'#5c9248',out:'#4b7e3c',wall:'#2a4f5a',sky:'#c0dae4',back:'sea'},
 uma:{city:'乌马格',s:'clay',inn:'#c05c34',out:'#ae502c',wall:'#2a5a7a',sky:'#f0c89a',back:'sea'},
 gst:{city:'格施塔德',s:'clay',inn:'#bf5b33',out:'#ab4e2a',wall:'#3a5a3a',sky:'#a9d6ec',back:'tree'},
 est:{city:'埃斯托里尔',s:'clay',inn:'#c05b33',out:'#ad4f2b',wall:'#2a5a7a',sky:'#a5daf0',back:'sea'},
 cab:{city:'洛斯卡沃斯',s:'hard',inn:'#2a66aa',out:'#3f9488',wall:'#7a4a2a',sky:'#1c1c3a',back:'sea',night:true},
 hzh:{city:'杭州',s:'hard',inn:'#345f9f',out:'#42886c',wall:'#3a4a6a',sky:'#cbdde2',back:'city'},
 ala:{city:'阿拉木图',s:'hard',inn:'#2a649e',out:'#1f4668',wall:'#14263e',sky:'#0a0f18',back:'city',night:true,indoor:true},
 lyo:{city:'里昂',s:'hard',inn:'#31609c',out:'#23446c',wall:'#201a30',sky:'#0b0c14',back:'city',night:true,indoor:true},
 vie:{city:'维也纳',s:'hard',inn:'#35589a',out:'#5a2f3a',wall:'#24141c',sky:'#0d0a10',back:'city',night:true,indoor:true},
 tur:{city:'都灵',s:'hard',inn:'#2a5ca0',out:'#1b3358',wall:'#0f1830',sky:'#070a12',back:'city',night:true,indoor:true},
 ost:{city:'俄斯特拉发',s:'hard',inn:'#2f609c',out:'#24466a',wall:'#182238',sky:'#0a0d16',back:'city',night:true,indoor:true},
 clu:{city:'克卢日',s:'hard',inn:'#4a4a90',out:'#2f2f5c',wall:'#1c1a34',sky:'#0c0b16',back:'city',night:true,indoor:true},
 aus:{city:'奥斯汀',s:'hard',inn:'#2d64a6',out:'#4a8f62',wall:'#7a4a26',sky:'#a9d6ec',back:'tree'},
 rou:{city:'鲁昂',s:'clay',inn:'#ba5730',out:'#a54a28',wall:'#22242e',sky:'#0d0d13',back:'tree',night:true,indoor:true},
 ath:{city:'雅典',s:'hard',inn:'#2b68b0',out:'#4a94b8',wall:'#1f4a7a',sky:'#a5daf0',back:'city'},
 ias:{city:'雅西',s:'clay',inn:'#bc5932',out:'#a84d2a',wall:'#3a4f5a',sky:'#bfdce6',back:'tree'},
 mem:{city:'孟菲斯',s:'hard',inn:'#2f60a2',out:'#458868',wall:'#2a3050',sky:'#b0d6e8',back:'tree'},
 sao:{city:'圣保罗',s:'hard',inn:'#2c66a4',out:'#3f8f62',wall:'#2f5a3a',sky:'#b5dae6',back:'city'},
 sgp:{city:'新加坡',s:'hard',inn:'#6a2f5a',out:'#3f2a4a',wall:'#22182c',sky:'#0d0a12',back:'city',night:true,indoor:true},
 osa:{city:'大阪',s:'hard',inn:'#305f9e',out:'#438a6e',wall:'#4a2a3a',sky:'#cbdde4',back:'city'},
 mnl:{city:'马尼拉',s:'hard',inn:'#2b66a8',out:'#3d9070',wall:'#2a4a6a',sky:'#bcdce6',back:'city'},
 cha:{city:'夏洛特',s:'hard',inn:'#2a4f96',out:'#3a2a62',wall:'#181430',sky:'#0a0914',back:'city',night:true,indoor:true}};
VEN.sti.city='斯图加特';VEN.lon.back='tree';
/* 级别：r 轮数，lo/hi 首轮到决赛的对手强度，cap 看台大小 */
const LV={gs:{n:'大满贯',s:'大满贯',pts:2000,r:7,lo:.36,hi:.58,cap:15},m:{n:'1000 赛',s:'1000',pts:1000,r:6,lo:.3,hi:.47,cap:11},h:{n:'500 赛',s:'500',pts:500,r:5,lo:.24,hi:.38,cap:8},q:{n:'250 赛',s:'250',pts:250,r:5,lo:.19,hi:.31,cap:5},fn:{n:'年终总决赛',s:'总决赛',pts:1500,r:3,lo:.44,hi:.6,cap:15}};
/* 城市、级别与日期参考 2027 年男子、女子巡回赛，日期在 cal.js */
const TOUR={'m':{'gs':'mel par lon nyc','m':'idw mia mon mad rom tor cin sha pai','h':'rot dal doh rio dub aca bar muc ham hal que was pek tyo bas vie','q':'hkg bri akl ade mpl bue del scl mar buc hou gen stu ros mal eas bas2 uma gst kit est cab win cdu hzh sto ala lyo bru','fn':'tur'},'f':{'gs':'mel par lon nyc','m':'doh dub idw mia mad rom mtl cin pek wuh','h':'bri ade abu mer chs lin sti str que ber bho was mty gdl sgp nin tyo','q':'akl hob ost clu aus bog rou rab ros not eas ham ath pra ias mem sao sel osa can hkg mnl','fn':'cha'}};
const evKey=(x,l,v)=>x+'-'+l+'-'+v,PART=[.025,.05,.1,.2,.4,.65,1],part=n=>n<0?.005:PART[Math.min(n,6)];// 成绩：6 冠军、5 亚军……0 六十四强、-1 一百二十八强
/* 轮次：250、500 赛五轮（32 签），1000 赛六轮（64 签），大满贯七轮（128 签） */
const ROUNDS=l=>l=='fn'?['小组赛','半决赛','决赛']:[...['第一轮','第二轮','第三轮','第四轮'].slice(0,LV[l].r-3),'四分之一决赛','半决赛','决赛'];
const FMT={bo3:'三盘两胜',one:'一盘定胜负',tb:'抢十'};
const PACE=[{n:'慢',k:.86},{n:'标准',k:1.06},{n:'快',k:1.25}];
/* 来球到身前时的慢放倍率 */
const SLOW=[{n:'关',k:1},{n:'标准',k:.56},{n:'更慢',k:.34}];
/* win 击球时机的宽松程度；ai 对手强度的加成 */
const DIFF=[{n:'轻松',win:1.4,ai:-.08,t:'对手较弱，击球时机宽松，适合新手'},{n:'标准',win:1,ai:.11,t:'对手失误少，会抓空当，前两轮也不能大意'},{n:'硬核',win:.82,ai:.24,t:'对手主动进攻，击球时机更严'},{n:'大师',win:.7,ai:.4,t:'对手几乎不送分，击球时机最严'}];

/* 球路：G 下坠力（上旋大、切削小），T 基准飞行时间，fast 发力能缩短多少，e 弹跳，h 落地后保留的速度，net 过网余量，err 失误倍率 */
const SHOT={
 top:{n:'上旋',G:13.4,T:1.36,fast:.48,e:.8,h:.8,net:.46,err:.85},
 flat:{n:'平击',G:9.8,T:1.14,fast:.48,e:.68,h:.86,net:.27,err:1.2},
 slice:{n:'切削',G:7.6,T:1.5,fast:.3,e:.5,h:.72,net:.33,err:.8},
 drop:{n:'小球',G:8.6,T:1.5,fast:.1,e:.42,h:.36,net:.32,err:1},
 lob:{n:'高吊',G:10.5,T:2.15,fast:.15,e:.74,h:.6,net:.4,err:.9},
 volley:{n:'截击',G:8.6,T:1.08,fast:.38,e:.52,h:.7,net:.36,err:.95},
 smash:{n:'高压',G:9.8,T:.76,fast:.28,e:.72,h:.96,net:.34,err:1}};
const SERVE={
 flat:{n:'平击',G:9.8,T:.8,fast:.3,e:.72,h:.88,ax:0,side:0,sig:[.13,.52]},
 slice:{n:'侧旋',G:10.5,T:.92,fast:.3,e:.56,h:.8,ax:4.6,side:1.6,sig:[.12,.34]},
 kick:{n:'上旋',G:15.5,T:1.05,fast:.26,e:.9,h:.74,ax:-1.5,side:-2.2,sig:[.1,.2]}};

/* ----- 计分：局、盘、抢七、抢十 ----- */
const Score={
 make:(fmt,first)=>({fmt,sets:[],gm:[0,0],pt:[0,0],tb:fmt=='tb'?10:0,srv:first,tb0:first,won:[0,0],done:-1}),
 server:m=>m.tb?(((m.pt[0]+m.pt[1]+1)>>1)%2)^m.tb0:m.srv,
 point(m,w){const l=1-w,p=m.pt;p[w]++;
  if(m.tb){if(p[w]<m.tb||p[w]-p[l]<2)return'';if(m.fmt=='tb'){m.sets.push([...p]);m.won[w]++;m.done=w;return'match'}
   m.gm[w]++;m.srv=1-m.tb0;m.tb=0;return Score.set(m,w)}
  if(p[w]<4||p[w]-p[l]<2)return'';
  m.pt=[0,0];m.gm[w]++;m.srv=1-m.srv;const g=m.gm;
  if(g[w]>=6&&g[w]-g[l]>=2)return Score.set(m,w);
  if(g[0]==6&&g[1]==6){const last=m.fmt=='one'||m.won[0]+m.won[1]==2;m.tb=last?10:7;m.tb0=m.srv;return'tb'}return'game'},
 set(m,w){m.sets.push([...m.gm]);m.won[w]++;m.gm=[0,0];m.pt=[0,0];if(m.won[w]==(m.fmt=='one'?1:2)){m.done=w;return'match'}return'set'},
 text(m,i){const p=m.pt;if(m.tb)return''+p[i];if(p[0]>=3&&p[1]>=3)return p[i]>p[1-i]?'占先':'40';return['0','15','30','40'][p[i]]},
 stake(m){for(const w of[0,1]){const c=JSON.parse(JSON.stringify(m)),s=Score.server(m),r=Score.point(c,w);if(r=='match')return[w,'赛点'];if(r=='set')return[w,'盘点'];if(r&&!m.tb&&w!=s)return[w,'破发点']}return null}};
