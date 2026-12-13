import {MapContainer, TileLayer, CircleMarker, Popup, useMap, useMapEvents} from 'react-leaflet';
import {useEffect} from 'react';
import {Link} from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
const colors={REPORTED:'#ef4444',ACKNOWLEDGED:'#2563eb',IN_PROGRESS:'#ca8a04',RESOLUTION_SUBMITTED:'#9333ea',RESOLVED:'#16a34a',DISPUTED:'#ea580c'};
function Events({onPick,center,zoom}){const map=useMap();useMapEvents({click:e=>onPick?.({latitude:e.latlng.lat,longitude:e.latlng.lng})});useEffect(()=>{if(center)map.setView(center,zoom);},[map,center?.[0],center?.[1],zoom]);return null;}
export default function IssueMap({point,onPick,posts=[],focus,height=360}){
 const center=focus?[focus.latitude,focus.longitude]:point?[point.latitude,point.longitude]:null;
 return <div style={{height,position:'relative',zIndex:0}} className="overflow-hidden rounded-xl border border-border"><MapContainer center={center||[22.5,79]} zoom={center?13:5} style={{height:'100%',width:'100%'}} scrollWheelZoom={false}><TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'/><Events onPick={onPick} center={center} zoom={13}/>{point&&<CircleMarker center={[point.latitude,point.longitude]} radius={9} pathOptions={{color:'#2563eb',fillOpacity:.85}}/>}{posts.map(p=><CircleMarker key={p.postId} center={[p.latitude,p.longitude]} radius={8} pathOptions={{color:colors[p.complaintStatus]||'#64748b',fillOpacity:.8}}><Popup><strong>{p.title}</strong><p>{p.areaName} · {p.complaintStatus?.replaceAll('_',' ')}</p><Link to={`/posts/${p.postId}`}>View complaint</Link></Popup></CircleMarker>)}</MapContainer></div>;
}
