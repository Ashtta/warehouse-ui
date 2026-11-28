const base = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
export type Pallet = {id:number;number:string;barcode:string;product:string;quantity:number;location:string;created_at:string};
export type Location = {code:string;is_transfer:boolean;occupied:boolean;pallet:Pallet|null};
export type User = {username:string;role:'admin'|'auditor'|'technician'};
export async function api<T>(path:string, options:RequestInit = {}):Promise<T>{
  const token=localStorage.getItem('access');
  const res=await fetch(`${base}/api${path}`,{...options,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`} : {}),...options.headers}});
  if(!res.ok){let body:any={};try{body=await res.json()}catch{};const detail=body.detail||Object.entries(body).map(([k,v])=>`${k}: ${Array.isArray(v)?v.join(', '):v}`).join(' · ')||`Request failed (${res.status})`;throw new Error(detail)}
  if(res.status===204)return undefined as T;
  return res.json();
}
