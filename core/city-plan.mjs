// Row-major sector matrix. Lot codes are permanent, independent of display names.
const grid=[
 ['Mining','quarry',14,'Stone quarry|Iron sorting|Copper works|Core archive|Lithium basin|Ore loading|Assay office|Timber store|Rock crusher'],
 ['Energy','power',22,'Wind ridge|Solar field|Grid control|Water station|North turbine|Gas storage|Refinery|Substation|Oil reserve'],
 ['Agricultural','farm',9,'Orchard|Irrigation|Grain field|Seed bank|Conservatory|Rice paddies|Farm school|Produce depot|Nursery'],
 ['Industrial','works',19,'Steel foundry|Machinery|Assembly line|Food plant|Vehicle works|Electronics|Tool warehouse|Recycling|Freight yard'],
 ['Technology','lab',65,'Silicon Hall|Quantum optics|Bio lab|AI institute|Robotics|North servers|Automation|Telecom exchange|Prototyping'],
 ['Genesis Center','spire',98,'Atlas Hotel|Dawn offices|Meridian|Civic archive|Genesis Crown|Pioneer Tower|City gallery|Founders Monument|Visitor Centre'],
 ['Government','civic',36,'Senate|Presidency|Ministries|Court of Justice|Parliament|Central Bank|City Hall|Republic Plaza|Public services'],
 ['Financial','tower',132,'Arc Capital|North Exchange|Business Forum|Commerce Hall|Summit Tower|Venture Centre|Trade Offices|Insurance House|Investment Centre'],
 ['Education','campus',32,'North School|University|Science Hall|Training Centre|Central Library|Language School|Student Hall|Observatory|Arts Academy'],
 ['Residential','homes',53,'Housing One|Public Housing|Community Hall|Family Homes|Terrace Homes|Harbour Suites|Free Shelter|Garden Court|Community Kitchen'],
 ['Commercial','retail',40,'Supermarket|Fresh Market|Cafés|Retail arcade|World Mall|Pharmacy|Repair Shop|Hotel Aurora|Restaurants'],
 ['Healthcare','clinic',45,'Medical school|Outpatient care|Pharmacy|Imaging|City Hospital|Maternity|First aid|Rehabilitation|Care homes'],
 ['Airport','aviation',20,'West Hangar|Flight Academy|East Hangar|Drone station|Sky Terminal|Landing Alpha|Fuel depot|Landing Bravo|Air cargo'],
 ['Entertainment','arena',28,'Opera|Museum|Cinema|Sports club|Arena|Waterfront Hotel|Theatre|Pier Gardens|Aquarium'],
 ['Logistics','depot',17,'Distribution|Cold store|Truck stop|Parts store|Freight Hub|Parcel store|EV Charging|Fuel station|Parking'],
 ['Port','dock',17,'Port offices|Customs|Coast station|Dry dock|Harbour crane|Marine workshop|Container yard|East crane|Cargo pier']
]
export const extent=504, pitch=84
export function capitalPlan(){
 const common={nationId:'aureon',cityId:'aureon-city'}
 const districts=[],buildings=[],infrastructure=[],navigation=[]
 for(const [sector,[name,theme,height,labels]] of grid.entries()){
  const x=252*(sector%4-1.5),z=252*(Math.floor(sector/4)-1.5)
  const districtId='ac-d'+String(sector+1).padStart(2,'0')
  const base={...common,sector,districtId}
  districts.push({...base,id:districtId,name,theme,x,z,size:252})
  const supplies=['water','power','road'].map(type=>{
   const id=districtId+'-'+type
   infrastructure.push({...base,id,type,x:x-42,z:z+42,from:[x-126,z+42],to:[x+126,z+42],status:type==='road'?'accessible':'planned'})
   return id
  })
  for(const [lot,title] of labels.split('|').entries()){
   const id=districtId+'-b'+(lot+1),px=x+84*(lot%3-1),pz=z+84*(Math.floor(lot/3)-1)
   const type=({
    0:['pit','works','works','depot','pit','depot','campus','depot','works'],
    1:['wind','solar','works','tank','wind','tank','works','solar','tank'],
    2:['grove','tank','farm','depot','glass','farm','campus','depot','glass'],
    5:['tower','lab','tower','civic','spire','tower','campus','monument','retail'],
    6:['civic','dome','civic','civic','dome','civic','civic','park','campus'],
    9:['homes','homes','campus','homes','homes','tower','campus','park','retail'],
    12:['hangar','campus','hangar','pad','hangar','pad','tank','pad','depot'],
    13:['dome','civic','retail','campus','arena','tower','dome','park','glass'],
    14:['depot','depot','pad','depot','depot','depot','retail','tank','pad'],
    15:['campus','depot','lab','hangar','crane','works','cargo','crane','cargo']
   })[sector]?.[lot]||theme
   const h=({spire:214,monument:39,park:7,pit:8,wind:65,solar:5,tank:18,pad:2,crane:47,cargo:12,glass:13,grove:10,hangar:25,dome:41,arena:33})[type]||Math.round(height*(lot===4?1.26:.62+((sector*7+lot*3)%11)*.043))
   const w=['tower','lab','homes','spire'].includes(type)?42:56,d=type==='park'?56:46
   const entrance=[px,0,pz+32],restricted=['pit','tank','works','crane'].includes(type)
   buildings.push({...base,id,lot,name:title,type,assetId:'ac-'+type,position:[px,0,pz],rotation:0,dimensions:[w,h,d],accesses:[entrance],interaction:entrance,collision:{x:px,z:pz,w,d,h},ownerRef:null,capacity:null,operational:false,supplies,access:restricted?'restricted':'exterior',economy:'pending'})
   navigation.push({...base,id:id+'-entry',type:'foot',from:entrance,to:[px,0,pz+42],buildingId:id})
   if(type==='pad'&&sector===12)navigation.push({...base,id:id+'-landing',type:'landing',from:[px,260,pz],to:[px,2,pz]})
  }
 }
 for(let i=0;i<=12;i++){
  const t=i*pitch-extent
  for(const axis of ['x','z']){
   const along=axis==='x'
   navigation.push({...common,id:'ac-road-'+axis+i,type:'street',from:along?[-extent,0,t]:[t,0,-extent],to:along?[extent,0,t]:[t,0,extent]})
  }
 }
 for(const z of [-252,252])navigation.push({...common,id:'ac-air-'+(z<0?'n':'s'),type:'air',from:[-504,260,z],to:[504,260,z]})
 return {districts,buildings,infrastructure,navigation}
}
