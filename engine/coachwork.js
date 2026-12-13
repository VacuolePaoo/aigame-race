import {V,PI,cos,sin,Batch,texture,basic,clamp} from './kit.js';
// All distances are in metres. Each model owns its wheelbase, tyre size, shoulders, glass,
// headlights, aerodynamics and rear outline. Parts 0–7 retain the common damage contract.
export const specs=[
  [-1.42,1.43,.38,.38,.888],[-1.47,1.42,.373,.403,.905],[-1.45,1.38,.387,.405,.891],[-1.305,1.198,.353,.356,.837],
  [-1.54,1.36,.465,.465,.943],[-1.52,1.51,.369,.431,.923],[-1.364,1.283,.36,.381,.827],[-1.526,1.424,.369,.396,.947],
  [-1.436,1.38,.38,.38,.889],[-1.448,1.402,.383,.418,.923]
];
export const toySpecs=specs.map(([a,b,c,d,e],i)=>i?[a,b,c*1.108,d*1.225,e+.084]:[-1.37,1.33,.427,.533,.97]);
export function coachwork(ctx){
  const {car,b,parts,loft,panels,plate,lamp}=ctx;
  const {model:i,paint,tail,world,lights,toy,index}=car;
  const {colored,glass,chrome,head,steel}=world.carMats;
  const dark=0x0d111b,trim=0x232937,orange=0xff9323,cream=0xfff1cb,accent=toy?0xffc900:cream;
  const [front,rear,fr,rr,gauge]=(toy?toySpecs:specs)[i];
  const sides=fn=>{for(const s of [-1,1])fn(s,s<0?2:3);};
  const rearGlow=(x,y,z,w=.795)=>lights.push(lamp(x,y,z+.053,w,.41,0xff2411,.31));
  const headGlow=(x,y,z)=>lamp(x,y,z-.083,.66,.31,0xb0daff,.61);
  function solid(rows,surface=paint){loft(b,panels(rows,4).map(([z,x,y,h])=>[[0,h,z],[.897*x,h,z],[x,h+.071,z],[x,y-.067,z],[x*.917,y,z],[0,y+.021,z]]),surface);}
  function hull(data,bottom=.183){
    loft(b,panels(data,7).map(([z,w,y])=>{
      const a=Math.abs(z-front),d=Math.abs(z-rear),r=a<d?fr:rr,dx=Math.min(a,d);
      const arch=dx<r+.035?r+Math.sqrt((r+.035)**2-dx**2):bottom;
      const sill=Math.max(arch,bottom),hip=Math.max(sill+.062,y-.055);
      return [[0,bottom,z],[.621,bottom,z],[Math.min(w*.84,.675),bottom+.062,z],
        [w*.962,sill,z],[w,sill+(hip-sill)*.44,z],[w,hip,z],[w*.942,hip+.057,z],[w*.708,y,z],[0,y+.021,z]];
    }),paint);
  }
  function cabin(a,b0,c,d,h,base,w=.736,cap=paint){
    const roof=h-.022;
    solid([[a,.806,base+.061,base-.066],[b0,w,roof-.019,base-.086],[c,w,roof-.012,base-.076],[d,.807,base+.052,base-.055]],glass);
    b.round(0,h,(b0+c)/2,w*1.971,.087,c-b0+.094,.043,cap);
    sides(s=>{
      b.tube(V(s*.784,base,a),V(s*w*.949,h,b0),.042,cap,.034,7);
      b.tube(V(s*w*.953,h,c),V(s*.776,base,d),.079,cap,.114,7);
      b.tube(V(s*w,h-.016,b0),V(s*w,h-.016,c),.032,cap);
      b.box(s*.826,base+.109,a+.149,.062,.043,.249,dark);
      b.round(s*.981,base+.161,a+.193,.34,.11,.165,.043,cap);
      b.round(s*1.009,base+.15,a+.279,.203,.081,.028,.014,glass);
    });
  }
  function wing(y,z,width,thickness=.064,length=.324,surf=dark,start=.75){
    const g=parts[1];g.round(0,y,z,width,thickness,length,.022,surf,-.12);
    for(let s of [-1,1]){
      g.box(s*(width*.5-.014),y,z,.036,.163,length+.081,paint,-.09);
      g.box(.552*s,(y+start)/2,z-.045,.035,Math.max(.09,y-start),.182,steel,-.095);
      g.box(width*s*.429,y+thickness*.5,z,.063,.011,length-.016,accent,-.12);
    }
  }
  function badge(y,z,small=.47){
    b.round(0,y,z,small+.077,.243,.055,.024,dark);
    b.box(0,y,z+.034,small,.186,.018,plate(['01-70','73-50','25-10','08-44','22-72','09-36','32-19'][index]||'08-86'));
  }
  function exhaust(y,z,xs,r){
    sides(s=>{for(const x of xs){
      b.tube(V(s*x,y,z-.361),V(s*x,y,z),r,chrome,r,19);
      b.tube(V(s*x,y,z),V(s*x,y,z+.005),r*.817,dark,r*.817,19);
      b.ring(s*x,y,z+.011,r*.95,.008,steel,0,0,0,19);
    }});
  }
  function blade(x,y,z,w,h,surf,tilt=0){b.round(x,y,z,w,h,.053,Math.min(.022,h*.35),surf,0,0,tilt);}
  function lightsRound(x,y,z,r,front=false){
    const k=front?-1:1;
    b.tube(V(x,y,z-.107*k),V(x,y,z),r*1.18,chrome,r*1.15,26);
    b.tube(V(x,y,z),V(x,y,z+.018*k),r*1.02,front?head:0x75090c,r,24);
    b.ring(x,y,z+k*.022,r*.843,r*.178,front?head:tail,0,0,0,26);
    if(front)headGlow(x,y,z);else rearGlow(x,y,z);
  }
  function vent(x,y,z,w,h,n=4){
    blade(x,y,z,w,h,dark);
    for(let j=0;j<n;j++)b.box(x,y+h*((j+.5)/n-.5),z+Math.sign(z)*.029,w*.928,h/(2.5*n),.018,trim);
  }
  function arch(s,z,r,sw,hex){
    for(let j=0;j<15;j++){
      const at=k=>V(s*sw,r+sin(PI*k/15)*(r+.058),z+cos(PI*k/15)*(r+.058));
      b.tube(at(j),at(j+1),.049,hex,.049,6);
    }
  }
  // Wheel hubs, mirror fairings and rocker plates are separate pieces, not paint layers.
  sides((s,k)=>{
    const x=(i===5?.663:gauge+.07)*s;
    parts[k].round(x,i===4?.292:.183,(front+rear)*.5,.152,.102,rear-front-fr-rr-.076,.029,i===6?chrome:toy?accent:dark);
    if(i!==5&&i!==6)parts[k].box(x+s*.036,i===4?.355:.236,(front+rear)*.5,.082,.044,rear-front-fr-rr-.09,paint);
  });
  if(i!==5&&i!==6){
    b.round(0,.193,0,1.42,.168,3.784,.038,dark);
    parts[0].round(0,i===4?.338:.154,front-.618,i===4?2.061:1.935,i===4?.196:.104,.385,.034,trim);
    parts[0].box(0,i===4?.433:.188,front-.799,1.855,.039,.05,toy?accent:paint);
  }
  switch(i){
    case 1: { // Vela: low wedge, flying buttresses and arrow-shaped LED blades
      hull([[-2.354,.927,.376],[-1.893,1.014,.565],[-1.146,1.03,.708],[-.54,.944,.704],[.61,.955,.758],[1.38,1.085,.868],[2.038,1.055,.887],[2.24,.968,.826]]);
      cabin(-1.314,-.216,.463,1.493,1.113,.722,.66,glass);
      sides((s,k)=>{
        b.face([[s*.708,1.089,.474],[s*.999,.899,1.538],[s*.688,.811,1.781],[s*.614,.994,.635]],paint);
        b.face([[s*.968,.65,.671],[s*1.043,.748,1.016],[s*1.007,.258,.873],[s*.968,.318,.425]],dark);
        parts[k].box(s*.938,.301,-.049,.104,.049,1.801,paint,.089);
        blade(s*.671,.692,2.259,.667,.098,dark,.127*s);blade(s*.66,.708,2.288,.587,.033,tail,s*.132);
        blade(s*.723,.614,2.29,.428,.041,tail,s*-.268);rearGlow(.726*s,.699,2.306);
        blade(s*.723,.436,-2.273,.472,.053,head,.201*s);headGlow(s*.744,.45,-2.315);
        blade(s*.684,.266,-2.334,.49,.12,dark,-s*.104);
        b.box(.917*s,.857,1.894,.081,.088,.541,carbon());
      });
      for(let n=0;n<7;n++)b.box(0,1.07-n*.026,.789+n*.159,1.152,.038,.133,trim,.179);
      vent(0,.479,2.237,1.884,.197);badge(.504,2.297);wing(.932,2.113,2.02,.058,.203,paint,.837);exhaust(.24,2.312,[.43,.623],.079);break;
    }
    case 2: { // Bison: long hood, square grille, three vertical stop lamps and twin racing stripes
      hull([[-2.34,.962,.705],[-2.14,1.015,.799],[-1.01,.987,.866],[-.245,.96,.933],[.91,1.016,.959],[1.664,1.043,1.001],[2.285,.99,.915]]);
      cabin(-.684,-.093,.706,1.655,1.382,.907,.752);
      vent(0,.599,-2.352,1.899,.318);vent(0,.734,2.287,1.925,.316);
      sides(s=>{
        for(const dx of [.63,.838])lightsRound(dx*s,.591,-2.417,.091,true);
        for(let j=0;j<3;j++)blade(s*(.513+j*.168),.728,2.336,.101,.218,tail,s*.176);
        rearGlow(s*.687,.743,2.36);b.box(s*.174,1.431,.3,.208,.014,.857,accent);
        b.box(s*.174,.879,-1.449,.208,.018,1.277,accent,-.062);
        b.box(s*.174,.979,1.949,.211,.018,.55,accent,.116);
        b.box(s*.962,.371,-.117,.085,.062,1.735,accent);
      });
      b.round(0,.933,-1.28,.609,.133,.96,.048,dark);blade(0,.93,-1.773,.509,.064,black());
      wing(1.049,2.109,2.012,.093,.303,paint,.912);badge(.442,2.302);exhaust(.274,2.329,[.807],.112);break;
    }
    case 3: { // Mica: short wheelbase, gravel arches, fog-light bank and roof spoiler
      hull([[-1.989,.856,.641],[-1.673,.954,.802],[-.968,.91,.901],[.202,.905,.95],[1.376,.951,.968],[1.832,.894,.866]]);
      cabin(-1.069,-.371,1.02,1.783,1.481,.9,.75,dark);
      b.round(0,1.483,.329,.73,.154,.472,.056,paint);b.box(0,1.535,.112,.57,.071,.061,dark);
      for(const x of [-.434,-.143,.143,.434])lightsRound(x,.691,-2.138,.114,true);
      sides((s,k)=>{
        arch(s,front,fr,.941,trim);arch(s,rear,rr,.941,trim);
        b.box(s*.831,.196,1.631,.264,.276,.054,red());
        blade(s*.781,.717,1.868,.151,.349,dark);blade(s*.782,.733,1.9,.1,.252,tail);
        b.box(s*.786,1.06,1.58,.11,.287,.05,tail,.43);rearGlow(s*.784,.853,1.92);
        parts[k].box(s*.919,.571,.067,.041,.46,.777,accent,-.179);
        b.box(s*.777,1.16,.368,.059,.557,.087,paint);
      });
      wing(1.576,1.267,1.78,.083,.399,dark,1.191);badge(.624,1.85);exhaust(.274,1.968,[.55],.09);break;
    }
    case 4: { // Nomad: actual open bed, roll cage, roof floodlights and brush guard
      hull([[-2.42,.931,1.043],[-2.085,1.026,1.101],[-1.155,1.024,1.129],[-.065,1.016,1.14],[.617,1.036,1.034],[2.327,1.005,.998]],.393);
      cabin(-1.183,-.626,.256,.447,1.737,1.106,.852);
      b.box(0,1.083,1.334,1.765,.05,1.682,dark);
      for(let j=0;j<8;j++)b.box(-.7+j*.2,1.123,1.339,.061,.04,1.633,trim);
      b.box(0,1.146,2.227,1.995,.342,.152,paint);b.box(0,1.306,2.227,2.003,.074,.169,carbon());
      b.round(0,.796,-2.434,1.925,.501,.057,.027,trim);vent(0,.813,-2.472,1.039,.383);
      b.box(0,1.829,-.441,1.42,.154,.163,trim);for(let j=-5;j<=5;j++)b.box(j*.118,1.838,-.535,.079,.094,.036,head);
      for(const y of [.539,.748])parts[0].tube(V(-.747,y,-2.593),V(.747,y,-2.593),.046,steel);
      sides((s,k)=>{
        b.round(.929*s,1.164,1.329,.184,.327,1.772,.045,paint);b.box(s*.927,1.321,1.333,.208,.057,1.832,trim);
        parts[1].tube(V(.739*s,1.768,.44),V(.882*s,1.378,1.793),.061,steel);
        parts[1].tube(V(.739*s,1.768,.44),V(.852*s,1.186,.44),.06,steel);
        parts[0].tube(V(s*.587,.351,-2.589),V(s*.587,.921,-2.589),.039,steel);
        arch(s,front,fr,1.035,trim);arch(s,rear,rr,1.035,trim);
        blade(s*.761,.85,-2.481,.359,.183,head);headGlow(.75*s,.85,-2.504);
        blade(s*.862,.851,2.353,.187,.487,trim);blade(s*.862,.859,2.385,.122,.409,tail);rearGlow(s*.862,.84,2.376);
      });
      parts[1].tube(V(-.739,1.768,.44),V(.739,1.768,.44),.063,steel);b.box(0,.386,2.309,2.083,.163,.251,trim);badge(.706,2.329);exhaust(.292,2.39,[.638],.108);break;
    }
    case 5: { // Lynx: open suspension, wing elements, halo and driver helmet
      solid([[-2.389,.094,.322,.17],[-1.91,.197,.437,.214],[-.581,.314,.588,.203],[.247,.372,.642,.121],[1.284,.482,.583,.12],[2.043,.311,.414,.18]]);
      b.box(0,.096,.244,1.731,.072,1.872,dark);b.round(0,.64,.061,.526,.197,.72,.078,dark);
      b.ball(0,.839,.055,.209,.216,.224,0xffc936,2);b.ball(0,.86,-.052,.206,.104,.16,glass,1);
      b.round(0,.747,.849,.321,.565,.959,.116,paint,.392);b.box(0,.955,.57,.21,.107,.1,dark);
      for(let j=0;j<3;j++)parts[0].box(0,.121+j*.048,-2.307+j*.115,2.023,.042,.149,j===1?dark:paint,-.101);
      sides((s,k)=>{
        parts[k].round(s*.551,.386,.26,.526,.532,1.677,.119,paint,.101);parts[k].box(s*.577,.47,-.583,.366,.232,.057,dark);
        b.tube(V(.279*s,.896,.314),V(0,.862,-.322),.029,trim);
        b.tube(V(.279*s,.896,.314),V(.295*s,.622,.374),.026,trim);
        parts[0].box(s*1.005,.219,-2.161,.054,.232,.629,accent);
        for(const z of [front,rear])for(const shift of [-1,1])for(const h of [.216,.479]){
          b.tube(V(s*.23,h,z+shift*.31),V(s*.887,h+.043,z),.026,trim,.018,6);
        }
        b.tube(V(s*.201,.62,-.061),V(s*.693,.696,-.387),.022,trim);b.box(s*.704,.703,-.389,.186,.104,.107,paint);
      });
      b.tube(V(0,.865,-.322),V(0,.59,-.421),.026,trim);
      wing(1.088,1.863,1.685,.06,.431,paint,.384);parts[1].box(0,.946,1.905,1.662,.054,.402,trim);
      blade(0,.529,2.06,.191,.146,tail);rearGlow(0,.544,2.105);exhaust(.291,2.117,[.11],.065);break;
    }
    case 6: { // Piper: open two-seater and twin headrest fairings
      hull([[-2.18,.675,.433],[-1.983,.868,.612],[-1.528,.948,.742],[-.872,.855,.747],[.103,.816,.691],[.682,.875,.77],[1.469,.941,.841],[1.994,.859,.655],[2.109,.679,.494]]);
      b.round(0,.762,.112,1.428,.197,1.248,.092,dark);
      b.round(0,.942,-.399,1.412,.482,.056,.021,glass,-.472);
      b.tube(V(-.709,1.155,-.291),V(.709,1.155,-.291),.026,chrome);
      vent(0,.457,-2.166,.986,.223);parts[0].tube(V(-.882,.311,-2.184),V(.882,.311,-2.184),.056,chrome);
      sides(s=>{
        b.round(s*.342,.872,.341,.489,.498,.264,.111,0x743023,-.109);
        b.tube(V(s*.706,.746,-.505),V(s*.709,1.155,-.291),.025,chrome);
        b.ring(s*.346,.913,.587,.206,.032,chrome,0,0,0,18);
        b.ball(s*.359,.824,1.037,.241,.177,.517,paint,2);
        lightsRound(s*.667,.642,-1.991,.147,true);lightsRound(s*.611,.558,2.071,.094);lightsRound(s*.817,.56,1.975,.057);
        parts[1].tube(V(0,.377,2.164),V(.89*s,.387,2.037),.05,chrome);
        b.tube(V(s*.811,.466,-.84),V(.826*s,.455,.848),.032,chrome);
      });badge(.54,2.129,.401);exhaust(.237,2.165,[.513],.077);break;
    }
    case 7: { // Raven: twin wheel pontoons, dorsal fin and teardrop canopy
      solid([[-2.328,.629,.343,.103],[-1.652,.773,.457,.141],[-.992,.782,.567,.131],[.113,.874,.664,.123],[1.454,.816,.698,.169],[2.292,.946,.72,.125]]);
      b.ball(0,.684,.136,.614,.523,1.313,glass,3);b.ball(0,.701,1.083,.494,.392,.962,paint,2);
      b.round(0,1.174,.331,.381,.128,.787,.05,paint);b.box(0,1.177,-.088,.282,.061,.121,dark);
      b.face([[0,1.171,.522],[0,1.096,2.062],[0,.691,2.218],[0,.769,.563]],paint);
      for(const s of [-1,1]){
        for(const [z,r]of [[front,fr],[rear,rr]]){
          b.round(s*.898,r*1.96,z,.453,.194,1.106,.086,paint);
          arch(s,z,r,1.067,paint);b.box(s*.886,r*2.146+.028,z,.132,.019,.864,accent);
        }
        b.round(s*.922,.513,-1.981,.444,.382,.579,.091,paint,.419);
        for(let j=0;j<3;j++)blade(s*(.824+j*.102),.515,-2.264,.067,.137,head);
        b.round(s*.919,.603,1.966,.444,.38,.698,.066,paint);
        blade(s*.877,.67,2.325,.461,.063,tail);rearGlow(s*.826,.686,2.35);
        b.tube(V(s*.511,.845,-.61),V(s*.931,1.026,-.776),.023,trim);b.box(s*.961,1.04,-.781,.16,.096,.204,paint);
      }
      wing(1.176,2.113,2.236,.065,.39,trim,.686);vent(0,.551,2.298,1.268,.236);exhaust(.375,2.374,[.269],.089);break;
    }
    case 8: { // Cobalt: long roof, two crossbars and a split rear hatch
      hull([[-2.214,.899,.738],[-1.691,.983,.861],[-1.028,.945,.946],[1.45,.986,.989],[2.205,.969,.941]]);
      cabin(-1.005,-.384,1.614,2.087,1.546,.935,.776);
      sides(s=>{
        for(const z of [.245,1.14])b.box(.792*s,1.215,z,.072,.597,.099,trim);
        b.tube(V(.699*s,1.621,-.294),V(.699*s,1.621,1.536),.033,steel);
        for(const z of [-.072,.822])b.box(.957*s,.789,z,.081,.047,.168,chrome);
        blade(s*.671,.664,-2.221,.522,.091,head);headGlow(s*.66,.644,-2.259);
        blade(s*.814,.802,2.217,.257,.146,tail);blade(s*.796,.895,2.228,.083,.197,tail);rearGlow(.753*s,.829,2.26);
      });
      for(const z of [-.104,1.333])b.box(0,1.654,z,1.507,.058,.084,steel);
      if(toy)b.round(0,1.761,.616,.631,.118,3.03,.059,0x13ddf4);
      wing(1.61,1.793,1.666,.062,.331,dark,1.446);blade(0,.799,2.209,1.572,.038,tail);badge(.539,2.248);vent(0,.433,-2.252,1.608,.271);exhaust(.227,2.282,[.738],.088);break;
    }
    case 9: { // Halo: floating panoramic capsule, two continuous light bars and turbine covers
      hull([[-2.197,.794,.508],[-1.901,1.014,.714],[-1.311,1.025,.832],[.376,.967,.824],[1.218,1.044,.935],[1.954,1.088,.843],[2.247,.895,.677]]);
      b.ball(0,.836,.072,.86,.507,1.617,glass,4);
      b.ball(0,1.225,.171,.572,.133,.923,paint,3);
      blade(0,.63,2.251,1.809,.228,dark);blade(0,.686,2.288,1.731,.039,tail);blade(0,.58,2.288,1.611,.024,tail);
      blade(0,.503,-2.209,1.586,.073,head);
      sides((s,k)=>{
        b.tube(V(s*.843,.864,-.963),V(s*.403,1.28,.053),.055,paint);
        b.tube(V(s*.405,1.28,.053),V(s*.895,.932,1.43),.055,paint);
        parts[k].box(s*.993,.286,-.107,.042,.047,1.755,head);
        for(const [z,r]of [[front,fr],[rear,rr]]){
          const edge=s*(gauge+(toy?.261:.223));
          b.tube(V(s*gauge,r,z),V(edge,r,z),r*.634,steel,r*.624,30);b.ring(edge,r,z,r*.487,.011,head,0,PI/2,0,30);
        }
        blade(s*.767,.417,-2.211,.046,.217,head);headGlow(s*.63,.498,-2.256);rearGlow(s*.671,.656,2.329);
      });
      wing(.949,1.938,1.951,.051,.144,paint,.79);badge(.36,2.264);break;
    }
  }
  function red(){return 0xed2521;}function black(){return 0x070910;}function carbon(){return 0x131723;}
  const diff=i===3?1.773:i===6?1.968:2.164;
  if(i!==4)for(let j=-3;j<=3;j++)b.box(j*.173,.159,diff,.036,.124,.362,dark,-.154);
  if(toy){
    // Cast-metal editions have deeper axles, gold fins and side-dump pipes.
    sides((s,k)=>{
      for(const [z,r] of [[front,fr],[rear,rr]])b.tube(V(0,r,z),V(s*gauge,r,z),.086,chrome);
      for(let n=0;n<3;n++){
        const x=s*(gauge+.151),y=.265+.108*n;
        parts[k].tube(V(x,y,-.653+n*.175),V(x,y,.599),.058,chrome,.065,12);
        parts[k].tube(V(x,y,.593),V(x+s*.064,y+.111,.654),.065,chrome,.077);
        parts[k].tube(V(x+s*.064,y+.111,.654),V(x+s*.066,y+.115,.657),.062,dark,.062);
      }
      b.face([[s*(gauge+.108),.461,.452],[s*(gauge+.081),.643,-.66],[s*(gauge+.105),.707,.74]],0xffc638);
    });
  }
}
